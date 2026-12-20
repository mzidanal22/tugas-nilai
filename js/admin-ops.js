  /* ---------------- Absensi ---------------- */
  const ST = ['H', 'S', 'I', 'A'], NAMA_ST = { H: 'hadir', S: 'sakit', I: 'izin', A: 'alpa' };
  let ab = null, abAsli = '', abData = { sesi: [], berikut: 1, siswa: [] }, abTerakhir = { mapel: '', kelas: '' };
  const hariIni = () => new Date().toLocaleDateString('sv-SE', { timeZone: 'Asia/Jakarta' });
  const tglIndo = t => new Date(t + 'T00:00:00+07:00').toLocaleDateString('id-ID', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric', timeZone: 'Asia/Jakarta' });
  const abSnap = () => JSON.stringify([$('abTgl').value, $('abKe').value, ab.status]);
  function absDirty() { return !!ab && !$('abForm').hidden && abSnap() !== abAsli; }

  async function loadAbsenOpsi() {
    try { if (!opsi.mapel.length) opsi = await api('listTugas'); } catch (e) { return msg('adminMsg', e.message); }
    const cur = $('abMapel').value;
    $('abMapel').innerHTML = opsi.mapel.map(m => `<option>${esc(m.nama)}</option>`).join('');
    if (cur) $('abMapel').value = cur;
    isiAbKelas(); muatAbList();
  }
  function isiAbKelas() {
    const m = opsi.mapel.find(x => x.nama === $('abMapel').value), cur = $('abKelas').value;
    $('abKelas').innerHTML = opsi.kelas.filter(k => m && k.tingkat === m.tingkat).map(k => `<option>${esc(k.nama)}</option>`).join('');
    if ([...$('abKelas').options].some(o => o.value === cur)) $('abKelas').value = cur;
  }
  async function muatAbList() {
    if (!$('abMapel').value || !$('abKelas').value) return;
    $('abForm').hidden = true; $('abList').hidden = false; $('abList').innerHTML = skBerisi(skPanel(3));
    let r; try { r = await api('listAbsensi', { mapel: $('abMapel').value, kelas: $('abKelas').value }); } catch (e) { $('abList').innerHTML = ''; return msg('adminMsg', e.message); }
    abData = r; abTerakhir = { mapel: $('abMapel').value, kelas: $('abKelas').value };
    const totH = r.sesi.reduce((t, s) => t + s.ringkas.H, 0), totAll = r.sesi.reduce((t, s) => t + s.ringkas.H + s.ringkas.S + s.ringkas.I + s.ringkas.A, 0);
    const ringkasBar = r.sesi.length ? `<p class="muted" style="margin:0 0 10px">${r.sesi.length} pertemuan tercatat${totAll ? ' · rata-rata hadir ' + Math.round(totH / totAll * 100) + '%' : ''}</p>` : '';
    $('abList').innerHTML = `<div class="bar"><button id="abBaru" type="button">Pertemuan baru (ke-${r.berikut})</button><button class="ghost" id="abLapor" type="button">Laporan absensi</button></div>`
      + ringkasBar
      + (r.sesi.length ? '<div class="panel">' + r.sesi.map(s => item(esc(tglIndo(s.tanggal)), 'Pertemuan ke-' + s.pertemuan,
          `<div class="muted">Hadir ${s.ringkas.H}, sakit ${s.ringkas.S}, izin ${s.ringkas.I}, alpa ${s.ringkas.A}${s.ringkas.belum ? ', belum ' + s.ringkas.belum : ''}</div>`,
          `<button class="ghost small" data-buka="${esc(s.id)}" type="button">Buka</button>`)).join('') + '</div>'
        : '<p class="muted">Belum ada absensi untuk kelas ini. Mulai dari "Pertemuan baru".</p>');
  }
  const balikAb = () => { $('abMapel').value = abTerakhir.mapel; isiAbKelas(); $('abKelas').value = abTerakhir.kelas; };
  $('abMapel').onchange = async () => { if (!(await izinPindah())) return balikAb(); isiAbKelas(); muatAbList(); };
  $('abKelas').onchange = async () => { if (!(await izinPindah())) return balikAb(); muatAbList(); };
  $('abList').onclick = e => {
    if (e.target.id === 'abBaru') bukaAb(null);
    else if (e.target.id === 'abLapor') laBuka({ jenis: 'mapel', mapel: $('abMapel').value, kelas: $('abKelas').value });
    else if (e.target.dataset.buka) bukaAb(e.target.dataset.buka);
  };

  async function bukaAb(id) { // id kosong = pertemuan baru
    let st = {}, tgl = hariIni(), ke = abData.berikut;
    if (id) { try { const r = await api('absensiSesi', { id }); st = r.data; tgl = r.tanggal; ke = r.pertemuan; } catch (e) { return msg('adminMsg', e.message); } }
    ab = { id: id || null, sis: abData.siswa, status: { ...st } };
    $('abList').hidden = true; $('abForm').hidden = false; anim($('abForm'));
    $('abJudul').textContent = id ? `Pertemuan ke-${ke}` : 'Pertemuan baru';
    $('abTgl').value = tgl; $('abKe').value = ke; $('abHapus').hidden = !id; $('abCari').value = '';
    gambarAb(); abAsli = abSnap();
    const r1 = $('abDaftar').querySelector('.abrow'); if (r1) r1.focus();
  }
  function gambarAb() {
    $('abDaftar').innerHTML = ab.sis.length ? ab.sis.map((s, i) => `<div class="abrow" tabindex="0" data-nis="${esc(s.nis)}" data-nama="${esc(String(s.nama).toLowerCase())}"><span class="abnama"><span class="muted">${i + 1}</span> ${esc(s.nama)}</span>`
      + `<span class="abtns" role="group" aria-label="Status ${esc(s.nama)}">${ST.map(k => `<button class="abtn" type="button" data-s="${k}" title="${NAMA_ST[k]}" aria-label="${NAMA_ST[k]}">${k}</button>`).join('')}</span></div>`).join('')
      : '<p class="muted" style="padding:12px">Belum ada siswa di kelas ini.</p>';
    segarkanAb();
  }
  $('abCari').oninput = () => {
    const q = $('abCari').value.trim().toLowerCase();
    $('abDaftar').querySelectorAll('.abrow').forEach(r => { r.hidden = !!q && !(r.dataset.nama || '').includes(q); });
  };
  function segarkanAb() {
    const c = { H: 0, S: 0, I: 0, A: 0 };
    ab.sis.forEach(s => { if (c[ab.status[s.nis]] !== undefined) c[ab.status[s.nis]]++; });
    const belum = ab.sis.length - c.H - c.S - c.I - c.A;
    $('abRingkas').innerHTML = ST.map(k => `<span class="chip"><b>${c[k]}</b> ${NAMA_ST[k]}</span>`).join('') + `<span class="chip${belum ? ' belum' : ''}"><b>${belum}</b> belum</span>`;
    $('abDaftar').querySelectorAll('.abrow').forEach(r => r.querySelectorAll('.abtn').forEach(b => { const on = ab.status[r.dataset.nis] === b.dataset.s; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); }));
    return belum;
  }
  $('srX').onclick = $('srTutup').onclick = () => $('dlgSurat').close();
  $('abDaftar').addEventListener('click', e => { // klik status yang sama sekali lagi = batalkan
    const b = e.target.closest('.abtn'); if (!b) return;
    const nis = b.closest('.abrow').dataset.nis;
    if (ab.status[nis] === b.dataset.s) delete ab.status[nis]; else ab.status[nis] = b.dataset.s;
    segarkanAb();
    M.popBtn(b);
  });
  $('abDaftar').addEventListener('keydown', e => { // mengabsen dengan keyboard sambil memanggil nama
    const row = e.target.closest('.abrow'); if (!row || e.target.closest('button') && (e.key === 'Enter' || e.key === ' ')) return;
    const k = e.key.toUpperCase(), geser = d => { let n = d > 0 ? row.nextElementSibling : row.previousElementSibling; while (n && n.hidden) n = d > 0 ? n.nextElementSibling : n.previousElementSibling; if (n) n.focus(); };
    if (ST.includes(k) && e.key.length === 1) { e.preventDefault(); ab.status[row.dataset.nis] = k; segarkanAb(); M.popBtn(row.querySelector(`.abtn[data-s="${k}"]`)); geser(1); }
    else if (e.key === 'Backspace' || e.key === 'Delete') { e.preventDefault(); delete ab.status[row.dataset.nis]; segarkanAb(); }
    else if (e.key === 'ArrowDown') { e.preventDefault(); geser(1); } else if (e.key === 'ArrowUp') { e.preventDefault(); geser(-1); }
  });
  $('abSisa').onclick = () => { ab.sis.forEach(s => { if (!ab.status[s.nis]) ab.status[s.nis] = 'H'; }); segarkanAb(); };
  $('abKosong').onclick = async () => { if (Object.keys(ab.status).length && !(await konfirmasi('Kosongkan semua tanda di pertemuan ini?', { ya: 'Kosongkan', bahaya: true }))) return; ab.status = {}; segarkanAb(); };
  $('abBatal').onclick = async () => { if (await izinPindah()) muatAbList(); };
  $('abSimpanAtas').onclick = () => $('abSimpan').click();
  $('abSimpan').onclick = async () => {
    const belum = segarkanAb();
    if (belum && !(await konfirmasi(`Masih ada ${belum} siswa yang belum ditandai. Simpan tetap?`, { ya: 'Simpan tetap' }))) return;
    const b = $('abSimpan'), b2 = $('abSimpanAtas'); b.disabled = b2.disabled = true;
    try {
      const r = await api('simpanAbsensi', { id: ab.id, mapel: $('abMapel').value, kelas: $('abKelas').value, tanggal: $('abTgl').value, pertemuan: Number($('abKe').value), data: ab.status });
      toast(`Absensi pertemuan ke-${r.pertemuan} tersimpan.`); abAsli = abSnap(); await muatAbList();
    } catch (e) { msg('adminMsg', e.message); }
    b.disabled = b2.disabled = false;
  };
  $('abHapus').onclick = async () => {
    if (!(await konfirmasi('Hapus absensi pertemuan ini? Tidak bisa dibatalkan.', { ya: 'Hapus', bahaya: true }))) return;
    try { await api('hapusAbsensi', { id: ab.id }); abAsli = abSnap(); toast('Absensi dihapus.'); await muatAbList(); } catch (e) { msg('adminMsg', e.message); }
  };

  /* ---------------- Menilai cepat, komentar cepat, minta revisi ---------------- */
  const KOMENTAR = ['Rapi dan sesuai instruksi', 'Bagus, pertahankan', 'Komposisi perlu dirapikan', 'Kontras warna kurang', 'Hasil belum lengkap', 'Link tidak bisa dibuka'];
  const ALASAN = ['Link tidak bisa dibuka. Atur akses ke "siapa saja yang memiliki link", lalu kirim ulang.', 'Belum sesuai instruksi tugas. Baca lagi petunjuknya lalu perbaiki.', 'Hasil belum lengkap. Mohon dilengkapi.', 'File rusak atau tidak bisa dibuka. Mohon unggah ulang.'];
  let qcTarget = null, rFilter = 'semua', nlAntri = [], nlRiwayat = [], nlTotal = 0, nlSelesai = 0, rvNis = null, rvDone = null;
  const komentarList = () => { try { const x = JSON.parse(localStorage.getItem('komentar') || 'null'); if (Array.isArray(x) && x.length) return x; } catch (e) {} return [...KOMENTAR]; };
  const simpanKomentarList = arr => { try { localStorage.setItem('komentar', JSON.stringify(arr)); } catch (err) {} refreshChips(); };
  const chipsHtml = () => komentarList().map((k, i) => `<button class="qc" type="button" data-k="${i}">${esc(k)}</button>`).join('') + '<button class="qc tambah" type="button" data-tambah="1">+ Tambah</button><button class="qc tambah" type="button" data-aturqc="1">Atur</button>';
  const refreshChips = () => { $('rChips').innerHTML = chipsHtml(); $('nlChips').innerHTML = chipsHtml(); };
  function gambarDlgKomentar() {
    const arr = komentarList();
    $('kmqList').innerHTML = arr.map((k, i) => `<div class="item"><div class="grow">${esc(k)}</div><div style="display:flex;gap:6px"><button class="ghost small" type="button" data-qcedit="${i}">Edit</button><button class="ghost small danger" type="button" data-qchps="${i}">Hapus</button></div></div>`).join('');
  }
  $('kmqX').onclick = $('kmqTutup').onclick = () => $('dlgKomentar').close();
  $('kmqReset').onclick = async () => {
    if (!(await konfirmasi('Kembalikan daftar komentar cepat ke bawaan?', { ya: 'Kembalikan' }))) return;
    try { localStorage.removeItem('komentar'); } catch (e) {}
    refreshChips(); gambarDlgKomentar(); toast('Komentar cepat dikembalikan ke bawaan.');
  };
  $('kmqList').onclick = async e => {
    const be = e.target.closest('[data-qcedit]'), bh = e.target.closest('[data-qchps]');
    if (be) {
      const idx = Number(be.dataset.qcedit), arr = komentarList();
      const t = await mintaTeks('Edit komentar cepat', 'Ubah isi komentar (maks. 120 huruf)', { nilai: arr[idx] });
      if (t && t.trim()) { arr[idx] = t.trim().slice(0, 120); simpanKomentarList(arr); gambarDlgKomentar(); }
      return;
    }
    if (bh) {
      const idx = Number(bh.dataset.qchps), arr = komentarList();
      if (arr.length <= 1) return toast('Minimal harus tersisa 1 komentar cepat.', true);
      arr.splice(idx, 1); simpanKomentarList(arr); gambarDlgKomentar();
    }
  };
  $('rvChips').innerHTML = ALASAN.map((a, i) => `<button class="qc" type="button" data-alasan="${i}">${esc(a.length > 44 ? a.slice(0, 44) + '…' : a)}</button>`).join('');
  document.addEventListener('focusin', e => { if (e.target.matches('#rBody [data-f=cat], #nlCat')) qcTarget = e.target; });
  document.addEventListener('click', async e => {
    const b = e.target.closest('.qc'); if (!b) return;
    if (b.dataset.alasan !== undefined) { $('rvCat').value = ALASAN[b.dataset.alasan]; $('rvCat').focus(); return; }
    if (b.dataset.aturqc) { gambarDlgKomentar(); $('dlgKomentar').showModal(); return; }
    if (b.dataset.tambah) { const t = await mintaTeks('Komentar cepat baru', 'Tulis komentar yang sering kamu pakai'); if (t && t.trim()) simpanKomentarList([...komentarList(), t.trim().slice(0, 120)]); return; }
    if (!qcTarget || !qcTarget.isConnected) return toast('Klik kolom catatan dulu, lalu pilih komentar.', true);
    const tx = komentarList()[b.dataset.k], el = qcTarget;
    el.value = el.value ? el.value.replace(/[.\s]+$/, '') + '. ' + tx : tx; el.dispatchEvent(new Event('input', { bubbles: true })); el.focus();
  });

  // saring daftar siswa di halaman tugas
  const stRow = s => !s.kumpul ? 'belum' : (s.revisi && !s.revisi.dikirim) ? 'revisi' : s.kunci ? 'dinilai' : 'menunggu';
  function renderFilter() {
    const c = { semua: curRows.length, belum: 0, menunggu: 0, dinilai: 0, revisi: 0 };
    curRows.forEach(s => { c[stRow(s)]++; });
    if (rFilter !== 'semua' && !c[rFilter]) rFilter = 'semua';
    const lab = { semua: 'Semua', belum: 'Belum kumpul', menunggu: 'Belum dinilai', dinilai: 'Sudah dinilai', revisi: 'Perlu revisi' };
    $('rFilter').innerHTML = Object.keys(lab).filter(k => k === 'semua' || c[k]).map(k => `<button class="ghost small${rFilter === k ? ' on' : ''}" data-fl="${k}" type="button">${lab[k]} (${c[k]})</button>`).join('');
    $('rBody').querySelectorAll('tr').forEach(tr => { tr.hidden = rFilter !== 'semua' && tr.dataset.st !== rFilter; });
    $('btnNilaiCepat').textContent = `Mulai menilai (${c.menunggu})`; $('btnNilaiCepat').disabled = !c.menunggu;
  }
  $('rFilter').onclick = e => { const b = e.target.closest('[data-fl]'); if (b) { rFilter = b.dataset.fl; renderFilter(); } };

  // minta revisi
  function mintaRevisi(nis, selesai) {
    rvNis = nis; rvDone = selesai || null; const s = curRows.find(x => x.nis === nis);
    $('rvJudul').textContent = 'Minta revisi: ' + s.nama; $('rvCat').value = ''; $('rvErr').textContent = ''; $('dlgRevisi').showModal(); $('rvCat').focus();
  }
  $('rvBatal').onclick = () => $('dlgRevisi').close();
  $('rvKirim').onclick = async () => {
    const c = $('rvCat').value.trim(); if (c.length < 3) { $('rvErr').textContent = ERR.revisi_kosong; return; }
    $('rvKirim').disabled = true;
    try {
      await api('mintaRevisi', { id: rekapId, nis: rvNis, catatan: c });
      const s = curRows.find(x => x.nis === rvNis); s.kunci = false; s.revisi = { catatan: c, pada: new Date().toISOString(), dikirim: false };
      $('dlgRevisi').close(); toast('Permintaan revisi dikirim ke siswa.');
      if (rvDone) rvDone(); else await openRekap(rekapId);
    } catch (e) { $('rvErr').textContent = e.message; }
    $('rvKirim').disabled = false;
  };

  // menilai satu per satu: simpan lalu otomatis lanjut ke siswa berikutnya
  // peringatan otomatis: file kembar antar siswa dan link Drive yang tidak bisa dibuka guru
  const flagHtml = s => (s.kembar && s.kembar.length ? `<div class="late">File sama persis dengan: ${esc(s.kembar.join(', '))}</div>` : '')
    + (s.cekLink === 'privat' ? '<div class="late">Link Drive belum bisa dibuka guru (izin berbagi tertutup)</div>' : '');
  // draf catatan dari AI: hanya mengisi kolom catatan, guru yang menilai dan menyimpan
  async function saranAi(s, tulis, btn) {
    const label = btn.textContent; btn.disabled = true; btn.textContent = 'Membaca karya…';
    try {
      const r = await api('saranKomentar', { id: rekapId, nis: s.nis, ulang: !!s._saranDipakai });
      s.saran = r.saran; s._saranDipakai = true; tulis(r.saran);
      toast(r.tersimpan ? 'Saran tersimpan dipakai. Klik lagi untuk membuat ulang.' : 'Draf AI terisi. Cek dan edit dulu sebelum disimpan.');
    } catch (e) { toast(e.message, true); }
    btn.disabled = false; btn.textContent = label;
  }
  const nlRow = () => curRows.find(x => x.nis === nlAntri[0]);
  let nlPrevOn = (() => { try { return localStorage.getItem('nlPrevAuto') === '1'; } catch (e) { return false; } })();
  function syncNlPrev(s) {
    const ada = !!(s && s.fileId);
    $('nlPrevBtn').hidden = !ada;
    const aktif = ada && nlPrevOn;
    $('dlgNilai').classList.toggle('prev-on', aktif);
    $('nlPrevBox').hidden = !aktif;
    $('nlPrevBtn').textContent = aktif ? 'Tutup pratinjau' : 'Pratinjau karya';
    $('nlPrevFrame').src = aktif ? `https://drive.google.com/file/d/${encodeURIComponent(s.fileId)}/preview` : 'about:blank';
  }
  $('nlPrevBtn').onclick = () => {
    nlPrevOn = !nlPrevOn;
    try { localStorage.setItem('nlPrevAuto', nlPrevOn ? '1' : '0'); } catch (e) {}
    syncNlPrev(nlRow());
  };
  function bukaNilaiCepat() {
    nlAntri = curRows.filter(s => stRow(s) === 'menunggu').map(s => s.nis);
    if (!nlAntri.length) return toast('Tidak ada pengumpulan yang menunggu dinilai.');
    nlRiwayat = []; nlTotal = nlAntri.length; nlSelesai = 0; $('dlgNilai').showModal(); tampilNl();
  }
  function tampilNl() {
    const s = nlRow(), u = safeUrl(s.link);
    $('nlJudul').textContent = 'Menilai: ' + curTugas.judul;
    $('nlProg').textContent = `${nlSelesai + 1} dari ${nlTotal} yang menunggu nilai`;
    $('nlNama').textContent = s.nama + ' (' + s.kelas + ')';
    $('nlIsi').innerHTML = [u ? `<div>Link: <a href="${esc(u)}" target="_blank" rel="noopener noreferrer">${esc(u.length > 52 ? u.slice(0, 52) + '…' : u)}</a></div>` : '',
      s.fileId ? `<div>File: <a href="https://drive.google.com/file/d/${encodeURIComponent(s.fileId)}/view" target="_blank" rel="noopener noreferrer">${esc(s.fileNama || 'File')}</a></div>` : '',
      s.aiBelum ? `<div class="banner"><strong>Nilai awal dari AI: ${esc(s.nilai)}</strong><div>Periksa karyanya, ubah kalau perlu, lalu tekan Simpan. Menyimpan menandai nilai ini sudah kamu periksa.</div></div>` : '',
      s.catatan ? `<div class="muted">Catatan siswa: ${esc(s.catatan)}</div>` : '',
      `<div class="muted">Kumpul ${fmt(s.waktu)}${s.terlambat ? ', terlambat' : ''}${s.diubahSetelah ? ', diubah setelah deadline' : ''}</div>`,
      flagHtml(s)].join('');
    $('nlAi').hidden = !s.fileId;
    $('nlSblm').hidden = !nlRiwayat.length;
    syncNlPrev(s);
    $('nlNilai').value = s.nilai ?? ''; $('nlCat').value = s.catatanGuru || ''; $('nlErr').textContent = '';
    $('nlChips').innerHTML = chipsHtml(); qcTarget = $('nlCat'); $('nlNilai').focus();
  }
  async function nlSimpan() {
    const s = nlRow(), v = $('nlNilai').value.trim(), n = Number(v);
    if (v === '' || !(n >= 0 && n <= 100)) { $('nlErr').textContent = ERR.nilai_tidak_valid; $('nlNilai').focus(); return; }
    $('nlSimpan').disabled = true;
    try {
      await api('nilai', { id: rekapId, nis: s.nis, nilai: v, catatan: $('nlCat').value });
      s.kunci = true; s.nilai = n; s.catatanGuru = $('nlCat').value; s.revisi = null; nlRiwayat.push(nlAntri.shift()); nlSelesai++;
      if (nlAntri.length) tampilNl(); else { $('dlgNilai').close(); rayakan(); toast('Semua pengumpulan sudah dinilai.'); }
    } catch (e) { $('nlErr').textContent = e.message; }
    $('nlSimpan').disabled = false;
  }
  $('btnNilaiCepat').onclick = bukaNilaiCepat;
  $('nlAi').onclick = () => saranAi(nlRow(), v => { $('nlCat').value = v; }, $('nlAi'));
  $('nlSimpan').onclick = nlSimpan;
  $('nlSblm').onclick = () => { if (!nlRiwayat.length) return; nlAntri.unshift(nlRiwayat.pop()); nlSelesai = Math.max(0, nlSelesai - 1); tampilNl(); };
  $('nlLewat').onclick = () => { if (nlAntri.length > 1) { nlAntri.push(nlAntri.shift()); tampilNl(); } else toast('Ini yang terakhir.'); };
  $('nlRevisi').onclick = () => mintaRevisi(nlAntri[0], () => { nlRiwayat.push(nlAntri.shift()); nlSelesai++; if (nlAntri.length) tampilNl(); else $('dlgNilai').close(); });
  $('nlX').onclick = () => $('dlgNilai').close();
  $('dlgNilai').addEventListener('close', () => { $('nlPrevFrame').src = 'about:blank'; if (nlSelesai) { nlSelesai = 0; openRekap(rekapId); } }); // tabel ikut diperbarui setelah selesai atau ditutup
  $('nlNilai').onkeydown = $('nlCat').onkeydown = e => { if (e.key === 'Enter') nlSimpan(); };

  /* ---------------- Kehadiran saya, penanda baru, kalender ---------------- */
  let panelAktif = 'sHome', baru = { tugas: new Set(), nilai: new Set() };
  const LB = { H: 'Hadir', S: 'Sakit', I: 'Izin', A: 'Alpa' };
  // deadline jadi acara satu jam yang berakhir tepat di deadline (tautan Google Kalender, tanpa izin apa pun)
  function linkKalender(t) {
    const e = new Date(t.deadline), s = new Date(e.getTime() - 36e5), f = d => d.toISOString().replace(/[-:]|\.\d{3}/g, '');
    return 'https://calendar.google.com/calendar/render?action=TEMPLATE&text=' + encodeURIComponent('Deadline: ' + t.judul + ' (' + t.mapel + ')')
      + '&dates=' + f(s) + '/' + f(e) + '&details=' + encodeURIComponent('Kumpulkan di ' + appUrl());
  }
  // "baru" = belum pernah dilihat di HP ini. Disimpan di browser, jadi pindah HP bisa memunculkan tanda lagi.
  const kunciBaru = j => 'baru_' + j + '_' + (me ? me.nis : '');
  const bacaBaru = j => { try { const x = localStorage.getItem(kunciBaru(j)); return x === null ? null : new Set(JSON.parse(x)); } catch (e) { return null; } };
  const simpanBaru = (j, set) => { try { localStorage.setItem(kunciBaru(j), JSON.stringify([...set])); } catch (e) {} };
  const idBaru = {
    tugas: () => tugasSiswa.flatMap(t => [t.id, ...(t.kumpul && t.kumpul.revisi && !t.kumpul.revisi.dikirim ? ['rev:' + t.id + ':' + t.kumpul.revisi.pada] : [])]),
    nilai: () => tugasSiswa.filter(t => t.kumpul && t.kumpul.kunci && typeof t.kumpul.nilai === 'number').map(t => t.id)
  };
  function segarBaru() {
    ['tugas', 'nilai'].forEach(j => {
      const ids = idBaru[j](); let seen = bacaBaru(j);
      if (seen === null) { seen = new Set(ids); simpanBaru(j, seen); } // kunjungan pertama: jangan menandai semuanya baru
      baru[j] = new Set(ids.filter(i => !seen.has(i)));
    });
  }
  function pasangLencana() {
    [['sTugas', baru.tugas.size], ['sNilai', baru.nilai.size]].forEach(([id, n]) => {
      const btn = document.querySelector(`#nav [data-go="${id}"]`); if (!btn) return;
      let d = btn.querySelector('.ndot');
      if (!n) { if (d) d.remove(); return; }
      if (!d) { d = document.createElement('span'); d.className = 'ndot'; btn.appendChild(d); }
      d.textContent = n;
    });
  }
  function tandaiDilihat(j) {
    const seen = bacaBaru(j) || new Set(); idBaru[j]().forEach(i => seen.add(i)); simpanBaru(j, seen);
    segarBaru(); drawTugasSiswa(); drawNilaiSiswa(); pasangLencana();
  }
  function hadirCard(m) {
    const pct = m.total ? Math.round(m.H / m.total * 100) : null;
    return `<div class="panel card"><div class="row"><h2 style="margin:0">${esc(m.mapel)}</h2><span class="nilai-pill">${pct === null ? '–' : pct + '%'}</span></div>
      <div class="muted">${m.total ? 'kehadiran dari ' + m.total + ' pertemuan yang tercatat' : 'Belum ada pertemuan yang tercatat untukmu'}</div>
      ${m.total ? `<div class="meter"><i style="width:${pct}%"></i></div>` : ''}
      <div class="sum" style="margin-top:12px">${['H', 'S', 'I', 'A'].map(k => `<span class="chip"><b>${m[k]}</b> ${LB[k].toLowerCase()}</span>`).join('')}</div>
      <details style="margin-top:8px"><summary>Lihat per pertemuan</summary>${m.sesi.map(s => item(esc(tglIndo(s.tanggal)), 'Pertemuan ke-' + s.pertemuan, '', `<span class="tag">${s.status ? LB[s.status] : 'Belum dicatat'}</span>`)).join('')}</details></div>`;
  }
  async function loadHadir() {
    if ($('btnKeHarian')) $('btnKeHarian').hidden = !(me && me.modulKelas);
    $('sHadirBody').innerHTML = skBerisi(skPanel(3));
    let r; try { r = await api('absensiSaya'); } catch (e) { $('sHadirBody').innerHTML = galat(e.message || 'Coba lagi sebentar.', 'hadir'); return; }
    $('sHadirBody').innerHTML = r.mapel.length ? '<div class="cards-grid">' + r.mapel.map(hadirCard).join('') + '</div>'
      : '<div class="panel"><strong>Belum ada data kehadiran mapel.</strong><br><span class="muted">Kehadiranmu muncul di sini setelah guru mengisi absensi pertemuan.</span></div>';
  }
  if ($('btnKeHarian')) $('btnKeHarian').onclick = () => goSiswa('sKelas');
  $('sHadirBody').onclick = e => { if (e.target.dataset.retry) loadHadir(); };

  /* ---------------- Kelola siswa & pemeriksa data ---------------- */
  let sdLama = null, kelasList = [];
  $('aCari').oninput = () => drawTable();
  function tampilMasalah(m) {
    $('aMasalah').innerHTML = m.length
      ? `<details class="panel" open style="max-width:40rem"><summary>${m.length} masalah data perlu dicek</summary>${m.map(x => item(esc(x.judul), esc(x.detail), '', `<span class="tag">${x.t === 'galat' ? 'Perlu diperbaiki' : 'Peringatan'}</span>`)).join('')}</details>`
      : '<p class="muted">Pemeriksa data: tidak ada masalah ditemukan.</p>';
  }
  function bukaSiswa(nis) { // nis kosong = tambah siswa baru
    sdLama = nis ? allSiswa.find(x => x.nis === nis) : null;
    $('sdJudul').textContent = sdLama ? 'Ubah siswa' : 'Tambah siswa';
    $('sdNama').value = sdLama ? sdLama.nama : ''; $('sdNis').value = sdLama ? sdLama.nis : '';
    $('sdKelas').innerHTML = kelasList.map(k => `<option>${esc(k)}</option>`).join('');
    $('sdKelas').value = sdLama ? sdLama.kelas : ($('aKelas').value || kelasList[0] || '');
    $('sdRole').value = sdLama ? sdLama.role : 'siswa';
    $('sdJab').querySelectorAll('input').forEach(i => { i.checked = !!(sdLama && (sdLama.jabatan || []).includes(i.value)); });
    $('sdHapus').hidden = !sdLama; $('sdErr').textContent = ''; $('dlgSiswa').showModal(); $('sdNama').focus();
  }
  $('btnTambahSiswa').onclick = () => bukaSiswa('');
  $('sdBatal').onclick = () => $('dlgSiswa').close();
  $('sdSimpan').onclick = async () => {
    const nama = $('sdNama').value.trim(), nis = $('sdNis').value.trim(), kelas = $('sdKelas').value, role = $('sdRole').value;
    const jabatan = [...$('sdJab').querySelectorAll('input:checked')].map(i => i.value);
    if (!nama || !nis) { $('sdErr').textContent = ERR.data_siswa_kurang; return; }
    const pesan = [];
    if (sdLama && sdLama.kelas !== kelas) pesan.push('Pindah kelas: tugas dan nilai dari kelas lama tidak ikut tampil di kelas baru.');
    if (sdLama && sdLama.nis !== nis) pesan.push('NIS diubah: pengumpulan, nilai, dan absensinya ikut dipindahkan ke NIS baru.');
    const kt = role === 'ketua' && allSiswa.find(x => x.kelas === kelas && x.role === 'ketua' && x.nis !== (sdLama ? sdLama.nis : null));
    if (kt) pesan.push(`${kt.nama} akan diturunkan dari ketua kelas.`);
    if (pesan.length && !(await konfirmasi(pesan.join('\n') + '\n\nLanjutkan?', { ya: 'Lanjutkan' }))) return;
    $('sdSimpan').disabled = true;
    try {
      await api('simpanSiswa', { nisLama: sdLama ? sdLama.nis : '', nis, nama, kelas, role, jabatan, gantiKetua: !!kt });
      $('dlgSiswa').close(); toast(sdLama ? 'Data siswa disimpan.' : 'Siswa ditambahkan.'); await loadSiswa();
    } catch (e) { $('sdErr').textContent = e.message; }
    $('sdSimpan').disabled = false;
  };
  $('sdHapus').onclick = async () => {
    if (!(await konfirmasi(`Hapus ${sdLama.nama} dari daftar? Akun Google-nya terlepas. Pengumpulan dan nilainya tetap ada di sheet tapi tidak lagi tampil.`, { ya: 'Hapus', bahaya: true }))) return;
    try { await api('hapusSiswa', { nis: sdLama.nis }); $('dlgSiswa').close(); toast('Siswa dihapus.'); await loadSiswa(); } catch (e) { $('sdErr').textContent = e.message; }
  };

