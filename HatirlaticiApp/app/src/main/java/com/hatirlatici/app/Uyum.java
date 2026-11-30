package com.hatirlatici.app;

import android.app.AlarmManager;
import android.app.Notification;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.content.Context;
import android.content.Intent;
import android.os.Build;
import android.os.PowerManager;
import android.provider.Settings;

/**
 * Android 5.0'dan en yeni sürüme kadar bütün telefonlarda aynı davranış için yardımcılar.
 * Yeni Android'de yeni yöntemi, eskisinde eşdeğerini kullanır.
 */
public final class Uyum {
    private Uyum() { }

    @SuppressWarnings("unchecked")
    public static <T> T servis(Context c, Class<T> k) {
        if (Build.VERSION.SDK_INT >= 23) return c.getSystemService(k);
        String ad = k == AlarmManager.class ? Context.ALARM_SERVICE
                : k == NotificationManager.class ? Context.NOTIFICATION_SERVICE
                : k == PowerManager.class ? Context.POWER_SERVICE : null;
        return (T) c.getSystemService(ad);
    }

    @SuppressWarnings("deprecation")
    public static int renk(Context c, int id) {
        return Build.VERSION.SDK_INT >= 23 ? c.getColor(id) : c.getResources().getColor(id);
    }

    /** Tam zamanında çalan alarm (Android 6+ uyku modunda da). */
    public static void tamZamanli(Context c, long zaman, PendingIntent pi) {
        AlarmManager am = servis(c, AlarmManager.class);
        if (Build.VERSION.SDK_INT >= 31 && !am.canScheduleExactAlarms()) {
            am.setAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, zaman, pi);
        } else if (Build.VERSION.SDK_INT >= 23) {
            am.setExactAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, zaman, pi);
        } else {
            am.setExact(AlarmManager.RTC_WAKEUP, zaman, pi);
        }
    }

    /** Ön plan servisi başlatır (Android 8+ startForegroundService, eskide startService). */
    public static void onPlanServis(Context c, Intent i) {
        if (Build.VERSION.SDK_INT >= 26) c.startForegroundService(i);
        else c.startService(i);
    }

    /** Bildirim düğmesi (Android 5'ten beri çalışan yapıcıyla). */
    @SuppressWarnings("deprecation")
    public static Notification.Action eylem(CharSequence yazi, PendingIntent pi) {
        return new Notification.Action.Builder(0, yazi, pi).build();
    }

    /** Diğer uygulamaların üzerinde gösterebilir mi? (Android 6 öncesinde izin kurulumda verilir.) */
    public static boolean ustteGosterebilir(Context c) {
        return Build.VERSION.SDK_INT < 23 || Settings.canDrawOverlays(c);
    }

    /** Pil kısıtlaması (Doze) yalnızca Android 6+ için vardır. */
    public static boolean pilKisitli(Context c) {
        if (Build.VERSION.SDK_INT < 23) return false;
        PowerManager pm = servis(c, PowerManager.class);
        return !pm.isIgnoringBatteryOptimizations(c.getPackageName());
    }
}
