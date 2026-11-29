package com.hatirlatici.app;

import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;

/**
 * Hatırlatma zamanı gelince bildirimi gösterir, Üzüm'ü çağırır ve bir sonrakini kurar.
 * Not saati geldikten sonra "Tamam" denene kadar Üzüm dakikada bir yeniden gelir.
 */
public class AlarmReceiver extends BroadcastReceiver {
    /** Hiç cevap verilmezse en fazla bu kadar tekrar (dakikada bir → 1 saat). */
    static final int EN_FAZLA_TEKRAR = 60;

    @Override
    public void onReceive(Context ctx, Intent intent) {
        long id = intent.getLongExtra(Scheduler.EXTRA_ID, -1);
        // Bildirimdeki "✓ Tamam"
        if (intent.getBooleanExtra(Scheduler.EXTRA_ONAY, false)) {
            Scheduler.onayla(ctx, id);
            return;
        }
        Prefs p = new Prefs(ctx);
        Reminder r = p.find(id);
        if (r == null || !r.enabled) return;

        // Dakikalık tekrar
        if (intent.getBooleanExtra(Scheduler.EXTRA_REPEAT, false)) {
            if (!r.pending || !p.repeatOn()) return;
            if (r.repeatCount >= EN_FAZLA_TEKRAR) { r.pending = false; p.upsert(r); return; }
            r.repeatCount++;
            p.upsert(r);
            Scheduler.notify(ctx, r, false);
            AlarmSoundService.startIfSong(ctx);
            Scheduler.scheduleRepeat(ctx, r.id);
            return;
        }

        Scheduler.notify(ctx, r, false);
        AlarmSoundService.startIfSong(ctx);
        r.pending = p.repeatOn();
        r.repeatCount = 0;
        // Ertelenen hatırlatma: asıl takvim değişmez
        if (!intent.getBooleanExtra(Scheduler.EXTRA_SNOOZE, false)) {
            long base = r.nextAt > 0 ? r.nextAt : System.currentTimeMillis();
            r.nextAt = Scheduler.advance(base, r.effDays(p), r.effHour(p), r.effMinute(p), System.currentTimeMillis());
        }
        p.upsert(r);
        Scheduler.schedule(ctx, r);
        if (r.pending) Scheduler.scheduleRepeat(ctx, r.id);
        BackgroundService.refresh(ctx);
    }
}
