package com.hatirlatici.app;

import android.app.Notification;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.app.Service;
import android.content.Context;
import android.content.Intent;
import android.content.pm.ServiceInfo;
import android.os.Build;
import android.os.IBinder;

/** Uygulamayı arka planda açık tutan servis (Ayarlar'dan açılıp kapatılır). */
public class BackgroundService extends Service {
    private static final int NOTIF_ID = 1;
    private static boolean running = false;

    @Override
    public int onStartCommand(Intent intent, int flags, int startId) {
        if (!new Prefs(this).background()) {
            stopSelf();
            return START_NOT_STICKY;
        }
        Notification n = build(this);
        if (Build.VERSION.SDK_INT >= 34) {
            startForeground(NOTIF_ID, n, ServiceInfo.FOREGROUND_SERVICE_TYPE_SPECIAL_USE);
        } else {
            startForeground(NOTIF_ID, n);
        }
        running = true;
        Scheduler.rescheduleAll(this, false);
        return START_STICKY;
    }

    @Override
    public void onDestroy() {
        running = false;
        super.onDestroy();
    }

    @Override
    public IBinder onBind(Intent intent) { return null; }

    /** Servis bildirimindeki "sonraki hatırlatma" yazısını günceller. */
    public static void refresh(Context ctx) {
        if (!running) return;
        NotificationManager nm = ctx.getSystemService(NotificationManager.class);
        try { nm.notify(NOTIF_ID, build(ctx)); } catch (SecurityException ignored) { }
    }

    private static Notification build(Context ctx) {
        Sounds.ensureChannels(ctx);
        Prefs p = new Prefs(ctx);
        long next = Long.MAX_VALUE;
        int active = 0;
        for (Reminder r : p.loadAll()) {
            if (r.enabled && r.nextAt > 0) { active++; next = Math.min(next, r.nextAt); }
        }
        String text = active == 0 ? "Aktif hatırlatma yok"
                : active + " aktif hatırlatma • Sonraki: " + Scheduler.formatDate(next);
        Intent open = new Intent(ctx, MainActivity.class);
        PendingIntent pi = PendingIntent.getActivity(ctx, 0, open,
                PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
        return new Notification.Builder(ctx, Sounds.CH_SERVICE)
                .setSmallIcon(R.drawable.ic_bildirim)
                .setContentTitle("Hatırlatıcı arka planda çalışıyor")
                .setContentText(text)
                .setContentIntent(pi)
                .setOngoing(true)
                .build();
    }
}
