# Desinstala "Parlure" (desde Configuración → Aplicaciones).
# Por defecto CONSERVA tu progreso (%APPDATA%\Parlure): si reinstalas, sigue ahí.
$ErrorActionPreference = 'Stop'
Add-Type -AssemblyName System.Windows.Forms
$titulo = 'Parlure'
$dest = Join-Path $env:LOCALAPPDATA 'Programs\Parlure'
$datos = Join-Path $env:APPDATA 'Parlure'
if ([System.Windows.Forms.MessageBox]::Show("¿Desinstalar Parlure de este PC?`n`nTu progreso se conserva: si lo vuelves a instalar, sigue donde quedaste.", $titulo, 'OKCancel', 'Question') -ne 'OK') { exit 0 }
$borrar = $false
if (Test-Path "$datos\avance.json") {
  $borrar = [System.Windows.Forms.MessageBox]::Show("¿Borrar TAMBIÉN tu progreso de este PC?`n`nNormalmente la respuesta es NO.`nSi eliges Sí, antes se guarda una copia en tu carpeta Documentos.", $titulo, 'YesNo', 'Warning', 'Button2') -eq 'Yes'
}
try {
  Get-CimInstance Win32_Process -Filter "Name='node.exe'" | Where-Object { $_.CommandLine -like "*$dest*servidor.js*" } | ForEach-Object { Stop-Process -Id $_.ProcessId -Force -ErrorAction SilentlyContinue }
  Start-Sleep -Milliseconds 600
  foreach ($lnk in @((Join-Path ([Environment]::GetFolderPath('Desktop')) 'Parlure.lnk'), (Join-Path ([Environment]::GetFolderPath('Programs')) 'Parlure.lnk'))) { if (Test-Path $lnk) { Remove-Item $lnk -Force } }
  Remove-Item 'HKCU:\Software\Microsoft\Windows\CurrentVersion\Uninstall\Parlure' -Recurse -Force -ErrorAction SilentlyContinue
  if ($borrar) {
    $copia = Join-Path ([Environment]::GetFolderPath('MyDocuments')) ('Parlure - respaldo final ' + (Get-Date -Format 'yyyy-MM-dd_HHmm'))
    Copy-Item -LiteralPath $datos -Destination $copia -Recurse
    Remove-Item -LiteralPath $datos -Recurse -Force
  }
  Set-Location $env:TEMP
  Remove-Item -LiteralPath $dest -Recurse -Force
  $msg = if ($borrar) { "Parlure se desinstaló. Tu progreso se borró de este PC (la copia quedó en Documentos)." } else { "Parlure se desinstaló. Tu progreso sigue guardado en:`n$datos" }
  [System.Windows.Forms.MessageBox]::Show($msg, $titulo) | Out-Null
} catch {
  [System.Windows.Forms.MessageBox]::Show("No se pudo terminar de desinstalar: $($_.Exception.Message)", $titulo) | Out-Null
}
