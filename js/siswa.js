  /* ---------------- Siswa & ketua ---------------- */
  let tugasSiswa = [], kRows = [], dlgNis = null;
  const desc = (a, b) => new Date(b.deadline) - new Date(a.deadline);

  function rel(iso) {
    const ms = new Date(iso) - Date.now(), m = Math.abs(ms) / 60000, h = m / 60, d = h / 24;
    const w = d >= 1 ? Math.floor(d) + ' hari' : h >= 1 ? Math.floor(h) + ' jam' : Math.max(1, Math.floor(m)) + ' menit';
    return ms >= 0 ? w + ' lagi' : 'lewat ' + w;
  }
  function statusOf(t) {
    const k = t.kumpul;
    if (k && k.revisi && !k.revisi.dikirim) return 'belum'; // diminta merevisi: kembali jadi tugas yang perlu dikerjakan
    const rilis = k && k.kunci && k.dirilis !== false; // dinilai DAN nilainya sudah dirilis guru
    if (t.bentuk === 'nilai') return rilis ? 'dinilai' : 'menunggu';
    return !k ? 'belum' : rilis ? 'dinilai' : 'terkumpul';
  }
  function ringkas(k, t) {
    const u = safeUrl(k.link);
    return (u ? `<div>Link: <a href="${esc(u)}" target="_blank" rel="noopener noreferrer">${esc(u.length > 48 ? u.slice(0, 48) + '…' : u)}</a></div>` : '')
      + (k.fileNama ? `<div>File: ${esc(k.fileNama)}${k.adaFile && t ? ` <button class="ghost small" type="button" data-act="lihatfile" data-id="${esc(t.id)}" style="margin-left:6px;padding:3px 10px;min-height:30px">Lihat file</button>` : ''}</div>` : '')
      + (k.diinputOleh ? `<div class="muted">Dikumpulkan oleh ${esc(k.diinputOleh)}</div>` : '')
      + (k.catatan ? `<div class="muted">Catatan: ${esc(k.catatan)}</div>` : '');
  }
  function formHtml(t) {
    const k = t.kumpul, b = t.bentuk, id = esc(t.id);
    const linkF = b !== 'file' ? `<label for="l-${id}">${b === 'link' ? 'Link tugas' : 'Link tugas (boleh kosong kalau upload file)'}</label>
      <input id="l-${id}" data-f="link" type="url" inputmode="url" autocomplete="off" placeholder="https://" value="${esc(k ? k.link : '')}">
      <p class="muted hint">Pastikan link bisa dibuka guru (atur akses ke "siapa saja yang memiliki link").</p>` : '';
    const fileF = b !== 'link' ? `<label for="f-${id}">${b === 'file' ? 'File tugas' : 'Atau upload file'}</label>
      <input id="f-${id}" data-f="file" type="file" accept=".jpg,.jpeg,.png,.webp,.pdf,.zip,.html,.htm">
      <p class="muted hint" data-f="fileinfo">${k && k.fileNama ? 'File sekarang: ' + esc(k.fileNama) + '. Pilih lagi untuk mengganti. ' : ''}Maks. 5 MB: JPG, PNG, WEBP, PDF, ZIP, HTML.</p>` : '';
    return `${linkF}${fileF}<label for="c-${id}">Catatan untuk guru (opsional)</label>
      <input id="c-${id}" data-f="catatan" maxlength="300" value="${esc(k ? k.catatan : '')}">
      <div class="cerr" role="alert"></div>
      <button data-act="kumpul" data-id="${id}">${k && k.revisi && !k.revisi.dikirim ? 'Kirim revisi' : k ? 'Simpan perubahan' : 'Kumpulkan'}</button>`;
  }
  function remAksiHtml(t, kkm) {
    const rm = t.remedial || {}, ins = rm.instruksi, kir = rm.kiriman;
    const nilai = t.kumpul && typeof t.kumpul.nilai === 'number' ? t.kumpul.nilai : null;
    if (kir && (kir.status === 'lolos_ai' || kir.status === 'sah')) {
      return `<div class="banner" style="margin-top:8px"><strong>Perbaikan nilai tuntas (${esc(kir.nilaiAwal)} naik ke ${esc(kir.nilaiTarget)})</strong>${kir.catatanAi ? `<div class="muted">${esc(kir.catatanAi)}</div>` : ''}${kir.jumlahFile > 0 ? `<button class="ghost small" type="button" data-rem-bukti="${esc(kir.id)}" style="margin-top:6px">Lihat bukti</button>` : ''}</div>`;
    }
    if (nilai === null || nilai >= kkm) return '';
    if (kir && kir.status === 'menunggu') {
      return `<div class="banner warn" style="margin-top:8px"><strong>Remedial terkirim · Menunggu verifikasi guru</strong>${kir.catatanAi ? `<div class="muted">${esc(kir.catatanAi)}</div>` : ''}<div style="margin-top:6px;display:flex;gap:6px;flex-wrap:wrap">${ins && ins.aktif ? `<button class="ghost small" type="button" data-rem-open="${esc(t.id)}">Ubah kiriman</button>` : ''}${kir.jumlahFile > 0 ? `<button class="ghost small" type="button" data-rem-bukti="${esc(kir.id)}">Lihat bukti</button>` : ''}</div></div>`;
    }
    if (kir && kir.status === 'ditolak') {
      return `<div class="banner warn" style="margin-top:8px"><strong class="due-soon">Perbaikan nilai perlu diulang</strong><div>${esc(kir.alasanTolak || kir.catatanAi || 'Periksa kembali bukti pengerjaanmu.')}</div>${ins && ins.aktif ? `<button class="small danger" type="button" data-rem-open="${esc(t.id)}" style="margin-top:8px">Perbaiki Nilai Lagi</button>` : ''}</div>`;
    }
    if (ins && ins.aktif) {
      const lewatDl = ins.deadline && Date.now() > new Date(ins.deadline).getTime();
      return lewatDl
        ? `<div class="muted" style="margin-top:6px">Batas waktu perbaikan nilai sudah lewat. Hubungi guru mapel.</div>`
        : `<div style="margin-top:8px"><button class="small danger" type="button" data-rem-open="${esc(t.id)}">Perbaiki Nilai</button>${ins.deadline ? ` <span class="muted" style="font-size:.82rem">Batas: ${fmt(ins.deadline)}</span>` : ''}</div>`;
    }
    return `<div class="muted" style="margin-top:6px">Menunggu guru membuka instruksi perbaikan nilai.</div>`;
  }
  function card(t) {
    const k = t.kumpul, st = statusOf(t), lewat = new Date() > new Date(t.deadline);
    const kkm = aturanMapel(t.mapel).kkm, kurang = st === 'dinilai' && typeof k.nilai === 'number' && k.nilai < kkm;
    const belumLewat = st === 'belum' && lewat && t.bentuk !== 'nilai';
    const rmKir = t.remedial && t.remedial.kiriman;
    const remTuntas = !!(rmKir && (rmKir.status === 'lolos_ai' || rmKir.status === 'sah'));
    const rev = !!(k && k.revisi && !k.revisi.dikirim), tag = rev ? 'Perlu revisi' : { belum: lewat ? 'Lewat deadline' : 'Belum dikumpulkan', terkumpul: 'Terkumpul', menunggu: 'Belum dinilai', dinilai: kurang ? 'Perlu perbaikan' : remTuntas ? 'Tuntas (Remedial)' : 'Dinilai' }[st];
    const dl = t.bentuk === 'nilai' ? '' : `<p class="muted">Deadline ${fmt(t.deadline)}${st === 'belum' ? ` · <span class="${lewat || new Date(t.deadline) - Date.now() < 864e5 ? 'due-soon' : ''}">${rel(t.deadline)}</span>` : ''}</p>`;
    const kalH = st === 'belum' && t.bentuk !== 'nilai' && new Date(t.deadline) > Date.now() ? `<p class="muted" style="margin-top:-6px"><a href="${linkKalender(t)}" target="_blank" rel="noopener noreferrer" style="display:inline-flex;align-items:center;min-height:44px;padding:0 4px">Tambahkan ke Google Kalender</a></p>` : '';
    let body;
    if (st === 'dinilai') body = `<div class="banner nilai${kurang ? ' bad' : ''}"><div class="muted">Nilai</div><div class="nilai-big">${esc(k.nilai)}</div>${kurang ? `<div class="due-soon" style="margin-top:6px">Nilai di bawah ${kkm}. Segera lakukan perbaikan nilai.</div>` : ''}${k.catatanGuru ? `<p style="margin:8px 0 0">${esc(k.catatanGuru)}</p>` : ''}</div>${remAksiHtml(t, kkm)}${t.bentuk !== 'nilai' ? `<div class="muted" style="margin-top:6px">${ringkas(k, t)}</div>` : ''}`;
    else if (st === 'menunggu') body = '<p class="muted">Belum ada nilai dari guru.</p>';
    else if (st === 'terkumpul') body = `<div class="banner${k.terlambat ? ' warn' : ''}"><strong>${k.terlambat ? '✓ Terkumpul, tapi terlambat' : '✓ Berhasil dikumpulkan'}</strong>
        <div class="muted">${fmt(k.waktu)}</div>${ringkas(k, t)}<div class="muted" style="margin-top:6px">${k.kunci ? 'Sudah diperiksa guru. Nilai akan muncul setelah dirilis.' : k.revisi ? 'Revisi terkirim. Menunggu guru menilai ulang.' : 'Nilai akan muncul di sini setelah guru menilai.'}</div></div>${k.kunci ? '' : `<button class="ghost small" data-act="ubah">Ubah pengumpulan</button><div class="form" hidden style="margin-top:14px">${formHtml(t)}</div>`}`;
    else { const buka = rev || tugasSiswa.filter(x => statusOf(x) === 'belum').length === 1; // form dilipat kalau tugas belum dikumpulkan banyak
      body = (rev ? `<div class="banner warn"><strong>Perlu revisi</strong><div>${esc(k.revisi.catatan)}</div></div>` : '') + (buka ? `<div class="form">${formHtml(t)}</div>` : `<button type="button" data-act="buka"${belumLewat ? ' class="danger"' : ''}>Kumpulkan tugas</button><div class="form" hidden style="margin-top:12px">${formHtml(t)}</div>`); }
    const perluBantu = st === 'belum' || kurang;
    const aiNote = perluBantu ? `<div class="ai-hint-note"><span>Butuh bantuan ${kurang ? 'perbaikan nilai' : 'pengerjaan'}?</span><button type="button" class="link-ai" data-ask-ai="${esc(t.id)}">Tanya Kak Zidan AI</button></div>` : '';
    return `<div class="panel card${kurang || belumLewat ? ' bad' : ''}" data-id="${esc(t.id)}"><div class="row"><span class="muted">${esc(t.mapel)}${jenisTag(t.jenis)}</span><span><span class="tag${kurang || belumLewat ? ' bad' : remTuntas ? ' ok' : ''}">${tag}</span>${baru.tugas.has(t.id) || (rev && baru.tugas.has('rev:' + t.id + ':' + k.revisi.pada)) ? ' <span class="tag baru">Baru</span>' : ''}</span></div>
      <h3>${esc(t.judul)}</h3>${t.deskripsi ? `<p>${esc(t.deskripsi)}</p>` : ''}${dl}${kalH}${body}${aiNote}</div>`;
  }

  function drawTugasSiswa() {
    $('sFilterBar').hidden = !tugasSiswa.length;
    if (!tugasSiswa.length) { $('sList').innerHTML = '<div class="panel card"><strong>Belum ada tugas.</strong><br><span class="muted">Tugas dari guru akan muncul di sini.</span></div>'; return; }
    const mapels = [...new Set(tugasSiswa.map(t => t.mapel))].sort(), curM = $('sFilMapel').value;
    $('sFilMapel').innerHTML = '<option value="">Semua mapel</option>' + mapels.map(m => `<option>${esc(m)}</option>`).join('');
    if (mapels.includes(curM)) $('sFilMapel').value = curM;
    $('sFilMapel').hidden = mapels.length < 2;
    const fm = $('sFilMapel').value, fq = $('sFilCari').value.trim().toLowerCase();
    const dasar = tugasSiswa.filter(t => (!fm || t.mapel === fm) && (!fq || (t.judul + ' ' + t.mapel).toLowerCase().includes(fq)));
    if (fjSiswa !== 'semua' && !dasar.some(t => jenisDari(t) === fjSiswa)) fjSiswa = 'semua';
    const bar = fjBar(dasar, fjSiswa, 'fj'), daftar = fjSiswa === 'semua' ? dasar : dasar.filter(t => jenisDari(t) === fjSiswa);
    if (!daftar.length) {
      $('sList').innerHTML = bar + '<div class="panel card"><p class="muted" style="margin:0 0 10px">Tidak ada tugas yang cocok dengan filter ini.</p><button class="ghost small" type="button" data-sreset="1">Reset filter</button></div>';
      return;
    }
    const by = { belum: [], menunggu: [], terkumpul: [], dinilai: [] };
    daftar.forEach(t => by[statusOf(t)].push(t));
    by.belum.sort((a, b) => new Date(a.deadline) - new Date(b.deadline)); // yang paling mendesak di atas
    const tunggu = [...by.terkumpul, ...by.menunggu].sort(desc), nilai = by.dinilai.sort(desc);
    const sec = (judul, arr, kosong) => arr.length ? `<h2 class="sec">${judul} <span class="muted">(${arr.length})</span></h2><div class="cards-grid">${arr.map(card).join('')}</div>`
      : kosong ? `<h2 class="sec">${judul}</h2><p class="muted">${kosong}</p>` : '';
    $('sList').innerHTML = bar + `<div class="sum"><span class="chip"><b>${by.belum.length}</b> perlu dikumpulkan</span><span class="chip"><b>${tunggu.length}</b> menunggu nilai</span><span class="chip"><b>${nilai.length}</b> sudah dinilai</span></div>`
      + sec('Perlu dikumpulkan', by.belum, 'Semua tugas sudah beres. Mantap!') + sec('Menunggu penilaian', tunggu) + sec('Sudah dinilai', nilai);
    M.content($('sList'));
  }
  $('sFilMapel').onchange = $('sFilCari').oninput = drawTugasSiswa;
  document.querySelectorAll('[data-stmode]').forEach(b => b.onclick = () => goSiswa(b.dataset.stmode));

  async function loadTugasSiswa(highlight) {
    if (!tugasSiswa.length) {
      $('sList').innerHTML = skBerisi(skKartu(2));
      $('sDash').innerHTML = skBerisi(skStats(3) + `<div class="grid2">${skPanel(3)}${skPanel(2)}</div>` + skPanel(2));
      $('sNilaiBody').innerHTML = skBerisi(skPanel(3));
    }
    if (tugasSiswa.length && !$('sList').innerHTML) { segarBaru(); drawTugasSiswa(); drawDashSiswa(); drawNilaiSiswa(); pasangLencana(); } // dari cache
    try { const rt = await api('tugasSaya'); tugasSiswa = rt.tugas; suratBelum = rt.suratBelum || 0; semSiswa = rt.semester || null; aturanNilai = rt.aturanNilai || {}; riwayatTampil(); }
    catch (e) {
      if (!e.message) return; // sesi habis: sudah diarahkan ke halaman masuk
      if (tugasSiswa.length) { toast('Tidak bisa memperbarui. Menampilkan data terakhir.', true); return; }
      $('sList').innerHTML = ''; $('sNilaiBody').innerHTML = ''; $('sDash').innerHTML = galat(e.message, 'siswa'); return;
    }
    if (me && me.email) simpanCache(me.email, { me: me, tugas: tugasSiswa });
    segarBaru(); drawTugasSiswa(); drawDashSiswa(); drawNilaiSiswa(); pasangLencana();
    if (typeof aiChatSyncTugas === 'function') aiChatSyncTugas();
    if (highlight) {
      const el = $('sList').querySelector(`[data-id="${CSS.escape(highlight)}"]`);
      if (el) { el.scrollIntoView({ block: 'center', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }); el.classList.add('flash'); }
    }
    if (bisaBantuTugas(me)) {
      const cur = $('kTugas').value;
      $('kTugas').innerHTML = tugasSiswa.map(t => `<option value="${esc(t.id)}">${esc(t.mapel)}: ${esc(t.judul)}</option>`).join('');
      if (tugasSiswa.some(t => t.id === cur)) $('kTugas').value = cur;
      loadRekapKelas();
    }
  }

  const toB64 = f => new Promise((ok, no) => { const r = new FileReader(); r.onload = () => ok(String(r.result).split(',')[1]); r.onerror = no; r.readAsDataURL(f); });
  $('sList').onclick = async e => {
    if (e.target.closest('[data-sreset]')) { $('sFilMapel').value = ''; $('sFilCari').value = ''; fjSiswa = 'semua'; return drawTugasSiswa(); }
    const fj = e.target.closest('[data-fj]'); if (fj) { fjSiswa = fj.dataset.fj; return drawTugasSiswa(); }
    const act = e.target.dataset.act; if (!act) return;
    const c = e.target.closest('.card');
    if (act === 'buka') { const f = c.querySelector('.form'); f.hidden = !f.hidden; e.target.textContent = f.hidden ? 'Kumpulkan tugas' : 'Tutup formulir'; e.target.classList.toggle('ghost', !f.hidden); if (!f.hidden) { M.reveal(f); const i = f.querySelector('input'); if (i) i.focus(); } return; }
    if (act === 'ubah') {
      const f = c.querySelector('.form'); f.hidden = !f.hidden;
      e.target.textContent = f.hidden ? 'Ubah pengumpulan' : 'Batal';
      if (!f.hidden) { M.reveal(f); const i = f.querySelector('input'); if (i) i.focus(); }
      return;
    }
    if (act === 'lihatfile') {
      const btn = e.target, lb = btn.textContent; btn.disabled = true; btn.textContent = 'Memuat…';
      try {
        const r = await api('fileSaya', { id: btn.dataset.id });
        $('fsHead').textContent = r.nama || 'File saya';
        if (r.mime === 'text/html' && typeof r.teks === 'string') {
          const blobUrl = URL.createObjectURL(new Blob([r.teks], { type: 'text/plain;charset=utf-8' }));
          $('fsUnduh').href = blobUrl; $('fsUnduh').download = r.nama || 'index.html';
          $('fsBody').innerHTML = `<pre class="code-prev">${esc(r.teks)}</pre>`;
        } else {
          $('fsUnduh').href = r.dataUrl; $('fsUnduh').download = r.nama || 'file';
          if (/^image\//i.test(r.mime)) $('fsBody').innerHTML = `<img src="${r.dataUrl}" alt="${esc(r.nama)}" style="max-width:100%;max-height:70vh;border-radius:8px;display:block;margin:0 auto">`;
          else if (r.mime === 'application/pdf') $('fsBody').innerHTML = `<iframe src="${r.dataUrl}" title="${esc(r.nama)}" style="width:100%;height:70vh;border:1px solid var(--line);border-radius:8px"></iframe>`;
          else $('fsBody').innerHTML = `<p class="muted">Pratinjau langsung tidak tersedia untuk format ini (${esc(r.mime || 'berkas')}). Klik <strong>Unduh file</strong> di bawah untuk memeriksa filenya.</p>`;
        }
        $('dlgFileSaya').showModal();
      } catch (err) { toast(err.message || 'Gagal membuka file.', true); }
      btn.disabled = false; btn.textContent = lb;
      return;
    }
    if (act !== 'kumpul') return;
    const btn = e.target, label = btn.textContent, errEl = c.querySelector('.cerr'), t = tugasSiswa.find(x => x.id === btn.dataset.id);
    const fail = m => { errEl.textContent = m; };
    fail('');
    const li = c.querySelector('[data-f=link]'), fi = c.querySelector('[data-f=file]'), fl = fi && fi.files[0];
    let link = li ? li.value.trim() : '';
    if (link && !/^https?:\/\//i.test(link)) link = 'https://' + link; // siswa sering lupa mengetik https://
    if (li) li.value = link;
    const adaFile = !!fl || !!(t.kumpul && t.kumpul.fileNama);
    if (link && !/^https?:\/\/\S+$/i.test(link)) return fail(ERR.link_tidak_valid);
    if (t.bentuk === 'link' && !link) return fail('Isi link tugasmu dulu.');
    if (t.bentuk === 'file' && !adaFile) return fail('Pilih file tugasmu dulu.');
    if (t.bentuk === 'link+file' && !link && !adaFile) return fail('Isi link atau pilih file dulu.');
    const EXT_OK = /\.(jpe?g|png|webp|pdf|zip|html?)$/i;
    if (fl && !EXT_OK.test(fl.name)) return fail(ERR.tipe_file_tidak_didukung);
    if (fl && fl.size > 5 * 1024 * 1024) return fail(ERR.file_terlalu_besar);
    const sebelumnya = !!t.kumpul, adaRevisi = !!(t.kumpul && t.kumpul.revisi && !t.kumpul.revisi.dikirim);
    btn.disabled = true; btn.textContent = fl ? 'Mengunggah… jangan tutup halaman' : 'Mengirim…';
    try {
      const file = fl ? { name: fl.name, data: await toB64(fl) } : null;
      const hasil = await api('kumpul', { id: t.id, link, catatan: c.querySelector('[data-f=catatan]').value, file, rid: newRid() },
        { onRetry: (n, m) => { btn.textContent = `Server sedang ramai, mencoba lagi (${n}/${m})…`; } });
      if (hasil.peringatan) toast(ERR[hasil.peringatan], true);
      rayakan(btn);
      toast(adaRevisi ? 'Revisi terkirim. Terima kasih!' : sebelumnya ? 'Perubahan tersimpan.' : 'Berhasil dikumpulkan. Terima kasih!');
      await loadTugasSiswa(t.id);
    } catch (err) { if (err.message) fail(err.message); }
    finally { if (btn.isConnected) { btn.disabled = false; btn.textContent = label; } }
  };
  $('sList').onchange = e => {
    if (!e.target.matches('[data-f=file]')) return;
    const f = e.target.files[0], c = e.target.closest('.card'), info = c.querySelector('[data-f=fileinfo]'), errEl = c.querySelector('.cerr');
    errEl.textContent = '';
    if (!f) return;
    if (!/\.(jpe?g|png|webp|pdf|zip|html?)$/i.test(f.name)) { errEl.textContent = ERR.tipe_file_tidak_didukung; e.target.value = ''; return; }
    if (f.size > 5 * 1024 * 1024) { errEl.textContent = ERR.file_terlalu_besar; e.target.value = ''; return; }
    info.textContent = `Dipilih: ${f.name} (${(f.size / 1048576).toFixed(1)} MB)`;
  };
  $('fsX').onclick = $('fsTutup').onclick = () => { $('fsBody').innerHTML = ''; $('dlgFileSaya').close(); };
  $('sList').onkeydown = e => {
    if (e.key === 'Enter' && e.target.matches('input[data-f=link], input[data-f=catatan]')) e.target.closest('.card').querySelector('[data-act=kumpul]').click();
  };

  /* ketua kelas */
  async function loadRekapKelas() {
    if (!$('kTugas').value) { $('kBody').innerHTML = ''; $('kInfo').textContent = ''; return; }
    if (!$('kBody').innerHTML) $('kBody').innerHTML = skBaris(6, 3);
    try {
      const r = await api('rekapKelas', { id: $('kTugas').value });
      const tg = tugasSiswa.find(t => t.id === $('kTugas').value), nilaiType = tg && tg.bentuk === 'nilai';
      const bisa = tg && tg.bentuk !== 'nilai';
      kRows = [...r.rows].sort((a, b) => (a.kumpul - b.kumpul) || String(a.nama).localeCompare(String(b.nama))); // yang belum kumpul di atas
      $('kNilaiTh').hidden = !r.nilaiTampil; $('kSalin').hidden = !!nilaiType;
      $('kInfo').textContent = nilaiType ? 'Tugas ini dinilai langsung oleh guru, tanpa pengumpulan.' : `${kRows.filter(s => s.kumpul).length} dari ${kRows.length} sudah mengumpulkan.`;
      $('kBody').innerHTML = kRows.map(s => `<tr><td>${esc(s.nama)}</td>
        <td>${!s.kumpul ? '<strong>Belum</strong>' : nilaiType ? '<span class="ok">Dinilai</span>' : s.terlambat ? '<span class="late">Terlambat</span>' : '<span class="ok">Sudah</span>'}</td>
        ${r.nilaiTampil ? `<td>${s.nilai == null ? '' : esc(s.nilai)}</td>` : ''}
        <td>${!s.kumpul && bisa ? `<button class="ghost small" data-nis="${esc(s.nis)}">Kumpulkan</button>` : ''}</td></tr>`).join('');
    } catch (err) { msg('sMsg', err.message); }
  }
  $('kTugas').onchange = loadRekapKelas;
  async function salin(text) {
    try { await navigator.clipboard.writeText(text); }
    catch (e) { const ta = document.createElement('textarea'); ta.value = text; document.body.appendChild(ta); ta.select(); document.execCommand('copy'); ta.remove(); }
  }
  $('kSalin').onclick = async () => {
    const tg = tugasSiswa.find(t => t.id === $('kTugas').value), belum = kRows.filter(s => !s.kumpul);
    if (!belum.length) return toast('Semua teman sudah mengumpulkan.');
    await salin(`Belum mengumpulkan "${tg.judul}" (${tg.mapel}):\n` + belum.map((s, i) => `${i + 1}. ${s.nama}`).join('\n') + `\nDeadline: ${fmt(tg.deadline)}`);
    toast(`${belum.length} nama disalin. Tinggal tempel ke grup kelas.`);
  };
  $('kBody').onclick = e => {
    const nis = e.target.dataset.nis; if (!nis) return;
    const tg = tugasSiswa.find(t => t.id === $('kTugas').value);
    dlgNis = nis; $('dlgTitle').textContent = (tg.bentuk === 'file' ? 'Upload file tugas ' : tg.bentuk === 'link' ? 'Tempel link tugas ' : 'Kumpulkan tugas ') + kRows.find(s => s.nis === nis).nama;
    $('dlgInput').hidden = tg.bentuk === 'file'; $('dlgFile').hidden = $('dlgFileInfo').hidden = tg.bentuk === 'link';
    $('dlgInput').value = ''; $('dlgFile').value = ''; $('dlgFileInfo').textContent = 'Maks. 5 MB: JPG, PNG, WEBP, PDF, ZIP.';
    $('dlgErr').textContent = ''; $('dlgLink').showModal(); (tg.bentuk === 'file' ? $('dlgFile') : $('dlgInput')).focus();
  };
  $('dlgCancel').onclick = () => $('dlgLink').close();
  $('dlgInput').onkeydown = e => { if (e.key === 'Enter') $('dlgOk').click(); };
  $('dlgFile').onchange = () => {
    const f = $('dlgFile').files[0]; $('dlgErr').textContent = '';
    if (!f) return;
    if (f.size > 5 * 1024 * 1024) { $('dlgErr').textContent = ERR.file_terlalu_besar; $('dlgFile').value = ''; return; }
    $('dlgFileInfo').textContent = `Dipilih: ${f.name} (${(f.size / 1048576).toFixed(1)} MB)`;
  };
  $('dlgOk').onclick = async () => {
    const tg = tugasSiswa.find(t => t.id === $('kTugas').value), fl = !$('dlgFile').hidden && $('dlgFile').files[0];
    let link = $('dlgInput').hidden ? '' : $('dlgInput').value.trim();
    if (link && !/^https?:\/\//i.test(link)) link = 'https://' + link;
    if (link && !/^https?:\/\/\S+$/i.test(link)) { $('dlgErr').textContent = ERR.link_tidak_valid; return; }
    if (!link && !fl) { $('dlgErr').textContent = tg.bentuk === 'file' ? 'Pilih file tugasnya dulu.' : tg.bentuk === 'link' ? 'Tempel linknya dulu.' : 'Isi link atau pilih file dulu.'; return; }
    if (fl && fl.size > 5 * 1024 * 1024) { $('dlgErr').textContent = ERR.file_terlalu_besar; return; }
    const nama = kRows.find(s => s.nis === dlgNis).nama; $('dlgOk').disabled = true; $('dlgErr').textContent = '';
    $('dlgOk').textContent = fl ? 'Mengunggah…' : 'Mengirim…';
    try {
      const file = fl ? { name: fl.name, data: await toB64(fl) } : null;
      const hasil = await api('kumpul', { id: tg.id, nis: dlgNis, link, file, rid: newRid() });
      if (hasil.peringatan) toast(ERR[hasil.peringatan], true);
      $('dlgLink').close(); toast('Tugas ' + nama + ' berhasil dikumpulkan.'); await loadRekapKelas();
    } catch (err) { $('dlgErr').textContent = err.message; }
    $('dlgOk').disabled = false; $('dlgOk').textContent = 'Kumpulkan';
  };

