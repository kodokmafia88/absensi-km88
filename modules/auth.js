const bcrypt = require('bcryptjs');

module.exports = (ipcMain, db) => {
  ipcMain.handle('auth:loginAdmin', (e, { username, password }) => {
    const admin = db.prepare('SELECT * FROM admin WHERE username = ?').get(username);
    if (!admin) return { ok: false, msg: 'Username tidak ditemukan' };
    if (!bcrypt.compareSync(password, admin.password))
      return { ok: false, msg: 'Password salah' };
    return { ok: true, data: { id: admin.id, nama: admin.nama, role: 'admin' } };
  });

  ipcMain.handle('auth:loginKaryawan', (e, { karyawan_id, pin }) => {
    // Perhatikan: 'aktif' sekarang pakai kutip satu
    const k = db.prepare("SELECT * FROM karyawan WHERE id = ? AND status = 'aktif'").get(karyawan_id);
    if (!k) return { ok: false, msg: 'Karyawan tidak ditemukan / nonaktif' };
    
    if (k.pin !== pin) {
      return { ok: false, msg: 'PIN salah!' };
    }

    return { ok: true, data: { id: k.id, nama: k.nama, jabatan: k.jabatan, role: 'karyawan' } };
  });

  ipcMain.handle('auth:listKaryawanLogin', () => {
    // Perhatikan: 'aktif' sekarang pakai kutip satu
    return db.prepare("SELECT id, nama, jabatan FROM karyawan WHERE status = 'aktif'").all();
  });
};