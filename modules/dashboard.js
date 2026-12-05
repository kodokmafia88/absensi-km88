module.exports = (ipcMain, db) => {
  ipcMain.handle('dashboard:statistik', () => {
    const tgl = new Date().toISOString().split('T')[0];
    const total = db.prepare("SELECT COUNT(*) as c FROM karyawan WHERE status='aktif'").get().c;
    const hadir = db.prepare('SELECT COUNT(*) as c FROM absensi WHERE tanggal=?').get(tgl).c;
    const pulang = db.prepare('SELECT COUNT(*) as c FROM absensi WHERE tanggal=? AND jam_keluar IS NOT NULL').get(tgl).c;

    // --- BAGIAN INI YANG DITAMBAHKAN (a.keterangan) ---
    const list = db.prepare(`
      SELECT k.nama, k.jabatan, a.jam_masuk, a.jam_keluar, a.status, a.keterangan 
      FROM karyawan k
      LEFT JOIN absensi a ON a.karyawan_id = k.id AND a.tanggal = ?
      WHERE k.status = 'aktif'
      ORDER BY k.nama
    `).all(tgl);

    return { total, hadir, pulang, belum: total - hadir, list };
  });
};