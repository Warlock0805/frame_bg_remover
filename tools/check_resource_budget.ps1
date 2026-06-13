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

$requiredAppMarkers = @(
    "ResourceBudget",
    "maxSingleFramePixels",
    "maxTotalFramePixels",
    "maxFrames",
    "maxGifFileBytes",
    "assertResourceBudget",
    "assertFrameCollectionBudget",
    "assertImportFileBudget",
    "assertCanvasBudget",
    "assertExportResourceBudget",
    "runResourceBudgetTest",
    "testResourceBudget"
)

foreach ($marker in $requiredAppMarkers) {
    Assert-Contains "assets/app.js" ([regex]::Escape($marker)) "app marker $marker"
}

$requiredWorkerMarkers = @(
    "WorkerResourceBudget",
    "validateWorkerImageDataBudget",
    "imageData.data.byteLength",
    "maxSingleFramePixels"
)

foreach ($marker in $requiredWorkerMarkers) {
    Assert-Contains "assets/ai-worker.js" ([regex]::Escape($marker)) "worker marker $marker"
}

Assert-Contains "package.json" "check:resource-budget" "npm script for resource budget checks"
Assert-Contains "package.json" "check_resource_budget.ps1" "resource budget check script is wired"
Assert-Contains "docs/TESTING.md" "testResourceBudget=1" "browser test URL for resource budget guard"

Write-Host "Resource budget check passed."
