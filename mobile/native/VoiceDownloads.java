package com.dersasistani.app;

import android.app.DownloadManager;
import android.content.Context;
import android.content.SharedPreferences;
import android.database.Cursor;
import android.net.Uri;
import java.io.File;
import org.json.JSONObject;

final class VoiceDownloads {
    private static final String DIRECTORY = "kampus-voices";
    private static final String SOURCE = "https://huggingface.co/rhasspy/piper-voices/resolve/v1.0.0/tr/tr_TR/";
    private final Context context;
    private final DownloadManager downloads;
    private final SharedPreferences prefs;

    VoiceDownloads(Context context) {
        this.context = context.getApplicationContext();
        downloads = context.getSystemService(DownloadManager.class);
        prefs = context.getSharedPreferences("kampus-voice-downloads", Context.MODE_PRIVATE);
    }

    static boolean supported(String voice) { return "fahrettin".equals(voice) || "fettah".equals(voice); }
    String pending() { return prefs.getString("voice", ""); }

    synchronized void start(String voice) {
        if (!supported(voice) || downloads == null) return;
        if (voice.equals(pending()) && !"error".equals(status().optString("phase"))) return;
        clear();
        long model = -1;
        try {
            model = enqueue(voice, ".onnx");
            long config = enqueue(voice, ".onnx.json");
            prefs.edit().putString("voice", voice).putLong("model", model).putLong("config", config).apply();
        } catch (RuntimeException e) {
            if (model >= 0) downloads.remove(model);
        }
    }

    private long enqueue(String voice, String extension) {
        String file = voice + extension;
        String url = SOURCE + voice + "/medium/tr_TR-" + voice + "-medium" + extension;
        return downloads.enqueue(new DownloadManager.Request(Uri.parse(url))
            .setTitle("KampüsAI · Doğal ses")
            .setDescription("Çevrimdışı Türkçe ses indiriliyor")
            .setNotificationVisibility(DownloadManager.Request.VISIBILITY_VISIBLE)
            .setDestinationInExternalFilesDir(context, DIRECTORY, file));
    }

    private long[] query(String key) {
        try (Cursor cursor = downloads.query(new DownloadManager.Query().setFilterById(prefs.getLong(key, -1)))) {
            if (cursor != null && cursor.moveToFirst()) return new long[] {
                cursor.getInt(cursor.getColumnIndexOrThrow(DownloadManager.COLUMN_STATUS)),
                cursor.getLong(cursor.getColumnIndexOrThrow(DownloadManager.COLUMN_BYTES_DOWNLOADED_SO_FAR)),
                cursor.getLong(cursor.getColumnIndexOrThrow(DownloadManager.COLUMN_TOTAL_SIZE_BYTES))
            };
        }
        return new long[] {DownloadManager.STATUS_FAILED, 0, 0};
    }

    synchronized JSONObject status() {
        JSONObject result = new JSONObject();
        String voice = pending();
        try {
            if (!supported(voice) || downloads == null) return result.put("phase", "idle");
            long[] model = query("model"), config = query("config");
            result.put("voice", voice).put("bytes", model[1]).put("total", model[2]);
            if (model[0] == DownloadManager.STATUS_FAILED || config[0] == DownloadManager.STATUS_FAILED)
                return result.put("phase", "error");
            if (model[0] != DownloadManager.STATUS_SUCCESSFUL || config[0] != DownloadManager.STATUS_SUCCESSFUL)
                return result.put("phase", "running");
            File dir = context.getExternalFilesDir(DIRECTORY);
            if (dir == null) return result.put("phase", "error");
            File binary = new File(dir, voice + ".onnx"), settings = new File(dir, voice + ".onnx.json");
            if (binary.length() < 1000000 || settings.length() == 0) return result.put("phase", "error");
            return result.put("phase", "ready").put("model", binary.getAbsolutePath()).put("config", settings.getAbsolutePath());
        } catch (Exception e) {
            try { result.put("phase", "error"); } catch (Exception ignored) {}
            return result;
        }
    }

    synchronized void clear() {
        String voice = pending();
        if (!supported(voice) || downloads == null) return;
        downloads.remove(prefs.getLong("model", -1), prefs.getLong("config", -1));
        prefs.edit().clear().apply();
    }
}
