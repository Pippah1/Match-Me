@echo off
echo ========================================
echo Installing Ollama for Match-Me Backend
echo ========================================
echo.
echo METHOD 1: Try automatic download and install
echo.
pause

echo Downloading Ollama installer...
powershell -Command "try { Invoke-WebRequest -Uri 'https://github.com/ollama/ollama/releases/latest/download/OllamaSetup.exe' -OutFile 'OllamaSetup.exe' } catch { Write-Host 'Download failed. Please install manually.' }"

if exist OllamaSetup.exe (
    echo Installing Ollama...
    OllamaSetup.exe /S
    
    echo Waiting for installation to complete...
    timeout /t 30 /nobreak > nul
    
    echo Starting Ollama service...
    start "" "C:\Users\%USERNAME%\AppData\Local\Programs\Ollama\ollama.exe" serve
    
    echo Waiting for Ollama to start...
    timeout /t 10 /nobreak > nul
    
    echo Pulling DeepSeek-R1:1.5b model...
    "C:\Users\%USERNAME%\AppData\Local\Programs\Ollama\ollama.exe" pull deepseek-r1:1.5b
    
    echo.
    echo ✅ Ollama setup complete!
    echo You can now start the backend with start_backend_with_logs.bat
    
    del OllamaSetup.exe
) else (
    echo.
    echo ❌ Automatic download failed!
    echo.
    echo METHOD 2: Manual Installation
    echo Please follow these steps:
    echo.
    echo 1. Go to: https://ollama.com/download
    echo 2. Download and install Ollama for Windows
    echo 3. Open a command prompt and run: ollama serve
    echo 4. In another command prompt run: ollama pull deepseek-r1:1.5b
    echo 5. Then restart your backend with start_backend_with_logs.bat
    echo.
    echo OR try this quick method:
    echo 1. Open Command Prompt as Administrator
    echo 2. Run: winget install Ollama.Ollama
    echo 3. Run: ollama serve
    echo 4. Run: ollama pull deepseek-r1:1.5b
)

pause
