$ErrorActionPreference = "Stop"

$projectRoot = Split-Path -Parent $PSScriptRoot

function Join-ProjectPath {
    param([Parameter(Mandatory = $true)][string]$RelativePath)
    return Join-Path -Path $projectRoot -ChildPath $RelativePath
}

function Assert-Contains {
    param(
        [Parameter(Mandatory = $true)][string]$RelativePath,
        [Parameter(Mandatory = $true)][string]$Pattern,
        [Parameter(Mandatory = $true)][string]$Description
    )
    $path = Join-ProjectPath $RelativePath
    $content = Get-Content -LiteralPath $path -Raw -Encoding UTF8
    if ($content -notmatch $Pattern) {
        throw "$RelativePath missing content: $Description"
    }
}

$requiredTestIds = @(
    "source-preview-canvas",
    "source-preview-status",
    "source-preview-play-button",
    "source-preview-current",
    "source-start-range",
    "source-end-range"
)

foreach ($id in $requiredTestIds) {
    Assert-Contains "index.html" "data-testid=`"$id`"" "data-testid $id"
    Assert-Contains "tools/check_app_features.ps1" $id "feature check includes $id"
}

$appMarkers = @(
    "sourcePreview",
    "loadVideoSourcePreview",
    "releaseVideoSourcePreview",
    "drawSourcePreviewFrame",
    "syncSourcePreviewControls",
    "toggleSourcePreviewPlayback",
    "runVideoSourcePreviewTest",
    "testVideoSourcePreview"
)

foreach ($marker in $appMarkers) {
    Assert-Contains "assets/app.js" ([regex]::Escape($marker)) "app marker $marker"
}

Assert-Contains "docs/TESTING.md" "testVideoSourcePreview=1" "browser test URL for video source preview"

Write-Host "Video source preview check passed."
