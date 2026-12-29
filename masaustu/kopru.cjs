const { contextBridge, ipcRenderer } = require('electron'); contextBridge.exposeInMainWorld('bozSancak', { quit: () => ipcRenderer.send('cik'), full: () => ipcRenderer.send('tam') });
