module.exports = (ipcMain, db) => {
  ipcMain.handle('karyawan:list', () => {
    return db.prepare('SELECT * FROM karyawan ORDER BY nama').all();
  });

  ipcMain.handle('karyawan:create', (e, d) => {
    try {
      db.prepare(`
        INSERT INTO karyawan (nama, jabatan, departemen, email, telepon, tanggal_masuk, pin, status)
        VALUES (?, ?, ?, ?, ?, ?, ?, 'aktif')
      `).run(
        d.nama, d.jabatan || '', d.departemen || '',
        d.email || '', d.telepon || '',
        d.tanggal_masuk || new Date().toISOString().split('T')[0],
        d.pin || '123456'
      );
      return { ok: true, msg: 'Karyawan ditambahkan' };
    } catch (err) {
      return { ok: false, msg: err.message };
    }
  });

  ipcMain.handle('karyawan:update', (e, d) => {
    try {
      db.prepare(`
        UPDATE karyawan SET nama=?, jabatan=?, departemen=?, email=?, telepon=?, pin=?, status=?
        WHERE id=?
      `).run(d.nama, d.jabatan, d.departemen, d.email, d.telepon, d.pin, d.status, d.id);
      return { ok: true };
    } catch (err) {
      return { ok: false, msg: err.message };
    }
  });

  ipcMain.handle('karyawan:delete', (e, id) => {
    db.prepare('DELETE FROM karyawan WHERE id = ?').run(id);
    return { ok: true };
  });
};