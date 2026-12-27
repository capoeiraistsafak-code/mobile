/* Kritik Kazanım Takip · Android uygulaması
 * Program uygulamanın içinde durur ve internetsiz açılır. Sayfa güvenli bir adresten (https) geliyormuş gibi sunulur;
 * bu yüzden kamera izni normal şekilde sorulur. Bilgiler yalnız bu cihazda durur.
 * © 2026 Şafak Ulusoy. Tüm hakları saklıdır; izinsiz kopyalanamaz. */
package tr.kritik.kazanimtakip;

import android.Manifest;
import android.app.Activity;
import android.content.ActivityNotFoundException;
import android.content.ClipData;
import android.content.ContentValues;
import android.content.Context;
import android.content.Intent;
import android.content.pm.PackageManager;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.os.CancellationSignal;
import android.os.Environment;
import android.os.ParcelFileDescriptor;
import android.print.PageRange;
import android.print.PrintAttributes;
import android.print.PrintDocumentAdapter;
import android.print.PrintManager;
import android.provider.MediaStore;
import android.util.Base64;
import android.view.View;
import android.view.ViewGroup;
import android.view.WindowManager;
import android.webkit.JavascriptInterface;
import android.webkit.PermissionRequest;
import android.webkit.RenderProcessGoneDetail;
import android.webkit.ValueCallback;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.FrameLayout;
import android.widget.Toast;
import java.io.ByteArrayInputStream;
import java.io.IOException;
import java.io.OutputStream;
import java.util.Collections;

public class AnaEkran extends Activity {
  /** Uygulama içi dosyalar için ayrılmış adres; internete çıkmaz. */
  private static final String KONAK = "appassets.androidplatform.net";
  private static final String GIRIS = "https://" + KONAK + "/index.html";
  private static final int DOSYA_SEC = 1, DOSYA_KAYDET = 2, KAMERA_IZNI = 3;

  private FrameLayout kok;
  private WebView sayfa;
  private View tamEkran;
  private WebChromeClient.CustomViewCallback tamEkranBitti;
  private ValueCallback<Uri[]> secilen;
  private PermissionRequest kameraIstegi;
  private byte[] kaydedilecek;

  @Override protected void onCreate(Bundle durum) {
    super.onCreate(durum);
    kok = new FrameLayout(this);
    kok.setBackgroundColor(0xFF040B14);
    setContentView(kok);
    sayfaKur();
  }

  private void sayfaKur() {
    sayfa = new WebView(this);
    sayfa.setBackgroundColor(0xFF040B14);
    WebSettings a = sayfa.getSettings();
    a.setJavaScriptEnabled(true);
    a.setDomStorageEnabled(true);
    a.setAllowFileAccess(false);
    a.setAllowContentAccess(true);
    a.setMediaPlaybackRequiresUserGesture(false);
    a.setTextZoom(100);
    sayfa.addJavascriptInterface(new Kopru(), "KtAndroid");
    sayfa.setWebViewClient(new Istemci());
    sayfa.setWebChromeClient(new Pencere());
    kok.addView(sayfa, 0, new FrameLayout.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.MATCH_PARENT));
    sayfa.loadUrl(GIRIS);
  }

  /** Sayfanın dosyalarını uygulamanın içinden verir. */
  private final class Istemci extends WebViewClient {
    @Override public WebResourceResponse shouldInterceptRequest(WebView v, WebResourceRequest istek) {
      Uri u = istek.getUrl();
      if (!KONAK.equals(u.getHost())) return null;
      String yol = u.getPath() == null || u.getPath().equals("/") ? "index.html" : u.getPath().substring(1);
      try {
        return new WebResourceResponse(tur(yol), yol.endsWith(".gz") ? null : "utf-8", getAssets().open(yol));
      } catch (IOException e) {
        return new WebResourceResponse("text/plain", "utf-8", 404, "Yok", Collections.<String, String>emptyMap(), new ByteArrayInputStream(new byte[0]));
      }
    }
    @Override public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest istek) {
      if (KONAK.equals(istek.getUrl().getHost())) return false;
      try { startActivity(new Intent(Intent.ACTION_VIEW, istek.getUrl())); } catch (ActivityNotFoundException e) { /* açacak uygulama yok */ }
      return true;
    }
    @Override public boolean onRenderProcessGone(WebView v, RenderProcessGoneDetail d) {   // bellek yetmeyip sayfa kapanırsa yeniden açılır
      kok.removeView(v); v.destroy(); sayfaKur(); return true;
    }
  }
  private static String tur(String yol) {
    if (yol.endsWith(".html")) return "text/html";
    if (yol.endsWith(".js")) return "text/javascript";
    if (yol.endsWith(".gz")) return "application/octet-stream";
    return "text/plain";
  }

  private final class Pencere extends WebChromeClient {
    /** Kamera yalnız programın kendi sayfasına verilir; mikrofon hiç verilmez. */
    @Override public void onPermissionRequest(PermissionRequest istek) {
      boolean kamera = false;
      for (String k : istek.getResources()) kamera |= PermissionRequest.RESOURCE_VIDEO_CAPTURE.equals(k);
      if (!kamera || !KONAK.equals(istek.getOrigin().getHost())) { istek.deny(); return; }
      if (checkSelfPermission(Manifest.permission.CAMERA) == PackageManager.PERMISSION_GRANTED) { ver(istek); return; }
      if (kameraIstegi != null) kameraIstegi.deny();
      kameraIstegi = istek;
      requestPermissions(new String[] { Manifest.permission.CAMERA }, KAMERA_IZNI);
    }
    @Override public void onPermissionRequestCanceled(PermissionRequest istek) { if (istek == kameraIstegi) kameraIstegi = null; }
    @Override public boolean onShowFileChooser(WebView v, ValueCallback<Uri[]> geri, FileChooserParams p) {
      if (secilen != null) secilen.onReceiveValue(null);
      secilen = geri;
      Intent i = new Intent(Intent.ACTION_OPEN_DOCUMENT).addCategory(Intent.CATEGORY_OPENABLE).setType("*/*");
      i.putExtra(Intent.EXTRA_ALLOW_MULTIPLE, p.getMode() == FileChooserParams.MODE_OPEN_MULTIPLE);
      try { startActivityForResult(i, DOSYA_SEC); } catch (ActivityNotFoundException e) { secilen = null; return false; }
      return true;
    }
    @Override public void onShowCustomView(View v, CustomViewCallback geri) {
      if (tamEkran != null) { geri.onCustomViewHidden(); return; }
      tamEkran = v; tamEkranBitti = geri;
      kok.addView(v, new FrameLayout.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.MATCH_PARENT));
      cubuklar(false);
    }
    @Override public void onHideCustomView() {
      if (tamEkran == null) return;
      kok.removeView(tamEkran); tamEkran = null; cubuklar(true); tamEkranBitti.onCustomViewHidden();
    }
  }
  private static void ver(PermissionRequest istek) { istek.grant(new String[] { PermissionRequest.RESOURCE_VIDEO_CAPTURE }); }

  @SuppressWarnings("deprecation")
  private void cubuklar(boolean goster) {
    getWindow().getDecorView().setSystemUiVisibility(goster ? View.SYSTEM_UI_FLAG_VISIBLE : View.SYSTEM_UI_FLAG_FULLSCREEN | View.SYSTEM_UI_FLAG_HIDE_NAVIGATION | View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY);
    if (goster) getWindow().clearFlags(WindowManager.LayoutParams.FLAG_FULLSCREEN); else getWindow().addFlags(WindowManager.LayoutParams.FLAG_FULLSCREEN);
  }

  @Override public void onRequestPermissionsResult(int kod, String[] izin, int[] sonuc) {
    if (kod != KAMERA_IZNI || kameraIstegi == null) return;
    PermissionRequest i = kameraIstegi; kameraIstegi = null;
    if (sonuc.length > 0 && sonuc[0] == PackageManager.PERMISSION_GRANTED) { ver(i); return; }
    i.deny();
    if (!shouldShowRequestPermissionRationale(Manifest.permission.CAMERA)) bildir("Kamera izni kapalı. Tablet Ayarları > Uygulamalar > Kritik Kazanım Takip > İzinler bölümünden açabilirsiniz.");
  }

  @Override protected void onActivityResult(int kod, int sonuc, Intent veri) {
    if (kod == DOSYA_SEC && secilen != null) {
      Uri[] l = null;
      if (sonuc == RESULT_OK && veri != null) {
        ClipData c = veri.getClipData();
        if (c != null) { l = new Uri[c.getItemCount()]; for (int i = 0; i < l.length; i++) l[i] = c.getItemAt(i).getUri(); }
        else if (veri.getData() != null) l = new Uri[] { veri.getData() };
      }
      secilen.onReceiveValue(l); secilen = null;
    } else if (kod == DOSYA_KAYDET) {
      byte[] b = kaydedilecek; kaydedilecek = null;
      if (sonuc == RESULT_OK && veri != null && veri.getData() != null && b != null) bildir(yaz(veri.getData(), b) ? "Dosya kaydedildi." : "Dosya kaydedilemedi.");
    }
  }

  private boolean yaz(Uri u, byte[] b) {
    try (OutputStream o = getContentResolver().openOutputStream(u)) { if (o == null) return false; o.write(b); return true; } catch (IOException | RuntimeException e) { return false; }
  }
  private void bildir(String y) { runOnUiThread(() -> Toast.makeText(this, y, Toast.LENGTH_LONG).show()); }

  /** Sayfanın çağırabildiği işler. Başka adres açılamadığı için yalnız programın kendisi kullanır. */
  private final class Kopru {
    @JavascriptInterface public void kaydet(String ad, String tur, String veri) {
      if (ad.isEmpty()) { bildir("Dosya kaydedilemedi."); return; }
      byte[] b = Base64.decode(veri, Base64.DEFAULT);
      String temiz = ad.replaceAll("[\\\\/:*?\"<>|\\x00-\\x1f]", "_"), t = tur.split(";")[0].trim();
      if (Build.VERSION.SDK_INT >= 29) {
        ContentValues c = new ContentValues();
        c.put(MediaStore.MediaColumns.DISPLAY_NAME, temiz);
        c.put(MediaStore.MediaColumns.MIME_TYPE, t);
        c.put(MediaStore.MediaColumns.RELATIVE_PATH, Environment.DIRECTORY_DOWNLOADS);
        Uri u = null;
        try { u = getContentResolver().insert(MediaStore.Downloads.EXTERNAL_CONTENT_URI, c); } catch (RuntimeException e) { /* aşağıda bildirilir */ }
        boolean oldu = u != null && yaz(u, b);
        if (u != null && !oldu) getContentResolver().delete(u, null, null);
        bildir(oldu ? "İndirilenler klasörüne kaydedildi: " + temiz : "Dosya kaydedilemedi.");
      } else runOnUiThread(() -> {   // eski Android: yeri kullanıcı seçer, depolama izni gerekmez
        kaydedilecek = b;
        try { startActivityForResult(new Intent(Intent.ACTION_CREATE_DOCUMENT).addCategory(Intent.CATEGORY_OPENABLE).setType(t).putExtra(Intent.EXTRA_TITLE, temiz), DOSYA_KAYDET); }
        catch (ActivityNotFoundException e) { kaydedilecek = null; bildir("Dosya kaydedilemedi."); }
      });
    }
    @JavascriptInterface public void yazdir(String ad) {
      runOnUiThread(() -> {
        try {
          String is = ad.isEmpty() ? "Kritik Kazanım Takip" : ad;
          ((PrintManager) getSystemService(Context.PRINT_SERVICE)).print(is, new Cikti(sayfa.createPrintDocumentAdapter(is)), new PrintAttributes.Builder().setMediaSize(PrintAttributes.MediaSize.ISO_A4).build());
        } catch (RuntimeException e) { bildir("Bu tablette yazdırma açılamadı."); yazdirmaBitti(); }
      });
    }
  }
  private void yazdirmaBitti() { if (sayfa != null) sayfa.evaluateJavascript("window.__ktYazdirmaBitti && __ktYazdirmaBitti()", null); }

  /** WebView'ün çıktısı; yazdırma penceresi kapanınca sayfaya haber verir. */
  private final class Cikti extends PrintDocumentAdapter {
    private final PrintDocumentAdapter asil;
    Cikti(PrintDocumentAdapter asil) { this.asil = asil; }
    @Override public void onStart() { asil.onStart(); }
    @Override public void onLayout(PrintAttributes e, PrintAttributes y, CancellationSignal s, LayoutResultCallback g, Bundle b) { asil.onLayout(e, y, s, g, b); }
    @Override public void onWrite(PageRange[] l, ParcelFileDescriptor f, CancellationSignal s, WriteResultCallback g) { asil.onWrite(l, f, s, g); }
    @Override public void onFinish() { asil.onFinish(); yazdirmaBitti(); }
  }

  /** Geri tuşu: önce açık pencereyi kapatır, yoksa programı arkaya alır (kapatmaz). */
  @SuppressWarnings("deprecation")
  @Override public void onBackPressed() {
    if (tamEkran != null) { sayfa.evaluateJavascript("document.exitFullscreen && document.exitFullscreen()", null); return; }
    sayfa.evaluateJavascript("(() => { const d = [...document.querySelectorAll('dialog[open]')].pop(); if (!d) return false; if (d.dispatchEvent(new Event('cancel', { cancelable: true }))) d.close(); return true; })()", v -> { if (!"true".equals(v)) moveTaskToBack(true); });
  }
  @Override protected void onPause() { sayfa.onPause(); super.onPause(); }
  @Override protected void onResume() { super.onResume(); sayfa.onResume(); }
  @Override protected void onDestroy() { if (kameraIstegi != null) kameraIstegi = null; kok.removeAllViews(); sayfa.destroy(); sayfa = null; super.onDestroy(); }
}
