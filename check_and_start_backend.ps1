# Check if backend is running
Write-Host "Checking if backend is running on port 8080..."

$backendRunning = $false
try {
    $response = Invoke-WebRequest -Uri "http://localhost:8080/actuator/health" -Method GET -TimeoutSec 5 -ErrorAction Stop
    $backendRunning = $true
    Write-Host "✅ Backend is already running!"
} catch {
    Write-Host "❌ Backend is not running. Starting it now..."
}

if (-not $backendRunning) {
    Set-Location "C:\Users\rasmu\Documents\KJ Coding\match-me\backend"
    Write-Host "🚀 Starting Spring Boot backend with embedded Ollama..."
    Write-Host "This may take a few minutes to download and start Ollama..."
    Start-Process -FilePath "cmd" -ArgumentList "/c", "mvnw.cmd", "spring-boot:run" -Wait
}
