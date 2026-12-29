package com.dersasistani.app;

import android.app.ActivityManager;
import android.content.Context;
import android.os.Build;
import android.util.Log;
import java.io.File;
import java.io.FileOutputStream;
import java.io.InputStream;
import java.io.InputStreamReader;
import java.io.BufferedReader;
import java.net.HttpURLConnection;
import java.net.ServerSocket;
import java.net.URL;
import java.util.ArrayList;
import java.util.List;
import java.util.concurrent.CopyOnWriteArraySet;
import org.json.JSONObject;

/*
 * "Yapay zekayı bu telefona indir" — internetsiz yapay zeka (Ollama gerekmez).
 *
 *  • Motor: llama.cpp'nin llama-server'ı uygulamanın içinde gelir (jniLibs/libllama-server.so,
 *    GitHub Actions'ta derlenir: tools/llama-android.sh).
 *  • Model: Qwen3.5-4B, metin ve görsel desteğiyle bir kez indirilir.
 *    Telefonda hafıza araması kelime eşleştirmesiyle yapılır (ek model indirilmez).
 *  • Yerel sunucu yalnızca 127.0.0.1'de dinler; sayfa ona doğrudan bağlanır.
 *  • İndirme kesilirse kaldığı yerden devam eder (.part).
 * Durum sayfaya window.__nativeAi({...}) olayıyla bildirilir (js/ai/engine.js).
 */
public class DeviceAi {
    private static final String TAG = "KampusAI";
    /* { dosya, bayt, uzak dosya } */
    private static final String QWEN_HF = "https://huggingface.co/unsloth/Qwen3.5-4B-GGUF/resolve/main/";
    private static final String[][] QWEN = {
        { "Qwen3.5-4B-Q4_K_M.gguf", "2740937888", "Qwen3.5-4B-Q4_K_M.gguf" },
        { "mmproj-Qwen3.5-4B-F16.gguf", "672423616", "mmproj-F16.gguf" }
    };

    public interface Emitter { void emit(JSONObject state); }

    private final Context ctx;
    private static DeviceAi instance;
    private final CopyOnWriteArraySet<Emitter> listeners = new CopyOnWriteArraySet<>();
    private final File dir;
    private volatile String stage;          // yok | kurulu | iniyor | hazirlaniyor | hazir | hata
    private volatile long done = 0, total = 0;
    private volatile String file = "", error = "";
    private volatile boolean cancel = false;
    private volatile boolean downloading = false;
    private volatile Thread worker = null;
    private volatile Process proc = null;
    private volatile int port = 0;
    private final StringBuilder tail = new StringBuilder();
    private long lastEmit = 0;

    public static synchronized DeviceAi get(Context context) {
        if (instance == null) instance = new DeviceAi(context);
        return instance;
    }

    private DeviceAi(Context ctx) {
        this.ctx = ctx.getApplicationContext();
        this.dir = new File(this.ctx.getFilesDir(), "yapay-zeka");
        this.stage = installed() ? "kurulu" : "yok";
    }

    public void addListener(Emitter listener) { listeners.add(listener); }
    public void removeListener(Emitter listener) { listeners.remove(listener); }
    public boolean isDownloading() { return downloading; }
    void downloadUnavailable() { set("hata", "İndirmeyi uygulama açıkken başlat."); }

    private File f(int i) { return new File(dir, QWEN[i][0]); }

    private long totalMem() {
        try {
            ActivityManager.MemoryInfo mi = new ActivityManager.MemoryInfo();
            ((ActivityManager) ctx.getSystemService(Context.ACTIVITY_SERVICE)).getMemoryInfo(mi);
            return mi.totalMem;
        } catch (Exception e) { return 0; }
    }

    private File exe() { return new File(ctx.getApplicationInfo().nativeLibraryDir, "libllama-server.so"); }

    public boolean supported() { return Build.VERSION.SDK_INT >= 28 && exe().exists(); }

    public boolean installed() {
        for (String[] part : QWEN) {
            if (new File(dir, part[0]).length() != Long.parseLong(part[1])) return false;
        }
        return true;
    }

    private static long size() {
        long s = 0;
        for (String[] x : QWEN) s += Long.parseLong(x[1]);
        return s;
    }

    public synchronized JSONObject status() {
        JSONObject o = new JSONObject();
        try {
            o.put("asama", stage);
            o.put("kurulu", installed());
            o.put("destek", supported());
            o.put("indirilen", done);
            o.put("toplam", total);
            o.put("dosya", file);
            o.put("hata", error);
            o.put("boyut", size());
            o.put("calisiyor", "hazir".equals(stage));
            o.put("bellek", totalMem());
            o.put("secim", "qwen");
            o.put("oneri", "qwen");
            o.put("secenekler", new JSONObject().put("qwen",
                new JSONObject().put("ad", "Qwen3.5-4B").put("boyut", size()).put("kurulu", installed())));
            o.put("modeller", new JSONObject().put("sohbet", "qwen3.5-4b (cihaz)"));
        } catch (Exception e) { /* yok say */ }
        return o;
    }

    private void emit(boolean force) {
        long now = System.currentTimeMillis();
        if (!force && now - lastEmit < 400) return;
        lastEmit = now;
        JSONObject state = status();
        for (Emitter listener : listeners) listener.emit(state);
    }

    private void set(String s, String err) {
        stage = s;
        error = err == null ? "" : err;
        emit(true);
    }

    /* ---------------- İndirme ---------------- */
    public synchronized boolean download(Runnable completed) {
        if (worker != null) return false;
        cancel = false;
        downloading = true;
        worker = new Thread(() -> {
            try {
                dir.mkdirs();
                long need = 0;
                String[][] fs = QWEN;
                for (int i = 0; i < fs.length; i++) {
                    if (f(i).length() == Long.parseLong(fs[i][1])) continue;
                    File part = new File(dir, fs[i][0] + ".part");
                    long expected = Long.parseLong(fs[i][1]);
                    need += expected - (part.length() <= expected ? part.length() : 0);
                }
                if (need > dir.getUsableSpace() - 200_000_000L) {
                    set("hata", "Telefonda yeterli boş yer yok (yaklaşık " + (need / 1_000_000_000L + 1) + " GB gerekir).");
                    return;
                }
                total = size();
                done = 0;
                for (int i = 0; i < fs.length; i++) if (f(i).length() == Long.parseLong(fs[i][1])) done += f(i).length();
                set("iniyor", null);
                for (int i = 0; i < fs.length; i++) {
                    if (f(i).length() == Long.parseLong(fs[i][1])) continue;
                    file = fs[i][0];
                    String url = QWEN_HF + fs[i][2];
                    fetch(url, f(i), Long.parseLong(fs[i][1]));
                    if (cancel) { set(installed() ? "kurulu" : "yok", null); return; }
                }
                start();
            } catch (Exception e) {
                Log.w(TAG, "ai download", e);
                String m = String.valueOf(e.getMessage());
                if (e instanceof java.io.IOException && !(m.contains("eksik") || m.contains("HTTP"))) {
                    m = "İnternet bağlantısı kesildi. Tekrar \"İndir\"e basın; kaldığı yerden devam eder.";
                }
                set(cancel ? (installed() ? "kurulu" : "yok") : "hata", cancel ? null : m);
            } finally {
                synchronized (DeviceAi.this) {
                    worker = null;
                    downloading = false;
                }
                completed.run();
            }
        }, "ai-download");
        worker.start();
        return true;
    }

    private void fetch(String url, File target, long expected) throws Exception {
        File part = new File(target.getPath() + ".part");
        long have = part.exists() ? part.length() : 0;
        long base = done;
        HttpURLConnection c = (HttpURLConnection) new URL(url).openConnection();
        c.setConnectTimeout(20000);
        c.setReadTimeout(60000);
        c.setInstanceFollowRedirects(true);
        if (have > expected) have = 0;
        try {
            if (have != expected) {
                if (have > 0) c.setRequestProperty("Range", "bytes=" + have + "-");
                int code = c.getResponseCode();
                if (code != 200 && code != 206) throw new java.io.IOException("İndirme hatası HTTP " + code);
                if (code == 200) have = 0;
                if (code == 206) {
                    String range = c.getHeaderField("Content-Range");
                    if (range == null || !range.startsWith("bytes " + have + "-") || !range.endsWith("/" + expected)) {
                        throw new java.io.IOException("İndirme aralığı doğrulanamadı.");
                    }
                }
                try (InputStream in = c.getInputStream(); FileOutputStream out = new FileOutputStream(part, have > 0)) {
                    byte[] buf = new byte[1 << 16];
                    long n = have;
                    int r;
                    while (!cancel && (r = in.read(buf)) > 0) {
                        if (cancel) break;
                        if (n + r > expected) throw new java.io.IOException("İndirme dosyasının boyutu değişti.");
                        out.write(buf, 0, r);
                        n += r;
                        done = base + n;
                        emit(false);
                    }
                }
            }
        } finally { c.disconnect(); }
        if (cancel) return;
        if (part.length() != expected) throw new java.io.IOException("Dosya eksik indi (" + part.length() + " / " + expected + "). Tekrar deneyin.");
        if (!part.renameTo(target)) throw new java.io.IOException("Dosya kaydedilemedi");
        done = base + expected;
    }

    public void cancel() {
        cancel = true;
    }

    /* ---------------- Yerel sunucu ---------------- */
    public synchronized void startAsync() {
        if (worker != null || proc != null || !installed()) { emit(true); return; }
        // Durum hemen "hazırlanıyor" olsun: sayfa önceki denemeden kalan "hata"yı yeni deneme sanmasın
        if (supported()) { stage = "hazirlaniyor"; error = ""; }
        worker = new Thread(() -> {
            try { start(); } finally { worker = null; }
        }, "ai-start");
        worker.start();
    }

    private void start() {
        if (!supported()) { set("hata", "Bu telefonda yerel yapay zeka çalışmıyor (Android 9 ve üstü gerekir)."); return; }
        set("hazirlaniyor", null);
        try {
            int p;
            try (ServerSocket s = new ServerSocket(0)) { p = s.getLocalPort(); }
            int threads = Math.max(2, Math.min(6, Runtime.getRuntime().availableProcessors() - 2));
            List<String> cmd = new ArrayList<>();
            String[] args = { exe().getPath(), "-m", f(0).getPath(), "--mmproj", f(1).getPath(),
                "--host", "127.0.0.1", "--port", String.valueOf(p), "-c", "4096", "-np", "1", "-t", String.valueOf(threads),
                "--jinja" };
            for (String a : args) cmd.add(a);
            cmd.add("--reasoning");
            cmd.add("off");
            ProcessBuilder pb = new ProcessBuilder(cmd).directory(dir).redirectErrorStream(true);
            Process pr = pb.start();
            proc = pr;
            new Thread(() -> {
                try (BufferedReader rd = new BufferedReader(new InputStreamReader(pr.getInputStream()))) {
                    String line;
                    while ((line = rd.readLine()) != null) {
                        synchronized (tail) {
                            tail.append(line).append('\n');
                            if (tail.length() > 4000) tail.delete(0, tail.length() - 4000);
                        }
                    }
                } catch (Exception e) { /* süreç kapandı */ }
                int code = -1;
                try { code = pr.waitFor(); } catch (Exception e) { /* yok say */ }
                if (proc == pr) {
                    proc = null;
                    port = 0;
                    Log.w(TAG, "llama-server exit " + code + "\n" + lastLines(6));
                    set("hata", "Yapay zeka motoru kapandı (telefonun belleği yetmemiş olabilir). " + lastLines(2));
                }
            }, "ai-log").start();
            long until = System.currentTimeMillis() + 240_000;
            while (System.currentTimeMillis() < until && proc == pr) {
                if (health(p)) { port = p; set("hazir", null); return; }
                Thread.sleep(700);
            }
            if (proc == pr) { stop(); set("hata", "Yapay zeka motoru açılamadı. " + lastLines(3)); }
        } catch (Exception e) {
            Log.w(TAG, "ai start", e);
            stop();
            set("hata", "Yapay zeka motoru açılamadı: " + e.getMessage());
        }
    }

    private String lastLines(int n) {
        synchronized (tail) {
            String[] l = tail.toString().trim().split("\n");
            StringBuilder b = new StringBuilder();
            for (int i = Math.max(0, l.length - n); i < l.length; i++) b.append(l[i]).append(' ');
            return b.toString().trim();
        }
    }

    private boolean health(int p) {
        try {
            HttpURLConnection c = (HttpURLConnection) new URL("http://127.0.0.1:" + p + "/health").openConnection();
            c.setConnectTimeout(1000);
            c.setReadTimeout(2000);
            int code = c.getResponseCode();
            c.disconnect();
            return code == 200;
        } catch (Exception e) {
            return false;
        }
    }

    public synchronized void stop() {
        Process pr = proc;
        proc = null;
        port = 0;
        if (pr != null) pr.destroy();
    }

    public void remove() {
        cancel = true;
        stop();
        File[] all = dir.listFiles();
        if (all != null) for (File x : all) x.delete();
        dir.delete();
        done = 0;
        total = 0;
        set("yok", null);
    }
}
