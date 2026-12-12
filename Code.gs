/**
 * Backend setelan situs — Google Apps Script + Google Sheets
 *
 * CARA PASANG:
 * 1. Buat Google Sheets baru, lalu Ekstensi > Apps Script.
 * 2. Hapus isi Code.gs bawaan, tempel semua kode ini, simpan.
 * 3. Setelan proyek (ikon roda) > Properti skrip > Tambah:
 *      Properti: SANDI_ADMIN   Nilai: (sandi pilihanmu)
 * 4. Terapkan > Deployment baru > Jenis: Aplikasi web
 *      Jalankan sebagai: Saya
 *      Yang memiliki akses: Siapa saja
 * 5. Salin URL Web App (berakhiran /exec) ke API_URL di config.js.
 *
 * Kalau kode ini diubah, buat deployment ulang:
 * Terapkan > Kelola deployment > Edit > Versi: Baru.
 */

const NAMA_SHEET = "Setelan";
const KUNCI_CACHE = "setelan";

function doGet(e) {
  const cache = CacheService.getScriptCache();
  let teks = cache.get(KUNCI_CACHE);
  if (!teks) {
    teks = sheet_().getRange("A1").getValue() || "{}";
    cache.put(KUNCI_CACHE, teks, 300); // simpan 5 menit agar cepat
  }
  return ContentService.createTextOutput(teks).setMimeType(ContentService.MimeType.JSON);
}

function doPost(e) {
  try {
    const body = JSON.parse(e.postData.contents);
    const sandi = PropertiesService.getScriptProperties().getProperty("SANDI_ADMIN");
    if (!sandi) return json_({ ok: false, pesan: "SANDI_ADMIN belum diatur di Properti skrip." });
    if (body.sandi !== sandi) return json_({ ok: false, pesan: "Sandi salah." });
    if (body.aksi !== "simpan") return json_({ ok: false, pesan: "Aksi tidak dikenal." });

    const d = body.data;
    if (!d || !Array.isArray(d.menu) || !Array.isArray(d.halaman) || typeof d.situs !== "object") {
      return json_({ ok: false, pesan: "Format setelan tidak valid." });
    }
    const teks = JSON.stringify(d);
    if (teks.length > 45000) return json_({ ok: false, pesan: "Setelan terlalu besar (maks ±45.000 karakter)." });

    const lock = LockService.getScriptLock();
    lock.waitLock(10000);
    try {
      const sh = sheet_();
      sh.getRange("A1").setValue(teks);
      sh.getRange("B1").setValue(new Date());
      tulisRingkasan_(sh, d.menu);
    } finally {
      lock.releaseLock();
    }
    CacheService.getScriptCache().remove(KUNCI_CACHE);
    return json_({ ok: true });
  } catch (err) {
    return json_({ ok: false, pesan: "Error: " + err.message });
  }
}

/* Daftar menu juga ditulis per baris (mulai baris 3) supaya mudah dibaca di Sheets.
   Yang dipakai situs tetap isi sel A1. */
function tulisRingkasan_(sh, menu) {
  const akhir = sh.getLastRow();
  if (akhir >= 3) sh.getRange(3, 1, akhir - 2, 5).clearContent();
  sh.getRange(3, 1, 1, 5).setValues([["Label", "Tipe", "Tujuan", "Tab baru", "Tampil"]]);
  if (!menu.length) return;
  const rows = menu.map(m => [m.label, m.tipe, m.tujuan, !!m.tabBaru, m.tampil !== false]);
  sh.getRange(4, 1, rows.length, 5).setValues(rows);
}

function sheet_() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  return ss.getSheetByName(NAMA_SHEET) || ss.insertSheet(NAMA_SHEET);
}

function json_(o) {
  return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);
}
