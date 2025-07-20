@echo off
echo ========================================
echo Starting Ollama Service
echo ========================================
echo.
echo Step 1: Starting Ollama server...
start "Ollama Server" ollama serve

echo Waiting 10 seconds for Ollama to start...
timeout /t 10 /nobreak > nul

echo.
echo Step 2: Downloading DeepSeek model (this will take several minutes)...
ollama pull deepseek-r1:1.5b

echo.
echo ✅ Setup complete! 
echo Ollama is now running and the DeepSeek model is ready.
echo You can now start your backend with start_backend_with_logs.bat
echo.
pause
