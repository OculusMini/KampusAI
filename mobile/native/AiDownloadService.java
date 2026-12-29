package com.dersasistani.app;

import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.app.Service;
import android.content.Intent;
import android.os.Build;
import android.os.Handler;
import android.os.IBinder;
import android.os.Looper;
import android.os.PowerManager;
import org.json.JSONObject;

/** Keeps the active model transfer alive independently of the WebView. */
public final class AiDownloadService extends Service {
    private static final String CHANNEL = "kampus-model-download";
    private static final int NOTIFICATION = 210;
    private final Handler main = new Handler(Looper.getMainLooper());
    private final DeviceAi.Emitter listener = status -> main.post(() -> update(status));
    private DeviceAi ai;
    private NotificationManager notifications;
    private boolean active;
    private PowerManager.WakeLock wakeLock;
    private int percent = -1;

    @Override public void onCreate() {
        super.onCreate();
        notifications = getSystemService(NotificationManager.class);
        if (Build.VERSION.SDK_INT >= 26) {
            notifications.createNotificationChannel(new NotificationChannel(
                CHANNEL, "Model indirmeleri", NotificationManager.IMPORTANCE_LOW));
        }
        ai = DeviceAi.get(this);
        ai.addListener(listener);
    }

    @Override public int onStartCommand(Intent intent, int flags, int startId) {
        startForeground(NOTIFICATION, notification("İndirme hazırlanıyor", percent));
        if (active) return START_NOT_STICKY;
        active = ai.download(() -> main.post(() -> {
            active = false;
            stopSelf();
        }));
        if (active) {
            wakeLock = getSystemService(PowerManager.class).newWakeLock(PowerManager.PARTIAL_WAKE_LOCK, "KampusAI:ModelDownload");
            wakeLock.acquire(6L * 60 * 60 * 1000);
        } else stopSelf();
        return START_NOT_STICKY;
    }

    private Notification notification(String message, int progress) {
        PendingIntent open = PendingIntent.getActivity(this, NOTIFICATION,
            new Intent(this, MainActivity.class), PendingIntent.FLAG_IMMUTABLE | PendingIntent.FLAG_UPDATE_CURRENT);
        Notification.Builder note = Build.VERSION.SDK_INT >= 26
            ? new Notification.Builder(this, CHANNEL) : new Notification.Builder(this);
        return note.setSmallIcon(R.drawable.ic_stat_kampus)
            .setContentTitle("KampüsAI · Çevrimdışı model")
            .setContentText(message).setContentIntent(open)
            .setProgress(100, Math.max(0, progress), progress < 0)
            .setOngoing(true).setOnlyAlertOnce(true).build();
    }

    private void update(JSONObject status) {
        if (!active) return;
        String stage = status.optString("asama");
        if ("iniyor".equals(stage)) {
            long total = status.optLong("toplam");
            int value = total > 0 ? (int) Math.min(100, 100L * status.optLong("indirilen") / total) : -1;
            if (value == percent) return;
            percent = value;
            notifications.notify(NOTIFICATION, notification("Model arka planda indiriliyor", percent));
        } else if ("hazirlaniyor".equals(stage)) {
            notifications.notify(NOTIFICATION, notification("Model hazırlanıyor", -1));
        }
    }

    @Override public void onTimeout(int startId, int serviceType) {
        ai.cancel();
        stopSelf();
    }

    @Override public void onDestroy() {
        if (active) ai.cancel();
        ai.removeListener(listener);
        if (wakeLock != null && wakeLock.isHeld()) wakeLock.release();
        main.removeCallbacksAndMessages(null);
        stopForeground(STOP_FOREGROUND_REMOVE);
        super.onDestroy();
    }

    @Override public IBinder onBind(Intent intent) { return null; }
}
