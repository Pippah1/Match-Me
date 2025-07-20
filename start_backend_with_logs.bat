@echo off
echo ========================================
echo Starting Match-Me Backend with Ollama
echo ========================================
echo.
echo This will:
echo 1. Start Spring Boot backend on port 8081
echo 2. Download Ollama binary (if not present)
echo 3. Start embedded Ollama service
echo 4. Download DeepSeek-R1:1.5b model (if not present)
echo.
echo This may take several minutes on first run...
echo.
cd /d "C:\Users\rasmu\Documents\KJ Coding\match-me\backend"
call mvnw.cmd spring-boot:run
pause
