# Reads the gitignored backend/.env and copies all variables into the linked
# Vercel project for Production + Preview. Never prints secret values.
#
# Prerequisites:
#   cd F:\Company-Nitecore\tool-app\backend
#   npx vercel login
#   npx vercel link
# Then: .\scripts\push-vercel-env.ps1 ; npx vercel --prod

$ErrorActionPreference = 'Stop'
$envFile = Join-Path (Split-Path $PSScriptRoot -Parent) '.env'
if (-not (Test-Path $envFile)) { throw "backend/.env not found — copy .env.example first." }

$lines = Get-Content $envFile | Where-Object { $_ -match '^\s*[A-Za-z_][A-Za-z0-9_]*\s*=' -and $_ -notmatch '^\s*#' }
foreach ($line in $lines) {
  $key, $val = $line -split '=', 2
  $key = $key.Trim()
  $val = $val.Trim()
  npx vercel env add $key --environment production,preview --value $val --force --yes | Out-Null
  Write-Host "Set $key (production, preview)"
}
Write-Host "Done. Now run: npx vercel --prod"
