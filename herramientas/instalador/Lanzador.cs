// Abre Parlure en el PC: enciende el servicio, muestra la app en su propia ventana y le pone el ícono en alta definición.
// Edge va primero porque trae voces naturales de francés de Canadá.
// El ícono: Edge estira uno de 16 o 32 puntos y en la barra de tareas se ve pixelado. Por eso este programa sigue vivo mientras
// la ventana exista: le entrega el tamaño exacto del .ico y una identidad propia, para que también se pueda anclar.
using System; using System.Diagnostics; using System.Drawing; using System.IO; using System.Net.Sockets; using System.Runtime.InteropServices; using System.Text; using System.Threading; using System.Windows.Forms;
class Lanzador {
    const string NOMBRE = "Parlure"; const int PUERTO = 8790;
    delegate bool Cada(IntPtr h, IntPtr l);
    [DllImport("user32.dll")] static extern bool EnumWindows(Cada f, IntPtr l);
    [DllImport("user32.dll", CharSet = CharSet.Unicode)] static extern int GetWindowText(IntPtr h, StringBuilder s, int n);
    [DllImport("user32.dll", CharSet = CharSet.Unicode)] static extern int GetClassName(IntPtr h, StringBuilder s, int n);
    [DllImport("user32.dll")] static extern bool IsWindowVisible(IntPtr h);
    [DllImport("user32.dll")] static extern bool IsIconic(IntPtr h);
    [DllImport("user32.dll")] static extern bool ShowWindow(IntPtr h, int c);
    [DllImport("user32.dll")] static extern bool SetForegroundWindow(IntPtr h);
    [StructLayout(LayoutKind.Sequential)] struct Marco { public int a, b, c, d; }
    [DllImport("user32.dll")] static extern bool IsZoomed(IntPtr h);
    [DllImport("user32.dll")] static extern bool GetWindowRect(IntPtr h, out Marco m);
    [DllImport("user32.dll")] static extern bool SetWindowPos(IntPtr h, IntPtr d, int x, int y, int w, int a, uint f);
    [DllImport("user32.dll")] static extern bool SetProcessDPIAware();
    [DllImport("user32.dll")] static extern IntPtr SendMessageTimeout(IntPtr h, uint m, IntPtr w, IntPtr l, uint f, uint ms, out IntPtr r);
    [DllImport("shell32.dll")] static extern int SHGetPropertyStoreForWindow(IntPtr h, ref Guid iid, [MarshalAs(UnmanagedType.Interface)] out IPropertyStore s);
    [StructLayout(LayoutKind.Sequential, Pack = 4)] struct Clave { public Guid g; public uint id; public Clave(uint i) { g = new Guid("9F4C2855-9F79-4B39-A8D0-E1D42DE1D5F3"); id = i; } }
    [StructLayout(LayoutKind.Explicit, Size = 24)] struct Valor { [FieldOffset(0)] public ushort t; [FieldOffset(8)] public IntPtr p; }
    [ComImport, Guid("886D8EEB-8CF2-4446-8D02-CDBA1DBDCF99"), InterfaceType(ComInterfaceType.InterfaceIsIUnknown)] interface IPropertyStore {
        [PreserveSig] int GetCount(out uint c); [PreserveSig] int GetAt(uint i, out Clave k); [PreserveSig] int GetValue(ref Clave k, out Valor v); [PreserveSig] int SetValue(ref Clave k, ref Valor v); [PreserveSig] int Commit(); }
    static bool Vivo() { try { using (var c = new TcpClient()) { var r = c.BeginConnect("127.0.0.1", PUERTO, null, null); if (!r.AsyncWaitHandle.WaitOne(300)) return false; c.EndConnect(r); return true; } } catch { return false; } }
    static IntPtr Ventana() {
        IntPtr v = IntPtr.Zero;
        EnumWindows((h, l) => { if (!IsWindowVisible(h)) return true; var c = new StringBuilder(64); GetClassName(h, c, 64); if (c.ToString() != "Chrome_WidgetWin_1") return true; var t = new StringBuilder(200); GetWindowText(h, t, 200); if (t.ToString() != NOMBRE) return true; v = h; return false; }, IntPtr.Zero);
        return v;
    }
    static void Pon(IPropertyStore s, uint id, string t) { var k = new Clave(id); var v = new Valor { t = 31, p = Marshal.StringToCoTaskMemUni(t) }; s.SetValue(ref k, ref v); Marshal.FreeCoTaskMem(v.p); }
    static void Identidad(IntPtr h, string exe, string ico) {
        try { IPropertyStore s; var iid = typeof(IPropertyStore).GUID; if (SHGetPropertyStoreForWindow(h, ref iid, out s) != 0) return; Pon(s, 2, "\"" + exe + "\""); Pon(s, 4, NOMBRE); Pon(s, 3, ico + ",0"); Pon(s, 5, "cl.parlure.app"); s.Commit(); Marshal.ReleaseComObject(s); } catch { }
    }
    static void Icono(IntPtr h, int cual, IntPtr i) { IntPtr r; SendMessageTimeout(h, 0x7F, (IntPtr)cual, IntPtr.Zero, 2, 500, out r); if (r != i) SendMessageTimeout(h, 0x80, (IntPtr)cual, i, 2, 500, out r); }
    // Edge abre cada ventana un poco más abajo que la anterior y el menú quedaba fuera de la pantalla
    static void Encuadra(IntPtr h) {
        Marco m; if (IsIconic(h) || IsZoomed(h) || !GetWindowRect(h, out m)) return; var z = Screen.FromHandle(h).WorkingArea;
        if (m.a >= z.Left - 10 && m.b >= z.Top - 10 && m.c <= z.Right + 10 && m.d <= z.Bottom + 10) return; // 10: borde invisible de Windows
        int w = Math.Min(m.c - m.a, z.Width), a = Math.Min(m.d - m.b, z.Height); SetWindowPos(h, IntPtr.Zero, z.Left + (z.Width - w) / 2, z.Top + (z.Height - a) / 2, w, a, 0x14);
    }
    [STAThread] static void Main() {
        SetProcessDPIAware(); string raiz = AppDomain.CurrentDomain.BaseDirectory, exe = Application.ExecutablePath;
        if (!Vivo()) {
            string node = Path.Combine(raiz, "node", "node.exe"); if (!File.Exists(node)) node = "node";
            try { var p = new ProcessStartInfo(node, "\"" + Path.Combine(raiz, "servidor", "servidor.js") + "\""); p.UseShellExecute = false; p.CreateNoWindow = true; p.WorkingDirectory = raiz; Process.Start(p); }
            catch (Exception e) { MessageBox.Show("No se pudo iniciar Parlure: " + e.Message, NOMBRE); return; }
            for (int i = 0; i < 40 && !Vivo(); i++) Thread.Sleep(150);
        }
        if (!Vivo()) { MessageBox.Show("Parlure no alcanzó a iniciar. Ábrela otra vez.\n\nSi se repite, reinicia el PC.", NOMBRE); return; }
        IntPtr w = Ventana();
        if (w != IntPtr.Zero) { if (IsIconic(w)) ShowWindow(w, 9); SetForegroundWindow(w); } // ya está abierta: se trae al frente en vez de abrir otra
        else {
            string u = "http://localhost:" + PUERTO, a = Environment.GetFolderPath(Environment.SpecialFolder.ProgramFiles), b = Environment.GetFolderPath(Environment.SpecialFolder.ProgramFilesX86), l = Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData);
            string[] nav = { Path.Combine(b, @"Microsoft\Edge\Application\msedge.exe"), Path.Combine(a, @"Microsoft\Edge\Application\msedge.exe"), Path.Combine(a, @"Google\Chrome\Application\chrome.exe"), Path.Combine(b, @"Google\Chrome\Application\chrome.exe"), Path.Combine(l, @"Google\Chrome\Application\chrome.exe") };
            string n = Array.Find(nav, File.Exists); if (n == null) { Process.Start(u); return; }
            Process.Start(n, "--app=" + u + " --window-size=1100,900");
        }
        bool solo; using (var m = new Mutex(true, "Parlure-icono", out solo)) {
            if (!solo) return;
            string ico = Path.Combine(raiz, "app", "img", "icono.ico"); if (!File.Exists(ico)) return;
            using (var grande = new Icon(ico, new Size(Math.Max(48, SystemInformation.IconSize.Width), Math.Max(48, SystemInformation.IconSize.Height)))) using (var chico = new Icon(ico, SystemInformation.SmallIconSize)) {
                IntPtr antes = IntPtr.Zero; for (int faltas = 0; faltas < 15;) {
                    w = Ventana(); if (w == IntPtr.Zero) faltas++;
                    else { faltas = 0; if (w != antes) { Encuadra(w); Identidad(w, exe, ico); antes = w; } Icono(w, 1, grande.Handle); Icono(w, 0, chico.Handle); }
                    Thread.Sleep(antes == IntPtr.Zero ? 250 : 1000);
                }
            }
        }
    }
}
