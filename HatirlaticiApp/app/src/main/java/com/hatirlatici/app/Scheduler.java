package com.hatirlatici.app;

import android.app.AlarmManager;
import android.app.Notification;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.content.ComponentName;
import android.content.Context;
import android.content.Intent;
import android.content.pm.PackageManager;
import android.os.Build;

import java.text.SimpleDateFormat;
import java.util.Calendar;
import java.util.List;
import java.util.Locale;

/** Hatırlatma zamanlarını hesaplar ve AlarmManager ile kurar. */
public class Scheduler {

    public static final String EXTRA_ID = "reminder_id";
    public static final String EXTRA_SNOOZE = "ertele";

    /** Seçilen saatin bugünkü (geçtiyse yarınki) ilk zamanı. */
    public static long firstTime(int hour, int minute, long now) {
        Calendar c = Calendar.getInstance();
        c.setTimeInMillis(now);
        c.set(Calendar.HOUR_OF_DAY, hour);
        c.set(Calendar.MINUTE, minute);
        c.set(Calendar.SECOND, 0);
        c.set(Calendar.MILLISECOND, 0);
        if (c.getTimeInMillis() <= now) c.add(Calendar.DAY_OF_MONTH, 1);
        return c.getTimeInMillis();
    }

    /** Bir sonraki zaman: önceki zamandan N gün sonra, aynı saat ve dakikada (ileri bir zamana kadar). */
    public static long advance(long prev, int days, int hour, int minute, long now) {
        Calendar c = Calendar.getInstance();
        c.setTimeInMillis(prev);
        c.set(Calendar.HOUR_OF_DAY, hour);
        c.set(Calendar.MINUTE, minute);
        c.set(Calendar.SECOND, 0);
        c.set(Calendar.MILLISECOND, 0);
        do { c.add(Calendar.DAY_OF_MONTH, Math.max(1, days)); } while (c.getTimeInMillis() <= now);
        return c.getTimeInMillis();
    }

    /** Notun gün/saat ayarı değişince sıradaki zamanı baştan hesaplar. */
    public static void recompute(Context ctx, Reminder r) {
        Prefs p = new Prefs(ctx);
        r.nextAt = firstTime(r.effHour(p), r.effMinute(p), System.currentTimeMillis());
    }

    private static PendingIntent pi(Context ctx, Reminder r) {
        Intent i = new Intent(ctx, AlarmReceiver.class);
        i.setAction("com.hatirlatici.app.HATIRLAT." + r.id);
        i.putExtra(EXTRA_ID, r.id);
        return PendingIntent.getBroadcast(ctx, r.notifId(), i,
                PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
    }

    public static void schedule(Context ctx, Reminder r) {
        AlarmManager am = ctx.getSystemService(AlarmManager.class);
        PendingIntent pi = pi(ctx, r);
        am.cancel(pi);
        if (!r.enabled || r.nextAt <= 0) return;
        boolean exact = Build.VERSION.SDK_INT < 31 || am.canScheduleExactAlarms();
        if (exact) {
            am.setExactAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, r.nextAt, pi);
        } else {
            am.setAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, r.nextAt, pi);
        }
    }

    public static void cancel(Context ctx, Reminder r) {
        AlarmManager am = ctx.getSystemService(AlarmManager.class);
        am.cancel(pi(ctx, r));
        am.cancel(snoozePi(ctx, r.id));
    }

    private static PendingIntent snoozePi(Context ctx, long id) {
        Intent i = new Intent(ctx, AlarmReceiver.class);
        i.setAction("com.hatirlatici.app.ERTELE." + id);
        i.putExtra(EXTRA_ID, id);
        i.putExtra(EXTRA_SNOOZE, true);
        return PendingIntent.getBroadcast(ctx, Reminder.notifIdOf(id) ^ 0x40000000, i,
                PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
    }

    /** "Sonra hatırlat": notu birkaç dakika sonra bir kez daha hatırlatır (asıl takvimi değiştirmez). */
    public static void ertele(Context ctx, long id, int minutes) {
        if (id <= 0) return;
        AlarmManager am = ctx.getSystemService(AlarmManager.class);
        long at = System.currentTimeMillis() + minutes * 60_000L;
        PendingIntent pi = snoozePi(ctx, id);
        if (Build.VERSION.SDK_INT < 31 || am.canScheduleExactAlarms()) {
            am.setExactAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, at, pi);
        } else {
            am.setAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, at, pi);
        }
    }

    /**
     * Bütün notların alarmlarını yeniden kurar (telefon açılınca, uygulama açılınca, ayar değişince).
     * Telefon kapalıyken kaçırılan hatırlatma varsa bir kez gösterilir.
     */
    public static synchronized void rescheduleAll(Context ctx, boolean showMissed) {
        Prefs p = new Prefs(ctx);
        List<Reminder> list = p.loadAll();
        long now = System.currentTimeMillis();
        for (Reminder r : list) {
            if (!r.enabled) { cancel(ctx, r); continue; }
            if (r.nextAt <= 0) {
                r.nextAt = firstTime(r.effHour(p), r.effMinute(p), now);
            } else if (r.nextAt <= now) {
                if (showMissed) notify(ctx, r, true);
                r.nextAt = advance(r.nextAt, r.effDays(p), r.effHour(p), r.effMinute(p), now);
            }
            schedule(ctx, r);
        }
        p.saveAll(list);
    }

    /** Genel gün/saat değişince genel ayarı kullanan notları yeniden hesaplar. */
    public static void globalChanged(Context ctx) {
        Prefs p = new Prefs(ctx);
        List<Reminder> list = p.loadAll();
        for (Reminder r : list) {
            if (r.useGlobal) {
                recompute(ctx, r);
                schedule(ctx, r);
            }
        }
        p.saveAll(list);
    }

    /** Hatırlatma ekranında ve bildirimde gösterilen kısa bilgi. */
    public static String detail(Context ctx, Reminder r, boolean missed) {
        if (r.id <= 0) return "Deneme hatırlatması";
        Prefs p = new Prefs(ctx);
        String d = "Saat " + formatTime(r.effHour(p), r.effMinute(p)) + " • " + everyText(r.effDays(p));
        return missed ? "Kaçırılan hatırlatma • " + d : d;
    }

    /** Üzüm'ün hatırlatma ekranını açan istek. */
    public static Intent reminderScreen(Context ctx, Reminder r, String detail) {
        Intent i = new Intent(ctx, ReminderActivity.class);
        i.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_SINGLE_TOP);
        i.putExtra(EXTRA_ID, r.id);
        i.putExtra(ReminderActivity.EXTRA_METIN, r.text);
        i.putExtra(ReminderActivity.EXTRA_DETAY, detail);
        return i;
    }

    /** Bildirimi gösterir (ses ayara göre bir kez çalar) ve Üzüm'ün ekranını açar. */
    public static void notify(Context ctx, Reminder r, boolean missed) {
        Sounds.ensureChannels(ctx);
        String detail = detail(ctx, r, missed);
        PendingIntent content = PendingIntent.getActivity(ctx, r.notifId(), reminderScreen(ctx, r, detail),
                PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
        String title = missed ? "🐾 Üzüm: kaçırdığın bir hatırlatma var" : "🐾 Üzüm hatırlatıyor";
        Notification.Builder nb = new Notification.Builder(ctx, Sounds.reminderChannel(ctx))
                .setSmallIcon(R.drawable.ic_bildirim)
                .setLargeIcon(android.graphics.BitmapFactory.decodeResource(ctx.getResources(), R.drawable.uzum_yuz))
                .setColor(ctx.getColor(R.color.ana))
                .setContentTitle(title)
                .setContentText(r.text)
                .setSubText(detail)
                .setStyle(new Notification.BigTextStyle().bigText(r.text))
                .setCategory(Notification.CATEGORY_REMINDER)
                .setContentIntent(content)
                .setAutoCancel(true)
                .setOnlyAlertOnce(true);
        if (new Prefs(ctx).fullScreen()) nb.setFullScreenIntent(content, true);
        Notification n = nb.build();
        NotificationManager nm = ctx.getSystemService(NotificationManager.class);
        try { nm.notify(r.notifId(), n); } catch (SecurityException ignored) { }
    }

    /** "Telefon açılınca başlat" ayarına göre açılış alıcısını açar/kapatır. */
    public static void applyBootSetting(Context ctx) {
        boolean on = new Prefs(ctx).bootStart();
        ctx.getPackageManager().setComponentEnabledSetting(
                new ComponentName(ctx, BootReceiver.class),
                on ? PackageManager.COMPONENT_ENABLED_STATE_ENABLED
                   : PackageManager.COMPONENT_ENABLED_STATE_DISABLED,
                PackageManager.DONT_KILL_APP);
    }

    /** "Arka planda çalış" ayarına göre servisi başlatır/durdurur. */
    public static void applyBackgroundSetting(Context ctx) {
        Intent i = new Intent(ctx, BackgroundService.class);
        if (new Prefs(ctx).background()) {
            try { ctx.startForegroundService(i); } catch (Exception ignored) { }
        } else {
            ctx.stopService(i);
        }
    }

    private static final String[] GUNLER = {"Paz", "Pzt", "Sal", "Çar", "Per", "Cum", "Cmt"};

    public static String formatDate(long t) {
        Calendar c = Calendar.getInstance();
        c.setTimeInMillis(t);
        return new SimpleDateFormat("dd.MM.yyyy", new Locale("tr")).format(c.getTime())
                + " " + GUNLER[c.get(Calendar.DAY_OF_WEEK) - 1]
                + " " + formatTime(c.get(Calendar.HOUR_OF_DAY), c.get(Calendar.MINUTE));
    }

    public static String formatTime(int h, int m) {
        return String.format(Locale.US, "%02d:%02d", h, m);
    }

    public static String everyText(int days) {
        return days == 1 ? "Her gün" : days + " günde bir";
    }
}
