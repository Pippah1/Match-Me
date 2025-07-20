#!/usr/bin/env pwsh

Write-Host "Starting Match-Me Backend..." -ForegroundColor Green

# Navigate to backend directory
Set-Location -Path "c:\Users\rasmu\Documents\KJ Coding\match-me\backend"

# Check if Java is available
try {
    $javaVersion = java -version 2>&1
    Write-Host "Java version: $($javaVersion[0])" -ForegroundColor Cyan
} catch {
    Write-Host "Java not found! Please ensure Java is installed and in PATH." -ForegroundColor Red
    exit 1
}

# Start the Spring Boot application
Write-Host "Starting Spring Boot application..." -ForegroundColor Yellow
& .\mvnw.cmd spring-boot:run
