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

Assert-Contains "assets/app.js" "prepareGifFrameImageData" "GIF frame alpha preparation helper"
Assert-Contains "assets/app.js" "pickGifTransparentColor" "transparent key color selection"
Assert-Contains "assets/app.js" "runGifTransparencyExportTest" "browser regression test"
Assert-Contains "assets/app.js" "testGifTransparencyExport" "browser regression URL flag"
Assert-Contains "assets/app.js" "GIF transparent pixels decoded as opaque green" "green export assertion"

Assert-NotContains "assets/app.js" "ctx\.fillStyle = `"#00ff00`";\s*ctx\.fillRect\(0, 0, canvas\.width, canvas\.height\);" "old green matte path"

Assert-Contains "docs/TESTING.md" "testGifTransparencyExport=1" "browser test URL for GIF transparency export"

Write-Host "GIF export transparency check passed."
