package com.hatirlatici.app;

import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.content.ContentResolver;
import android.content.Context;
import android.media.AudioAttributes;
import android.media.MediaPlayer;
import android.net.Uri;

/** Hatırlatma sesleri ve bildirim kanalları. */
public class Sounds {

    public static class Sound {
        public final String key, name;
        public final int res;
        Sound(String key, String name, int res) { this.key = key; this.name = name; this.res = res; }
    }

    public static final Sound[] ALL = {
            new Sound("kedi", "🐱 Üzüm'ün miyavlaması", R.raw.ses_kedi),
            new Sound("zil", "🔔 Zil", R.raw.ses_zil),
            new Sound("dingdong", "🚪 Ding-dong", R.raw.ses_dingdong),
            new Sound("kus", "🐦 Kuş cıvıltısı", R.raw.ses_kus),
            new Sound("bip", "📟 Bip bip", R.raw.ses_bip),
            new Sound("marimba", "🎵 Marimba", R.raw.ses_marimba),
            new Sound("ruzgar", "🎐 Rüzgâr çanı", R.raw.ses_ruzgar_cani),
    };

    public static final String CH_SILENT = "hatirlatma_sessiz";
    public static final String CH_SERVICE = "arka_plan";

    public static Sound byKey(String key) {
        for (Sound s : ALL) if (s.key.equals(key)) return s;
        return ALL[0];
    }

    private static String channelId(Sound s) { return "hatirlatma_" + s.key; }

    /** Bildirim kanallarını oluşturur. Her sesin kendi kanalı vardır; ses bir kez çalar. */
    public static void ensureChannels(Context c) {
        NotificationManager nm = c.getSystemService(NotificationManager.class);
        AudioAttributes aa = new AudioAttributes.Builder()
                .setUsage(AudioAttributes.USAGE_NOTIFICATION)
                .setContentType(AudioAttributes.CONTENT_TYPE_SONIFICATION)
                .build();
        for (Sound s : ALL) {
            NotificationChannel ch = new NotificationChannel(channelId(s),
                    "Hatırlatma – " + s.name, NotificationManager.IMPORTANCE_HIGH);
            ch.setSound(uri(c, s), aa);
            ch.enableVibration(true);
            nm.createNotificationChannel(ch);
        }
        NotificationChannel silent = new NotificationChannel(CH_SILENT,
                "Hatırlatma – Sessiz", NotificationManager.IMPORTANCE_HIGH);
        silent.setSound(null, null);
        silent.enableVibration(true);
        nm.createNotificationChannel(silent);

        NotificationChannel svc = new NotificationChannel(CH_SERVICE,
                "Arka planda çalışma", NotificationManager.IMPORTANCE_MIN);
        svc.setSound(null, null);
        svc.setShowBadge(false);
        nm.createNotificationChannel(svc);
    }

    /** Ayarlara göre hatırlatmanın kullanacağı kanal. */
    public static String reminderChannel(Context c) {
        Prefs p = new Prefs(c);
        return p.soundOn() ? channelId(byKey(p.soundKey())) : CH_SILENT;
    }

    public static Uri uri(Context c, Sound s) {
        return Uri.parse(ContentResolver.SCHEME_ANDROID_RESOURCE + "://" + c.getPackageName() + "/" + s.res);
    }

    private static MediaPlayer preview;

    /** Ayarlar ekranında sesi dinletir. */
    public static void play(Context c, Sound s) {
        stop();
        preview = MediaPlayer.create(c, s.res);
        if (preview == null) return;
        preview.setOnCompletionListener(mp -> { mp.release(); if (preview == mp) preview = null; });
        preview.start();
    }

    public static void stop() {
        if (preview != null) {
            try { preview.release(); } catch (Exception ignored) { }
            preview = null;
        }
    }
}
