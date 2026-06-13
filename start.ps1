$ErrorActionPreference = "Stop"

Set-Location -LiteralPath $PSScriptRoot

$appUrl = "http://127.0.0.1:5177/"
$appPort = 5177

$npmCommand = Get-Command npm.cmd -ErrorAction SilentlyContinue
if (-not $npmCommand) {
    $npmCommand = Get-Command npm -ErrorAction SilentlyContinue
}
if (-not $npmCommand) {
    throw "npm was not found. Install Node.js first, then run this script again."
}

$httpServer = Join-Path $PSScriptRoot "node_modules\.bin\http-server.cmd"
if (-not (Test-Path -LiteralPath $httpServer -PathType Leaf)) {
    Write-Host "Local dependencies were not found. Running npm install..."
    & $npmCommand.Source install
    if ($LASTEXITCODE -ne 0) {
        exit $LASTEXITCODE
    }
}

$existingListener = Get-NetTCPConnection -LocalAddress 127.0.0.1 -LocalPort $appPort -State Listen -ErrorAction SilentlyContinue
if ($existingListener) {
    Write-Host "Port $appPort is already in use. A local server may already be running."
    Write-Host "Opening the existing URL: $appUrl"
    Write-Host "If this is not the Frame BG Remover page, close the process using port $appPort and run this script again."
    & $env:ComSpec /c start "" $appUrl
    exit 0
}

Write-Host "Starting local server: $appUrl"
& $npmCommand.Source start
exit $LASTEXITCODE
