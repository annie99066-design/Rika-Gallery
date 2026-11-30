# ============================================================
# tools/check.ps1 - Rika-Gallery completion checklist (see CLAUDE.md section 10)
# Usage (from project root):
#   powershell -ExecutionPolicy Bypass -File tools/check.ps1
# What it does:
#   1. Validates data/works.js and data/categories.js against assets
#   2. Generates / refreshes JPG thumbnails in assets/thumbs/<id>.jpg (max 640px)
#   3. Checks the one-page skeleton: every SITE.nav id has a <section> and js/<id>.js
#   4. Scans for absolute paths and the forbidden word ORIGINAL
# Result: PASS (exit 0) or FAIL (exit 1). WARN items do not fail the check.
# ============================================================
$ErrorActionPreference = 'Stop'
$root = Split-Path -Parent $PSScriptRoot
Set-Location $root
Add-Type -AssemblyName System.Drawing

$fails = New-Object System.Collections.Generic.List[string]
$warns = New-Object System.Collections.Generic.List[string]
function Fail($m) { $fails.Add($m) }
function Warn($m) { $warns.Add($m) }
$nameRule = '^[a-z0-9_]+\.(png|jpg|jpeg|webp)$'
$slugRule = '^[a-z0-9_]+$'

function Read-Text($p) { [System.IO.File]::ReadAllText((Join-Path $root $p), [System.Text.Encoding]::UTF8) }
function Get-Field($obj, $name) { $m = [regex]::Match($obj, $name + ':\s*"([^"]*)"'); if ($m.Success) { $m.Groups[1].Value } else { $null } }
function Get-Objects($text) { [regex]::Matches($text, '\{\s*id:\s*"[^"]*"[^}]*\}') | ForEach-Object { $_.Value } }

# ---------- 1. Asset file names ----------
foreach ($dir in 'assets/works', 'assets/site', 'assets/patterns', 'assets/bg') {
  if (-not (Test-Path $dir)) { Fail "missing folder: $dir"; continue }
  Get-ChildItem $dir -File | Where-Object { $_.Name -cnotmatch $nameRule } | ForEach-Object { Fail "bad file name (lowercase, digits, underscore only): $dir/$($_.Name)" }
}
$workFiles = @(Get-ChildItem assets/works -File | ForEach-Object { $_.Name })
$patternNames = @(Get-ChildItem assets/patterns -File -Filter *.png | ForEach-Object { $_.BaseName })

# ---------- 2. Categories ----------
$cats = @{}; $catOrder = @(); $usedPatterns = @{}
foreach ($o in Get-Objects (Read-Text 'data/categories.js')) {
  $id = Get-Field $o 'id'; $pattern = Get-Field $o 'pattern'; $cover = Get-Field $o 'cover'
  if ($id -cnotmatch $slugRule) { Fail "category id must be lowercase slug: $id" }
  if ($cats.ContainsKey($id)) { Fail "duplicate category id: $id" }
  if (-not (Get-Field $o 'name')) { Fail "category $id has no name" }
  if ($patternNames -cnotcontains $pattern) { Fail "category $id pattern not found: assets/patterns/$pattern.png" }
  if ($usedPatterns.ContainsKey($pattern)) { Fail "pattern '$pattern' used by both $($usedPatterns[$pattern]) and $id" } else { $usedPatterns[$pattern] = $id }
  $bp = Get-Field $o 'bannerPattern'
  if ($bp -and $patternNames -cnotcontains $bp) { Fail "category $id bannerPattern not found: assets/patterns/$bp.png" }
  $cats[$id] = @{ cover = $cover; count = 0 }; $catOrder += $id
}
if ($catOrder.Count -lt 1) { Fail 'no categories found in data/categories.js' }
if ($catOrder.Count -gt 8) { Warn "$($catOrder.Count) categories; recommended 3-8 (umbrella panels get thin)" }

# ---------- 3. Works ----------
$ids = @{}; $listed = @{}; $hiddenCount = 0
foreach ($o in Get-Objects (Read-Text 'data/works.js')) {
  $id = Get-Field $o 'id'; $file = Get-Field $o 'file'; $cat = Get-Field $o 'category'
  $hidden = $o -match 'hidden:\s*true'
  if ($ids.ContainsKey($id)) { Fail "duplicate work id: $id" } else { $ids[$id] = @{ cat = $cat; hidden = $hidden } }
  if (-not $file) { Fail "work $id has no file"; continue }
  $listed[$file] = $true
  if ($workFiles -cnotcontains $file) {
    $ci = $workFiles | Where-Object { $_ -ieq $file }
    if ($ci) { Fail "case mismatch: data says '$file' but file is '$ci'" } else { Fail "work $id file not found: assets/works/$file" }
  }
  if ($id -cne [System.IO.Path]::GetFileNameWithoutExtension($file)) { Fail "work id '$id' must equal file name without extension ('$file')" }
  if (-not $cats.ContainsKey($cat)) { Fail "work $id has unknown category '$cat'" } elseif (-not $hidden) { $cats[$cat].count++ }
  foreach ($f in 'title', 'medium', 'desc') { if ($null -eq (Get-Field $o $f)) { Fail "work $id is missing '$f'" } }
  $tm = [regex]::Match($o, 'tags:\s*\[([^\]]*)\]')
  if ($tm.Success) { [regex]::Matches($tm.Groups[1].Value, '"([^"]*)"') | ForEach-Object { if ($_.Groups[1].Value -cnotmatch $slugRule) { Fail "work $id tag must be lowercase slug: $($_.Groups[1].Value)" } } }
  if ($hidden) { $hiddenCount++ }
}
foreach ($c in $catOrder) {
  $cv = $cats[$c].cover
  if (-not $ids.ContainsKey($cv)) { Fail "category $c cover '$cv' is not a work id" }
  elseif ($ids[$cv].cat -cne $c) { Fail "category $c cover '$cv' belongs to '$($ids[$cv].cat)'" }
  elseif ($ids[$cv].hidden) { Fail "category $c cover '$cv' is hidden" }
  $n = $cats[$c].count
  if ($n -eq 0) { Fail "category $c has no visible works" } elseif ($n -lt 4 -or $n -gt 12) { Warn "category $c has $n works (recommended 4-12)" }
}
$workFiles | Where-Object { -not $listed.ContainsKey($_) } | ForEach-Object { Warn "not listed in data/works.js: assets/works/$_" }

# ---------- 4. Thumbnails ----------
# Thumbnails are always JPG: assets/thumbs/<id>.jpg, max 640px, quality 82,
# transparent areas are filled with white (same as the white comic panel background).
New-Item -ItemType Directory -Force assets/thumbs | Out-Null
$made = 0
$jpgCodec = [System.Drawing.Imaging.ImageCodecInfo]::GetImageEncoders() | Where-Object { $_.MimeType -eq 'image/jpeg' }
$jpgParams = New-Object System.Drawing.Imaging.EncoderParameters 1
$jpgParams.Param[0] = New-Object System.Drawing.Imaging.EncoderParameter ([System.Drawing.Imaging.Encoder]::Quality), ([long]82)
$thumbNames = @()
foreach ($name in $workFiles) {
  $tn = [System.IO.Path]::GetFileNameWithoutExtension($name) + '.jpg'; $thumbNames += $tn
  $src = Join-Path $root "assets/works/$name"; $dst = Join-Path $root "assets/thumbs/$tn"
  if ((Test-Path $dst) -and ((Get-Item $dst).LastWriteTime -ge (Get-Item $src).LastWriteTime)) { continue }
  $im = [System.Drawing.Image]::FromFile($src)
  try {
    $s = [math]::Min(1.0, 640.0 / [math]::Max($im.Width, $im.Height))
    $tw = [int][math]::Round($im.Width * $s); $th = [int][math]::Round($im.Height * $s)
    $bm = New-Object System.Drawing.Bitmap -ArgumentList $tw, $th
    $g = [System.Drawing.Graphics]::FromImage($bm); $g.Clear([System.Drawing.Color]::White); $g.InterpolationMode = 'HighQualityBicubic'; $g.DrawImage($im, 0, 0, $tw, $th); $g.Dispose()
    $bm.Save($dst, $jpgCodec, $jpgParams); $bm.Dispose(); $made++
  } finally { $im.Dispose() }
}
Get-ChildItem assets/thumbs -File | Where-Object { $thumbNames -cnotcontains $_.Name } | ForEach-Object { Remove-Item $_.FullName; Write-Host "  removed stale thumbnail: $($_.Name)" }

# ---------- 5. site.js references ----------
$site = Read-Text 'data/site.js'
[regex]::Matches($site, '"(\./assets/[^"]+)"') | ForEach-Object { $p = $_.Groups[1].Value; if (-not (Test-Path ($p -replace '^\./', ''))) { Fail "data/site.js references missing file: $p" } }
[regex]::Matches($site, '(?:pattern|puddlePattern):\s*"([^"]+)"') | ForEach-Object { if ($patternNames -cnotcontains $_.Groups[1].Value) { Fail "data/site.js pattern not found: $($_.Groups[1].Value)" } }
$navIds = @([regex]::Matches($site, '\{\s*id:\s*"([^"]+)"') | ForEach-Object { $_.Groups[1].Value })
if ($navIds.Count -lt 1) { Fail 'data/site.js nav is empty' }

# ---------- 6. One-page skeleton (index.html) ----------
if (-not (Test-Path 'index.html')) { Fail 'index.html missing' } else {
  $html = Read-Text 'index.html'
  foreach ($r in 'id="siteHeader"', 'id="siteFooter"', './css/style.css') { if (-not $html.Contains($r)) { Fail "index.html: missing $r" } }
  $sections = @('hero') + $navIds
  foreach ($s in $sections) {
    if ($s -cnotmatch $slugRule) { Fail "section id must be lowercase slug: $s" }
    if ($html -notmatch "<section id=""$s""") { Fail "index.html: missing <section id=""$s"">" }
    if (-not $html.Contains("./js/$s.js")) { Fail "index.html: missing <script src=""./js/$s.js"">" }
    elseif (-not (Test-Path "js/$s.js")) { Fail "js/$s.js does not exist" }
    if ($s -ne 'hero' -and $html -notmatch "<section id=""$s""[^>]*>\s*<h2 class=""section-title"" data-title>") { Fail "index.html: section '$s' must start with <h2 class=""section-title"" data-title>" }
  }
  $order = @('./data/site.js', './data/categories.js', './data/works.js', './js/common.js') + ($sections | ForEach-Object { "./js/$_.js" })
  $pos = $order | ForEach-Object { $html.IndexOf($_) }
  for ($i = 1; $i -lt $pos.Count; $i++) { if ($pos[$i] -lt $pos[$i - 1]) { Fail 'index.html: script order must be data -> common.js -> section js (same order as the sections)'; break } }
  Get-ChildItem js -File -Filter *.js | Where-Object { $_.BaseName -ne 'common' -and $sections -notcontains $_.BaseName } | ForEach-Object { Warn "js/$($_.Name) is not a section listed in SITE.nav" }
}
Get-ChildItem -File -Filter *.html | Where-Object { $_.Name -ne 'index.html' } | ForEach-Object { Warn "$($_.Name): the site is one page; new content should be a <section> in index.html" }

# ---------- 7. Absolute paths and forbidden words ----------
$scan = @(Get-ChildItem -File -Filter *.html) + @(Get-ChildItem js, data, css, templates -File -Recurse)
foreach ($f in $scan) {
  $t = [System.IO.File]::ReadAllText($f.FullName, [System.Text.Encoding]::UTF8)
  if ($t -match '(src|href)="/(?!/)' -or $t -match 'url\(\s*[''"]?/(?!/)' -or $t -match '[''"]/assets/') { Fail "absolute path found in $($f.Name) (use ./ relative paths)" }
  if ($t -cmatch 'ORIGINAL') { Fail "forbidden word ORIGINAL found in $($f.Name)" }
}

# ---------- Report ----------
Write-Host ''
Write-Host ("categories: {0} | works listed: {1} (hidden {2}) | files in assets/works: {3} | thumbnails generated: {4}" -f $catOrder.Count, $ids.Count, $hiddenCount, $workFiles.Count, $made)
foreach ($w in $warns) { Write-Host "  WARN  $w" -ForegroundColor Yellow }
foreach ($f in $fails) { Write-Host "  FAIL  $f" -ForegroundColor Red }
if ($fails.Count) { Write-Host "RESULT: FAIL ($($fails.Count) problems)" -ForegroundColor Red; exit 1 }
Write-Host "RESULT: PASS ($($warns.Count) warnings)" -ForegroundColor Green
exit 0
