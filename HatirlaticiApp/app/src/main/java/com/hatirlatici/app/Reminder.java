package com.hatirlatici.app;

import org.json.JSONException;
import org.json.JSONObject;

/** Bir hatırlatma notu. */
public class Reminder {
    public long id;
    public String text = "";
    /** true: Ayarlar'daki genel gün ve saat kullanılır; false: nota özel gün ve saat. */
    public boolean useGlobal = true;
    public int days = 1;
    public int hour = 9;
    public int minute = 0;
    public boolean enabled = true;
    /** Bir sonraki hatırlatma zamanı (milisaniye). 0 = hesaplanmadı. */
    public long nextAt = 0;
    /** Saati geldi, henüz "Tamam" denmedi: Üzüm dakikada bir gelir. */
    public boolean pending = false;
    public int repeatCount = 0;

    public int effDays(Prefs p) { return useGlobal ? p.globalDays() : days; }
    public int effHour(Prefs p) { return useGlobal ? p.globalHour() : hour; }
    public int effMinute(Prefs p) { return useGlobal ? p.globalMinute() : minute; }

    /** Bildirim kanalı için int kimlik. */
    public int notifId() { return notifIdOf(id); }

    public static int notifIdOf(long id) { return 1000 + (int) (id ^ (id >>> 32)); }

    public JSONObject toJson() throws JSONException {
        JSONObject o = new JSONObject();
        o.put("id", id);
        o.put("text", text);
        o.put("useGlobal", useGlobal);
        o.put("days", days);
        o.put("hour", hour);
        o.put("minute", minute);
        o.put("enabled", enabled);
        o.put("nextAt", nextAt);
        o.put("pending", pending);
        o.put("repeatCount", repeatCount);
        return o;
    }

    public static Reminder fromJson(JSONObject o) {
        Reminder r = new Reminder();
        r.id = o.optLong("id");
        r.text = o.optString("text", "");
        r.useGlobal = o.optBoolean("useGlobal", true);
        r.days = o.optInt("days", 1);
        r.hour = o.optInt("hour", 9);
        r.minute = o.optInt("minute", 0);
        r.enabled = o.optBoolean("enabled", true);
        r.nextAt = o.optLong("nextAt", 0);
        r.pending = o.optBoolean("pending", false);
        r.repeatCount = o.optInt("repeatCount", 0);
        return r;
    }
}
