(() => {
  const $ = id => document.getElementById(id);
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, m => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m]));

  // Sinkron tema terang/gelap dengan aplikasi utama
  const bacaTema = () => { try { return localStorage.getItem('tema'); } catch (e) { return null; } };
  const terapkanTema = t => {
    if (t === 'dark' || t === 'light') document.documentElement.dataset.tema = t;
    else delete document.documentElement.dataset.tema;
  };
  terapkanTema(bacaTema());
  if ($('btnTema')) {
    $('btnTema').onclick = () => {
      const gelap = document.documentElement.dataset.tema === 'dark'
        || (!document.documentElement.dataset.tema && matchMedia('(prefers-color-scheme: dark)').matches);
      const baru = gelap ? 'light' : 'dark';
      try { localStorage.setItem('tema', baru); } catch (e) {}
      terapkanTema(baru);
    };
  }

  // Tombol WA Bantuan dari config.js
  (() => {
    const cfg = window.APP_CONFIG || {};
    let no = String(cfg.WA_BANTUAN || '').replace(/\D/g, '');
    if (no[0] === '0') no = '62' + no.slice(1);
    const el = $('gdWaBtn');
    if (el && no.length >= 9 && no.length <= 15) {
      el.href = 'https://wa.me/' + no + '?text=' + encodeURIComponent('Halo Kak/Pak, saya butuh bantuan menggunakan web Zidan Labs. Nama saya: ');
      el.hidden = false;
    }
  })();

  const KATEGORI = [
    { id: 'semua', nama: 'Semua' },
    { id: 'akun', nama: 'Akun & HP' },
    { id: 'tugas', nama: 'Tugas & Nilai' },
    { id: 'kelas', nama: 'Kehadiran & Kelasku' },
    { id: 'ai', nama: 'Bantuan AI' }
  ];

  const PANDUAN = [
    {
      id: '01-login-klaim',
      no: '01',
      kat: 'akun',
      katNama: 'Akun & HP',
      durasi: '±10 dtk',
      judul: 'Login Google & Klaim Akun Pertama Kali',
      ringkas: 'Langkah masuk pertama kali menggunakan akun Google dan menghubungkan nama serta NIS ke daftar kelas.',
      keywords: 'login masuk daftar akun google nis klaim gagal macet whatsapp instagram browser safari chrome',
      video: 'guides/01-login-klaim.mp4',
      poster: 'guides/01-login-klaim.webp',
      langkah: [
        'Buka Zidan Labs langsung dari browser Chrome (Android) atau Safari (iPhone). Hindari membuka dari browser bawaan WhatsApp/Instagram.',
        'Tekan tombol Masuk dengan Google dan pilih akun Gmail aktifmu.',
        'Khusus pertama kali masuk: isi Nama Lengkap sesuai absen kelas dan NIS (atau kode dari guru).',
        'Tekan Hubungkan akun. Setelah berhasil, akun Google-mu langsung tersambung dan tidak perlu klaim lagi.'
      ],
      tips: [
        'Jika login Google macet di WhatsApp/IG: tekan titik tiga di pojok kanan atas lalu pilih Buka di Chrome / Safari.',
        'Jika muncul pesan "Nama atau NIS tidak cocok", cek ejaan nama sesuai absen atau hubungi wali kelas.'
      ]
    },
    {
      id: '02-kumpul-tugas',
      no: '02',
      kat: 'tugas',
      katNama: 'Tugas & Nilai',
      durasi: '±10 dtk',
      judul: 'Cara Kumpulkan Tugas (Link, File, & Kirim Revisi)',
      ringkas: 'Cara mengirim tugas lewat link Google Drive/Figma/Canva, upload file langsung (termasuk .html), hingga mengirim revisi.',
      keywords: 'kumpul tugas upload file link google drive figma canva html pdf zip revisi terlambat deadline privat',
      video: 'guides/02-kumpul-tugas.mp4',
      poster: 'guides/02-kumpul-tugas.webp',
      langkah: [
        'Buka menu Tugas di bilah bawah (HP) atau sidebar kiri (PC).',
        'Cari tugas yang berstatus Belum dikumpulkan atau Perlu revisi, lalu tekan tombol Kumpulkan tugas.',
        'Tempel link hasil karya (Google Drive, Figma, atau Canva) atau pilih file dari perangkat (JPG, PNG, WEBP, PDF, ZIP, atau .html, maks. 5 MB).',
        'Tambahkan catatan singkat jika perlu, lalu tekan Kumpulkan hingga muncul kotak hijau "✓ Berhasil dikumpulkan".'
      ],
      tips: [
        'Untuk link Google Drive/Figma/Canva, wajib ubah izin berbagi ke "Siapa saja yang memiliki link" agar guru bisa membuka.',
        'Tugas yang berwarna merah karena lewat deadline tetap bisa dikumpulkan lewat tombol Kumpulkan tugas.',
        'Selama belum dinilai dan dikunci guru, kamu masih bisa klik Ubah pengumpulan.'
      ]
    },
    {
      id: '03-cek-nilai',
      no: '03',
      kat: 'tugas',
      katNama: 'Tugas & Nilai',
      durasi: '±9 dtk',
      judul: 'Cara Cek Nilai, Bobot KKM, & Arti Status Nilai',
      ringkas: 'Memahami perhitungan nilai akhir per mapel, tanda KKM (75), serta alasan nilai belum muncul.',
      keywords: 'nilai rapor kkm 75 rata-rata sts sas sumatif merah tuntas belum dirilis catatan guru',
      video: 'guides/03-cek-nilai.mp4',
      poster: 'guides/03-cek-nilai.webp',
      langkah: [
        'Ketuk menu Nilai di navigasi utama.',
        'Di tiap kartu mapel, cek Nilai Akhir di pojok kanan beserta rincian komponen (Tugas, Sumatif, STS, dan SAS).',
        'Baca catatan guru di bawah tiap item untuk mengetahui hal yang sudah bagus atau perlu diperbaiki.',
        'Perhatikan warna angka: angka normal berarti Tuntas (≥ KKM 75), sedangkan angka merah berarti di bawah KKM dan perlu remedial.'
      ],
      tips: [
        'Nilai baru tampil setelah guru menekan rilis nilai, jadi jika tugas sudah terkumpul tapi nilainya belum muncul, tunggu pengumuman rilis dari guru.',
        'Nilai tiap siswa bersifat privat: teman lain tidak bisa melihat nilaimu.'
      ]
    },
    {
      id: '04-remedial',
      no: '04',
      kat: 'tugas',
      katNama: 'Tugas & Nilai',
      durasi: '±11 dtk',
      judul: 'Cara Remedial / Perbaikan Nilai (Auto 75 AI)',
      ringkas: 'Panduan lengkap memperbaiki nilai merah di bawah KKM memakai foto kertas, file .html, atau link hingga nilai naik ke 75.',
      keywords: 'remedial perbaikan nilai merah kurang kkm 75 foto kertas html ai otomatis ditolak acc',
      video: 'guides/04-remedial.mp4',
      poster: 'guides/04-remedial.webp',
      langkah: [
        'Masuk ke menu Nilai, lalu cari tugas/STS/SAS dengan nilai merah di bawah KKM.',
        'Tekan tombol merah Perbaiki Nilai di bawah item tersebut (jika tandanya "–" merah karena belum kumpul, klik Kumpulkan tugas).',
        'Baca instruksi perbaikan dari guru dengan teliti di kotak instruksi.',
        'Upload bukti pengerjaan: foto kertas (tulis Nama & Kelas di pojok kanan atas, boleh sampai 4 foto), file PDF/.html, atau link bila diizinkan.',
        'Tekan Kirim perbaikan nilai. Kiriman foto/PDF/.html dicek otomatis oleh AI; bila lolos, nilaimu langsung naik ke 75.'
      ],
      tips: [
        'Pastikan foto kertas terang, fokus, tidak terpotong, dan mencantumkan Nama & Kelas.',
        'Kiriman berupa link atau ZIP diperiksa manual oleh guru (status Menunggu verifikasi guru).',
        'Jika status ditolak, baca alasan penolakan lalu tekan Perbaiki Nilai Lagi.'
      ]
    },
    {
      id: '05-kehadiran-surat',
      no: '05',
      kat: 'kelas',
      katNama: 'Kehadiran & Kelasku',
      durasi: '±11 dtk',
      judul: 'Cek Kehadiran Mapel, Absensi Harian, & Upload Surat Sakit',
      ringkas: 'Membedakan absensi pertemuan mapel dengan absensi harian kelas, serta cara upload foto surat sakit/izin.',
      keywords: 'absen kehadiran hadir sakit izin alpa surat dokter orang tua upload foto kelasku',
      video: 'guides/05-kehadiran-surat.mp4',
      poster: 'guides/05-kehadiran-surat.webp',
      langkah: [
        'Untuk cek kehadiran per mata pelajaran, buka menu Absen Mapel (atau Kehadiran), lalu klik "Lihat per pertemuan".',
        'Untuk absensi harian wali kelas dan upload surat sakit, klik tombol "Absen Harian & Surat →" atau langsung buka menu Kelasku.',
        'Di bagian Kehadiran Harian Kelas, cari tanggal berstatus Sakit yang bertanda merah "Surat sakit wajib diupload".',
        'Tekan tombol Upload surat, pilih foto surat dari galeri/kamera HP, lalu tunggu hingga label berubah menjadi "Surat terkirim".'
      ],
      tips: [
        'Gunakan foto surat yang jelas dan tegak agar terbaca saat direkap menjadi PDF oleh pengurus/wali kelas.',
        'Kalau salah pilih foto, cukup tekan Ganti foto di baris tanggal yang sama.'
      ]
    },
    {
      id: '06-kelasku',
      no: '06',
      kat: 'kelas',
      katNama: 'Kehadiran & Kelasku',
      durasi: '±11 dtk',
      judul: 'Cara Pakai Menu Kelasku (Jadwal, Piket, & Kas Kelas)',
      ringkas: 'Memantau jadwal pelajaran & seragam harian, jadwal piket pribadi, info kelas, dan transparansi uang kas.',
      keywords: 'kelasku jadwal pelajaran seragam piket kas kelas iuran tunggakan nota bendahara pengurus',
      video: 'guides/06-kelasku.mp4',
      poster: 'guides/06-kelasku.webp',
      langkah: [
        'Buka menu Kelasku di bilah bawah (khusus kelas yang modul kelasnya aktif).',
        'Di tab Hari ini, cek ringkasan kehadiran harian, info kelas yang disematkan, dan status piketmu.',
        'Buka tab Jadwal untuk melihat jadwal mata pelajaran lengkap dengan seragam harian.',
        'Buka tab Piket untuk memastikan jadwal piket mingguanmu, dan tab Kas untuk melihat saldo kelas, status lunas iuranmu, serta foto nota pengeluaran.'
      ],
      tips: [
        'Transaksi kas bersifat transparan untuk semua anggota kelas: kamu bisa klik tombol Lihat nota pada pengeluaran kelas.',
        'Untuk Ketua/Wakil Kelas, tersedia tab Rekap kelas di halaman Tugas untuk memantau teman yang belum mengumpulkan.'
      ]
    },
    {
      id: '07-kak-zidan-ai',
      no: '07',
      kat: 'ai',
      katNama: 'Bantuan AI',
      durasi: '±11 dtk',
      judul: 'Cara Tanya Kak Zidan AI',
      ringkas: 'Menggunakan asisten AI di dalam web untuk memahami instruksi tugas, cara pakai menu, atau langkah remedial.',
      keywords: 'ai chat kak zidan tanya bingung bantuan instruksi tugas chatbot',
      video: 'guides/07-kak-zidan-ai.mp4',
      poster: 'guides/07-kak-zidan-ai.webp',
      langkah: [
        'Klik ikon Kak Zidan AI di pojok kanan bawah layar, atau klik pintasan "Tanya Kak Zidan AI" langsung di kartu tugas/remedial.',
        'Pilih topik tugas tertentu pada dropdown Topik di bagian atas chat agar AI membaca instruksi tugas tersebut.',
        'Ketik pertanyaanmu dengan jelas (maks. 500 karakter), lalu tekan tombol kirim.',
        'Ikuti penjelasan langkah demi langkah dari Kak Zidan AI.'
      ],
      tips: [
        'Kak Zidan AI membantu kamu memahami cara mengerjakan dan memakai web, bukan untuk mengerjakan tugas secara instan.',
        'Tersedia kuota 20 pesan per sesi per siswa, jadi tulis pertanyaanmu dengan jelas dan spesifik.'
      ]
    },
    {
      id: '08-pasang-pwa-notif',
      no: '08',
      kat: 'akun',
      katNama: 'Akun & HP',
      durasi: '±10 dtk',
      judul: 'Pasang di Layar Utama HP (PWA) & Aktifkan Notifikasi',
      ringkas: 'Menjadikan Zidan Labs seperti aplikasi di homescreen HP, menyalakan notifikasi deadline, dan mengatur tema/akun.',
      keywords: 'pasang install pwa homescreen layar utama notifikasi pengingat deadline tema gelap terang info akun',
      video: 'guides/08-pasang-pwa-notif.mp4',
      poster: 'guides/08-pasang-pwa-notif.webp',
      langkah: [
        'Tekan tombol Pasang di pojok kanan atas (Android Chrome) atau tombol Bagikan → Tambah ke Layar Utama (iPhone Safari).',
        'Saat muncul kotak "Aktifkan notifikasi", tekan Aktifkan lalu Izinkan agar pengingat tugas baru, deadline, dan nilai keluar langsung masuk ke HP.',
        'Gunakan ikon lingkaran setengah (tema) di pojok kanan atas untuk berganti antara mode terang dan gelap.',
        'Klik lingkaran inisial namamu di pojok kanan atas untuk membuka Info akun, mengatur pengingat email, atau menjalankan ulang panduan interaktif.'
      ],
      tips: [
        'Jika memakai komputer lab sekolah bersama, biasakan klik tombol Keluar setelah selesai.',
        'Jika tampilan terasa belum terbaru, buka Info akun lalu tekan Muat ulang data.'
      ]
    }
  ];

  let aktifKat = 'semua';
  let kataCari = '';

  function toast(teks) {
    const wrap = $('toasts');
    if (!wrap) return;
    const el = document.createElement('div');
    el.className = 'toast';
    el.textContent = teks;
    wrap.appendChild(el);
    setTimeout(() => { el.style.opacity = '0'; setTimeout(() => el.remove(), 220); }, 2200);
  }

  function renderCats() {
    $('gdCats').innerHTML = KATEGORI.map(k => {
      const n = k.id === 'semua' ? PANDUAN.length : PANDUAN.filter(p => p.kat === k.id).length;
      const on = aktifKat === k.id;
      return `<button type="button" class="gd-cat${on ? ' on' : ''}" data-kat="${esc(k.id)}" aria-pressed="${on}">${esc(k.nama)} (${n})</button>`;
    }).join('');
  }

  function saring() {
    const q = kataCari.trim().toLowerCase();
    return PANDUAN.filter(p => {
      if (aktifKat !== 'semua' && p.kat !== aktifKat) return false;
      if (!q) return true;
      const hay = [p.no, p.judul, p.ringkas, p.katNama, p.keywords, ...p.langkah, ...p.tips].join(' ').toLowerCase();
      return q.split(/\s+/).every(tok => hay.includes(tok));
    });
  }

  function render() {
    renderCats();
    const list = saring();
    $('gdCount').textContent = `Menampilkan ${list.length} dari ${PANDUAN.length} panduan`;
    $('gdClear').hidden = !kataCari;

    $('gdToc').innerHTML = list.map(p => `
      <a class="gd-toc-item" href="#${esc(p.id)}" data-jump="${esc(p.id)}">
        <span class="gd-toc-num">${esc(p.no)}</span>
        <span class="gd-toc-txt"><span>${esc(p.judul)}</span><small>${esc(p.katNama)} · ${esc(p.durasi)}</small></span>
      </a>`).join('');
    $('gdTocWrap').hidden = !list.length;

    if (!list.length) {
      $('gdList').innerHTML = `<div class="gd-empty"><strong>Panduan tidak ditemukan</strong><p class="muted" style="margin:6px 0 14px">Coba kata kunci lain seperti "tugas", "remedial", "surat sakit", "kas", atau "login".</p><button type="button" class="small" id="gdReset">Tampilkan semua panduan</button></div>`;
      if ($('gdReset')) $('gdReset').onclick = () => { aktifKat = 'semua'; kataCari = ''; $('gdCari').value = ''; render(); };
      return;
    }

    $('gdList').innerHTML = list.map(p => `
      <article class="gd-card" id="${esc(p.id)}">
        <div class="gd-card-grid">
          <div class="gd-video-box">
            <video controls playsinline preload="none" poster="${esc(p.poster)}" aria-label="Video panduan ${esc(p.judul)}">
              <source src="${esc(p.video)}" type="video/mp4">
              Browser tidak mendukung pemutar video MP4.
            </video>
            <button type="button" class="gd-play-ov" data-play="${esc(p.id)}" aria-label="Putar video ${esc(p.judul)}">
              <span class="gd-play-circle" aria-hidden="true">
                <svg viewBox="0 0 24 24" width="26" height="26" fill="currentColor"><path d="M8 5v14l11-7z"/></svg>
              </span>
              <span class="gd-play-lbl">Putar Video · ${esc(p.durasi)}</span>
            </button>
          </div>
          <div>
            <div class="gd-meta">
              <span class="gd-num-pill">Panduan ${esc(p.no)}</span>
              <span class="gd-cat-pill">${esc(p.katNama)}</span>
              <span class="gd-dur">Video MP4 · ${esc(p.durasi)}</span>
            </div>
            <h2>${esc(p.judul)}</h2>
            <p class="gd-desc">${esc(p.ringkas)}</p>
            <ol class="gd-steps">
              ${p.langkah.map((l, i) => `<li><span class="gd-step-n">${i + 1}</span><span>${esc(l)}</span></li>`).join('')}
            </ol>
            <div class="gd-tips">
              <strong>Catatan &amp; Solusi Cepat</strong>
              <ul>${p.tips.map(t => `<li>${esc(t)}</li>`).join('')}</ul>
            </div>
            <div class="gd-card-foot">
              <button type="button" class="ghost small" data-share="${esc(p.id)}">Salin link panduan ini</button>
              <a class="ghost small tombol" href="${esc(p.video)}" download="${esc(p.id)}.mp4" style="text-decoration:none;display:inline-flex;align-items:center">Unduh MP4</a>
            </div>
          </div>
        </div>
      </article>`).join('');
  }

  $('gdCats').onclick = e => {
    const b = e.target.closest('[data-kat]');
    if (!b) return;
    aktifKat = b.dataset.kat;
    render();
  };

  $('gdCari').oninput = e => {
    kataCari = e.target.value;
    render();
  };
  $('gdClear').onclick = () => {
    kataCari = '';
    $('gdCari').value = '';
    $('gdCari').focus();
    render();
  };

  $('gdList').onclick = async e => {
    const playBtn = e.target.closest('[data-play]');
    if (playBtn) {
      const box = playBtn.closest('.gd-video-box');
      const vid = box && box.querySelector('video');
      if (vid) {
        // Jeda video lain yang sedang berputar
        document.querySelectorAll('.gd-video-box video').forEach(v => { if (v !== vid && !v.paused) v.pause(); });
        playBtn.hidden = true;
        try { await vid.play(); } catch (err) {}
      }
      return;
    }
    const shareBtn = e.target.closest('[data-share]');
    if (shareBtn) {
      const url = new URL('#' + shareBtn.dataset.share, location.href).href;
      try {
        await navigator.clipboard.writeText(url);
        toast('Link panduan disalin. Tinggal tempel ke WhatsApp.');
      } catch (err) {
        toast(url);
      }
    }
  };

  // Saat video mulai play langsung dari kontrol bawaan, sembunyikan overlay
  $('gdList').addEventListener('play', e => {
    if (e.target.tagName !== 'VIDEO') return;
    const ov = e.target.parentElement && e.target.parentElement.querySelector('.gd-play-ov');
    if (ov) ov.hidden = true;
    document.querySelectorAll('.gd-video-box video').forEach(v => { if (v !== e.target && !v.paused) v.pause(); });
  }, true);

  render();

  // Deep link: panduan.html#04-remedial
  function bukaHash() {
    const id = location.hash.replace(/^#/, '');
    if (!id) return;
    const el = document.getElementById(id);
    if (!el) return;
    el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    el.classList.add('flash-hit');
    setTimeout(() => el.classList.remove('flash-hit'), 2000);
  }
  window.addEventListener('hashchange', bukaHash);
  setTimeout(bukaHash, 150);
})();
