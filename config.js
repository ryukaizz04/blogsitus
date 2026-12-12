/* =========================================================
   config.js — dipakai bersama oleh index.html dan admin.html
   ========================================================= */

/* 1) Tempel URL Web App Apps Script di sini (lihat Code.gs).
      Kalau masih kosong, situs jalan di MODE DEMO:
      setelan hanya tersimpan di browser HP kamu sendiri. */
const API_URL = "";

const KUNCI_LOKAL = "situs-setelan-v1";

/* 2) Setelan bawaan (dipakai sebelum kamu menyimpan apa pun) */
const SETELAN_DEFAULT = {
  situs: {
    nama: "OMBAK",
    deskripsi: "OMBAK adalah contoh blog tentang tips membuat web dari HP.",
    footer: "© 2026 OMBAK",
    utama: "#0f5fa8",
    gelap: "#0b3f73",
    aksen: "#ffb81c"
  },
  /* tipe: "kategori" -> menyaring artikel, tujuan = nama kategori ("Semua" untuk beranda)
           "halaman"  -> membuka halaman teks, tujuan = id halaman
           "link"     -> membuka alamat lain, tujuan = URL (https://... atau nama file .html) */
  menu: [
    { label: "BERANDA",  tipe: "kategori", tujuan: "Semua",    tabBaru: false, tampil: true },
    { label: "TUTORIAL", tipe: "kategori", tujuan: "Tutorial", tabBaru: false, tampil: true },
    { label: "DESAIN",   tipe: "kategori", tujuan: "Desain",   tabBaru: false, tampil: true },
    { label: "TIPS HP",  tipe: "kategori", tujuan: "Tips HP",  tabBaru: false, tampil: true },
    { label: "BACKEND",  tipe: "kategori", tujuan: "Backend",  tabBaru: false, tampil: true },
    { label: "TENTANG",  tipe: "halaman",  tujuan: "tentang",  tabBaru: false, tampil: true },
    { label: "KONTAK",   tipe: "halaman",  tujuan: "kontak",   tabBaru: false, tampil: true },
    { label: "GITHUB",   tipe: "link",     tujuan: "https://github.com", tabBaru: true, tampil: true }
  ],
  halaman: [
    { id: "tentang", judul: "Tentang kami", isi: "Tulis cerita singkat tentang situs atau usaha kamu di sini.\n\nParagraf baru dipisah dengan baris kosong." },
    { id: "kontak",  judul: "Kontak",       isi: "Email: nama@contoh.com\nWhatsApp: 08xx-xxxx-xxxx" }
  ]
};

/* ---------- fungsi bersama ---------- */
function salin(o) { return JSON.parse(JSON.stringify(o)); }

function rapikan(s) {
  /* lengkapi setelan lama dengan kolom yang belum ada */
  const d = salin(SETELAN_DEFAULT);
  if (!s || typeof s !== "object") return d;
  return {
    situs: Object.assign(d.situs, s.situs || {}),
    menu: Array.isArray(s.menu) ? s.menu : d.menu,
    halaman: Array.isArray(s.halaman) ? s.halaman : d.halaman
  };
}

async function muatSetelan() {
  if (API_URL) {
    try {
      const r = await fetch(API_URL + "?aksi=setelan");
      const j = await r.json();
      if (j && Array.isArray(j.menu)) return rapikan(j);
    } catch (e) { console.warn("Gagal ambil dari server, pakai cadangan", e); }
  }
  try {
    const s = JSON.parse(localStorage.getItem(KUNCI_LOKAL) || "null");
    if (s) return rapikan(s);
  } catch (e) {}
  return salin(SETELAN_DEFAULT);
}

async function simpanSetelan(data, sandi) {
  if (API_URL) {
    const r = await fetch(API_URL, {
      method: "POST",
      headers: { "Content-Type": "text/plain;charset=utf-8" },
      body: JSON.stringify({ aksi: "simpan", sandi: sandi, data: data })
    });
    const j = await r.json();
    if (!j.ok) throw new Error(j.pesan || "Gagal menyimpan");
  }
  try { localStorage.setItem(KUNCI_LOKAL, JSON.stringify(data)); } catch (e) {}
}

function esc(s) {
  return String(s ?? "").replace(/[&<>"']/g, c =>
    ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
}

/* hanya izinkan link aman (tolak javascript: dll) */
function linkAman(u) {
  u = String(u || "").trim();
  if (/^(https?:\/\/|mailto:|tel:|#|\.{0,2}\/|[\w-]+\.html)/i.test(u)) return u;
  return "#";
}

function terapkanWarna(s) {
  const r = document.documentElement.style;
  r.setProperty("--utama", s.utama);
  r.setProperty("--gelap", s.gelap);
  r.setProperty("--aksen", s.aksen);
}
