# Arma los instaladores en «programas de IA/PARLURE - Instaladores»: Parlure para Android.apk y Parlure para PC.exe
# Uso: python herramientas/armar.py [android] [pc] [subir]      (sin nada: los dos; «subir» aumenta la versión)
import os, sys, re, shutil, subprocess, zipfile, glob, secrets
AQUI = os.path.dirname(os.path.abspath(__file__)); RAIZ = os.path.dirname(AQUI); APP = os.path.join(RAIZ, 'app'); SAL = os.path.join(os.path.dirname(RAIZ), 'PARLURE - Instaladores')
TMP = os.path.join(os.environ['TEMP'], 'parlure_armar'); args = sys.argv[1:]; os.makedirs(SAL, exist_ok=True)
leer = lambda p: open(p, encoding='utf-8').read()
def escribir(p, t): open(p, 'w', encoding='utf-8', newline='\n').write(t)
V = int(leer(os.path.join(RAIZ, 'version.txt')))
if 'subir' in args: V += 1; escribir(os.path.join(RAIZ, 'version.txt'), f'{V}\n')
sw = os.path.join(APP, 'sw.js'); escribir(sw, re.sub(r"parlure-\d+'", f"parlure-{V}'", leer(sw)))
def corre(c, **k):
    r = subprocess.run(c, capture_output=True, text=True, errors='replace', **k)
    if r.returncode: sys.exit('ERROR en ' + os.path.basename(str(c[0])) + '\n' + r.stdout[-3000:] + r.stderr[-3000:])
    return r.stdout
def sub(n): d = os.path.join(SAL, n); os.makedirs(d, exist_ok=True); return d
def limpia(d): shutil.rmtree(d, ignore_errors=True); os.makedirs(d)

def android():
    A = os.path.join(RAIZ, 'android'); T = os.path.join(TMP, 'apk'); limpia(T)
    B = os.path.join(T, 'fuente'); shutil.copytree(A, B, ignore=shutil.ignore_patterns('firma.*')) # aapt2 no entiende tildes en la ruta
    SDK = os.path.expanduser('~/AndroidSdk'); BT = os.path.join(SDK, 'build-tools', '35.0.0'); JAR = os.path.join(SDK, 'platforms', 'android-34', 'android.jar')
    JDK = glob.glob(r'C:\Program Files\Eclipse Adoptium\jdk-*')[0]; env = dict(os.environ, JAVA_HOME=JDK); j = lambda n: os.path.join(JDK, 'bin', n)
    corre([os.path.join(BT, 'aapt2.exe'), 'compile', '--dir', os.path.join(B, 'res'), '-o', os.path.join(T, 'res.zip')])
    corre([os.path.join(BT, 'aapt2.exe'), 'link', '-I', JAR, '--manifest', os.path.join(B, 'AndroidManifest.xml'), '-o', os.path.join(T, 'base.apk'), '--java', os.path.join(T, 'gen'), '--min-sdk-version', '24', '--target-sdk-version', '34', '--version-code', str(V), '--version-name', f'{V}.0', '--replace-version', os.path.join(T, 'res.zip')])
    fu = glob.glob(os.path.join(B, 'src', '**', '*.java'), recursive=True) + glob.glob(os.path.join(T, 'gen', '**', '*.java'), recursive=True)
    corre([j('javac.exe'), '-encoding', 'UTF-8', '-nowarn', '--release', '8', '-classpath', JAR, '-d', os.path.join(T, 'obj')] + fu)
    corre([j('jar.exe'), 'cf', os.path.join(T, 'c.jar'), '-C', os.path.join(T, 'obj'), '.']); os.makedirs(os.path.join(T, 'dex'))
    corre([os.path.join(BT, 'd8.bat'), '--lib', JAR, '--min-api', '24', '--output', os.path.join(T, 'dex'), os.path.join(T, 'c.jar')], env=env)
    dt = (2026, 1, 1, 0, 0, 0)
    with zipfile.ZipFile(os.path.join(T, 'base.apk')) as zi, zipfile.ZipFile(os.path.join(T, 'u.apk'), 'w') as zo:
        def pon(n, b, m): i = zipfile.ZipInfo(n, dt); i.compress_type = m; zo.writestr(i, b)
        for it in zi.infolist(): n = it.filename.replace('\\', '/'); pon(n, zi.read(it.filename), zipfile.ZIP_STORED if n.endswith(('.arsc', '.png')) else zipfile.ZIP_DEFLATED)
        pon('classes.dex', open(os.path.join(T, 'dex', 'classes.dex'), 'rb').read(), zipfile.ZIP_DEFLATED)
        for r, _, fs in os.walk(APP):
            for f in fs:
                p = os.path.join(r, f); n = 'assets/www/' + os.path.relpath(p, APP).replace('\\', '/')
                if n.endswith('/sw.js'): continue
                pon(n, open(p, 'rb').read(), zipfile.ZIP_STORED if f.endswith(('.png', '.jpg', '.mp3', '.woff2')) else zipfile.ZIP_DEFLATED)
    corre([os.path.join(BT, 'zipalign.exe'), '-f', '-p', '4', os.path.join(T, 'u.apk'), os.path.join(T, 'a.apk')])
    K, C = os.path.join(A, 'firma.keystore'), os.path.join(A, 'firma.txt') # la misma firma siempre: sin ella no se puede actualizar la app sin perder el avance
    if not os.path.exists(K):
        clave = secrets.token_hex(12); escribir(C, clave)
        corre([j('keytool.exe'), '-genkeypair', '-keystore', K, '-alias', 'parlure', '-keyalg', 'RSA', '-keysize', '2048', '-validity', '10000', '-storepass', clave, '-keypass', clave, '-dname', 'CN=Parlure'])
    sale = os.path.join(sub('Android (telefono y tablet)'), 'Parlure para Android.apk'); clave = leer(C).strip()
    corre([os.path.join(BT, 'apksigner.bat'), 'sign', '--ks', K, '--ks-key-alias', 'parlure', '--ks-pass', 'pass:' + clave, '--key-pass', 'pass:' + clave, '--v4-signing-enabled', 'false', '--out', sale, os.path.join(T, 'a.apk')], env=env)
    corre([os.path.join(BT, 'apksigner.bat'), 'verify', sale], env=env); print(f'Android listo: versión {V}, {os.path.getsize(sale) / 1048576:.1f} MB')

def pc():
    T = os.path.join(TMP, 'pc'); limpia(T); S = os.path.join(T, 'stage'); I = os.path.join(AQUI, 'instalador')
    shutil.copytree(APP, os.path.join(S, 'app')); shutil.copytree(os.path.join(RAIZ, 'servidor'), os.path.join(S, 'servidor')); os.makedirs(os.path.join(S, 'node')); shutil.copy(r'C:\Program Files\nodejs\node.exe', os.path.join(S, 'node'))
    ico = os.path.join(AQUI, 'instalador', 'parlure.ico'); shutil.copy(ico, S); shutil.copy(os.path.join(I, 'desinstalar.ps1'), S); escribir(os.path.join(S, 'version.txt'), str(V))
    corre([r'C:\Windows\Microsoft.NET\Framework64\v4.0.30319\csc.exe', '/nologo', '/target:winexe', '/r:System.Windows.Forms.dll', '/r:System.Drawing.dll', '/platform:x64', '/win32icon:' + ico, '/out:' + os.path.join(S, 'Parlure.exe'), os.path.join(I, 'Lanzador.cs')])
    try: shutil.copy(os.path.join(S, 'Parlure.exe'), RAIZ) # para abrirla desde esta carpeta sin instalar
    except PermissionError: print('Aviso: Parlure.exe está en uso; no se reemplazó el de esta carpeta')
    with zipfile.ZipFile(os.path.join(T, 'payload.zip'), 'w', zipfile.ZIP_DEFLATED) as z:
        for r, _, fs in os.walk(S):
            for f in fs: p = os.path.join(r, f); z.write(p, os.path.relpath(p, S))
    shutil.copy(os.path.join(I, 'instalar.ps1'), T); escribir(os.path.join(T, 'version.txt'), str(V)); open(os.path.join(T, 'instalar.cmd'), 'w').write('@powershell -NoProfile -ExecutionPolicy Bypass -WindowStyle Hidden -File "%~dp0instalar.ps1"\r\n')
    ex = os.path.join(T, 'p.exe'); fs = ['payload.zip', 'instalar.cmd', 'instalar.ps1', 'version.txt']; claves = ('InstallPrompt', 'DisplayLicense', 'FinishMessage', 'TargetName', 'FriendlyName', 'AppLaunched', 'PostInstallCmd', 'AdminQuietInstCmd', 'UserQuietInstCmd')
    val = dict.fromkeys(claves, ''); val.update(TargetName=ex, FriendlyName='Parlure', AppLaunched='cmd /c instalar.cmd', PostInstallCmd='<None>')
    sed = '[Version]\nClass=IEXPRESS\nSEDVersion=3\n[Options]\nPackagePurpose=InstallApp\nShowInstallProgramWindow=1\nHideExtractAnimation=0\nUseLongFileName=1\nInsideCompressed=0\nCAB_FixedSize=0\nCAB_ResvCodeSigning=0\nRebootMode=N\n' + ''.join(f'{k}=%{k}%\n' for k in claves) + 'SourceFiles=SourceFiles\n[Strings]\n' + ''.join(f'{k}={v}\n' for k, v in val.items()) + ''.join(f'FILE{i}="{f}"\n' for i, f in enumerate(fs)) + f'[SourceFiles]\nSourceFiles0={T}\\\n[SourceFiles0]\n' + ''.join(f'%FILE{i}%=\n' for i in range(len(fs)))
    open(os.path.join(T, 'p.sed'), 'w', encoding='mbcs').write(sed); subprocess.run([r'C:\Windows\System32\iexpress.exe', '/N', '/Q', os.path.join(T, 'p.sed')], capture_output=True)
    if not os.path.exists(ex): sys.exit('ERROR: IExpress no generó el instalador')
    sale = os.path.join(sub('PC (Windows)'), 'Parlure para PC.exe'); shutil.move(ex, sale) if not os.path.exists(sale) else (os.remove(sale), shutil.move(ex, sale)); print(f'PC listo: versión {V}, {os.path.getsize(sale) / 1048576:.0f} MB')

q = [a for a in args if a != 'subir'] or ['android', 'pc']
for a in q: {'android': android, 'pc': pc}[a]()
with open(os.path.join(SAL, 'LEEME.txt'), 'w', encoding='utf-8-sig', newline='\r\n') as f: f.write(f'''PARLURE, versión {V}
El francés de acá.

COMPUTADOR (Windows 10 u 11, de 64 bits)
1. Abre la carpeta «PC (Windows)».
2. Doble clic en «Parlure para PC.exe».
3. Si Windows muestra un aviso azul: «Más información» y después «Ejecutar de todas formas».

TELÉFONO O TABLET ANDROID (7 o más nuevo)
1. Envía «Parlure para Android.apk» al aparato: por cable, Drive o correo.
2. Ábrelo ahí y acepta instalar desde esa fuente.

IPHONE O IPAD
No usa archivo. En Safari abre https://benja337.github.io/parlure/ , toca Compartir y «Agregar a inicio».
Después entra siempre desde ese ícono: ahí se guarda el avance.

USARLA EN DOS APARATOS
En el PC: Más, Mis aparatos. Copia ese código en el teléfono, una sola vez.
Después se sincroniza sola si los dos están en la misma Wi-Fi y Parlure está abierta en el PC.

ELEGIR EL CARGO
La primera vez pregunta para qué cargo se prepara. Se cambia en: Más, Tu nombre y cargo.

REVISAR EL FRANCÉS
En «Revision del frances» hay una página para que alguien de Quebec marque lo que suene mal.
Al final se guarda un archivo con sus correcciones.

ACTUALIZAR
Instala la versión nueva encima. No desinstales la anterior: así se conserva el avance.
''')
