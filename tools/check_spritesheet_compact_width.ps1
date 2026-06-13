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

Assert-Contains "assets/app.js" "packSpriteSheetItems" "compact sprite sheet layout helper"
Assert-Contains "assets/app.js" "runSpriteSheetCompactWidthTest" "browser regression test"
Assert-Contains "assets/app.js" "testSpriteSheetCompactWidth" "browser regression URL flag"
Assert-Contains "assets/app.js" "sprite sheet atlas used max atlas width instead of packed width" "compact width assertion"
Assert-Contains "assets/app.js" "atlasWidth = Math\.max\(atlasWidth," "packed width grows from placed frames"
Assert-NotContains "assets/app.js" "let atlasWidth = maxAtlas;" "old max atlas width initialization"
Assert-Contains "docs/TESTING.md" "testSpriteSheetCompactWidth=1" "browser test URL for compact sprite sheet width"

Write-Host "Sprite Sheet compact width check passed."
