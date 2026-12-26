  /* ---------------- Navigasi & beranda ---------------- */
  const IC = {
    home: '<path d="M3 11.5 12 4l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/>',
    tugas: '<path d="M9 4h6v3H9z M7 5.5H5V21h14V5.5h-2 M8.5 14l2.5 2.5 4.5-5"/>',
    nilai: '<path d="M5 20V11 M12 20V4 M19 20v-6"/>',
    info: '<path d="M6 17v-6a6 6 0 0 1 12 0v6l1.5 2h-15z M10 21a2 2 0 0 0 4 0"/>',
    absen: '<path d="M4 6h16v14H4z M4 10h16 M8 3v4 M16 3v4 M9 15l2 2 4-4"/>',
    kelas: '<path d="M5 21V4 M5 4h11l-2.5 4 2.5 4H5"/>',
    lapor: '<path d="M6 3h9l4 4v14H6z M15 3v4h4 M9 12h6 M9 16h6"/>',
    users: '<circle cx="9" cy="8" r="3"/><path d="M3 20c0-3.3 2.7-6 6-6s6 2.7 6 6 M16 5.5a3 3 0 0 1 0 5.5 M18 14c2 .6 3.5 2.5 3.5 5"/>',
    rem: '<path d="M3 12a9 9 0 1 0 3-6.7L3 8 M3 3v5h5 M12 8v4l3 2"/>',
    star: '<polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/>',
    more: '<rect x="4" y="4" width="6" height="6" rx="1.5"/><rect x="14" y="4" width="6" height="6" rx="1.5"/><rect x="4" y="14" width="6" height="6" rx="1.5"/><rect x="14" y="14" width="6" height="6" rx="1.5"/>'
  };
  const ico = n => `<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${IC[n]}</svg>`;
  const ADMIN_MORE_IDS = ['pRemedial', 'pSiswa', 'pProfil', 'pKelas', 'pLapKelas', 'pLapor', 'pInfo'];
  const NAV = {
    admin: [
      { g: 'Mengajar', items: [['pHome', 'Beranda', 'home'], ['pTugas', 'Tugas', 'tugas'], ['pAbsen', 'Absen', 'absen'], ['pNilai', 'Nilai', 'nilai'], ['pRemedial', 'Remedial', 'rem', true], ['pSiswa', 'Siswa', 'users', true]] },
      { g: 'Wali Kelas', items: [['pKelas', 'Kelas Wali', 'kelas', true], ['pLapor', 'Laporan', 'lapor', true], ['pInfo', 'Pengumuman', 'info', true]] }
    ],
    siswa: [
      { g: 'Ruang Siswa', items: [['sHome', 'Beranda', 'home'], ['sTugas', 'Tugas', 'tugas'], ['sNilai', 'Nilai', 'nilai'], ['sHadir', 'Kehadiran', 'absen'], ['sKelas', 'Kelasku', 'kelas']] }
    ],
    wali: [
      { g: 'Wali Kelas', items: [['pLapor', 'Laporan kelas', 'lapor'], ['pSiswa', 'Daftar siswa', 'users']] }
    ],
    ketua: [
      { g: 'Ruang Siswa', items: [['sHome', 'Beranda', 'home'], ['sTugas', 'Tugas', 'tugas'], ['sNilai', 'Nilai', 'nilai'], ['sHadir', 'Kehadiran', 'absen'], ['sKelas', 'Kelasku', 'kelas']] },
      { g: 'Pengurus', items: [['kBlock', 'Rekap kelas', 'lapor', true]] }
    ]
  };
  const PAGE_TITLE = {
    pHome: 'Beranda', pTugas: 'Tugas', pRekap: 'Rekap Tugas', pRemedial: 'Remedial', pAbsen: 'Kehadiran Mapel', pNilai: 'Matriks Nilai',
    pSiswa: 'Daftar Siswa', pProfil: 'Profil Siswa', pKelas: 'Kelas Wali', pLapKelas: 'Laporan Kelas', pLapor: 'Laporan Kelas', pInfo: 'Pengumuman',
    sHome: 'Beranda', sTugas: 'Tugas Saya', kBlock: 'Rekap Kelas', sNilai: 'Nilai Saya', sHadir: 'Kehadiran Mapel', sKelas: 'Kelasku', sLapKelas: 'Laporan Kelas'
  };
  let adminMode = 'mengajar';
  const bacaAdminWs = () => 'mengajar';
  const simpanAdminWs = () => {};
  function syncWsBtns() {
    if ($('wsSide')) $('wsSide').hidden = true;
    if ($('wsHead')) $('wsHead').hidden = true;
  }
  function setAdminMode(mode, navigate) {
    adminMode = mode === 'wali' ? 'wali' : 'mengajar';
    syncWsBtns();
    buildNav('admin');
    if (navigate) goAdmin(adminMode === 'wali' ? (kelasModulList && kelasModulList.length ? 'pKelas' : 'pLapor') : 'pHome');
  }
  function bukaTugasBaruCepat() {
    tutupMobMore();
    goAdmin('pTugas');
    $('fBaru').hidden = false;
    M.reveal($('fBaru'));
    $('tJudul').focus();
  }
  if ($('btnDashBaru')) $('btnDashBaru').onclick = bukaTugasBaruCepat;
  let mobMorePrevFocus = null, remPendingCount = 0;
  function tutupMobMore(balikinFokus = true) {
    const wrap = $('mobMore');
    if (!wrap || wrap.hidden) return;
    wrap.hidden = true;
    if (balikinFokus && mobMorePrevFocus && typeof mobMorePrevFocus.focus === 'function') {
      try { mobMorePrevFocus.focus(); } catch (e) {}
    }
    mobMorePrevFocus = null;
  }
  function bukaMobMore() {
    const wrap = $('mobMore'), grid = $('mobMoreGrid');
    if (!wrap || !grid) return;
    mobMorePrevFocus = document.activeElement;
    const renderGrp = (title, items) => `<div class="mob-more-grp">${esc(title)}</div>` + items.map(([id, label, ic, badge]) =>
      `<button type="button" data-more-go="${id}" class="${lastActiveId === id ? 'on' : ''}">${ico(ic)}<span>${label}</span>${badge ? `<span class="tag warn" style="margin-left:auto">${badge}</span>` : ''}</button>`
    ).join('');
    grid.innerHTML = renderGrp('Mengajar', [
      ['pRemedial', 'Remedial', 'rem', remPendingCount > 0 ? remPendingCount : ''],
      ['pSiswa', 'Daftar siswa', 'users'],
      ['__wrapped__', 'Rapor Wrapped', 'star']
    ]) + renderGrp('Wali Kelas', [
      ['pKelas', 'Kelas wali', 'kelas'],
      ['pLapor', 'Laporan kelas', 'lapor'],
      ['pInfo', 'Pengumuman', 'info']
    ]) + '<button type="button" class="mob-more-cta" data-more-baru="1">+ Tugas baru</button>';
    wrap.hidden = false;
    const first = grid.querySelector('button'); if (first) first.focus();
  }
  if ($('mobMoreClose')) $('mobMoreClose').onclick = () => tutupMobMore(true);
  if ($('mobMore')) {
    $('mobMore').onclick = async e => {
      if (e.target === $('mobMore')) return tutupMobMore(true);
      if (e.target.closest('[data-more-baru]')) { if (await izinPindah()) { tutupMobMore(false); bukaTugasBaruCepat(); } return; }
      const b = e.target.closest('[data-more-go]');
      if (!b) return;
      tutupMobMore(false);
      if (b.dataset.moreGo === '__wrapped__') { window.location.href = 'ranking.html'; return; }
      if (await izinPindah()) goAdmin(b.dataset.moreGo);
    };
  }
  document.addEventListener('keydown', e => {
    const wrap = $('mobMore');
    if (!wrap || wrap.hidden) return;
    if (e.key === 'Escape') { e.preventDefault(); tutupMobMore(true); return; }
    if (e.key === 'Tab') {
      const f = [...wrap.querySelectorAll('button:not([disabled]), a[href]')];
      if (!f.length) return;
      const first = f[0], last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    }
  });
  function buildNav(kind) {
    const key = (kind === 'admin' || kind === 'admin_mengajar' || kind === 'admin_wali') ? 'admin' : kind;
    const groups = NAV[key] || [];
    let html = groups.map(grp => {
      const btns = grp.items.filter(([id]) => id !== 'sKelas' || (me && me.modulKelas))
        .map(([id, label, ic, deskOnly]) => {
          const lbl = id === 'sHadir' && me && me.modulKelas ? 'Absen' : label;
          return `<button type="button" data-go="${id}"${deskOnly ? ' class="desk-only"' : ''}>${ico(ic)}<span>${lbl}</span></button>`;
        }).join('');
      return btns ? `<div class="nav-grp">${esc(grp.g)}</div>${btns}` : '';
    }).join('');
    if (key === 'admin') {
      html += `<button type="button" id="btnMobMore" class="mob-only" data-mob-more="1" aria-haspopup="dialog">${ico('more')}<span>Lainnya</span></button>`;
    }
    $('nav').innerHTML = html;
    if ($('sideRole')) {
      $('sideRole').textContent = key === 'admin' ? 'Guru & Wali Kelas' : key === 'wali' ? 'Wali Kelas' : key === 'ketua' ? 'Pengurus · ' + (me && me.kelas ? me.kelas : 'Kelas') : 'Siswa' + (me && me.kelas ? ' · ' + me.kelas : '');
    }
    if ($('sideFoot')) {
      const semTxt = semDaftar && semDaftar.aktif ? 'Semester ' + semDaftar.aktif : (me && me.kelas ? 'Kelas ' + me.kelas : 'Zidan Labs');
      const ctaHtml = key === 'admin'
        ? '<button type="button" class="side-cta" id="sideBtnBaru">+ Tugas baru</button><button type="button" class="ghost small side-cta" id="sideBtnInfo">+ Pengumuman</button>'
        : (key === 'siswa' || key === 'ketua')
          ? '<a class="ghost small tombol side-cta" href="panduan.html" target="_blank" rel="noopener noreferrer">Video Panduan Siswa</a>'
          : '';
      $('sideFoot').innerHTML = ctaHtml + `<div class="side-meta">${esc(semTxt)}</div>`;
      if ($('sideBtnBaru')) $('sideBtnBaru').onclick = async () => { if (await izinPindah()) bukaTugasBaruCepat(); };
      if ($('sideBtnInfo')) $('sideBtnInfo').onclick = async () => { if (await izinPindah()) { goAdmin('pInfo'); $('fInfo').hidden = false; M.reveal($('fInfo')); $('iJudul').focus(); } };
    }
    syncWsBtns();
    $('navbar').hidden = false;
  }
  let lastActiveId = null;
  function setActive(id) {
    lastActiveId = id;
    const desk = id === 'pRekap' ? 'pTugas' : id === 'pProfil' ? 'pSiswa' : id === 'pLapKelas' ? 'pKelas' : id === 'sLapKelas' ? 'sKelas' : id;
    const isAdminMore = me && me.role === 'admin' && ADMIN_MORE_IDS.includes(id);
    const mob = isAdminMore ? '__more__' : id === 'kBlock' ? 'sTugas' : desk;
    const isMob = matchMedia('(max-width: 720px)').matches;
    let targetBtn = null;
    document.querySelectorAll('#nav [data-go], #nav [data-mob-more]').forEach(b => {
      const isMoreBtn = !!b.dataset.mobMore;
      const onDesk = !isMoreBtn && b.dataset.go === desk;
      const onMob = isMoreBtn ? mob === '__more__' : b.dataset.go === mob;
      b.classList.toggle('on', onDesk);
      b.classList.toggle('on-mob', onMob);
      const isCur = isMob ? onMob : onDesk;
      if (isCur) b.setAttribute('aria-current', 'page');
      else b.removeAttribute('aria-current');
      if (isCur && b.offsetWidth > 0) targetBtn = b;
    });
    if (targetBtn) M.navPill($('nav'), targetBtn);
    M.titleSwap($('topCtxTitle'), PAGE_TITLE[id] || 'Zidan Labs');
    if ($('topCtxSub')) {
      $('topCtxSub').textContent = me && me.role === 'admin'
        ? (semDaftar && semDaftar.aktif ? 'Semester ' + semDaftar.aktif : new Date().toLocaleDateString('id-ID', { timeZone: 'Asia/Jakarta', weekday: 'long', day: 'numeric', month: 'short' }))
        : me && me.kelas ? 'Kelas ' + me.kelas : '';
    }
  }
  matchMedia('(max-width: 720px)').addEventListener?.('change', () => { if (lastActiveId) setActive(lastActiveId); });
  $('nav').onclick = async e => {
    if (e.target.closest('[data-mob-more]')) return bukaMobMore();
    const b = e.target.closest('[data-go]');
    if (!b || (me.role === 'admin' && !(await izinPindah()))) return;
    tutupMobMore();
    (me.role === 'admin' || me.role === 'wali' ? goAdmin : goSiswa)(b.dataset.go);
  };
  let dariPop = false;
  function catatNav(st, ganti) {
    if (dariPop) return;
    try {
      const cur = history.state;
      if (!ganti && cur && JSON.stringify(cur) === JSON.stringify(st)) return;
      history[ganti ? 'replaceState' : 'pushState'](st, '', '#' + (st.v || 'home'));
    } catch (e) {}
  }
  window.addEventListener('popstate', async e => {
    if (document.body.classList.contains('cetak-absen')) { laTutupPrint(); return; }
    const dlgs = [...document.querySelectorAll('dialog[open]')].filter(d => d.id !== 'dlgSesi');
    if (dlgs.length) { dlgs[dlgs.length - 1].close(); return; }
    if (!me || me.role === 'belum_terdaftar') return;
    if (me.role === 'admin' && !(await izinPindah())) { catatNav(history.state || { r: 'a', v: 'pHome' }); return; }
    const st = e.state;
    dariPop = true;
    try {
      if (me.role === 'admin' || me.role === 'wali') {
        if (st && st.v === 'pRekap' && st.id) await openRekap(st.id);
        else if (st && st.v === 'pProfil' && st.nis) await bukaProfil(st.nis);
        else goAdmin((st && st.v) || (me.role === 'wali' ? 'pLapor' : 'pHome'));
      } else {
        goSiswa((st && st.v) || 'sHome');
      }
    } finally { dariPop = false; }
  });

  const greet = () => { const j = Number(new Date().toLocaleString('en-GB', { timeZone: 'Asia/Jakarta', hour: '2-digit', hour12: false })) % 24; return j < 11 ? 'Selamat pagi' : j < 15 ? 'Selamat siang' : j < 18 ? 'Selamat sore' : 'Selamat malam'; };
  const avg = a => a.length ? Math.round(a.reduce((x, y) => x + y, 0) / a.length * 10) / 10 : null;
  // Centang "nilai otomatis AI" hanya muncul untuk tugas yang mengumpulkan file (AI menilai file-nya).
  function syncAiForm() { [['t', 'tBentuk'], ['e', 'eBentuk']].forEach(([p, b]) => { const ok = ['file', 'link+file'].indexOf($(b).value) >= 0; $(p + 'AiWrap').hidden = !ok; if (!ok) $(p + 'Ai').checked = false; }); }
  $('tBentuk').addEventListener('change', syncAiForm); $('eBentuk').addEventListener('change', syncAiForm);
  // Jenis penilaian dan nilai akhir (sama dengan hitungAkhir_ di server): rata-rata dari komponen yang ada = tugas, sumatif, STS, SAS.
  const JENIS_NAMA = { penugasan: 'Tugas', sumatif: 'Sumatif', sts: 'STS', sas: 'SAS' };
  // Filter jenis tugas (Tugas, Sumatif, STS, SAS): chip hanya muncul kalau daftar memuat lebih dari satu jenis
  let fjSiswa = 'semua', fjAdmin = 'semua', tugasAdmin = [];
  const jenisDari = t => t.jenis || 'penugasan';
  function fjBar(arr, aktif, atribut) {
    const n = {}; arr.forEach(t => { n[jenisDari(t)] = (n[jenisDari(t)] || 0) + 1; });
    const ada = Object.keys(JENIS_NAMA).filter(j => n[j]);
    if (ada.length < 2) return '';
    return '<div class="seg" role="group" aria-label="Filter jenis tugas" style="flex-wrap:wrap">' + [['semua', 'Semua', arr.length]].concat(ada.map(j => [j, JENIS_NAMA[j], n[j]]))
      .map(x => `<button type="button" class="small${aktif === x[0] ? '' : ' ghost'}" data-${atribut}="${x[0]}" aria-pressed="${aktif === x[0]}">${x[1]} <span style="opacity:.7">${x[2]}</span></button>`).join('') + '</div>';
  }
  const jenisTag = j => j && j !== 'penugasan' && JENIS_NAMA[j] ? ` <span class="tag me">${JENIS_NAMA[j]}</span>` : '';
  const ATURAN_DEF = { kkm: 75, tugas: 25, sumatif: 25, sts: 25, sas: 25 };
  const aturanMapel = m => ({ ...ATURAN_DEF, ...((aturanNilai && aturanNilai[m]) || {}) });
  function hitungAkhir(items, bobot) { // items = [{ jenis, nilai }], bobot opsional = { tugas, sumatif, sts, sas }
    const per = { penugasan: [], sumatif: [], sts: [], sas: [] };
    items.forEach(i => { const j = i.jenis || 'penugasan'; if (typeof i.nilai === 'number' && per[j]) per[j].push(i.nilai); });
    const m = a => a.length ? a.reduce((x, y) => x + y, 0) / a.length : null, r = { tugas: m(per.penugasan), sumatif: m(per.sumatif), sts: m(per.sts), sas: m(per.sas) };
    let akhir = null;
    if (bobot) {
      let sumV = 0, sumW = 0;
      ['tugas', 'sumatif', 'sts', 'sas'].forEach(c => { const w = Number(bobot[c]); if (r[c] !== null && isFinite(w) && w > 0) { sumV += r[c] * w; sumW += w; } });
      if (sumW > 0) akhir = sumV / sumW;
    }
    if (akhir === null) { const ada = Object.values(r).filter(x => x !== null); akhir = m(ada); }
    const r1 = x => x === null ? null : Math.round(x * 10) / 10;
    return { komp: { tugas: r1(r.tugas), sumatif: r1(r.sumatif), sts: r1(r.sts), sas: r1(r.sas) }, akhir: r1(akhir) };
  }
  const KOMP_NAMA = [['tugas', 'Tugas'], ['sumatif', 'Sumatif'], ['sts', 'STS'], ['sas', 'SAS']];
  const kompChips = k => KOMP_NAMA.filter(([c]) => k[c] !== null).map(([c, n]) => `<span class="chip">${n} <b>${k[c]}</b></span>`).join('');
  const item = (atas, judul, bawah, kanan) => `<div class="item"><div class="grow"><div class="muted">${atas}</div><div class="t">${judul}</div>${bawah || ''}</div>${kanan || ''}</div>`;

  function goSiswa(id, sorot) {
    if (panelAktif === 'sTugas' && id !== 'sTugas') tandaiDilihat('tugas'); // yang sudah dibuka tidak lagi bertanda baru
    if (panelAktif === 'sNilai' && id !== 'sNilai') tandaiDilihat('nilai');
    panelAktif = id;
    ['sHome', 'sTugas', 'sNilai', 'sHadir', 'sKelas', 'sLapKelas', 'kBlock'].forEach(p => $(p).hidden = p !== id);
    if (id === 'sHadir') loadHadir();
    if (id === 'sKelas') loadKelas('sKelasBody');
    if (id === 'sLapKelas') loadLapKelas('sLapKelasBody');
    setActive(id); catatNav({ r: 's', v: id }); window.scrollTo(0, 0); anim($(id));
    if (sorot) { const el = $('sList').querySelector(`[data-id="${CSS.escape(sorot)}"]`); if (el) { el.scrollIntoView({ block: 'start' }); el.classList.add('flash'); } }
  }
  $('sDash').onclick = e => {
    if (e.target.closest('[data-wrapped-go]')) { window.location.href = 'ranking.html'; return; }
    if (e.target.dataset.retry) { tugasSiswa = []; return loadTugasSiswa(); }
    const b = e.target.closest('[data-go]'); if (b) goSiswa(b.dataset.go, b.dataset.sorot);
  };
  function wrappedCardHtml() {
    if (!wrappedInfo || !wrappedInfo.aktif || !wrappedInfo.ada || !me || (me.role !== 'siswa' && me.role !== 'ketua')) return '';
    return `<div class="wrap-banner"><div class="wb-left"><div class="wb-ava"><img src="kak-zidan-klik.webp" alt="Kak Zidane"></div><div><span class="wb-pill">${esc(wrappedInfo.subjudul || 'Semester Ganjil')}</span><div class="wb-title">Rapor Wrapped ${esc(wrappedInfo.kelas || '')} Sudah Terbuka</div><div class="wb-sub">Intip peringkat kelas, mapel andalan, dan kartu Story kamu.</div></div></div><button class="wb-btn" type="button" data-wrapped-go="1">Cek peringkat</button></div>`;
  }
  function wrappedCekPopup() {
    if (!wrappedInfo || !wrappedInfo.aktif || !wrappedInfo.ada || !me || (me.role !== 'siswa' && me.role !== 'ketua') || me.punyaKredensial === false) return;
    const key = 'wrapped_pop_' + (me.nis || me.email || '');
    try { if (sessionStorage.getItem(key) === '1') return; } catch (e) {}
    if (document.querySelector('dialog[open]')) return; // tunggu dialog lain (mis. pengumuman) ditutup dulu
    try { sessionStorage.setItem(key, '1'); } catch (e) {}
    $('dlgWrapped').showModal();
  }
  function wrappedSyncSiswa() {
    if (!me || (me.role !== 'siswa' && me.role !== 'ketua')) return;
    if (tugasSiswa.length || $('sDash').innerHTML) drawDashSiswa();
    setTimeout(wrappedCekPopup, 550);
  }
  const wpBuka = () => { $('dlgWrapped').close(); window.location.href = 'ranking.html'; };
  $('wpGo').onclick = e => { e.stopPropagation(); wpBuka(); };
  $('wpPoster').onclick = wpBuka;
  $('wpX').onclick = () => $('dlgWrapped').close();
  $('dlgWrapped').addEventListener('click', e => { if (e.target === $('dlgWrapped')) $('dlgWrapped').close(); });
  $('sNilaiBody').onclick = e => {
    const b = e.target.closest('[data-go]'); if (b) goSiswa(b.dataset.go, b.dataset.sorot);
  };

  function drawDashSiswa() {
    const bannerWrapped = wrappedCardHtml();
    const bannerSurat = suratBelum > 0 ? `<div class="panel"><div class="row"><div><strong>Upload surat sakit</strong><div class="late">${suratBelum} hari tercatat sakit, tapi suratnya belum diupload.</div></div><button class="small" data-go="sKelas">Upload</button></div></div>` : '';
    const kartuRekap = bisaBantuTugas(me) ? '<div class="panel"><div class="row"><div><strong>Rekap kelas</strong><div class="muted">Lihat siapa yang belum kumpul dan bantu teman yang kendala.</div></div><button class="small" data-go="kBlock">Buka</button></div></div>' : '';
    if (!tugasSiswa.length) { $('sDash').innerHTML = bannerWrapped + bannerSurat + kartuRekap + '<div class="panel"><strong>Belum ada tugas.</strong><br><span class="muted">Tugas dari guru akan muncul di sini.</span></div>'; return; }
    const by = { belum: [], menunggu: [], terkumpul: [], dinilai: [] };
    tugasSiswa.forEach(t => by[statusOf(t)].push(t));
    const nilaiT = tugasSiswa.filter(t => t.kumpul && t.kumpul.kunci && typeof t.kumpul.nilai === 'number');
    const akMapel = akhirPerMapel();
    const mapelKurang = Object.keys(akMapel).filter(m => akMapel[m].akhir !== null && akMapel[m].akhir < aturanMapel(m).kkm);
    const tugasKurang = nilaiT.filter(t => t.kumpul.nilai < aturanMapel(t.mapel).kkm);
    const rata = avg(Object.values(akMapel).map(x => x.akhir).filter(x => x !== null)); // rata-rata nilai akhir semua mapel
    const bannerNilaiKurang = (mapelKurang.length || tugasKurang.length)
      ? `<div class="panel bad"><div class="row"><div><strong class="due-soon">Ada nilai yang belum tuntas, segera perbaiki</strong><div class="muted">${[mapelKurang.length ? `${mapelKurang.length} mapel di bawah KKM` : '', tugasKurang.length ? `${tugasKurang.length} tugas/ujian kurang dari KKM` : ''].filter(Boolean).join(', ')}. Buka menu Nilai untuk mulai perbaikan.</div></div><button class="small danger solid" data-go="sNilai">Perbaiki nilai</button></div></div>` : '';
    const stat = (n, l, go, cls) => `<button class="stat${cls ? ' ' + cls : ''}" data-go="${go}"><div class="n">${n}</div><div class="l">${l}</div></button>`;
    const segera = [...by.belum].sort((a, b) => new Date(a.deadline) - new Date(b.deadline));
    const rows = segera.slice(0, 3).map(t => {
      const lewat = new Date(t.deadline) < Date.now(), dekat = lewat || new Date(t.deadline) - Date.now() < 864e5;
      return item(esc(t.mapel), esc(t.judul), `<div class="${dekat ? 'due-soon' : 'muted'}">${t.kumpul && t.kumpul.revisi && !t.kumpul.revisi.dikirim ? 'Perlu revisi, ' : ''}${rel(t.deadline)}</div>`, `<button class="small" data-go="sTugas" data-sorot="${esc(t.id)}">Kumpulkan</button>`);
    }).join('');
    const baru = [...nilaiT].sort(desc).slice(0, 3).map(t => {
      const kkm = aturanMapel(t.mapel).kkm, kr = t.kumpul.nilai < kkm;
      return item(esc(t.mapel), esc(t.judul), kr ? `<div class="due-soon" style="font-size:.85rem">Di bawah ${kkm}, segera perbaiki dan hubungi guru mapel</div>` : '', `<div class="nilai-pill${kr ? ' bad' : ''}">${esc(t.kumpul.nilai)}</div>`);
    }).join('');
    const mp = {};
    tugasSiswa.forEach(t => {
      const m = mp[t.mapel] = mp[t.mapel] || { total: 0, kumpul: 0, nil: [] };
      if (t.bentuk !== 'nilai') { m.total++; if (t.kumpul) m.kumpul++; }
      if (t.kumpul && t.kumpul.kunci && typeof t.kumpul.nilai === 'number') m.nil.push(t.kumpul.nilai);
    });
    const prog = Object.keys(mp).sort().map(n => { const m = mp[n], p = m.total ? Math.round(m.kumpul / m.total * 100) : 0, r = avg(m.nil);
      return `<div class="item"><div class="grow"><div class="t">${esc(n)}</div><div class="muted">${m.total ? `${m.kumpul} dari ${m.total} tugas dikumpulkan` : 'Dinilai langsung oleh guru'}${r !== null ? `, rata-rata nilai ${r}` : ''}</div>${m.total ? `<div class="meter"><i style="width:${p}%"></i></div>` : ''}</div></div>`; }).join('');
    const rataLabel = rata !== null && rata >= 75 && mapelKurang.length
      ? `rata-rata · ${mapelKurang.length} mapel < KKM`
      : 'rata-rata nilai akhir';
    $('sDash').innerHTML = `<div class="stats s3">${stat(by.belum.length, 'perlu dikumpulkan', 'sTugas', by.belum.length > 0 ? 'hot' : '')}${stat(by.terkumpul.length + by.menunggu.length, 'menunggu nilai', 'sTugas')}${stat(rata === null ? '–' : rata, rataLabel, 'sNilai', rata !== null && rata < 75 ? 'bad' : '')}</div>`
      + bannerNilaiKurang + bannerSurat
      + `<div class="dash-bento"><div class="dash-col">`
      + `<div class="panel"><h2>Segera dikumpulkan</h2>${rows || '<p class="muted">Semua tugas sudah beres.</p>'}${segera.length > 3 ? `<button class="ghost small" style="margin-top:var(--space-sm)" data-go="sTugas">Lihat semua (${segera.length})</button>` : ''}</div>`
      + bannerWrapped
      + `<div class="panel"><h2>Progres per mapel</h2>${prog}</div>`
      + `</div><div class="dash-col">`
      + kartuRekap
      + `<div class="panel"><h2>Nilai terbaru</h2>${baru || '<p class="muted">Belum ada nilai.</p>'}</div>`
      + `</div></div>`;
    M.content($('sDash'));
  }

  function akhirPerMapel() { // nilai akhir per mapel dari nilai yang sudah dirilis (pakai bobot mapel bila diatur guru)
    const g = {};
    tugasSiswa.filter(t => t.kumpul && t.kumpul.kunci && typeof t.kumpul.nilai === 'number').forEach(t => (g[t.mapel] = g[t.mapel] || []).push({ jenis: t.jenis, nilai: t.kumpul.nilai }));
    const o = {}; Object.keys(g).forEach(m => { o[m] = hitungAkhir(g[m], aturanMapel(m)); }); return o;
  }
  function drawNilaiSiswa() {
    const g = {}, ak = akhirPerMapel(), nowMs = Date.now();
    // Sertakan tugas yang sudah dinilai DAN tugas yang belum dikumpulkan padahal sudah lewat deadline (tampil merah '-' dengan tombol Kumpulkan Tugas)
    tugasSiswa.filter(t => {
      const dinilai = t.kumpul && t.kumpul.kunci && typeof t.kumpul.nilai === 'number';
      const lewatBelum = t.bentuk !== 'nilai' && !t.kumpul && t.deadline && new Date(t.deadline).getTime() < nowMs;
      return dinilai || lewatBelum;
    }).sort(desc).forEach(t => (g[t.mapel] = g[t.mapel] || []).push(t));
    const nama = Object.keys(g).sort();
    $('sNilaiBody').innerHTML = nama.length ? '<div class="cards-grid">' + nama.map(m => {
      const at = aturanMapel(m), a = ak[m] ? ak[m].akhir : null, tuntas = a !== null && a >= at.kkm, kurangAkhir = a !== null && !tuntas;
      const warnAkhir = kurangAkhir ? `<div class="banner warn" style="margin:8px 0 10px"><strong class="due-soon">Nilai akhir di bawah KKM (${at.kkm})</strong><div>Klik tombol <strong>Perbaiki Nilai</strong> pada item yang merah di bawah ini.</div></div>` : '';
      return `<div class="panel${kurangAkhir ? ' bad' : ''}"><div class="row"><h2>${esc(m)}</h2><span class="muted">nilai akhir <strong${kurangAkhir ? ' class="due-soon"' : ''}>${a ?? '–'}</strong>${a !== null ? ` <span class="tag ${tuntas ? 'ok' : 'bad'}">${tuntas ? 'Tuntas' : 'Di bawah KKM ' + at.kkm}</span>` : ''}</span></div>${warnAkhir}${ak[m] ? `<div class="sum" style="margin:0 0 6px">${kompChips(ak[m].komp)}</div>` : ''}`
        + g[m].map(t => {
          const dinilai = t.kumpul && t.kumpul.kunci && typeof t.kumpul.nilai === 'number';
          if (!dinilai) {
            // Tugas belum kumpul lewat deadline: tanda '-' merah, aksi = Kumpulkan tugas (bukan perbaikan nilai)
            const sub = `<div class="due-soon" style="font-size:.875rem">Belum dikumpulkan (lewat deadline ${fmt(t.deadline)}).</div>`
              + `<div style="margin-top:6px;display:flex;gap:6px;flex-wrap:wrap"><button class="small danger solid" type="button" data-go="sTugas" data-sorot="${esc(t.id)}">Kumpulkan tugas</button><button class="ghost small" type="button" data-ask-ai="${esc(t.id)}">Bingung? Tanya Kak Zidan AI</button></div>`;
            return item(jenisTag(t.jenis) + ' <span class="tag bad">Belum kumpul</span>', esc(t.judul), sub, `<div class="nilai-pill bad">–</div>`);
          }
          const kr = t.kumpul.nilai < at.kkm;
          const rmKir = t.remedial && t.remedial.kiriman;
          const remTuntas = !!(rmKir && (rmKir.status === 'lolos_ai' || rmKir.status === 'sah'));
          const remHtml = remAksiHtml(t, at.kkm);
          const aiBtn = kr ? `<div class="ai-hint-note" style="margin-top:8px"><span>Bingung cara perbaikan nilai ini?</span><button type="button" class="link-ai" data-ask-ai="${esc(t.id)}">Tanya Kak Zidan AI</button></div>` : '';
          const sub = (kr ? `<div class="due-soon" style="font-size:.875rem">Nilai kurang dari KKM (${at.kkm}).</div>` : '')
            + (t.kumpul.catatanGuru ? `<div class="muted">${esc(t.kumpul.catatanGuru)}</div>` : '')
            + remHtml + aiBtn;
          return item((baru.nilai.has(t.id) ? '<span class="tag baru">Baru</span>' : '') + jenisTag(t.jenis) + (kr ? ' <span class="tag bad">Perlu perbaikan</span>' : remTuntas ? ' <span class="tag ok">Remedial tuntas</span>' : ''), esc(t.judul), sub, `<div class="nilai-pill${kr ? ' bad' : ''}">${esc(t.kumpul.nilai)}</div>`);
        }).join('') + '</div>';
    }).join('') + '</div>'
      : '<div class="panel"><strong>Belum ada nilai.</strong><br><span class="muted">Nilai akan muncul di sini setelah guru menilai.</span></div>';
    M.content($('sNilaiBody'));
  }

  const lalu = iso => rel(iso).replace(/^lewat (.*)$/, '$1 lalu');
  function cadanganPanel(c) {
    if (!c) return '';
    const tua = !c.terakhir || Date.now() - new Date(c.terakhir) > 48 * 36e5;
    const jadwal = c.terjadwal === true ? 'Otomatis setiap hari sekitar pukul 02.00 WIB.' : c.terjadwal === false ? 'Belum terjadwal otomatis. Jalankan pasangCadangan di Apps Script.' : '';
    return `<div class="panel"><div class="row"><div class="grow"><h2 style="margin-bottom:4px">Cadangan data</h2>
      <div class="${tua || c.galat ? 'due-soon' : 'muted'}">${c.terakhir ? 'Cadangan terakhir: ' + lalu(c.terakhir) + '.' : 'Belum ada cadangan.'}</div>
      <div class="muted">${jadwal}</div>${c.galat ? `<div class="due-soon">Gagal terakhir: ${esc(c.galat)}</div>` : ''}</div>
      <button class="ghost small" data-cadang="1">Cadangkan sekarang</button></div></div>`;
  }
  const sistemPanel = () => `<div class="panel"><div class="row"><div class="grow"><h2 style="margin-bottom:4px">Kesehatan sistem</h2><div class="muted">Periksa sheet, izin Drive, cadangan, dan versi.</div></div><button class="ghost small" data-cek="1">Periksa sekarang</button></div><div id="aCekHasil" style="margin-top:8px"></div></div>`;
  const tutupBukuPanel = () => `<div class="panel"><div class="row"><div class="grow"><h2 style="margin-bottom:4px">Tutup buku</h2><div class="muted">Ganti semester, naik kelas, dan lihat riwayat nilai.</div></div><button class="ghost small" data-tb="1">Buka</button></div></div>`;
  async function muatRingkasRemedialAdmin() {
    if (!me || me.role !== 'admin') return;
    try {
      const r = await api('remedialDaftarAdmin');
      const menunggu = (r.kiriman || []).filter(x => x.status === 'menunggu').length;
      remPendingCount = menunggu;
      const setDot = el => {
        if (!el) return;
        let d = el.querySelector('.ndot');
        if (menunggu > 0) {
          if (!d) { d = document.createElement('span'); d.className = 'ndot'; el.appendChild(d); }
          d.textContent = menunggu > 99 ? '99+' : String(menunggu);
        } else if (d) { d.remove(); }
      };
      setDot(document.querySelector('#nav [data-go="pRemedial"]'));
      setDot($('btnMobMore'));
      const box = $('aRemRingkas');
      if (box) {
        box.innerHTML = menunggu > 0
          ? `<div class="panel"><div class="row"><div><strong>Remedial menunggu verifikasi</strong><div class="due-soon">${menunggu} kiriman remedial siswa perlu dicek.</div></div><button type="button" class="small" data-go="pRemedial">Periksa (${menunggu})</button></div></div>`
          : '';
      }
    } catch (e) {}
  }
  async function loadDash() {
    $('aHello').textContent = greet() + '!';
    $('aDate').textContent = new Date().toLocaleDateString('id-ID', { timeZone: 'Asia/Jakarta', weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
    if (!$('aDash').innerHTML) $('aDash').innerHTML = skBerisi(skStats(4) + `<div class="grid2">${skPanel(3)}${skPanel(3)}</div>` + skPanel(3));
    let r;
    try { r = await api('listTugas', { cadangan: true }); opsi = r; if (r.aturanNilai) aturanNilai = r.aturanNilai; if (r.wrapped) wrappedInfo = r.wrapped; } catch (e) { $('aDash').innerHTML = galat(e.message, 'dash'); return; }
    $('aVersi').innerHTML = (r.versi || 'lama') !== VERSI_WEB ? `<div class="banner warn" style="max-width:40rem"><strong>Versi halaman dan server tidak sama.</strong><div>Halaman ${esc(VERSI_WEB)}, server ${esc(r.versi || 'lama')}. Pastikan Code.gs sudah di-deploy sebagai versi baru (Manage deployments, Edit, New version) dan index.html sudah diupload.</div></div>` : '';
    const now = Date.now();
    const aktif = r.tugas.filter(t => new Date(t.deadline) > now && t.bentuk !== 'nilai').sort((a, b) => new Date(a.deadline) - new Date(b.deadline));
    const perlu = r.tugas.filter(t => t.belumDinilai > 0).sort((a, b) => b.belumDinilai - a.belumDinilai);
    const totalPerlu = perlu.reduce((x, t) => x + t.belumDinilai, 0), pct = r.siswaTotal ? Math.round(r.siswaTerhubung / r.siswaTotal * 100) : 0;
    const stat = (n, l, go, hot) => `<button class="stat${hot ? ' hot' : ''}" data-go="${go}"><div class="n">${n}</div><div class="l">${l}</div></button>`;
    muatRingkasKelasAdmin();
    muatRingkasRemedialAdmin();
    if (!r.tugas.length) { $('aDash').innerHTML = '<div id="aRemRingkas"></div><div id="aKelasRingkas"></div><div class="panel"><h2>Mulai dari tugas pertama</h2><p class="muted">Belum ada tugas. Buat satu, pilih mapel dan kelas tujuan, lalu siswa bisa langsung mengumpulkan.</p></div>'
      + `<div class="stats">${stat(`${r.siswaTerhubung}/${r.siswaTotal}`, `${pct}% akun siswa terhubung`, 'pSiswa')}</div>`
      + `<details class="panel sistem"><summary>Cadangan dan kesehatan sistem</summary>${cadanganPanel(r.cadangan)}${sistemPanel()}${tutupBukuPanel()}</details>`; return; }
    const perluH = perlu.slice(0, 5).map(t => item(`${esc(t.mapel)} (${esc(t.kelas.join(', '))})`, esc(t.judul), '', `<button class="small" data-open="${esc(t.id)}">Nilai (${t.belumDinilai})</button>`)).join('');
    const aktifH = aktif.slice(0, 4).map(t => { const p = t.total ? Math.round(t.kumpul / t.total * 100) : 0;
      return `<div class="item"><div class="grow"><div class="muted">${esc(t.mapel)} (${esc(t.kelas.join(', '))})${jenisTag(t.jenis)}</div><div class="t">${esc(t.judul)}</div><div class="muted">${rel(t.deadline)}, ${t.kumpul} dari ${t.total} sudah kumpul</div><div class="meter"><i style="width:${p}%"></i></div></div><button class="ghost small" data-open="${esc(t.id)}">Buka</button></div>`; }).join('');
    const kelasH = r.perKelas.map(k => { const p = k.total ? Math.round(k.terhubung / k.total * 100) : 0;
      return `<button type="button" class="item item-btn" data-siswa-kelas="${esc(k.kelas)}"><div class="grow"><div class="row"><span class="t">${esc(k.kelas)}</span><span class="muted">${k.terhubung}/${k.total}</span></div><div class="meter"><i style="width:${p}%"></i></div></div></button>`; }).join('');
    $('aDash').innerHTML = `<div class="stats s3">${stat(totalPerlu, 'perlu dinilai', 'pTugas', totalPerlu > 0)}${stat(aktif.length, 'tugas aktif', 'pTugas')}${stat(pct + '%', 'akun terhubung', 'pSiswa')}</div>`
      + `<div class="dash-bento"><div class="dash-col">`
      + `<div id="aRemRingkas"></div>`
      + `<div class="panel"><div class="row" style="margin-bottom:8px"><h2 style="margin:0">Perlu dinilai</h2><button class="ghost small" type="button" data-nilai-ai="1">Nilai AI sekarang</button></div>${perluH || '<p class="muted">Semua pengumpulan sudah dinilai.</p>'}</div>`
      + `<div class="panel"><h2>Deadline terdekat</h2>${aktifH || '<p class="muted">Tidak ada tugas dengan deadline berjalan.</p>'}</div>`
      + `<div id="aKelasRingkas"></div>`
      + `</div><div class="dash-col">`
      + `<div class="panel"><h2>Akun terhubung per kelas</h2>${kelasH}</div>`
      + `<div class="panel"><div class="row"><div><h2 style="margin:0">Rapor Wrapped: Cek Peringkat</h2><div class="muted" style="margin-top:4px;display:flex;align-items:center;gap:6px;flex-wrap:wrap"><span>${esc((wrappedInfo && wrappedInfo.kelas) || 'X DKV 4')}, ${esc((wrappedInfo && wrappedInfo.subjudul) || 'Semester Ganjil')}</span><span class="tag${wrappedInfo && wrappedInfo.aktif ? ' ok' : ''}">${wrappedInfo && wrappedInfo.aktif ? 'Aktif untuk siswa' : 'Nonaktif (terkunci)'}</span></div></div><div style="display:flex;gap:6px;flex-wrap:wrap"><button class="${wrappedInfo && wrappedInfo.aktif ? 'ghost ' : ''}small" type="button" data-wrapped-toggle="1">${wrappedInfo && wrappedInfo.aktif ? 'Matikan rilis' : 'Aktifkan untuk siswa'}</button><button class="ghost small" type="button" data-wrapped-preview="1">Pratinjau</button></div></div><p class="muted" style="margin:8px 0 0;font-size:.86rem">Saat aktif, siswa X DKV 4 melihat pop-up Rapor Wrapped untuk cek nilai rapor pribadi &amp; peringkat (hanya nama Top 3 yang tampil). Guru bisa pratinjau semua 34 siswa kapan saja meski status nonaktif.</p></div>`
      + `<div class="panel"><div class="row"><h2 style="margin:0">Laporan kelas (cetak PDF)</h2><button class="small" type="button" data-go="pLapor">Buka</button></div><p class="muted" style="margin:8px 0 0">Laporan resmi bulanan atau per semester (absensi &amp; surat, keuangan kas, piket, keamanan, catatan) lengkap dengan Tutup Buku Bulanan siap cetak untuk rapat dan orang tua.</p></div>`
      + `<details class="panel sistem"><summary>Cadangan dan kesehatan sistem</summary>${cadanganPanel(r.cadangan)}${sistemPanel()}${tutupBukuPanel()}</details>`
      + `</div></div>`;
    M.content($('aDash'));
  }
  $('aDash').onclick = async e => {
    if (e.target.closest('[data-tb]')) return tbBuka('semester');
    if (e.target.closest('[data-wrapped-preview]')) { window.location.href = 'ranking.html'; return; }
    const wt = e.target.closest('[data-wrapped-toggle]');
    if (wt) {
      const targetAktif = !(wrappedInfo && wrappedInfo.aktif);
      wt.disabled = true; wt.textContent = 'Menyimpan…';
      try {
        const res = await api('wrappedSet', { aktif: targetAktif });
        if (wrappedInfo) wrappedInfo.aktif = !!res.aktif;
        toast(res.aktif ? 'Rapor Wrapped dibuka untuk siswa X DKV 4.' : 'Rapor Wrapped dimatikan (terkunci untuk siswa).');
      } catch (err) { msg('adminMsg', err.message); }
      return loadDash();
    }
    if (e.target.dataset.retry) { $('aDash').innerHTML = ''; return loadDash(); }
    const ck = e.target.closest('[data-cek]');
    if (ck) {
      ck.disabled = true; ck.textContent = 'Memeriksa…';
      try {
        const r = await api('cekSistem'), nama = { ok: 'Baik', peringatan: 'Perhatian', gagal: 'Perlu diperbaiki' };
        if (r.versi !== VERSI_WEB) r.hasil.push({ nama: 'Versi', status: 'gagal', detail: `Halaman ${VERSI_WEB}, server ${r.versi}. Deploy ulang Code.gs atau upload index.html yang terbaru.` });
        $('aCekHasil').innerHTML = r.hasil.map(x => item('', esc(x.nama), `<div class="${x.status === 'gagal' ? 'late' : 'muted'}">${esc(x.detail)}</div>`, `<span class="tag">${nama[x.status]}</span>`)).join('');
      } catch (err) { msg('adminMsg', err.message); }
      ck.disabled = false; ck.textContent = 'Periksa lagi'; return;
    }
    const na = e.target.closest('[data-nilai-ai]');
    if (na) {
      if (!(await konfirmasi('Jalankan penilaian AI otomatis untuk semua pengumpulan file yang masih menunggu? Proses ini bisa berlangsung hingga beberapa menit.', { ya: 'Mulai nilai AI' }))) return;
      na.disabled = true; na.textContent = 'Menilai AI…';
      try {
        const r = await api('nilaiAiSekarang', {}, { timeout: 270000 });
        const h = r.hasil || {};
        if (h.berhenti === 'nonaktif') toast('Nilai AI otomatis belum aktif. Jalankan pasangNilaiAi di Apps Script.');
        else if (!h.calon) toast('Tidak ada pengumpulan yang menunggu nilai AI.');
        else toast(`Nilai AI selesai: ${h.ok || 0} dinilai${h.gagal ? `, ${h.gagal} gagal` : ''}${h.antre ? `, sisa ${h.antre} antre` : ''}${h.berhenti ? ` (${h.berhenti})` : ''}.`);
      } catch (err) { msg('adminMsg', err.message); }
      return loadDash();
    }
    const skBtn = e.target.closest('[data-siswa-kelas]');
    if (skBtn) {
      const kTarget = skBtn.dataset.siswaKelas;
      await goAdmin('pSiswa');
      if ([...$('aKelas').options].some(o => o.value === kTarget)) { $('aKelas').value = kTarget; drawTable(); }
      return;
    }
    const cd = e.target.closest('[data-cadang]');
    if (cd) {
      cd.disabled = true; cd.textContent = 'Mencadangkan…';
      try { await api('cadangSekarang'); toast('Cadangan dibuat.'); } catch (err) { msg('adminMsg', err.message); }
      return loadDash();
    }
    const b = e.target.closest('[data-go],[data-open],[data-baru]'); if (!b) return;
    if (b.dataset.open) return openRekap(b.dataset.open);
    if (b.dataset.ktab) kelasTab = b.dataset.ktab;
    goAdmin(b.dataset.go || 'pTugas');
    if (b.dataset.baru) { $('fBaru').hidden = false; M.reveal($('fBaru')); $('tJudul').focus(); }
  };

  /* ---------------- Pengumuman ---------------- */
  const imgCache = {};
  const fmtTgl = iso => new Date(iso).toLocaleDateString('id-ID', { timeZone: 'Asia/Jakarta', day: 'numeric', month: 'short', year: 'numeric' });
  function gambarUrl(id) {
    if (!imgCache[id]) imgCache[id] = api('gambarPengumuman', { id }).then(r => r.dataUrl).catch(e => { delete imgCache[id]; throw e; });
    return imgCache[id];
  }
  function isiGambar(root) { // gambar dimuat belakangan supaya teks langsung tampil
    root.querySelectorAll('img[data-gid]').forEach(async im => {
      try { im.src = await gambarUrl(im.dataset.gid); im.hidden = false; im.parentElement.classList.remove('load'); }
      catch (e) {
        if (im.parentElement && im.parentElement.classList.contains('peng-media-full')) {
          im.parentElement.classList.remove('load'); im.remove();
        } else if (im.parentElement) {
          im.parentElement.remove();
        }
      }
    });
  }
  const imgBox = p => p.adaGambar ? `<div class="imgbox load"><img data-gid="${esc(p.id)}" alt="${esc(p.judul)}" hidden></div>` : '';
  document.addEventListener('click', e => {
    const im = e.target.closest('img[data-gid]'); if (!im || !im.src) return;
    $('dlgImgEl').src = im.src; $('dlgImgEl').alt = im.alt; $('dlgImg').showModal();
  });
  $('dlgImgClose').onclick = () => $('dlgImg').close();

  const CTA_DEF_LABEL = {
    'app:sTugas': 'Buka menu Tugas',
    'app:sNilai': 'Cek Nilai & Remedial',
    'app:sKelas': 'Buka Kelasku',
    'app:sHadir': 'Cek Kehadiran',
    'app:wrapped': 'Buka Rapor Wrapped',
    'app:panduan': 'Tonton Panduan',
    url: 'Buka tautan'
  };
  const ctaLabelUntuk = p => {
    const k = p && p.ctaTujuan ? String(p.ctaTujuan).trim() : '';
    if (!k) return '';
    const custom = p && p.ctaLabel ? String(p.ctaLabel).trim() : '';
    if (custom) return custom;
    return CTA_DEF_LABEL[k] || CTA_DEF_LABEL.url;
  };
  const ctaRingkasLabel = p => {
    const k = p && p.ctaTujuan ? String(p.ctaTujuan).trim() : '';
    if (!k) return '';
    return ctaLabelUntuk(p);
  };

  // Pengumuman tampil sebagai popup poster penuh gaya Shopee / Rapor Wrapped saat siswa membuka web.
  // - Pengumuman disematkan (sematkan = true): muncul 1x per sesi browser tiap buka web.
  // - Pengumuman biasa: muncul sekali sampai ditutup siswa.
  // Semua pengumuman aktif tetap bisa dibuka ulang kapan saja lewat ikon lonceng di header.
  let pengList = [], pengSeen = new Set(), pengSess = new Set(), pengTampil = [], pengIdx = 0, pengModePreview = false;
  const seenKey = () => 'peng_seen_' + (me ? (me.nis || me.email || '') : '');
  const sessKey = () => 'peng_sess_' + (me ? (me.nis || me.email || '') : '');
  function muatSeen() {
    try { pengSeen = new Set(JSON.parse(localStorage.getItem(seenKey()) || '[]')); } catch (e) { pengSeen = new Set(); }
    try { pengSess = new Set(JSON.parse(sessionStorage.getItem(sessKey()) || '[]')); } catch (e) { pengSess = new Set(); }
  }
  function simpanSeen() {
    try { localStorage.setItem(seenKey(), JSON.stringify([...pengSeen].filter(id => pengList.some(p => p.id === id)))); } catch (e) {}
    try { sessionStorage.setItem(sessKey(), JSON.stringify([...pengSess].filter(id => pengList.some(p => p.id === id)))); } catch (e) {}
  }
  const pengBelumTampil = p => p.sematkan ? !pengSess.has(p.id) : !pengSeen.has(p.id);
  function updBell() {
    const baru = pengList.filter(pengBelumTampil).length;
    $('btnBell').hidden = !pengList.length; $('btnBell').classList.toggle('ada', baru > 0); $('bellN').hidden = !baru; $('bellN').textContent = baru;
  }

  function pengSlideHtml(p, idx, total) {
    const badge = p.sematkan ? 'Pengumuman Utama' : 'Pengumuman';
    const tglTxt = p.dibuat ? fmtTgl(p.dibuat) : 'Hari ini';
    const hasImg = Boolean(p.adaGambar || p._previewSrc);
    const hasIsi = Boolean(p.isi && String(p.isi).trim());
    const hasCta = Boolean(p.ctaTujuan);
    const isLast = idx >= total - 1;
    const btnText = hasCta ? ctaLabelUntuk(p) : (isLast ? 'Oke, mengerti' : `Berikutnya (${idx + 1}/${total})`);
    const imgMarkup = p._previewSrc
      ? `<img src="${esc(p._previewSrc)}" alt="${esc(p.judul || 'Poster pengumuman')}" data-peng-zoom="1">`
      : `<img data-gid="${esc(p.id)}" alt="${esc(p.judul || 'Poster pengumuman')}" hidden>`;

    // Mode 1: Poster murni (tanpa teks isi) — tampilan penuh bersih tanpa menutupi artwork poster, seperti #dlgWrapped / Shopee
    if (hasImg && !hasIsi) {
      return `<article class="peng-poster-card is-poster-only">
        <div class="peng-media-full${p._previewSrc ? '' : ' load'}">
          ${imgMarkup}
          <div class="peng-cta-overlay">
            <button type="button" class="peng-cta" data-peng-cta="1">${esc(btnText)}</button>
            <span class="peng-subcap">${esc(p.judul || 'Pengumuman')} · ${esc(tglTxt)}</span>
          </div>
        </div>
      </article>`;
    }

    // Mode 2: Poster + Teks ATAU Mode 3: Kartu Editorial Poster Gelap (tanpa gambar)
    return `<article class="peng-poster-card${hasImg ? ' is-hybrid' : ' is-text-poster'}">
      ${hasImg ? `<div class="peng-media-top${p._previewSrc ? '' : ' load'}">${imgMarkup}<span class="peng-float-badge${p.sematkan ? ' is-pin' : ''}">${esc(badge)}</span></div>` : ''}
      <div class="peng-card-body">
        ${!hasImg ? `<div class="peng-card-meta"><span class="peng-pill${p.sematkan ? ' is-pin' : ''}">${esc(badge)}</span><span class="peng-date">${esc(tglTxt)}</span></div>` : `<div class="peng-card-meta"><span class="peng-date">${esc(tglTxt)}</span></div>`}
        <h2 class="peng-card-title">${esc(p.judul || 'Pengumuman')}</h2>
        ${hasIsi ? `<div class="peng-card-isi isi">${esc(p.isi)}</div>` : ''}
      </div>
      <div class="peng-card-foot">
        <button type="button" class="peng-cta" data-peng-cta="1">${esc(btnText)}</button>
        ${p.sampai ? `<span class="peng-subcap">Berlaku sampai ${esc(fmtTgl(p.sampai))}</span>` : ''}
      </div>
    </article>`;
  }

  function renderPengSlide() {
    const total = pengTampil.length;
    if (!total) return;
    if (pengIdx < 0) pengIdx = 0;
    if (pengIdx >= total) pengIdx = total - 1;
    const p = pengTampil[pengIdx];
    $('pengHead').textContent = p.judul ? `Pengumuman: ${p.judul}` : 'Pengumuman';
    $('pengBody').innerHTML = pengSlideHtml(p, pengIdx, total);
    isiGambar($('pengBody'));
    const pager = $('pengPager');
    if (pager) {
      pager.hidden = total <= 1;
      if (total > 1) {
        $('pengCount').textContent = `${pengIdx + 1}/${total}`;
        $('pengPrev').disabled = pengIdx <= 0;
        $('pengNext').disabled = pengIdx >= total - 1;
        $('pengDots').innerHTML = pengTampil.map((_, i) => `<i${i === pengIdx ? ' class="on"' : ''}></i>`).join('');
      }
    }
    if (!pengModePreview && p.id) {
      if (p.sematkan) pengSess.add(p.id);
      else pengSeen.add(p.id);
      simpanSeen();
      updBell();
    }
    if (hasGsap()) {
      const card = $('pengBody').querySelector('.peng-poster-card');
      if (card) gsap.fromTo(card, { opacity: 0, scale: 0.96, y: 10 }, { opacity: 1, scale: 1, y: 0, duration: 0.24, ease: 'power3.out', clearProps: 'transform,opacity' });
    }
  }

  function tandaiPengTerbaca() {
    if (pengModePreview) return;
    pengTampil.forEach(x => { if (x.sematkan) pengSess.add(x.id); else pengSeen.add(x.id); });
    simpanSeen();
    updBell();
  }
  function tutupPeng() {
    tandaiPengTerbaca();
    $('dlgPeng').close();
  }

  function jalankanCtaPeng(p) {
    const tujuan = p && p.ctaTujuan ? String(p.ctaTujuan).trim() : '';
    if (!tujuan) {
      if (pengIdx < pengTampil.length - 1) { pengIdx++; renderPengSlide(); return; }
      tutupPeng();
      return;
    }
    if (pengModePreview) {
      $('dlgPeng').close();
      toast(`Pratinjau tombol: "${ctaLabelUntuk(p)}" → ${tujuan}`);
      return;
    }
    tutupPeng();
    if (tujuan === 'app:wrapped') { window.location.href = 'ranking.html'; return; }
    if (tujuan === 'app:panduan') { window.open('panduan.html', '_blank', 'noopener,noreferrer'); return; }
    if (tujuan.indexOf('app:') === 0) {
      const targetView = tujuan.slice(4);
      if (me && (me.role === 'siswa' || me.role === 'ketua')) {
        if (targetView === 'sKelas' && !me.modulKelas) { goSiswa('sHadir'); return; }
        goSiswa(targetView);
      }
      return;
    }
    const u = safeUrl(tujuan);
    if (u) window.open(u, '_blank', 'noopener,noreferrer');
  }

  function bukaPeng(semua) {
    pengModePreview = false;
    pengTampil = semua ? pengList : pengList.filter(pengBelumTampil);
    if (!pengTampil.length) return;
    pengIdx = 0;
    renderPengSlide();
    $('dlgPeng').showModal();
    const cta = $('pengBody').querySelector('.peng-cta');
    if (cta) cta.focus();
  }

  function bukaPengPratinjau(itemPeng) {
    pengModePreview = true;
    pengTampil = [itemPeng];
    pengIdx = 0;
    renderPengSlide();
    $('dlgPeng').showModal();
    const cta = $('pengBody').querySelector('.peng-cta');
    if (cta) cta.focus();
  }

  $('pengPrev').onclick = () => { if (pengIdx > 0) { pengIdx--; renderPengSlide(); } };
  $('pengNext').onclick = () => { if (pengIdx < pengTampil.length - 1) { pengIdx++; renderPengSlide(); } };
  $('pengBody').onclick = e => {
    const cta = e.target.closest('[data-peng-cta]');
    if (cta) { e.stopPropagation(); jalankanCtaPeng(pengTampil[pengIdx]); return; }
    const zm = e.target.closest('img[data-peng-zoom]');
    if (zm && zm.src) { $('dlgImgEl').src = zm.src; $('dlgImgEl').alt = zm.alt || ''; $('dlgImg').showModal(); }
  };
  // Swipe kiri/kanan pada HP untuk berganti slide pengumuman
  (() => {
    let sx = 0, sy = 0;
    $('pengBody').addEventListener('touchstart', e => {
      if (!e.touches || !e.touches.length) return;
      sx = e.touches[0].clientX; sy = e.touches[0].clientY;
    }, { passive: true });
    $('pengBody').addEventListener('touchend', e => {
      if (pengTampil.length <= 1 || !e.changedTouches || !e.changedTouches.length) return;
      const dx = e.changedTouches[0].clientX - sx, dy = e.changedTouches[0].clientY - sy;
      if (Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(dy) * 1.2) {
        if (dx < 0 && pengIdx < pengTampil.length - 1) { pengIdx++; renderPengSlide(); }
        else if (dx > 0 && pengIdx > 0) { pengIdx--; renderPengSlide(); }
      }
    }, { passive: true });
  })();
  $('dlgPeng').addEventListener('keydown', e => {
    if (pengTampil.length <= 1) return;
    if (e.key === 'ArrowRight' && pengIdx < pengTampil.length - 1) { e.preventDefault(); pengIdx++; renderPengSlide(); }
    else if (e.key === 'ArrowLeft' && pengIdx > 0) { e.preventDefault(); pengIdx--; renderPengSlide(); }
  });
  $('dlgPeng').addEventListener('close', () => {
    if (!pengModePreview) {
      pengTampil.forEach(p => { if (p.sematkan) pengSess.add(p.id); else pengSeen.add(p.id); });
      simpanSeen(); updBell(); setTimeout(wrappedCekPopup, 350);
    }
    pengModePreview = false;
  }); // berlaku untuk X, tombol CTA, Esc, dan klik di luar
  $('pengX').onclick = () => $('dlgPeng').close();
  $('dlgPeng').addEventListener('click', e => { if (e.target === $('dlgPeng')) $('dlgPeng').close(); });
  $('btnBell').onclick = async () => { if (me && me.role === 'admin') { if (await izinPindah()) goAdmin('pInfo'); return; } bukaPeng(true); };
  async function loadPengumumanSiswa() {
    let r; try { r = await api('pengumumanSaya'); } catch (e) { return; } // pengumuman bukan fitur kritis: gagal diam-diam
    pengList = r.pengumuman || []; muatSeen(); updBell(); bukaPeng(false);
  }

  // gambar dikecilkan di browser (maks 1280x1800px, JPEG) supaya poster tetap tajam tapi ringan di HP siswa dan hemat Drive
  async function kecilkan(file, lebarMaks = 1280, tinggiMaks = 1800, batas = 1.4e6) {
    const url = URL.createObjectURL(file);
    try {
      const img = await new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => no(new Error('gambar_rusak')); i.src = url; });
      const r = Math.min(1, lebarMaks / img.width, tinggiMaks / img.height), c = document.createElement('canvas');
      c.width = Math.max(1, Math.round(img.width * r)); c.height = Math.max(1, Math.round(img.height * r));
      const x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); x.drawImage(img, 0, 0, c.width, c.height);
      let out = '';
      for (const q of [0.86, 0.76, 0.64, 0.52]) { out = c.toDataURL('image/jpeg', q); if (out.length < batas) break; }
      return out;
    } finally { URL.revokeObjectURL(url); }
  }
  let iData = null, infoList = [], iEditId = null;
  function syncInfoCtaUi() {
    if (!$('iCtaJenis')) return;
    const v = $('iCtaJenis').value;
    if ($('iCtaExtra')) $('iCtaExtra').hidden = !v;
    if ($('iCtaUrlWrap')) $('iCtaUrlWrap').hidden = v !== 'url';
    if ($('iCtaLabel')) $('iCtaLabel').placeholder = 'Contoh: ' + (CTA_DEF_LABEL[v] || 'Cek sekarang');
  }
  if ($('iCtaJenis')) $('iCtaJenis').onchange = syncInfoCtaUi;
  function bacaCtaForm() {
    const jenis = $('iCtaJenis') ? $('iCtaJenis').value : '';
    if (!jenis) return { ctaLabel: '', ctaTujuan: '' };
    let tujuan = jenis;
    if (jenis === 'url') {
      let u = ($('iCtaUrl') ? $('iCtaUrl').value.trim() : '');
      if (u && !/^https?:\/\//i.test(u)) u = 'https://' + u;
      tujuan = u;
    }
    const label = $('iCtaLabel') ? $('iCtaLabel').value.trim() : '';
    return { ctaLabel: label, ctaTujuan: tujuan };
  }
  function resetFormInfo() {
    iEditId = null; iData = null;
    ['iJudul', 'iIsi', 'iSampai', 'iGambar', 'iCtaLabel', 'iCtaUrl'].forEach(i => { if ($(i)) $(i).value = ''; });
    if ($('iCtaJenis')) $('iCtaJenis').value = '';
    syncInfoCtaUi();
    $('iPin').checked = false; $('iPrev').hidden = true; $('iPrev').removeAttribute('src');
    $('iHapusImg').checked = false; $('iHapusImgWrap').hidden = true;
    $('iFormHead').textContent = 'Pengumuman baru'; $('btnSimpanInfo').textContent = 'Terbitkan'; $('btnBatalInfo').hidden = true;
    const semua = $('iKelas').querySelector('[value=semua]');
    if (semua) { semua.checked = true; $('iKelas').querySelectorAll('input:not([value=semua])').forEach(i => { i.checked = false; }); }
  }
  $('iGambar').onchange = async e => {
    const f = e.target.files[0]; iData = null; if (!f) { if (!iEditId) $('iPrev').hidden = true; return; }
    try { const u = await kecilkan(f); iData = u.split(',')[1]; $('iPrev').src = u; $('iPrev').hidden = false; $('iHapusImg').checked = false; }
    catch (err) { e.target.value = ''; toast('Gambar tidak bisa dibaca. Coba file lain (JPG atau PNG).', true); }
  };
  $('iKelas').onchange = e => { // "Semua kelas" dan kelas tertentu saling meniadakan
    const semua = $('iKelas').querySelector('[value=semua]');
    if (e.target === semua) { if (semua.checked) $('iKelas').querySelectorAll('input:not([value=semua])').forEach(i => { i.checked = false; }); }
    else if (e.target.checked) semua.checked = false;
  };
  $('btnInfoBaru').onclick = () => { if (iEditId) { resetFormInfo(); $('fInfo').hidden = false; M.reveal($('fInfo')); $('iJudul').focus(); return; } $('fInfo').hidden = !$('fInfo').hidden; if (!$('fInfo').hidden) { M.reveal($('fInfo')); $('iJudul').focus(); } };
  $('btnBatalInfo').onclick = () => { resetFormInfo(); $('fInfo').hidden = true; };
  if ($('btnPrevInfo')) {
    $('btnPrevInfo').onclick = () => {
      const judul = $('iJudul').value.trim(), isi = $('iIsi').value.trim();
      const adaPrev = !$('iPrev').hidden && $('iPrev').getAttribute('src') && !$('iHapusImg').checked;
      if (!judul && !isi && !adaPrev) return toast('Isi judul, pesan, atau pilih poster dulu untuk melihat pratinjau.', true);
      const { ctaLabel, ctaTujuan } = bacaCtaForm();
      if ($('iCtaJenis') && $('iCtaJenis').value === 'url' && !safeUrl(ctaTujuan)) { toast('Isi link tujuan yang valid (diawali https://) dulu.', true); $('iCtaUrl').focus(); return; }
      bukaPengPratinjau({
        id: '__preview__',
        judul: judul || 'Pratinjau Pengumuman',
        isi,
        dibuat: new Date().toISOString(),
        sampai: $('iSampai').value ? $('iSampai').value + 'T23:59:59+07:00' : null,
        sematkan: $('iPin').checked,
        adaGambar: adaPrev,
        _previewSrc: adaPrev ? $('iPrev').src : '',
        ctaLabel,
        ctaTujuan
      });
    };
  }

  const admCard = p => `<div class="panel peng${p.sematkan ? ' pin' : ''}">${imgBox(p)}
    <div class="row"><span><span class="tag${p.sematkan ? ' me' : ''}">${p.sematkan ? 'Popup Utama (Tiap Sesi)' : 'Pengumuman'}</span>${p.ctaTujuan ? ` <span class="tag">Tombol: ${esc(ctaRingkasLabel(p))}</span>` : ''}${p.sampai && new Date(p.sampai) < Date.now() ? ' <span class="tag">Berakhir</span>' : ''}</span><span style="display:flex;gap:6px;flex-wrap:wrap"><button type="button" class="ghost small" data-preview="${esc(p.id)}">Pratinjau</button><button type="button" class="ghost small" data-edit="${esc(p.id)}">Edit</button><button type="button" class="ghost small" data-bagi="${esc(p.id)}">Bagikan</button><button type="button" class="ghost small danger" data-hapus="${esc(p.id)}">Hapus</button></span></div>
    <h3>${esc(p.judul)}</h3>${p.isi ? `<p class="isi">${esc(p.isi)}</p>` : ''}
    <p class="muted">${p.kelas.indexOf('semua') >= 0 ? 'Semua kelas' : esc(p.kelas.join(', '))} · dibuat ${fmtTgl(p.dibuat)} · ${p.sampai ? 'tampil sampai ' + fmtTgl(p.sampai) : 'tanpa batas waktu'}</p></div>`;

  async function loadInfo() {
    if (!$('iList').innerHTML) $('iList').innerHTML = skBerisi(skKartu(2));
    let r; try { r = await api('listPengumuman'); } catch (e) { $('iList').innerHTML = ''; return msg('adminMsg', e.message); }
    infoList = r.pengumuman;
    $('iKelas').innerHTML = '<label class="chk"><input type="checkbox" value="semua" checked> Semua kelas</label>'
      + r.kelas.map(k => `<label class="chk"><input type="checkbox" value="${esc(k)}"> ${esc(k)}</label>`).join('');
    $('iList').innerHTML = r.pengumuman.length ? '<div class="cards-grid">' + r.pengumuman.map(admCard).join('') + '</div>' : '<p class="muted">Belum ada pengumuman. Klik "+ Pengumuman baru" untuk membuat yang pertama.</p>';
    isiGambar($('iList'));
    M.content($('iList'));
  }
  $('btnSimpanInfo').onclick = async () => {
    const { ctaLabel, ctaTujuan } = bacaCtaForm();
    if ($('iCtaJenis') && $('iCtaJenis').value === 'url' && !safeUrl(ctaTujuan)) {
      toast('Link tujuan harus diawali http:// atau https://', true);
      if ($('iCtaUrl')) $('iCtaUrl').focus();
      return;
    }
    const b = $('btnSimpanInfo'), editing = !!iEditId; b.disabled = true; b.textContent = iData ? 'Mengunggah…' : editing ? 'Menyimpan…' : 'Menerbitkan…';
    try {
      const payload = { judul: $('iJudul').value, isi: $('iIsi').value, sampai: $('iSampai').value, sematkan: $('iPin').checked,
        ctaLabel, ctaTujuan,
        kelas: [...document.querySelectorAll('#iKelas input:checked')].map(i => i.value), gambar: iData ? { data: iData } : null };
      if (editing) {
        payload.id = iEditId; payload.hapusGambar = $('iHapusImg').checked;
        await api('editPengumuman', payload);
        if (iData || payload.hapusGambar) delete imgCache[iEditId];
        resetFormInfo(); $('fInfo').hidden = true;
        await loadInfo(); toast('Pengumuman diperbarui.');
      } else {
        await api('buatPengumuman', payload);
        const snapI = { judul: $('iJudul').value.trim(), isi: $('iIsi').value.trim() };
        resetFormInfo(); $('fInfo').hidden = true;
        await loadInfo(); toast('Pengumuman diterbitkan.'); bagikan('Pengumuman terbit. Bagikan ke WhatsApp?', pesanInfo(snapI));
      }
    } catch (e) { msg('adminMsg', e.message); }
    b.disabled = false; b.textContent = iEditId ? 'Simpan perubahan' : 'Terbitkan';
  };
  $('iList').onclick = async e => {
    if (e.target.dataset.preview) {
      const p = infoList.find(x => x.id === e.target.dataset.preview);
      if (p) bukaPengPratinjau(p);
      return;
    }
    if (e.target.dataset.edit) {
      const p = infoList.find(x => x.id === e.target.dataset.edit); if (!p) return;
      resetFormInfo(); iEditId = p.id;
      $('iFormHead').textContent = 'Edit pengumuman'; $('btnSimpanInfo').textContent = 'Simpan perubahan'; $('btnBatalInfo').hidden = false;
      $('iJudul').value = p.judul || ''; $('iIsi').value = p.isi || ''; $('iPin').checked = !!p.sematkan;
      $('iSampai').value = p.sampai ? new Date(p.sampai).toLocaleDateString('sv-SE', { timeZone: 'Asia/Jakarta' }) : '';
      if ($('iCtaJenis')) {
        const t = p.ctaTujuan || '';
        if (!t) $('iCtaJenis').value = '';
        else if (t.indexOf('app:') === 0 && [...$('iCtaJenis').options].some(o => o.value === t)) $('iCtaJenis').value = t;
        else { $('iCtaJenis').value = 'url'; if ($('iCtaUrl')) $('iCtaUrl').value = t; }
        if ($('iCtaLabel')) $('iCtaLabel').value = p.ctaLabel || '';
        syncInfoCtaUi();
      }
      const semua = p.kelas.indexOf('semua') >= 0;
      $('iKelas').querySelectorAll('input').forEach(cb => { cb.checked = cb.value === 'semua' ? semua : (!semua && p.kelas.indexOf(cb.value) >= 0); });
      if (p.adaGambar) {
        $('iHapusImgWrap').hidden = false;
        gambarUrl(p.id).then(u => { if (iEditId === p.id && !iData) { $('iPrev').src = u; $('iPrev').hidden = false; } }).catch(() => {});
      }
      $('fInfo').hidden = false; $('fInfo').scrollIntoView({ behavior: 'smooth', block: 'start' }); $('iJudul').focus(); return;
    }
    if (e.target.dataset.bagi) { const p = infoList.find(x => x.id === e.target.dataset.bagi); if (p) bagikan('Bagikan pengumuman ke WhatsApp', pesanInfo(p)); return; }
    const id = e.target.dataset.hapus; if (!id || !(await konfirmasi('Hapus pengumuman ini? Tidak bisa dibatalkan.', { ya: 'Hapus', bahaya: true }))) return;
    try { await api('hapusPengumuman', { id }); if (iEditId === id) { resetFormInfo(); $('fInfo').hidden = true; } await loadInfo(); toast('Pengumuman dihapus.'); } catch (err) { msg('adminMsg', err.message); }
  };

  /* ---------------- Bagikan ke WhatsApp ---------------- */
  // Aplikasi tidak mengirim WhatsApp otomatis. Tombol ini menyiapkan teks lalu membuka WhatsApp, guru tinggal memilih grup dan mengirim.
  const appUrl = () => location.origin + location.pathname;
  const pesanTugas = t => `*Tugas baru: ${t.judul}*\n${t.mapel} · ${t.kelas.join(', ')}\nDeadline: ${fmt(t.deadline)}${t.deskripsi ? '\n\n' + t.deskripsi : ''}\n\nKumpulkan di: ${appUrl()}`;
  const pesanInfo = p => `*Pengumuman: ${p.judul}*${p.isi ? '\n\n' + p.isi : '\n\n(Ada gambar, lihat di aplikasi)'}\n\nBuka aplikasi: ${appUrl()}`;
  function pesanIngat(t, rows) {
    const per = {}; rows.filter(s => !s.kumpul).forEach(s => (per[s.kelas] = per[s.kelas] || []).push(s.nama));
    const kelas = Object.keys(per).sort();
    if (!kelas.length) return null;
    return `*Pengingat tugas: ${t.judul}*\nDeadline: ${fmt(t.deadline)}\n\nBelum mengumpulkan:\n` + kelas.map(k => `*${k}*\n` + per[k].map((n, i) => `${i + 1}. ${n}`).join('\n')).join('\n\n') + `\n\nKumpulkan di: ${appUrl()}`;
  }
  function bagikan(judul, teks) { $('shareTitle').textContent = judul; $('shareText').value = teks; $('dlgShare').showModal(); }
  $('shareWa').onclick = () => window.open('https://wa.me/?text=' + encodeURIComponent($('shareText').value), '_blank', 'noopener');
  $('shareCopy').onclick = async () => { await salin($('shareText').value); toast('Teks disalin.'); };
  $('shareClose').onclick = () => $('dlgShare').close();
  const pesanNilai = t => `*Nilai tugas sudah keluar: ${t.judul}*\n${t.mapel} · ${t.kelas.join(', ')}\n\nBuka aplikasi untuk melihat nilai dan catatan dari guru: ${appUrl()}`;
  $('btnRilis').onclick = async () => {
    const rilis = !curTugas.rilis, ai = curRows.filter(s => s.aiBelum).length, belum = curRows.filter(s => s.kumpul && !s.kunci && !s.aiBelum).length;
    const pesan = [ai ? `${ai} nilai masih dari AI dan belum kamu periksa. Nilai itu ikut dirilis apa adanya.` : '', belum ? `Masih ada ${belum} pengumpulan yang belum dinilai.` : ''].filter(Boolean).join('\n');
    if (rilis && pesan && !(await konfirmasi(pesan + '\n\nTetap rilis nilai yang sudah ada?', { ya: 'Tetap rilis' }))) return;
    try {
      await api('rilisNilai', { id: rekapId, rilis }); await openRekap(rekapId);
      toast(rilis ? 'Nilai dirilis ke siswa.' : 'Nilai disembunyikan dari siswa.');
      if (rilis) bagikan('Nilai dirilis. Umumkan ke kelas?', pesanNilai(curTugas));
    } catch (e) { msg('adminMsg', e.message); }
  };
  $('btnBagi').onclick = () => bagikan('Bagikan tugas ke WhatsApp', pesanTugas(curTugas));
  $('btnIngat').onclick = () => {
    const p = pesanIngat(curTugas, curRows);
    if (!p) return toast('Semua siswa sudah mengumpulkan.');
    bagikan('Ingatkan yang belum kumpul', p);
  };

