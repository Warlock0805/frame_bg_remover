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

function Assert-NotContains {
    param(
        [Parameter(Mandatory = $true)][string]$RelativePath,
        [Parameter(Mandatory = $true)][string]$Pattern,
        [Parameter(Mandatory = $true)][string]$Description
    )
    $path = Join-ProjectPath $RelativePath
    $content = Get-Content -LiteralPath $path -Raw -Encoding UTF8
    if ($content -match $Pattern) {
        throw "$RelativePath still contains forbidden content: $Description"
    }
}

Assert-Contains "index.html" 'id="sheet-padding"[^>]*value="0"' "default sprite sheet padding is exact"
Assert-NotContains "index.html" 'id="power-of-two"[^>]*checked' "power-of-two export is opt-in"

Assert-Contains "assets/app.js" "runSpriteSheetDefaultExactSizeTest" "browser regression test"
Assert-Contains "assets/app.js" "testSpriteSheetDefaultExactSize" "browser regression URL flag"
Assert-Contains "assets/app.js" "sprite sheet default size should be exact 864 x 768" "default exact size assertion"
Assert-Contains "docs/TESTING.md" "testSpriteSheetDefaultExactSize=1" "browser test URL for default exact sprite sheet size"

Write-Host "Sprite Sheet exact default size check passed."
