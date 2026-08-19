Write-Host "========================================" -ForegroundColor Cyan
Write-Host "   ResumePro - Resume & Portfolio Builder" -ForegroundColor Yellow
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

Set-Location "D:\NEW RESUME WEB"

Write-Host "Installing dependencies (if needed)..." -ForegroundColor Green
npm install | Out-Null

Write-Host ""
Write-Host "Starting server on port 5000..." -ForegroundColor Green
Write-Host ""
Write-Host "Server will be available at:" -ForegroundColor Yellow
Write-Host "http://localhost:5000" -ForegroundColor White
Write-Host ""
Write-Host "Press Ctrl+C to stop the server" -ForegroundColor Red
Write-Host ""

npm start