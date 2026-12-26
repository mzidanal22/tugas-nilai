  // CLIENT_ID dan API_URL dibaca dari config.js (diisi sekali, tidak ikut berubah saat aplikasi diperbarui)
  const CFG = window.APP_CONFIG || {};
  const CLIENT_ID = CFG.CLIENT_ID || '', API_URL = CFG.API_URL || '';
  // Tombol "Chat wali kelas" di layar login muncul hanya kalau config.js memuat WA_BANTUAN (nomor dengan kode negara, mis. '62812xxxxxxx').
  (() => { let no = String(CFG.WA_BANTUAN || '').replace(/\D/g, ''); if (no[0] === '0') no = '62' + no.slice(1); const a = document.getElementById('waBantuan'); if (!a || no.length < 9 || no.length > 15) return;
    a.href = 'https://wa.me/' + no + '?text=' + encodeURIComponent('Halo, saya tidak bisa masuk ke Zidan Labs. Nama saya: '); a.hidden = false; })();

  const ERR = {
    data_tidak_cocok: 'Nama atau NIS/kode tidak cocok dengan daftar, atau sudah dipakai akun lain. Cek lagi, atau hubungi guru.',
    terlalu_banyak_percobaan: 'Terlalu banyak percobaan. Coba lagi 15 menit lagi.',
    sudah_terdaftar: 'Akun Google ini sudah terhubung.',
    belum_setup: 'Sheet belum lengkap. Jalankan fungsi setup() di Apps Script.',
    tidak_diizinkan: 'Kamu tidak punya akses untuk ini.',
    data_tugas_kurang: 'Lengkapi mapel, judul, deadline, dan pilih minimal satu kelas.',
    mapel_tidak_ada: 'Mapel tidak ditemukan.',
    kelas_tidak_sesuai_mapel: 'Kelas yang dipilih tidak sesuai tingkat mapel.',
    tugas_tidak_ada: 'Tugas tidak ditemukan.',
    tugas_bukan_untukmu: 'Tugas ini bukan untuk kelas ini.',
    link_tidak_valid: 'Link harus diawali http:// atau https://',
    sudah_dinilai: 'Tugas sudah dinilai dan terkunci. Hubungi guru kalau perlu dibuka.',
    ai_belum_aktif: 'Fitur AI belum diaktifkan. Isi GEMINI_API_KEY di Script properties.',
    ai_butuh_file: 'Saran AI butuh file (PNG, JPG, WEBP, atau PDF). Pengumpulan berupa link belum bisa dibaca.',
    ai_tipe_tidak_didukung: 'Tipe file ini belum bisa dibaca AI (hanya PNG, JPG, WEBP, PDF).',
    ai_file_besar: 'File terlalu besar untuk dibaca AI (maks. 4 MB).',
    ai_file_hilang: 'File tugasnya tidak ditemukan di Drive.',
    ai_batas_harian: 'Batas saran AI hari ini sudah habis. Coba lagi besok.',
    ai_chat_batas_siswa: 'Jatah chat AI kamu untuk sesi ini sudah habis (maks. 20 pesan). Coba lagi nanti atau tanya guru ya.',
    ai_chat_batas_harian: 'Kuota chatbot AI sekolah hari ini sudah penuh. Coba lagi besok ya.',
    chat_kosong: 'Ketik dulu pertanyaanmu ya.',
    chat_terlalu_panjang: 'Pertanyaan terlalu panjang (maks. 500 huruf). Persingkat sedikit ya.',
    ai_key_salah: 'API key ditolak. Cek GEMINI_API_KEY di Script properties.',
    ai_konfigurasi: 'Model AI belum sesuai konfigurasi di server. Hubungi guru.',
    ai_sibuk: 'Layanan AI sedang sibuk. Coba lagi sebentar lagi.',
    ai_gagal: 'Saran AI gagal dibuat. Coba lagi. Detailnya ada di menu Executions Apps Script.',
    link_tidak_terbuka: 'Linknya tersimpan, tapi guru belum bisa membukanya. Ubah izin berbagi jadi "Siapa saja yang memiliki link", lalu kumpulkan lagi.',
    foto_terlalu_banyak: 'Maksimal 3 foto bukti per catatan piket.',
    foto_tidak_ada: 'Foto itu sudah tidak ada.',
    jadwal_tidak_valid: 'Jadwal tidak valid. Pastikan tiap baris punya nama mapel (maksimal 15 baris per hari).',
    konfirmasi_salah: 'Teks konfirmasi tidak cocok.',
    semester_ditutup: 'Semester ini sudah ditutup, datanya hanya bisa dilihat.',
    semester_sudah_ditutup: 'Semester ini sudah ditutup.',
    semester_berikut_kosong: 'Nama semester berikutnya tidak bisa ditentukan.',
    belum_waktunya: 'Naik kelas baru bisa dilakukan setelah Semester 2 ditutup dan semua kelas punya tujuan.',
    cadangan_gagal: 'Cadangan gagal dibuat. Cek izin Drive lalu coba lagi (tidak ada data yang diubah).',
    email_tidak_valid: 'Email tidak valid (maksimal 3 email per kelas, pisahkan dengan koma).',
    kelas_tidak_ada: 'Kelas tidak ditemukan.',
    data_tidak_valid: 'Data absensi kosong atau terlalu banyak (maksimal 400 tanggal sekali impor).',
    jam_tidak_valid: 'Jam tidak valid. Semua jam harus diisi, dan jam selesai harus setelah jam mulai.',
    jumlah_barang_tidak_valid: 'Jumlah barang harus angka bulat 0 sampai 9999.',
    barang_nama_kosong: 'Nama barang wajib diisi (minimal 2 huruf).',
    barang_kosong: 'Total jumlah minimal 1. Kalau barangnya sudah tidak ada, pakai tombol Hapus.',
    barang_sudah_ada: 'Sudah ada barang dengan nama itu. Ubah jumlahnya saja.',
    barang_tidak_ada: 'Barang itu sudah tidak ada di daftar.',
    jumlah_tidak_valid: 'Jumlah harus angka bulat rupiah, minimal 1 dan maksimal 10.000.000.',
    jumlah_melebihi: 'Pembayaran melebihi sisa tagihan siswa itu. Cek angkanya.',
    kas_tidak_ada: 'Transaksi itu tidak ditemukan.',
    kas_sudah_batal: 'Transaksi itu sudah dibatalkan.',
    alasan_kosong: 'Tulis alasannya dulu (minimal 3 huruf).',
    validasi_tidak_valid: 'Permintaan validasi tidak dikenali. Muat ulang halaman.',
    laporan_tidak_ada: 'Laporan itu sudah tidak ada di daftar validasi. Muat ulang halaman.',
    validasi_diri_sendiri: 'Laporan buatanmu sendiri harus divalidasi ketua, wakil, atau guru lain.',
    nota_kosong: 'Pilih foto nota dulu.',
    keterangan_kosong: 'Keterangan wajib diisi (minimal 3 huruf).',
    iuran_tidak_ada: 'Iuran itu tidak ditemukan.',
    judul_kosong: 'Judul iuran wajib diisi.',
    nota_tidak_ada: 'Transaksi ini tidak punya foto nota.',
    piket_tidak_valid: 'Data piket tidak valid. Muat ulang halamannya lalu coba lagi.',
    keamanan_tidak_valid: 'Pilih dulu kondisi kelasnya.',
    bulan_ditutup: 'Bulan ini sudah tutup buku (dikunci). Minta guru membuka kunci bulan dulu kalau perlu koreksi.',
    rentang_terlalu_panjang: 'Rentang tanggal terlalu panjang (maksimal 60 hari sekali simpan).',
    catatan_wajib: 'Kalau kondisinya bukan aman, tulis catatan singkat dulu (minimal 3 huruf).',
    jabatan_penuh: 'Jabatan itu sudah penuh di kelas ini. Lepas dulu dari siswa lain.',
    jabatan_tidak_valid: 'Jabatan tidak dikenal.',
    kelas_tidak_aktif: 'Modul kelas belum diaktifkan untuk kelas ini.',
    info_kosong: 'Judul dan isi info wajib diisi.',
    info_tidak_ada: 'Info itu sudah tidak ada.',
    surat_tidak_perlu: 'Surat hanya untuk pertemuan yang tercatat sakit, izin, atau alpa.',
    surat_kosong: 'Pilih foto suratnya dulu.',
    surat_tidak_ada: 'Surat belum diupload siswa.',
    sudah_dikumpul_teman: 'Teman ini sudah mengumpulkan sendiri, jadi kiriman tidak bisa ditimpa.',
    kelas_sudah_ada_kumpulan: 'Kelas yang sudah punya pengumpulan tidak bisa dilepas dari tugas ini.',
    drive_gagal: 'File belum bisa disimpan karena penyimpanan di server bermasalah. Kabari guru ya.',
    pengumuman_kosong: 'Isi judul, lalu tulis isi atau pilih gambar.',
    tanggal_tidak_valid: 'Tanggal tidak valid.',
    pengumuman_tidak_ada: 'Pengumuman tidak ditemukan.',
    file_terlalu_besar: 'File terlalu besar. Maksimal 5 MB.',
    tipe_file_tidak_didukung: 'Tipe file tidak didukung. Pakai JPG, PNG, WEBP, PDF, ZIP, atau HTML.',
    remedial_instruksi_kosong: 'Tulis instruksi perbaikan nilai dulu (minimal 5 huruf) sebelum mengaktifkan remedial.',
    remedial_belum_dibuka: 'Perbaikan nilai untuk tugas/ujian ini belum dibuka oleh guru.',
    remedial_lewat_deadline: 'Batas waktu perbaikan nilai sudah lewat. Hubungi guru mapel ya.',
    remedial_sudah_tuntas: 'Perbaikan nilai untuk tugas/ujian ini sudah tuntas.',
    remedial_tidak_perlu: 'Tugas/ujian ini tidak memerlukan perbaikan nilai.',
    remedial_butuh_file: 'Perbaikan nilai ini wajib melampirkan foto/file bukti pengerjaan.',
    remedial_terlalu_banyak_file: 'Maksimal 4 foto/file dalam satu kiriman remedial.',
    remedial_multi_khusus_foto: 'Upload lebih dari 1 file hanya untuk foto (JPG/PNG/WEBP). Untuk PDF/HTML/ZIP pilih 1 file saja.',
    remedial_tidak_ada: 'Data perbaikan nilai tidak ditemukan.',
    file_rusak: 'File tidak terbaca. Coba pilih ulang.',
    file_tidak_ada: 'File tidak ditemukan.',
    file_tidak_diminta: 'Tugas ini tidak menerima file.',
    bobot_tidak_valid: 'Bobot harus angka 0-100 dan minimal satu komponen lebih dari 0.',
    kumpulan_kosong: 'Isi link atau pilih file sesuai yang diminta tugas.',
    tugas_tanpa_kumpulan: 'Tugas ini tidak menerima pengumpulan. Nilainya diinput guru.',
    status_tidak_valid: 'Status absensi tidak valid.',
    pertemuan_sudah_ada: 'Nomor pertemuan itu sudah ada untuk kelas ini. Pakai nomor lain atau buka yang sudah ada.',
    pertemuan_tidak_valid: 'Isi nomor pertemuan dengan angka 1 atau lebih.',
    absensi_tidak_ada: 'Data absensi tidak ditemukan.',
    revisi_kosong: 'Tulis alasan revisinya dulu.',
    data_siswa_kurang: 'Isi nama dan NIS atau kode dulu.',
    role_tidak_valid: 'Peran harus siswa atau ketua.',
    siswa_tidak_ada: 'Siswa tidak ditemukan.',
    nis_sudah_ada: 'NIS atau kode itu sudah dipakai siswa lain.',
    ketua_sudah_ada: 'Kelas ini sudah punya ketua.',
    nilai_tidak_valid: 'Nilai harus angka 0-100.',
    belum_kumpul: 'Siswa ini belum mengumpulkan.',
    login_salah: 'Username atau password salah. Coba cek lagi, atau masuk lewat tab Google.',
    username_tidak_valid: 'Username harus 3 sampai 24 karakter (huruf kecil, angka, titik, atau garis bawah) dan tidak boleh memakai kata sistem.',
    username_sudah_dipakai: 'Username itu sudah dipakai siswa lain. Tambahkan angka atau pilih variasi lain.',
    password_pendek: 'Password minimal 6 karakter (bukan hanya spasi).',
    server_sibuk: 'Server sedang ramai. Coba lagi beberapa detik lagi.',
    server_error: 'Terjadi kesalahan di server. Coba lagi sebentar.'
  };
  const $ = id => document.getElementById(id);
  const VERSI_WEB = '2026.12.26-b'; // harus sama dengan VERSI di Code.gs
  // ----- Mesin animasi GSAP (Snappy & Tactile) + fallback CSS otomatis saat offline / prefers-reduced-motion -----
  const reduceMQ = matchMedia('(prefers-reduced-motion: reduce)');
  const isReduce = () => reduceMQ.matches;
  let REDUCE = isReduce();
  if (reduceMQ.addEventListener) reduceMQ.addEventListener('change', () => {
    REDUCE = isReduce();
    if (REDUCE && typeof window.gsap !== 'undefined') gsap.killTweensOf('#bgfx .pop');
    if (typeof lastActiveId !== 'undefined' && lastActiveId) setActive(lastActiveId);
  });
  let flipSiap = false;
  const hasGsap = () => typeof window.gsap !== 'undefined' && !isReduce();
  const hasFlip = () => {
    if (!hasGsap() || typeof window.Flip === 'undefined') return false;
    if (!flipSiap) { try { gsap.registerPlugin(Flip); flipSiap = true; } catch (e) { return false; } }
    return true;
  };
  const tandaiGsap = () => {
    if (typeof window.gsap !== 'undefined') {
      document.body.classList.add('gsap-ready');
      hasFlip();
      if ($('vLogin') && !$('vLogin').hidden && !$('vLogin').dataset.heroAnim) M.loginHero();
      if (typeof lastActiveId !== 'undefined' && lastActiveId) setActive(lastActiveId);
    }
  };
  window.addEventListener('DOMContentLoaded', tandaiGsap);
  window.addEventListener('load', tandaiGsap);

  const M = {
    // 1. Focal Moment: Login Split Hero choreography (<= 620ms, tidak pernah menyembunyikan konten jika GSAP belum siap)
    loginHero() {
      const root = $('vLogin');
      if (!root || root.hidden || !hasGsap()) return;
      root.dataset.heroAnim = '1';
      const scriptEl = root.querySelector('.login-hero .script');
      const h2 = root.querySelector('.login-hero h1, .login-hero h2');
      const sub = root.querySelector('.login-hero .hero-sub');
      const caps = root.querySelectorAll('.hero-cap');
      const card = root.querySelector('.logincard');
      gsap.killTweensOf([scriptEl, h2, sub, ...caps, card].filter(Boolean));
      const tl = gsap.timeline({ defaults: { ease: 'power3.out', clearProps: 'transform,opacity' } });
      if (h2 && getComputedStyle(h2.parentElement).display !== 'none') {
        if (scriptEl) tl.from(scriptEl, { opacity: 0, y: 8, duration: 0.24 }, 0);
        tl.from(h2, { opacity: 0, y: 12, duration: 0.32 }, 0.04);
        if (sub) tl.from(sub, { opacity: 0, y: 8, duration: 0.26 }, 0.12);
        if (caps.length) tl.from(caps, { opacity: 0, y: 10, duration: 0.26, stagger: 0.05 }, 0.16);
      }
      if (card) tl.from(card, { opacity: 0, y: 14, duration: 0.34 }, 0.06);
    },
    // 2. Transisi pindah halaman / tab (interruptible, cepat untuk pemakaian harian)
    view(el) {
      if (!el) return;
      if (el.id === 'vLogin') { delete el.dataset.heroAnim; if (hasGsap()) return M.loginHero(); }
      if (!hasGsap()) {
        if (isReduce()) return;
        el.classList.remove('fade'); void el.offsetWidth; el.classList.add('fade');
        return;
      }
      const kids = [...el.children].filter(c => !c.hidden && getComputedStyle(c).display !== 'none').slice(0, 8);
      if (!kids.length) return;
      gsap.killTweensOf(kids);
      gsap.fromTo(kids,
        { opacity: 0, y: 10 },
        { opacity: 1, y: 0, duration: 0.26, stagger: { each: 0.032, amount: 0.13 }, ease: 'power3.out', clearProps: 'transform,opacity', overwrite: 'auto' }
      );
    },
    // 3. Reveal konten dinamis (kartu tugas, bento dashboard, stat, aksi cepat — tanpa stagger pada baris tabel padat)
    content(root) {
      if (!root || !hasGsap()) return;
      const stats = root.querySelectorAll('.stats > .stat');
      if (stats.length) {
        gsap.killTweensOf(stats);
        gsap.fromTo(stats,
          { opacity: 0, y: 12, scale: 0.975 },
          { opacity: 1, y: 0, scale: 1, duration: 0.28, stagger: 0.045, ease: 'power3.out', clearProps: 'transform,opacity', overwrite: 'auto' }
        );
      }
      const cards = root.querySelectorAll('.cards-grid > .panel, .dash-col > .panel, .dash-col > details.panel, .kelas-col > .panel, .todo, .qa > button');
      if (cards.length) {
        const list = [...cards].slice(0, 18);
        gsap.killTweensOf(list);
        gsap.fromTo(list,
          { opacity: 0, y: 11 },
          { opacity: 1, y: 0, duration: 0.26, stagger: { each: 0.03, amount: 0.16 }, ease: 'power3.out', clearProps: 'transform,opacity', overwrite: 'auto' }
        );
      }
      const tables = root.querySelectorAll('.tablewrap');
      if (tables.length) {
        gsap.killTweensOf(tables);
        gsap.fromTo(tables, { opacity: 0 }, { opacity: 1, duration: 0.18, ease: 'power2.out', clearProps: 'opacity', overwrite: 'auto' });
      }
      M.meters(root);
    },
    // 4. Progress meter bar animasi scaleX
    meters(scope) {
      if (!hasGsap()) return;
      const bars = (scope || document).querySelectorAll('.meter > i:not([data-ma])');
      if (!bars.length) return;
      bars.forEach(b => { b.dataset.ma = '1'; });
      gsap.fromTo(bars,
        { scaleX: 0 },
        { scaleX: 1, duration: 0.52, stagger: { each: 0.045, amount: 0.18 }, ease: 'power3.out', clearProps: 'transform', overwrite: 'auto' }
      );
    },
    // 5. Reveal halus untuk formulir lipat & panel inline (#fBaru, #fEdit, #fInfo, .card .form)
    reveal(el) {
      if (!el || el.hidden || !hasGsap()) return;
      gsap.killTweensOf(el);
      gsap.fromTo(el,
        { opacity: 0, y: -8, scale: 0.99 },
        { opacity: 1, y: 0, scale: 1, duration: 0.22, ease: 'power3.out', clearProps: 'transform,opacity', overwrite: 'auto' }
      );
    },
    // 6. Shared-element GSAP Flip pill untuk navigasi aktif (#nav)
    navPill(navEl, targetBtn) {
      if (!navEl || !targetBtn) return;
      const allBtns = navEl.querySelectorAll('button[data-go]');
      let pill = navEl.querySelector('.nav-pill');
      if (!hasFlip()) {
        if (pill) pill.remove();
        allBtns.forEach(b => b.classList.remove('has-pill'));
        return;
      }
      const prevBtn = pill ? pill.parentElement : null;
      if (prevBtn === targetBtn) return;
      const state = pill && prevBtn && prevBtn.offsetWidth > 0 ? Flip.getState(pill) : null;
      if (!pill) { pill = document.createElement('i'); pill.className = 'nav-pill'; pill.setAttribute('aria-hidden', 'true'); }
      allBtns.forEach(b => b.classList.remove('has-pill'));
      targetBtn.classList.add('has-pill');
      targetBtn.prepend(pill);
      if (state) {
        Flip.from(state, { duration: 0.26, ease: 'power3.out', simple: true, overwrite: true });
      } else {
        gsap.fromTo(pill, { opacity: 0, scale: 0.94 }, { opacity: 1, scale: 1, duration: 0.2, ease: 'power2.out', clearProps: 'transform,opacity' });
      }
      const svg = targetBtn.querySelector('svg');
      if (svg) gsap.fromTo(svg, { scale: 0.86 }, { scale: 1, duration: 0.26, ease: 'back.out(2.2)', clearProps: 'transform', overwrite: 'auto' });
    },
    // 7. Pergantian judul topbar desktop
    titleSwap(el, teks) {
      if (!el) return;
      if (el.textContent === teks) return;
      el.textContent = teks;
      if (!hasGsap()) return;
      gsap.fromTo(el, { opacity: 0, y: 5 }, { opacity: 1, y: 0, duration: 0.2, ease: 'power2.out', clearProps: 'transform,opacity', overwrite: 'auto' });
    },
    // 8. Entrance tactile untuk semua native <dialog>
    dialogOpen(dlg) {
      if (!dlg || !hasGsap()) return;
      gsap.killTweensOf(dlg);
      gsap.fromTo(dlg,
        { opacity: 0, y: 14, scale: 0.97 },
        { opacity: 1, y: 0, scale: 1, duration: 0.24, ease: 'power3.out', clearProps: 'transform,opacity', overwrite: 'auto' }
      );
    },
    // 9. Pop tactile untuk tombol absensi (H/S/I/A) dan toggle chip
    popBtn(el) {
      if (!el || !hasGsap()) return;
      gsap.fromTo(el, { scale: 0.86 }, { scale: 1, duration: 0.2, ease: 'back.out(2.1)', clearProps: 'transform', overwrite: 'auto' });
    },
    // 10. Micro-shake validasi error
    shake(el) {
      if (!el || !hasGsap()) return;
      gsap.killTweensOf(el);
      gsap.timeline({ defaults: { duration: 0.045, ease: 'power2.out' } })
        .to(el, { x: -4 }).to(el, { x: 4 }).to(el, { x: -2.5 }).to(el, { x: 2 }).to(el, { x: 0, clearProps: 'transform' });
    },
    // 11. Spin ikon tema + crossfade permukaan halus
    themeSpin(ic) {
      if (!isReduce()) {
        document.body.classList.add('tema-transisi');
        clearTimeout(M._temaT);
        M._temaT = setTimeout(() => document.body.classList.remove('tema-transisi'), 250);
      }
      if (!ic || isReduce()) return;
      if (hasGsap()) {
        gsap.fromTo(ic, { rotation: 0, scale: 0.84 }, { rotation: 360, scale: 1, duration: 0.38, ease: 'back.out(1.6)', clearProps: 'transform', overwrite: 'auto' });
      } else {
        ic.classList.remove('putar'); void ic.offsetWidth; ic.classList.add('putar');
      }
    }
  };
  // Otomatis pasang animasi GSAP pada setiap <dialog>.showModal() di seluruh aplikasi
  if (typeof HTMLDialogElement !== 'undefined' && HTMLDialogElement.prototype.showModal) {
    const origShowModal = HTMLDialogElement.prototype.showModal;
    HTMLDialogElement.prototype.showModal = function () {
      origShowModal.apply(this, arguments);
      M.dialogOpen(this);
    };
  }
  // Jeda animasi latar saat tab tidak aktif (hemat baterai & patuh budget GPU)
  document.addEventListener('visibilitychange', () => {
    const hidden = document.hidden;
    document.body.classList.toggle('paused', hidden);
    if ($('bgfx')) $('bgfx').classList.toggle('paused', hidden);
  });

  const ketikEl = async (el, teks, kec = 34, batal = () => false) => {
    if (!el) return;
    if (isReduce()) { el.textContent = teks; return; }
    el.textContent = '';
    for (let i = 1; i <= teks.length; i++) { if (batal()) return; el.textContent = teks.slice(0, i); await tunggu(kec + Math.random() * 26); }
  };
  const hitungEl = (el, ke, des = 0, dur = 680, batal = () => false, akhiran = '') => new Promise(res => {
    if (!el) return res();
    if (isReduce()) { el.textContent = ke.toFixed(des) + akhiran; return res(); }
    if (hasGsap()) {
      const st = { v: 0 };
      gsap.to(st, {
        v: ke, duration: dur / 1000, ease: 'power3.out',
        onUpdate() { if (batal()) { this.kill(); return res(); } el.textContent = st.v.toFixed(des) + akhiran; },
        onComplete: res
      });
      return;
    }
    const m = performance.now();
    const f = n => { if (batal()) return res(); const p = Math.min(1, (n - m) / dur); el.textContent = (ke * (1 - Math.pow(1 - p, 3))).toFixed(des) + akhiran; p < 1 ? requestAnimationFrame(f) : res(); };
    requestAnimationFrame(f);
  });
  // salam di Beranda diketik sekali per sesi (tidak diulang tiap pindah halaman)
  const salam = (el, teks) => {
    let sudah = false; try { sudah = sessionStorage.getItem('salam') === '1'; } catch (e) {}
    if (isReduce() || sudah) { el.textContent = teks; return; }
    try { sessionStorage.setItem('salam', '1'); } catch (e) {}
    el.setAttribute('aria-label', teks); el.classList.add('mengetik');
    ketikEl(el, teks, 34).then(() => el.classList.remove('mengetik'));
  };
  // angka di kartu ringkasan naik dari 0, hanya untuk angka baru (tidak diulang tiap muat ulang diam-diam)
  const sudahHitung = new Map();
  function pasangHitung() {
    if (isReduce()) return;
    document.querySelectorAll('.stat .n:not([data-h])').forEach(el => {
      el.dataset.h = '1';
      const t = el.textContent.trim(), m = t.match(/^(\d+(?:[.,]\d+)?)(%?)$/); if (!m) return;
      const kunci = (el.nextElementSibling ? el.nextElementSibling.textContent : '') + '|' + t, nu = Date.now();
      if ((sudahHitung.get(kunci) || 0) > nu - 120000) return;
      sudahHitung.set(kunci, nu);
      const des = /[.,]/.test(m[1]) ? 1 : 0;
      hitungEl(el, Number(m[1].replace(',', '.')), des, 650, () => !el.isConnected, m[2]).then(() => { if (el.isConnected) el.textContent = t; });
    });
    M.meters(document);
  }
  {
    let jadwal = false;
    new MutationObserver(muts => {
      for (const mu of muts) {
        const tgt = mu.target.nodeType === 1 ? mu.target : mu.target.parentElement;
        if (tgt && tgt.matches && tgt.matches('.cerr, .msg') && tgt.textContent.trim()) {
          if (tgt.dataset.lastErr !== tgt.textContent) { tgt.dataset.lastErr = tgt.textContent; M.shake(tgt); }
        } else if (tgt && tgt.matches && tgt.matches('.cerr, .msg') && !tgt.textContent.trim()) {
          delete tgt.dataset.lastErr;
        }
      }
      if (jadwal) return;
      jadwal = true;
      requestAnimationFrame(() => { jadwal = false; pasangHitung(); });
    }).observe(document.body, { childList: true, subtree: true, characterData: true });
  }
  const anim = el => M.view(el); // transisi halus saat berpindah halaman
  // tema: mengikuti perangkat, bisa dipaksa terang atau gelap lewat tombol di header
  const bacaTema = () => { try { return localStorage.getItem('tema'); } catch (e) { return null; } };
  const pasangTema = t => {
    if (t) document.documentElement.dataset.tema = t; else delete document.documentElement.dataset.tema;
    const gelap = t ? t === 'dark' : matchMedia('(prefers-color-scheme: dark)').matches;
    document.querySelectorAll('meta[name="theme-color"]').forEach(m => {
      if (t) m.content = gelap ? '#0D231A' : '#F1F4EC';
      else if (m.media && m.media.includes('dark')) m.content = '#0D231A';
      else if (m.media && m.media.includes('light')) m.content = '#F1F4EC';
      else m.content = gelap ? '#0D231A' : '#F1F4EC';
    });
  };
  pasangTema(bacaTema());
  /* kerangka loading: bentuknya meniru halaman asli supaya terasa cepat dan tidak melompat saat data tiba */
  const sk = (w, h, ex) => `<div class="sk" style="width:${w};height:${h || 14}px;${ex || ''}"></div>`;
  const skBerisi = html => `<div role="status" aria-busy="true"><span class="sr">Memuat…</span>${html}</div>`;
  const skStats = n => `<div class="stats">${Array.from({ length: n }, () => `<div class="panel" style="margin:0">${sk('45%', 32)}${sk('80%', 12, 'margin-top:12px')}</div>`).join('')}</div>`;
  const skPanel = n => `<div class="panel">${sk('38%', 18, 'margin-bottom:6px')}${Array.from({ length: n }, () => `<div class="item"><div class="grow">${sk('30%', 11)}${sk('62%', 15, 'margin-top:8px')}</div>${sk('4.5rem', 32, 'border-radius:8px')}</div>`).join('')}</div>`;
  const skKartu = n => Array.from({ length: n }, () => `<div class="panel card">${sk('28%', 11)}${sk('55%', 20, 'margin-top:10px')}${sk('40%', 12, 'margin-top:12px')}${sk('100%', 44, 'margin-top:16px;border-radius:8px')}</div>`).join('');
  const skBaris = (n, kolom) => Array.from({ length: n }, () => `<tr>${Array.from({ length: kolom }, (_, i) => `<td>${sk(i ? '60%' : '85%', 14)}</td>`).join('')}</tr>`).join('');
  const galat = (pesan, retry) => `<div class="panel"><strong>Belum bisa memuat data.</strong><p class="muted">${esc(pesan)}</p><button data-retry="${retry}">Coba lagi</button></div>`;
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const esc0 = j => ({ sumatif: 'Sumatif', penugasan: 'Penugasan', sts: 'STS', sas: 'SAS' }[j] || j);
  const padTo = (a, n) => Array.from({ length: n }, (_, i) => a[i] ?? null);
  const fmt = iso => iso ? new Date(iso).toLocaleString('id-ID', { timeZone: 'Asia/Jakarta', dateStyle: 'medium', timeStyle: 'short' }) + ' WIB' : '';
  const safeUrl = u => /^https?:\/\/\S+$/i.test(u) ? u : '';
  let token = null, me = null, kelasModulList = [], semDaftar = null, aturanNilai = {}, wrappedInfo = null, allSiswa = [], opsi = { mapel: [], kelas: [] }, rekapId = null, curTugas = null, curRows = [], nData = null, suratBelum = 0;
  let kelasData = null, kelasEl = 'sKelasBody';
  const JAB_NAMA = { wakil: 'Wakil ketua', sekretaris: 'Sekretaris', bendahara: 'Bendahara', kebersihan: 'Divisi kebersihan', keamanan: 'Divisi keamanan', piket: 'Piket' };
  // Ketua atau wakil ketua: boleh bantu kumpulkan tugas teman dan lihat rekap kelas (lihat bolehBantuTugas_ di Code.gs).
  const bisaBantuTugas = m => m.role === 'ketua' || (m.jabatan || []).indexOf('wakil') >= 0;
  function bacaTok() {
    try { return sessionStorage.getItem('tok') || localStorage.getItem('tok_keep') || null; } catch (e) { return null; }
  }
  function pakaiTokKeep() {
    try { return Boolean(localStorage.getItem('tok_keep')); } catch (e) { return false; }
  }
  function simpanTok(t, keep) {
    token = t;
    try {
      if (keep) { localStorage.setItem('tok_keep', t); sessionStorage.setItem('tok', t); }
      else { sessionStorage.setItem('tok', t); localStorage.removeItem('tok_keep'); }
    } catch (e) {}
  }
  function hapusTok() {
    try { sessionStorage.removeItem('tok'); localStorage.removeItem('tok_keep'); } catch (e) {}
  }
  token = bacaTok();

  function show(id) {
    document.body.classList.toggle('masuk', id === 'vLogin');
    document.body.classList.toggle('has-nav', id === 'vAdmin' || id === 'vSiswa');
    $('vLoad').hidden = true;
    ['vLogin', 'vClaim', 'vSetupCred', 'vAlumni', 'vSiswa', 'vAdmin'].forEach(v => { if ($(v)) $(v).hidden = v !== id; });
    $('bgfx').hidden = id !== 'vLogin';
    anim($(id));
  }
  const RESERVED_USERNAMES = new Set(['admin', 'guru', 'wali', 'zidan', 'zidane', 'root', 'system', 'siswa', 'ketua', 'support', 'help', 'staff']);
  function normUsername(u) { return String(u || '').trim().toLowerCase(); }
  function validUsername(u) { return /^[a-z0-9][a-z0-9._]{2,23}$/.test(u) && u.indexOf('..') < 0 && !RESERVED_USERNAMES.has(u); }
  function pasangNormUser(inp, hintEl) {
    if (!inp || inp.dataset.normBound) return;
    inp.dataset.normBound = '1';
    const defHint = hintEl ? hintEl.textContent : '';
    const cekHint = () => {
      if (!hintEl) return;
      const v = normUsername(inp.value);
      hintEl.classList.remove('ok', 'late');
      if (!v) { hintEl.textContent = defHint; return; }
      if (/[^a-z0-9._]/.test(v)) { hintEl.textContent = 'Hanya boleh huruf kecil, angka, titik (.), atau garis bawah (_).'; hintEl.classList.add('late'); return; }
      if (v.indexOf('..') >= 0 || /^[._]/.test(v)) { hintEl.textContent = 'Awali dengan huruf/angka dan jangan pakai dua titik berurutan.'; hintEl.classList.add('late'); return; }
      if (v.length < 3) { hintEl.textContent = 'Minimal 3 karakter.'; return; }
      if (RESERVED_USERNAMES.has(v)) { hintEl.textContent = 'Username ini dipakai sistem, pilih nama lain.'; hintEl.classList.add('late'); return; }
      hintEl.textContent = 'Format username siap dipakai.'; hintEl.classList.add('ok');
    };
    inp.addEventListener('input', () => {
      const start = inp.selectionStart;
      const cleaned = inp.value.toLowerCase().replace(/\s+/g, '');
      if (cleaned !== inp.value) {
        const diff = inp.value.length - cleaned.length;
        inp.value = cleaned;
        if (typeof start === 'number') { try { inp.setSelectionRange(Math.max(0, start - diff), Math.max(0, start - diff)); } catch (e) {} }
      }
      cekHint();
    });
    inp._cekHint = cekHint;
  }
  function saranUsername(nama, nis) {
    const parts = String(nama || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9\s]/g, ' ').trim().split(/\s+/).filter(Boolean);
    const tail = String(nis || '').replace(/\D/g, '').slice(-4);
    let base = parts.length >= 2 ? parts[0] + '.' + parts[1] : (parts[0] || 'siswa') + (tail || '01');
    base = base.replace(/[^a-z0-9._]/g, '').replace(/^\.+|\.+$/g, '').slice(0, 24);
    if (base.length < 3) base = (base + (tail || '123')).slice(0, 24);
    if (RESERVED_USERNAMES.has(base)) base = (base + (tail || '01')).slice(0, 24);
    return base;
  }
  document.addEventListener('click', e => {
    const btn = e.target.closest('.pwd-toggle');
    if (!btn) return;
    const inp = $(btn.dataset.pwdFor);
    if (!inp) return;
    const showTxt = inp.type === 'password';
    inp.type = showTxt ? 'text' : 'password';
    btn.textContent = showTxt ? 'Sembunyi' : 'Lihat';
    btn.setAttribute('aria-pressed', String(showTxt));
    btn.setAttribute('aria-label', showTxt ? 'Sembunyikan password' : 'Tampilkan password');
  });
  function toast(text, err) {
    const el = document.createElement('div'); el.className = 'toast' + (err ? ' err' : ''); el.textContent = text;
    $('toasts').appendChild(el);
    if (hasGsap()) {
      gsap.fromTo(el,
        { opacity: 0, y: 16, scale: 0.94 },
        { opacity: 1, y: 0, scale: 1, duration: 0.24, ease: err ? 'power3.out' : 'back.out(1.3)', clearProps: 'transform,opacity', onComplete: () => { if (err) M.shake(el); } }
      );
    }
    setTimeout(() => {
      if (hasGsap()) {
        gsap.to(el, { opacity: 0, y: 10, scale: 0.96, duration: 0.16, ease: 'power2.in', onComplete: () => el.remove() });
      } else {
        el.classList.add('keluar'); setTimeout(() => el.remove(), 180);
      }
    }, err ? 5800 : 3300);
  }
  function rayakan(asal) { // burst confetti neo-brutalist ringan saat momen selesai (patuh prefers-reduced-motion)
    if (isReduce()) return;
    const rc = asal && asal.getBoundingClientRect ? asal.getBoundingClientRect() : null;
    const cx = rc ? rc.left + rc.width / 2 : innerWidth / 2, cy = rc ? rc.top + rc.height / 2 : innerHeight * 0.42;
    const warna = ['#D4F02A', '#5FE0A0', '#FFB454', '#FFFFFF', '#12372A'];
    for (let i = 0; i < 18; i++) {
      const p = document.createElement('span'); p.className = 'confetti-dot';
      p.style.left = cx + 'px'; p.style.top = cy + 'px';
      p.style.background = warna[i % warna.length];
      p.style.width = (7 + (i % 4) * 2) + 'px'; p.style.height = (6 + ((i + 1) % 3) * 2) + 'px';
      if (i % 3 === 0) p.style.borderRadius = '99px';
      document.body.appendChild(p);
      const ang = (Math.PI * 2 * i) / 18 + (Math.random() - 0.5) * 0.35, dist = 54 + Math.random() * 80;
      const dx = Math.cos(ang) * dist, dy = Math.sin(ang) * dist - 36, rot = (Math.random() - 0.5) * 520;
      if (hasGsap()) {
        const dur = 0.72 + Math.random() * 0.22;
        gsap.set(p, { xPercent: -50, yPercent: -50, scale: 0.4, opacity: 1 });
        gsap.timeline({ onComplete: () => p.remove() })
          .to(p, { x: dx, y: dy, scale: 1, rotation: rot * 0.6, duration: dur * 0.55, ease: 'power3.out' })
          .to(p, { x: dx * 1.15, y: dy + 72, scale: 0.55, rotation: rot, opacity: 0, duration: dur * 0.45, ease: 'power2.in' });
      } else {
        p.animate([
          { transform: 'translate(-50%,-50%) scale(.4) rotate(0deg)', opacity: 1 },
          { transform: `translate(calc(-50% + ${dx}px), calc(-50% + ${dy}px)) scale(1) rotate(${rot * 0.6}deg)`, opacity: 1, offset: 0.58 },
          { transform: `translate(calc(-50% + ${dx * 1.15}px), calc(-50% + ${dy + 72}px)) scale(.6) rotate(${rot}deg)`, opacity: 0 }
        ], { duration: 760 + Math.random() * 240, easing: 'cubic-bezier(.2,.8,.3,1)', fill: 'forwards' }).onfinish = () => p.remove();
      }
    }
  }
  // pesan error siswa/admin tampil sebagai toast supaya selalu terlihat, tidak terselip di bawah halaman
  function msg(id, text) { if ((id === 'adminMsg' || id === 'sMsg') && text) return toast(text, true); $(id).textContent = text || ''; }
  setTimeout(() => { if (!$('vLoad').hidden) { $('vLoad').setAttribute('aria-busy', 'false'); $('vLoad').textContent = 'Gagal memuat. Cek koneksi internet lalu muat ulang halaman.'; } }, 10000);

  let jedaDasar = 1200; // jeda sebelum kirim ulang (ms), digandakan tiap percobaan
  const ULANG = new Set(['me', 'tugasSaya', 'fileSaya', 'pengumumanSaya', 'gambarPengumuman', 'rekapKelas', 'kumpul', 'listTugas', 'listPengumuman', 'rekapNilai', 'laporanMingguan', 'laporanCetak', 'laporanAbsensi', 'profilSiswa', 'suratFoto', 'kelasSaya', 'absenKelasHari', 'piketHari', 'kasKelola', 'kasIuranDetail', 'kasSiswaDetail', 'kasLaporan', 'kasNota', 'laporanKelas', 'briefingHari', 'piketFoto', 'absensiSaya', 'listAbsensi', 'absensiSesi', 'rekapTugas', 'listSiswa']);
  const tunggu = ms => new Promise(r => setTimeout(r, ms));
  const newRid = () => (window.crypto && crypto.randomUUID) ? crypto.randomUUID() : Date.now().toString(36) + Math.random().toString(36).slice(2);
  let sesiJanji = null, sesiSelesai = null;
  function mintaSesiBaru(isPwd) {
    if (sesiJanji) return sesiJanji;
    sesiJanji = new Promise(res => {
      sesiSelesai = ok => {
        sesiJanji = null; sesiSelesai = null;
        if ($('dlgSesi').open) $('dlgSesi').close();
        res(ok);
      };
      const pakaiPwd = Boolean(isPwd);
      if ($('sesiDesc')) {
        $('sesiDesc').textContent = pakaiPwd
          ? 'Sesi login username sudah berakhir. Masukkan password lagi di bawah supaya data yang sedang kamu isi tidak hilang.'
          : 'Sesi Google berlaku 1 jam. Masuk ulang di bawah supaya data atau nilai yang sedang kamu ketik tidak hilang.';
      }
      if ($('sesiGbtn')) {
        $('sesiGbtn').hidden = pakaiPwd;
        $('sesiGbtn').innerHTML = '';
        if (!pakaiPwd && window.google && google.accounts && google.accounts.id) {
          try { google.accounts.id.renderButton($('sesiGbtn'), { theme: 'outline', size: 'large', text: 'signin_with', locale: 'id' }); } catch (e) {}
        }
      }
      if ($('sesiUserForm')) {
        $('sesiUserForm').hidden = !pakaiPwd;
        if (pakaiPwd) {
          if ($('suUser')) $('suUser').value = (me && me.username) ? me.username : '';
          if ($('suPass')) $('suPass').value = '';
          if ($('suErr')) $('suErr').textContent = '';
        }
      }
      if (!$('dlgSesi').open) $('dlgSesi').showModal();
      if (pakaiPwd) setTimeout(() => { const f = ($('suUser') && !$('suUser').value) ? $('suUser') : $('suPass'); if (f) f.focus(); }, 40);
    });
    return sesiJanji;
  }
  if ($('sesiUserForm')) {
    pasangNormUser($('suUser'));
    $('sesiUserForm').onsubmit = async e => {
      e.preventDefault();
      if ($('suErr')) $('suErr').textContent = '';
      const u = normUsername($('suUser').value), p = $('suPass').value;
      if (!u) { if ($('suErr')) $('suErr').textContent = 'Isi username dulu.'; $('suUser').focus(); return; }
      if (!p) { if ($('suErr')) $('suErr').textContent = 'Isi password dulu.'; $('suPass').focus(); return; }
      const b = $('suSubmit'), old = b.textContent;
      b.disabled = true; b.textContent = 'Memeriksa…';
      try {
        const r = await api('loginPassword', { username: u, password: p });
        simpanTok(r.token, pakaiTokKeep());
        $('suPass').value = '';
        toast('Sesi diperbarui, melanjutkan…');
        if (sesiSelesai) sesiSelesai(true);
      } catch (err) {
        if ($('suErr')) $('suErr').textContent = (err && err.message) || 'Gagal memperbarui sesi.';
      }
      b.disabled = false; b.textContent = old;
    };
  }
  $('sesiOut').onclick = () => { if (sesiSelesai) sesiSelesai(false); };
  $('dlgSesi').oncancel = e => { e.preventDefault(); if (sesiSelesai) sesiSelesai(false); };

  const AKSI_LAMA = new Set(['tanyaAi', 'saranKomentar', 'bacaJadwalFoto', 'suratPdfTanggal', 'suratRapikanDrive', 'kumpul', 'kumpulRemedial', 'remedialCekAi', 'uploadSuratKelas', 'simpanPiketLapor', 'kasSimpan', 'kasGantiNota', 'cadangSekarang', 'naikKelas', 'tutupSemester', 'simpanSiswaBanyak', 'simpanAbsenKelasBanyak', 'nilaiAiSekarang']);
  // Server dibatasi 30 permintaan serentak, jadi saat banyak siswa mengakses bersamaan sebagian permintaan bisa gagal sementara.
  // Permintaan yang aman diulang dikirim ulang otomatis (dengan jeda acak supaya tidak serentak lagi) sebelum menyerah.
  async function apiInti(action, data, opt) {
    const maks = ULANG.has(action) ? 3 : 0;
    const batasMs = (opt && opt.timeout) || (action === 'me' ? 25000 : AKSI_LAMA.has(action) ? 90000 : 45000);
    let sudahReauth = false;
    for (let i = 0; ; i++) {
      const tokKirim = token;
      const body = JSON.stringify({ action, token: tokKirim, ...(data || {}) });
      let j = null, kenaTimeout = false;
      const ac = typeof AbortController !== 'undefined' ? new AbortController() : null;
      const tm = ac ? setTimeout(() => { kenaTimeout = true; ac.abort(); }, batasMs) : null;
      try {
        const res = await fetch(API_URL, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body, signal: ac ? ac.signal : undefined }); // text/plain: hindari preflight CORS
        j = await res.json();
      } catch (e) { j = null; }
      finally { if (tm) clearTimeout(tm); }
      if (tokKirim && token && tokKirim !== token) throw new Error('');
      const sementara = !j || (!j.ok && (j.error === 'server_error' || j.error === 'server_sibuk'));
      if (sementara && i < maks) { if (opt && opt.onRetry) opt.onRetry(i + 1, maks); await tunggu(jedaDasar * 2 ** i + Math.random() * jedaDasar); continue; }
      if (!j) throw new Error(kenaTimeout ? 'Server terlalu lama merespons. Coba kirim ulang sebentar lagi.' : 'Tidak bisa terhubung ke server. Cek internet lalu coba lagi.');
      if (!j.ok) {
        if (j.error === 'token_invalid') {
          console.warn('Login ditolak server:', j.alasan || '(tanpa alasan)');
          if (tokKirim && token && tokKirim !== token) throw new Error('');
          if (me && action !== 'loginPassword' && j.alasan !== 'client_id_beda' && !sudahReauth) {
            const isPwd = String(tokKirim || '').indexOf('zl1.') === 0;
            const ok = await mintaSesiBaru(isPwd);
            if (ok) { sudahReauth = true; i--; continue; }
          }
          logout(j.alasan === 'client_id_beda' ? 'Pengaturan belum cocok: CLIENT_ID di Code.gs berbeda dengan di config.js. Hubungi guru.' : 'Sesi habis atau token ditolak server. Masuk lagi dengan Google atau username.');
          throw new Error('');
        }
        throw new Error(ERR[j.error] || ERR.server_error);
      }
      return j;
    }
  }
  let sibuk = 0; // jumlah permintaan yang sedang berjalan
  async function api(action, data, opt) {
    if (++sibuk === 1) $('topbar').classList.add('on');
    try { return await apiInti(action, data, opt); }
    finally { if (--sibuk === 0) $('topbar').classList.remove('on'); }
  }

  let bootSeq = 0;
  function setLoginSibuk(teks) {
    const g = $('gbtn'), l = $('loginLoad'), t = $('loginLoadTxt');
    if (g) g.classList.toggle('sibuk', Boolean(teks));
    if (l) l.hidden = !teks;
    if (t && teks) t.textContent = teks;
  }

  function logout(m) {
    bootSeq++;
    setLoginSibuk(false);
    const prevEm = me && me.email ? me.email : (token ? emailToken(token) : '');
    if (prevEm) { try { sessionStorage.removeItem(kunciCache(prevEm)); sessionStorage.removeItem(kunciCacheKelas(prevEm)); localStorage.removeItem(kunciCache(prevEm)); localStorage.removeItem(kunciCacheKelas(prevEm)); } catch (e) {} }
    token = null; me = null;
    // bersihkan state & DOM siswa/guru supaya PC lab sekolah tidak membocorkan data pengguna sebelumnya
    tugasSiswa = []; kRows = []; allSiswa = []; curRows = []; curTugas = null; rekapId = null;
    kelasData = null; nData = null; suratBelum = 0; semSiswa = null; riwayatDimuat = false; aturanNilai = {}; wrappedInfo = null;
    if (typeof lpData !== 'undefined') lpData = null;
    if (typeof pushSudahSinkron !== 'undefined') pushSudahSinkron = false;
    if (typeof imgCache !== 'undefined' && imgCache) { Object.keys(imgCache).forEach(k => { delete imgCache[k]; }); }
    if (typeof lbBuktiCache !== 'undefined' && lbBuktiCache) { Object.keys(lbBuktiCache).forEach(k => { delete lbBuktiCache[k]; }); }
    ['sRiwWrap', 'sDash', 'sList', 'sNilaiBody', 'kBody', 'sKelasBody', 'aKelasBody', 'alRiw'].forEach(id => { const el = $(id); if (el) el.innerHTML = ''; });
    if (typeof aiChatReset === 'function') aiChatReset(true);
    if (typeof tourTutup === 'function') tourTutup(false);
    hapusTok();
    try { if (window.google && google.accounts) google.accounts.id.disableAutoSelect(); } catch (e) {}
    $('who').hidden = true; $('btnBell').hidden = true; $('navbar').hidden = true; if ($('wsSide')) $('wsSide').hidden = true; if ($('wsHead')) $('wsHead').hidden = true; msg('loginMsg', m); show('vLogin');
  }

  // Decode payload JWT base64url secara aman (dengan padding '=' & UTF-8) agar Safari/WebView dan nama non-ASCII tidak gagal.
  function bacaJwt(t) {
    try {
      const p = String(t || '').split('.')[1];
      if (!p) return null;
      const b64 = p.replace(/-/g, '+').replace(/_/g, '/');
      const pad = b64 + '='.repeat((4 - b64.length % 4) % 4);
      const bin = atob(pad);
      const bytes = Uint8Array.from(bin, ch => ch.charCodeAt(0));
      const txt = typeof TextDecoder !== 'undefined' ? new TextDecoder().decode(bytes) : decodeURIComponent(escape(bin));
      return JSON.parse(txt);
    } catch (e) { return null; }
  }
  // token login hanya berlaku sekitar satu jam; token lama yang tersisa di tab ini dibuang diam-diam, tanpa pesan "sesi habis"
  const tokenBasi = t => {
    const p = bacaJwt(t);
    return !p || !isFinite(Number(p.exp)) || Number(p.exp) * 1000 < Date.now() + 60000;
  };
  // Cache profil/tugas/kelas disimpan hanya di sessionStorage (otomatis terhapus saat tab ditutup agar aman di PC lab bersama).
  const kunciCache = em => 'cache_' + String(em).toLowerCase();
  const kunciCacheKelas = em => 'cache_kelas_' + String(em).toLowerCase();
  const bersihkanCacheLama = () => {
    try {
      for (let i = localStorage.length - 1; i >= 0; i--) {
        const k = localStorage.key(i);
        if (k && (k.indexOf('cache_') === 0 || k.indexOf('cache_kelas_') === 0)) localStorage.removeItem(k);
      }
    } catch (e) {}
  };
  bersihkanCacheLama();
  const bacaCache = em => { try { const c = JSON.parse(sessionStorage.getItem(kunciCache(em)) || 'null'); return c && Date.now() - c.t < 2 * 36e5 ? c : null; } catch (e) { return null; } };
  const simpanCache = (em, o) => { try { sessionStorage.setItem(kunciCache(em), JSON.stringify({ t: Date.now(), me: o.me, tugas: o.tugas })); } catch (e) {} };
  const bacaCacheKelas = em => { try { const c = JSON.parse(sessionStorage.getItem(kunciCacheKelas(em)) || 'null'); return c && Date.now() - c.t < 2 * 36e5 ? c.d : null; } catch (e) { return null; } };
  const simpanCacheKelas = (em, d) => { try { sessionStorage.setItem(kunciCacheKelas(em), JSON.stringify({ t: Date.now(), d })); } catch (e) {} };
  const emailToken = t => (bacaJwt(t) || {}).email || '';
  function isiSemSelect(el, pil) {
    if (!el || !semDaftar || !semDaftar.aktif) return;
    const cur = pil !== undefined ? pil : el.value;
    const list = [semDaftar.aktif, ...(semDaftar.ditutup || []).filter(s => s !== semDaftar.aktif)];
    el.innerHTML = list.map((s, i) => `<option value="${esc(s)}">${esc(s)}${i === 0 ? ' (aktif)' : ''}</option>`).join('') + '<option value="semua">Semua semester</option>';
    el.value = [...el.options].some(o => o.value === cur) ? cur : semDaftar.aktif;
    el.hidden = false;
  }
  async function boot(opt) {
    const baruLogin = Boolean(opt && opt.baruLogin);
    // Hanya cek basi pada token lama dari penyimpanan; token segar yang baru diterima selalu diverifikasi server (menghindari false-expired akibat jam perangkat melenceng).
    if (!baruLogin && token && tokenBasi(token)) { token = null; hapusTok(); }
    if (!token) {
      setLoginSibuk(false);
      if (baruLogin) { show('vLogin'); msg('loginMsg', 'Token tidak diterima. Coba masuk lagi.'); return; }
      return logout();
    }
    const seq = ++bootSeq;
    const em = emailToken(token), c = em && bacaCache(em);
    if (c && c.me && (c.me.role === 'siswa' || c.me.role === 'ketua') && c.me.punyaKredensial !== false) { // tampil dulu dari data terakhir, lalu pastikan ke server
      setLoginSibuk(false);
      tugasSiswa = c.tugas || []; render(c.me);
      try {
        const rMe = await api('me');
        if (seq !== bootSeq) return;
        kelasModulList = rMe.kelasModul || []; if (rMe.semester) semDaftar = rMe.semester;
        wrappedInfo = rMe.wrapped || null;
        if (JSON.stringify(rMe.me) !== JSON.stringify(c.me)) render(rMe.me);
        wrappedSyncSiswa();
      } catch (e) { if (seq === bootSeq && e && e.message) toast(e.message, true); }
      return;
    }
    setLoginSibuk(String(token || '').indexOf('zl1.') === 0 ? 'Memverifikasi akun…' : 'Memverifikasi akun Google…');
    try {
      const rMe = await api('me', null, {
        onRetry: (n, maks) => { if (seq === bootSeq) setLoginSibuk(`Server sedang ramai, mencoba ulang (${n}/${maks})…`); }
      });
      if (seq !== bootSeq) return;
      setLoginSibuk(false);
      kelasModulList = rMe.kelasModul || []; if (rMe.semester) semDaftar = rMe.semester;
      wrappedInfo = rMe.wrapped || null;
      render(rMe.me);
      wrappedSyncSiswa();
    } catch (e) {
      if (seq !== bootSeq) return;
      setLoginSibuk(false);
      if (e && e.message) { show('vLogin'); msg('loginMsg', e.message); }
      else if ($('vLogin').hidden && !me) { show('vLogin'); msg('loginMsg', 'Gagal masuk. Coba pilih akun Google lagi.'); }
    }
  }

  function render(m) {
    me = m; $('who').hidden = false; $('btnBell').hidden = true; $('btnBell').classList.remove('ada'); $('bellN').hidden = true;
    const gated = m.role === 'belum_terdaftar' || ((m.role === 'siswa' || m.role === 'ketua') && m.punyaKredensial === false);
    $('avatar').hidden = gated;
    $('whoName').textContent = m.role === 'belum_terdaftar' ? m.email : m.nama;
    $('avatar').textContent = String(m.nama || m.email || '?').trim().charAt(0).toUpperCase();
    if (m.role === 'nonaktif') return logout('Akun ini sudah tidak aktif karena kamu sudah naik ke kelas yang tidak diajar guru ini. Hubungi guru kalau ini keliru.');
    if (m.role === 'alumni') {
      if (typeof aiChatReset === 'function') aiChatReset(true);
      $('navbar').hidden = true; if ($('wsSide')) $('wsSide').hidden = true; if ($('wsHead')) $('wsHead').hidden = true;
      $('alHello').textContent = 'Halo, ' + m.nama.split(' ')[0] + '!';
      $('alInfo').textContent = m.kelas + (m.nis ? ' · NIS ' + m.nis : '');
      show('vAlumni');
      $('alRiw').innerHTML = '<div class="panel"><p class="muted" style="margin:0">Memuat riwayat nilai…</p></div>';
      api('riwayatSaya').then(r => {
        const per = {}; (r.riwayat || []).forEach(x => { (per[x.semester + ' · ' + x.kelas] = per[x.semester + ' · ' + x.kelas] || []).push(x); });
        const keys = Object.keys(per).sort().reverse();
        $('alRiw').innerHTML = keys.length ? keys.map(k => `<div class="panel"><h2 style="margin-top:0">${esc(k)}</h2>`
          + per[k].sort((a, b) => a.mapel.localeCompare(b.mapel)).map(x => `<div class="kv"><span class="k">${esc(x.mapel)}</span><span><strong>${tbAngka(x.akhir)}</strong> <span class="muted">tugas ${tbAngka(x.tugas)} · sumatif ${tbAngka(x.sumatif)} · STS ${tbAngka(x.sts)} · SAS ${tbAngka(x.sas)}</span></span></div>`).join('') + '</div>').join('')
          : '<div class="panel"><p class="muted" style="margin:0">Belum ada arsip riwayat nilai yang tercatat.</p></div>';
      }).catch(e => { $('alRiw').innerHTML = `<div class="panel"><p class="late" style="margin:0">${esc(e.message || 'Gagal memuat riwayat nilai.')}</p></div>`; });
      return;
    }
    if (m.role === 'belum_terdaftar') {
      if (typeof aiChatReset === 'function') aiChatReset(true);
      $('navbar').hidden = true; if ($('wsSide')) $('wsSide').hidden = true; if ($('wsHead')) $('wsHead').hidden = true;
      $('cEmail').textContent = m.email;
      if ($('fUser')) { $('fUser').value = ''; delete $('fUser').dataset.manual; }
      if ($('fPass')) $('fPass').value = '';
      if ($('fPass2')) $('fPass2').value = '';
      msg('claimMsg');
      return show('vClaim');
    }
    if ((m.role === 'siswa' || m.role === 'ketua') && m.punyaKredensial === false) {
      if (typeof aiChatReset === 'function') aiChatReset(true);
      $('navbar').hidden = true; if ($('wsSide')) $('wsSide').hidden = true; if ($('wsHead')) $('wsHead').hidden = true;
      if ($('scNama')) $('scNama').textContent = m.nama + (m.kelas ? ' (' + m.kelas + ')' : '');
      if ($('scEmail')) $('scEmail').textContent = m.email || '';
      if ($('scUser')) { $('scUser').value = m.username || saranUsername(m.nama, m.nis); if ($('scUser')._cekHint) $('scUser')._cekHint(); }
      if ($('scPass')) $('scPass').value = '';
      if ($('scPass2')) $('scPass2').value = '';
      msg('scMsg');
      return show('vSetupCred');
    }
    if (m.role === 'admin') { if (typeof aiChatReset === 'function') aiChatReset(true); $('btnBell').hidden = false; $('btnBell').title = 'Kelola pengumuman'; $('lpBack').hidden = false; const wsAwal = bacaAdminWs(); setAdminMode(wsAwal, false); show('vAdmin'); pushSinkron(); const defV = wsAwal === 'wali' ? (kelasModulList.length ? 'pKelas' : 'pLapor') : 'pHome'; catatNav({ r: 'a', v: defV }, true); const p = goAdmin(defV); if (typeof tourCekMulai === 'function') tourCekMulai(m); return p; }
    if (m.role === 'wali') { if (typeof aiChatReset === 'function') aiChatReset(true); if ($('wsSide')) $('wsSide').hidden = true; if ($('wsHead')) $('wsHead').hidden = true; buildNav('wali'); show('vAdmin'); $('lpBack').hidden = true; pushSinkron(); catatNav({ r: 'a', v: 'pLapor' }, true); const p = goAdmin('pLapor'); if (typeof tourCekMulai === 'function') tourCekMulai(m); return p; } // wali kelas: hanya laporan kelasnya
    if ($('wsSide')) $('wsSide').hidden = true; if ($('wsHead')) $('wsHead').hidden = true;
    salam($('sHello'), greet() + ', ' + m.nama.split(' ')[0]);
    const sJabs = (m.jabatan || []).filter(j => !(m.role === 'ketua' && String(j).toLowerCase() === 'ketua'));
    $('sInfo').textContent = 'Kelas ' + m.kelas + (m.role === 'ketua' ? ' · Ketua kelas' : '') + sJabs.map(j => ' · ' + (JAB_NAMA[String(j).toLowerCase()] || (String(j).charAt(0).toUpperCase() + String(j).slice(1)))).join('');
    $('sTugasMode').hidden = !bisaBantuTugas(m);
    buildNav(bisaBantuTugas(m) ? 'ketua' : 'siswa'); show('vSiswa'); catatNav({ r: 's', v: 'sHome' }, true); goSiswa('sHome'); loadTugasSiswa(); loadPengumumanSiswa();
    pushSinkron(); pushBannerTampil();
    if (typeof aiChatTampil === 'function') aiChatTampil(m);
    if (typeof tourCekMulai === 'function') tourCekMulai(m);
  }

  // Switcher tab login Google vs Username siswa
  function setLoginTab(mode, fokus = true) {
    const isUser = mode === 'user';
    if ($('tabLoginGoogle')) {
      $('tabLoginGoogle').classList.toggle('on', !isUser);
      $('tabLoginGoogle').classList.toggle('ghost', isUser);
      $('tabLoginGoogle').setAttribute('aria-selected', String(!isUser));
      $('tabLoginGoogle').tabIndex = isUser ? -1 : 0;
    }
    if ($('tabLoginUser')) {
      $('tabLoginUser').classList.toggle('on', isUser);
      $('tabLoginUser').classList.toggle('ghost', !isUser);
      $('tabLoginUser').setAttribute('aria-selected', String(isUser));
      $('tabLoginUser').tabIndex = isUser ? 0 : -1;
    }
    if ($('paneLoginGoogle')) $('paneLoginGoogle').hidden = isUser;
    if ($('paneLoginUser')) $('paneLoginUser').hidden = !isUser;
    msg('loginMsg');
    if (fokus && isUser && $('luUser')) $('luUser').focus();
  }
  if ($('tabLoginGoogle')) $('tabLoginGoogle').onclick = () => setLoginTab('google', true);
  if ($('tabLoginUser')) $('tabLoginUser').onclick = () => setLoginTab('user', true);
  const loginTablist = document.querySelector('.login-tabs[role="tablist"]');
  if (loginTablist) {
    loginTablist.addEventListener('keydown', e => {
      if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(e.key)) return;
      e.preventDefault();
      const goUser = e.key === 'End' || (e.key === 'ArrowRight' && document.activeElement === $('tabLoginGoogle')) || (e.key === 'ArrowLeft' && document.activeElement === $('tabLoginGoogle'));
      const target = goUser ? $('tabLoginUser') : $('tabLoginGoogle');
      setLoginTab(goUser ? 'user' : 'google', false);
      if (target) target.focus();
    });
  }
  pasangNormUser($('luUser'));
  pasangNormUser($('fUser'), $('fUserHint'));
  pasangNormUser($('scUser'), $('scUserHint'));
  if ($('fLoginUser')) {
    $('fLoginUser').onsubmit = async e => {
      e.preventDefault();
      msg('loginMsg');
      const username = normUsername($('luUser').value), password = $('luPass').value;
      if (!username) { msg('loginMsg', 'Isi username dulu.'); $('luUser').focus(); return; }
      if (!password) { msg('loginMsg', 'Isi password dulu.'); $('luPass').focus(); return; }
      const b = $('btnLoginUser'), old = b.textContent;
      b.disabled = true; b.textContent = 'Memeriksa…';
      try {
        const r = await api('loginPassword', { username, password });
        const keep = Boolean($('luKeep') && $('luKeep').checked);
        simpanTok(r.token, keep);
        $('luPass').value = '';
        await boot({ baruLogin: true });
      } catch (err) {
        if (err && err.message) msg('loginMsg', err.message);
      }
      b.disabled = false; b.textContent = old;
    };
  }

  // Saran username otomatis saat siswa baru mengisi Nama & NIS di #vClaim
  const syncSaranClaim = () => {
    if (!$('fUser') || $('fUser').dataset.manual === '1') return;
    const nm = $('fNama').value.trim();
    if (nm.length >= 3) {
      $('fUser').value = saranUsername(nm, $('fNis').value.trim());
      if ($('fUser')._cekHint) $('fUser')._cekHint();
    }
  };
  if ($('fNama')) $('fNama').addEventListener('input', syncSaranClaim);
  if ($('fNis')) $('fNis').addEventListener('input', syncSaranClaim);
  if ($('fUser')) $('fUser').addEventListener('input', () => { $('fUser').dataset.manual = $('fUser').value.trim() ? '1' : ''; });

  $('btnClaim').onclick = async () => {
    const nama = $('fNama').value.trim(), nis = $('fNis').value.trim();
    const username = $('fUser') ? normUsername($('fUser').value) : '';
    const password = $('fPass') ? $('fPass').value : '';
    const password2 = $('fPass2') ? $('fPass2').value : '';
    msg('claimMsg');
    if (!nama) { msg('claimMsg', 'Isi nama lengkap dulu.'); $('fNama').focus(); return; }
    if (!nis) { msg('claimMsg', 'Isi NIS (atau kode dari guru) dulu.'); $('fNis').focus(); return; }
    if ($('fUser')) {
      if (!validUsername(username)) { msg('claimMsg', ERR.username_tidak_valid); $('fUser').focus(); return; }
      if (password.trim().length < 6 || password.length > 72) { msg('claimMsg', ERR.password_pendek); $('fPass').focus(); return; }
      if (password !== password2) { msg('claimMsg', 'Ulangi password harus sama persis.'); $('fPass2').focus(); return; }
    }
    const b = $('btnClaim'); b.disabled = true; b.textContent = 'Memeriksa…';
    try {
      const m = (await api('claim', { nama, nis, username, password })).me;
      rayakan($('btnClaim')); toast('Akun terhubung. Selamat datang, ' + m.nama.split(' ')[0] + '!');
      render(m);
    } catch (e) { msg('claimMsg', e.message); }
    b.disabled = false; b.textContent = 'Hubungkan akun';
  };
  $('fNama').onkeydown = e => { if (e.key === 'Enter') $('fNis').focus(); };
  $('fNis').onkeydown = e => { if (e.key === 'Enter') ($('fUser') || $('btnClaim')).focus(); };
  if ($('fUser')) $('fUser').onkeydown = e => { if (e.key === 'Enter') $('fPass').focus(); };
  if ($('fPass')) $('fPass').onkeydown = e => { if (e.key === 'Enter') $('fPass2').focus(); };
  if ($('fPass2')) $('fPass2').onkeydown = e => { if (e.key === 'Enter') $('btnClaim').click(); };
  $('cOut').onclick = e => { e.preventDefault(); logout(); };

  // Gerbang wajib sekali buat username & password untuk siswa lama di Semester 2
  if ($('fSetupCred')) {
    $('fSetupCred').onsubmit = async e => {
      e.preventDefault();
      msg('scMsg');
      const username = normUsername($('scUser').value), password = $('scPass').value, password2 = $('scPass2').value;
      if (!validUsername(username)) { msg('scMsg', ERR.username_tidak_valid); $('scUser').focus(); return; }
      if (password.trim().length < 6 || password.length > 72) { msg('scMsg', ERR.password_pendek); $('scPass').focus(); return; }
      if (password !== password2) { msg('scMsg', 'Ulangi password harus sama persis.'); $('scPass2').focus(); return; }
      const b = $('btnSetupCred'), old = b.textContent;
      b.disabled = true; b.textContent = 'Menyimpan…';
      try {
        const r = await api('aturKredensial', { username, password });
        if (r.token && String(token || '').indexOf('zl1.') === 0) simpanTok(r.token, pakaiTokKeep());
        rayakan(b);
        toast('Username dan password tersimpan.');
        render(r.me);
        wrappedSyncSiswa();
      } catch (err) { msg('scMsg', err.message); }
      b.disabled = false; b.textContent = old;
    };
  }
  if ($('scOut')) $('scOut').onclick = e => { e.preventDefault(); logout(); };

  $('btnOut').onclick = async () => { if (!(await konfirmasi('Keluar dari akun ini? Kamu perlu masuk lagi dengan Google atau username untuk membuka aplikasi.', { ya: 'Keluar', tidak: 'Batal' }))) return; await pushCabutSaatKeluar(); if (me && me.email) { try { sessionStorage.removeItem(kunciCache(me.email)); sessionStorage.removeItem(kunciCacheKelas(me.email)); localStorage.removeItem(kunciCache(me.email)); localStorage.removeItem(kunciCacheKelas(me.email)); } catch (e) {} } logout(); };

