  /* ---------------- Chatbot Asisten AI Siswa (Gemini) ---------------- */
  let aiChatHist = [], aiChatSibuk = false, aiTeaserTimer = null, aiChatEm = '';
  const aiChatKey = em => 'aichat_' + String(em || '').toLowerCase();
  const aiTeaserOffKey = 'aichat_teaser_off';

  function aiFmt(teks) {
    const inline = s => esc(s)
      .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
      .replace(/`([^`\n]+)`/g, '<code>$1</code>');
    const lines = String(teks || '').replace(/\r\n/g, '\n').split('\n');
    let out = '', listTag = '', para = [];
    const flushPara = () => { if (para.length) { out += '<p>' + para.map(inline).join('<br>') + '</p>'; para = []; } };
    const flushList = () => { if (listTag) { out += '</' + listTag + '>'; listTag = ''; } };
    for (const raw of lines) {
      const l = raw.trim();
      if (!l) { flushPara(); flushList(); continue; }
      const ul = /^[-*•]\s+(.+)$/.exec(l);
      const ol = /^\d+[.)]\s+(.+)$/.exec(l);
      if (ul || ol) {
        flushPara();
        const tag = ul ? 'ul' : 'ol';
        if (listTag && listTag !== tag) flushList();
        if (!listTag) { listTag = tag; out += '<' + tag + '>'; }
        out += '<li>' + inline((ul || ol)[1]) + '</li>';
      } else {
        flushList();
        para.push(l);
      }
    }
    flushPara(); flushList();
    return out || '<p>' + esc(teks) + '</p>';
  }

  function aiNamaPanggilan() {
    const k = String((me && me.nama) || '').trim().split(/\s+/)[0];
    if (!k) return '';
    return (k === k.toUpperCase() || k === k.toLowerCase()) ? k.charAt(0).toUpperCase() + k.slice(1).toLowerCase() : k;
  }

  function aiPilihTeaser() {
    const rev = (tugasSiswa || []).filter(t => t.kumpul && t.kumpul.revisi && !t.kumpul.revisi.dikirim).length;
    const blm = (tugasSiswa || []).filter(t => statusOf(t) === 'belum').length;
    const nm = aiNamaPanggilan();
    if (rev > 0) return `Ada tugas perlu revisi${nm ? ', ' + esc(nm) : ''}? <b>Tanya Kak Zidan!</b>`;
    if (blm > 0) return 'Gak paham cara kumpulin tugas? <b>Tanya Kak Zidan!</b>';
    return `Bingung soal web atau tugas${nm ? ', ' + esc(nm) : ''}? <b>Tanya Kak Zidan!</b>`;
  }

  function aiChatSimpan() {
    if (!aiChatEm) return;
    try { sessionStorage.setItem(aiChatKey(aiChatEm), JSON.stringify(aiChatHist.slice(-16))); } catch (e) {}
  }

  function aiChatRender() {
    const box = $('aiMsgs'); if (!box) return;
    const nama = aiNamaPanggilan() || 'kamu';
    if (!aiChatHist.length) {
      const chips = [
        'Kak, cara kumpulin tugas gimana?',
        'Tugas apa saja yang belum saya kumpulkan?',
        'Kak, jelasin maksud instruksi tugasku dong',
        'Kenapa nilai saya belum muncul?',
      ];
      box.innerHTML = `<div class="ai-m bot"><p>Halo <strong>${esc(nama)}</strong>! Saya Kak Zidan (asisten AI).</p><p>Lagi bingung cara pakai web atau kurang paham instruksi tugas? Pilih pertanyaan di bawah atau ketik langsung ya ${esc(nama)}, nanti saya bantu jelaskan.</p></div>`
        + `<div class="ai-quick">${chips.map(q => `<button type="button" class="ai-qbtn" data-aiq="${esc(q)}">${esc(q)}</button>`).join('')}</div>`;
    } else {
      box.innerHTML = aiChatHist.map(m => m.err
        ? `<div class="ai-m err">${esc(m.text)}</div>`
        : `<div class="ai-m ${m.role === 'user' ? 'user' : 'bot'}">${m.role === 'user' ? esc(m.text).replace(/\n/g, '<br>') : aiFmt(m.text)}</div>`
      ).join('');
    }
    if (aiChatSibuk) {
      box.innerHTML += '<div class="ai-m bot ai-typing" aria-label="Kak Zidan sedang mengetik"><i></i><i></i><i></i></div>';
    }
    box.scrollTop = box.scrollHeight;
  }

  function aiChatSyncTugas() {
    const sel = $('aiTugasSel'); if (!sel) return;
    const cur = sel.value;
    const skor = t => {
      const k = t.kumpul;
      if (k && k.revisi && !k.revisi.dikirim) return 0;
      const st = statusOf(t);
      return st === 'belum' ? 1 : st === 'terkumpul' ? 2 : 3;
    };
    const lblSt = t => {
      const k = t.kumpul;
      if (k && k.revisi && !k.revisi.dikirim) return '[Revisi] ';
      const st = statusOf(t);
      return st === 'belum' ? '[Belum] ' : '';
    };
    const urut = (tugasSiswa || []).slice().sort((a, b) => skor(a) - skor(b) || new Date(b.deadline) - new Date(a.deadline));
    sel.innerHTML = '<option value="">Umum (web &amp; semua tugas)</option>'
      + urut.map(t => `<option value="${esc(t.id)}">${esc(lblSt(t) + t.mapel + ' — ' + t.judul)}</option>`).join('');
    if (cur && urut.some(t => t.id === cur)) sel.value = cur;
    const tTxt = $('aiTeaserTxt'); if (tTxt) tTxt.innerHTML = aiPilihTeaser();
  }

  function aiChatBuka(buka) {
    const panel = $('aiPanel'), fab = $('aiFab'), teaser = $('aiTeaser');
    if (!panel || !fab) return;
    panel.hidden = !buka;
    fab.classList.toggle('terbuka', !!buka);
    fab.setAttribute('aria-expanded', buka ? 'true' : 'false');
    if (buka) {
      if (teaser) teaser.hidden = true;
      aiChatSyncTugas();
      aiChatRender();
      setTimeout(() => { const inp = $('aiInput'); if (inp) inp.focus(); }, 60);
    }
  }

  function aiChatTampil(m) {
    if (!m || (m.role !== 'siswa' && m.role !== 'ketua')) return aiChatReset(true);
    const root = $('aiChatRoot'); if (!root) return;
    const em = String(m.email || m.nis || '').toLowerCase();
    if (aiChatEm !== em) {
      aiChatEm = em; aiChatHist = [];
      try {
        const s = JSON.parse(sessionStorage.getItem(aiChatKey(em)) || '[]');
        if (Array.isArray(s)) aiChatHist = s.filter(x => x && (x.role === 'user' || x.role === 'model') && typeof x.text === 'string').slice(-16);
      } catch (e) { aiChatHist = []; }
      if ($('aiQuota')) $('aiQuota').textContent = '';
    }
    root.hidden = false;
    aiChatSyncTugas();
    aiChatRender();
    clearTimeout(aiTeaserTimer);
    let off = false;
    try { off = sessionStorage.getItem(aiTeaserOffKey) === '1'; } catch (e) {}
    if (!off && $('aiPanel').hidden) {
      aiTeaserTimer = setTimeout(() => {
        if (!$('aiChatRoot').hidden && $('aiPanel').hidden) {
          $('aiTeaserTxt').innerHTML = aiPilihTeaser();
          $('aiTeaser').hidden = false;
        }
      }, 1100);
    }
  }

  function aiChatReset(sembunyikan) {
    clearTimeout(aiTeaserTimer);
    if (aiChatEm) { try { sessionStorage.removeItem(aiChatKey(aiChatEm)); } catch (e) {} }
    aiChatHist = []; aiChatSibuk = false;
    if (sembunyikan) {
      aiChatEm = '';
      if ($('aiPanel')) $('aiPanel').hidden = true;
      if ($('aiTeaser')) $('aiTeaser').hidden = true;
      if ($('aiChatRoot')) $('aiChatRoot').hidden = true;
      if ($('aiFab')) { $('aiFab').classList.remove('terbuka'); $('aiFab').setAttribute('aria-expanded', 'false'); }
      if ($('aiMsgs')) $('aiMsgs').innerHTML = '';
      if ($('aiInput')) { $('aiInput').value = ''; $('aiInput').style.height = ''; }
      if ($('aiQuota')) $('aiQuota').textContent = '';
    } else {
      aiChatRender();
    }
  }

  async function aiChatKirim(teks) {
    const pesan = String(teks || '').trim();
    if (!pesan || aiChatSibuk) return;
    if (pesan.length > 500) { toast('Pertanyaan maksimal 500 huruf ya.', true); return; }
    const riwayat = aiChatHist.filter(x => !x.err && (x.role === 'user' || x.role === 'model')).slice(-8).map(x => ({ role: x.role, text: x.text }));
    const tugasId = $('aiTugasSel') ? $('aiTugasSel').value : '';
    aiChatHist.push({ role: 'user', text: pesan });
    aiChatSibuk = true;
    const inp = $('aiInput'), btn = $('aiSend');
    if (inp) { inp.value = ''; inp.style.height = ''; inp.disabled = true; }
    if (btn) btn.disabled = true;
    aiChatRender();
    try {
      const r = await api('tanyaAi', { pesan, tugasId, riwayat });
      aiChatHist.push({ role: 'model', text: r.balasan || '' });
      aiChatSimpan();
      if ($('aiQuota') && typeof r.sisa === 'number' && typeof r.batas === 'number') {
        $('aiQuota').textContent = `Sisa ${r.sisa}/${r.batas}`;
      }
    } catch (e) {
      const m = (e && e.message) ? e.message : 'Gagal menghubungi asisten AI. Coba lagi sebentar ya.';
      aiChatHist.push({ role: 'model', text: m, err: true });
    } finally {
      aiChatSibuk = false;
      if (inp) { inp.disabled = false; inp.focus(); }
      if (btn) btn.disabled = false;
      aiChatRender();
    }
  }

  (() => {
    const fab = $('aiFab'), teaser = $('aiTeaser'), teaserTxt = $('aiTeaserTxt'), teaserX = $('aiTeaserX');
    const closeBtn = $('aiClose'), resetBtn = $('aiReset'), form = $('aiForm'), inp = $('aiInput'), msgs = $('aiMsgs');
    if (!fab) return;
    fab.onclick = () => aiChatBuka($('aiPanel').hidden);
    if (closeBtn) closeBtn.onclick = () => { aiChatBuka(false); fab.focus(); };
    if (resetBtn) resetBtn.onclick = () => { if (!aiChatSibuk) aiChatReset(false); };
    if (teaserTxt) {
      teaserTxt.onclick = () => aiChatBuka(true);
    }
    if (teaserX) {
      teaserX.onclick = e => {
        e.stopPropagation();
        if (teaser) teaser.hidden = true;
        try { sessionStorage.setItem(aiTeaserOffKey, '1'); } catch (err) {}
      };
    }
    if (msgs) {
      msgs.onclick = e => {
        const b = e.target && e.target.closest('[data-aiq]');
        if (b) aiChatKirim(b.dataset.aiq);
      };
    }
    if (form) form.onsubmit = e => { e.preventDefault(); aiChatKirim(inp ? inp.value : ''); };
    if (inp) {
      inp.oninput = () => { inp.style.height = 'auto'; inp.style.height = Math.min(96, inp.scrollHeight) + 'px'; };
      inp.onkeydown = e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); aiChatKirim(inp.value); } };
    }
    document.addEventListener('keydown', e => {
      if (e.key === 'Escape' && $('aiPanel') && !$('aiPanel').hidden) { aiChatBuka(false); fab.focus(); }
    });
  })();

  /* ---------------- Walkthrough / Panduan pertama kali & panduan per menu ---------------- */
  const TOUR_VER = 'v2';
  let tourSteps = [], tourIdx = 0, tourAktif = false, tourTimer = null, tourDijadwal = '', tourModeMenu = false, tourPrevFocus = null;
  const tourKunci = m => 'zl_tour_' + TOUR_VER + '_' + String((m && m.email) || 'guest').toLowerCase();
  const tourSudah = m => { try { return localStorage.getItem(tourKunci(m)) === '1'; } catch (e) { return false; } };
  const tourTandai = m => { try { if (m) localStorage.setItem(tourKunci(m), '1'); } catch (e) {} };
  const tourElTerlihat = sel => {
    if (!sel) return null;
    const el = typeof sel === 'function' ? sel() : document.querySelector(sel);
    if (!el || el.hidden) return null;
    const cs = getComputedStyle(el);
    if (cs.display === 'none' || cs.visibility === 'hidden' || cs.opacity === '0') return null;
    const rc = el.getBoundingClientRect();
    return rc.width > 0 && rc.height > 0 ? el : null;
  };
  function tourBangunLangkah(m) {
    const namaDepan = String((m && m.nama) || '').trim().split(/\s+/)[0];
    const sapa = namaDepan ? `Halo, ${namaDepan}! ` : 'Halo! ';
    if (m.role === 'admin') {
      return [
        { title: 'Selamat datang di Zidan Labs!', body: `${sapa}Semua menu guru sekarang tersusun dalam satu navigasi terpadu: kelompok Mengajar (tugas, absen, nilai, remedial, siswa) dan kelompok Wali Kelas (kelas wali, laporan, pengumuman).` },
        { sel: () => tourElTerlihat('#nav [data-go="pTugas"]') || tourElTerlihat('#nav'), title: 'Navigasi Langsung Tanpa Pindah Mode', body: 'Di PC seluruh menu tampil di sidebar kiri. Di HP, 4 menu inti ada di bilah bawah dan menu lainnya ada di tombol Lainnya.' },
        { sel: () => tourElTerlihat('#nav [data-go="pRemedial"]') || tourElTerlihat('#btnMobMore'), title: 'Remedial & Laporan Kelas', body: 'Buka antrean verifikasi remedial AI, pantau kas dan piket kelas wali, serta cetak PDF bulanan kapan saja.' },
        { sel: () => tourElTerlihat('#btnBell') || tourElTerlihat('#avatar'), title: 'Pengumuman & Info Akun', body: 'Kirim pengumuman ke siswa lewat ikon lonceng, dan cek info sistem atau ulangi panduan ini kapan saja dari ikon profil.' }
      ];
    }
    if (m.role === 'wali') {
      return [
        { title: 'Selamat datang di Zidan Labs!', body: `${sapa}Berikut panduan singkat untuk memantau perkembangan kelas binaanmu. Kamu bisa klik "Lewati" kapan saja.` },
        { sel: '#nav [data-go="pLapor"]', title: 'Laporan Kelas', body: 'Pantau ringkasan kehadiran harian, piket, kas kelas, dan cetak laporan bulanan kelasmu dari sini.' },
        { sel: '#nav [data-go="pSiswa"]', title: 'Daftar & Profil Siswa', body: 'Buka profil perkembangan masing-masing siswa lengkap dengan rekap nilai dan kehadiran. Siap digunakan!' }
      ];
    }
    const pengurus = bisaBantuTugas(m);
    const list = [
      { title: 'Selamat datang di Zidan Labs!', body: `${sapa}Biar makin gampang pakai aplikasi ini, yuk ikuti panduan singkat tiap menunya. Di setiap halaman juga ada tombol "? Panduan" kalau mau mengulang lagi.` },
      { sel: '#nav [data-go="sTugas"]', title: 'Kumpulkan Tugas', body: 'Cek semua tugas aktif & deadline di sini. Bisa kirim link, foto, PDF, ZIP, atau file .html langsung. Kalau merah lewat deadline, langsung klik "Kumpulkan tugas".' + (pengurus ? ' Sebagai pengurus, kamu juga bisa buka Rekap kelas untuk bantu teman.' : '') },
      { sel: '#nav [data-go="sNilai"]', title: 'Nilai & Perbaikan Nilai (Remedial)', body: 'Lihat nilai tugas, sumatif, STS, SAS, dan nilai akhir dibanding KKM. Kalau ada nilai merah di bawah KKM, langsung klik tombol "Perbaiki Nilai" di sana.' },
      m.modulKelas
        ? { sel: '#nav [data-go="sKelas"]', title: 'Kelasku & Kehadiran', body: 'Cek absensi harian, upload surat sakit/izin, jadwal piket, jadwal pelajaran, hingga transparansi kas kelas.' }
        : { sel: '#nav [data-go="sHadir"]', title: 'Rekap Kehadiran', body: 'Pantau catatan kehadiranmu di setiap mata pelajaran dengan mudah.' }
    ];
    if (tourElTerlihat('#aiFab')) {
      list.push({ sel: '#aiFab', title: 'Bingung? Tanya Kak Zidan AI', body: 'Di setiap kartu tugas dan perbaikan nilai ada tombol "Tanya Kak Zidan AI". Klik kapan saja kalau bingung cara mengerjakan atau cara pakai web.' });
    }
    list.push({ sel: '#avatar', title: 'Info Akun & Tema', body: 'Klik profil untuk cek info akun, atur notifikasi, atau ulangi panduan ini lagi nanti. Tombol di sebelahnya untuk ganti tema terang/gelap.' });
    return list;
  }
  function tourMenuLangkah(menuId, m) {
    if (menuId === 'sHome') {
      return [
        { sel: '#sHome .stats', title: 'Ringkasan Cepat', body: 'Angka di sini merangkum tugas yang perlu dikumpulkan, yang menunggu dinilai guru, dan rata-rata nilai akhirmu. Klik kotaknya untuk langsung pindah menu.' },
        { sel: () => tourElTerlihat('#sDash .panel.bad') || tourElTerlihat('#sDash .dash-bento'), title: 'Tugas Mendesak & Nilai Kurang', body: 'Kalau muncul kotak merah "Ada nilai yang belum tuntas", klik tombol "Perbaiki nilai" untuk langsung cek item mana yang perlu remedial.' },
        { sel: '#aiFab', title: 'Tanya Kak Zidan AI', body: 'Kalau masih bingung mau mulai dari mana, klik Kak Zidan AI di pojok bawah untuk tanya langkah-langkahnya.' }
      ];
    }
    if (menuId === 'sTugas') {
      return [
        { sel: () => tourElTerlihat('#sFilterBar') || tourElTerlihat('#sTugas h1'), title: 'Cari & Filter Tugas', body: 'Pakai filter mapel, kotak pencarian, atau tombol jenis (Tugas / Sumatif / STS / SAS) supaya cepat menemukan tugas yang dicari.' },
        { sel: () => tourElTerlihat('#sList .card') || tourElTerlihat('#sList'), title: 'Cara Mengumpulkan Tugas', body: 'Klik "Kumpulkan tugas" di kartu tugas. Kamu bisa kirim link, foto, PDF, ZIP, atau file .html langsung. Kalau tugasnya berwarna merah karena lewat deadline, tetap kumpulkan lewat tombol "Kumpulkan tugas".' },
        { sel: () => tourElTerlihat('#sList .ai-hint-note') || tourElTerlihat('#aiFab'), title: 'Bingung Instruksi Tugas?', body: 'Di bagian bawah setiap kartu tugas ada tombol "Tanya Kak Zidan AI". Klik tombol itu supaya Kak Zidan AI langsung membaca instruksi tugas tersebut dan membantumu.' }
      ];
    }
    if (menuId === 'sNilai') {
      return [
        { sel: () => tourElTerlihat('#sNilaiBody .panel') || tourElTerlihat('#sNilaiBody'), title: 'Cek Nilai & KKM', body: 'Setiap mapel menampilkan Nilai Akhir dan status Tuntas atau Di bawah KKM (75). Item yang nilainya kurang ditandai warna merah.' },
        { sel: () => tourElTerlihat('#sNilaiBody [data-rem-open]') || tourElTerlihat('#sNilaiBody .nilai-pill.bad') || tourElTerlihat('#sNilaiBody'), title: 'Beda "Perbaiki Nilai" vs "Kumpulkan Tugas"', body: 'Kalau nilainya angka merah (kurang dari KKM), klik tombol "Perbaiki Nilai" lalu ikuti instruksi guru. Kalau tandanya "–" merah (belum kumpul lewat deadline), klik "Kumpulkan tugas".' },
        { title: 'Cara Kirim Perbaikan Nilai (Auto 75)', body: 'Untuk tugas di kertas: tulis Nama & Kelas di pojok atas kertas lalu foto jelas (boleh sampai 4 foto). Untuk HTML: boleh upload file .html langsung. Foto/PDF/.html diperiksa otomatis oleh AI; jika lolos, nilaimu langsung naik ke 75. Jika kirim link/ZIP, tunggu verifikasi guru.' },
        { sel: '#aiFab', title: 'Masih Bingung?', body: 'Klik tombol "Tanya Kak Zidan AI" di dalam item nilai atau form perbaikan nilai kalau kamu belum paham instruksi remedialnya.' }
      ];
    }
    if (menuId === 'sHadir') {
      return [
        { sel: () => tourElTerlihat('#sHadirBody .panel') || tourElTerlihat('#sHadirBody'), title: 'Rekap Kehadiran Mapel', body: 'Di sini kamu bisa melihat catatan Hadir (H), Sakit (S), Izin (I), dan Alpa (A) per mata pelajaran.' },
        { sel: '#aiFab', title: 'Ada Salah Catat?', body: 'Jika ada catatan kehadiran yang terasa keliru, segera konfirmasi ke guru mapel di kelas.' }
      ];
    }
    if (menuId === 'sKelas') {
      return [
        { sel: () => tourElTerlihat('#sKelasBody .panel') || tourElTerlihat('#sKelasBody'), title: 'Menu Kelasku', body: 'Kelasku berisi absensi harian kelas, upload surat sakit/izin, jadwal piket, jadwal pelajaran harian, dan transparansi kas kelas.' },
        { sel: '#aiFab', title: 'Upload Surat Sakit & Tanya AI', body: 'Jika tercatat sakit, langsung upload foto surat dokter/orang tua di bagian kehadiran harian. Kalau bingung caranya, klik Kak Zidan AI.' }
      ];
    }
    return tourBangunLangkah(m);
  }
  function tourMulaiMenu(menuId) {
    if (!me) return;
    tourSteps = tourMenuLangkah(menuId, me);
    if (!tourSteps.length) return;
    if ($('aiTeaser')) $('aiTeaser').hidden = true;
    tourModeMenu = true;
    tourPrevFocus = document.activeElement;
    tourIdx = 0;
    tourAktif = true;
    $('tourRoot').hidden = false;
    tourRender();
    setTimeout(() => { if ($('tourNext')) $('tourNext').focus(); }, 40);
  }
  function tourPosisi() {
    if (!tourAktif) return;
    const root = $('tourRoot'), spot = $('tourSpot'), card = $('tourCard');
    const st = tourSteps[tourIdx];
    if (!root || !spot || !card || !st) return;
    const el = tourElTerlihat(st.sel);
    if (!el) {
      root.classList.remove('has-spot');
      spot.hidden = true;
      card.classList.add('centered');
      card.style.left = ''; card.style.top = '';
      return;
    }
    const rc0 = el.getBoundingClientRect();
    const isFixed = getComputedStyle(el).position === 'fixed' || !!el.closest('.navbar, header, .ai-root');
    if (!isFixed && (rc0.top < 72 || rc0.bottom > innerHeight - 72)) {
      try { el.scrollIntoView({ block: 'center', behavior: 'instant' }); } catch (e) {}
    }
    const rc = el.getBoundingClientRect();
    const pad = 6;
    const sx = Math.max(4, rc.left - pad), sy = Math.max(4, rc.top - pad);
    const sw = Math.min(innerWidth - sx - 4, rc.width + pad * 2);
    const sh = Math.min(innerHeight - sy - 4, rc.height + pad * 2);
    root.classList.add('has-spot');
    spot.hidden = false;
    spot.style.left = sx + 'px'; spot.style.top = sy + 'px';
    spot.style.width = sw + 'px'; spot.style.height = sh + 'px';

    card.classList.remove('centered');
    const cw = card.offsetWidth || Math.min(360, innerWidth - 24);
    const ch = card.offsetHeight || 210;
    const m = 12;
    let cx, cy;
    if (innerWidth >= 960 && rc.right < 300 && innerWidth - rc.right - 16 >= cw) {
      cx = rc.right + 16;
      cy = Math.min(Math.max(m, rc.top - 8), innerHeight - ch - m);
    } else if (innerHeight - (sy + sh) >= ch + 20) {
      cx = rc.left + rc.width / 2 - cw / 2;
      cy = sy + sh + 14;
    } else if (sy >= ch + 20) {
      cx = rc.left + rc.width / 2 - cw / 2;
      cy = sy - ch - 14;
    } else {
      card.classList.add('centered');
      card.style.left = ''; card.style.top = '';
      return;
    }
    cx = Math.min(Math.max(m, cx), innerWidth - cw - m);
    cy = Math.min(Math.max(m, cy), innerHeight - ch - m);
    card.style.left = cx + 'px';
    card.style.top = cy + 'px';
  }
  function tourRender() {
    const st = tourSteps[tourIdx];
    if (!st) return tourTutup(true);
    $('tourPill').textContent = `Panduan · ${tourIdx + 1}/${tourSteps.length}`;
    $('tourTitle').textContent = st.title;
    $('tourBody').textContent = st.body;
    $('tourDots').innerHTML = tourSteps.map((_, i) => `<i${i === tourIdx ? ' class="on"' : ''}></i>`).join('');
    $('tourPrev').hidden = tourIdx === 0;
    $('tourNext').textContent = tourIdx === tourSteps.length - 1 ? (tourModeMenu ? 'Paham' : 'Mulai pakai') : 'Lanjut';
    tourPosisi();
    requestAnimationFrame(tourPosisi);
  }
  function tourTutup(simpan) {
    clearTimeout(tourTimer); tourTimer = null;
    tourDijadwal = '';
    if (simpan && !tourModeMenu && me) tourTandai(me);
    tourModeMenu = false;
    if (!tourAktif) return;
    tourAktif = false;
    $('tourRoot').hidden = true;
    $('tourRoot').classList.remove('has-spot');
    $('tourSpot').hidden = true;
    if (tourPrevFocus && typeof tourPrevFocus.focus === 'function') {
      try { tourPrevFocus.focus(); } catch (e) {}
    }
    tourPrevFocus = null;
  }
  function tourMulai(m, paksa) {
    if (!m || !['siswa', 'ketua', 'admin', 'wali'].includes(m.role)) return;
    if (!paksa && tourSudah(m)) return;
    tourSteps = tourBangunLangkah(m);
    if (!tourSteps.length) return;
    if ($('aiTeaser')) $('aiTeaser').hidden = true;
    tourModeMenu = false;
    tourPrevFocus = document.activeElement;
    tourIdx = 0;
    tourAktif = true;
    $('tourRoot').hidden = false;
    tourRender();
    setTimeout(() => { if ($('tourNext')) $('tourNext').focus(); }, 40);
  }
  function tourCekMulai(m) {
    if (!m || !['siswa', 'ketua', 'admin', 'wali'].includes(m.role)) return;
    if (tourSudah(m)) return;
    const key = tourKunci(m);
    if (tourDijadwal === key || tourAktif) return;
    tourDijadwal = key;
    clearTimeout(tourTimer);
    let coba = 0;
    const cek = () => {
      if (!me || tourKunci(me) !== key || tourSudah(me)) return;
      if (document.querySelector('dialog[open]')) {
        if (++coba < 120) tourTimer = setTimeout(cek, 500);
        return;
      }
      tourMulai(me, false);
    };
    tourTimer = setTimeout(cek, 480);
  }
  if ($('tourSkip')) $('tourSkip').onclick = () => tourTutup(true);
  if ($('tourBackdrop')) $('tourBackdrop').onclick = () => tourTutup(true);
  if ($('tourPrev')) $('tourPrev').onclick = () => { if (tourIdx > 0) { tourIdx--; tourRender(); } };
  if ($('tourNext')) $('tourNext').onclick = () => { if (tourIdx < tourSteps.length - 1) { tourIdx++; tourRender(); } else tourTutup(true); };
  window.addEventListener('resize', () => { if (tourAktif) tourPosisi(); });
  window.addEventListener('scroll', () => { if (tourAktif) tourPosisi(); }, { passive: true });
  document.addEventListener('keydown', e => {
    if (!tourAktif) return;
    if (e.key === 'Escape') { e.preventDefault(); tourTutup(true); }
    else if (e.key === 'ArrowRight') { e.preventDefault(); $('tourNext').click(); }
    else if (e.key === 'ArrowLeft' && tourIdx > 0) { e.preventDefault(); $('tourPrev').click(); }
    else if (e.key === 'Tab') {
      const card = $('tourCard');
      if (!card) return;
      const f = [...card.querySelectorAll('button:not([hidden]):not([disabled])')];
      if (!f.length) return;
      const first = f[0], last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    }
  });

