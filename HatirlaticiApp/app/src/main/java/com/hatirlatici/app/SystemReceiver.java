package com.hatirlatici.app;

import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;

/** Saat değişince veya uygulama güncellenince alarmları yeniden kurar. */
public class SystemReceiver extends BroadcastReceiver {
    @Override
    public void onReceive(Context ctx, Intent intent) {
        Scheduler.rescheduleAll(ctx, false);
        if (Intent.ACTION_MY_PACKAGE_REPLACED.equals(intent.getAction())) {
            Scheduler.applyBackgroundSetting(ctx);
        }
    }
}
