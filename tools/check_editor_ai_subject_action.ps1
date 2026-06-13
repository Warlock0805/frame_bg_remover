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

$requiredHtmlMarkers = @(
    "editor-primary-tools",
    "editor-process-tools",
    "tool-editor-ai-subject",
    "editor-action-button",
    "editor-ai-action",
    "editor-soften-action"
)

foreach ($marker in $requiredHtmlMarkers) {
    Assert-Contains "index.html" ([regex]::Escape($marker)) "editor HTML marker $marker"
}

$requiredAppMarkers = @(
    "editorAiSubjectButton",
    "applyEditorAiSubjectRemoval",
    "runEditorAiSubjectRemovalTest",
    "testEditorAiSubjectRemoval",
    "editorAiSubjectRemovalTest",
    "editor AI did not remove background alpha"
)

foreach ($marker in $requiredAppMarkers) {
    Assert-Contains "assets/app.js" ([regex]::Escape($marker)) "app marker $marker"
}

Assert-Contains "assets/styles.css" "editor-process-tools" "editor process toolbar styling"
Assert-Contains "assets/styles.css" "editor-ai-action" "editor AI action styling"
Assert-Contains "assets/styles.css" "editor-soften-action" "editor soften action styling"
Assert-Contains "tools/check_app_features.ps1" "tool-editor-ai-subject" "feature check includes editor AI button"
Assert-Contains "docs/TESTING.md" "testEditorAiSubjectRemoval=1" "browser test URL for editor AI subject removal"

Write-Host "Editor AI subject action check passed."
