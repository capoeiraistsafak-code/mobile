package com.hatirlatici.app;

import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.content.ContentResolver;
import android.content.Context;
import android.media.AudioAttributes;
import android.media.MediaPlayer;
import android.net.Uri;
import android.os.Build;

/** Hatırlatma sesleri ve bildirim kanalları. */
public class Sounds {

    public static class Sound {
        public final String key, name;
        public final int res;
        Sound(String key, String name, int res) { this.key = key; this.name = name; this.res = res; }
    }

    public static final Sound[] ALL = {
            new Sound("kedi1", "🐱 Kedi sesi 1", R.raw.ses_kedi1),
            new Sound("kedi2", "🐱 Kedi sesi 2", R.raw.ses_kedi2),
            new Sound("kedi3", "🐱 Kedi sesi 3", R.raw.ses_kedi3),
            new Sound("kedi4", "🐱 Kedi sesi 4", R.raw.ses_kedi4),
            new Sound("westminster", "🏰 Westminster saat çanı (Big Ben)", R.raw.ses_westminster),
            new Sound("elise", "🎹 Für Elise (müzik kutusu)", R.raw.ses_fur_elise),
            new Sound("nese", "🎶 Neşeye Övgü (vibrafon)", R.raw.ses_nese),
            new Sound("zil", "🔔 Zil", R.raw.ses_zil),
            new Sound("kus", "🐦 Kuş cıvıltısı", R.raw.ses_kus),
            new Sound("marimba", "🎵 Marimba", R.raw.ses_marimba),
            new Sound("ruzgar", "🎐 Rüzgâr çanı", R.raw.ses_ruzgar_cani),
    };

    /** "Telefondan şarkı" seçeneğinin anahtarı (AlarmSoundService çalar). */
    public static final String SARKI = "sarki";

    public static final String CH_SILENT = "hatirlatma_sessiz";
    public static final String CH_ALARM = "sarkili_alarm";
    public static final String CH_SERVICE = "arka_plan";

    public static Sound byKey(String key) {
        for (Sound s : ALL) if (s.key.equals(key)) return s;
        return ALL[0];
    }

    private static String channelId(Sound s) { return "hatirlatma_" + s.key; }

    /** Bildirim kanallarını oluşturur. Her sesin kendi kanalı vardır; ses bir kez çalar. */
    public static void ensureChannels(Context c) {
        if (Build.VERSION.SDK_INT < 26) return;   // Android 8 öncesinde kanal yok; ses builder()'da verilir
        NotificationManager nm = Uyum.servis(c, NotificationManager.class);
        // Kaldırılan seslerin eski kanalları
        for (String eski : new String[]{"hatirlatma_kedi", "hatirlatma_dingdong", "hatirlatma_bip"}) {
            nm.deleteNotificationChannel(eski);
        }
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

        NotificationChannel alarm = new NotificationChannel(CH_ALARM,
                "Şarkılı alarm (Alarmı kapat düğmesi)", NotificationManager.IMPORTANCE_DEFAULT);
        alarm.setSound(null, null);
        nm.createNotificationChannel(alarm);

        NotificationChannel svc = new NotificationChannel(CH_SERVICE,
                "Arka planda çalışma", NotificationManager.IMPORTANCE_MIN);
        svc.setSound(null, null);
        svc.setShowBadge(false);
        nm.createNotificationChannel(svc);
    }

    /**
     * Bildirim kurucusu. Android 8+ kanal kullanır; daha eskide kanalın sesi, önceliği ve titreşimi
     * doğrudan bildirime verilir (ses yine bir kez çalar).
     */
    @SuppressWarnings("deprecation")
    public static Notification.Builder builder(Context c, String kanal) {
        if (Build.VERSION.SDK_INT >= 26) return new Notification.Builder(c, kanal);
        Notification.Builder b = new Notification.Builder(c);
        if (CH_SERVICE.equals(kanal)) return b.setPriority(Notification.PRIORITY_MIN);
        if (CH_ALARM.equals(kanal)) return b.setPriority(Notification.PRIORITY_DEFAULT);
        b.setPriority(Notification.PRIORITY_HIGH).setVibrate(new long[]{0, 300, 200, 300});
        for (Sound s : ALL) {
            if (kanal.equals(channelId(s))) {
                b.setSound(uri(c, s), new AudioAttributes.Builder()
                        .setUsage(AudioAttributes.USAGE_NOTIFICATION)
                        .setContentType(AudioAttributes.CONTENT_TYPE_SONIFICATION).build());
            }
        }
        return b;
    }

    /** Ayarlara göre hatırlatmanın kullanacağı kanal. */
    public static String reminderChannel(Context c) {
        Prefs p = new Prefs(c);
        // Şarkı seçiliyse bildirim sessizdir; şarkıyı AlarmSoundService çalar
        if (!p.soundOn() || SARKI.equals(p.soundKey())) return CH_SILENT;
        return channelId(byKey(p.soundKey()));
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
