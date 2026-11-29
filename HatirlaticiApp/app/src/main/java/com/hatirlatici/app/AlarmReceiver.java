package com.hatirlatici.app;

import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;

/** Hatırlatma zamanı gelince bildirimi gösterir ve bir sonrakini kurar. */
public class AlarmReceiver extends BroadcastReceiver {
    @Override
    public void onReceive(Context ctx, Intent intent) {
        long id = intent.getLongExtra(Scheduler.EXTRA_ID, -1);
        Prefs p = new Prefs(ctx);
        Reminder r = p.find(id);
        if (r == null || !r.enabled) return;
        Scheduler.notify(ctx, r, false);
        // Ertelenen hatırlatma: asıl takvim değişmez
        if (intent.getBooleanExtra(Scheduler.EXTRA_SNOOZE, false)) return;
        long base = r.nextAt > 0 ? r.nextAt : System.currentTimeMillis();
        r.nextAt = Scheduler.advance(base, r.effDays(p), r.effHour(p), r.effMinute(p), System.currentTimeMillis());
        p.upsert(r);
        Scheduler.schedule(ctx, r);
        BackgroundService.refresh(ctx);
    }
}
