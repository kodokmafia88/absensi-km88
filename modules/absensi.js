module.exports = (ipcMain, db) => {
  ipcMain.handle('absensi:masuk', (e, { karyawan_id }) => {
    const tgl = new Date().toISOString().split('T')[0];
    const jam = new Date().toTimeString().split(' ')[0];

    const sudah = db.prepare('SELECT * FROM absensi WHERE karyawan_id=? AND tanggal=?').get(karyawan_id, tgl);
    if (sudah) return { ok: false, msg: 'Sudah absen hari ini' };

    db.prepare(`INSERT INTO absensi (karyawan_id, tanggal, jam_masuk, status) VALUES (?, ?, ?, 'hadir')`).run(karyawan_id, tgl, jam);
    return { ok: true, msg: `Absen masuk ${jam}` };
  });

  ipcMain.handle('absensi:keluar', (e, { karyawan_id }) => {
    const tgl = new Date().toISOString().split('T')[0];
    const jam = new Date().toTimeString().split(' ')[0];
    const row = db.prepare('SELECT * FROM absensi WHERE karyawan_id=? AND tanggal=?').get(karyawan_id, tgl);
    if (!row) return { ok: false, msg: 'Belum absen masuk' };
    if (row.jam_keluar) return { ok: false, msg: 'Sudah absen keluar' };

    db.prepare("UPDATE absensi SET jam_keluar=?, status='pulang' WHERE id=?").run(jam, row.id);
    return { ok: true, msg: `Absen keluar ${jam}` };
  });

  ipcMain.handle('absensi:statusHariIni', (e, { karyawan_id }) => {
    const tgl = new Date().toISOString().split('T')[0];
    return db.prepare('SELECT * FROM absensi WHERE karyawan_id=? AND tanggal=?').get(karyawan_id, tgl);
  });

  ipcMain.handle('absensi:list', (e, filter) => {
    return db.prepare(`
      SELECT a.*, k.nama FROM absensi a
      JOIN karyawan k ON k.id = a.karyawan_id
      WHERE a.tanggal BETWEEN ? AND ?
      ORDER BY a.tanggal DESC, a.jam_masuk DESC
    `).all(filter.dari, filter.sampai);
  });

  // --- FITUR ISTIRAHAT (DENGAN ALASAN) ---
  ipcMain.handle('absensi:istirahat', (e, { karyawan_id, alasan }) => {
    const tgl = new Date().toISOString().split('T')[0];
    const jam = new Date().toTimeString().split(' ')[0];
    
    const row = db.prepare('SELECT * FROM absensi WHERE karyawan_id=? AND tanggal=?').get(karyawan_id, tgl);
    if (!row) return { ok: false, msg: 'Absen masuk dulu' };
    if (row.status === 'istirahat') return { ok: false, msg: 'Kamu sedang istirahat' };

    // Format keterangan: "Mulai 12:00 (Makan Siang)"
    const ket = `Mulai ${jam} (${alasan})`;
    db.prepare("UPDATE absensi SET status='istirahat', keterangan=? WHERE id=?").run(ket, row.id);
    return { ok: true, msg: 'Selamat istirahat!' };
  });

  ipcMain.handle('absensi:selesaiIstirahat', (e, { karyawan_id }) => {
    const tgl = new Date().toISOString().split('T')[0];
    const jam = new Date().toTimeString().split(' ')[0];
    
    const row = db.prepare('SELECT * FROM absensi WHERE karyawan_id=? AND tanggal=?').get(karyawan_id, tgl);
    if (!row || row.status !== 'istirahat') return { ok: false, msg: 'Kamu tidak sedang istirahat' };

    // Ambil alasan dari keterangan sebelumnya, lalu tambahkan jam selesai
    let alasan = row.keterangan || '';
    alasan = alasan.replace('Mulai ', '').split('(')[1]?.replace(')', '') || 'Istirahat';
    
    const ket = `Selesai ${jam} (${alasan})`;
    db.prepare("UPDATE absensi SET status='hadir', keterangan=? WHERE id=?").run(ket, row.id);
    return { ok: true, msg: 'Selesai istirahat, kembali bekerja!' };
  });
};