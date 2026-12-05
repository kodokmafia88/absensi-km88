const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('api', {
  auth: {
    loginAdmin: (d) => ipcRenderer.invoke('auth:loginAdmin', d),
    loginKaryawan: (d) => ipcRenderer.invoke('auth:loginKaryawan', d),
    listKaryawanLogin: () => ipcRenderer.invoke('auth:listKaryawanLogin'),
  },
  dashboard: {
    statistik: () => ipcRenderer.invoke('dashboard:statistik'),
  },
  absensi: {
    masuk: (d) => ipcRenderer.invoke('absensi:masuk', d),
    keluar: (d) => ipcRenderer.invoke('absensi:keluar', d),
    list: (f) => ipcRenderer.invoke('absensi:list', f),
    statusHariIni: (d) => ipcRenderer.invoke('absensi:statusHariIni', d),
    istirahat: (d) => ipcRenderer.invoke('absensi:istirahat', d),
    selesaiIstirahat: (d) => ipcRenderer.invoke('absensi:selesaiIstirahat', d),
  },
  karyawan: {
    list: () => ipcRenderer.invoke('karyawan:list'),
    create: (d) => ipcRenderer.invoke('karyawan:create', d),
    update: (d) => ipcRenderer.invoke('karyawan:update', d),
    delete: (id) => ipcRenderer.invoke('karyawan:delete', id),
  },
  jobdesk: {
    list: (f) => ipcRenderer.invoke('jobdesk:list', f),
    create: (d) => ipcRenderer.invoke('jobdesk:create', d),
    delete: (id) => ipcRenderer.invoke('jobdesk:delete', id),
    updateStatus: (d) => ipcRenderer.invoke('jobdesk:updateStatus', d),
    statistikKaryawan: (d) => ipcRenderer.invoke('jobdesk:statistikKaryawan', d),
    revisi: (d) => ipcRenderer.invoke('jobdesk:revisi', d), // <-- TAMBAHAN
  }
});