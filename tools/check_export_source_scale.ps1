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

$htmlMarkers = @(
    "export-source-scale",
    "export-source-resolution",
    "export-scaled-resolution"
)

foreach ($marker in $htmlMarkers) {
    Assert-Contains "index.html" ([regex]::Escape($marker)) "html marker $marker"
}

$appMarkers = @(
    "sourceScale",
    "sourceResolution",
    "scaledResolution",
    "getExportSourceScale",
    "getExportBaseCanvas",
    "updateExportResolutionInfo",
    "runExportSourceScaleTest",
    "testExportSourceScale",
    "export source scale did not affect original export size",
    "export scaled resolution display did not update"
)

foreach ($marker in $appMarkers) {
    Assert-Contains "assets/app.js" ([regex]::Escape($marker)) "app marker $marker"
}

Assert-Contains "tools/check_app_features.ps1" "export-source-scale" "feature check includes export source scale"
Assert-Contains "docs/TESTING.md" "testExportSourceScale=1" "browser test URL for export source scale"

Write-Host "Export source scale check passed."
