package cl.parlure.app;

import android.Manifest;
import android.app.Activity;
import android.content.ActivityNotFoundException;
import android.content.ContentValues;
import android.content.Intent;
import android.content.pm.ActivityInfo;
import android.content.pm.PackageManager;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.os.Environment;
import android.provider.MediaStore;
import android.speech.RecognitionListener;
import android.speech.RecognizerIntent;
import android.speech.SpeechRecognizer;
import android.speech.tts.TextToSpeech;
import android.speech.tts.UtteranceProgressListener;
import android.speech.tts.Voice;
import android.webkit.JavascriptInterface;
import android.webkit.PermissionRequest;
import android.webkit.ValueCallback;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;

import org.json.JSONObject;

import java.io.ByteArrayOutputStream;
import java.io.File;
import java.io.FileInputStream;
import java.io.FileOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.io.OutputStream;
import java.net.HttpURLConnection;
import java.net.Inet4Address;
import java.net.InetAddress;
import java.net.NetworkInterface;
import java.net.URL;
import java.nio.charset.StandardCharsets;
import java.util.ArrayList;
import java.util.Collections;
import java.util.HashMap;
import java.util.Iterator;
import java.util.List;
import java.util.Locale;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import java.util.concurrent.TimeUnit;
import java.util.concurrent.atomic.AtomicReference;

/** Muestra la misma app del PC (assets/www) y le presta voz, oído, archivos y red local. Reciclado de Fundamentos IA. */
public class MainActivity extends Activity {
    // Dirección interna reservada por Android para esto: cuenta como página segura (https), y por eso funciona el micrófono
    private static final String CASA = "appassets.androidplatform.net";
    private static final int ARCHIVO = 7, MIC_PAGINA = 8, MIC_OIDO = 9;
    private WebView wv;
    private ValueCallback<Uri[]> elegido;
    private PermissionRequest pide;
    private TextToSpeech tts;
    private volatile boolean ttsListo = false;
    private SpeechRecognizer rec;
    private String idioma = "fr-CA";
    private final ExecutorService hilos = Executors.newFixedThreadPool(4);

    @Override
    protected void onCreate(Bundle b) {
        super.onCreate(b);
        if (getResources().getConfiguration().smallestScreenWidthDp < 600) setRequestedOrientation(ActivityInfo.SCREEN_ORIENTATION_PORTRAIT);
        wv = new WebView(this);
        wv.setBackgroundColor(0xFF0B3F94);
        WebSettings s = wv.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        s.setAllowFileAccess(false);
        s.setMediaPlaybackRequiresUserGesture(false);
        wv.setWebViewClient(new WebViewClient() {
            @Override
            public WebResourceResponse shouldInterceptRequest(WebView v, WebResourceRequest r) {
                Uri u = r.getUrl();
                return CASA.equals(u.getHost()) ? archivo(u.getPath()) : null;
            }
            @Override
            public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest r) {
                if (CASA.equals(r.getUrl().getHost())) return false;
                try { startActivity(new Intent(Intent.ACTION_VIEW, r.getUrl())); } catch (Exception e) { /* nada que abrir */ }
                return true;
            }
        });
        wv.setWebChromeClient(new WebChromeClient() {
            @Override
            public void onPermissionRequest(PermissionRequest p) {
                boolean mio = CASA.equals(p.getOrigin().getHost()), audio = false;
                for (String x : p.getResources()) if (PermissionRequest.RESOURCE_AUDIO_CAPTURE.equals(x)) audio = true;
                if (!mio || !audio) { p.deny(); return; }
                if (hayMic()) p.grant(new String[]{PermissionRequest.RESOURCE_AUDIO_CAPTURE});
                else { pide = p; requestPermissions(new String[]{Manifest.permission.RECORD_AUDIO}, MIC_PAGINA); }
            }
            @Override
            public boolean onShowFileChooser(WebView v, ValueCallback<Uri[]> cb, FileChooserParams p) {
                if (elegido != null) elegido.onReceiveValue(null);
                elegido = cb;
                Intent i = new Intent(Intent.ACTION_GET_CONTENT).addCategory(Intent.CATEGORY_OPENABLE).setType("*/*");
                try { startActivityForResult(Intent.createChooser(i, "Elegir copia"), ARCHIVO); }
                catch (ActivityNotFoundException e) { elegido = null; return false; }
                return true;
            }
        });
        wv.addJavascriptInterface(new Puente(), "Android");
        setContentView(wv);
        tts = new TextToSpeech(this, st -> {
            ttsListo = st == TextToSpeech.SUCCESS;
            if (ttsListo) tts.setOnUtteranceProgressListener(new UtteranceProgressListener() {
                public void onStart(String id) { }
                public void onDone(String id) { finVoz(id, true); }
                public void onError(String id) { finVoz(id, false); }
                public void onStop(String id, boolean x) { finVoz(id, false); }
            });
            js("document.dispatchEvent(new Event('voces'))");
        });
        wv.loadUrl("https://" + CASA + "/index.html");
    }

    private WebResourceResponse archivo(String ruta) {
        if (ruta == null || ruta.contains("..")) ruta = "/nada";
        String m = ruta.endsWith(".html") ? "text/html" : ruta.endsWith(".js") ? "text/javascript" : ruta.endsWith(".css") ? "text/css" : ruta.endsWith(".json") ? "application/json"
                : ruta.endsWith(".png") ? "image/png" : ruta.endsWith(".jpg") ? "image/jpeg" : ruta.endsWith(".svg") ? "image/svg+xml" : ruta.endsWith(".mp3") ? "audio/mpeg" : ruta.endsWith(".woff2") ? "font/woff2" : "application/octet-stream";
        try { return new WebResourceResponse(m, m.startsWith("text") || m.endsWith("json") ? "utf-8" : null, getAssets().open("www" + ruta)); }
        catch (IOException e) { return new WebResourceResponse("text/plain", "utf-8", 404, "No existe", new HashMap<String, String>(), new java.io.ByteArrayInputStream(new byte[0])); }
    }

    private boolean hayMic() { return checkSelfPermission(Manifest.permission.RECORD_AUDIO) == PackageManager.PERMISSION_GRANTED; }
    private void js(String c) { runOnUiThread(() -> { if (wv != null) wv.evaluateJavascript(c, null); }); }
    private void finVoz(String id, boolean ok) { js("window.__tts&&__tts[" + JSONObject.quote(id) + "]&&__tts[" + JSONObject.quote(id) + "](" + ok + ")"); }
    private void finOido(String t, String err) { js("window.__oido&&__oido(" + JSONObject.quote(t) + "," + JSONObject.quote(err) + ")"); }

    @Override protected void onPause() { super.onPause(); if (tts != null) tts.stop(); wv.onPause(); }
    @Override protected void onResume() { super.onResume(); wv.onResume(); }
    @Override protected void onDestroy() { if (rec != null) rec.destroy(); if (tts != null) tts.shutdown(); hilos.shutdownNow(); WebView w = wv; wv = null; w.destroy(); super.onDestroy(); }

    @Override
    public void onBackPressed() { wv.evaluateJavascript("!!(window.__atras&&__atras())", v -> { if (!"true".equals(v)) moveTaskToBack(true); }); }

    @Override
    protected void onActivityResult(int req, int res, Intent d) {
        if (req == ARCHIVO && elegido != null) { elegido.onReceiveValue(WebChromeClient.FileChooserParams.parseResult(res, d)); elegido = null; }
        else super.onActivityResult(req, res, d);
    }

    @Override
    public void onRequestPermissionsResult(int req, String[] p, int[] r) {
        boolean si = r.length > 0 && r[0] == PackageManager.PERMISSION_GRANTED;
        if (req == MIC_PAGINA && pide != null) { if (si) pide.grant(new String[]{PermissionRequest.RESOURCE_AUDIO_CAPTURE}); else pide.deny(); pide = null; }
        if (req == MIC_OIDO) { if (si) escuchar(); else finOido("", "permiso"); }
    }

    private void escuchar() {
        if (rec != null) rec.destroy();
        rec = SpeechRecognizer.createSpeechRecognizer(this);
        rec.setRecognitionListener(new RecognitionListener() {
            public void onReadyForSpeech(Bundle b) { }
            public void onBeginningOfSpeech() { }
            public void onRmsChanged(float v) { }
            public void onBufferReceived(byte[] b) { }
            public void onEndOfSpeech() { }
            public void onEvent(int t, Bundle b) { }
            public void onPartialResults(Bundle b) { }
            public void onResults(Bundle b) { ArrayList<String> l = b.getStringArrayList(SpeechRecognizer.RESULTS_RECOGNITION); if (l == null || l.isEmpty()) finOido("", "mudo"); else finOido(l.get(0), ""); }
            public void onError(int e) { finOido("", "error" + e); }
        });
        rec.startListening(new Intent(RecognizerIntent.ACTION_RECOGNIZE_SPEECH).putExtra(RecognizerIntent.EXTRA_LANGUAGE_MODEL, RecognizerIntent.LANGUAGE_MODEL_FREE_FORM).putExtra(RecognizerIntent.EXTRA_LANGUAGE, idioma));
    }

    /** Direcciones propias en la Wi-Fi; nunca los datos móviles. */
    private List<String> direcciones() {
        List<String> o = new ArrayList<>();
        try {
            for (NetworkInterface n : Collections.list(NetworkInterface.getNetworkInterfaces())) {
                String x = n.getName() == null ? "" : n.getName().toLowerCase(Locale.ROOT);
                if (!n.isUp() || n.isLoopback() || x.startsWith("rmnet") || x.startsWith("ccmni") || x.startsWith("pdp") || x.startsWith("tun") || x.startsWith("ppp") || x.startsWith("dummy")) continue;
                for (InetAddress a : Collections.list(n.getInetAddresses())) if (a instanceof Inet4Address && a.isSiteLocalAddress()) o.add(a.getHostAddress());
            }
        } catch (Exception e) { /* sin red */ }
        return o;
    }

    private static byte[] todo(InputStream in) throws IOException {
        ByteArrayOutputStream o = new ByteArrayOutputStream(); byte[] b = new byte[16384]; int n;
        while ((n = in.read(b)) > 0) { o.write(b, 0, n); if (o.size() > 16_000_000) throw new IOException("muy grande"); }
        return o.toByteArray();
    }

    class Puente {
        @JavascriptInterface public String nombre() { String m = Build.MODEL == null ? "Android" : Build.MODEL; return m.replaceAll("[^\\w .-]", ""); }

        // ─── archivos internos ───
        private File f(String n) { return n != null && n.matches("[a-z]{1,30}\\.json") ? new File(getFilesDir(), n) : null; }
        @JavascriptInterface
        public boolean escribir(String n, String t) {
            File f = f(n); if (f == null) return false; File tmp = new File(f.getPath() + ".tmp");
            try (FileOutputStream o = new FileOutputStream(tmp)) { o.write(t.getBytes(StandardCharsets.UTF_8)); o.getFD().sync(); } catch (IOException e) { return false; }
            return tmp.renameTo(f);
        }
        @JavascriptInterface
        public String leer(String n) {
            File f = f(n); if (f == null || !f.exists()) return "";
            try (InputStream in = new FileInputStream(f)) { return new String(todo(in), StandardCharsets.UTF_8); } catch (IOException e) { return ""; }
        }
        @JavascriptInterface
        public String guardarCopia(String n, String t) {
            n = n.replaceAll("[^\\w.-]", "");
            try {
                if (Build.VERSION.SDK_INT >= 29) {
                    ContentValues cv = new ContentValues(); cv.put(MediaStore.MediaColumns.DISPLAY_NAME, n); cv.put(MediaStore.MediaColumns.MIME_TYPE, "application/json"); cv.put(MediaStore.MediaColumns.RELATIVE_PATH, Environment.DIRECTORY_DOWNLOADS + "/Parlure");
                    Uri u = getContentResolver().insert(MediaStore.Downloads.EXTERNAL_CONTENT_URI, cv);
                    try (OutputStream o = getContentResolver().openOutputStream(u)) { o.write(t.getBytes(StandardCharsets.UTF_8)); }
                    return "Copia guardada en Descargas, carpeta Parlure.";
                }
                File f = new File(getExternalFilesDir(null), n);
                try (FileOutputStream o = new FileOutputStream(f)) { o.write(t.getBytes(StandardCharsets.UTF_8)); }
                return "Copia guardada en " + f.getPath();
            } catch (Exception e) { return "No se pudo guardar la copia."; }
        }

        // ─── voz ───
        private List<Voice> voces(String region) {
            List<Voice> l = new ArrayList<>(); if (!ttsListo) return l;
            try { for (Voice v : tts.getVoices()) if (v.getLocale().toLanguageTag().equalsIgnoreCase(region) && !v.getFeatures().contains(TextToSpeech.Engine.KEY_FEATURE_NOT_INSTALLED)) l.add(v); } catch (Exception e) { return l; }
            Collections.sort(l, (a, b) -> a.getQuality() != b.getQuality() ? b.getQuality() - a.getQuality() : a.getName().compareTo(b.getName()));
            return l;
        }
        @JavascriptInterface
        public String vozEstado(String region) {
            if (!ttsListo) return "nada";
            try { int n = tts.isLanguageAvailable(Locale.forLanguageTag(region)); return n >= TextToSpeech.LANG_COUNTRY_AVAILABLE ? "bien" : n >= TextToSpeech.LANG_AVAILABLE ? "otra" : "nada"; } catch (Exception e) { return "nada"; }
        }
        @JavascriptInterface
        public void decir(String id, String t, String region, float vel, int quien) {
            if (!ttsListo) { finVoz(id, false); return; }
            tts.setLanguage(Locale.forLanguageTag(region)); List<Voice> l = voces(region);
            if (!l.isEmpty()) tts.setVoice(l.get(quien % l.size()));
            tts.setPitch(l.size() < 2 && quien % 2 == 1 ? .85f : 1f); tts.setSpeechRate(vel);
            if (tts.speak(t, TextToSpeech.QUEUE_FLUSH, null, id) != TextToSpeech.SUCCESS) finVoz(id, false);
        }
        @JavascriptInterface public void callar() { if (ttsListo) tts.stop(); }

        // ─── oído ───
        @JavascriptInterface public boolean oidoHay() { return SpeechRecognizer.isRecognitionAvailable(MainActivity.this); }
        @JavascriptInterface
        public void oido(String region) {
            idioma = region;
            runOnUiThread(() -> { if (hayMic()) escuchar(); else requestPermissions(new String[]{Manifest.permission.RECORD_AUDIO}, MIC_OIDO); });
        }
        @JavascriptInterface public void oidoFin() { runOnUiThread(() -> { if (rec != null) rec.cancel(); }); }

        // ─── red de la casa: solo direcciones privadas ───
        private boolean privada(String h) { return h.matches("(10\\.\\d+|192\\.168|172\\.(1[6-9]|2\\d|3[01]))\\.\\d{1,3}\\.\\d{1,3}"); }
        @JavascriptInterface
        public void pedir(String id, String metodo, String url, String cab, String datos, int ms) {
            hilos.execute(() -> {
                int n = 0; String t = ""; HttpURLConnection c = null;
                try {
                    URL u = new URL(url); if (!privada(u.getHost())) throw new IOException("fuera de casa");
                    c = (HttpURLConnection) u.openConnection(); c.setConnectTimeout(Math.min(ms, 4000)); c.setReadTimeout(ms); c.setRequestMethod(metodo); c.setInstanceFollowRedirects(false);
                    JSONObject h = new JSONObject(cab); for (Iterator<String> i = h.keys(); i.hasNext(); ) { String k = i.next(); c.setRequestProperty(k, h.getString(k)); }
                    if (!datos.isEmpty()) { c.setDoOutput(true); try (OutputStream o = c.getOutputStream()) { o.write(datos.getBytes(StandardCharsets.UTF_8)); } }
                    int cod = c.getResponseCode(); try (InputStream in = cod < 400 ? c.getInputStream() : c.getErrorStream()) { t = in == null ? "" : new String(todo(in), StandardCharsets.UTF_8); }
                    n = cod;
                } catch (Exception e) { n = 0; } finally { if (c != null) c.disconnect(); }
                js("window.__red&&__red[" + JSONObject.quote(id) + "]&&__red[" + JSONObject.quote(id) + "](" + n + "," + JSONObject.quote(t) + ")");
            });
        }
        @JavascriptInterface
        public void buscar(int puerto, String app) {
            new Thread(() -> {
                AtomicReference<String> hallado = new AtomicReference<>(""); ExecutorService ex = Executors.newFixedThreadPool(48);
                for (String yo : direcciones()) { String pre = yo.substring(0, yo.lastIndexOf('.') + 1); for (int i = 1; i < 255; i++) { String h = pre + i; if (h.equals(yo)) continue; ex.execute(() -> { if (hallado.get().isEmpty() && esPC(h, puerto, app)) hallado.compareAndSet("", h); }); } }
                ex.shutdown(); try { for (int i = 0; i < 150 && hallado.get().isEmpty() && !ex.awaitTermination(100, TimeUnit.MILLISECONDS); i++) { } } catch (InterruptedException e) { /* se acabó */ }
                ex.shutdownNow(); js("window.__hallado&&__hallado(" + JSONObject.quote(hallado.get()) + ")");
            }).start();
        }
        private boolean esPC(String h, int puerto, String app) {
            HttpURLConnection c = null;
            try { c = (HttpURLConnection) new URL("http://" + h + ":" + puerto + "/api/hola").openConnection(); c.setConnectTimeout(900); c.setReadTimeout(1500); return app.equals(new JSONObject(new String(todo(c.getInputStream()), StandardCharsets.UTF_8)).optString("app")); }
            catch (Exception e) { return false; } finally { if (c != null) c.disconnect(); }
        }
    }
}
