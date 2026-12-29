// Boz Sancak masaüstü penceresi. Oyun dosyaları paketten, internete çıkmadan okunur.
const { app, BrowserWindow, protocol, net, Menu, ipcMain, shell } = require('electron'), path = require('path'), fs = require('fs'), { pathToFileURL } = require('url');
const U = require('./urun.json'), KOK = path.join(__dirname, 'oyun'), TEST = process.env.BOZSANCAK_TEST;
// donmaya karşı: ekran kartı işlemi çökerse Chromium pes etmesin; pencere başka pencerenin arkasında kalınca çizim durmasın
app.commandLine.appendSwitch('disable-gpu-process-crash-limit'); app.commandLine.appendSwitch('disable-domain-blocking-for-3d-apis'); app.commandLine.appendSwitch('disable-features', 'CalculateNativeWinOcclusion'); app.commandLine.appendSwitch('disable-renderer-backgrounding');
app.commandLine.appendSwitch('force_high_performance_gpu'); app.commandLine.appendSwitch('ignore-gpu-blocklist'); app.commandLine.appendSwitch('autoplay-policy', 'no-user-gesture-required');
protocol.registerSchemesAsPrivileged([{ scheme: 'oyun', privileges: { standard: true, secure: true, supportFetchAPI: true, stream: true } }]);
app.setName(U.ad); let w;
if (!app.requestSingleInstanceLock()) app.quit(); else {
  app.on('second-instance', () => { if (w) { if (w.isMinimized()) w.restore(); w.focus() } });
  app.whenReady().then(() => {
    protocol.handle('oyun', async r => { const p = path.normalize(path.join(KOK, decodeURIComponent(new URL(r.url).pathname))); if (p !== KOK && !p.startsWith(KOK + path.sep)) return new Response('', { status: 403 }); if (!fs.existsSync(p)) return new Response('', { status: 404 }); return net.fetch(pathToFileURL(p).toString()) });
    Menu.setApplicationMenu(null);
    const K = require('./kayit.cjs')(app.getPath('documents'), U.ad); ipcMain.on('kayit-yer', e => { e.returnValue = K.klasor }); ipcMain.on('kayit-oku', (e, k) => { e.returnValue = K.oku(k) }); ipcMain.on('kayit-yaz', (e, k, t) => { e.returnValue = K.yaz(k, t) }); ipcMain.on('kayit-ac', () => { fs.mkdirSync(K.klasor, { recursive: true }); shell.openPath(K.klasor) });
    w = new BrowserWindow({ width: 1600, height: 900, minWidth: 960, minHeight: 540, show: false, fullscreen: !TEST && !U.motor, backgroundColor: '#1a1214', title: U.ad, icon: path.join(__dirname, 'simge.png'), webPreferences: { preload: path.join(__dirname, 'kopru.cjs'), contextIsolation: true, sandbox: true, spellcheck: false, nodeIntegration: false, backgroundThrottling: false } });
    w.once('ready-to-show', () => { if (U.motor && !TEST) w.maximize(); w.show() }); w.webContents.setWindowOpenHandler(() => ({ action: 'deny' })); w.webContents.on('will-navigate', (e, u) => { if (!u.startsWith('oyun://')) e.preventDefault() });
    w.webContents.on('before-input-event', (e, i) => { if (i.type !== 'keyDown') return; if (i.key === 'F11' || (i.alt && i.key === 'Enter')) { w.setFullScreen(!w.isFullScreen()); e.preventDefault() } else if (i.control && ['w', 'r'].includes(i.key.toLowerCase())) e.preventDefault() });
    // oyun sayfası çöker ya da hiç yanıt vermezse yeniden açılır; en çok 5 dakikada 3 kere
    const az = []; let bek = null; const yaz = t => K.not(t), yeniden = n => { yaz(n); const s = Date.now(); while (az.length && s - az[0] > 300000) az.shift(); if (az.length >= 3) return; az.push(s); setTimeout(() => { if (!w.isDestroyed()) w.loadURL('oyun://yerel/' + U.sayfa + '#devam') }, 500) };
    ipcMain.on('hata', (e, t) => yaz(t)); app.on('child-process-gone', (e, d) => yaz(`${d.type} işlemi durdu: ${d.reason} ${d.exitCode}`));
    if (!TEST) w.webContents.on('render-process-gone', (e, d) => { if (d.reason !== 'clean-exit') yeniden(`Oyun sayfası çöktü: ${d.reason} ${d.exitCode}`) });
    w.on('unresponsive', () => { if (TEST || bek) return; bek = setTimeout(() => { bek = null; yaz('Oyun 20 saniye yanıt vermedi'); w.webContents.forcefullyCrashRenderer() }, 20000) }); w.on('responsive', () => { clearTimeout(bek); bek = null });
    ipcMain.on('cik', () => app.quit()); ipcMain.on('tam', () => w.setFullScreen(!w.isFullScreen()));
    w.loadURL('oyun://yerel/' + U.sayfa);
    if (TEST) require(process.env.BOZSANCAK_OLC ? './olc.cjs' : './test.cjs')(w, app, TEST);
  });
  app.on('window-all-closed', () => app.quit());
}
