$ErrorActionPreference = "Stop"

$projectRoot = Split-Path -Parent $PSScriptRoot
$appPath = Join-Path -Path $projectRoot -ChildPath "assets/app.js"
$app = Get-Content -LiteralPath $appPath -Raw -Encoding UTF8

function Assert-ContainsLiteral {
    param(
        [Parameter(Mandatory = $true)][string]$Content,
        [Parameter(Mandatory = $true)][string]$Needle,
        [Parameter(Mandatory = $true)][string]$Description
    )
    if (-not $Content.Contains($Needle)) {
        throw "Missing original compare preview marker: $Description"
    }
}

function Assert-NotContainsLiteral {
    param(
        [Parameter(Mandatory = $true)][string]$Content,
        [Parameter(Mandatory = $true)][string]$Needle,
        [Parameter(Mandatory = $true)][string]$Description
    )
    if ($Content.Contains($Needle)) {
        throw "Unexpected original compare preview marker remains: $Description"
    }
}

Assert-ContainsLiteral $app "function drawCanvasContainInRect" "rect-scoped contain drawing helper"
Assert-ContainsLiteral $app "const originalCompareLeftRect = { x: 0, y: 0, width: half, height: canvas.height };" "left compare viewport"
Assert-ContainsLiteral $app "const originalCompareRightRect = { x: half, y: 0, width: half, height: canvas.height };" "right compare viewport"
Assert-ContainsLiteral $app "drawCanvasContainInRect(canvas, frame.originalCanvas, originalCompareLeftRect, `"checker`")" "original image drawn inside left viewport"
Assert-ContainsLiteral $app "drawCanvasContainInRect(canvas, displayCanvas, originalCompareRightRect, `"checker`")" "processed image drawn inside right viewport"
Assert-ContainsLiteral $app "runOriginalComparePreviewTest" "browser regression test"
Assert-ContainsLiteral $app "testOriginalComparePreview" "browser regression URL flag"
Assert-NotContainsLiteral $app "ctx.translate(half, 0);" "old half-canvas translation crop path"

Write-Host "Original compare preview check passed."
