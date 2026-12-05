module.exports = (db) => {
  db.exec(`
    CREATE TABLE IF NOT EXISTS admin (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      username TEXT UNIQUE NOT NULL,
      password TEXT NOT NULL,
      nama TEXT
    );

    CREATE TABLE IF NOT EXISTS karyawan (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      nama TEXT NOT NULL,
      jabatan TEXT,
      departemen TEXT,
      email TEXT,
      telepon TEXT,
      tanggal_masuk DATE,
      pin TEXT,
      status TEXT DEFAULT 'aktif'
    );

    CREATE TABLE IF NOT EXISTS absensi (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      karyawan_id INTEGER,
      tanggal DATE,
      jam_masuk TIME,
      jam_keluar TIME,
      status TEXT,
      keterangan TEXT,
      FOREIGN KEY(karyawan_id) REFERENCES karyawan(id)
    );

    CREATE TABLE IF NOT EXISTS jobdesk (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      karyawan_id INTEGER NOT NULL,
      judul TEXT NOT NULL,
      deskripsi TEXT,
      deadline DATE,
      prioritas TEXT DEFAULT 'normal', /* <--- TAMBAHAN */
      status TEXT DEFAULT 'antrian',
      tanggal_mulai DATETIME,
      tanggal_selesai DATETIME,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY(karyawan_id) REFERENCES karyawan(id)
    );
  `);

  const bcrypt = require('bcryptjs');
  const count = db.prepare('SELECT COUNT(*) as c FROM admin').get().c;
  if (count === 0) {
    const hash = bcrypt.hashSync('admin123', 10);
    db.prepare('INSERT INTO admin (username, password, nama) VALUES (?,?,?)')
      .run('admin', hash, 'Administrator');
    console.log('✅ Admin default dibuat: admin / admin123');
  }
};