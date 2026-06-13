$ErrorActionPreference = "Stop"

$projectRoot = Split-Path -Parent $PSScriptRoot
$appPath = Join-Path -Path $projectRoot -ChildPath "assets/app.js"

if (-not (Test-Path -LiteralPath $appPath -PathType Leaf)) {
    throw "Missing assets/app.js"
}

$lines = Get-Content -LiteralPath $appPath -Encoding UTF8
$content = $lines -join "`n"

if ($content -notmatch "function updateFrameSelectionUi") {
    throw "Missing lightweight frame selection updater"
}

$start = -1
for ($i = 0; $i -lt $lines.Count; $i++) {
    if ($lines[$i] -match "function playAnimationPreview") {
        $start = $i
        break
    }
}

if ($start -lt 0) {
    throw "Missing playAnimationPreview"
}

$end = [Math]::Min($lines.Count - 1, $start + 40)
$playPreviewBody = ($lines[$start..$end] -join "`n")

if ($playPreviewBody -match "renderFrameGrid\(\)") {
    throw "playAnimationPreview must not rebuild the full frame grid during playback"
}

if ($playPreviewBody -notmatch "updateFrameSelectionUi\(\)") {
    throw "playAnimationPreview must update frame selection without full grid render"
}

Write-Host "Play preview performance check passed."
