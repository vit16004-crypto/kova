# Публикация приложения на GitHub Pages (ветка gh-pages).
# Запуск: powershell -ExecutionPolicy Bypass -File scripts\deploy.ps1
$ErrorActionPreference = 'Stop'

Write-Host "1/4 Сборка..." -ForegroundColor Cyan
npm run build
if ($LASTEXITCODE -ne 0) { throw "Сборка не удалась" }

Write-Host "2/4 Подготовка публикации..." -ForegroundColor Cyan
$tmp = Join-Path $env:TEMP 'kova-deploy'
if (Test-Path $tmp) { Remove-Item $tmp -Recurse -Force }
Copy-Item dist $tmp -Recurse

Write-Host "3/4 Публикация в gh-pages..." -ForegroundColor Cyan
Push-Location $tmp
git init -b main | Out-Null
git add -A
git -c user.email='deploy@local' -c user.name='kova-deploy' commit -m "deploy $(Get-Date -Format 'yyyy-MM-dd HH:mm')" | Out-Null
git remote add origin https://github.com/vit16004-crypto/kova.git
git push -f origin main:gh-pages
Pop-Location

Write-Host "4/4 Готово! Сайт обновится через минуту:" -ForegroundColor Green
Write-Host "   https://vit16004-crypto.github.io/kova/" -ForegroundColor Yellow
