module.exports = (ipcMain, db) => {
  ipcMain.handle('jobdesk:create', (e, d) => {
    try {
      db.prepare(`
        INSERT INTO jobdesk (karyawan_id, judul, deskripsi, deadline, prioritas, status)
        VALUES (?, ?, ?, ?, ?, 'antrian')
      `).run(d.karyawan_id, d.judul, d.deskripsi || '', d.deadline || null, d.prioritas || 'normal');
      return { ok: true, msg: 'Jobdesk ditambahkan' };
    } catch (err) {
      return { ok: false, msg: err.message };
    }
  });

  ipcMain.handle('jobdesk:delete', (e, id) => {
    db.prepare('DELETE FROM jobdesk WHERE id = ?').run(id);
    return { ok: true };
  });

  ipcMain.handle('jobdesk:list', (e, filter = {}) => {
    let sql = `
      SELECT j.*, k.nama AS nama_karyawan, k.jabatan
      FROM jobdesk j
      JOIN karyawan k ON k.id = j.karyawan_id
    `;
    const params = [];
    if (filter.karyawan_id) {
      sql += ' WHERE j.karyawan_id = ?';
      params.push(filter.karyawan_id);
    }
    if (filter.status) {
      sql += (params.length ? ' AND' : ' WHERE') + ' j.status = ?';
      params.push(filter.status);
    }
    // Urutkan: Urgent paling atas, lalu berdasarkan deadline terdekat
    sql += ` ORDER BY 
      CASE j.prioritas WHEN 'urgent' THEN 1 ELSE 2 END,
      CASE j.status 
        WHEN 'revisi' THEN 1
        WHEN 'proses' THEN 2 
        WHEN 'antrian' THEN 3 
        WHEN 'selesai' THEN 4 
      END, j.deadline ASC, j.created_at DESC`;
    return db.prepare(sql).all(...params);
  });

  ipcMain.handle('jobdesk:revisi', (e, { id }) => {
    const jd = db.prepare('SELECT * FROM jobdesk WHERE id = ?').get(id);
    if (!jd) return { ok: false, msg: 'Jobdesk tidak ditemukan' };
    if (jd.status !== 'selesai') return { ok: false, msg: 'Hanya jobdesk selesai yang bisa direvisi' };

    db.prepare("UPDATE jobdesk SET status='revisi', tanggal_selesai=NULL WHERE id=?").run(id);
    return { ok: true, msg: 'Jobdesk dikembalikan untuk revisi' };
  });

  ipcMain.handle('jobdesk:updateStatus', (e, { id, status, karyawan_id }) => {
    const valid = ['antrian', 'proses', 'selesai', 'revisi'];
    if (!valid.includes(status)) return { ok: false, msg: 'Status tidak valid' };

    const jd = db.prepare('SELECT * FROM jobdesk WHERE id = ?').get(id);
    if (!jd) return { ok: false, msg: 'Jobdesk tidak ditemukan' };
    if (jd.karyawan_id !== karyawan_id)
      return { ok: false, msg: 'Ini bukan jobdesk kamu' };

    if (jd.status === 'antrian' && status === 'selesai')
      return { ok: false, msg: 'Mulai dulu (klik Proses) sebelum selesai' };
    if (jd.status === 'selesai' && status !== 'selesai')
      return { ok: false, msg: 'Jobdesk sudah selesai, hubungi admin untuk revisi' };

    const now = new Date().toISOString();
    let sql = 'UPDATE jobdesk SET status = ?';
    const params = [status];

    if (status === 'proses' && !jd.tanggal_mulai) {
      sql += ', tanggal_mulai = ?';
      params.push(now);
    }
    if (status === 'selesai') {
      sql += ', tanggal_selesai = ?';
      params.push(now);
    }
    sql += ' WHERE id = ?';
    params.push(id);

    db.prepare(sql).run(...params);
    return { ok: true, msg: `Status diubah ke ${status}` };
  });

  ipcMain.handle('jobdesk:statistikKaryawan', (e, { karyawan_id }) => {
    const row = db.prepare(`
      SELECT
        COUNT(*) as total,
        SUM(CASE WHEN status='antrian' THEN 1 ELSE 0 END) as antrian,
        SUM(CASE WHEN status='proses' THEN 1 ELSE 0 END) as proses,
        SUM(CASE WHEN status='selesai' THEN 1 ELSE 0 END) as selesai,
        SUM(CASE WHEN status='revisi' THEN 1 ELSE 0 END) as revisi
      FROM jobdesk WHERE karyawan_id = ?
    `).get(karyawan_id);
    return row;
  });
};