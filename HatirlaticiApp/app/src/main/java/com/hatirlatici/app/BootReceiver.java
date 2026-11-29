package com.hatirlatici.app;

import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;

/** Telefon açılınca hatırlatmaları yeniden kurar ve (açıksa) arka plan servisini başlatır. */
public class BootReceiver extends BroadcastReceiver {
    @Override
    public void onReceive(Context ctx, Intent intent) {
        if (!new Prefs(ctx).bootStart()) return;
        Scheduler.rescheduleAll(ctx, true);
        Scheduler.applyBackgroundSetting(ctx);
    }
}
