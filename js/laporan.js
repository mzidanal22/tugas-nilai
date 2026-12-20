  /* ---------------- Laporan mingguan ---------------- */
  // Rangkuman 7 hari per kelas: absensi, tugas yang belum dikumpulkan, dan yang segera jatuh tempo. Teksnya bisa dibagikan ke WhatsApp.
  let lpData = null;
  const tglPendek = ymd => new Date(ymd + 'T00:00:00+07:00').toLocaleDateString('id-ID', { timeZone: 'Asia/Jakarta', day: 'numeric', month: 'short' });
  const lpNama = [['Sakit', 'namaS'], ['Izin', 'namaI'], ['Alpa', 'namaA']];
  function pesanLaporan(k, r) {
    const L = [`*Laporan mingguan ${k.kelas}*`, `${tglPendek(r.dari)} – ${tglPendek(r.sampai)}`, '', '*Absensi*'];
    if (!k.absensi.length) L.push('Tidak ada pertemuan tercatat.');
    k.absensi.forEach(a => {
      L.push(`${a.mapel}, pertemuan ${a.pertemuan} (${tglPendek(a.tanggal)}): hadir ${a.H}, sakit ${a.S}, izin ${a.I}, alpa ${a.A}`);
      lpNama.forEach(([lb, f]) => { if (a[f].length) L.push(`${lb}: ${a[f].join(', ')}`); });
    });
    if (k.harian) {
      L.push('', '*Absensi harian kelas*');
      if (!k.harian.length) L.push('Belum ada absensi harian tercatat.');
      k.harian.forEach(a => {
        L.push(`${tglPendek(a.tanggal)}: hadir ${a.H}, sakit ${a.S}, izin ${a.I}, alpa ${a.A}`);
        lpNama.forEach(([lb, f]) => { if (a[f].length) L.push(`${lb}: ${a[f].join(', ')}`); });
        if (a.suratBelum.length) L.push('Surat sakit belum diupload: ' + a.suratBelum.join(', '));
      });
    }
    if (k.piket) {
      L.push('', '*Piket kelas*');
      if (!k.piket.length) L.push('Belum ada catatan piket.');
      k.piket.forEach(p => { L.push(`${p.hari}, ${tglPendek(p.tanggal)}: ${p.ya} piket, ${p.tidak} tidak${p.kondisi ? ', kelas ' + p.kondisi : ''}${p.foto ? ', ' + p.foto + ' foto bukti' : ''}`); if (p.namaTidak.length) L.push('Tidak piket: ' + p.namaTidak.join(', ')); });
    }
    if (k.kas) {
      L.push('', '*Kas kelas*', `Saldo: ${rp(k.kas.saldo)} (minggu ini masuk ${rp(k.kas.masuk)}, keluar ${rp(k.kas.keluar)})`);
      k.kas.pengeluaran.forEach(x => L.push(`- ${tglPendek(x.tanggal)} ${x.ket}: ${rp(x.jumlah)}`));
      k.kas.iuran.forEach(i => L.push(`${i.judul}: ${i.lunas} dari ${i.total} siswa sudah lunas`));
    }
    L.push('', '*Tugas*');
    const adaBelum = k.jatuhTempo.filter(t => t.belum.length);
    if (!k.jatuhTempo.length) L.push('Tidak ada tugas yang jatuh tempo.');
    else if (!adaBelum.length) L.push('Semua tugas yang jatuh tempo sudah dikumpulkan.');
    adaBelum.forEach(t => { L.push(`${t.mapel}: ${t.judul} (deadline ${fmt(t.deadline)})`, 'Belum mengumpulkan:'); t.belum.forEach((n, i) => L.push(`${i + 1}. ${n}`)); });
    if (k.menunggak.length) L.push('', 'Masih ada yang belum mengumpulkan dari sebelumnya: ' + k.menunggak.map(t => `${t.judul} (${t.belum} siswa)`).join(', '));
    if (k.akan.length) L.push('', 'Segera jatuh tempo: ' + k.akan.map(t => `${t.judul} (${fmt(t.deadline)})`).join(', '));
    L.push('', 'Kumpulkan di: ' + appUrl());
    return L.join('\n');
  }
  // ----- Laporan per siswa: alpa seminggu dan sebulan, dan teks siap bagikan ke grup -----
  let lpSis = null;
  const HARI_PJ = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'], BLN_PD = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
  const BLN_PJ = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];
  const lpTgl = iso => { const d = new Date(iso + 'T12:00:00+07:00'); return { w: d.getUTCDay(), t: d.getUTCDate(), b: d.getUTCMonth(), y: d.getUTCFullYear() }; };
  const lpGeser = (iso, n) => new Date(Date.parse(iso + 'T12:00:00+07:00') + n * 864e5).toLocaleDateString('sv-SE', { timeZone: 'Asia/Jakarta' });
  const lpTeksTgl = (iso, panjang) => { const d = lpTgl(iso); return `${HARI_PJ[d.w]}, ${d.t} ${panjang ? BLN_PJ[d.b] + ' ' + d.y : BLN_PD[d.b]}`; };
  function lpRentang(r) { // Senin sampai Sabtu saja (Minggu tidak ada KBM)
    let a = r.dari, b = r.sampai; if (lpTgl(a).w === 0) a = lpGeser(a, 1); if (lpTgl(b).w === 0) b = lpGeser(b, -1);
    const da = lpTgl(a), db = lpTgl(b);
    return { a, b, teks: da.b === db.b ? `${da.t}-${db.t} ${BLN_PD[db.b]}` : `${da.t} ${BLN_PD[da.b]}-${db.t} ${BLN_PD[db.b]}` };
  }
  const PENUTUP_ABSEN = 'paling banyak/boleh alpa maksimal 3x dalam sebulan yaa, diatas itu, saya lapor ke BK. jangan sepelein saya';
  const PENUTUP_PIKET = 'List nama nama tersebut diatas dikenakan denda 5k sesuai dengan peraturan yang sudah disepakatin. Next time, kalo emang piket, lapor muka ke divisi kebersihan. Laporan Divisi Kebersihan Mutlak, jadi kalau menurut mereka, mereka nggak ngeliat kalian piket, maka kalian gak piket\n\ntolong ditagih yaa bendahara';
  function pesanAlpa(k, r) {
    const g = lpRentang(r), hari = (k.harian || []).filter(a => a.namaA.length && a.tanggal >= g.a && a.tanggal <= g.b), L = [`Riwayat Absensi Per tanggal ${g.teks}, Yang Alpa:`];
    if (!hari.length) L.push('Tidak ada yang alpa.');
    hari.forEach((a, i) => { L.push(`${i + 1}. ${lpTeksTgl(a.tanggal, false)}`); a.namaA.forEach(n => L.push('- ' + n)); L.push(''); });
    L.push((k.waPenutup && k.waPenutup.alpa) || PENUTUP_ABSEN); return L.join('\n');
  }
  function pesanPiket(k, r) {
    const g = lpRentang(r), hari = (k.piket || []).filter(p => p.namaTidak.length && p.tanggal >= g.a && p.tanggal <= g.b);
    if (!hari.length) return `Riwayat Piket tanggal ${g.teks}: semua yang kebagian piket sudah piket.`;
    const L = [`Riwayat Piket tanggal ${g.teks}. yang gak piket:`];
    hari.forEach((p, i) => { L.push(`${i + 1}. ${lpTeksTgl(p.tanggal, true)}`); p.namaTidak.forEach(n => L.push('* ' + n)); });
    L.push((k.waPenutup && k.waPenutup.piket) || PENUTUP_PIKET); return L.join('\n');
  }
  function lpSiswaHtml(nk) {
    const ks = lpSis && lpSis.kelas.find(x => x.kelas === nk); if (!ks) return '';
    const b = lpSis.batas, ph = ks.siswa.filter(s => s.perhatian.minggu || s.perhatian.bulan), tg = a => a.map(t => tglPendek(t)).join(', ');
    const bulan = (() => { const d = lpTgl(lpSis.bulanDari); return BLN_PJ[d.b] + ' ' + d.y; })();
    const isi = ph.length ? ph.map(s => `<div class="item"><div class="grow"><div class="t">${esc(s.nama)}</div>${s.perhatian.minggu ? `<div class="late">Alpa ${s.minggu.A}x dalam seminggu: ${esc(tg(s.tglAlpaMinggu))}</div>` : ''}${s.perhatian.bulan ? `<div class="late">Alpa ${s.bulan.A}x bulan ini: ${esc(tg(s.tglAlpa))}</div>` : ''}</div></div>`).join('') : '<p class="muted">Tidak ada siswa yang melewati batas alpa.</p>';
    const baris = ks.siswa.map(s => `<tr><td>${esc(s.nama)}</td><td>${s.minggu.A || '–'}</td><td${s.perhatian.bulan ? ' class="late"' : ''}><strong>${s.bulan.A || '–'}</strong></td><td>${s.bulan.S || '–'}</td><td>${s.bulan.I || '–'}</td><td>${s.tidakPiketBulan || '–'}</td></tr>`).join('');
    return `<h3 style="margin:14px 0 4px">Perlu perhatian</h3><div class="muted" style="margin-bottom:6px">Batas: alpa ${b.minggu}x atau lebih dalam seminggu, atau lebih dari ${b.bulan}x dalam sebulan (${esc(bulan)}). Dari absen harian kelas.</div>${isi}`
      + `<details style="margin-top:8px"><summary style="cursor:pointer;font-weight:700;min-height:44px;display:flex;align-items:center">Rekap per siswa (${ks.siswa.length})</summary><div class="tablewrap"><table><thead><tr><th>Nama</th><th>Alpa<br>minggu</th><th>Alpa<br>bulan</th><th>Sakit<br>bulan</th><th>Izin<br>bulan</th><th>Tdk piket<br>bulan</th></tr></thead><tbody>${baris}</tbody></table></div></details>`;
  }
  function lpKartu(k, i) {
    const abs = k.absensi.length ? k.absensi.map(a => `<div class="item"><div class="grow"><div class="t">${esc(a.mapel)} · pertemuan ${a.pertemuan}</div><div class="muted">${tglPendek(a.tanggal)} · hadir ${a.H}, sakit ${a.S}, izin ${a.I}, alpa ${a.A}</div>`
      + lpNama.filter(([, f]) => a[f].length).map(([lb, f]) => `<div class="${lb === 'Alpa' ? 'late' : 'muted'}">${lb}: ${esc(a[f].join(', '))}</div>`).join('') + '</div></div>').join('')
      : '<p class="muted">Tidak ada absensi tercatat di rentang ini.</p>';
    const hr = k.harian ? '<h3 style="margin:14px 0 4px">Absensi harian kelas</h3>' + (k.harian.length ? k.harian.map(a => `<div class="item"><div class="grow"><div class="t">${tglPendek(a.tanggal)}</div><div class="muted">hadir ${a.H}, sakit ${a.S}, izin ${a.I}, alpa ${a.A}</div>`
      + lpNama.filter(([, f]) => a[f].length).map(([lb, f]) => `<div class="${lb === 'Alpa' ? 'late' : 'muted'}">${lb}: ${esc(a[f].join(', '))}</div>`).join('')
      + (a.suratBelum.length ? `<div class="late">Surat sakit belum diupload: ${esc(a.suratBelum.join(', '))}</div>` : '') + '</div></div>').join('') : '<p class="muted">Belum ada absensi harian di rentang ini.</p>') : '';
    const pk = k.piket ? '<h3 style="margin:14px 0 4px">Piket kelas</h3>' + (k.piket.length ? k.piket.map(p => `<div class="item"><div class="grow"><div class="t">${esc(p.hari)}, ${tglPendek(p.tanggal)}${p.kondisi ? ' · kelas ' + esc(p.kondisi) : ''}</div><div class="muted">${p.ya} piket, ${p.tidak} tidak${p.foto ? ' · ' + p.foto + ' foto bukti' : ''}</div>`
      + (p.namaTidak.length ? `<div class="late">Tidak piket: ${esc(p.namaTidak.join(', '))}</div>` : '') + (p.catatan ? `<div class="muted">${esc(p.catatan)}</div>` : '') + '</div></div>').join('') : '<p class="muted">Belum ada catatan piket di rentang ini.</p>') : '';
    const ks = k.kas ? '<h3 style="margin:14px 0 4px">Kas kelas</h3>' + item('Saldo', `<strong>${rp(k.kas.saldo)}</strong>`, `Minggu ini: masuk ${rp(k.kas.masuk)}, keluar ${rp(k.kas.keluar)}`, '')
      + k.kas.pengeluaran.map(x => `<div class="muted">${tglPendek(x.tanggal)}: ${esc(x.ket)} (${rp(x.jumlah)})</div>`).join('') + k.kas.iuran.map(i => `<div class="muted">${esc(i.judul)}: ${i.lunas} dari ${i.total} siswa lunas</div>`).join('') : '';
    const tg = k.jatuhTempo.length ? k.jatuhTempo.map(t => `<div class="item"><div class="grow"><div class="muted">${esc(t.mapel)}</div><div class="t">${esc(t.judul)}</div><div class="muted">Deadline ${fmt(t.deadline)}</div>`
      + (t.belum.length ? `<div class="late">Belum kumpul (${t.belum.length} dari ${t.total}): ${esc(t.belum.join(', '))}</div>` : '<div class="muted">Semua sudah kumpul.</div>') + '</div></div>').join('')
      : '<p class="muted">Tidak ada tugas yang jatuh tempo di rentang ini.</p>';
    const tunggak = k.menunggak.length ? '<div class="muted" style="margin-top:8px"><strong>Masih ada yang belum kumpul dari sebelumnya:</strong><br>' + k.menunggak.map(t => `${esc(t.judul)} (${t.belum} siswa)`).join('<br>') + '</div>' : '';
    const akan = k.akan.length ? '<div class="muted" style="margin-top:8px"><strong>Segera jatuh tempo:</strong><br>' + k.akan.map(t => `${esc(t.judul)} (${fmt(t.deadline)})`).join('<br>') + '</div>' : '';
    return `<div class="panel"><div class="row"><h2 style="margin:0">${esc(k.kelas)}</h2><button class="ghost small" data-wa="${i}">Bagikan</button></div>`
      + (k.harian ? `<div style="display:flex;gap:6px;flex-wrap:wrap;margin:8px 0"><button class="small" type="button" data-waalpa="${i}">Teks absensi (alpa)</button><button class="small" type="button" data-wapiket="${i}">Teks piket (denda)</button>${me && me.role === 'admin' ? `<button class="ghost small" type="button" data-watpl="${i}">Atur penutup WA</button>` : ''}</div>` : '') + lpSiswaHtml(k.kelas)
      + `<h3 style="margin:14px 0 4px">Absensi</h3>${abs}${hr}${pk}${ks}<h3 style="margin:14px 0 4px">Tugas</h3>${tg}${tunggak}${akan}</div>`;
  }
  async function loadMingguan() {
    if (!$('lpSampai').value) $('lpSampai').value = hariIni();
    $('lpBody').innerHTML = skBerisi(skKartu(3));
    try {
      const [r, rs] = await Promise.all([api('laporanMingguan', { sampai: $('lpSampai').value }), api('laporanSiswa', { sampai: $('lpSampai').value }).catch(() => null)]); lpData = r; lpSis = rs;
      $('lpRentang').textContent = `${tglPendek(r.dari)} – ${tglPendek(r.sampai)}`;
      $('lpBody').innerHTML = '<div class="cards-grid">' + r.kelas.map(lpKartu).join('') + '</div>';
    } catch (e) { $('lpBody').innerHTML = ''; msg('adminMsg', e.message); }
  }
  let lbKelasAuto = '', lbPresetAuto = '';
  async function loadLaporan() {
    $('lpTitle').textContent = 'Laporan kelas';
    $('lpBulan').hidden = false; $('lpMingguWrap').hidden = true; $('lpModeWa').hidden = false;
    let daftar = me && me.role === 'wali' ? (me.kelasWali || []) : (kelasModulList && kelasModulList.length ? kelasModulList : []);
    if (!daftar.length && lpData && lpData.kelas) daftar = lpData.kelas.filter(k => k.harian).map(k => k.kelas);
    if (!daftar.length && opsi && opsi.kelas) daftar = opsi.kelas.map(k => k.nama);
    if (!daftar.length && kelasData && kelasData.kelas) daftar = [kelasData.kelas];
    const cur = lbKelasAuto && daftar.includes(lbKelasAuto) ? lbKelasAuto : $('lbKelas').value;
    lbKelasAuto = '';
    $('lbKelas').innerHTML = daftar.map(k => `<option value="${esc(k)}">${esc(k)}</option>`).join('');
    if (cur && daftar.includes(cur)) $('lbKelas').value = cur;
    if (!$('lbBulan').value) $('lbBulan').value = hariIni().slice(0, 7);
    if (!$('lbDari').value || !$('lbSampai').value) lbIsiSemester();
    lbSyncMode();
    if ($('lbKelas').value) {
      await lbTampilkan();
      if (lbPresetAuto) { const pr = lbPresetAuto; lbPresetAuto = ''; lbTerapkanPreset(pr); }
    } else $('lbIsi').innerHTML = '<div class="panel"><p class="muted" style="margin:0">Belum ada kelas aktif yang bisa dibuatkan laporan.</p></div>';
  }
  $('lpSampai').onchange = loadMingguan;
  $('lpBack').onclick = () => goAdmin('pHome');
  $('lpModeWa').onclick = () => {
    $('lpTitle').textContent = 'Rekap mingguan & WA';
    $('lpBulan').hidden = true; $('lpMingguWrap').hidden = false; $('lpModeWa').hidden = true;
    loadMingguan();
  };
  $('lbBuka').onclick = () => {
    $('lpTitle').textContent = 'Laporan kelas';
    $('lpMingguWrap').hidden = true; $('lpBulan').hidden = false; $('lpModeWa').hidden = false;
    if (!lbData) loadLaporan();
  };

  // ---------- Laporan kelas resmi untuk dicetak (Rapat Kenaikan Kelas, Akreditasi & Orang Tua) ----------
  let lbData = null, lbMode = 'bulan';
  function lbIsiSemester() {
    const t = hariIni(), y = Number(t.slice(0, 4)), m = Number(t.slice(5, 7));
    $('lbDari').value = `${m >= 7 ? y : y - 1}-07-01`; $('lbSampai').value = t;
  }
  function lbSyncMode() {
    $('lbWrapBulan').hidden = lbMode !== 'bulan';
    $('lbWrapRentang').hidden = lbMode !== 'rentang';
    document.querySelectorAll('[data-lbmode]').forEach(b => b.classList.toggle('on', b.dataset.lbmode === lbMode));
  }
  document.querySelectorAll('[data-lbmode]').forEach(b => b.onclick = () => { lbMode = b.dataset.lbmode; lbSyncMode(); });
  $('lbSemBtn').onclick = () => { lbIsiSemester(); lbTampilkan(); };
  function lbSyncCatatanPrint() {
    const el = $('lbCatatanPrint'), tx = $('lbCatatanTxt');
    if (el && tx) el.textContent = tx.value.trim() || 'Tidak ada catatan tambahan.';
  }
  const lbBuktiCache = {};
  let lbLampSeq = 0, lbLampJanji = null;
  function lbSyncSheets() {
    const wrap = $('lbSheets'); if (!wrap) return;
    const perLembar = !$('lbPerLembarChk') || $('lbPerLembarChk').checked;
    wrap.classList.toggle('per-lembar', perLembar);
    const sheets = Array.from(wrap.querySelectorAll('.doc-sheet'));
    const visible = sheets.filter(s => !s.hidden);
    visible.forEach((s, idx) => {
      const badge = s.querySelector('[data-lblembar]');
      if (badge) badge.textContent = perLembar ? `Lembar ${idx + 1} / ${visible.length}` : '';
      const head = s.querySelector('.doc-head');
      if (head) head.classList.toggle('doc-subhead', idx > 0);
    });
    const ttd = $('lbTtdBox');
    if (ttd && visible.length) {
      const utama = visible.filter(s => s.dataset.lbwrap !== 'lampSurat' && s.dataset.lbwrap !== 'lampNota');
      (utama.length ? utama[utama.length - 1] : visible[visible.length - 1]).appendChild(ttd);
      ttd.hidden = false;
    } else if (ttd) {
      ttd.hidden = true;
    }
  }
  function lbUpdLampStat() {
    const upd = (jenis, statId) => {
      const el = $(statId); if (!el) return;
      const cards = Array.from(document.querySelectorAll(`[data-lblamp="${jenis}"]`));
      if (!cards.length) { el.textContent = ''; return; }
      const ok = cards.filter(c => c.dataset.lbstate === 'ok').length;
      const err = cards.filter(c => c.dataset.lbstate === 'err').length;
      if (ok === cards.length) el.textContent = `✓ ${ok} foto siap cetak`;
      else if (err && ok + err === cards.length) el.textContent = `${ok}/${cards.length} siap · ${err} gagal`;
      else el.textContent = `Memuat foto (${ok}/${cards.length})…`;
    };
    upd('surat', 'lbLampSuratStat');
    upd('nota', 'lbLampNotaStat');
  }
  async function lbMuatSatuKartu(card, seq) {
    if (!card || !lbData) return;
    const key = card.dataset.lbkey, jenis = card.dataset.lblamp, box = card.querySelector('.doc-lamp-imgwrap');
    if (!box) return;
    const pasang = url => {
      box.innerHTML = `<img src="${url}" alt="${esc(card.dataset.lbalt || 'Foto bukti')}" loading="eager">`;
      card.dataset.lbstate = 'ok';
      lbUpdLampStat();
    };
    if (lbBuktiCache[key]) { pasang(lbBuktiCache[key]); return; }
    card.dataset.lbstate = 'load';
    box.innerHTML = `<div class="doc-lamp-ph">Memuat foto ${jenis === 'nota' ? 'nota' : 'surat'}…</div>`;
    try {
      const r = jenis === 'nota'
        ? await api('kasNota', { kelas: lbData.kelas, id: card.dataset.lbid })
        : await api('suratFoto', { id: card.dataset.lbid, nis: card.dataset.lbnis });
      if (seq !== lbLampSeq || !card.isConnected) return;
      lbBuktiCache[key] = r.dataUrl;
      pasang(r.dataUrl);
    } catch (e) {
      if (seq !== lbLampSeq || !card.isConnected) return;
      card.dataset.lbstate = 'err';
      box.innerHTML = '<div class="doc-lamp-ph err">Gagal memuat foto. <button class="doc-linkbtn noprint" type="button" data-lbretry="1">Coba lagi</button></div>';
      lbUpdLampStat();
    }
  }
  async function lbMuatLampiran(paksaUlang) {
    if (!lbData) return;
    const seq = lbLampSeq;
    const cards = Array.from(document.querySelectorAll('#lbSheets .doc-sheet:not([hidden]) [data-lblamp]'))
      .filter(c => c.dataset.lbstate !== 'ok' && (paksaUlang || c.dataset.lbstate !== 'load'));
    lbUpdLampStat();
    if (!cards.length) return;
    let idx = 0;
    const worker = async () => {
      while (idx < cards.length && seq === lbLampSeq) {
        const c = cards[idx++];
        if (c && c.dataset.lbstate !== 'ok') await lbMuatSatuKartu(c, seq);
      }
    };
    await Promise.all(Array.from({ length: Math.min(3, cards.length) }, worker));
  }
  async function lbCetakSekarang(btn) {
    const labelAsli = btn ? btn.textContent : '';
    const adaBelum = () => Array.from(document.querySelectorAll('#lbSheets .doc-sheet:not([hidden]) [data-lblamp]')).some(c => c.dataset.lbstate !== 'ok');
    if (adaBelum()) {
      if (btn) { btn.disabled = true; btn.textContent = 'Menyiapkan foto lampiran…'; }
      try {
        if (lbLampJanji) await lbLampJanji;
        if (adaBelum()) await lbMuatLampiran(true);
        const imgs = Array.from(document.querySelectorAll('#lbSheets .doc-sheet:not([hidden]) .doc-lamp-imgwrap img'));
        await Promise.all(imgs.map(img => img.complete ? (img.decode ? img.decode().catch(() => {}) : Promise.resolve())
          : new Promise(res => { img.onload = img.onerror = res; setTimeout(res, 4000); })));
      } catch (e) {}
      if (btn) { btn.disabled = false; btn.textContent = labelAsli; }
    }
    lbSyncCatatanPrint();
    lbSyncSheets();
    window.print();
  }
  function lbTerapkanPreset(pr) {
    const set = pr === 'ortu' ? new Set(['absensi', 'kas', 'pengeluaran', 'catatan', 'lampSurat', 'lampNota'])
      : pr === 'kas' ? new Set(['kas', 'pengeluaran', 'catatan', 'lampNota'])
      : new Set(['absensi', 'kas', 'pengeluaran', 'piket', 'sikap', 'tugas', 'catatan', 'lampSurat', 'lampNota']);
    document.querySelectorAll('[data-lbsec]').forEach(c => {
      c.checked = set.has(c.dataset.lbsec);
      const w = document.querySelector(`[data-lbwrap="${c.dataset.lbsec}"]`);
      if (w) w.hidden = !c.checked;
    });
    lbSyncSheets();
    lbLampJanji = lbMuatLampiran(false);
    document.querySelectorAll('[data-lbpr]').forEach(b => b.classList.toggle('on', b.dataset.lbpr === pr));
  }
  document.querySelectorAll('[data-lbpr]').forEach(b => b.onclick = () => lbTerapkanPreset(b.dataset.lbpr));
  $('lbCetakAtas').onclick = () => lbCetakSekarang($('lbCetakAtas'));

  function lbHtml(d) {
    const periodeLabel = d.mode === 'rentang'
      ? `${laTglLengkap(d.dari)} – ${laTglLengkap(d.sampai)}`
      : laBlnNama(d.bulan);
    const cetakTgl = laTglLengkap(hariIni());
    const yt = v => v === 'ya' ? 'Ya' : v === 'tidak' ? 'Tidak' : '–';
    const KOND = { aman: 'Aman', perlu_perhatian: 'Perlu perhatian', bermasalah: 'Bermasalah' };
    const STN_L = { S: 'Sakit', I: 'Izin', A: 'Alpa' };
    const bolehLihatBukti = me && (me.role === 'admin' || me.role === 'wali');
    const chk = (id, label) => `<label class="noprint" style="display:inline-flex;align-items:center;gap:5px;margin:0 12px 4px 0;font-weight:500;font-size:.875rem"><input type="checkbox" data-lbsec="${id}" checked style="width:auto;margin:0"> ${label}</label>`;
    const sec = (id, no, title, body, aksi) => `<section class="doc-sec" data-lbwrap="${id}"><div class="doc-sec-h"><h3>${no}. ${title}</h3>${aksi || ''}</div>${body}</section>`;

    // --- KPI Eksekutif (4 kotak: sekali lihat langsung paham) ---
    const ab = d.absensi;
    const kpiAbCls = ab.persen == null ? '' : ab.persen >= 90 ? 'ok' : ab.persen >= 80 ? 'warn' : 'bad';
    const suratTot = (ab.suratAda || 0) + (ab.suratBelum || 0);
    const kpiSrCls = suratTot === 0 ? '' : ab.suratBelum === 0 ? 'ok' : 'bad';
    const cek = d.kas.cekTerakhir;
    const kpiKasCls = !cek ? '' : cek.cocok ? 'ok' : 'bad';
    const kpiPkCls = d.piket.persen == null ? '' : d.piket.persen >= 85 && !d.piket.kondisi.kotor ? 'ok' : 'warn';
    const kpis = `<div class="doc-kpis">
      <div class="doc-kpi ${kpiAbCls}"><div class="k-l">Kehadiran kelas</div><div class="k-n">${ab.persen == null ? '–' : ab.persen + '%'}</div><div class="k-s">${ab.hari.length} hari · S ${ab.S} · I ${ab.I} · A ${ab.A}</div></div>
      <div class="doc-kpi ${kpiSrCls}"><div class="k-l">Kelengkapan surat</div><div class="k-n">${suratTot ? `${ab.suratAda || 0}/${suratTot}` : '–'}</div><div class="k-s">${suratTot ? (ab.suratBelum ? ab.suratBelum + ' surat sakit belum ada' : 'Semua surat sakit lengkap') : 'Tidak ada sakit wajib surat'}</div></div>
      <div class="doc-kpi ${kpiKasCls}"><div class="k-l">Saldo kas akhir</div><div class="k-n">${rp(d.kas.saldoAkhir)}</div><div class="k-s">${cek ? (cek.cocok ? '✓ Uang fisik cocok (' + tglPendek(cek.tanggal) + ')' : 'Selisih fisik ' + rp(cek.selisih)) : `Masuk ${rp(d.kas.masuk)} · Keluar ${rp(d.kas.keluar)}`}</div></div>
      <div class="doc-kpi ${kpiPkCls}"><div class="k-l">Piket kebersihan</div><div class="k-n">${d.piket.persen == null ? '–' : d.piket.persen + '%'}</div><div class="k-s">${d.piket.catatan} hr piket · ${d.piket.kondisi.bersih} bersih${d.piket.kondisi.kotor ? ', ' + d.piket.kondisi.kotor + ' kotor' : ''}</div></div>
    </div>`;

    // --- 1. Absensi & Surat ---
    const perSiswa = ab.perSiswa || [];
    const perhatian = perSiswa.filter(s => s.A >= 2).sort((a, b) => b.A - a.A || a.nama.localeCompare(b.nama));
    const perhatianHtml = perhatian.length
      ? `<div class="doc-sub">Siswa perlu perhatian (Alpa ≥ 2 kali)</div><div class="doc-twrap"><table class="doc-tbl">
          <thead><tr><th class="ctr" style="width:32px">No</th><th>Nama Siswa</th><th class="ctr" style="width:60px">Alpa</th><th class="ctr" style="width:55px">Sakit</th><th class="ctr" style="width:55px">Izin</th><th class="ctr" style="width:72px">% Hadir</th></tr></thead>
          <tbody>${perhatian.map((s, i) => `<tr><td class="ctr">${i + 1}</td><td><strong>${esc(s.nama)}</strong></td><td class="ctr"><span class="doc-b bad">${s.A}x</span></td><td class="ctr">${s.S}</td><td class="ctr">${s.I}</td><td class="ctr">${s.persen == null ? '–' : s.persen + '%'}</td></tr>`).join('')}</tbody>
        </table></div>`
      : (ab.hari.length ? '<div class="doc-okbox">Tidak ada siswa dengan catatan alpa 2 kali atau lebih pada periode ini.</div>' : '');

    const suratList = ab.suratList || [];
    const suratHtml = suratList.length
      ? `<div class="doc-sub">Daftar ketidakhadiran (Sakit / Izin) &amp; bukti surat (${suratList.length} catatan)</div><div class="doc-twrap"><table class="doc-tbl">
          <thead><tr><th class="ctr" style="width:32px">No</th><th style="width:96px">Tanggal</th><th>Nama Siswa</th><th class="ctr" style="width:68px">Status</th><th style="width:140px">Bukti Surat</th></tr></thead>
          <tbody>${suratList.map((x, i) => {
            const badge = x.surat ? '<span class="doc-b ok">✓ Surat ada</span>'
              : x.wajib ? '<span class="doc-b bad">✗ Belum ada</span>'
              : '<span class="doc-b mut">Opsional</span>';
            const lihat = bolehLihatBukti && x.surat ? `<button class="doc-linkbtn noprint" type="button" data-lbsurat="${esc(x.id + '|' + x.nis)}" data-lbnama="${esc(x.nama)}">Lihat</button>` : '';
            return `<tr><td class="ctr">${i + 1}</td><td>${esc(tglPendek(x.tanggal))}</td><td>${esc(x.nama)}</td><td class="ctr">${esc(STN_L[x.status] || x.status)}</td><td>${badge}${lihat}</td></tr>`;
          }).join('')}</tbody>
        </table></div>`
      : (ab.hari.length ? '<p class="doc-note">Tidak ada catatan sakit atau izin pada periode ini.</p>' : '');

    const allSisHtml = perSiswa.length
      ? `<div class="noprint" style="margin:8px 0 4px"><label style="display:inline-flex;gap:6px;align-items:center;font-weight:500;font-size:.875rem;margin:0"><input type="checkbox" id="lbAllSisChk" style="width:auto;margin:0"> Sertakan rekap absensi seluruh siswa (${perSiswa.length} siswa)</label></div>
        <div id="lbAllSisWrap" hidden><div class="doc-sub">Rekap kehadiran per siswa</div><div class="doc-twrap"><table class="doc-tbl">
          <thead><tr><th class="ctr" style="width:32px">No</th><th style="width:82px">NIS</th><th>Nama Siswa</th><th class="ctr" style="width:44px">H</th><th class="ctr" style="width:44px">S</th><th class="ctr" style="width:44px">I</th><th class="ctr" style="width:44px">A</th><th class="ctr" style="width:62px">% Hadir</th></tr></thead>
          <tbody>${perSiswa.map((s, i) => `<tr><td class="ctr">${i + 1}</td><td>${esc(s.nis)}</td><td>${esc(s.nama)}</td><td class="ctr">${s.H}</td><td class="ctr">${s.S}</td><td class="ctr">${s.I}</td><td class="ctr">${s.A ? `<span class="doc-b bad">${s.A}</span>` : '0'}</td><td class="ctr">${s.persen == null ? '–' : s.persen + '%'}</td></tr>`).join('')}</tbody>
        </table></div></div>` : '';

    const abLibGroups = liburKelompokkan(ab.liburDetail || []);
    const abLibHtml = abLibGroups.length
      ? `<p class="doc-note"><strong>Periode tanpa KBM (absen harian &amp; piket dijeda):</strong> ${abLibGroups.map(g => `${esc(g.keterangan)} (${esc(liburRentangTeks(g.dari, g.sampai))}, ${g.tanggalList.length} hari)`).join(' · ')}.</p>`
      : '';
    const absensiBody = (ab.hari.length
      ? `<p class="doc-note">Tercatat <strong>${ab.hari.length} hari sekolah</strong>: Hadir <strong>${ab.H}</strong>, Sakit <strong>${ab.S}</strong>, Izin <strong>${ab.I}</strong>, Alpa <strong>${ab.A}</strong> (rata-rata kehadiran <strong>${ab.persen == null ? '–' : ab.persen + '%'}</strong>).</p>${abLibHtml}${perhatianHtml}${suratHtml}${allSisHtml}`
      : `<p class="doc-note">Belum ada data absensi harian tercatat pada periode ini.</p>${abLibHtml}`);
    const absensiAksi = '<button class="ghost small noprint" type="button" id="lbLapAbsen">Cetak matriks absensi (v / s / i / a)</button>';

    // --- 2. Keuangan Kas Kelas (transparan untuk orang tua) ---
    const kasFlow = `<div class="doc-flow">
      <div class="doc-fbox"><div class="fl">Saldo awal</div><div class="fv">${rp(d.kas.saldoAwal)}</div><div class="fs">Sebelum ${esc(tglPendek(d.dari))}</div></div>
      <div class="doc-fbox"><div class="fl">+ Pemasukan</div><div class="fv">${rp(d.kas.masuk)}</div><div class="fs">Iuran ${rp(d.kas.masukIuran ?? d.kas.masuk)}${d.kas.masukLain ? ' · Lain ' + rp(d.kas.masukLain) : ''}</div></div>
      <div class="doc-fbox"><div class="fl">− Pengeluaran</div><div class="fv">${rp(d.kas.keluar)}</div><div class="fs">${d.kas.pengeluaran.length} transaksi</div></div>
      <div class="doc-fbox akhir"><div class="fl">= Saldo akhir</div><div class="fv">${rp(d.kas.saldoAkhir)}</div><div class="fs">Per ${esc(tglPendek(d.sampai))}</div></div>
    </div>`;
    const cekHtml = cek
      ? (cek.cocok
          ? `<div class="doc-okbox"><strong>Verifikasi uang fisik (${esc(tglPendek(cek.tanggal))}):</strong> Saldo catatan (${rp(cek.catatan)}) <strong>cocok</strong> dengan uang tunai yang dipegang bendahara (${rp(cek.fisik)}).</div>`
          : `<div class="doc-alert"><strong>Verifikasi uang fisik (${esc(tglPendek(cek.tanggal))}):</strong> Uang fisik ${rp(cek.fisik)} vs saldo catatan ${rp(cek.catatan)} — <strong>selisih ${rp(cek.selisih)}</strong>.</div>`)
      : '';
    const iuranHtml = d.kas.iuran && d.kas.iuran.length
      ? `<div class="doc-sub">Status iuran siswa</div><div class="doc-twrap"><table class="doc-tbl">
          <thead><tr><th class="ctr" style="width:32px">No</th><th>Nama Iuran</th><th class="num" style="width:96px">Nominal</th><th class="ctr" style="width:96px">Lunas</th><th class="num" style="width:140px">Terkumpul</th></tr></thead>
          <tbody>${d.kas.iuran.map((i, idx) => {
            const pctI = i.jumlahSiswa ? Math.round(i.lunas / i.jumlahSiswa * 100) : 0;
            return `<tr><td class="ctr">${idx + 1}</td><td>${esc(i.judul)}</td><td class="num">${rp(i.nominal)}</td><td class="ctr"><span class="doc-b ${pctI === 100 ? 'ok' : pctI >= 70 ? 'warn' : 'bad'}">${i.lunas}/${i.jumlahSiswa} (${pctI}%)</span></td><td class="num"><strong>${rp(i.terkumpul)}</strong></td></tr>`;
          }).join('')}</tbody>
        </table></div>` : '';
    const masukLainHtml = d.kas.pemasukanLain && d.kas.pemasukanLain.length
      ? `<div class="doc-sub">Pemasukan lain (di luar iuran)</div><div class="doc-twrap"><table class="doc-tbl">
          <thead><tr><th class="ctr" style="width:32px">No</th><th style="width:96px">Tanggal</th><th>Keterangan</th><th class="num" style="width:110px">Nominal</th></tr></thead>
          <tbody>${d.kas.pemasukanLain.map((x, idx) => `<tr><td class="ctr">${idx + 1}</td><td>${esc(tglPendek(x.tanggal))}</td><td>${esc(x.ket)}</td><td class="num">${rp(x.jumlah)}</td></tr>`).join('')}</tbody>
        </table></div>` : '';
    const katHtml = d.kas.perKategori && d.kas.perKategori.some(x => x.kategori !== 'Lainnya')
      ? `<div class="doc-sub">Ringkasan pengeluaran per kategori</div><div class="doc-twrap"><table class="doc-tbl">
          <thead><tr><th>Kategori</th><th class="num" style="width:120px">Jumlah</th><th class="ctr" style="width:68px">Porsi</th></tr></thead>
          <tbody>${d.kas.perKategori.map(k => `<tr><td>${esc(k.kategori)}</td><td class="num">${rp(k.jumlah)}</td><td class="ctr">${d.kas.keluar ? Math.round(k.jumlah / d.kas.keluar * 100) + '%' : '–'}</td></tr>`).join('')}</tbody>
        </table></div>` : '';
    const keluarHtml = d.kas.pengeluaran.length
      ? `<div class="doc-sub">Rincian penggunaan uang kas (pengeluaran)</div><div class="doc-twrap"><table class="doc-tbl">
          <thead><tr><th class="ctr" style="width:32px">No</th><th style="width:96px">Tanggal</th><th>Keterangan Pengeluaran</th><th class="num" style="width:110px">Nominal</th><th style="width:128px">Bukti Nota</th></tr></thead>
          <tbody>${d.kas.pengeluaran.map((x, idx) => {
            const nb = x.adaNota ? '<span class="doc-b ok">✓ Ada nota</span>' : '<span class="doc-b warn">Tanpa nota</span>';
            const lihat = bolehLihatBukti && x.adaNota && x.id ? `<button class="doc-linkbtn noprint" type="button" data-lbnota="${esc(x.id)}">Lihat</button>` : '';
            return `<tr><td class="ctr">${idx + 1}</td><td>${esc(tglPendek(x.tanggal))}</td><td>${esc(x.ket)}</td><td class="num">${rp(x.jumlah)}</td><td>${nb}${lihat}</td></tr>`;
          }).join('')}</tbody>
          <tfoot><tr><td colspan="3" style="text-align:right">Total Pengeluaran</td><td class="num">${rp(d.kas.keluar)}</td><td></td></tr></tfoot>
        </table></div>`
      : '<p class="doc-note">Tidak ada pengeluaran kas pada periode ini.</p>';
    const kasSisList = d.kas.perSiswa || [];
    const kasSisHtml = kasSisList.length && d.kas.iuran && d.kas.iuran.length
      ? `<div data-lbwrap="kasSiswa" hidden><div class="doc-sub">Rincian iuran kas per siswa (arsip internal wali kelas)</div><div class="doc-twrap"><table class="doc-tbl">
          <thead><tr><th class="ctr" style="width:32px">No</th><th>Nama Siswa</th><th class="ctr" style="width:74px">Lunas</th><th class="num" style="width:104px">Dibayar</th><th class="num" style="width:104px">Sisa</th><th class="ctr" style="width:82px">Status</th></tr></thead>
          <tbody>${kasSisList.map((s, idx) => `<tr><td class="ctr">${idx + 1}</td><td>${esc(s.nama)}</td><td class="ctr">${s.lunas}/${s.totalIuran}</td><td class="num">${rp(s.dibayar)}</td><td class="num">${s.sisa ? rp(s.sisa) : '–'}</td><td class="ctr"><span class="doc-b ${s.sisa === 0 ? 'ok' : s.dibayar > 0 ? 'warn' : 'bad'}">${s.sisa === 0 ? 'Lunas' : s.dibayar > 0 ? 'Kurang' : 'Belum'}</span></td></tr>`).join('')}</tbody>
        </table></div></div>` : '';
    const kasBody = kasFlow + cekHtml + iuranHtml + masukLainHtml + kasSisHtml;
    const pengeluaranBody = `<div class="doc-flow" style="grid-template-columns:repeat(3,minmax(0,1fr))">
      <div class="doc-fbox"><div class="fl">Total pengeluaran</div><div class="fv">${rp(d.kas.keluar)}</div><div class="fs">${d.kas.pengeluaran.length} transaksi</div></div>
      <div class="doc-fbox"><div class="fl">Bukti nota lengkap</div><div class="fv">${d.kas.pengeluaran.filter(x => x.adaNota).length}/${d.kas.pengeluaran.length}</div><div class="fs">${d.kas.pengeluaran.filter(x => !x.adaNota).length ? d.kas.pengeluaran.filter(x => !x.adaNota).length + ' tanpa nota' : 'Semua ada nota'}</div></div>
      <div class="doc-fbox akhir"><div class="fl">Sisa saldo kas</div><div class="fv">${rp(d.kas.saldoAkhir)}</div><div class="fs">Per ${esc(tglPendek(d.sampai))}</div></div>
    </div>` + katHtml + keluarHtml;

    // --- 3. Piket Kebersihan (3 lapis: overall, per regu hari Senin-Sabtu, & detail opsional per tanggal) ---
    const tpList = d.piket.tidakPiket || [], pkHari = d.piket.perHari || [], pkHarian = d.piket.harian || [];
    const KOND_PK = { bersih: 'Bersih', cukup: 'Cukup', kotor: 'Kotor' };
    const pkReguHtml = pkHari.length
      ? `<div class="doc-sub">Rekap piket per regu hari</div><div class="doc-twrap"><table class="doc-tbl">
          <thead><tr><th>Regu Hari</th><th class="ctr" style="width:74px">Tercatat</th><th class="ctr" style="width:88px">Kepatuhan</th><th class="ctr" style="width:62px">Bersih</th><th class="ctr" style="width:62px">Cukup</th><th class="ctr" style="width:62px">Kotor</th><th class="ctr" style="width:56px">Foto</th></tr></thead>
          <tbody>${pkHari.map(h => `<tr><td><strong>${esc(h.nama)}</strong></td><td class="ctr">${h.tercatat}x</td><td class="ctr"><span class="doc-b ${h.persen == null ? 'mut' : h.persen >= 85 ? 'ok' : h.persen >= 70 ? 'warn' : 'bad'}">${h.persen == null ? '–' : h.persen + '%'}</span></td><td class="ctr">${h.bersih}</td><td class="ctr">${h.cukup}</td><td class="ctr">${h.kotor ? `<span class="doc-b bad">${h.kotor}</span>` : '0'}</td><td class="ctr">${h.foto}</td></tr>`).join('')}</tbody>
        </table></div>` : '';
    const pkDetailHtml = pkHarian.length
      ? `<div data-lbwrap="piketDetail" hidden><div class="doc-sub">Rincian piket harian per tanggal</div><div class="doc-twrap"><table class="doc-tbl">
          <thead><tr><th class="ctr" style="width:32px">No</th><th style="width:128px">Tanggal</th><th class="ctr" style="width:70px">Piket</th><th class="ctr" style="width:72px">Kondisi</th><th>Tidak Piket / Catatan</th><th class="ctr" style="width:46px">Foto</th></tr></thead>
          <tbody>${pkHarian.map((x, idx) => {
            const totP = x.ya + x.tidak;
            const kCls = x.kondisi === 'bersih' ? 'ok' : x.kondisi === 'cukup' ? 'warn' : x.kondisi === 'kotor' ? 'bad' : 'mut';
            const ketParts = [];
            if (x.tidakList && x.tidakList.length) ketParts.push(`<strong>Tidak piket:</strong> ${esc(x.tidakList.join(', '))}`);
            if (x.catatan) ketParts.push(esc(x.catatan));
            return `<tr><td class="ctr">${idx + 1}</td><td>${esc(x.hari)}, ${esc(tglPendek(x.tanggal))}</td><td class="ctr">${totP ? `${x.ya}/${totP}` : '–'}</td><td class="ctr"><span class="doc-b ${kCls}">${esc(KOND_PK[x.kondisi] || '–')}</span></td><td>${ketParts.join(' · ') || '<span style="color:#64748B">Semua terlaksana</span>'}</td><td class="ctr">${x.foto}</td></tr>`;
          }).join('')}</tbody>
        </table></div></div>` : '';
    const piketBody = d.piket.catatan
      ? `<div class="doc-twrap"><table class="doc-tbl">
          <thead><tr><th class="ctr">Hari Tercatat</th><th class="ctr">Kepatuhan Piket</th><th class="ctr">Kelas Bersih</th><th class="ctr">Cukup</th><th class="ctr">Kotor</th><th class="ctr">Foto Bukti</th></tr></thead>
          <tbody><tr><td class="ctr"><strong>${d.piket.catatan}</strong></td><td class="ctr"><span class="doc-b ${d.piket.persen >= 85 ? 'ok' : d.piket.persen >= 70 ? 'warn' : 'bad'}">${d.piket.persen == null ? '–' : d.piket.persen + '%'}</span></td><td class="ctr">${d.piket.kondisi.bersih}x</td><td class="ctr">${d.piket.kondisi.cukup}x</td><td class="ctr">${d.piket.kondisi.kotor}x</td><td class="ctr">${d.piket.foto}</td></tr></tbody>
        </table></div>`
        + pkReguHtml
        + (tpList.length ? `<p class="doc-note"><strong>Siswa tidak melaksanakan piket:</strong> ${tpList.map(x => `${esc(x.nama)} (${x.kali}x${x.tanggal && x.tanggal.length ? ': ' + x.tanggal.map(tglPendek).join(', ') : ''})`).join('; ')}.</p>` : '<p class="doc-note">Seluruh siswa yang bertugas melaksanakan piket sesuai jadwal.</p>')
        + (d.piket.catatanList.length ? '<p class="doc-note"><strong>Catatan:</strong> ' + d.piket.catatanList.map(x => `${tglPendek(x.tanggal)}: ${esc(x.catatan)}`).join(' · ') + '</p>' : '')
        + pkDetailHtml
      : '<p class="doc-note">Belum ada catatan piket pada periode ini.</p>';

    // --- 4. Catatan Keamanan (insidental) ---
    const sikapBody = d.keamanan && d.keamanan.tercatat
      ? `<p class="doc-note">Tercatat <strong>${d.keamanan.tercatat} laporan</strong>: Aman <strong>${d.keamanan.kondisi.aman}x</strong> · Perlu perhatian ${d.keamanan.kondisi.perlu_perhatian}x · Bermasalah ${d.keamanan.kondisi.bermasalah}x.</p>`
        + (d.keamanan.catatanList.length ? '<p class="doc-note"><strong>Catatan keamanan:</strong> ' + d.keamanan.catatanList.map(x => `${tglPendek(x.tanggal)} (${esc(KOND[x.kondisi] || x.kondisi)}): ${esc(x.catatan)}`).join(' · ') + '</p>' : '')
      : '<p class="doc-note">Tidak ada catatan kejadian keamanan pada periode ini (kelas kondusif).</p>';

    // --- 5. Ketuntasan Tugas ---
    const tugasBody = d.tugas.length
      ? `<div class="doc-twrap"><table class="doc-tbl">
          <thead><tr><th class="ctr" style="width:32px">No</th><th style="width:140px">Mapel</th><th>Judul Tugas</th><th class="ctr" style="width:92px">Terkumpul</th><th class="ctr" style="width:60px">%</th></tr></thead>
          <tbody>${d.tugas.map((t, i) => {
            const p = t.total ? Math.round(t.kumpul / t.total * 100) : 0;
            return `<tr><td class="ctr">${i + 1}</td><td>${esc(t.mapel)}</td><td>${esc(t.judul)}</td><td class="ctr">${t.kumpul}/${t.total}</td><td class="ctr"><span class="doc-b ${p >= 85 ? 'ok' : p >= 65 ? 'warn' : 'bad'}">${p}%</span></td></tr>`;
          }).join('')}</tbody>
        </table></div>`
      : '<p class="doc-note">Tidak ada tugas yang jatuh tempo pada periode ini.</p>';

    // --- 6. Catatan Wali Kelas ---
    const catBody = `<textarea class="noprint" id="lbCatatanTxt" rows="4" style="width:100%;margin-bottom:6px" placeholder='Belum ada catatan. Klik "Buat draf (AI)" atau tulis ringkasan untuk rapat / orang tua.'></textarea>
      <div class="print-only doc-catbox" id="lbCatatanPrint"></div>
      <div class="noprint" style="display:flex;gap:6px;flex-wrap:wrap">
        <button class="ghost small" type="button" id="lbCatatanAi">Buat draf (AI)</button>
        <button class="ghost small" type="button" id="lbCatatanSimpan">Simpan catatan</button>
      </div>
      <div class="cerr noprint" id="lbCatatanErr" role="alert"></div>
      <p class="muted noprint" id="lbCatatanInfo" style="margin:4px 0 0;font-size:.85rem"></p>`;

    // --- Panel Tutup Buku Bulanan (khusus mode bulanan, noprint) + stempel resmi di PDF ---
    const tb = d.tutupBulan || null;
    const tbPanelHtml = tb ? (() => {
      const ck = tb.checklist || {}, rowCk = (ok, judul, ket) => `<div style="display:flex;gap:8px;align-items:flex-start;margin:4px 0;font-size:.9rem"><span class="tag ${ok ? 'ok' : 'warn'}" style="flex:0 0 auto">${ok ? '✓ Beres' : 'Periksa'}</span><div><strong>${judul}:</strong> <span class="muted">${ket}</span></div></div>`;
      const bolong = ck.hariBolong || [];
      const cekList = [
        rowCk(bolong.length === 0 && ck.absenHari > 0, 'Absensi harian', ck.absenHari ? `${ck.absenHari} hari tercatat` + (bolong.length ? ` · ${bolong.length} hari kerja belum diisi (${bolong.slice(0, 4).map(tglPendek).join(', ')}${bolong.length > 4 ? ', …' : ''})` : ' · semua hari kerja terisi') : 'Belum ada absensi di bulan ini'),
        rowCk(ck.suratBelum === 0, 'Surat sakit', ck.suratBelum ? `${ck.suratBelum} surat sakit belum diupload` : 'Semua surat sakit lengkap'),
        rowCk(ck.tanpaNota === 0, 'Bukti nota kas', ck.pengeluaranCount ? (ck.tanpaNota ? `${ck.tanpaNota} dari ${ck.pengeluaranCount} pengeluaran belum ada foto nota` : `Semua ${ck.pengeluaranCount} pengeluaran ada foto nota`) : 'Tidak ada pengeluaran'),
        rowCk(ck.cekFisik && ck.cekFisik.ada && ck.cekFisik.cocok, 'Cek uang fisik kas', ck.cekFisik && ck.cekFisik.ada ? (ck.cekFisik.cocok ? `Cocok (${tglPendek(ck.cekFisik.tanggal)})` : `Selisih ${rp(ck.cekFisik.selisih)} (${tglPendek(ck.cekFisik.tanggal)})`) : 'Belum ada cek uang fisik bulan ini'),
        rowCk(ck.validasiTolak === 0 && ck.validasiTunggu === 0, 'Validasi pengurus', (ck.validasiTolak || ck.validasiTunggu) ? `${ck.validasiTolak} ditolak, ${ck.validasiTunggu} menunggu validasi` : 'Semua laporan pengurus sudah divalidasi'),
      ].join('');
      const isAdmin = me && me.role === 'admin';
      const aksiBtn = isAdmin
        ? (tb.ditutup
            ? `<button class="small" type="button" id="lbCetakTb">Cetak / Simpan PDF</button><button class="ghost small danger" type="button" id="lbBukaBulan">Buka kunci bulan</button>`
            : `<button class="small" type="button" id="lbTutupBulan">Tutup Buku ${esc(periodeLabel)}</button><button class="ghost small" type="button" id="lbCetakTb">Cetak draf PDF</button>`)
        : `<button class="small" type="button" id="lbCetakTb">Cetak / Simpan PDF</button>`;
      return `<div class="panel noprint" style="margin:0 0 12px;border-left:4px solid var(${tb.ditutup ? '--ok' : '--accent'})">
        <div class="row" style="margin-bottom:6px">
          <div><strong>Tutup Buku Bulanan · ${esc(periodeLabel)}</strong> ${tb.ditutup ? '<span class="tag ok">✓ Sudah tutup buku (dikunci)</span>' : '<span class="tag warn">Belum ditutup</span>'}</div>
          <div style="display:flex;gap:6px;flex-wrap:wrap">${aksiBtn}</div>
        </div>
        ${tb.ditutup && tb.info && tb.info.ditutupPada ? `<p class="muted" style="margin:0 0 8px;font-size:.85rem">Diverifikasi pada ${esc(fmt(tb.info.ditutupPada))}. Data absensi, piket, keamanan, dan kas bulan ini terkunci agar angka laporan tidak berubah.</p>` : '<p class="muted" style="margin:0 0 8px;font-size:.85rem">Pastikan checklist di bawah sudah sesuai sebelum mengunci bulan ini dan mencetak laporan resmi.</p>'}
        ${cekList}
      </div>`;
    })() : '';
    const tbStamp = tb && tb.ditutup
      ? `<div style="margin-top:4px"><span class="doc-b ok">✓ TUTUP BUKU${tb.info && tb.info.ditutupPada ? ' · ' + esc(tglPendek(tb.info.ditutupPada.slice(0, 10))) : ''}</span></div>` : '';

    const sheet = (id, title, body, opts = {}) => `<article class="doc-paper doc-sheet" data-lbwrap="${id}">
      <div class="doc-head${opts.sub ? ' doc-subhead' : ''}">
        <div>
          <div class="doc-sheet-badge" data-lblembar="1"></div>
          <h2>Laporan Kelas ${esc(d.kelas)} — ${title}</h2>
          <div class="doc-meta">
            <span><strong>Periode:</strong> ${esc(periodeLabel)}</span>
            ${d.wali ? `<span><strong>Wali kelas:</strong> ${esc(d.wali)}</span>` : ''}
            <span><strong>Jumlah siswa:</strong> ${d.jumlahSiswa}</span>
          </div>
        </div>
        <div class="doc-date">Dicetak ${esc(cetakTgl)}${tbStamp}</div>
      </div>
      ${opts.kpis ? kpis : ''}
      <section class="doc-sec"><div class="doc-sec-h"><h3>${title}</h3>${opts.aksi || ''}</div>${body}</section>
    </article>`;

    const suratAdaList = bolehLihatBukti ? suratList.filter(x => x.surat) : [];
    const notaAdaList = bolehLihatBukti ? d.kas.pengeluaran.filter(x => x.adaNota && x.id) : [];
    const lampSuratBody = suratAdaList.length
      ? `<p class="doc-note">Lampiran bukti foto surat izin/sakit periode ${esc(periodeLabel)} (${suratAdaList.length} surat).</p><div class="doc-lamp-grid${suratAdaList.length === 1 ? ' tunggal' : ''}">${suratAdaList.map((x, idx) => {
          const key = `s:${x.id}|${x.nis}`, cached = lbBuktiCache[key];
          const stLabel = STN_L[x.status] || x.status;
          const stCls = x.status === 'S' ? 'warn' : x.status === 'A' ? 'bad' : 'mut';
          const alt = `Surat ${stLabel} ${x.nama} (${tglPendek(x.tanggal)})`;
          return `<figure class="doc-lamp-card" style="margin:0" data-lblamp="surat" data-lbkey="${esc(key)}" data-lbid="${esc(x.id)}" data-lbnis="${esc(x.nis)}" data-lbalt="${esc(alt)}" data-lbstate="${cached ? 'ok' : ''}">
            <figcaption class="doc-lamp-head">
              <div><strong>${idx + 1}. ${esc(x.nama)}</strong><div class="doc-lamp-meta">${esc(tglPendek(x.tanggal))}</div></div>
              <span class="doc-b ${stCls}">${esc(stLabel)}</span>
            </figcaption>
            <div class="doc-lamp-imgwrap">${cached ? `<img src="${cached}" alt="${esc(alt)}" loading="eager">` : '<div class="doc-lamp-ph">Memuat foto surat…</div>'}</div>
          </figure>`;
        }).join('')}</div>` : '';
    const lampNotaBody = notaAdaList.length
      ? `<p class="doc-note">Lampiran bukti foto nota pengeluaran kas periode ${esc(periodeLabel)} (${notaAdaList.length} nota).</p><div class="doc-lamp-grid${notaAdaList.length === 1 ? ' tunggal' : ''}">${notaAdaList.map((x, idx) => {
          const key = `n:${d.kelas}|${x.id}`, cached = lbBuktiCache[key];
          const alt = `Nota ${x.ket} (${tglPendek(x.tanggal)})`;
          return `<figure class="doc-lamp-card" style="margin:0" data-lblamp="nota" data-lbkey="${esc(key)}" data-lbid="${esc(x.id)}" data-lbalt="${esc(alt)}" data-lbstate="${cached ? 'ok' : ''}">
            <figcaption class="doc-lamp-head">
              <div><strong>${idx + 1}. ${esc(x.ket)}</strong><div class="doc-lamp-meta">${esc(tglPendek(x.tanggal))}</div></div>
              <strong style="white-space:nowrap">${rp(x.jumlah)}</strong>
            </figcaption>
            <div class="doc-lamp-imgwrap">${cached ? `<img src="${cached}" alt="${esc(alt)}" loading="eager">` : '<div class="doc-lamp-ph">Memuat foto nota…</div>'}</div>
          </figure>`;
        }).join('')}</div>` : '';

    return `${tbPanelHtml}<div class="noprint" style="margin:0 0 10px;display:flex;flex-wrap:wrap;align-items:center;gap:2px 0">
      <span class="muted" style="font-size:.85rem;margin-right:10px">Tampilkan / cetak:</span>
      ${chk('absensi', 'Absensi & Surat')}${chk('kas', 'Kas & Iuran')}${kasSisList.length && d.kas.iuran && d.kas.iuran.length ? '<label class="noprint" style="display:inline-flex;align-items:center;gap:5px;margin:0 12px 4px 0;font-weight:500;font-size:.875rem"><input type="checkbox" data-lbsec="kasSiswa" style="width:auto;margin:0"> Detail iuran per siswa</label>' : ''}${chk('pengeluaran', 'Penggunaan Kas')}${chk('piket', 'Piket')}${pkHarian.length ? '<label class="noprint" style="display:inline-flex;align-items:center;gap:5px;margin:0 12px 4px 0;font-weight:500;font-size:.875rem"><input type="checkbox" data-lbsec="piketDetail" style="width:auto;margin:0"> Detail piket per tanggal</label>' : ''}${chk('sikap', 'Keamanan')}${chk('tugas', 'Tugas')}${chk('catatan', 'Catatan')}${suratAdaList.length ? chk('lampSurat', `Foto Surat (${suratAdaList.length})`) : ''}${notaAdaList.length ? chk('lampNota', `Foto Nota (${notaAdaList.length})`) : ''}
      <label class="noprint" style="display:inline-flex;align-items:center;gap:5px;margin:0 0 4px auto;font-weight:600;font-size:.85rem"><input type="checkbox" id="lbPerLembarChk" checked style="width:auto;margin:0"> 1 lembar per bagan</label>
    </div>
    <div class="doc-sheets per-lembar" id="lbSheets">
      ${sheet('absensi', 'Absensi Harian &amp; Kelengkapan Surat', absensiBody, { kpis: true, aksi: absensiAksi })}
      ${sheet('kas', 'Kas Kelas (Saldo &amp; Pemasukan Iuran)', kasBody, { sub: true })}
      ${sheet('pengeluaran', 'Penggunaan Kas Kelas (Pengeluaran)', pengeluaranBody, { sub: true })}
      ${sheet('piket', 'Piket Kebersihan Kelas', piketBody, { sub: true })}
      ${sheet('sikap', 'Catatan Keamanan Kelas', sikapBody, { sub: true })}
      ${sheet('tugas', 'Ketuntasan Tugas', tugasBody, { sub: true })}
      ${sheet('catatan', 'Catatan &amp; Rekomendasi Wali Kelas', catBody, { sub: true })}
      ${suratAdaList.length ? sheet('lampSurat', `Lampiran Foto Surat Izin &amp; Sakit (${suratAdaList.length})`, lampSuratBody, { sub: true, aksi: '<span class="doc-lamp-stat noprint" id="lbLampSuratStat"></span>' }) : ''}
      ${notaAdaList.length ? sheet('lampNota', `Lampiran Foto Nota Kas (${notaAdaList.length})`, lampNotaBody, { sub: true, aksi: '<span class="doc-lamp-stat noprint" id="lbLampNotaStat"></span>' }) : ''}
      <div class="doc-ttd" id="lbTtdBox">
        <div><div>Mengetahui,</div><div>Kepala Sekolah / Waka Kesiswaan</div><div class="sp"></div><div class="nm">&nbsp;</div></div>
        <div><div>${esc(cetakTgl)}</div><div>Wali Kelas ${esc(d.kelas)}</div><div class="sp"></div><div class="nm">${d.wali ? esc(d.wali) : '&nbsp;'}</div></div>
      </div>
    </div>
    <div class="noprint" style="margin-top:14px;display:flex;gap:8px;flex-wrap:wrap">
      <button type="button" id="lbCetak">Cetak / Simpan PDF</button>
    </div>`;
  }

  async function lbTampilkan() {
    const kelas = $('lbKelas').value;
    const req = { kelas, mode: lbMode };
    $('lbErr').textContent = '';
    if (!kelas) { $('lbErr').textContent = 'Pilih kelas dulu.'; return; }
    if (lbMode === 'rentang') {
      req.dari = $('lbDari').value; req.sampai = $('lbSampai').value;
      if (!req.dari || !req.sampai || req.dari > req.sampai) { $('lbErr').textContent = 'Isi rentang tanggal dengan benar (dari tidak boleh setelah sampai).'; return; }
    } else {
      req.bulan = $('lbBulan').value;
      if (!req.bulan) { $('lbErr').textContent = 'Pilih bulan dulu.'; return; }
    }
    lbLampSeq++;
    $('lbPresetWrap').hidden = true;
    $('lbIsi').innerHTML = skBerisi(skKartu(2));
    try {
      lbData = await api('laporanCetak', req);
      $('lbIsi').innerHTML = lbHtml(lbData);
      $('lbPresetWrap').hidden = false;
      document.querySelectorAll('[data-lbpr]').forEach(b => b.classList.toggle('on', b.dataset.lbpr === 'lengkap'));
      $('lbCatatanTxt').value = (lbData.catatan && lbData.catatan.teks) || '';
      lbSyncCatatanPrint();
      lbSyncSheets();
      lbLampJanji = lbMuatLampiran(false);
      $('lbCatatanTxt').oninput = lbSyncCatatanPrint;
      document.querySelectorAll('[data-lbsec]').forEach(c => {
        c.onchange = () => {
          const w = document.querySelector(`[data-lbwrap="${c.dataset.lbsec}"]`);
          if (w) w.hidden = !c.checked;
          lbSyncSheets();
          if (c.checked && (c.dataset.lbsec === 'lampSurat' || c.dataset.lbsec === 'lampNota')) lbLampJanji = lbMuatLampiran(false);
          document.querySelectorAll('[data-lbpr]').forEach(b => b.classList.remove('on'));
        };
      });
      if ($('lbPerLembarChk')) $('lbPerLembarChk').onchange = lbSyncSheets;
      if ($('lbAllSisChk')) $('lbAllSisChk').onchange = () => { $('lbAllSisWrap').hidden = !$('lbAllSisChk').checked; };
      $('lbCatatanAi').onclick = async () => {
        $('lbCatatanAi').disabled = true; $('lbCatatanErr').textContent = '';
        try {
          const r = await api('catatanBulananAI', req);
          $('lbCatatanTxt').value = r.teks; lbSyncCatatanPrint();
          $('lbCatatanInfo').textContent = 'Draf otomatis terisi — cek dan sunting dulu sebelum dicetak, lalu klik Simpan catatan.';
        } catch (e) { $('lbCatatanErr').textContent = e.message; }
        $('lbCatatanAi').disabled = false;
      };
      $('lbCatatanSimpan').onclick = async () => {
        $('lbCatatanSimpan').disabled = true; $('lbCatatanErr').textContent = '';
        try {
          await api('simpanCatatanBulanan', { kelas, kunci: lbData.kunciCatatan || lbData.bulan, bulan: lbData.bulan, teks: $('lbCatatanTxt').value });
          $('lbCatatanInfo').textContent = 'Catatan tersimpan.'; toast('Catatan laporan tersimpan.');
        } catch (e) { $('lbCatatanErr').textContent = e.message; }
        $('lbCatatanSimpan').disabled = false;
      };
      $('lbCetak').onclick = () => lbCetakSekarang($('lbCetak'));
      if ($('lbCetakTb')) $('lbCetakTb').onclick = () => lbCetakSekarang($('lbCetakTb'));
      if ($('lbTutupBulan')) $('lbTutupBulan').onclick = async () => {
        const bln = lbData && lbData.tutupBulan && lbData.tutupBulan.bulan; if (!bln) return;
        if (!(await konfirmasi(`Tutup buku bulan ${laBlnNama(bln)} untuk kelas ${kelas}? Data absensi, piket, keamanan, dan kas bulan ini akan dikunci agar tidak berubah setelah dicetak.`, { ya: 'Tutup buku bulan ini' }))) return;
        $('lbTutupBulan').disabled = true;
        try { await api('tutupBulan', { kelas, bulan: bln }); toast('Tutup buku bulanan selesai. Laporan siap dicetak.'); await lbTampilkan(); }
        catch (e) { toast(e.message, true); $('lbTutupBulan').disabled = false; }
      };
      if ($('lbBukaBulan')) $('lbBukaBulan').onclick = async () => {
        const bln = lbData && lbData.tutupBulan && lbData.tutupBulan.bulan; if (!bln) return;
        if (!(await konfirmasi(`Buka kunci tutup buku bulan ${laBlnNama(bln)} untuk kelas ${kelas}? Pengurus/guru dapat mengubah data bulan ini lagi sampai ditutup kembali.`, { ya: 'Buka kunci', bahaya: true }))) return;
        $('lbBukaBulan').disabled = true;
        try { await api('bukaBulan', { kelas, bulan: bln }); toast('Kunci bulan dibuka.'); await lbTampilkan(); }
        catch (e) { toast(e.message, true); $('lbBukaBulan').disabled = false; }
      };
      if ($('lbLapAbsen')) $('lbLapAbsen').onclick = () => laBuka({ jenis: 'kelas', kelas: lbData.kelas, dari: lbData.dari, sampai: lbData.sampai });
    } catch (e) { $('lbIsi').innerHTML = ''; $('lbErr').textContent = e.message; }
  }
  $('lbTampil').onclick = $('lbTampilR').onclick = lbTampilkan;
  $('lbKelas').onchange = lbTampilkan;
  $('lbIsi').onclick = async e => {
    const br = e.target.closest('[data-lbretry]');
    if (br) {
      const card = br.closest('[data-lblamp]');
      if (card) await lbMuatSatuKartu(card, lbLampSeq);
      return;
    }
    const bs = e.target.closest('[data-lbsurat]');
    if (bs) {
      const [id, nis] = bs.dataset.lbsurat.split('|'); bs.disabled = true;
      try {
        const key = `s:${id}|${nis}`;
        const r = lbBuktiCache[key] ? { dataUrl: lbBuktiCache[key], waktu: '' } : await api('suratFoto', { id, nis });
        lbBuktiCache[key] = r.dataUrl;
        $('srHead').textContent = 'Surat ' + (bs.dataset.lbnama || ''); $('srInfo').textContent = r.waktu ? 'Diunggah ' + fmt(r.waktu) : ''; $('srImg').src = r.dataUrl; $('dlgSurat').showModal();
      } catch (err) { toast(err.message, true); }
      bs.disabled = false; return;
    }
    const bn = e.target.closest('[data-lbnota]');
    if (bn && lbData) {
      bn.disabled = true;
      try {
        const id = bn.dataset.lbnota, key = `n:${lbData.kelas}|${id}`;
        const x = (lbData.kas && lbData.kas.pengeluaran || []).find(p => p.id === id);
        const r = lbBuktiCache[key] && x ? { dataUrl: lbBuktiCache[key], ket: x.ket, tanggal: x.tanggal, jumlah: x.jumlah } : await api('kasNota', { kelas: lbData.kelas, id });
        lbBuktiCache[key] = r.dataUrl;
        $('srHead').textContent = 'Nota: ' + r.ket; $('srInfo').textContent = `${tglIndo(r.tanggal)} · ${rp(r.jumlah)}`; $('srImg').src = r.dataUrl; $('dlgSurat').showModal();
      } catch (err) { toast(err.message, true); }
      bn.disabled = false;
    }
  };

  let wtIdx = -1;
  $('lpBody').onclick = e => {
    if (!lpData) return;
    const bt = e.target.closest('[data-watpl]');
    if (bt) {
      wtIdx = Number(bt.dataset.watpl); const k = lpData.kelas[wtIdx]; if (!k) return;
      $('wtHead').textContent = 'Atur teks penutup WA · ' + k.kelas;
      $('wtAlpa').value = (k.waPenutup && k.waPenutup.alpa) || ''; $('wtAlpa').placeholder = PENUTUP_ABSEN;
      $('wtPiket').value = (k.waPenutup && k.waPenutup.piket) || ''; $('wtPiket').placeholder = PENUTUP_PIKET;
      $('wtErr').textContent = ''; $('dlgWaTpl').showModal(); $('wtAlpa').focus(); return;
    }
    const ba = e.target.closest('[data-waalpa]'), bp = e.target.closest('[data-wapiket]');
    if (ba) { const k = lpData.kelas[Number(ba.dataset.waalpa)]; return bagikan('Riwayat alpa ' + k.kelas, pesanAlpa(k, lpData)); }
    if (bp) { const k = lpData.kelas[Number(bp.dataset.wapiket)]; return bagikan('Riwayat piket ' + k.kelas, pesanPiket(k, lpData)); }
    const b = e.target.closest('[data-wa]'); if (!b) return;
    const k = lpData.kelas[Number(b.dataset.wa)]; bagikan('Laporan mingguan ' + k.kelas, pesanLaporan(k, lpData));
  };
  $('wtX').onclick = $('wtBatal').onclick = () => $('dlgWaTpl').close();
  $('wtSimpan').onclick = async () => {
    const k = lpData && lpData.kelas[wtIdx]; if (!k) return;
    const b = $('wtSimpan'); b.disabled = true; $('wtErr').textContent = '';
    try {
      const r = await api('simpanTemplateWa', { kelas: k.kelas, alpa: $('wtAlpa').value, piket: $('wtPiket').value });
      k.waPenutup = { alpa: r.alpa, piket: r.piket };
      $('dlgWaTpl').close(); toast('Teks penutup WA tersimpan.');
    } catch (err) { $('wtErr').textContent = err.message; }
    b.disabled = false;
  };

