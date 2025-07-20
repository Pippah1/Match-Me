# PowerShell script to remove comments from Java, JavaScript, and JSX files

function Remove-Comments {
    param(
        [string]$FilePath
    )
    
    $content = Get-Content $FilePath -Raw
    $extension = [System.IO.Path]::GetExtension($FilePath).ToLower()
    
    if ($extension -eq '.java') {
        # Remove Java comments
        # Remove single-line comments
        $content = $content -replace '(?m)^\s*//.*$', ''
        # Remove multi-line comments
        $content = $content -replace '(?s)/\*.*?\*/', ''
    } elseif ($extension -eq '.js' -or $extension -eq '.jsx') {
        # Remove JavaScript/JSX comments
        # Remove single-line comments
        $content = $content -replace '(?m)^\s*//.*$', ''
        # Remove JSX comments
        $content = $content -replace '\{\s*/\*.*?\*/\s*\}', ''
        # Remove multi-line comments
        $content = $content -replace '(?s)/\*.*?\*/', ''
    }
    
    # Clean up extra blank lines
    $content = $content -replace '(?m)^\s*\r?\n', "`n"
    $content = $content -replace '\n{3,}', "`n`n"
    
    Set-Content -Path $FilePath -Value $content.TrimEnd()
    Write-Host "Processed: $FilePath"
}

# Get all Java, JS, and JSX files
$files = Get-ChildItem -Path "." -Recurse -Include "*.java", "*.js", "*.jsx" | Where-Object { 
    $_.FullName -notmatch "node_modules|\.git|target" 
}

foreach ($file in $files) {
    Remove-Comments -FilePath $file.FullName
}

Write-Host "Comment removal completed for $($files.Count) files"
