$ErrorActionPreference = "Stop"

$projectRoot = Split-Path -Parent $PSScriptRoot
$appPath = Join-Path -Path $projectRoot -ChildPath "assets/app.js"

if (-not (Test-Path -LiteralPath $appPath -PathType Leaf)) {
    throw "Missing assets/app.js"
}

$content = Get-Content -LiteralPath $appPath -Raw -Encoding UTF8

function Assert-Contains {
    param(
        [Parameter(Mandatory = $true)][string]$Pattern,
        [Parameter(Mandatory = $true)][string]$Description
    )
    if ($content -notmatch $Pattern) {
        throw "assets/app.js missing: $Description"
    }
}

Assert-Contains "VIDEO_SEEK_EPSILON" "seek epsilon guard"
Assert-Contains "VIDEO_SEEK_TIMEOUT_MS" "seek timeout guard"
Assert-Contains "safeVideoTime" "safe video time clamp"
Assert-Contains "isVideoAtTarget" "same-frame seek detection"
Assert-Contains "setTimeout" "seek timeout"
Assert-Contains "clearTimeout" "seek timeout cleanup"
Assert-Contains "requestAnimationFrame" "paint-frame wait before drawing"
Assert-Contains "end <= start" "invalid range guard"
Assert-Contains "seekVideo\(video, time, \{ previousTime" "previous seek context"

Write-Host "Video seek resilience check passed."
