# Instala o ACTUALIZA "Parlure" en este PC (lo ejecuta el instalador .exe).
#  · Si ya está instalado: lo actualiza encima. Tu progreso NO se toca: vive aparte, en
#    %APPDATA%\Parlure. Igual, antes de actualizar se respalda y se verifica.
#  · Si no está: lo instala (accesos directos, entrada en "Aplicaciones" de Windows).
#  · -Prueba: sin ventanas, sin accesos directos reales, sin registro ni firewall (pruebas).
param([switch]$Prueba)
$ErrorActionPreference = 'Stop'
Add-Type -AssemblyName System.Windows.Forms
$titulo = 'Parlure'
$dest = if ($Prueba -and $env:PARLURE_DEST) { $env:PARLURE_DEST } else { Join-Path $env:LOCALAPPDATA 'Programs\Parlure' }
$datos = if ($Prueba -and $env:PARLURE_DIR) { $env:PARLURE_DIR } else { Join-Path $env:APPDATA 'Parlure' }
function Aviso([string]$t, [string]$icono = 'Information') { if ($Prueba) { Write-Output "AVISO: $t" } else { [System.Windows.Forms.MessageBox]::Show($t, $titulo, 'OK', $icono) | Out-Null } }
function Pregunta([string]$t, [bool]$siPorDefecto = $true) {
  if ($Prueba) { return $siPorDefecto }
  $def = if ($siPorDefecto) { 'Button1' } else { 'Button2' }
  return [System.Windows.Forms.MessageBox]::Show($t, $titulo, 'YesNo', 'Question', $def) -eq 'Yes'
}
function Huella([string]$f) { if (Test-Path $f) { (Get-FileHash -Algorithm SHA256 -LiteralPath $f).Hash } else { '' } }
function ServicioActivo { @(Get-CimInstance Win32_Process -Filter "Name='node.exe'" | Where-Object { $_.CommandLine -like "*$dest*servidor.js*" }) }

try {
  $nueva = [int](Get-Content -LiteralPath (Join-Path $PSScriptRoot 'version.txt') -Raw).Trim()
  $antes = 0
  if (Test-Path "$dest\version.txt") { $antes = [int](Get-Content -LiteralPath "$dest\version.txt" -Raw).Trim() }
  elseif (Test-Path "$dest\app\index.html") { $antes = -1 }   # instalado antes de que existiera el número de versión
  $actualiza = $antes -ne 0

  if ($antes -gt $nueva -and -not (Pregunta "Ya tienes instalada la versión $antes, que es MÁS NUEVA que esta ($nueva).`n`n¿Instalar igual la versión $nueva? (tu progreso no se toca)" $false)) { exit 0 }

  # 1) el programa abierto: tu progreso ya está guardado en la carpeta; hay que cerrarlo para reemplazar archivos
  if ((ServicioActivo).Count -and -not $Prueba) {
    Aviso "Parlure está abierto.`n`nTu progreso ya está guardado. Cierra la ventana del programa y presiona Aceptar para seguir."
  }
  ServicioActivo | ForEach-Object { Stop-Process -Id $_.ProcessId -Force -ErrorAction SilentlyContinue }
  Start-Sleep -Milliseconds 600

  # 2) respaldo verificado del progreso ANTES de tocar nada
  $hProg = Huella "$datos\avance.json"
  $respaldo = ''
  if ($hProg) {
    $de = if ($antes -gt 0) { "v$antes" } elseif ($antes -lt 0) { 'version-anterior' } else { 'sin-version' }
    $respaldo = Join-Path $datos ("respaldos\antes-de-actualizar-$de-a-v$nueva-" + (Get-Date -Format 'yyyy-MM-dd_HHmmss'))
    New-Item -ItemType Directory -Force -Path $respaldo | Out-Null
    Copy-Item -LiteralPath "$datos\avance.json" -Destination $respaldo
    if ((Huella (Join-Path $respaldo 'avance.json')) -ne $hProg) { throw "No pude verificar el respaldo de tu progreso. No se cambió nada." }
  }

  # 3) programa nuevo (solo la carpeta del programa; el progreso está en otra carpeta)
  foreach ($d in 'app', 'servidor', 'node') { if (Test-Path "$dest\$d") { Remove-Item "$dest\$d" -Recurse -Force } }
  New-Item -ItemType Directory -Force -Path $dest | Out-Null
  Expand-Archive -Path (Join-Path $PSScriptRoot 'payload.zip') -DestinationPath $dest -Force
  Set-Content -LiteralPath "$dest\version.txt" -Value $nueva -Encoding ASCII
  if ($hProg -and (Huella "$datos\avance.json") -ne $hProg) { throw "Tu progreso cambió durante la actualización (no debería). Tienes la copia en:`n$respaldo" }

  # 4) accesos directos (escritorio y menú Inicio)
  $esc = if ($Prueba -and $env:PARLURE_ESCRITORIO) { $env:PARLURE_ESCRITORIO } else { [Environment]::GetFolderPath('Desktop') }
  $ini = if ($Prueba -and $env:PARLURE_ESCRITORIO) { $env:PARLURE_ESCRITORIO } else { [Environment]::GetFolderPath('Programs') }
  if (-not $Prueba -or $env:PARLURE_ESCRITORIO) {
    $sh = New-Object -ComObject WScript.Shell
    foreach ($lnk in @((Join-Path $esc 'Parlure.lnk'), (Join-Path $ini 'Parlure.lnk'))) {
      $s = $sh.CreateShortcut($lnk); $s.TargetPath = "$dest\Parlure.exe"; $s.Arguments = ''; $s.WorkingDirectory = $dest; $s.IconLocation = "$dest\parlure.ico,0"; $s.Save()
    }
  }

  # 5) "Aplicaciones" de Windows: nombre, versión, ícono y desinstalador (sin permiso de administrador)
  if (-not $Prueba) {
    $k = 'HKCU:\Software\Microsoft\Windows\CurrentVersion\Uninstall\Parlure'
    New-Item -Path $k -Force | Out-Null
    $kb = [int]((Get-ChildItem $dest -Recurse -File | Measure-Object Length -Sum).Sum / 1024)
    $vals = @{ DisplayName = 'Parlure'; DisplayVersion = "$nueva"; Publisher = 'Parlure'; DisplayIcon = "$dest\parlure.ico"; InstallLocation = $dest
      UninstallString = "powershell.exe -NoProfile -ExecutionPolicy Bypass -WindowStyle Hidden -File `"$dest\desinstalar.ps1`"" }
    foreach ($n in $vals.Keys) { Set-ItemProperty -Path $k -Name $n -Value $vals[$n] }
    foreach ($n in 'NoModify', 'NoRepair') { New-ItemProperty -Path $k -Name $n -Value 1 -PropertyType DWord -Force | Out-Null }
    New-ItemProperty -Path $k -Name EstimatedSize -Value $kb -PropertyType DWord -Force | Out-Null
  }

  # 6) firewall: solo si nunca se dio el permiso (para que la tablet o el teléfono encuentren este PC; solo red local)
  if (-not $Prueba) {
    $hay = $false
    foreach ($n in 'Parlure', 'Parlure - red local') { & netsh advfirewall firewall show rule name="$n" *> $null; if ($LASTEXITCODE -eq 0) { $hay = $true } }
    if (-not $hay -and (Pregunta "¿Vas a sincronizar con una tablet o un teléfono?`n`nSi dices que sí, Windows te pedirá permiso de administrador UNA vez para que tus aparatos encuentren este PC en la red de tu casa (solo red local).")) {
      $node = "$dest\node\node.exe"
      $cmd = "netsh advfirewall firewall delete rule name=`"Parlure`" | Out-Null; netsh advfirewall firewall add rule name=`"Parlure`" dir=in action=allow program=`"$node`" enable=yes profile=any remoteip=localsubnet protocol=TCP localport=8790 | Out-Null"
      $enc = [Convert]::ToBase64String([Text.Encoding]::Unicode.GetBytes($cmd))
      try { Start-Process powershell -Verb RunAs -Wait -WindowStyle Hidden -ArgumentList "-NoProfile -EncodedCommand $enc" }
      catch { Aviso "Sin el permiso, Windows te preguntará la primera vez que sincronices: elige 'Permitir'." }
    }
  }

  if ($actualiza) {
    $de = if ($antes -gt 0) { "de la versión $antes " } else { '' }
    Aviso ("Parlure se actualizó ${de}a la versión $nueva.`n`nTu progreso está intacto." + $(if ($respaldo) { "`nCopia de seguridad: $respaldo" } else { '' }))
  } else { Aviso "Parlure quedó instalado (versión $nueva).`nÁbrelo con el ícono 'Parlure' del escritorio." }
  if (-not $Prueba) { Start-Process "$dest\Parlure.exe" }
} catch {
  Aviso "No se pudo instalar: $($_.Exception.Message)`n`nTu progreso no se tocó." 'Warning'
  exit 1
}
