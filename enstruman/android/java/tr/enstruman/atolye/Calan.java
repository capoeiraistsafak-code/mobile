package tr.enstruman.atolye;

import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.app.Service;
import android.content.Intent;
import android.content.pm.ServiceInfo;
import android.os.Build;
import android.os.IBinder;

/** Uygulama arkadayken metronomu canlı tutan bildirim. */
public class Calan extends Service {
    @Override public IBinder onBind(Intent i) { return null; }

    @Override public int onStartCommand(Intent i, int f, int id) {
        PendingIntent ac = PendingIntent.getActivity(this, 0, new Intent(this, Ana.class), PendingIntent.FLAG_IMMUTABLE);
        PendingIntent dur = PendingIntent.getService(this, 1, new Intent(this, Calan.class).setAction("dur"), PendingIntent.FLAG_IMMUTABLE);
        Notification.Builder b;
        if (Build.VERSION.SDK_INT >= 26) {
            getSystemService(NotificationManager.class).createNotificationChannel(new NotificationChannel("m", "Metronom", NotificationManager.IMPORTANCE_LOW));
            b = new Notification.Builder(this, "m");
        } else b = new Notification.Builder(this);
        Notification n = b.setSmallIcon(android.R.drawable.ic_media_play).setContentTitle("Metronom çalışıyor").setContentText("Açmak için dokunun").setContentIntent(ac)
            .setOngoing(true).addAction(new Notification.Action.Builder(null, "Durdur", dur).build()).build();
        try {
            if (Build.VERSION.SDK_INT >= 29) startForeground(1, n, ServiceInfo.FOREGROUND_SERVICE_TYPE_MEDIA_PLAYBACK); else startForeground(1, n);
        } catch (RuntimeException e) { stopSelf(); return START_NOT_STICKY; }
        if (i != null && "dur".equals(i.getAction())) { if (Ana.acik != null) Ana.acik.durdur(); stopSelf(); }
        return START_NOT_STICKY;
    }

    @Override public void onTaskRemoved(Intent i) { stopSelf(); }
}
