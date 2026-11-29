package com.hatirlatici.app;

import android.app.Notification;
import android.app.PendingIntent;
import android.app.Service;
import android.content.Context;
import android.content.Intent;
import android.content.pm.ServiceInfo;
import android.media.AudioAttributes;
import android.media.MediaPlayer;
import android.net.Uri;
import android.os.Build;
import android.os.Handler;
import android.os.IBinder;
import android.os.Looper;

/**
 * Telefondan seçilen şarkıyı, Ayarlar'da yazılan saniye kadar çalar.
 * Çalarken bildirimde ve Üzüm'ün ekranında "Alarmı kapat" düğmesi vardır.
 */
public class AlarmSoundService extends Service {

    private static final String ACTION_START = "com.hatirlatici.app.SARKI_BASLAT";
    private static final String ACTION_STOP = "com.hatirlatici.app.SARKI_DURDUR";
    private static final int NOTIF_ID = 2;

    private static volatile boolean playing = false;
    private static Runnable listener;

    private MediaPlayer mp;
    private final Handler h = new Handler(Looper.getMainLooper());

    /** Ses açıksa ve "Telefondan şarkı" seçiliyse şarkıyı başlatır. */
    public static void startIfSong(Context ctx) {
        Prefs p = new Prefs(ctx);
        if (!p.soundOn() || !Sounds.SARKI.equals(p.soundKey())) return;
        Intent i = new Intent(ctx, AlarmSoundService.class).setAction(ACTION_START);
        try { ctx.startForegroundService(i); } catch (Exception ignored) { }
    }

    public static void stop(Context ctx) {
        if (playing) ctx.stopService(new Intent(ctx, AlarmSoundService.class));
    }

    public static boolean isPlaying() { return playing; }

    /** Üzüm ekranı çalma durumunu izlemek için. */
    public static void setListener(Runnable r) { listener = r; }

    /** Yalnızca kendi dinleyicisini kaldırır (kapanan eski ekran yenisininkini silmesin). */
    public static void clearListener(Runnable r) { if (listener == r) listener = null; }

    private static void haberVer() {
        Runnable r = listener;
        if (r != null) new Handler(Looper.getMainLooper()).post(r);
    }

    @Override
    public int onStartCommand(Intent intent, int flags, int startId) {
        if (intent != null && ACTION_STOP.equals(intent.getAction())) {
            stopSelf();
            return START_NOT_STICKY;
        }
        Sounds.ensureChannels(this);
        Prefs p = new Prefs(this);
        Notification n = bildirim(p);
        if (Build.VERSION.SDK_INT >= 29) {
            startForeground(NOTIF_ID, n, ServiceInfo.FOREGROUND_SERVICE_TYPE_MEDIA_PLAYBACK);
        } else {
            startForeground(NOTIF_ID, n);
        }
        cal(p);
        return START_NOT_STICKY;
    }

    private Notification bildirim(Prefs p) {
        PendingIntent kapat = PendingIntent.getService(this, 7,
                new Intent(this, AlarmSoundService.class).setAction(ACTION_STOP),
                PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
        String ad = p.songName().isEmpty() ? "Şarkı" : p.songName();
        return new Notification.Builder(this, Sounds.CH_ALARM)
                .setSmallIcon(R.drawable.ic_bildirim)
                .setColor(getColor(R.color.ana))
                .setContentTitle("🎵 Alarm çalıyor")
                .setContentText(ad + " • " + p.songSeconds() + " saniye")
                .setOngoing(true)
                .setContentIntent(kapat)
                .addAction(new Notification.Action.Builder(null, "🔇 Alarmı kapat", kapat).build())
                .build();
    }

    private void cal(Prefs p) {
        birak();
        h.removeCallbacksAndMessages(null);
        mp = new MediaPlayer();
        mp.setAudioAttributes(new AudioAttributes.Builder()
                .setUsage(AudioAttributes.USAGE_ALARM)
                .setContentType(AudioAttributes.CONTENT_TYPE_MUSIC)
                .build());
        try {
            mp.setDataSource(this, Uri.parse(p.songUri()));
        } catch (Exception e) {
            // Şarkı açılamadıysa (silinmiş ya da izin kalkmış) yerine kedi sesi çalar
            try {
                mp.reset();
                mp.setAudioAttributes(new AudioAttributes.Builder().setUsage(AudioAttributes.USAGE_ALARM).build());
                mp.setDataSource(this, Sounds.uri(this, Sounds.ALL[0]));
            } catch (Exception e2) { stopSelf(); return; }
        }
        mp.setLooping(true);
        mp.setOnPreparedListener(m -> {
            m.setVolume(0.2f, 0.2f);
            m.start();
            playing = true;
            haberVer();
            yavasAc(0.2f);
        });
        mp.setOnErrorListener((m, w, x) -> { stopSelf(); return true; });
        mp.prepareAsync();
        h.postDelayed(this::stopSelf, p.songSeconds() * 1000L);
    }

    /** Ses 2 saniyede yavaşça açılır. */
    private void yavasAc(float v) {
        if (mp == null) return;
        float yeni = Math.min(1f, v + 0.1f);
        try { mp.setVolume(yeni, yeni); } catch (Exception ignored) { }
        if (yeni < 1f) h.postDelayed(() -> yavasAc(yeni), 200);
    }

    private void birak() {
        if (mp != null) {
            try { mp.stop(); } catch (Exception ignored) { }
            mp.release();
            mp = null;
        }
    }

    @Override
    public void onDestroy() {
        h.removeCallbacksAndMessages(null);
        birak();
        playing = false;
        haberVer();
        super.onDestroy();
    }

    @Override
    public IBinder onBind(Intent intent) { return null; }
}
