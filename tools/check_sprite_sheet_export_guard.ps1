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
    "runSpriteSheetOversizeGuardTest",
    "testSpriteSheetOversizeGuard",
    "spriteSheetOversizeGuardTest",
    "sprite sheet oversize guard returned low-level canvas error",
    "validateSpriteSheetAtlasSize"
)

foreach ($marker in $requiredAppMarkers) {
    Assert-Contains "assets/app.js" ([regex]::Escape($marker)) "app marker $marker"
}

Assert-Contains "docs/TESTING.md" "testSpriteSheetOversizeGuard=1" "browser test URL for sprite sheet oversize guard"

Write-Host "Sprite Sheet export guard check passed."
