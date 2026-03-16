$ErrorActionPreference = 'Stop'

$root = (Resolve-Path (Join-Path $PSScriptRoot '..\..')).Path
Push-Location $root

try {
  pnpm install
  pnpm build
  pnpm smoke
  Write-Host 'Symphony install and bootstrap complete.'
} finally {
  Pop-Location
}
