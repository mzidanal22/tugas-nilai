  /* ---------------- Notifikasi push (Chrome/Android; server: Firebase Cloud Messaging) ---------------- */
  // Butuh FIREBASE (config web app) dan VAPID_KEY di config.js, FCM_SERVICE_ACCOUNT di server, dan firebase-messaging-sw.js di folder yang sama.
  const FB_VER = '10.14.1';
  const pushCfgAda = () => !!(CFG.FIREBASE && CFG.FIREBASE.projectId && CFG.VAPID_KEY);
  const pushDidukung = () => 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window;
  const pushKunci = e => 'pushTok_' + String(e || '').toLowerCase();
  const pushLokal = e => { try { return localStorage.getItem(pushKunci(e)) || ''; } catch (x) { return ''; } };
  const pushSimpan = (e, v) => { try { v ? localStorage.setItem(pushKunci(e), v) : localStorage.removeItem(pushKunci(e)); } catch (x) {} };
  const pushMuatJs = src => new Promise((ok, no) => { const el = document.createElement('script'); el.src = src; el.onload = ok; el.onerror = () => no(new Error('Pustaka notifikasi gagal dimuat. Cek internet lalu coba lagi.')); document.head.appendChild(el); });
  async function pushAmbilToken() {
    if (!window.firebase) { await pushMuatJs(`https://www.gstatic.com/firebasejs/${FB_VER}/firebase-app-compat.js`); await pushMuatJs(`https://www.gstatic.com/firebasejs/${FB_VER}/firebase-messaging-compat.js`); }
    if (!firebase.apps.length) firebase.initializeApp(CFG.FIREBASE);
    const reg = await navigator.serviceWorker.register('firebase-messaging-sw.js', { scope: './fcm-push/' }); // lingkup terpisah supaya tidak bentrok dengan sw.js
    return firebase.messaging().getToken({ vapidKey: CFG.VAPID_KEY, serviceWorkerRegistration: reg });
  }
  const pushPerangkat = () => String(navigator.platform || 'Chrome').slice(0, 40);
  async function pushAktifkan() {
    if (Notification.permission === 'denied') throw new Error('Notifikasi diblokir untuk situs ini. Di Chrome: ketuk ikon gembok di address bar, lalu Izin, lalu Notifikasi, lalu Izinkan.');
    const izin = Notification.permission === 'granted' ? 'granted' : await Notification.requestPermission();
    if (izin !== 'granted') throw new Error('Izin notifikasi tidak diberikan.');
    const tok = await pushAmbilToken(); if (!tok) throw new Error('Gagal mendapatkan token notifikasi dari Firebase.');
    await api('pushDaftar', { fcm: tok, perangkat: pushPerangkat() });
    pushSimpan(me.email, tok); return tok;
  }
  async function pushMatikan() {
    const t = pushLokal(me.email); pushSimpan(me.email, '');
    if (t) { try { await api('pushCabut', { fcm: t }); } catch (x) {} }
    try { if (window.firebase && firebase.apps.length) await firebase.messaging().deleteToken(); } catch (x) {}
  }
  let pushSudahSinkron = false;
  async function pushSinkron() { // diam-diam, sekali per muat halaman: token bisa berganti, dan sesudah keluar token di server sudah dicabut
    if (pushSudahSinkron || !me || !pushDidukung() || !pushCfgAda() || Notification.permission !== 'granted' || !pushLokal(me.email)) return;
    pushSudahSinkron = true;
    try { const tok = await pushAmbilToken(); if (tok) { await api('pushDaftar', { fcm: tok, perangkat: pushPerangkat() }); pushSimpan(me.email, tok); } } catch (x) {}
  }
  async function pushCabutSaatKeluar() { const t = me && pushLokal(me.email); if (t) { try { await api('pushCabut', { fcm: t }); } catch (x) {} } } // tanda lokal dibiarkan: masuk lagi dengan akun yang sama mendaftarkan ulang otomatis
  async function pushBannerTampil() {
    const b = $('pushBanner'); b.hidden = true;
    if (!me || (me.role !== 'siswa' && me.role !== 'ketua') || !pushDidukung() || !pushCfgAda() || Notification.permission !== 'default') return;
    try { if (Number(localStorage.getItem('pushNanti') || 0) > Date.now()) return; } catch (x) {}
    try { if (!(await api('pushStatus')).siap) return; } catch (x) { return; }
    b.hidden = false;
  }
  $('pushBannerNanti').onclick = () => { try { localStorage.setItem('pushNanti', String(Date.now() + 7 * 864e5)); } catch (x) {} $('pushBanner').hidden = true; };
  $('pushBannerYa').onclick = async () => {
    const t = $('pushBannerYa'); t.disabled = true;
    try { await pushAktifkan(); $('pushBanner').hidden = true; toast('Notifikasi aktif di perangkat ini.'); }
    catch (e) { toast(e.message || 'Gagal mengaktifkan notifikasi.', true); }
    t.disabled = false;
  };
  async function pushIsiBaris() { // baris "Notifikasi" di dialog Info akun
    const w = $('iaPushWrap'); if (!w) return;
    const kv = (v, ket) => `<div class="kv"><span class="k">Notifikasi</span><span>${v}</span></div>` + (ket ? `<p class="muted" style="margin:0 0 8px;font-size:.82rem">${ket}</p>` : '');
    const admin = me && me.role === 'admin';
    if (!pushCfgAda()) { w.innerHTML = admin ? kv('<span class="tag warn">Belum disiapkan</span>', 'Isi FIREBASE dan VAPID_KEY di config.js (lihat PANDUAN-PUSH.md).') : ''; return; }
    if (!pushDidukung()) { w.innerHTML = kv('<span class="tag bad">Tidak didukung</span>', 'Pakai Chrome terbaru. Di iPhone, tambahkan aplikasi ke Layar Utama dulu.'); return; }
    let st; try { st = await api('pushStatus'); } catch (x) { return; }
    if (!st.siap) { w.innerHTML = admin ? kv('<span class="tag warn">Server belum siap</span>', 'Isi script property FCM_SERVICE_ACCOUNT (lihat PANDUAN-PUSH.md).') : ''; return; }
    const blok = Notification.permission === 'denied', aktif = Notification.permission === 'granted' && !!pushLokal(me.email);
    w.innerHTML = kv(`<span class="tag ${aktif ? 'ok' : 'bad'}">${blok ? 'Diblokir' : aktif ? 'Aktif' : 'Mati'}</span>` + (blok ? '' : ` <button type="button" class="ghost small" id="iaPush" data-aktif="${aktif ? 'ya' : 'tidak'}">${aktif ? 'Matikan' : 'Aktifkan'}</button>`),
      blok ? 'Izinkan lagi lewat ikon gembok di address bar Chrome, lalu muat ulang.' : 'Pengingat deadline, tugas baru, nilai keluar, dan pengumuman. Berlaku di perangkat ini saja.');
  }

  /* ---------------- Info akun: bantu memeriksa HP yang bermasalah tanpa console ---------------- */
  // Pengingat email tugas: siswa bisa mematikan atau menyalakan sendiri (server: pengingatSet)
  const pengingatBaris = aktif => `<div id="iaPengWrap"><div class="kv"><span class="k">Pengingat email</span><span><span class="tag ${aktif ? 'ok' : 'bad'}">${aktif ? 'Aktif' : 'Mati'}</span> <button type="button" class="ghost small" id="iaPeng" data-aktif="${aktif ? 'ya' : 'tidak'}">${aktif ? 'Matikan' : 'Aktifkan'}</button></span></div>`
    + `<p class="muted" style="margin:0 0 8px;font-size:.82rem">Email dikirim pukul 16.00 untuk tugas yang deadline-nya besok dan pukul 06.00 untuk yang deadline-nya hari ini, hanya kalau kamu belum mengumpulkan.</p></div>`;
  $('iaIsi').onclick = async e => {
    const pb = e.target.closest('#iaPush');
    if (pb) { pb.disabled = true; try { if (pb.dataset.aktif === 'ya') { await pushMatikan(); toast('Notifikasi dimatikan di perangkat ini.'); } else { await pushAktifkan(); toast('Notifikasi aktif di perangkat ini.'); } } catch (err) { toast(err.message || 'Gagal.', true); } return pushIsiBaris(); }
    const cb = e.target.closest('#iaCredToggle');
    if (cb) { const f = $('iaCredForm'); if (f) { f.hidden = !f.hidden; cb.textContent = f.hidden ? 'Ubah sandi' : 'Batal'; if (!f.hidden && $('iaCredUser')) $('iaCredUser').focus(); } return; }
    const cs = e.target.closest('#iaCredSimpan');
    if (cs) {
      const errEl = $('iaCredErr'); if (errEl) errEl.textContent = '';
      const u = normUsername($('iaCredUser').value), p = $('iaCredPass').value, p2 = $('iaCredPass2').value;
      if (!validUsername(u)) { if (errEl) errEl.textContent = ERR.username_tidak_valid; $('iaCredUser').focus(); return; }
      if (p.trim().length < 6 || p.length > 72) { if (errEl) errEl.textContent = ERR.password_pendek; $('iaCredPass').focus(); return; }
      if (p !== p2) { if (errEl) errEl.textContent = 'Ulangi password harus sama persis.'; $('iaCredPass2').focus(); return; }
      cs.disabled = true; cs.textContent = 'Menyimpan…';
      try {
        const res = await api('aturKredensial', { username: u, password: p });
        if (res.token && String(token || '').indexOf('zl1.') === 0) simpanTok(res.token, pakaiTokKeep());
        if (res.me) me = res.me;
        toast('Username dan password berhasil diperbarui.');
        $('dlgAkunInfo').close();
      } catch (err) { if (errEl) errEl.textContent = err.message || 'Gagal menyimpan.'; }
      cs.disabled = false; cs.textContent = 'Simpan kredensial';
      return;
    }
    const b = e.target.closest('#iaPeng'); if (!b) return;
    const mau = b.dataset.aktif !== 'ya'; b.disabled = true;
    try { const r = await api('pengingatSet', { aktif: mau }); $('iaPengWrap').outerHTML = pengingatBaris(r.pengingat); toast(r.pengingat ? 'Pengingat email dinyalakan.' : 'Pengingat email dimatikan.'); }
    catch (err) { b.disabled = false; toast(err.message, true); }
  };
  $('avatar').onclick = async () => {
    $('iaIsi').innerHTML = '<p class="muted">Memuat…</p>'; $('dlgAkunInfo').showModal();
    let r = null; try { r = await api('me'); } catch (e) { $('iaIsi').innerHTML = `<p class="late">${esc(e.message || 'Gagal memuat dari server.')}</p>`; return; }
    const m = r.me || {}, baris = (k, v) => `<div class="kv"><span class="k">${k}</span><span>${v}</span></div>`;
    const ya = '<span class="tag ok">Ya</span>', tidak = '<span class="tag bad">Tidak</span>'; setTimeout(pushIsiBaris, 0);
    const credBaris = (m.role === 'siswa' || m.role === 'ketua')
      ? `<div class="kv"><span class="k">Login username</span><span>${m.username ? `<strong>@${esc(m.username)}</strong> ` : '<span class="muted">Belum diatur</span> '}<button type="button" class="ghost small" id="iaCredToggle">Ubah sandi</button></span></div>`
        + `<div id="iaCredForm" class="ia-cred-box" hidden><label for="iaCredUser">Username</label><input id="iaCredUser" name="username" autocomplete="username" autocapitalize="none" spellcheck="false" maxlength="24" value="${esc(m.username || saranUsername(m.nama, m.nis))}">`
        + `<p class="muted hint" id="iaCredHint" aria-live="polite">3 sampai 24 karakter: huruf kecil, angka, titik, atau garis bawah.</p>`
        + `<label for="iaCredPass">Password baru (min. 6 karakter)</label><div class="pwd-wrap"><input id="iaCredPass" name="password" type="password" autocomplete="new-password" minlength="6" maxlength="72"><button type="button" class="ghost small pwd-toggle" data-pwd-for="iaCredPass" aria-label="Tampilkan password" aria-pressed="false">Lihat</button></div>`
        + `<label for="iaCredPass2">Ulangi password baru</label><div class="pwd-wrap"><input id="iaCredPass2" name="password2" type="password" autocomplete="new-password" minlength="6" maxlength="72"><button type="button" class="ghost small pwd-toggle" data-pwd-for="iaCredPass2" aria-label="Tampilkan password" aria-pressed="false">Lihat</button></div>`
        + `<div class="cerr" id="iaCredErr" role="alert"></div><button type="button" class="small" id="iaCredSimpan">Simpan kredensial</button></div>`
      : '';
    const techHtml = `<details class="ia-tech"><summary>Info teknis</summary>`
      + baris('Kelasku aktif', m.modulKelas ? ya : tidak)
      + baris('Kelas aktif', r.kelasModul ? esc(r.kelasModul.map(k => `"${k}"`).join(', ')) : '<span class="late">server belum diperbarui</span>')
      + baris('Versi halaman', esc(VERSI_WEB))
      + baris('Versi server', r.versi ? esc(r.versi) + (r.versi === VERSI_WEB ? '' : ' <span class="tag warn">beda</span>') : '<span class="late">lama (deploy ulang)</span>')
      + `</details>`;
    const pasangBtnHtml = $('btnPasang') && !$('btnPasang').hidden
      ? `<div class="kv"><span class="k">Aplikasi HP</span><span><button type="button" class="ghost small" id="iaPasang">Pasang di layar utama</button></span></div>` : '';
    $('iaIsi').innerHTML = baris('Nama', esc(m.nama || '-'))
      + baris('Peran', esc(m.role === 'ketua' ? 'Ketua kelas' : m.role === 'admin' ? 'Guru & Wali Kelas' : m.role === 'wali' ? 'Wali kelas' : m.role === 'siswa' ? 'Siswa' : (m.role || '-')))
      + (m.nis ? baris('NIS', esc(m.nis)) : '')
      + baris('Kelas', m.kelas ? esc(m.kelas) : '-')
      + ((m.jabatan || []).length ? baris('Jabatan', esc(m.jabatan.map(j => JAB_NAMA[j] || j).join(', '))) : '')
      + credBaris
      + (m.role === 'siswa' || m.role === 'ketua' ? pengingatBaris(m.pengingat !== false) : '')
      + '<div id="iaPushWrap"></div>'
      + pasangBtnHtml
      + techHtml;
    pasangNormUser($('iaCredUser'), $('iaCredHint'));
    if ($('iaPasang')) $('iaPasang').onclick = () => { $('dlgAkunInfo').close(); $('btnPasang').click(); };
  };
  $('iaTutup').onclick = () => $('dlgAkunInfo').close();
  if ($('iaTour')) $('iaTour').onclick = () => { $('dlgAkunInfo').close(); if (typeof tourMulai === 'function' && me) tourMulai(me, true); };
  $('iaMuat').onclick = async () => {
    try { Object.keys(sessionStorage).filter(k => k.indexOf('cache_') === 0).forEach(k => sessionStorage.removeItem(k)); } catch (e) {}
    try { Object.keys(localStorage).filter(k => k.indexOf('cache_') === 0).forEach(k => localStorage.removeItem(k)); } catch (e) {}
    try { if ('serviceWorker' in navigator) (await navigator.serviceWorker.getRegistrations()).forEach(x => x.unregister()); if (window.caches) (await caches.keys()).forEach(k => caches.delete(k)); } catch (e) {}
    location.reload();
  };

  /* ---------------- Impor nilai dari Excel (STS, SAS, nilai ujian) ---------------- */
  // File dibaca di browser (pustaka SheetJS dimuat saat dibutuhkan), dicocokkan ke siswa lewat nama, lalu disimpan lewat
  // buatTugas (bentuk "nilai", kalau belum ada) dan nilaiBanyak. Rilis ke siswa tetap kamu yang menentukan.
  const imMuatXlsx = () => window.XLSX ? Promise.resolve(window.XLSX) : (imMuatXlsx.p = imMuatXlsx.p || new Promise((ok, gagal) => {
    const s = document.createElement('script');
    s.src = 'https://cdn.sheetjs.com/xlsx-0.20.3/package/dist/xlsx.full.min.js';
    s.crossOrigin = 'anonymous';
    s.integrity = 'sha384-EnyY0/GSHQGSxSgMwaIPzSESbqoOLSexfnSMN2AP+39Ckmn92stwABZynq1JyzdT';
    s.onload = () => window.XLSX ? ok(window.XLSX) : gagal(new Error('xlsx')); s.onerror = () => { imMuatXlsx.p = null; gagal(new Error('xlsx')); }; document.head.appendChild(s);
  }));
  const imNorm = s => String(s == null ? '' : s).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, ' ').trim();
  const imAngka = v => { if (v === '' || v == null) return null; const n = typeof v === 'number' ? v : Number(String(v).trim().replace(',', '.')); return isFinite(n) ? n : null; };
  const imSisa = (row, c) => { for (let i = c + 1; i < row.length; i++) { const t = String(row[i] == null ? '' : row[i]).trim(); if (t) return t; } return ''; };
  function imJenisDari(teks) {
    const t = imNorm(teks);
    if (/\b(pts|uts|sts)\b|tengah semester/.test(t)) return { jenis: 'sts', label: /\bpts\b/.test(t) ? 'PTS' : /\buts\b/.test(t) ? 'UTS' : 'STS' };
    if (/\b(pas|uas|sas)\b|akhir semester/.test(t)) return { jenis: 'sas', label: /\bpas\b/.test(t) ? 'PAS' : /\buas\b/.test(t) ? 'UAS' : 'SAS' };
    if (/sumatif/.test(t)) return { jenis: 'sumatif', label: 'Sumatif' };
    return { jenis: 'sts', label: 'STS' };
  }
  // Baca tabel nilai: cari baris judul yang punya kolom "Nama", susun judul kolom bertingkat, kumpulkan baris siswa.
  function imParse(aoa) {
    let h = -1, kn = -1;
    for (let r = 0; r < Math.min(aoa.length, 30) && h < 0; r++) { const c = (aoa[r] || []).findIndex(x => /^nama( siswa| peserta| lengkap)?$/i.test(String(x == null ? '' : x).trim())); if (c >= 0) { h = r; kn = c; } }
    if (h < 0) return null;
    const meta = {};
    for (let r = 0; r < h; r++) { const row = aoa[r] || []; row.forEach((x, c) => { const t = imNorm(x); if (t === 'mata pelajaran' || t === 'mapel') meta.mapel = imSisa(row, c); else if (t === 'kelas') meta.kelas = imSisa(row, c); }); }
    const baris1 = aoa[h] || [], lebar = Math.max(baris1.length, (aoa[h + 1] || []).length), kolom = [];
    // baris berikutnya adalah judul kolom tingkat dua hanya kalau kolom Nama-nya kosong (tabel bertingkat); kalau terisi, itu sudah data siswa
    const baris2 = (String((aoa[h + 1] || [])[kn] == null ? '' : (aoa[h + 1] || [])[kn]).trim() ? [] : (aoa[h + 1] || []));
    let grup = '';
    for (let c = 0; c < lebar; c++) {
      const a = String(baris1[c] == null ? '' : baris1[c]).trim(), b = String(baris2[c] == null ? '' : baris2[c]).trim();
      if (a) grup = a;
      kolom.push({ i: c, label: [b ? grup : a, b].filter(Boolean).join(' ') || ('Kolom ' + (c + 1)), grup: a || (b ? grup : '') });
    }
    const data = [];
    for (let r = h + 1; r < aoa.length; r++) {
      const row = aoa[r] || [], nama = String(row[kn] == null ? '' : row[kn]).trim();
      if (!nama || !/[a-z]/i.test(nama) || /^(rata|jumlah|total|nilai (tertinggi|terendah)|min|max)/i.test(nama)) continue;
      data.push({ nama, row, baris: r + 1 });
    }
    // kolom angka = minimal separuh baris berisi angka; kolom "Katrol" cukup terisi sebagian (hanya siswa yang dikatrol)
    const angka = kolom.filter(k => { if (k.i === kn || /^(no|no\.?|nomor)( peserta| urut)?$/i.test(k.label) || !data.length) return false; const n = data.filter(d => imAngka(d.row[k.i]) !== null).length; return n / data.length >= 0.5 || (/katrol/i.test(k.label) && n >= 1); });
    return { meta, kn, kolom: angka, data };
  }
  // Pencocokan nama: persis, urutan kata beda, kata siswa termuat di nama lain, lalu kemiripan huruf. Selain persis ditandai "perkiraan".
  const imBigram = s => { const t = ' ' + s + ' ', o = {}; for (let i = 0; i < t.length - 1; i++) { const g = t.slice(i, i + 2); o[g] = (o[g] || 0) + 1; } return o; };
  const imDice = (a, b) => { const x = imBigram(a), y = imBigram(b); let ir = 0, jx = 0, jy = 0; for (const k in x) { jx += x[k]; if (y[k]) ir += Math.min(x[k], y[k]); } for (const k in y) jy += y[k]; return jx + jy ? 2 * ir / (jx + jy) : 0; };
  function imCocokkan(namaList, siswa) {
    const pakai = new Set(), hasil = namaList.map(() => ({ nis: null, tipe: '' }));
    const sn = siswa.map(s => ({ nis: s.nis, n: imNorm(s.nama), u: imNorm(s.nama).split(' ').sort().join(' '), t: imNorm(s.nama).split(' ').filter(Boolean) }));
    const ambil = (i, s, tipe) => { hasil[i] = { nis: s.nis, tipe }; pakai.add(s.nis); };
    const en = namaList.map(n => ({ n: imNorm(n), u: imNorm(n).split(' ').sort().join(' '), t: imNorm(n).split(' ').filter(Boolean) }));
    en.forEach((e, i) => { const s = sn.find(x => !pakai.has(x.nis) && x.n === e.n); if (s) ambil(i, s, 'pasti'); });
    en.forEach((e, i) => { if (hasil[i].nis) return; const s = sn.find(x => !pakai.has(x.nis) && x.u === e.u); if (s) ambil(i, s, 'pasti'); });
    en.forEach((e, i) => { if (hasil[i].nis) return; const c = sn.filter(x => !pakai.has(x.nis) && x.t.length >= 2 && e.t.length >= 2 && (x.t.every(k => e.t.indexOf(k) >= 0) || e.t.every(k => x.t.indexOf(k) >= 0))); if (c.length === 1) ambil(i, c[0], 'perkiraan'); });
    en.forEach((e, i) => { if (hasil[i].nis) return; const c = sn.filter(x => !pakai.has(x.nis)).map(x => ({ x, d: imDice(x.n, e.n) })).sort((a, b) => b.d - a.d); if (c.length && c[0].d >= 0.8 && (c.length < 2 || c[0].d - c[1].d >= 0.05)) ambil(i, c[0].x, 'perkiraan'); });
    return hasil;
  }
  // ---- Impor absen harian dari Excel (template dibuat di sini, memakai ulang pembaca Excel dan pencocokan nama impor nilai) ----
  let ai = null;
  const abIso = (y, m, d) => `${y}-${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
  function abTgl(v) { // sel tanggal -> 'yyyy-mm-dd' atau '' (angka serial Excel, 'yyyy-mm-dd', atau 'dd/mm/yyyy')
    let y, m, d;
    if (typeof v === 'number') { if (!(v >= 36526 && v <= 73050)) return ''; const t = new Date(Date.UTC(1899, 11, 30) + Math.floor(v) * 864e5); y = t.getUTCFullYear(); m = t.getUTCMonth() + 1; d = t.getUTCDate(); }
    else { const t = String(v == null ? '' : v).trim(); let k;
      if ((k = t.match(/^(\d{4})-(\d{1,2})-(\d{1,2})(?!\d)/))) { y = +k[1]; m = +k[2]; d = +k[3]; }
      else if ((k = t.match(/^(\d{1,2})[\/.-](\d{1,2})[\/.-](\d{4})$/))) { d = +k[1]; m = +k[2]; y = +k[3]; }
      else return ''; }
    const c = new Date(Date.UTC(y, m - 1, d)); return c.getUTCFullYear() === y && c.getUTCMonth() === m - 1 && c.getUTCDate() === d && y >= 2000 ? abIso(y, m, d) : '';
  }
  const AB_ST = { H: 'H', HADIR: 'H', V: 'H', '✓': 'H', '✔': 'H', S: 'S', SAKIT: 'S', I: 'I', IZIN: 'I', IJIN: 'I', A: 'A', ALPA: 'A', ALPHA: 'A', ALFA: 'A' };
  function abParse(aoa) { // -> { kolom: [{ i, tanggal }], baris: [{ nama, nis, sel }], tak, contoh } atau null
    let hi = -1, cn = -1;
    for (let r = 0; r < Math.min(aoa.length, 30) && hi < 0; r++) for (let c = 0; c < (aoa[r] || []).length; c++) if (imNorm(aoa[r][c]) === 'nama') { hi = r; cn = c; break; }
    if (hi < 0) return null;
    const h = aoa[hi], cnis = h.findIndex(x => ['nis', 'nisn'].indexOf(imNorm(x)) >= 0), kolom = [];
    h.forEach((x, i) => { if (i === cn || i === cnis) return; const t = abTgl(x); if (t) kolom.push({ i, tanggal: t }); });
    if (!kolom.length) return { kolom, baris: [], tak: 0, contoh: [], ganda: [] };
    const ganda = kolom.map(k => k.tanggal).filter((t, i, a) => a.indexOf(t) !== i);
    const baris = []; let tak = 0; const contoh = [];
    for (let r = hi + 1; r < aoa.length; r++) {
      const row = aoa[r] || [], nama = String(row[cn] == null ? '' : row[cn]).trim(); if (!nama) continue;
      const sel = {};
      kolom.forEach(k => { const raw = String(row[k.i] == null ? '' : row[k.i]).trim(); if (!raw) return; const st = AB_ST[raw.toUpperCase()]; if (st) sel[k.tanggal] = st; else { tak++; if (contoh.length < 3 && contoh.indexOf(raw) < 0) contoh.push(raw); } });
      baris.push({ nama, nis: cnis >= 0 ? String(row[cnis] == null ? '' : row[cnis]).trim() : '', sel });
    }
    return { kolom, baris, tak, contoh, ganda };
  }
  function abHariDalam(dari, sampai, sabtu) { const o = []; for (let t = new Date(dari + 'T00:00:00Z'); t <= new Date(sampai + 'T00:00:00Z') && o.length < 400; t = new Date(t.getTime() + 864e5)) { const w = t.getUTCDay(); if (w === 0 || (w === 6 && !sabtu)) continue; o.push(abIso(t.getUTCFullYear(), t.getUTCMonth() + 1, t.getUTCDate())); } return o; }
  function abBuatTemplate(X, kelas, sis, tanggal) {
    const HR = ['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab'];
    const aoa = [[`Absen harian ${kelas}`], ['Isi H = Hadir, S = Sakit, I = Izin, A = Alpa. Kosongkan kalau tidak diketahui. Jangan ubah kolom NIS, Nama, dan baris tanggal.'],
      ['', '', ''].concat(tanggal.map(t => HR[new Date(t + 'T00:00:00Z').getUTCDay()])), ['No', 'NIS', 'Nama'].concat(tanggal)];
    sis.forEach((x, i) => aoa.push([i + 1, x.nis, x.nama]));
    const ws = X.utils.aoa_to_sheet(aoa); ws['!cols'] = [{ wch: 5 }, { wch: 12 }, { wch: 32 }].concat(tanggal.map(() => ({ wch: 11 }))); ws['!freeze'] = { xSplit: 3, ySplit: 4 };
    const wb = X.utils.book_new(); X.utils.book_append_sheet(wb, ws, 'Absensi'); return wb;
  }
  async function abBuka() {
    ai = { sis: [], hasil: null }; $('aiFile').value = ''; $('aiStatus').textContent = ''; $('aiErr').textContent = ''; $('aiIsi').hidden = true; $('aiSimpan').hidden = true;
    const t = hariIni(), y = Number(t.slice(0, 4)), m = Number(t.slice(5, 7));
    $('aiDari').value = `${m >= 7 ? y : y - 1}-07-01`; $('aiSampai').value = t; $('aiDari').max = $('aiSampai').max = t;
    $('dlgAbsImpor').showModal();
    try { ai.sis = (await api('absenKelasHari', { kelas: kelasData.kelas, tanggal: t })).siswa || []; } catch (e) { $('aiErr').textContent = e.message; }
  }
  $('aiUnduh').onclick = async () => {
    $('aiErr').textContent = ''; const dari = $('aiDari').value, sampai = $('aiSampai').value;
    if (!dari || !sampai || dari > sampai) { $('aiErr').textContent = 'Isi rentang tanggal dengan benar (dari tidak boleh setelah sampai).'; return; }
    const tg = abHariDalam(dari, sampai, $('aiSabtu').checked);
    if (!tg.length) { $('aiErr').textContent = 'Tidak ada hari sekolah di rentang itu.'; return; }
    if (tg.length >= 400) { $('aiErr').textContent = 'Terlalu panjang. Pecah jadi beberapa file (maksimal 400 tanggal).'; return; }
    if (!ai.sis.length) { $('aiErr').textContent = 'Daftar siswa kelas belum termuat atau kelas ini kosong.'; return; }
    try { const X = await imMuatXlsx(); X.writeFile(abBuatTemplate(X, kelasData.kelas, ai.sis, tg), `template-absen-${kelasData.kelas.replace(/\s+/g, '-')}.xlsx`); toast('Template diunduh.'); }
    catch (e) { $('aiErr').textContent = 'Pembaca Excel gagal dimuat. Cek internet lalu coba lagi.'; }
  };
  const abTglPendek = t => tglIndo ? tglIndo(t) : t;
  $('aiFile').onchange = async () => {
    const f = $('aiFile').files[0]; $('aiErr').textContent = ''; $('aiIsi').hidden = true; $('aiSimpan').hidden = true; if (!f) return;
    $('aiStatus').textContent = 'Membaca file…'; let aoa;
    try { const X = await imMuatXlsx(), wb = X.read(await f.arrayBuffer(), { type: 'array' }); aoa = X.utils.sheet_to_json(wb.Sheets[wb.SheetNames[0]], { header: 1, raw: true, defval: '' }); }
    catch (e) { $('aiStatus').textContent = ''; $('aiErr').textContent = e.message === 'xlsx' ? 'Pembaca Excel gagal dimuat. Cek internet lalu coba lagi.' : 'File tidak bisa dibaca. Pastikan itu file Excel (.xlsx atau .xls).'; return; }
    const p = abParse(aoa);
    if (!p) { $('aiStatus').textContent = ''; $('aiErr').textContent = 'Kolom "Nama" tidak ditemukan. Pakai template dari tombol di atas.'; return; }
    if (!p.kolom.length) { $('aiStatus').textContent = ''; $('aiErr').textContent = 'Tidak ada kolom tanggal di baris judul. Isi tanggal seperti 2026-07-20 atau 20/07/2026.'; return; }
    if (!ai.sis.length) { $('aiStatus').textContent = ''; $('aiErr').textContent = 'Daftar siswa kelas belum termuat.'; return; }
    // cocokkan: NIS dulu, sisanya lewat nama (pakai pencocok impor nilai)
    const sisNis = new Set(ai.sis.map(x => x.nis)), cocok = p.baris.map(b => (b.nis && sisNis.has(b.nis)) ? b.nis : null);
    const pakai = new Set(cocok.filter(Boolean)), sisa = ai.sis.filter(x => !pakai.has(x.nis)), idx = [];
    p.baris.forEach((b, i) => { if (!cocok[i]) idx.push(i); });
    imCocokkan(idx.map(i => p.baris[i].nama), sisa).forEach((h, k) => { if (h.nis) cocok[idx[k]] = h.nis; });
    const tidak = p.baris.filter((b, i) => !cocok[i] && Object.keys(b.sel).length);
    const per = {}; p.baris.forEach((b, i) => { if (!cocok[i]) return; Object.keys(b.sel).forEach(t => { (per[t] = per[t] || {})[cocok[i]] = b.sel[t]; }); });
    const hari = Object.keys(per).sort().map(t => ({ tanggal: t, data: per[t] }));
    if (!hari.length) { $('aiStatus').textContent = ''; $('aiErr').textContent = 'Tidak ada status H, S, I, atau A yang terisi untuk siswa kelas ini.'; return; }
    let u; try { u = await api('simpanAbsenKelasBanyak', { kelas: kelasData.kelas, hari, uji: true }); } catch (e) { $('aiStatus').textContent = ''; $('aiErr').textContent = e.message; return; }
    ai.hasil = { hari, u }; $('aiStatus').textContent = '';
    const jml = hari.reduce((t, x) => t + Object.keys(x.data).length, 0), tg = hari.map(x => x.tanggal);
    $('aiRingkas').innerHTML = `<strong>${u.baru.length + u.ada.length}</strong> tanggal terbaca (${esc(abTglPendek(tg[0]))} sampai ${esc(abTglPendek(tg[tg.length - 1]))}), ${jml} isian status untuk ${new Set(cocok.filter(Boolean)).size} dari ${ai.sis.length} siswa.<br>Tanggal baru: <strong>${u.baru.length}</strong>. Sudah ada di web: <strong>${u.ada.length}</strong>.`;
    const m = [];
    if (tidak.length) m.push(`<div class="late">${tidak.length} nama di Excel tidak cocok dengan siswa kelas dan dilewati: ${esc(tidak.slice(0, 6).map(b => b.nama).join(', '))}${tidak.length > 6 ? ', …' : ''}.</div>`);
    if (p.tak) m.push(`<div class="late">${p.tak} sel berisi selain H, S, I, A dan dilewati (contoh: ${esc(p.contoh.join(', '))}).</div>`);
    if (p.ganda.length) m.push(`<div class="late">Ada kolom tanggal ganda (${esc(p.ganda.map(abTglPendek).join(', '))}). Kalau isinya beda, kolom paling kanan yang dipakai.</div>`);
    if (u.salah.length) m.push(`<div class="late">${u.salah.length} tanggal dibuang karena belum terjadi atau tidak valid.</div>`);
    $('aiMasalah').innerHTML = m.join('');
    $('aiTimpaWrap').hidden = !u.ada.length; $('aiTimpa').checked = false; $('aiTimpaTeks').textContent = `Perbarui ${u.ada.length} tanggal yang sudah ada (siswa lain di tanggal itu tetap)`;
    $('aiIsi').hidden = false; $('aiSimpan').hidden = !u.baru.length; $('aiSimpan').textContent = `Impor ${u.baru.length} tanggal baru`;
  };
  $('aiTimpa').onchange = () => { const u = ai.hasil.u; $('aiSimpan').textContent = `Impor ${u.baru.length}${$('aiTimpa').checked ? ' baru + ' + u.ada.length + ' diperbarui' : ' tanggal baru'}`; $('aiSimpan').hidden = !(u.baru.length || $('aiTimpa').checked); };
  $('aiSimpan').onclick = async () => {
    const b = $('aiSimpan'); b.disabled = true; $('aiErr').textContent = '';
    try { const r = await api('simpanAbsenKelasBanyak', { kelas: kelasData.kelas, hari: ai.hasil.hari, timpa: $('aiTimpa').checked }); $('dlgAbsImpor').close(); toast(`Impor selesai: ${r.baru} tanggal baru${r.diperbarui ? ', ' + r.diperbarui + ' diperbarui' : ''}${r.dilewati.length ? ', ' + r.dilewati.length + ' dilewati' : ''}.`); loadKelas(kelasEl, kelasData.kelas); }
    catch (e) { $('aiErr').textContent = e.message; }
    b.disabled = false;
  };
  $('aiX').onclick = $('aiTutup').onclick = () => $('dlgAbsImpor').close();

  // ---- Laporan absensi cetak PDF (seragam untuk absensi mapel & absensi kelas, mengikuti format template impor absensi) ----
  let laCfg = null;
  const LA_HR = ['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab'];
  const LA_MAP = { H: ['ab-c-h', 'v'], S: ['ab-c-s', 's'], I: ['ab-c-i', 'i'], A: ['ab-c-a', 'a'] };
  const laBulanRange = (y, m) => ({ dari: abIso(y, m, 1), sampai: abIso(y, m, new Date(Date.UTC(y, m, 0)).getUTCDate()) });
  const laBlnNama = ym => new Date(ym + '-01T12:00:00+07:00').toLocaleDateString('id-ID', { timeZone: 'Asia/Jakarta', month: 'long', year: 'numeric' });
  const laTglLengkap = t => new Date(t + 'T12:00:00+07:00').toLocaleDateString('id-ID', { timeZone: 'Asia/Jakarta', day: 'numeric', month: 'long', year: 'numeric' });
  function laSetPreset(mode) {
    const t = hariIni(), y = Number(t.slice(0, 4)), m = Number(t.slice(5, 7));
    if (mode === 'bulan') { const r = laBulanRange(y, m); $('laDari').value = r.dari; $('laSampai').value = r.sampai; }
    else if (mode === 'lalu') { const d = new Date(Date.UTC(y, m - 2, 1)), r = laBulanRange(d.getUTCFullYear(), d.getUTCMonth() + 1); $('laDari').value = r.dari; $('laSampai').value = r.sampai; }
    else if (mode === 'semester') { $('laDari').value = `${m >= 7 ? y : y - 1}-07-01`; $('laSampai').value = t; }
  }
  function laSyncSabtu() {
    const on = $('laTerisi').checked;
    $('laSabtu').disabled = on;
    $('laSabtuWrap').style.opacity = on ? '.5' : '';
  }
  function laBuka(cfg) {
    laCfg = { jenis: cfg.jenis || 'kelas', kelas: cfg.kelas || '', mapel: cfg.mapel || '' };
    $('laHead').textContent = laCfg.jenis === 'mapel' ? 'Laporan absensi mapel' : 'Laporan absensi kelas';
    $('laSub').textContent = laCfg.jenis === 'mapel'
      ? `${laCfg.mapel} · Kelas ${laCfg.kelas}`
      : `Absensi harian · Kelas ${laCfg.kelas}`;
    if (cfg.dari && cfg.sampai) { $('laDari').value = cfg.dari; $('laSampai').value = cfg.sampai; }
    else laSetPreset('bulan');
    $('laSabtu').checked = cfg.sabtu !== undefined ? !!cfg.sabtu : true;
    $('laTerisi').checked = cfg.terisi !== undefined ? !!cfg.terisi : false;
    laSyncSabtu();
    $('laErr').textContent = '';
    $('dlgLapAbsen').showModal();
  }
  $('laTerisi').onchange = laSyncSabtu;
  $('laPreset').onclick = e => { const b = e.target.closest('[data-lapr]'); if (b) laSetPreset(b.dataset.lapr); };
  $('laX').onclick = $('laTutup').onclick = () => $('dlgLapAbsen').close();

  function laTutupPrint() {
    $('abPrintWrap').hidden = true;
    $('abPrintWrap').innerHTML = '';
    document.body.classList.remove('cetak-absen');
    const st = $('abPageStyle'); if (st) st.remove();
  }
  function laRenderSheet(res, judulBagian, cols, grand, cetakTgl, idx, totalHal) {
    const sis = res.siswa || [];
    const judul = res.jenis === 'mapel' ? `Laporan Absensi Mapel ${res.mapel}` : `Laporan Absensi Kelas ${res.kelas}`;
    const infoKiri = [
      res.jenis === 'mapel' ? `<strong>Mapel:</strong> ${esc(res.mapel)}` : '',
      `<strong>Kelas:</strong> ${esc(res.kelas)}`,
      res.wali ? `<strong>Wali kelas:</strong> ${esc(res.wali)}` : '',
      `<strong>Periode:</strong> ${esc(judulBagian)}`,
      `<strong>Siswa:</strong> ${sis.length}`
    ].filter(Boolean).join(' &nbsp;·&nbsp; ');
    const adaLibur = cols.some(c => c.libur);
    // Kelompokkan kolom libur/ujian berurutan dengan keterangan sama agar di-merge penuh dari siswa pertama sampai terakhir
    const libRuns = {}, libSkip = {};
    const libLegendItems = [];
    for (let ci = 0; ci < cols.length; ci++) {
      if (!cols[ci].libur) continue;
      const ket = cols[ci].liburKet || 'Libur';
      let end = ci;
      while (end + 1 < cols.length && cols[end + 1].libur && (cols[end + 1].liburKet || 'Libur') === ket) end++;
      const span = end - ci + 1;
      const dariR = cols[ci].tanggal, sampaiR = cols[end].tanggal;
      const rtg = liburRentangTeks(dariR, sampaiR);
      libRuns[ci] = { span, ket, dari: dariR, sampai: sampaiR, rtg };
      libLegendItems.push(`${ket} (${rtg})`);
      for (let k = ci + 1; k <= end; k++) libSkip[k] = true;
      ci = end;
    }
    const colTotals = cols.map(() => ({ H: 0, ada: false }));
    let totH = 0, totS = 0, totI = 0, totA = 0;

    const thead = `<thead>
      <tr>
        <th class="ab-col-no" rowspan="2">No</th>
        <th class="ab-col-nis" rowspan="2">NIS</th>
        <th class="ab-col-nama" rowspan="2">Nama</th>
        ${cols.map(c => `<th class="ab-day">${c.sub ? esc(c.sub) + '<br>' : ''}${esc(c.hari)}</th>`).join('')}
        <th colspan="4">Jumlah</th>
        <th class="ab-col-pct" rowspan="2">%</th>
      </tr>
      <tr>
        ${cols.map(c => `<th class="ab-tgl">${esc(c.label)}</th>`).join('')}
        <th class="ab-col-sum">H</th><th class="ab-col-sum">S</th><th class="ab-col-sum">I</th><th class="ab-col-sum">A</th>
      </tr>
    </thead>`;

    const tbody = '<tbody>' + sis.map((s, i) => {
      let h = 0, sk = 0, iz = 0, al = 0;
      const tds = cols.map((c, ci) => {
        if (c.libur) {
          if (i === 0 && libRuns[ci]) {
            const run = libRuns[ci];
            const cls = run.span === 1 ? 'ab-c-libur-merge ab-lm-vert' : 'ab-c-libur-merge ab-lm-wide';
            return `<td class="${cls}" rowspan="${sis.length}" colspan="${run.span}"><div class="ab-lm-in"><span class="ab-lm-k">${esc(run.ket)}</span><span class="ab-lm-t">${esc(run.rtg)}</span></div></td>`;
          }
          return '';
        }
        const st = c.data[s.nis] || '';
        if (st === 'H') { h++; colTotals[ci].H++; colTotals[ci].ada = true; }
        else if (st === 'S') { sk++; colTotals[ci].ada = true; }
        else if (st === 'I') { iz++; colTotals[ci].ada = true; }
        else if (st === 'A') { al++; colTotals[ci].ada = true; }
        if (LA_MAP[st]) return `<td class="${LA_MAP[st][0]}">${LA_MAP[st][1]}</td>`;
        return '<td></td>';
      }).join('');
      totH += h; totS += sk; totI += iz; totA += al;
      if (grand[s.nis]) { grand[s.nis].H += h; grand[s.nis].S += sk; grand[s.nis].I += iz; grand[s.nis].A += al; }
      const j = h + sk + iz + al, pct = j ? Math.round(h / j * 100) + '%' : '-';
      return `<tr><td class="ab-no">${i + 1}</td><td class="ab-nis">${esc(s.nis)}</td><td class="ab-nama" title="${esc(s.nama)}">${esc(s.nama)}</td>${tds}<td class="ab-sum">${h}</td><td class="ab-sum">${sk}</td><td class="ab-sum">${iz}</td><td class="ab-sum">${al}</td><td class="ab-pct">${pct}</td></tr>`;
    }).join('') + '</tbody>';

    const totAll = totH + totS + totI + totA;
    const tfootCols = cols.map((c, ci) => {
      if (c.libur) {
        if (libRuns[ci]) return `<td class="ab-c-libur" colspan="${libRuns[ci].span}">–</td>`;
        return '';
      }
      return `<td>${colTotals[ci].ada ? colTotals[ci].H : ''}</td>`;
    }).join('');
    const tfoot = `<tfoot><tr>
      <td colspan="3" style="text-align:right;padding-right:6px">Hadir per tanggal / Total</td>
      ${tfootCols}
      <td>${totH}</td><td>${totS}</td><td>${totI}</td><td>${totA}</td>
      <td>${totAll ? Math.round(totH / totAll * 100) + '%' : '-'}</td>
    </tr></tfoot>`;

    const jabatanTtd = res.jenis === 'mapel' ? `Guru Mapel ${res.mapel}` : 'Wali Kelas';
    const namaTtd = res.jenis === 'kelas' && res.wali ? esc(res.wali) : '&nbsp;';
    const sheetCls = sis.length > 28 ? 'ab-sheet ab-dense' : 'ab-sheet';
    const tblCls = cols.length <= 12 ? 'ab-tbl ab-compact' : 'ab-tbl';
    return `<section class="${sheetCls}">
      <div class="ab-shead">
        <div><h2>${esc(judul)}</h2><div class="ab-smeta">${infoKiri}</div></div>
        <div class="ab-sright">Hal. ${idx + 1}/${totalHal}<br>Dicetak ${esc(cetakTgl)}</div>
      </div>
      <div class="ab-tblwrap"><table class="${tblCls}">${thead}${tbody}${tfoot}</table></div>
      <div class="ab-sfoot">
        <div class="ab-legend">
          <span><strong>Keterangan:</strong></span>
          <span><strong>v</strong> = Hadir</span>
          <span><strong>s</strong> = Sakit</span>
          <span><strong>i</strong> = Izin</span>
          <span><span class="ab-sw-a">a</span> = Alpa</span>
          ${adaLibur ? `<span><span style="display:inline-block;width:13px;height:13px;background:#EEF2F7;border:1px solid #334155;vertical-align:middle"></span> = Tanpa KBM: ${esc(libLegendItems.join(', '))}</span>` : ''}
        </div>
        <div class="ab-ttd">
          <div>${esc(cetakTgl)}</div>
          <div>${esc(jabatanTtd)}</div>
          <div class="ab-ttd-sp"></div>
          <div class="ab-ttd-nm">${namaTtd}</div>
        </div>
      </div>
    </section>`;
  }
  function laRenderRekap(res, grand, cetakTgl, idx, totalHal) {
    const sis = res.siswa || [];
    const judul = res.jenis === 'mapel' ? `Rekap Total Absensi Mapel ${res.mapel}` : `Rekap Total Absensi Kelas ${res.kelas}`;
    let totH = 0, totS = 0, totI = 0, totA = 0;
    const rows = sis.map((s, i) => {
      const g = grand[s.nis] || { H: 0, S: 0, I: 0, A: 0 }, j = g.H + g.S + g.I + g.A;
      totH += g.H; totS += g.S; totI += g.I; totA += g.A;
      return `<tr><td class="ab-no">${i + 1}</td><td class="ab-nis">${esc(s.nis)}</td><td class="ab-nama">${esc(s.nama)}</td><td>${g.H}</td><td>${g.S}</td><td>${g.I}</td><td class="${g.A ? 'ab-c-a' : ''}">${g.A}</td><td>${j}</td><td>${j ? Math.round(g.H / j * 100) + '%' : '-'}</td></tr>`;
    }).join('');
    const totAll = totH + totS + totI + totA;
    const jabatanTtd = res.jenis === 'mapel' ? `Guru Mapel ${res.mapel}` : 'Wali Kelas';
    const namaTtd = res.jenis === 'kelas' && res.wali ? esc(res.wali) : '&nbsp;';
    return `<section class="ab-sheet">
      <div class="ab-shead">
        <div><h2>${esc(judul)}</h2><div class="ab-smeta"><strong>Kelas:</strong> ${esc(res.kelas)}${res.wali ? ` &nbsp;·&nbsp; <strong>Wali kelas:</strong> ${esc(res.wali)}` : ''} &nbsp;·&nbsp; <strong>Periode:</strong> ${esc(laTglLengkap(res.dari))} – ${esc(laTglLengkap(res.sampai))} &nbsp;·&nbsp; <strong>Siswa:</strong> ${sis.length}</div></div>
        <div class="ab-sright">Hal. ${idx + 1}/${totalHal}<br>Dicetak ${esc(cetakTgl)}</div>
      </div>
      <div class="ab-tblwrap"><table class="ab-tbl" style="table-layout:auto">
        <thead><tr><th class="ab-col-no">No</th><th style="width:90px">NIS</th><th style="text-align:left;padding-left:6px">Nama</th><th style="width:68px">Hadir (v)</th><th style="width:68px">Sakit (s)</th><th style="width:68px">Izin (i)</th><th style="width:68px">Alpa (a)</th><th style="width:76px">Tercatat</th><th style="width:68px">% Hadir</th></tr></thead>
        <tbody>${rows}</tbody>
        <tfoot><tr><td colspan="3" style="text-align:right;padding-right:6px">Total keseluruhan</td><td>${totH}</td><td>${totS}</td><td>${totI}</td><td>${totA}</td><td>${totAll}</td><td>${totAll ? Math.round(totH / totAll * 100) + '%' : '-'}</td></tr></tfoot>
      </table></div>
      <div class="ab-sfoot">
        <div class="ab-legend"><span><strong>Keterangan:</strong></span><span><strong>v</strong> = Hadir</span><span><strong>s</strong> = Sakit</span><span><strong>i</strong> = Izin</span><span><span class="ab-sw-a">a</span> = Alpa</span></div>
        <div class="ab-ttd"><div>${esc(cetakTgl)}</div><div>${esc(jabatanTtd)}</div><div class="ab-ttd-sp"></div><div class="ab-ttd-nm">${namaTtd}</div></div>
      </div>
    </section>`;
  }
  async function laJalankan(autoPrint) {
    $('laErr').textContent = '';
    const dari = $('laDari').value, sampai = $('laSampai').value, sabtu = $('laSabtu').checked, terisi = $('laTerisi').checked;
    if (!dari || !sampai || dari > sampai) { $('laErr').textContent = 'Isi rentang tanggal dengan benar (dari tidak boleh setelah sampai).'; return; }
    let days = [];
    if (!terisi) {
      days = abHariDalam(dari, sampai, sabtu);
      if (!days.length) { $('laErr').textContent = 'Tidak ada hari sekolah di rentang tanggal itu.'; return; }
      if (days.length >= 400) { $('laErr').textContent = 'Rentang terlalu panjang (maksimal 400 hari sekolah). Pilih rentang yang lebih pendek.'; return; }
    }
    const b1 = $('laLihat'), b2 = $('laCetak'); b1.disabled = b2.disabled = true;
    try {
      const res = await api('laporanAbsensi', { jenis: laCfg.jenis, kelas: laCfg.kelas, mapel: laCfg.mapel, dari, sampai });
      if (!(res.siswa && res.siswa.length)) { $('laErr').textContent = 'Belum ada siswa di kelas ini.'; return; }
      const liburMap = liburKetMap(res);
      const pages = []; // [{ judul, cols }]
      if (terisi) {
        if (!(res.sesi && res.sesi.length)) { $('laErr').textContent = 'Belum ada data absensi di rentang tanggal ini. Hilangkan centang "Hanya tanggal yang ada data absensi" untuk mencetak semua hari sekolah.'; return; }
        const allCols = res.sesi.map(s => ({
          tanggal: s.tanggal,
          hari: LA_HR[new Date(s.tanggal + 'T00:00:00Z').getUTCDay()],
          label: `${s.tanggal.slice(8, 10)}/${s.tanggal.slice(5, 7)}`,
          sub: s.pertemuan ? 'P' + s.pertemuan : '',
          data: s.data || {},
          libur: false,
          liburKet: ''
        }));
        const perHal = 26;
        for (let i = 0; i < allCols.length; i += perHal) {
          const slice = allCols.slice(i, i + perHal);
          pages.push({ judul: `${laTglLengkap(slice[0].tanggal)} – ${laTglLengkap(slice[slice.length - 1].tanggal)}`, cols: slice });
        }
      } else {
        const byDate = {};
        (res.sesi || []).forEach(s => { (byDate[s.tanggal] = byDate[s.tanggal] || []).push(s); });
        const bulanOrder = [], perBulan = {};
        days.forEach(t => {
          const ym = t.slice(0, 7);
          if (!perBulan[ym]) { perBulan[ym] = []; bulanOrder.push(ym); }
          const list = byDate[t] || [];
          const hr = LA_HR[new Date(t + 'T00:00:00Z').getUTCDay()];
          if (list.length > 1) {
            list.forEach(s => perBulan[ym].push({ tanggal: t, hari: hr, label: t.slice(8, 10), sub: s.pertemuan ? 'P' + s.pertemuan : '', data: s.data || {}, libur: false, liburKet: '' }));
          } else {
            const s = list[0] || null;
            const lKet = !s && liburMap[t] ? liburMap[t] : '';
            perBulan[ym].push({ tanggal: t, hari: hr, label: t.slice(8, 10), sub: s && s.pertemuan ? 'P' + s.pertemuan : '', data: s ? (s.data || {}) : {}, libur: Boolean(lKet), liburKet: lKet });
          }
        });
        bulanOrder.forEach(ym => {
          const bln = perBulan[ym];
          pages.push({ judul: bulanOrder.length === 1 ? `${laBlnNama(ym)} (${laTglLengkap(dari)} – ${laTglLengkap(sampai)})` : laBlnNama(ym), cols: bln });
        });
      }
      const grand = {}; res.siswa.forEach(s => { grand[s.nis] = { H: 0, S: 0, I: 0, A: 0 }; });
      const adaRekap = pages.length > 1, totalHal = pages.length + (adaRekap ? 1 : 0);
      const cetakTgl = laTglLengkap(hariIni());
      const judulBar = res.jenis === 'mapel' ? `Laporan Absensi · ${res.mapel} (${res.kelas})` : `Laporan Absensi · Kelas ${res.kelas}`;
      const htmlSheets = pages.map((pg, idx) => laRenderSheet(res, pg.judul, pg.cols, grand, cetakTgl, idx, totalHal)).join('')
        + (adaRekap ? laRenderRekap(res, grand, cetakTgl, totalHal - 1, totalHal) : '');
      $('abPrintWrap').innerHTML = `<div class="ab-pbar noprint"><div class="ab-ptitle">${esc(judulBar)}</div><div class="ab-pacts"><button class="ghost small" type="button" id="abPrAtur">Ubah pengaturan</button><button class="small" type="button" id="abPrCetak">Cetak / Simpan PDF</button><button class="ghost small" type="button" id="abPrTutup">Tutup</button></div></div>${htmlSheets}`;
      $('dlgLapAbsen').close();
      let st = $('abPageStyle');
      if (!st) { st = document.createElement('style'); st.id = 'abPageStyle'; document.head.appendChild(st); }
      st.textContent = '@page { size: A4 landscape; margin: 8mm 10mm; }';
      document.body.classList.add('cetak-absen');
      $('abPrintWrap').hidden = false;
      $('abPrintWrap').scrollTop = 0;
      $('abPrTutup').onclick = laTutupPrint;
      $('abPrCetak').onclick = () => window.print();
      $('abPrAtur').onclick = () => { laTutupPrint(); laBuka({ ...laCfg, dari, sampai, sabtu, terisi }); };
      if (autoPrint) setTimeout(() => window.print(), 180);
    } catch (e) { $('laErr').textContent = e.message; }
    finally { b1.disabled = b2.disabled = false; }
  }
  $('laLihat').onclick = () => laJalankan(false);
  $('laCetak').onclick = () => laJalankan(true);
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && document.body.classList.contains('cetak-absen')) laTutupPrint(); });
  // ---- Akun wali kelas (guru mengisi email; wali hanya melihat laporan kelasnya) ----
  let wlAwal = {};
  $('btnWali').onclick = async () => {
    $('wlErr').textContent = ''; $('wlIsi').innerHTML = '<p class="muted">Memuat…</p>'; $('dlgWali').showModal();
    try {
      const r = await api('waliList'); wlAwal = {};
      $('wlIsi').innerHTML = r.kelas.map((k, i) => { wlAwal[k.kelas] = k.email; return `<label for="wl${i}" style="margin:8px 0 2px">${esc(k.kelas)}${k.wali ? ' <span class="muted" style="font-weight:400">· ' + esc(k.wali) + '</span>' : ''}</label><input id="wl${i}" type="text" inputmode="email" autocomplete="off" data-k="${esc(k.kelas)}" value="${esc(k.email)}" placeholder="email wali kelas (opsional)" style="margin:0">`; }).join('');
    } catch (e) { $('wlIsi').innerHTML = ''; $('wlErr').textContent = e.message; }
  };
  $('wlSimpan').onclick = async () => {
    const b = $('wlSimpan'); b.disabled = true; $('wlErr').textContent = ''; let n = 0;
    try {
      for (const el of $('wlIsi').querySelectorAll('input[data-k]')) { if (el.value.trim() === (wlAwal[el.dataset.k] || '')) continue; await api('waliSet', { kelas: el.dataset.k, email: el.value.trim() }); wlAwal[el.dataset.k] = el.value.trim(); n++; }
      toast(n ? `Wali kelas disimpan (${n} kelas).` : 'Tidak ada perubahan.'); if (n) $('dlgWali').close();
    } catch (e) { $('wlErr').textContent = e.message; }
    b.disabled = false;
  };
  $('wlX').onclick = $('wlTutup').onclick = () => $('dlgWali').close();
  // ---- Tutup buku (guru): tutup semester, naik kelas, riwayat nilai ----
  let tbMode = 'semester', tbData = null;
  const tbAngka = v => v === null || v === undefined ? '–' : v;
  function tbBuka(mode) { tbMode = mode; $('dlgTutupBuku').showModal(); tbTampil(); }
  $('tbTab').onclick = e => { const b = e.target.closest('[data-tbm]'); if (b) { tbMode = b.dataset.tbm; tbTampil(); } };
  $('tbX').onclick = $('tbTutup').onclick = () => $('dlgTutupBuku').close();
  function tbKonfirmasi(label, harus) {
    $('tbKonfWrap').hidden = false; $('tbKonfLabel').innerHTML = label; $('tbKonf').value = ''; $('tbKonf').placeholder = harus; $('tbAksi').hidden = false; $('tbAksi').disabled = true; tbData.harus = harus;
  }
  $('tbKonf').oninput = () => { $('tbAksi').disabled = $('tbKonf').value.trim() !== tbData.harus || (tbMode === 'naik' && !tbData.siap); };
  async function tbTampil() {
    $('tbTab').querySelectorAll('[data-tbm]').forEach(b => b.className = (b.dataset.tbm === tbMode ? '' : 'ghost ') + 'small');
    $('tbErr').textContent = ''; $('tbAksi').hidden = true; $('tbKonfWrap').hidden = true; $('tbIsi').innerHTML = '<p class="muted">Memuat…</p>';
    try {
      if (tbMode === 'semester') {
        const r = tbData = await api('tutupSemesterPratinjau');
        $('tbIsi').innerHTML = `<p>Semester aktif <strong>${esc(r.semester)}</strong> akan ditutup. Setelah itu semester aktif menjadi <strong>${esc(r.berikut || '(isi manual)')}</strong>.</p>
          <p class="muted" style="margin-top:0">Yang terjadi: nilai akhir semua siswa difoto ke Riwayat, tugas semester ini dikunci (tidak bisa dikumpul, dinilai, atau diubah lagi), dan siswa mulai dengan daftar tugas dan nilai semester baru yang kosong.</p>
          <div class="sum"><span class="chip"><b>${r.jumlahTugas}</b> tugas</span><span class="chip"><b>${r.belumDinilai}</b> kiriman belum dinilai</span><span class="chip"><b>${r.belumRilis}</b> nilai belum dirilis</span><span class="chip"><b>${r.belumLewat}</b> deadline belum lewat</span></div>`
          + (r.daftar.length ? '<p style="font-weight:700;margin:12px 0 4px">Sebaiknya dirapikan dulu:</p>' + r.daftar.map(d => `<div class="late" style="margin-bottom:6px"><strong>${esc(d.judul)}</strong> <span class="muted">· ${esc(d.mapel)} · ${esc(d.kelas)}</span><br>${esc(d.masalah)}</div>`).join('') + (r.lebihBanyak ? `<p class="muted">…dan ${r.lebihBanyak} tugas lagi.</p>` : '') : '<p class="muted">Semua tugas sudah rapi.</p>');
        if (r.sudahDitutup) { $('tbIsi').insertAdjacentHTML('beforeend', '<p class="late">Semester ini sudah ditutup.</p>'); return; }
        tbKonfirmasi(`Ketik <strong>${esc(r.semester)}</strong> untuk menyetujui`, r.semester); $('tbAksi').textContent = 'Tutup semester';
      } else if (tbMode === 'naik') {
        const r = tbData = await api('naikKelasPratinjau');
        $('tbIsi').innerHTML = `<p class="muted" style="margin-top:0">Cadangan dibuat otomatis lebih dulu (kalau gagal, semua dibatalkan). Setiap kelas naik 1 tingkat sesuai sheet Kelas (mendukung X → XI → XII), jabatan &amp; role ketua direset. Tingkat tertinggi menjadi alumni (tetap bisa masuk baca-saja untuk melihat riwayat nilainya). Buku kas &amp; iuran ikut terbawa ke kelas baru angkatan, sedangkan absen harian, piket, &amp; info kelas tahun lalu diarsipkan rapi.</p>
          <div class="tablewrap"><table><thead><tr><th>Kelas</th><th>Menjadi</th><th>Siswa</th></tr></thead><tbody>${r.kelas.map(k => `<tr><td>${esc(k.dari)}</td><td>${k.aksi === 'naik' ? esc(k.ke) : k.aksi === 'alumni' ? 'Alumni ' + esc(r.tahunLulus) : '<span class="late">' + esc(k.alasan) + '</span>'}</td><td>${k.jumlah}</td></tr>`).join('')}</tbody></table></div>`
          + (r.siap ? '' : `<p class="late">${esc(r.alasanBelum)}</p>`);
        tbKonfirmasi('Ketik <strong>NAIK KELAS</strong> untuk menyetujui', 'NAIK KELAS'); $('tbAksi').textContent = 'Naikkan semua kelas'; if (!r.siap) $('tbAksi').disabled = true;
      } else {
        await tbRiwayat({});
      }
    } catch (e) { $('tbIsi').innerHTML = ''; $('tbErr').textContent = e.message; }
  }
  async function tbRiwayat(pilih) {
    const r = await api('riwayatNilai', pilih);
    if (!r.semester.length) { $('tbIsi').innerHTML = '<p class="muted">Belum ada riwayat. Riwayat terisi saat semester ditutup.</p>'; return; }
    const mapel = Array.from(new Set(r.rows.map(x => x.mapel))).sort(), per = {};
    r.rows.forEach(x => { (per[x.nis] = per[x.nis] || { nama: x.nama, m: {} }).m[x.mapel] = x.akhir; });
    $('tbIsi').innerHTML = `<div style="display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:6px;margin-bottom:8px"><select id="tbSem" aria-label="Semester" style="margin:0;min-width:0">${r.semester.map(x => `<option${x === r.pilih.semester ? ' selected' : ''}>${esc(x)}</option>`).join('')}</select><select id="tbKel" aria-label="Kelas" style="margin:0;min-width:0">${r.kelas.map(x => `<option${x === r.pilih.kelas ? ' selected' : ''}>${esc(x)}</option>`).join('')}</select></div>
      <p class="muted" style="margin:0 0 6px">Nilai akhir per mapel, seperti saat semester ditutup.</p>
      <div class="tablewrap"><table><thead><tr><th>Nama</th>${mapel.map(m => `<th>${esc(m)}</th>`).join('')}</tr></thead><tbody>${Object.keys(per).sort((a, b) => per[a].nama.localeCompare(per[b].nama)).map(n => `<tr><td>${esc(per[n].nama)}</td>${mapel.map(m => `<td>${tbAngka(per[n].m[m])}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
    $('tbSem').onchange = () => tbRiwayat({ semester: $('tbSem').value }).catch(e => { $('tbErr').textContent = e.message; });
    $('tbKel').onchange = () => tbRiwayat({ semester: $('tbSem').value, kelas: $('tbKel').value }).catch(e => { $('tbErr').textContent = e.message; });
  }
  $('tbAksi').onclick = async () => {
    const b = $('tbAksi'), semula = b.textContent; b.disabled = true; b.textContent = 'Memproses…'; $('tbErr').textContent = '';
    try {
      if (tbMode === 'semester') { const r = await api('tutupSemester', { konfirmasi: $('tbKonf').value.trim() }); toast(`Semester ditutup. Aktif sekarang: ${r.aktif}.`); }
      else { const r = await api('naikKelas', { konfirmasi: $('tbKonf').value.trim() }); toast(`Selesai: ${r.naik} siswa naik kelas, ${r.alumni} jadi alumni.`); }
      $('dlgTutupBuku').close(); loadDash();
    } catch (e) { $('tbErr').textContent = e.message; b.textContent = semula; b.disabled = false; }
  };
  // Siswa: riwayat nilai semester sebelumnya (muncul setelah ada semester yang ditutup)
  let semSiswa = null, riwayatDimuat = false;
  function riwayatTampil() {
    const w = $('sRiwWrap'); if (!w) return;
    if (!semSiswa || !semSiswa.ditutup.length) { w.innerHTML = ''; return; }
    if (w.firstChild) return;
    w.innerHTML = '<details class="panel" id="sRiw"><summary style="cursor:pointer;font-weight:700;min-height:44px;display:flex;align-items:center">Riwayat semester sebelumnya</summary><div id="sRiwIsi" class="muted">Memuat…</div></details>';
    $('sRiw').ontoggle = async () => {
      if (!$('sRiw').open || riwayatDimuat) return;
      try {
        const r = await api('riwayatSaya'), per = {}; r.riwayat.forEach(x => { (per[x.semester + ' · ' + x.kelas] = per[x.semester + ' · ' + x.kelas] || []).push(x); });
        riwayatDimuat = true;
        $('sRiwIsi').className = ''; $('sRiwIsi').innerHTML = Object.keys(per).sort().reverse().map(k => `<h3 style="margin:10px 0 4px">${esc(k)}</h3>` + per[k].sort((a, b) => a.mapel.localeCompare(b.mapel)).map(x => `<div class="kv"><span class="k">${esc(x.mapel)}</span><span><strong>${tbAngka(x.akhir)}</strong> <span class="muted">tugas ${tbAngka(x.tugas)} · sumatif ${tbAngka(x.sumatif)} · STS ${tbAngka(x.sts)} · SAS ${tbAngka(x.sas)}</span></span></div>`).join('')).join('') || '<p class="muted">Belum ada riwayat nilai.</p>';
      } catch (e) { $('sRiwIsi').textContent = e.message || 'Gagal memuat riwayat.'; }
    };
  }
  let im = null; // keadaan dialog impor
  const imTugasNilai = () => (im.tugas || []).filter(t => t.bentuk === 'nilai' && t.mapel === $('imMapel').value && t.kelas.indexOf($('imKelas').value) >= 0);
  const imTahunAjaran = () => { const t = hariIni(), y = Number(t.slice(0, 4)), m = Number(t.slice(5, 7)); return m >= 7 ? `Gasal ${y}/${y + 1}` : `Genap ${y - 1}/${y}`; };
  const imMapelCocok = teks => { const t = imNorm(teks); let best = ''; (opsi.mapel || []).forEach(m => { const n = imNorm(m.nama); if (n && t.indexOf(n) >= 0 && n.length > imNorm(best).length) best = m.nama; }); return best; };
  const imKelasCocok = teks => { const t = imNorm(teks); const k = (opsi.kelas || []).find(x => imNorm(x.nama) === t); return k ? k.nama : ''; };
  function imKolomNilai(urut, pil) { // nilai tiap baris sesuai pilihan kolom; "katrol" = pakai Katrol kalau terisi, kalau tidak pakai Asli
    return im.parse.data.map(d => {
      if (pil === 'katrol_asli') { const k = imAngka(d.row[im.kKatrol.i]); return k !== null ? k : imAngka(d.row[im.kAsli.i]); }
      return imAngka(d.row[Number(pil)]);
    });
  }
  async function imSegarSiswa() {
    $('imMasalah').innerHTML = ''; $('imSimpan').hidden = true;
    const mapel = $('imMapel').value, kelas = $('imKelas').value;
    if (!mapel || !kelas) { $('imRingkas').textContent = 'Pilih mapel dan kelas dulu.'; return; }
    $('imRingkas').textContent = 'Memuat daftar siswa…';
    try { im.rekap = await api('rekapNilai', { mapel, kelas }); } catch (e) { $('imRingkas').textContent = ''; $('imErr').textContent = e.message; return; }
    $('imErr').textContent = '';
    const opt = imTugasNilai();
    $('imTarget').innerHTML = opt.map(t => `<option value="${esc(t.id)}">${esc(t.judul)} (${esc(JENIS_NAMA[t.jenis] || 'Tugas')})</option>`).join('') + '<option value="">+ Buat tugas penilaian baru…</option>';
    const sama = opt.find(t => t.jenis === im.jenis.jenis && imNorm(t.judul).indexOf(imNorm(im.jenis.label)) >= 0); $('imTarget').value = sama ? sama.id : '';
    imTampil();
  }
  function imTampil() {
    $('imBaru').hidden = !!$('imTarget').value;
    const siswa = (im.rekap && im.rekap.rows) || [], nilai = imKolomNilai(null, $('imKolom').value), nama = im.parse.data.map(d => d.nama);
    if (!im.manual) im.cocok = imCocokkan(nama, siswa); // pilihan manual disimpan di im.cocok
    const nm = nis => { const s = siswa.find(x => x.nis === nis); return s ? s.nama : ''; };
    let pasti = 0, kira = 0, tidak = 0, kosong = 0, diluar = 0;
    const rows = im.parse.data.map((d, i) => {
      const c = im.cocok[i], v = nilai[i], salah = v !== null && (v < 0 || v > 100);
      if (v === null) kosong++; else if (salah) diluar++; else if (!c.nis) tidak++; else if (c.tipe === 'perkiraan') kira++; else pasti++;
      return { d, c, v, salah, status: v === null ? 'kosong' : salah ? 'diluar' : !c.nis ? 'tidak' : c.tipe === 'perkiraan' ? 'kira' : 'pasti' };
    });
    im.rows = rows;
    const dipakai = new Set(rows.filter(r => r.c.nis && r.v !== null && !r.salah).map(r => r.c.nis));
    const belum = siswa.filter(s => !dipakai.has(s.nis));
    $('imRingkas').innerHTML = `${rows.length} baris di file · <span style="color:var(--ok)">${pasti} cocok</span>` + (kira ? ` · <span style="color:var(--warn)">${kira} perlu dicek</span>` : '') + (tidak ? ` · <span style="color:var(--bad)">${tidak} tidak ketemu</span>` : '') + (kosong ? ` · ${kosong} tanpa nilai` : '') + (diluar ? ` · <span style="color:var(--bad)">${diluar} nilai di luar 0-100</span>` : '');
    const opsiSiswa = (pilih) => '<option value="">(lewati)</option>' + siswa.map(s => `<option value="${esc(s.nis)}"${s.nis === pilih ? ' selected' : ''}>${esc(s.nama)}</option>`).join('');
    const baris = r => `<div class="item" style="display:grid;grid-template-columns:1fr auto;gap:6px 10px;align-items:center;padding:8px 0;border-bottom:1px solid var(--line)"><div><div style="font-weight:600">${esc(r.d.nama)}</div><div class="muted" style="font-size:.85rem">${r.status === 'kosong' ? 'tanpa nilai di file' : r.salah ? 'nilai ' + esc(r.v) + ' di luar 0-100' : 'nilai ' + esc(r.v)}${r.status === 'kira' ? ' · pencocokan perkiraan' : ''}</div></div><select data-imi="${r.d.baris}" aria-label="Siswa untuk ${esc(r.d.nama)}" style="max-width:13rem">${opsiSiswa(r.c.nis)}</select></div>`;
    const bermasalah = rows.filter(r => r.status !== 'pasti');
    $('imMasalah').innerHTML = bermasalah.length ? `<div class="banner warn"><strong>Perlu dicek (${bermasalah.length})</strong><div>Pilih siswa yang benar, atau biarkan "(lewati)".</div></div>` + bermasalah.map(baris).join('') : '';
    const cocok = rows.filter(r => r.status === 'pasti');
    $('imCocok').innerHTML = cocok.length ? `<summary class="muted">Lihat ${cocok.length} baris yang sudah cocok</summary>` + cocok.map(r => `<div class="muted" style="display:flex;justify-content:space-between;gap:8px;padding:4px 0;border-bottom:1px solid var(--line)"><span>${esc(r.d.nama)} → ${esc(nm(r.c.nis))}</span><strong>${esc(r.v)}</strong></div>`).join('') : '';
    const siap = rows.filter(r => r.c.nis && r.v !== null && !r.salah).length;
    $('imSimpan').hidden = !siap; $('imSimpan').textContent = `Impor ${siap} nilai`;
    if (belum.length) $('imRingkas').innerHTML += `<div class="muted" style="font-weight:400;font-size:.85rem">Siswa di kelas ini yang belum ada nilainya dari file: ${belum.length}${belum.length <= 6 ? ' (' + belum.map(s => esc(s.nama)).join(', ') + ')' : ''}.</div>`;
  }
  function imBukaDialog() {
    im = null; $('imFile').value = ''; $('imStatus').textContent = ''; $('imErr').textContent = ''; $('imIsi').hidden = true; $('imSimpan').hidden = true; $('dlgImpor').showModal();
  }
  async function imBacaFile() {
    const f = $('imFile').files[0]; $('imErr').textContent = ''; if (!f) return;
    $('imIsi').hidden = true; $('imSimpan').hidden = true; $('imStatus').textContent = 'Membaca file…';
    let aoa;
    try {
      const X = await imMuatXlsx(), wb = X.read(await f.arrayBuffer(), { type: 'array' });
      aoa = X.utils.sheet_to_json(wb.Sheets[wb.SheetNames[0]], { header: 1, raw: true, defval: '' });
    } catch (e) { $('imStatus').textContent = ''; $('imErr').textContent = e.message === 'xlsx' ? 'Pembaca Excel gagal dimuat. Cek internet lalu coba lagi.' : 'File tidak bisa dibaca. Pastikan itu file Excel (.xlsx atau .xls).'; return; }
    const p = imParse(aoa);
    if (!p || !p.data.length) { $('imStatus').textContent = ''; $('imErr').textContent = 'Tidak ditemukan tabel nilai. Pastikan ada kolom "Nama" dan kolom nilainya.'; return; }
    if (!p.kolom.length) { $('imStatus').textContent = ''; $('imErr').textContent = 'Tidak ada kolom berisi angka nilai di file ini.'; return; }
    let daftarTugas = []; try { const r = await api('listTugas'); opsi = r; daftarTugas = r.tugas || []; } catch (e) { $('imStatus').textContent = ''; $('imErr').textContent = e.message; return; }
    const kKatrol = p.kolom.find(k => /katrol/i.test(k.label)), kAsli = p.kolom.find(k => /asli/i.test(k.label));
    im = { parse: p, kKatrol, kAsli, tugas: daftarTugas, jenis: imJenisDari(f.name + ' ' + (p.meta.mapel || '')), manual: false, nama: f.name };
    const pilih = [];
    if (kKatrol && kAsli) pilih.push(['katrol_asli', 'Katrol kalau terisi, kalau kosong pakai Asli']);
    p.kolom.forEach(k => pilih.push([String(k.i), k.label]));
    $('imKolom').innerHTML = pilih.map(([v, t]) => `<option value="${esc(v)}">${esc(t)}</option>`).join('');
    if (!(kKatrol && kAsli)) { const g = p.kolom.find(k => /^(nilai|skor|hasil)( akhir| asli)?$/i.test(k.label) || /asli|akhir/i.test(k.label)) || p.kolom[p.kolom.length - 1]; $('imKolom').value = String(g.i); }
    $('imMapel').innerHTML = (opsi.mapel || []).map(m => `<option>${esc(m.nama)}</option>`).join(''); $('imKelas').innerHTML = (opsi.kelas || []).map(k => `<option>${esc(k.nama)}</option>`).join('');
    const mp = imMapelCocok(p.meta.mapel || ''), kl = imKelasCocok(p.meta.kelas || '');
    if (mp) $('imMapel').value = mp; else if ($('nMapel') && $('nMapel').value) $('imMapel').value = $('nMapel').value;
    if (kl) $('imKelas').value = kl; else if ($('nKelas') && $('nKelas').value) $('imKelas').value = $('nKelas').value;
    $('imJenis').value = im.jenis.jenis; $('imJudul2').value = `${im.jenis.label} ${imTahunAjaran()}`;
    $('imStatus').innerHTML = `${esc(f.name)}: ${p.data.length} siswa terbaca.` + (p.meta.mapel && !mp ? ` <span class="late">Mapel "${esc(p.meta.mapel)}" tidak ada di daftar, pilih manual.</span>` : '') + (p.meta.kelas && !kl ? ` <span class="late">Kelas "${esc(p.meta.kelas)}" tidak ada di daftar, pilih manual.</span>` : '');
    $('imIsi').hidden = false; await imSegarSiswa();
  }
  $('btnImpor').onclick = imBukaDialog;
  $('imFile').onchange = imBacaFile;
  $('imX').onclick = $('imBatal').onclick = () => $('dlgImpor').close();
  $('imMapel').onchange = $('imKelas').onchange = () => { im.manual = false; imSegarSiswa(); };
  $('imKolom').onchange = () => imTampil();
  $('imTarget').onchange = () => imTampil();
  $('imJenis').onchange = () => { im.jenis = { jenis: $('imJenis').value, label: JENIS_NAMA[$('imJenis').value] === 'Tugas' ? 'Tugas' : { sts: 'STS', sas: 'SAS', sumatif: 'Sumatif' }[$('imJenis').value] }; };
  $('imMasalah').addEventListener('change', e => {
    const s = e.target.closest('select[data-imi]'); if (!s) return;
    const idx = im.parse.data.findIndex(d => String(d.baris) === s.dataset.imi); if (idx < 0) return;
    im.manual = true; im.cocok[idx] = { nis: s.value || null, tipe: s.value ? 'pasti' : '' };
    // satu siswa hanya boleh dipakai satu baris
    if (s.value) im.cocok.forEach((c, i) => { if (i !== idx && c.nis === s.value) im.cocok[i] = { nis: null, tipe: '' }; });
    imTampil();
  });
  $('imSimpan').onclick = async () => {
    $('imErr').textContent = ''; const b = $('imSimpan'); b.disabled = true;
    try {
      const mapel = $('imMapel').value, kelas = $('imKelas').value, siap = im.rows.filter(r => r.c.nis && r.v !== null && !r.salah), items = siap.map(r => ({ nis: r.c.nis, nilai: r.v }));
      let id = $('imTarget').value, judul;
      if (id) {
        const t = imTugasNilai().find(x => x.id === id); judul = t ? t.judul : '';
        const idx = (im.rekap.tugas || []).findIndex(x => x.id === id), ada = idx < 0 ? 0 : items.filter(it => { const s = im.rekap.rows.find(x => x.nis === it.nis); return s && typeof s.cells[idx] === 'number'; }).length;
        if (ada && !(await konfirmasi(`${ada} siswa sudah punya nilai di "${judul}". Nilainya akan diganti dengan isi file.`, { ya: 'Ganti nilai', bahaya: true }))) { b.disabled = false; return; }
      } else {
        judul = $('imJudul2').value.trim();
        if (judul.length < 3) { $('imErr').textContent = 'Judul tugas penilaian minimal 3 huruf.'; b.disabled = false; return; }
        id = (await api('buatTugas', { mapel, judul, deskripsi: 'Diimpor dari Excel: ' + im.nama, bentuk: 'nilai', jenis: $('imJenis').value, deadline: hariIni() + 'T23:59', kelas: [kelas] })).id;
      }
      const rIm = await api('nilaiBanyak', { id, items });
      $('dlgImpor').close();
      toast(`${rIm.disimpan ?? items.length} nilai diimpor ke "${judul}".` + (rIm.dilewatiRemedial ? ` ${rIm.dilewatiRemedial} nilai remedial tuntas dilindungi.` : '') + ' Belum dirilis ke siswa.');
      loadNilai();
    } catch (e) { $('imErr').textContent = e.message; }
    b.disabled = false;
  };

