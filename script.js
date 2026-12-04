/* PolaKu - script.js
   Bagian: 1) Alat bantu  2) Materi dan visualisasi  3) Soal dan kuis
           4) Penyimpanan (Google Sheets)  5) Peringkat  6) Layar, masuk, dan guru
   Pengaturan (URL_API dan PIN_GURU) ada di config.js. */
(function () {
  "use strict";

  /* ---------- 1) Alat bantu ---------- */
  const $ = (id) => document.getElementById(id);
  const esc = (x) => String(x).replace(/[&<>"']/g, (c) =>
    ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const API = (typeof URL_API === "string" ? URL_API : "").trim();
  const PIN_LOKAL = typeof PIN_GURU === "string" ? PIN_GURU : "guru123";
  const online = () => API.indexOf("https://") === 0;
  const NAMA_MODE = { pg: "Pilihan Ganda", isi: "Isian Singkat", bs: "Benar atau Salah", t: "Tantangan 60 Detik" };
  const acak = (a, b) => a + Math.floor(Math.random() * (b - a + 1));

  /* ---------- 2) Materi dan visualisasi ---------- */
  const fib = (n) => { let a = 1, b = 1; for (let i = 3; i <= n; i++) [a, b] = [b, a + b]; return n < 3 ? 1 : b; };
  const POLA = {
    kuadrat:        { f: (n) => n * n, rumus: "Uₙ = n²", ket: "Titik berwarna adalah tambahan dari suku sebelumnya." },
    ganjil:         { f: (n) => 2 * n - 1, rumus: "Uₙ = 2n − 1", ket: "Titik berwarna (bentuk L) adalah bilangan ganjil ke-n. Semua titik berjumlah n²." },
    genap:          { f: (n) => 2 * n, rumus: "Uₙ = 2n", ket: "Dua baris titik, tiap kolom berisi 2 titik. Kolom terakhir berwarna." },
    segitiga:       { f: (n) => n * (n + 1) / 2, rumus: "Uₙ = n(n + 1)/2", ket: "Setiap baris baru menambah satu titik lebih banyak dari baris sebelumnya." },
    persegipanjang: { f: (n) => n * (n + 1), rumus: "Uₙ = n(n + 1)", ket: "Persegi panjang berukuran n × (n + 1). Kolom tambahan berwarna." },
    fibonacci:      { f: fib, rumus: "Uₙ = Uₙ₋₁ + Uₙ₋₂", ket: "Pola Fibonacci tidak punya gambar titik sederhana. Perhatikan deretan sukunya." }
  };

  // Daftar titik [baris, kolom, berwarna?] untuk tiap jenis pola
  function susunTitik(jenis, n) {
    const t = [];
    if (jenis === "kuadrat" || jenis === "ganjil") for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) t.push([r, c, r === n - 1 || c === n - 1]);
    else if (jenis === "segitiga") for (let r = 0; r < n; r++) for (let c = 0; c <= r; c++) t.push([r, c, r === n - 1]);
    else if (jenis === "persegipanjang") for (let r = 0; r < n; r++) for (let c = 0; c <= n; c++) t.push([r, c, c === n]);
    else if (jenis === "genap") for (let r = 0; r < 2; r++) for (let c = 0; c < n; c++) t.push([r, c, c === n - 1]);
    return t;
  }

  function gambarPola() {
    const jenis = $("jenis").value, n = Number($("n").value), p = POLA[jenis];
    $("nv").textContent = n;
    $("viz").innerHTML = susunTitik(jenis, n)
      .map((t) => `<circle class="${t[2] ? "h" : "d"}" cx="${18 + t[1] * 22}" cy="${18 + t[0] * 22}" r="8"/>`).join("");
    $("viz").style.display = jenis === "fibonacci" ? "none" : "block";
    $("cap").textContent = p.ket;
    $("rumus").innerHTML = `<b>${p.rumus}</b><br>Suku ke-${n} = <b>${p.f(n)}</b>`;
    let suku = "";
    for (let i = 1; i <= 8; i++) suku += `<span${i === n ? ' class="on"' : ""}>${p.f(i)}</span>`;
    $("terms").innerHTML = suku + "<span>…</span>";
  }

  /* ---------- 3) Soal dan kuis ---------- */
  const SOAL = {
    pg: [
      { k: "pg", t: "Suku ke-10 dari pola bilangan ganjil 1, 3, 5, … adalah …", o: ["17", "19", "21", "20"], a: 1, e: "Uₙ = 2n − 1, sehingga U₁₀ = 2(10) − 1 = 19." },
      { k: "pg", t: "Rumus suku ke-n pola bilangan segitiga 1, 3, 6, 10, … adalah …", o: ["n(n + 1)/2", "n²", "2n", "n(n + 1)"], a: 0, e: "Pola segitiga mengikuti Uₙ = n(n + 1)/2." },
      { k: "pg", t: "Bilangan berikut yang merupakan bilangan kuadrat adalah …", o: ["48", "64", "72", "90"], a: 1, e: "64 = 8 × 8." },
      { k: "pg", t: "Nilai dari √144 adalah …", o: ["11", "12", "14", "16"], a: 1, e: "12 × 12 = 144." },
      { k: "pg", t: "Pola 2, 6, 12, 20, … memiliki suku ke-6 sebesar …", o: ["30", "36", "42", "56"], a: 2, e: "Uₙ = n(n + 1), jadi U₆ = 6 × 7 = 42." }
    ],
    isi: [
      { k: "isi", t: "Suku ke-8 dari pola bilangan genap adalah …", a: 16, e: "Uₙ = 2n, jadi U₈ = 16." },
      { k: "isi", t: "Nilai dari 15² adalah …", a: 225, e: "15 × 15 = 225." },
      { k: "isi", t: "Suku ke-7 dari pola bilangan segitiga adalah …", a: 28, e: "U₇ = 7(8)/2 = 28." },
      { k: "isi", t: "Pola Fibonacci 1, 1, 2, 3, 5, 8, 13, … Suku ke-8 adalah …", a: 21, e: "8 + 13 = 21." },
      { k: "isi", t: "Jumlah 5 bilangan ganjil pertama adalah …", a: 25, e: "1 + 3 + 5 + 7 + 9 = 25 = 5²." }
    ],
    bs: [
      { k: "bs", t: "49 adalah bilangan kuadrat.", o: ["Benar", "Salah"], a: 0, e: "49 = 7²." },
      { k: "bs", t: "Pola 2, 4, 6, 8, … adalah pola bilangan ganjil.", o: ["Benar", "Salah"], a: 1, e: "Itu pola bilangan genap." },
      { k: "bs", t: "Suku ke-5 pola persegi adalah 25.", o: ["Benar", "Salah"], a: 0, e: "U₅ = 5² = 25." },
      { k: "bs", t: "Jumlah 4 bilangan ganjil pertama adalah 15.", o: ["Benar", "Salah"], a: 1, e: "1 + 3 + 5 + 7 = 16 = 4²." },
      { k: "bs", t: "Suku ke-4 pola segitiga adalah 10.", o: ["Benar", "Salah"], a: 0, e: "4(5)/2 = 10." },
      { k: "bs", t: "12² = 124.", o: ["Benar", "Salah"], a: 1, e: "12² = 144." }
    ]
  };

  // Soal acak untuk Tantangan 60 Detik
  function buatSoalAcak() {
    const k = acak(0, 4);
    let n = acak(3, 15);
    if (k === 0) return { t: `Berapa nilai ${n}² ?`, a: n * n };
    if (k === 1) return { t: `Berapa nilai √${n * n} ?`, a: n };
    if (k === 2) return { t: `Suku ke-${n} pola bilangan ganjil = …`, a: 2 * n - 1 };
    if (k === 3) return { t: `Suku ke-${n} pola bilangan genap = …`, a: 2 * n };
    n = acak(3, 10);
    return { t: `Suku ke-${n} pola bilangan segitiga = …`, a: n * (n + 1) / 2 };
  }

  const box = $("qbox");
  let sesi = null;       // kuis dengan soal tetap
  let tantangan = null;  // Tantangan 60 Detik
  let pewaktu = null;

  function menuKuis() {
    clearInterval(pewaktu); sesi = null; tantangan = null;
    const m = [["pg", "5 soal"], ["isi", "5 soal"], ["bs", "6 pernyataan"], ["t", "Soal acak"]];
    box.innerHTML = '<div class="modes">' + m.map((x) =>
      `<button class="mode" type="button" data-mode="${x[0]}">${NAMA_MODE[x[0]]}<span>${x[1]}</span></button>`).join("") + "</div>";
  }

  const tombolKembali = '<p><button class="btn" type="button" data-aksi="kembali">← Pilih model lain</button></p>';

  function mulaiKuis(mode) {
    if (mode === "t") return mulaiTantangan();
    tantangan = null; clearInterval(pewaktu);
    sesi = { mode, daftar: SOAL[mode], i: 0, skor: 0, sudah: false };
    tampilSoal();
  }

  function tampilSoal() {
    const q = sesi.daftar[sesi.i];
    let h = `<p class="meta">Soal ${sesi.i + 1} dari ${sesi.daftar.length}</p><p class="qt">${esc(q.t)}</p>`;
    if (q.k === "isi") h += '<label class="sr" for="jawab">Jawaban</label><input id="jawab" type="number" inputmode="numeric"> <button class="btn utama" type="button" data-aksi="periksa">Periksa</button>';
    else q.o.forEach((o, i) => { h += `<button class="opt" type="button" data-pilih="${i}">${esc(o)}</button>`; });
    box.innerHTML = h + '<div id="umpan"></div>' + tombolKembali;
    const j = document.getElementById("jawab"); if (j) j.focus();
  }

  function nilaiJawaban(benar, pilih) {
    if (sesi.sudah) return;
    sesi.sudah = true; if (benar) sesi.skor++;
    const q = sesi.daftar[sesi.i];
    box.querySelectorAll(".opt").forEach((b, i) => {
      b.disabled = true;
      if (i === q.a) b.classList.add("ok"); else if (i === pilih) b.classList.add("bad");
    });
    const j = document.getElementById("jawab"); if (j) j.disabled = true;
    box.querySelectorAll('[data-aksi="periksa"]').forEach((b) => { b.disabled = true; });
    const akhir = sesi.i === sesi.daftar.length - 1;
    document.getElementById("umpan").innerHTML =
      `<p class="${benar ? "fb-ok" : "fb-bad"}">${benar ? "Benar!" : "Kurang tepat."} <span>${esc(q.e)}</span></p>` +
      `<button class="btn utama" type="button" data-aksi="lanjut">${akhir ? "Lihat skor" : "Lanjut"}</button>`;
  }

  function periksaIsian() {
    const v = document.getElementById("jawab").value;
    if (v !== "") nilaiJawaban(Number(v) === sesi.daftar[sesi.i].a, -1);
  }

  function lanjut() {
    sesi.i++; sesi.sudah = false;
    if (sesi.i >= sesi.daftar.length) selesai(sesi.skor, sesi.daftar.length, sesi.mode); else tampilSoal();
  }

  function mulaiTantangan() {
    sesi = null; clearInterval(pewaktu);
    tantangan = { skor: 0, n: 0, sisa: 60, soal: buatSoalAcak() };
    box.innerHTML = '<p class="meta">Sisa waktu: <b id="tSisa">60</b> detik · Benar: <b id="tSkor">0</b></p><p class="qt" id="tSoal"></p>' +
      '<label class="sr" for="jawab">Jawaban</label><input id="jawab" type="number" inputmode="numeric"> <button class="btn utama" type="button" data-aksi="jawabT">Jawab</button>' +
      '<p id="umpan" class="meta"></p>' + tombolKembali;
    document.getElementById("tSoal").textContent = tantangan.soal.t;
    document.getElementById("jawab").focus();
    pewaktu = setInterval(() => {
      tantangan.sisa--;
      document.getElementById("tSisa").textContent = tantangan.sisa;
      if (tantangan.sisa <= 0) { clearInterval(pewaktu); selesai(tantangan.skor, tantangan.n, "t"); }
    }, 1000);
  }

  function jawabTantangan() {
    const j = document.getElementById("jawab");
    if (!tantangan || j.value === "") return;
    const benar = Number(j.value) === tantangan.soal.a;
    tantangan.n++; if (benar) tantangan.skor++;
    document.getElementById("umpan").innerHTML = benar ? '<span class="fb-ok">Benar!</span>' : `<span class="fb-bad">Salah, jawabannya ${tantangan.soal.a}.</span>`;
    tantangan.soal = buatSoalAcak();
    document.getElementById("tSkor").textContent = tantangan.skor;
    document.getElementById("tSoal").textContent = tantangan.soal.t;
    j.value = ""; j.focus();
  }

  // Layar hasil, lalu simpan nilai siswa
  function selesai(skor, total, mode) {
    const r = { id: Date.now().toString(36) + Math.random().toString(36).slice(2, 7), nama: pengguna, model: mode, skor, total, waktu: new Date().toISOString() };
    sesi = null; tantangan = null;
    box.innerHTML = '<p class="meta" id="st">Menyimpan hasil…</p>' +
      `<p class="skor">${esc(pengguna)}<br>Skor: ${skor}${mode === "t" ? ` benar dari ${total} soal` : ` dari ${total}`}</p>` +
      `<button class="btn utama" type="button" data-mode="${mode}">Ulangi</button> ` +
      '<button class="btn" type="button" data-aksi="kembali">Pilih model lain</button>';
    simpanHasil(r).then((status) => {
      if (status !== "antri") muatPeringkat();
      const e = document.getElementById("st");
      if (e) e.textContent = status === "antri"
        ? "Tidak ada koneksi. Hasil disimpan di HP ini dan akan dikirim otomatis saat online."
        : "Hasil sudah tersimpan untuk guru.";
    });
  }

  box.addEventListener("click", (e) => {
    const t = e.target.closest("button");
    if (!t) return;
    if (t.dataset.mode) return mulaiKuis(t.dataset.mode);
    const aksi = t.dataset.aksi;
    if (aksi === "kembali") return menuKuis();
    if (aksi === "periksa") return periksaIsian();
    if (aksi === "jawabT") return jawabTantangan();
    if (aksi === "lanjut") return lanjut();
    if (t.dataset.pilih !== undefined && sesi) { const p = Number(t.dataset.pilih); nilaiJawaban(p === sesi.daftar[sesi.i].a, p); }
  });
  box.addEventListener("keydown", (e) => {
    if (e.key !== "Enter" || e.target.id !== "jawab") return;
    if (sesi) periksaIsian(); else if (tantangan) jawabTantangan();
  });

  /* ---------- 4) Penyimpanan (Google Sheets, cadangan di HP) ---------- */
  const KUNCI = "hasilKuisPola", ANTRI = "antrianKuisPola", NAMA_SIMPAN = "namaSiswaPolaKu";
  const baca = (k) => { try { return JSON.parse(localStorage.getItem(k)) || []; } catch (e) { return []; } };
  const tulis = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* abaikan */ } };

  async function kirim(obj) {
    const ctl = new AbortController(), batas = setTimeout(() => ctl.abort(), 20000);
    try {
      const r = await fetch(API, { method: "POST", body: JSON.stringify(obj), signal: ctl.signal });
      return await r.json();
    } finally { clearTimeout(batas); }
  }

  // Kirim ulang hasil yang tertahan karena tidak ada internet
  let sedangKirim = false;
  async function kirimAntrian() {
    if (!online() || sedangKirim) return;
    sedangKirim = true;
    try {
      for (;;) {
        const q = baca(ANTRI);
        if (!q.length) break;
        const x = await kirim({ aksi: "simpan", hasil: q[0] });
        if (!x || !x.ok) break;
        tulis(ANTRI, baca(ANTRI).filter((h) => h.id !== q[0].id));
      }
    } catch (e) { /* coba lagi nanti */ } finally { sedangKirim = false; }
  }

  async function simpanHasil(r) {
    if (!online()) { const d = baca(KUNCI); d.push(r); tulis(KUNCI, d); return "lokal"; }
    try {
      const x = await kirim({ aksi: "simpan", hasil: r });
      if (!x || !x.ok) throw new Error("gagal");
      kirimAntrian();
      return "online";
    } catch (e) { const q = baca(ANTRI); q.push(r); tulis(ANTRI, q); return "antri"; }
  }

  async function bacaGuru(pin) {   // hasil: { ok, data }
    if (!online()) return { ok: pin === PIN_LOKAL, data: baca(KUNCI) };
    const x = await kirim({ aksi: "baca", pin });
    return { ok: !!(x && x.ok), data: (x && x.data) || [] };
  }
  async function bacaPeringkat() {
    if (!online()) return baca(KUNCI);
    const x = await kirim({ aksi: "peringkat" });
    if (!x || !x.ok) throw new Error("gagal");
    return x.data;
  }
  async function hapusSemua(pin) {
    if (!online()) { tulis(KUNCI, []); return; }
    const x = await kirim({ aksi: "hapus", pin });
    if (!x || !x.ok) throw new Error("gagal");
  }

  /* ---------- 5) Peringkat (dipakai siswa dan guru) ---------- */
  const KATEGORI = [["rata", "Rata-rata keseluruhan"], ["pg", "Pilihan Ganda"], ["isi", "Isian Singkat"], ["bs", "Benar atau Salah"], ["t", "Tantangan 60 Detik"]];

  // Nilai 0-100 satu percobaan. Tantangan dibagi minimal 10 soal agar jawaban sedikit tidak langsung 100.
  const nilaiOf = (r) => r.model === "t" ? Math.round(r.skor / Math.max(r.total, 10) * 100) : (r.total ? Math.round(r.skor / r.total * 100) : 0);

  function susun(data, kategori) {
    const g = {};
    data.forEach((r) => {
      if (kategori !== "rata" && r.model !== kategori) return;
      const v = nilaiOf(r), k = String(r.nama).trim().toLowerCase();
      const o = g[k] || (g[k] = { nama: r.nama, best: 0, sum: 0, n: 0 });
      o.best = Math.max(o.best, v); o.sum += v; o.n++;
    });
    const a = Object.keys(g).map((k) => {
      const o = g[k];
      o.nilai = kategori === "rata" ? Math.round(o.sum / o.n * 10) / 10 : o.best;
      return o;
    });
    a.sort((x, y) => y.nilai - x.nilai || y.n - x.n);
    a.forEach((o, j) => { o.rank = j > 0 && o.nilai === a[j - 1].nilai ? a[j - 1].rank : j + 1; });
    return a;
  }

  function barisPeringkat(o, aku) {
    const medali = ["", "🥇", "🥈", "🥉"][o.rank] || o.rank;
    return `<tr${aku ? ' class="aku"' : ""}><td>${medali}</td><td>${esc(o.nama)}${aku ? " (kamu)" : ""}</td><td>${o.nilai}</td><td>${o.n}</td></tr>`;
  }

  // batas = jumlah baris teratas (0 = semua). Posisi pengguna tetap ditampilkan.
  function gambarPeringkat(data, kategori, idTabel, idJudul, batas) {
    const me = pengguna.trim().toLowerCase();
    let h = "";
    susun(data, kategori).forEach((o, j) => {
      const aku = me !== "" && String(o.nama).trim().toLowerCase() === me;
      if (!batas || j < batas) h += barisPeringkat(o, aku);
      else if (aku) h += '<tr><td colspan="4">…</td></tr>' + barisPeringkat(o, true);
    });
    $(idJudul).textContent = kategori === "rata" ? "Rata-rata" : "Nilai terbaik";
    $(idTabel).innerHTML = h || '<tr><td colspan="4">Belum ada data untuk kategori ini.</td></tr>';
  }

  async function muatPeringkat() {
    $("rankStatus").textContent = "Memuat…";
    try {
      dataRank = await bacaPeringkat();
      $("rankStatus").textContent = "";
      gambarPeringkat(dataRank, $("katSiswa").value, "rankSiswa", "thSiswa", 10);
    } catch (e) { $("rankStatus").textContent = "Gagal memuat peringkat. Cek koneksi internet."; }
  }

  /* ---------- 6) Layar, masuk siswa, dan tampilan guru ---------- */
  let pengguna = "", pinGuru = "", dataRank = [], dataGuru = [];
  const LAYAR = ["awal", "login", "siswa", "guru"];
  const tampil = (id) => { LAYAR.forEach((x) => { $(x).hidden = x !== id; }); window.scrollTo(0, 0); };

  function masukSiswa() {
    const v = $("namaSiswa").value.trim().replace(/\s+/g, " ");
    if (!v) { $("pesan").textContent = "Isi namamu dulu ya."; $("namaSiswa").focus(); return; }
    pengguna = v;
    try { localStorage.setItem(NAMA_SIMPAN, v); } catch (e) { /* abaikan */ }
    $("pesan").textContent = "";
    $("sapa").textContent = "Halo, " + pengguna;
    menuKuis(); muatPeringkat(); tampil("siswa");
  }

  async function masukGuru() {
    $("pesan").textContent = "Memeriksa…";
    try {
      const h = await bacaGuru($("pin").value);
      if (!h.ok) { $("pesan").textContent = "PIN salah."; return; }
      pinGuru = $("pin").value; $("pin").value = ""; $("pesan").textContent = "";
      dataGuru = h.data; gambarGuru(); tampil("guru");
    } catch (e) { $("pesan").textContent = "Tidak bisa terhubung. Cek koneksi internet."; }
  }

  function keluar() {
    clearInterval(pewaktu); sesi = null; tantangan = null;
    pengguna = ""; pinGuru = ""; dataGuru = [];
    $("pin").value = ""; $("pesan").textContent = "";
    tampil("login");
  }

  function gambarGuru() {
    const d = dataGuru.slice().reverse();
    const sis = new Set(d.map((r) => String(r.nama).trim().toLowerCase()));
    const rata = d.length ? Math.round(d.reduce((s, r) => s + nilaiOf(r), 0) / d.length) : 0;
    $("stat").innerHTML = d.length
      ? `<b>${d.length}</b> percobaan dari <b>${sis.size}</b> siswa. Rata-rata nilai: <b>${rata}</b>.`
      : "Belum ada data. Hasil muncul setelah siswa menyelesaikan kuis.";
    $("tbody").innerHTML = d.map((r) => {
      const w = new Date(r.waktu);
      return `<tr><td>${esc(r.nama)}</td><td>${esc(NAMA_MODE[r.model] || r.model)}</td><td>${esc(r.skor)}/${esc(r.total)}</td><td>${nilaiOf(r)}</td><td>${isNaN(w) ? "-" : esc(w.toLocaleString("id-ID"))}</td></tr>`;
    }).join("");
    gambarPeringkat(dataGuru, $("modeRank").value, "rank", "thNilai", 0);
  }

  async function muatGuru() {
    $("stat").textContent = "Memuat data…";
    try {
      const h = await bacaGuru(pinGuru);
      if (!h.ok) throw new Error("gagal");
      dataGuru = h.data; gambarGuru();
    } catch (e) { $("stat").textContent = "Gagal memuat data. Cek koneksi internet lalu tekan Muat ulang."; }
  }

  /* ---------- Menyambungkan semuanya ---------- */
  $("btnMulai").addEventListener("click", () => tampil("login"));
  $("masukSiswa").addEventListener("click", masukSiswa);
  $("masukGuru").addEventListener("click", masukGuru);
  $("namaSiswa").addEventListener("keydown", (e) => { if (e.key === "Enter") masukSiswa(); });
  $("pin").addEventListener("keydown", (e) => { if (e.key === "Enter") masukGuru(); });
  $("keluarSiswa").addEventListener("click", keluar);
  $("keluarGuru").addEventListener("click", keluar);
  $("muat").addEventListener("click", muatGuru);
  $("cetak").addEventListener("click", () => window.print());
  $("hapus").addEventListener("click", async () => {
    if (!confirm("Hapus semua data nilai siswa?")) return;
    try { await hapusSemua(pinGuru); await muatGuru(); } catch (e) { alert("Gagal menghapus data."); }
  });
  $("muatRank").addEventListener("click", muatPeringkat);
  ["katSiswa", "modeRank"].forEach((id) => {
    $(id).innerHTML = KATEGORI.map((k) => `<option value="${k[0]}">${k[1]}</option>`).join("");
  });
  $("katSiswa").addEventListener("change", () => gambarPeringkat(dataRank, $("katSiswa").value, "rankSiswa", "thSiswa", 10));
  $("modeRank").addEventListener("change", () => gambarPeringkat(dataGuru, $("modeRank").value, "rank", "thNilai", 0));
  $("jenis").addEventListener("change", gambarPola);
  $("n").addEventListener("input", gambarPola);

  try { $("namaSiswa").value = localStorage.getItem(NAMA_SIMPAN) || ""; } catch (e) { /* abaikan */ }
  gambarPola();
  menuKuis();
  tampil("awal");
  kirimAntrian();
  window.addEventListener("online", kirimAntrian);
  if ("serviceWorker" in navigator) window.addEventListener("load", () => navigator.serviceWorker.register("./sw.js").catch(() => {}));
})();
