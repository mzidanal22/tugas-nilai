  /* ---------------- Admin ---------------- */
  function tab(id) {
    ['pHome', 'pTugas', 'pRekap', 'pRemedial', 'pNilai', 'pSiswa', 'pInfo', 'pAbsen', 'pProfil', 'pLapor', 'pKelas'].forEach(p => $(p).hidden = p !== id);
    setActive(id); msg('adminMsg'); window.scrollTo(0, 0); anim($(id));
  }
  function goAdmin(id) {
    if (id === 'pLapKelas') id = 'pLapor';
    tab(id); catatNav({ r: 'a', v: id });
    return ({ pHome: loadDash, pTugas: loadTugasAdmin, pRemedial: loadRemedialAdmin, pNilai: loadNilaiOpsi, pAbsen: loadAbsenOpsi, pSiswa: loadSiswa, pInfo: loadInfo, pLapor: loadLaporan, pKelas: () => loadKelas('pKelasBody', kelasData && kelasData.kelas) })[id](); // nilai balik boleh diabaikan (sebagian besar pemanggil tidak menunggunya) atau di-await kalau perlu urut
  }

  let tugasBelumRilis = [];
  function drawTugasAdmin() {
    if (fjAdmin !== 'semua' && !tugasAdmin.some(t => jenisDari(t) === fjAdmin)) fjAdmin = 'semua';
    const fm = $('tFilMapel').value, fk = $('tFilKelas').value, fq = $('tFilCari').value.trim().toLowerCase();
    const dasar = tugasAdmin.filter(t => (!fm || t.mapel === fm) && (!fk || (t.kelas || []).includes(fk)) && (!fq || (t.judul + ' ' + t.mapel).toLowerCase().includes(fq)));
    const daftar = fjAdmin === 'semua' ? dasar : dasar.filter(t => jenisDari(t) === fjAdmin);
    tugasBelumRilis = daftar.filter(t => !t.rilis);
    $('btnRilisSemua').hidden = !tugasBelumRilis.length;
    $('btnRilisSemua').textContent = `Rilis semua nilai (${tugasBelumRilis.length})`;
    $('tList').innerHTML = fjBar(dasar, fjAdmin, 'fja') + (daftar.length ? '<div class="cards-grid">' + daftar.map(t => `<div class="panel card"><div class="row">
        <div><div class="muted">${esc(t.mapel)} (${esc(t.kelas.join(', '))})${jenisTag(t.jenis)}${t.belumDinilai > 0 ? ` <span class="tag warn">${t.belumDinilai} perlu dinilai</span>` : ''}</div><h3>${esc(t.judul)}</h3>
        <div class="muted">${t.bentuk === 'nilai' ? 'Dinilai langsung' : 'Deadline ' + fmt(t.deadline)}, ${t.kumpul} dari ${t.total} ${t.bentuk === 'nilai' ? 'sudah dinilai' : 'sudah kumpul'}</div>${!t.rilis && t.kumpul - t.belumDinilai > 0 ? '<div class="due-soon">Nilai belum dirilis ke siswa</div>' : ''}</div>
        <button class="ghost small" data-id="${esc(t.id)}">${t.belumDinilai > 0 ? `Nilai (${t.belumDinilai})` : 'Buka'}</button></div></div>`).join('') + '</div>'
      : `<p class="muted">${tugasAdmin.length ? 'Tidak ada tugas yang cocok dengan filter ini.' : 'Belum ada tugas. Klik "Tugas baru" untuk membuat yang pertama.'}</p>`);
    M.content($('tList'));
  }
  $('btnRilisSemua').onclick = async () => {
    if (!tugasBelumRilis.length) return;
    const adaFilter = !!($('tFilMapel').value || $('tFilKelas').value || $('tFilCari').value.trim() || fjAdmin !== 'semua');
    const teks = adaFilter
      ? `Rilis nilai untuk ${tugasBelumRilis.length} tugas yang sedang ditampilkan? Siswa di kelas terkait akan langsung bisa melihat nilai dan catatan guru.`
      : `Rilis nilai untuk semua ${tugasBelumRilis.length} tugas yang belum dirilis? Siswa di kelas terkait akan langsung bisa melihat nilai dan catatan guru.`;
    if (!(await konfirmasi(teks, { ya: `Rilis ${tugasBelumRilis.length} tugas` }))) return;
    const b = $('btnRilisSemua'); b.disabled = true; msg('adminMsg');
    try {
      const r = await api('rilisSemuaNilai', { ids: tugasBelumRilis.map(t => t.id) });
      await loadTugasAdmin();
      toast(r.jumlah ? `Nilai ${r.jumlah} tugas berhasil dirilis ke siswa.` : 'Semua tugas sudah dirilis.');
    } catch (e) { msg('adminMsg', e.message); }
    b.disabled = false;
  };
  async function loadTugasAdmin() {
    if (!$('tList').innerHTML) $('tList').innerHTML = skBerisi(skKartu(3));
    const semReq = !$('tFilSem').hidden && $('tFilSem').value ? $('tFilSem').value : undefined;
    try {
      const r = await api('listTugas', semReq ? { semester: semReq } : {}); opsi = r; tugasAdmin = r.tugas;
      if (r.semesterDaftar) semDaftar = r.semesterDaftar;
      isiSemSelect($('tFilSem'), r.semester || semReq);
      $('tMapel').innerHTML = r.mapel.map(m => `<option>${esc(m.nama)}</option>`).join('');
      const curM = $('tFilMapel').value, curK = $('tFilKelas').value;
      $('tFilMapel').innerHTML = '<option value="">Semua mapel</option>' + r.mapel.map(m => `<option>${esc(m.nama)}</option>`).join('');
      $('tFilKelas').innerHTML = '<option value="">Semua kelas</option>' + r.kelas.map(k => `<option>${esc(k.nama)}</option>`).join('');
      if ([...$('tFilMapel').options].some(o => o.value === curM)) $('tFilMapel').value = curM;
      if ([...$('tFilKelas').options].some(o => o.value === curK)) $('tFilKelas').value = curK;
      drawKelasBox();
      drawTugasAdmin();
    } catch (e) { msg('adminMsg', e.message); }
  }
  $('tFilSem').onchange = () => { $('tList').innerHTML = skBerisi(skKartu(3)); loadTugasAdmin(); };
  $('tFilMapel').onchange = $('tFilKelas').onchange = $('tFilCari').oninput = drawTugasAdmin;
  function drawKelasBox() {
    const m = opsi.mapel.find(x => x.nama === $('tMapel').value);
    $('tKelas').innerHTML = opsi.kelas.filter(k => m && k.tingkat === m.tingkat)
      .map(k => `<label class="chk"><input type="checkbox" value="${esc(k.nama)}"> ${esc(k.nama)}</label>`).join('');
  }
  $('tMapel').onchange = drawKelasBox;
  if ($('tDlChips')) {
    $('tDlChips').onclick = e => {
      const btn = e.target.closest('[data-dl]'); if (!btn) return;
      const days = Number(btn.dataset.dl) || 1;
      const d = new Date(Date.now() + days * 864e5);
      const tgl = d.toLocaleString('sv-SE', { timeZone: 'Asia/Jakarta' }).slice(0, 10);
      $('tDl').value = tgl + 'T23:59';
      M.popBtn(btn);
    };
  }
  $('btnBaru').onclick = () => { $('fBaru').hidden = !$('fBaru').hidden; if (!$('fBaru').hidden) { M.reveal($('fBaru')); $('tJudul').focus(); } };
  $('btnSimpanTugas').onclick = async () => {
    const b = $('btnSimpanTugas'); b.disabled = true; msg('adminMsg');
    const bentuk = $('tBentuk').value, dlVal = $('tDl').value || (bentuk === 'nilai' ? hariIni() + 'T23:59' : '');
    try {
      await api('buatTugas', { mapel: $('tMapel').value, judul: $('tJudul').value, deskripsi: $('tDesk').value, bentuk, jenis: $('tJenis').value, aiNilai: $('tAi').checked && !$('tAiWrap').hidden, deadline: dlVal,
        kelas: [...document.querySelectorAll('#tKelas input:checked')].map(i => i.value) });
      const snapT = { mapel: $('tMapel').value, judul: $('tJudul').value.trim(), deskripsi: $('tDesk').value.trim(), bentuk,
        deadline: dlVal ? new Date(dlVal + ':00+07:00').toISOString() : new Date().toISOString(), kelas: [...document.querySelectorAll('#tKelas input:checked')].map(i => i.value) };
      $('tJudul').value = ''; $('tDesk').value = ''; $('tDl').value = ''; $('tAi').checked = false; syncAiForm(); $('fBaru').hidden = true;
      await loadTugasAdmin(); toast('Tugas dibuat.');
      if (snapT.bentuk !== 'nilai') bagikan('Tugas dibuat. Bagikan ke kelas?', pesanTugas(snapT)); // tugas yang dinilai langsung tidak perlu diumumkan ke siswa
    } catch (e) { msg('adminMsg', e.message); }
    b.disabled = false;
  };
  $('tList').onclick = e => { const f = e.target.closest('[data-fja]'); if (f) { fjAdmin = f.dataset.fja; return drawTugasAdmin(); } if (e.target.dataset.id) openRekap(e.target.dataset.id); };
  $('btnBack').onclick = async () => { if (!(await izinPindah())) return; goAdmin('pTugas'); };

  const rekapDirty = () => !$('pRekap').hidden && !!$('rBody').querySelector('tr.dirty');
  function syncRekapBatch() {
    const modeNilai = curTugas && curTugas.bentuk === 'nilai';
    const nDirty = modeNilai ? 0 : $('rBody').querySelectorAll('tr.dirty').length;
    $('btnSimpanUbah').hidden = !nDirty;
    if (nDirty) $('btnSimpanUbah').textContent = `Simpan perubahan (${nDirty})`;
    const nAi = modeNilai ? 0 : curRows.filter(s => s.aiBelum).length;
    $('btnSetujuAi').hidden = !nAi;
    if (nAi) $('btnSetujuAi').textContent = `Setujui nilai AI (${nAi})`;
  }
  async function openRekap(id) {
    rekapId = id; msg('adminMsg'); catatNav({ r: 'a', v: 'pRekap', id });
    if ($('pRekap').hidden) { // dari daftar tugas: langsung pindah halaman dan tampilkan kerangka
      tab('pRekap'); $('rJudul').textContent = ''; $('rInfo').textContent = ''; $('btnSimpanSemua').hidden = true; $('btnSimpanUbah').hidden = true; $('btnSetujuAi').hidden = true;
      $('rHead').innerHTML = '<tr><th>Nama</th><th></th></tr>'; $('rBody').innerHTML = skBaris(6, 2);
    }
    try {
      const r = await api('rekapTugas', { id });
      curTugas = r.tugas; $('fEdit').hidden = true;
      $('rRilis').hidden = false; $('rRilisTeks').textContent = r.tugas.rilis ? 'Nilai sudah dirilis: siswa bisa melihat nilai dan catatanmu.' : 'Nilai belum dirilis: siswa belum bisa melihat nilai dan catatan.';
      $('btnRilis').textContent = r.tugas.rilis ? 'Sembunyikan nilai' : 'Rilis nilai ke siswa'; $('btnRilis').className = r.tugas.rilis ? 'ghost small' : 'small';
      const sudah = r.rows.filter(x => x.kumpul).length;
      $('rJudul').textContent = r.tugas.mapel + ': ' + r.tugas.judul;
      const modeNilai = r.tugas.bentuk === 'nilai';
      $('btnSimpanSemua').hidden = !modeNilai; $('btnSimpanUbah').hidden = true; $('btnSetujuAi').hidden = true; $('btnNilaiCepat').hidden = modeNilai; $('rFilter').hidden = modeNilai; $('rChipsBar').hidden = modeNilai; $('rChips').hidden = modeNilai; $('btnBagi').hidden = modeNilai; $('btnIngat').hidden = modeNilai; curRows = r.rows;
      $('rHead').innerHTML = modeNilai ? '<tr><th>Nama</th><th>Nilai (0-100)</th></tr>'
        : '<tr><th>Nama</th><th>Status</th><th>Link</th><th>Nilai</th><th>Catatan guru</th><th></th></tr>';
      $('rInfo').textContent = modeNilai ? `${esc0(r.tugas.jenis)} · ${sudah} dari ${r.rows.length} sudah ada nilai. Kosongkan kolom yang belum mau diisi.`
        : `Deadline ${fmt(r.tugas.deadline)} · ${sudah} dari ${r.rows.length} sudah kumpul`;
      if (modeNilai) {
        $('rBody').innerHTML = r.rows.map(s => `<tr data-nis="${esc(s.nis)}"><td>${esc(s.nama)}<div class="muted">${esc(s.kelas)}</div></td>
          <td><input data-f="nilai" type="number" min="0" max="100" aria-label="Nilai ${esc(s.nama)}" value="${s.nilai == null ? '' : esc(s.nilai)}"></td></tr>`).join('');
        return tab('pRekap');
      }
      $('rBody').innerHTML = r.rows.map(s => {
        const st = !s.kumpul ? '<span class="muted">Belum</span>' : (s.revisi && !s.revisi.dikirim) ? '<span class="late">Perlu revisi</span>' : (s.revisi && s.revisi.dikirim && !s.kunci) ? '<span class="ok">Revisi terkirim</span>' : s.kunci ? '<span class="ok">Dinilai</span>' : s.terlambat ? '<span class="late">Terlambat</span>' : 'Terkumpul';
        const u = safeUrl(s.link);
        return `<tr data-nis="${esc(s.nis)}" data-st="${stRow(s)}"><td>${esc(s.nama)}<div class="muted">${esc(s.kelas)}</div></td><td>${st}${s.waktu ? `<div class="muted">kumpul ${fmt(s.waktu)}</div>` : ''}${s.diubahSetelah ? '<div class="late">diubah setelah deadline</div>' : ''}${flagHtml(s)}${s.dinilai ? `<div class="muted">dinilai ${fmtTgl(s.dinilai)}</div>` : ''}</td>
          <td>${s.kumpul ? [u ? `<a href="${esc(u)}" target="_blank" rel="noopener noreferrer">Link</a>` : '', s.fileId ? `<a href="https://drive.google.com/file/d/${encodeURIComponent(s.fileId)}/view" target="_blank" rel="noopener noreferrer">${esc(s.fileNama || 'File')}</a>` : ''].filter(Boolean).join('<br>') || '-' : ''}${s.kumpul && s.catatan ? `<div class="muted">${esc(s.catatan)}</div>` : ''}</td>
          <td>${s.kumpul ? `<input data-f="nilai" type="number" min="0" max="100" aria-label="Nilai ${esc(s.nama)}" value="${s.nilai == null ? '' : esc(s.nilai)}">${s.aiBelum ? ' <span class="tag me" title="Nilai awal dari AI, belum kamu periksa">AI</span>' : ''}` : ''}</td>
          <td>${s.kumpul ? `<input data-f="cat" maxlength="500" aria-label="Catatan guru untuk ${esc(s.nama)}" value="${esc(s.catatanGuru)}">` : ''}</td>
          <td>${s.kumpul ? `<button type="button" class="small" data-act="nilai">Simpan</button> <button type="button" class="ghost small" data-act="revisi">Revisi</button>` : ''}${s.kunci ? ` <button type="button" class="ghost small" data-act="buka">Buka kunci</button>` : ''}${s.kumpul && s.fileId ? ` <button type="button" class="ghost small" data-act="ai" title="Buat draf catatan dengan AI">AI</button>` : ''}</td></tr>`;
      }).join('');
      renderFilter(); refreshChips(); syncRekapBatch();
      tab('pRekap');
    } catch (e) { msg('adminMsg', e.message); if ($('rBody').querySelector('.sk')) { tab('pTugas'); loadTugasAdmin(); } }
  }
  $('rBody').addEventListener('input', e => {
    if (!curTugas) return;
    const tr = e.target.closest('tr'); if (!tr) return;
    const sObj = curRows.find(x => x.nis === tr.dataset.nis); if (!sObj) return;
    const ni = tr.querySelector('[data-f=nilai]'), ci = tr.querySelector('[data-f=cat]');
    const ubah = (ni && ni.value.trim() !== String(sObj.nilai ?? '')) || (ci && ci.value !== String(sObj.catatanGuru || ''));
    tr.classList.toggle('dirty', !!ubah);
    if (curTugas.bentuk !== 'nilai') syncRekapBatch();
  });
  $('btnSimpanUbah').onclick = async () => {
    const trs = [...$('rBody').querySelectorAll('tr.dirty')];
    if (!trs.length) return;
    const items = [];
    for (const tr of trs) {
      const v = tr.querySelector('[data-f=nilai]').value.trim(), n = Number(v);
      if (v === '' || isNaN(n) || n < 0 || n > 100) {
        const nama = tr.firstElementChild.firstChild.textContent;
        tr.querySelector('[data-f=nilai]').focus();
        return toast(`Isi nilai 0-100 dulu untuk ${nama}.`, true);
      }
      items.push({ nis: tr.dataset.nis, nilai: n, catatan: tr.querySelector('[data-f=cat]').value });
    }
    const b = $('btnSimpanUbah'); b.disabled = true; b.textContent = 'Menyimpan…';
    try {
      const r = await api('nilaiBanyak', { id: rekapId, items });
      rayakan(b); toast(`${r.disimpan} nilai berhasil disimpan.`);
      await openRekap(rekapId);
    } catch (e) { msg('adminMsg', e.message); }
    finally { b.disabled = false; syncRekapBatch(); }
  };
  $('btnSetujuAi').onclick = async () => {
    const list = curRows.filter(s => s.aiBelum);
    if (!list.length) return;
    if (!(await konfirmasi(`Setujui dan kunci ${list.length} nilai awal dari AI? Nilai yang sudah kamu ubah di kolom akan ikut tersimpan.`, { ya: 'Setujui semua' }))) return;
    const items = [];
    for (const s of list) {
      const tr = $('rBody').querySelector(`tr[data-nis="${CSS.escape(s.nis)}"]`);
      const v = tr && tr.querySelector('[data-f=nilai]') ? tr.querySelector('[data-f=nilai]').value.trim() : String(s.nilai ?? '');
      const n = Number(v);
      if (v === '' || isNaN(n) || n < 0 || n > 100) return toast(`Nilai ${s.nama} tidak valid.`, true);
      const cat = tr && tr.querySelector('[data-f=cat]') ? tr.querySelector('[data-f=cat]').value : (s.catatanGuru || '');
      items.push({ nis: s.nis, nilai: n, catatan: cat });
    }
    const b = $('btnSetujuAi'); b.disabled = true; b.textContent = 'Menyimpan…';
    try {
      const r = await api('nilaiBanyak', { id: rekapId, items });
      rayakan(b); toast(`${r.disimpan} nilai AI disetujui.`);
      await openRekap(rekapId);
    } catch (e) { msg('adminMsg', e.message); }
    finally { b.disabled = false; syncRekapBatch(); }
  };
  $('rBody').onclick = async e => {
    const act = e.target.dataset.act; if (!act) return;
    const tr = e.target.closest('tr'), nis = tr.dataset.nis, btn = e.target, nama = tr.firstElementChild.firstChild.textContent;
    if (act === 'revisi') return mintaRevisi(nis);
    if (act === 'ai') return saranAi(curRows.find(x => x.nis === nis), v => { const ci = tr.querySelector('[data-f=cat]'); ci.value = v; ci.dispatchEvent(new Event('input', { bubbles: true })); }, btn);
    if (act === 'nilai') {
      const vRaw = tr.querySelector('[data-f=nilai]').value.trim(), nCek = Number(vRaw);
      if (vRaw === '' || !isFinite(nCek) || nCek < 0 || nCek > 100) { tr.querySelector('[data-f=nilai]').focus(); return toast(ERR.nilai_tidak_valid, true); }
    }
    btn.disabled = true;
    try {
      const sObj = curRows.find(x => x.nis === nis);
      if (act === 'nilai') {
        const val = tr.querySelector('[data-f=nilai]').value.trim(), cat = tr.querySelector('[data-f=cat]').value;
        await api('nilai', { id: rekapId, nis, nilai: val, catatan: cat });
        if (sObj) { sObj.kunci = true; sObj.nilai = Number(val); sObj.catatanGuru = cat; sObj.revisi = null; sObj.aiBelum = false; sObj.dinilai = new Date().toISOString(); }
        tr.dataset.st = 'dinilai';
        tr.children[1].innerHTML = '<span class="ok">Dinilai</span>' + (sObj && sObj.waktu ? `<div class="muted">kumpul ${fmt(sObj.waktu)}</div>` : '') + (sObj && sObj.diubahSetelah ? '<div class="late">diubah setelah deadline</div>' : '') + (sObj ? flagHtml(sObj) : '') + `<div class="muted">dinilai ${fmtTgl(new Date().toISOString())}</div>`;
        const aiTag = tr.children[3] && tr.children[3].querySelector('.tag.me'); if (aiTag) aiTag.remove();
        if (!tr.querySelector('[data-act=buka]')) btn.insertAdjacentHTML('afterend', ' <button class="ghost small" data-act="buka">Buka kunci</button>');
        tr.classList.remove('dirty');
        renderFilter(); syncRekapBatch();
        toast('Nilai ' + nama + ' tersimpan.');
      } else {
        await api('bukaKunci', { id: rekapId, nis });
        if (sObj) { sObj.kunci = false; }
        tr.dataset.st = sObj ? stRow(sObj) : 'menunggu';
        tr.children[1].innerHTML = (sObj && sObj.terlambat ? '<span class="late">Terlambat</span>' : 'Terkumpul') + (sObj && sObj.waktu ? `<div class="muted">kumpul ${fmt(sObj.waktu)}</div>` : '') + (sObj && sObj.diubahSetelah ? '<div class="late">diubah setelah deadline</div>' : '') + (sObj ? flagHtml(sObj) : '');
        btn.remove();
        renderFilter();
        toast('Kunci dibuka. ' + nama + ' bisa kumpul ulang.');
      }
    } catch (err) { msg('adminMsg', err.message); }
    if (btn.isConnected) btn.disabled = false;
  };
  $('rBody').onkeydown = e => {
    if (e.key !== 'Enter' || !e.target.matches('input')) return;
    const tr = e.target.closest('tr'), simpan = tr.querySelector('[data-act=nilai]');
    if (simpan) { simpan.click(); let nx = tr.nextElementSibling; while (nx && nx.hidden) nx = nx.nextElementSibling; const ni = nx && nx.querySelector('[data-f=nilai]'); if (ni) { ni.focus(); ni.select(); } } else { const nx = tr.nextElementSibling; if (nx) nx.querySelector('input').focus(); } // mode input massal: Enter pindah ke baris berikutnya
  };

  /* edit & hapus tugas */
  const wibLocal = iso => new Date(iso).toLocaleString('sv-SE', { timeZone: 'Asia/Jakarta' }).slice(0, 16).replace(' ', 'T');
  function drawEditKelasBox(pilih) {
    const m = opsi.mapel.find(x => x.nama === $('eMapel').value);
    const cek = pilih || [...document.querySelectorAll('#eKelas input:checked')].map(i => i.value);
    $('eKelas').innerHTML = opsi.kelas.filter(k => m && k.tingkat === m.tingkat)
      .map(k => `<label class="chk"><input type="checkbox" value="${esc(k.nama)}" ${cek.includes(k.nama) ? 'checked' : ''}> ${esc(k.nama)}</label>`).join('');
  }
  $('eMapel').onchange = () => drawEditKelasBox();
  $('btnEdit').onclick = async () => {
    if (!opsi.mapel.length) { try { opsi = await api('listTugas'); } catch (e) { return msg('adminMsg', e.message); } }
    const t = curTugas;
    $('eMapel').innerHTML = opsi.mapel.map(m => `<option>${esc(m.nama)}</option>`).join('');
    $('eMapel').value = t.mapel;
    $('eJudul').value = t.judul; $('eDesk').value = t.deskripsi || ''; $('eBentuk').value = t.bentuk || 'link'; $('eJenis').value = t.jenis || 'penugasan'; $('eAi').checked = !!t.aiNilai; syncAiForm(); $('eDl').value = wibLocal(t.deadline);
    drawEditKelasBox(t.kelas);
    $('fEdit').hidden = !$('fEdit').hidden;
    if (!$('fEdit').hidden) M.reveal($('fEdit'));
  };
  $('btnSimpanEdit').onclick = async () => {
    const b = $('btnSimpanEdit'); b.disabled = true; msg('adminMsg');
    try {
      await api('editTugas', { id: rekapId, mapel: $('eMapel').value, judul: $('eJudul').value, deskripsi: $('eDesk').value, bentuk: $('eBentuk').value, jenis: $('eJenis').value, aiNilai: $('eAi').checked && !$('eAiWrap').hidden, deadline: $('eDl').value,
        kelas: [...document.querySelectorAll('#eKelas input:checked')].map(i => i.value) });
      await openRekap(rekapId); toast('Perubahan disimpan.');
    } catch (e) { msg('adminMsg', e.message); }
    b.disabled = false;
  };
  $('btnHapus').onclick = async () => {
    if (!(await konfirmasi(`Hapus tugas "${curTugas.judul}" beserta semua pengumpulan dan nilainya? Tidak bisa dibatalkan.`, { ya: 'Hapus tugas', bahaya: true }))) return;
    try { await api('hapusTugas', { id: rekapId }); tab('pTugas'); await loadTugasAdmin(); toast('Tugas dihapus.'); }
    catch (e) { msg('adminMsg', e.message); }
  };

  /* rekap nilai */
  async function loadNilaiOpsi() {
    try { if (!opsi.mapel.length) { opsi = await api('listTugas'); if (opsi.semesterDaftar) semDaftar = opsi.semesterDaftar; if (opsi.aturanNilai) aturanNilai = opsi.aturanNilai; } } catch (e) { return msg('adminMsg', e.message); }
    isiSemSelect($('nSem'));
    const cur = $('nMapel').value;
    $('nMapel').innerHTML = opsi.mapel.map(m => `<option>${esc(m.nama)}</option>`).join('');
    if (cur) $('nMapel').value = cur;
    fillNKelas(); loadNilai();
  }
  function fillNKelas() {
    const m = opsi.mapel.find(x => x.nama === $('nMapel').value), cur = $('nKelas').value;
    $('nKelas').innerHTML = opsi.kelas.filter(k => m && k.tingkat === m.tingkat).map(k => `<option>${esc(k.nama)}</option>`).join('');
    if ([...$('nKelas').options].some(o => o.value === cur)) $('nKelas').value = cur;
  }
  // Tabel nilai ala Excel: Nama | Sumatif (1..n) | Tugas (1..n) | STS | SAS | Nilai Akhir. Kolom dikelompokkan menurut jenis tugas.
  function layoutNilai() {
    const idx = j => nData.tugas.map((t, i) => i).filter(i => (nData.tugas[i].jenis || 'penugasan') === j);
    return { sumatif: idx('sumatif'), tugas: idx('penugasan'), sts: idx('sts'), sas: idx('sas') };
  }
  function selGabung(s, idxs) { // sel STS atau SAS: rata-rata nilai (kalau lebih dari satu tugas), … = sudah kumpul belum dinilai, kosong = belum ada
    const v = idxs.map(i => s.cells[i]), n = v.filter(c => typeof c === 'number');
    return n.length ? Math.round(n.reduce((a, b) => a + b, 0) / n.length * 10) / 10 : v.some(c => c === 'k') ? '…' : null;
  }
  async function loadNilai() {
    if (!$('nMapel').value || !$('nKelas').value) return;
    $('nHead').innerHTML = '<tr><th>Nama</th><th></th></tr>'; $('nBody').innerHTML = skBaris(6, 2);
    const sem = !$('nSem').hidden && $('nSem').value ? $('nSem').value : undefined;
    const kosongNol = !!($('nKosongNol') && $('nKosongNol').checked);
    if ($('nKosongNote')) $('nKosongNote').hidden = !kosongNol;
    try { nData = await api('rekapNilai', { mapel: $('nMapel').value, kelas: $('nKelas').value, semester: sem, kosongNol }); } catch (e) { $('nBody').innerHTML = ''; return msg('adminMsg', e.message); }
    const at = nData.aturan || aturanMapel($('nMapel').value);
    aturanNilai[$('nMapel').value] = at;
    const samaRata = at.tugas === at.sumatif && at.sumatif === at.sts && at.sts === at.sas;
    $('nAturanInfo').textContent = `Klik nama siswa untuk profil, atau klik judul tugas / sel nilai untuk langsung menilai. KKM ${at.kkm}, bobot ${samaRata ? 'sama rata' : `Tugas ${at.tugas}%, Sumatif ${at.sumatif}%, STS ${at.sts}%, SAS ${at.sas}%`}.`;
    const cell = c => c === null ? '<span class="muted">–</span>' : c === 'k' ? '<span class="muted">…</span>' : esc(c);
    const L = layoutNilai(), ks = v => v === null || v === undefined ? '<span class="muted">–</span>' : v === '…' ? '<span class="muted">…</span>' : esc(v);
    const kolom = idxs => idxs.length ? idxs.map(i => `<th title="${esc(nData.tugas[i].judul)}"><button type="button" class="mx-th" data-mx-open="${esc(nData.tugas[i].id)}">${esc(nData.tugas[i].judul)}</button></th>`).join('') : '<th><span class="muted">–</span></th>';
    const stsId = L.sts.length ? nData.tugas[L.sts[0]].id : '';
    const sasId = L.sas.length ? nData.tugas[L.sas[0]].id : '';
    const stsHead = stsId ? `<button type="button" class="mx-th" data-mx-open="${esc(stsId)}">STS</button>` : 'STS';
    const sasHead = sasId ? `<button type="button" class="mx-th" data-mx-open="${esc(sasId)}">SAS</button>` : 'SAS';
    $('nHead').innerHTML = `<tr><th rowspan="2">Nama</th><th class="grp" colspan="${Math.max(1, L.sumatif.length)}">Sumatif</th><th class="grp" colspan="${Math.max(1, L.tugas.length)}">Tugas</th><th rowspan="2" title="${esc(L.sts.map(i => nData.tugas[i].judul).join(', '))}">${stsHead}</th><th rowspan="2" title="${esc(L.sas.map(i => nData.tugas[i].judul).join(', '))}">${sasHead}</th><th rowspan="2">Nilai Akhir</th></tr>`
      + `<tr>${kolom(L.sumatif)}${kolom(L.tugas)}</tr>`;
    const sel = (s, idxs) => idxs.length ? idxs.map(i => {
      const tid = nData.tugas[i].id, tJudul = nData.tugas[i].judul;
      const isi = `${cell(s.cells[i])}${s.ai && s.ai[i] ? '<sup class="ai" title="Nilai awal dari AI, belum kamu periksa">AI</sup>' : ''}`;
      return `<td><button type="button" class="mx-cell" data-mx-open="${esc(tid)}" title="Buka rekap ${esc(tJudul)}">${isi}</button></td>`;
    }).join('') : '<td><span class="muted">–</span></td>';
    const selGabBtn = (s, idxs, tid) => {
      const v = ks(selGabung(s, idxs));
      return tid ? `<td><button type="button" class="mx-cell" data-mx-open="${esc(tid)}">${v}</button></td>` : `<td>${v}</td>`;
    };
    $('nBody').innerHTML = nData.rows.map(s => `<tr><td><button type="button" class="mx-name" data-mx-profil="${esc(s.nis)}">${esc(s.nama)}</button></td>${sel(s, L.sumatif)}${sel(s, L.tugas)}${selGabBtn(s, L.sts, stsId)}${selGabBtn(s, L.sas, sasId)}<td><strong class="${s.akhir != null && s.akhir < at.kkm ? 'late' : ''}">${s.akhir == null ? '' : esc(s.akhir)}</strong></td></tr>`).join('')
      || '<tr><td>Belum ada siswa.</td></tr>';
  }
  function updAnTotal() {
    const sum = ['anTugas', 'anSumatif', 'anSts', 'anSas'].reduce((t, id) => t + (Number($(id).value) || 0), 0);
    $('anTotal').textContent = `Total proporsi bobot: ${Math.round(sum * 10) / 10}%${Math.abs(sum - 100) > 0.01 && sum > 0 ? ' (akan otomatis dinormalisasi proporsional)' : ''}`;
  }
  ['anTugas', 'anSumatif', 'anSts', 'anSas'].forEach(id => { $(id).oninput = updAnTotal; });
  $('btnAturanNilai').onclick = () => {
    const mp = $('nMapel').value; if (!mp) return;
    const at = aturanMapel(mp);
    $('anHead').textContent = 'Atur bobot & KKM · ' + mp;
    $('anKkm').value = at.kkm; $('anTugas').value = at.tugas; $('anSumatif').value = at.sumatif; $('anSts').value = at.sts; $('anSas').value = at.sas;
    $('anErr').textContent = ''; updAnTotal(); $('dlgAturanNilai').showModal(); $('anKkm').focus();
  };
  $('anReset').onclick = () => { $('anKkm').value = 75; $('anTugas').value = 25; $('anSumatif').value = 25; $('anSts').value = 25; $('anSas').value = 25; updAnTotal(); };
  $('anX').onclick = $('anBatal').onclick = () => $('dlgAturanNilai').close();
  $('anSimpan').onclick = async () => {
    const mp = $('nMapel').value; if (!mp) return;
    const b = $('anSimpan'); b.disabled = true; $('anErr').textContent = '';
    try {
      const r = await api('simpanAturanNilai', { mapel: mp, kkm: $('anKkm').value, tugas: $('anTugas').value, sumatif: $('anSumatif').value, sts: $('anSts').value, sas: $('anSas').value });
      if (r.aturanNilai) aturanNilai = r.aturanNilai; else aturanNilai[mp] = r.aturan;
      $('dlgAturanNilai').close(); toast('Bobot & KKM mapel tersimpan.'); await loadNilai();
    } catch (e) { $('anErr').textContent = e.message; }
    b.disabled = false;
  };
  $('nSem').onchange = () => loadNilai();
  $('nMapel').onchange = () => { fillNKelas(); loadNilai(); };
  $('nKelas').onchange = () => loadNilai();
  if ($('nKosongNol')) $('nKosongNol').onchange = loadNilai;
  if ($('nvSemua')) {
    $('nvSemua').onclick = e => {
      const op = e.target.closest('[data-mx-open]');
      if (op && op.dataset.mxOpen) return openRekap(op.dataset.mxOpen);
      const pr = e.target.closest('[data-mx-profil]');
      if (pr && pr.dataset.mxProfil) return bukaProfil(pr.dataset.mxProfil);
    };
  }
  $('btnCsv').onclick = () => {
    if (!nData) return;
    const q = v => '"' + String(v ?? '').replace(/"/g, '""') + '"';
    const val = c => c === null ? '' : c === 'k' ? 'belum dinilai' : c;
    const L = layoutNilai(), urut = [...L.sumatif, ...L.tugas], gab = (s, ix) => { const g = selGabung(s, ix); return g === '…' ? 'belum dinilai' : g; };
    const lines = [['NIS', 'Nama', ...L.sumatif.map(i => 'Sumatif: ' + nData.tugas[i].judul), ...L.tugas.map(i => 'Tugas: ' + nData.tugas[i].judul), 'STS', 'SAS', 'Nilai Akhir'],
      ...nData.rows.map(s => [s.nis, s.nama, ...urut.map(i => val(s.cells[i])), gab(s, L.sts), gab(s, L.sas), s.akhir])].map(r => r.map(q).join(','));
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob(['\ufeff' + lines.join('\r\n')], { type: 'text/csv;charset=utf-8' }));
    a.download = `nilai_${$('nMapel').value}_${$('nKelas').value}.csv`.replace(/[^\w.-]+/g, '_');
    a.click(); URL.revokeObjectURL(a.href);
  };

  $('btnSimpanSemua').onclick = async () => {
    const trs = [...document.querySelectorAll('#rBody tr.dirty')], items = [];
    if (!trs.length) return toast('Belum ada perubahan nilai untuk disimpan.', true);
    for (const tr of trs) {
      const inp = tr.querySelector('[data-f=nilai]'), v = inp ? inp.value.trim() : '';
      if (v !== '') {
        const n = Number(v);
        if (!isFinite(n) || n < 0 || n > 100) { inp.focus(); return toast(ERR.nilai_tidak_valid, true); }
        items.push({ nis: tr.dataset.nis, nilai: n });
      }
    }
    if (!items.length) return toast('Isi minimal satu nilai dulu.', true);
    const b = $('btnSimpanSemua'); b.disabled = true; msg('adminMsg');
    try {
      const r = await api('nilaiBanyak', { id: rekapId, items });
      await openRekap(rekapId);
      toast(`${r.disimpan} nilai tersimpan.` + (r.dilewatiRemedial ? ` (${r.dilewatiRemedial} nilai remedial tuntas tidak diturunkan)` : ''));
    } catch (e) { msg('adminMsg', e.message); }
    b.disabled = false;
  };

  async function izinPindah() { return !(absDirty() || rekapDirty()) || konfirmasi('Ada perubahan yang belum disimpan. Tetap pindah dan buang perubahan?', { ya: 'Pindah tanpa menyimpan', bahaya: true }); }
  window.addEventListener('beforeunload', e => { if (absDirty() || rekapDirty()) { e.preventDefault(); e.returnValue = ''; } });

  async function loadSiswa() {
    const isAdmin = me && me.role === 'admin';
    $('btnTambahSiswa').hidden = !isAdmin; $('btnImporSiswa').hidden = !isAdmin; $('btnWali').hidden = !isAdmin; $('aMasalah').hidden = !isAdmin;
    if (!$('aBody').innerHTML) $('aBody').innerHTML = skBaris(8, 5);
    try { const rs = await api('listSiswa'); allSiswa = rs.siswa; kelasList = rs.kelas || []; if (isAdmin) tampilMasalah(rs.masalah || []); } catch (e) { return msg('adminMsg', e.message); }
    const kelas = [...new Set(allSiswa.map(s => s.kelas))].sort(), cur = $('aKelas').value;
    $('aKelas').innerHTML = (kelas.length > 1 ? '<option value="">Semua</option>' : '') + kelas.map(k => `<option>${esc(k)}</option>`).join('');
    if ([...$('aKelas').options].some(o => o.value === cur)) $('aKelas').value = cur;
    drawTable();
  }
  function drawTable() {
    const isAdmin = me && me.role === 'admin';
    const k = $('aKelas').value, q = $('aCari').value.trim().toLowerCase(), rows = allSiswa.filter(s => (!k || s.kelas === k) && (!q || (s.nama + ' ' + s.nis).toLowerCase().includes(q))), done = rows.filter(s => s.terdaftar).length;
    $('aSummary').textContent = rows.length ? `${done} dari ${rows.length} siswa sudah menghubungkan akun.`
      : 'Belum ada siswa. Isi sheet "Siswa" di Google Sheets, lalu muat ulang halaman ini.';
    $('aBody').innerHTML = rows.map(s => {
      const jabs = (s.jabatan || []).filter(j => !(s.role === 'ketua' && String(j).toLowerCase() === 'ketua'));
      const fmtJab = j => { const k = String(j).toLowerCase(); return JAB_NAMA[k] || (String(j).charAt(0).toUpperCase() + String(j).slice(1)); };
      const credTag = s.terdaftar && !s.punyaKredensial ? ' <span class="tag warn">Belum buat sandi</span>' : '';
      return `<tr><td>${esc(s.nis)}</td>
      <td>${esc(s.nama)}${s.role === 'ketua' ? ' <span class="tag">Ketua</span>' : ''}${jabs.map(j => ` <span class="tag">${esc(fmtJab(j))}</span>`).join('')}${s.username ? `<div class="muted" style="font-size:var(--text-xs)">@${esc(s.username)}</div>` : ''}</td><td>${esc(s.kelas)}</td>
      <td>${s.terdaftar ? '<span class="ok">Terhubung</span>' + credTag : '<span class="muted">Belum</span>'}</td>
      <td><button type="button" class="ghost small" data-profil="${esc(s.nis)}">Profil</button> ${isAdmin ? `<button type="button" class="ghost small" data-ubah="${esc(s.nis)}">Ubah</button>` : ''}${isAdmin && s.punyaKredensial ? ` <button type="button" class="ghost small danger" data-resetpwd="${esc(s.nis)}">Reset sandi</button>` : ''}${isAdmin && s.terdaftar ? ` <button type="button" class="ghost small danger" data-nis="${esc(s.nis)}">Lepas akun</button>` : ''}</td></tr>`;
    }).join('');
  }
  // ---- Impor siswa massal (Excel atau tempel tabel) ----
  let siItems = [];
  function siParseBaris(aoa, kelasDef) {
    if (!aoa || !aoa.length) return [];
    let start = 0, cNis = 0, cNama = 1, cKelas = 2, cRole = -1;
    const h0 = (aoa[0] || []).map(x => imNorm(x));
    const idxNis = h0.findIndex(x => ['nis', 'nisn', 'kode', 'nis kode', 'nis atau kode'].includes(x));
    const idxNama = h0.findIndex(x => ['nama', 'nama siswa', 'nama lengkap'].includes(x));
    if (idxNis >= 0 || idxNama >= 0) {
      start = 1;
      cNis = idxNis >= 0 ? idxNis : 0;
      cNama = idxNama >= 0 ? idxNama : (cNis === 0 ? 1 : 0);
      const ik = h0.findIndex(x => x === 'kelas'); cKelas = ik >= 0 ? ik : -1;
      const ir = h0.findIndex(x => x === 'role' || x === 'peran'); cRole = ir >= 0 ? ir : -1;
    }
    const out = [];
    for (let r = start; r < aoa.length; r++) {
      const row = aoa[r] || [];
      const nis = String(row[cNis] ?? '').trim(), nama = String(row[cNama] ?? '').trim();
      if (!nis && !nama) continue;
      const kRaw = cKelas >= 0 ? String(row[cKelas] ?? '').trim() : '';
      const kelas = kRaw || kelasDef || '';
      const role = cRole >= 0 ? String(row[cRole] ?? '').trim().toLowerCase() : 'siswa';
      out.push({ nis, nama, kelas, role });
    }
    return out;
  }
  async function siUji(items) {
    $('siErr').textContent = ''; $('siRingkas').innerHTML = ''; $('siMasalah').innerHTML = ''; $('siSimpan').hidden = true; siItems = [];
    if (!items.length) { $('siErr').textContent = 'Tidak ada baris siswa yang terbaca.'; return; }
    if (items.length > 300) { $('siErr').textContent = 'Maksimal 300 siswa per sekali impor. Pecah jadi beberapa bagian.'; return; }
    $('siStatus').textContent = 'Memeriksa data…';
    try {
      const u = await api('simpanSiswaBanyak', { items, uji: true });
      $('siStatus').textContent = ''; siItems = items;
      $('siRingkas').innerHTML = `Terbaca <strong>${items.length}</strong> baris: <span class="ok">${u.baru} siswa baru siap diimpor</span>`
        + (u.sudahAda ? ` · ${u.sudahAda} NIS sudah terdaftar (dilewati)` : '')
        + (u.totalSalah ? ` · <span class="late">${u.totalSalah} baris bermasalah</span>` : '') + '.';
      const ms = [];
      if (u.contohAda && u.contohAda.length) ms.push(`<div class="muted" style="font-size:.875rem">Sudah terdaftar: ${u.contohAda.map(x => esc(`${x.nis} ${x.nama}`)).join(', ')}${u.sudahAda > u.contohAda.length ? ', …' : ''}</div>`);
      if (u.salah && u.salah.length) ms.push('<div class="late" style="font-size:.875rem">' + u.salah.map(x => `Baris ${x.baris}: ${esc(x.alasan)}`).join('<br>') + (u.totalSalah > u.salah.length ? `<br>…dan ${u.totalSalah - u.salah.length} lainnya` : '') + '</div>');
      $('siMasalah').innerHTML = ms.join('');
      if (u.baru > 0) { $('siSimpan').hidden = false; $('siSimpan').textContent = `Impor ${u.baru} siswa baru`; }
    } catch (e) { $('siStatus').textContent = ''; $('siErr').textContent = e.message; }
  }
  $('btnImporSiswa').onclick = () => {
    siItems = []; $('siFile').value = ''; $('siPaste').value = ''; $('siStatus').textContent = ''; $('siRingkas').innerHTML = ''; $('siMasalah').innerHTML = ''; $('siErr').textContent = ''; $('siSimpan').hidden = true;
    $('siKelasDef').innerHTML = kelasList.map(k => `<option>${esc(k)}</option>`).join('');
    if ($('aKelas').value && kelasList.includes($('aKelas').value)) $('siKelasDef').value = $('aKelas').value;
    $('dlgSiswaImpor').showModal();
  };
  $('siX').onclick = $('siTutup').onclick = () => $('dlgSiswaImpor').close();
  $('siUnduh').onclick = async () => {
    $('siErr').textContent = '';
    try {
      const X = await imMuatXlsx();
      const ws = X.utils.aoa_to_sheet([['NIS', 'Nama', 'Kelas'], ['26001', 'Contoh Nama Siswa', kelasList[0] || 'X DKV 1']]);
      ws['!cols'] = [{ wch: 14 }, { wch: 30 }, { wch: 14 }];
      const wb = X.utils.book_new(); X.utils.book_append_sheet(wb, ws, 'Siswa');
      if (kelasList.length) { const wk = X.utils.aoa_to_sheet([['Daftar Kelas Valid'], ...kelasList.map(k => [k])]); X.utils.book_append_sheet(wb, wk, 'Daftar Kelas'); }
      X.writeFile(wb, 'template-siswa.xlsx'); toast('Template Excel siswa diunduh.');
    } catch (e) { $('siErr').textContent = 'Pembaca Excel gagal dimuat. Cek internet lalu coba lagi.'; }
  };
  $('siFile').onchange = async () => {
    const f = $('siFile').files[0]; if (!f) return;
    $('siStatus').textContent = 'Membaca file Excel…'; $('siErr').textContent = '';
    try {
      const X = await imMuatXlsx(), wb = X.read(await f.arrayBuffer(), { type: 'array' });
      const aoa = X.utils.sheet_to_json(wb.Sheets[wb.SheetNames[0]], { header: 1, raw: false, defval: '' });
      await siUji(siParseBaris(aoa, $('siKelasDef').value));
    } catch (e) { $('siStatus').textContent = ''; $('siErr').textContent = e.message === 'xlsx' ? 'Pembaca Excel gagal dimuat. Cek internet lalu coba lagi.' : 'File Excel tidak bisa dibaca.'; }
  };
  $('siCek').onclick = async () => {
    const teks = $('siPaste').value.trim();
    if (!teks) { if ($('siFile').files[0]) return $('siFile').onchange(); $('siErr').textContent = 'Pilih file Excel atau tempel data siswa dulu.'; return; }
    const aoa = teks.split(/\r?\n/).map(l => l.includes('\t') ? l.split('\t') : l.split(/[,;]/));
    await siUji(siParseBaris(aoa, $('siKelasDef').value));
  };
  $('siSimpan').onclick = async () => {
    if (!siItems.length) return;
    const b = $('siSimpan'); b.disabled = true; $('siErr').textContent = '';
    try {
      const r = await api('simpanSiswaBanyak', { items: siItems });
      $('dlgSiswaImpor').close(); rayakan();
      toast(`Impor selesai: ${r.ditambah} siswa ditambahkan${r.dilewati ? ', ' + r.dilewati + ' dilewati' : ''}.`);
      await loadSiswa();
    } catch (e) { $('siErr').textContent = e.message; }
    b.disabled = false;
  };
  $('aKelas').onchange = drawTable;
  $('aBody').onclick = async e => {
    if (e.target.dataset.profil !== undefined) return bukaProfil(e.target.dataset.profil);
    if (e.target.dataset.ubah !== undefined) return bukaSiswa(e.target.dataset.ubah);
    if (e.target.dataset.resetpwd !== undefined) {
      const rNis = e.target.dataset.resetpwd;
      if (!(await konfirmasi('Reset password untuk NIS ' + rNis + '? Siswa perlu masuk lewat Google sekali lagi untuk membuat password baru.', { ya: 'Reset sandi', bahaya: true }))) return;
      try { await api('resetPasswordSiswa', { nis: rNis }); await loadSiswa(); toast('Password siswa direset.'); } catch (err) { msg('adminMsg', err.message); }
      return;
    }
    const nis = e.target.dataset && e.target.dataset.nis;
    if (!nis || !(await konfirmasi('Lepas akun Google dari NIS ' + nis + '? Siswa harus menghubungkan ulang.', { ya: 'Lepas akun', bahaya: true }))) return;
    try { await api('resetKlaim', { nis }); await loadSiswa(); toast('Akun dilepas.'); } catch (err) { msg('adminMsg', err.message); }
  };

  $('btnTema').onclick = () => {
    const gelap = document.documentElement.dataset.tema ? document.documentElement.dataset.tema === 'dark' : matchMedia('(prefers-color-scheme: dark)').matches;
    const t = gelap ? 'light' : 'dark'; pasangTema(t); try { localStorage.setItem('tema', t); } catch (e) {}
    M.themeSpin($('btnTema').querySelector('svg'));
  };

  /* halaman masuk: teks kecil yang muncul di tiga tempat berbeda lalu memudar dengan GSAP. Berhenti otomatis saat tab tersembunyi, reduced-motion, atau sesudah masuk. */
  (() => {
    const fx = $('bgfx'); if (!fx) return;
    const pops = [...fx.querySelectorAll('.pop')];
    const kata = ['Tugas dan deadline', 'Nilai akhir', 'Absen harian', 'Kas kelas', 'Jadwal piket', 'Info kelas', 'Kumpulkan lewat link atau file', 'Pengingat sebelum deadline', 'Nilai dirangkum otomatis'];
    const HP = [{ top: '14%', left: '6%' }, { top: '20%', right: '5%' }, { bottom: '14%', left: '7%' }, { bottom: '8%', right: '6%' }];
    const DESK = [{ top: '16%', left: '8%' }, { top: '28%', right: '7%' }, { bottom: '26%', left: '10%' }, { bottom: '12%', right: '9%' }, { top: '10%', left: '40%' }, { bottom: '8%', left: '42%' }];
    let n = 0, k = 0;
    function tampil() {
      if (isReduce() || $('vLogin').hidden || document.hidden) return;
      const slot = (matchMedia('(max-width: 600px)').matches ? HP : DESK), s = slot[n % slot.length], p = pops[n % pops.length]; n++;
      p.className = 'pop' + (n % 3 === 0 ? ' lime' : ''); p.style.cssText = ''; Object.assign(p.style, s);
      p.textContent = kata[k % kata.length]; k += 1 + (n % 2);
      if (hasGsap()) {
        gsap.killTweensOf(p);
        gsap.timeline()
          .fromTo(p, { opacity: 0, y: 16, scale: 0.92, rotation: n % 2 ? -1.5 : 1.5 }, { opacity: 1, y: 0, scale: 1, rotation: 0, duration: 0.44, ease: 'power3.out' })
          .to(p, { y: -5, duration: 2.1, ease: 'sine.inOut' })
          .to(p, { opacity: 0, y: -14, scale: 0.97, duration: 0.34, ease: 'power2.in' });
      } else {
        void p.offsetWidth; p.classList.add('on');
      }
    }
    document.addEventListener('visibilitychange', () => {
      if (document.hidden && typeof window.gsap !== 'undefined') gsap.killTweensOf(pops);
    });
    tampil(); setInterval(tampil, 1550);
  })();

  /* pasang di layar utama (PWA). Service worker sengaja tidak menyimpan cache, jadi pembaruan aplikasi selalu langsung terpakai. */
  let promptPasang = null;
  const standalone = () => matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
  const iosSafari = () => /iphone|ipad|ipod/i.test(navigator.userAgent) && !standalone();
  function tampilPasang() { $('btnPasang').hidden = standalone() || !(promptPasang || iosSafari()); }
  window.addEventListener('beforeinstallprompt', e => { e.preventDefault(); promptPasang = e; tampilPasang(); });
  window.addEventListener('appinstalled', () => { promptPasang = null; tampilPasang(); toast('Aplikasi terpasang di layar utama.'); });
  $('btnPasang').onclick = async () => {
    if (promptPasang) { promptPasang.prompt(); try { await promptPasang.userChoice; } catch (e) {} promptPasang = null; tampilPasang(); }
    else toast('Di iPhone: ketuk ikon Bagikan di Safari, lalu pilih "Tambah ke Layar Utama".');
  };
  tampilPasang();
  if ('serviceWorker' in navigator) window.addEventListener('load', () => navigator.serviceWorker.register('sw.js').catch(() => {}));

  /* profil siswa (guru — lembar cetak formal untuk orang tua, konseling, dan rapat kenaikan kelas) */
  let pfNis = '', pfNama = '';
  $('pfBack').onclick = () => goAdmin('pSiswa');
  $('pfCetak').onclick = () => {
    const det = $('pfDetailPrint') && $('pfDetailPrint').checked;
    document.body.classList.toggle('pf-ringkas', !det);
    if (det) document.querySelectorAll('#pfBody details').forEach(d => { d.open = true; });
    window.print();
  };
  $('pfBody').onclick = async e => {
    if (e.target.dataset.retry) return bukaProfil(pfNis);
    const bs = e.target.closest('[data-pfsurat]');
    if (!bs) return;
    bs.disabled = true;
    try {
      const r = await api('suratFoto', { id: bs.dataset.pfsurat, nis: pfNis });
      $('srHead').textContent = 'Surat ' + pfNama; $('srInfo').textContent = 'Diunggah ' + fmt(r.waktu); $('srImg').src = r.dataUrl; $('dlgSurat').showModal();
    } catch (err) { toast(err.message, true); }
    bs.disabled = false;
  };
  $('pfSem').onchange = () => { if (pfNis) bukaProfil(pfNis, $('pfSem').value); };
  async function bukaProfil(nis, sem) {
    pfNis = nis; tab('pProfil'); catatNav({ r: 'a', v: 'pProfil', nis }); $('pfBody').innerHTML = skBerisi(skPanel(3));
    if ($('pfDetailPrint')) $('pfDetailPrint').checked = false;
    let r; try { r = await api('profilSiswa', sem ? { nis, semester: sem } : { nis }); } catch (e) { $('pfBody').innerHTML = galat(e.message || 'Coba lagi sebentar.', 'profil'); return; }
    if (r.semesterDaftar) semDaftar = r.semesterDaftar;
    isiSemSelect($('pfSem'), r.semester || sem);
    const s = r.siswa; pfNama = s.nama;
    const ab = m => r.absensi.find(a => a.mapel === m), flags = [];
    const hr = r.harian || null, pk = r.piket || null, ks = r.kas || null;
    if (hr) {
      if (hr.A >= 2) flags.push(`Absensi harian: alpa ${hr.A} kali.`);
      if (hr.suratBelum) flags.push(`Surat sakit: ${hr.suratBelum} catatan sakit belum melampirkan surat.`);
      if (hr.total >= 5 && hr.persen < 85) flags.push(`Kehadiran harian ${hr.persen}% dari ${hr.total} hari sekolah.`);
    }
    r.mapel.forEach(m => {
      if (m.terlewat) flags.push(`${m.mapel}: ${m.terlewat} tugas lewat deadline dan belum dikumpulkan.`);
      if (m.terlambat >= 2 || (m.dikumpulkan && m.terlambat / m.dikumpulkan >= 0.3)) flags.push(`${m.mapel}: sering terlambat (${m.terlambat} dari ${m.dikumpulkan} tugas).`);
      const rv = m.tugas.filter(t => t.revisi && !t.revisi.dikirim).length; if (rv) flags.push(`${m.mapel}: ${rv} tugas menunggu revisi.`);
    });
    r.absensi.forEach(a => { if (a.total >= 3 && a.H / a.total < 0.8) flags.push(`Absen mapel ${a.mapel}: hadir ${Math.round(a.H / a.total * 100)}% (${a.total} pertemuan).`); if (a.A >= 2) flags.push(`Absen mapel ${a.mapel}: alpa ${a.A} kali.`); });
    if (ks && ks.iuran) {
      const nunggak = ks.iuran.filter(i => i.status !== 'lunas');
      if (nunggak.length) flags.push(`Kas kelas: ${nunggak.length} iuran belum lunas.`);
    }

    const cetakTgl = laTglLengkap(hariIni());
    const rataSemua = avg(r.mapel.map(m => m.rata).filter(x => x !== null && x !== undefined));
    const kkmRata = avg(r.mapel.map(m => m.kkm ?? 75)) ?? 75;
    const totalAlpa = hr ? hr.A : r.absensi.reduce((t, a) => t + (a.A || 0), 0);
    const suratTot = hr ? (hr.suratAda + hr.suratBelum) : 0;
    const kpiHtml = `<div class="doc-kpis">
      <div class="doc-kpi ${!hr || hr.persen == null ? '' : hr.persen >= 90 ? 'ok' : hr.persen >= 80 ? 'warn' : 'bad'}"><div class="k-l">${hr ? 'Kehadiran harian' : 'Kehadiran mapel'}</div><div class="k-n">${hr ? (hr.persen == null ? '–' : hr.persen + '%') : (r.absensi.length ? Math.round(r.absensi.reduce((t, a) => t + a.H, 0) / Math.max(1, r.absensi.reduce((t, a) => t + a.total, 0)) * 100) + '%' : '–')}</div><div class="k-s">${hr ? `${hr.total} hari · H ${hr.H} · S ${hr.S} · I ${hr.I}` : `${r.absensi.length} mapel tercatat`}</div></div>
      <div class="doc-kpi ${totalAlpa === 0 ? 'ok' : totalAlpa >= 2 ? 'bad' : 'warn'}"><div class="k-l">Total alpa</div><div class="k-n">${totalAlpa}</div><div class="k-s">${hr ? 'Absensi harian kelas' : 'Gabungan mapel'}</div></div>
      <div class="doc-kpi ${!hr || !suratTot ? '' : hr.suratBelum ? 'bad' : 'ok'}"><div class="k-l">Surat sakit</div><div class="k-n">${hr && suratTot ? `${hr.suratAda}/${suratTot}` : '–'}</div><div class="k-s">${hr ? (suratTot ? (hr.suratBelum ? hr.suratBelum + ' belum masuk' : 'Semua surat lengkap') : 'Tidak ada sakit wajib surat') : 'Modul kelas nonaktif'}</div></div>
      <div class="doc-kpi ${rataSemua == null ? '' : rataSemua >= kkmRata ? 'ok' : 'warn'}"><div class="k-l">Rata-rata nilai</div><div class="k-n">${rataSemua ?? '–'}</div><div class="k-s">Dari ${r.mapel.length} mata pelajaran</div></div>
    </div>`;

    const flagBox = flags.length
      ? `<div class="doc-alert"><strong>Hal perlu perhatian:</strong><ul>${flags.map(f => `<li>${esc(f)}</li>`).join('')}</ul></div>`
      : '<div class="doc-okbox">Tidak ada catatan pelanggaran atau tunggakan yang menonjol.</div>';

    const STN_L = { S: 'Sakit', I: 'Izin', A: 'Alpa' };
    let noSec = 1;
    const secHarian = hr ? `<section class="doc-sec"><div class="doc-sec-h"><h3>${noSec++}. Kehadiran Harian Sekolah &amp; Bukti Surat</h3></div>
      <p class="doc-note">Tercatat <strong>${hr.total} hari</strong>: Hadir <strong>${hr.H}</strong>, Sakit <strong>${hr.S}</strong>, Izin <strong>${hr.I}</strong>, Alpa <strong>${hr.A}</strong> (${hr.persen == null ? 'belum ada data' : hr.persen + '% hadir'}).</p>
      ${hr.tidakHadir.length ? `<div class="doc-twrap"><table class="doc-tbl">
        <thead><tr><th class="ctr" style="width:32px">No</th><th style="width:120px">Tanggal</th><th class="ctr" style="width:80px">Status</th><th>Bukti Surat</th></tr></thead>
        <tbody>${hr.tidakHadir.map((x, i) => {
          const stCls = x.status === 'A' ? 'bad' : x.status === 'S' ? 'warn' : 'mut';
          const sb = x.surat ? '<span class="doc-b ok">✓ Surat ada</span>' : x.wajib ? '<span class="doc-b bad">✗ Belum ada surat</span>' : '<span class="doc-b mut">Opsional</span>';
          const lihat = x.surat ? `<button class="doc-linkbtn noprint" type="button" data-pfsurat="${esc(x.id)}">Lihat</button>` : '';
          return `<tr><td class="ctr">${i + 1}</td><td>${esc(tglIndo(x.tanggal))}</td><td class="ctr"><span class="doc-b ${stCls}">${esc(STN_L[x.status] || x.status)}</span></td><td>${sb}${lihat}</td></tr>`;
        }).join('')}</tbody>
      </table></div>` : '<div class="doc-okbox">Selalu hadir — tidak ada catatan sakit, izin, maupun alpa.</div>'}
    </section>` : '';

    const stT = t => t.bentuk === 'nilai' ? 'Dinilai langsung' : !t.kumpul ? (t.lewat ? 'Belum kumpul (lewat)' : 'Belum kumpul') : (t.revisi && !t.revisi.dikirim) ? 'Perlu revisi' : t.terlambat ? 'Terlambat' : 'Tepat waktu';
    const valN = v => v === null || v === undefined ? '–' : esc(v);
    const secMapel = `<section class="doc-sec"><div class="doc-sec-h"><h3>${noSec++}. Rekap Nilai &amp; Kehadiran per Mata Pelajaran</h3></div>
      ${r.mapel.length ? `<div class="doc-twrap"><table class="doc-tbl">
        <thead><tr><th>Mata Pelajaran</th><th class="ctr">Tugas</th><th class="ctr">Sumatif</th><th class="ctr">STS</th><th class="ctr">SAS</th><th class="ctr">Akhir</th><th class="ctr">Kumpul</th><th class="ctr">Hadir Mapel</th></tr></thead>
        <tbody>${r.mapel.map(m => {
          const a = ab(m.mapel), pct = a && a.total ? Math.round(a.H / a.total * 100) + '%' : '–', k = m.komp || {};
          return `<tr><td><strong>${esc(m.mapel)}</strong></td><td class="ctr">${valN(k.tugas)}</td><td class="ctr">${valN(k.sumatif)}</td><td class="ctr">${valN(k.sts)}</td><td class="ctr">${valN(k.sas)}</td><td class="ctr"><strong>${valN(m.rata)}</strong></td><td class="ctr">${m.dikumpulkan}/${m.total}</td><td class="ctr">${pct}${a && a.A ? ` <span class="doc-b bad">A:${a.A}</span>` : ''}</td></tr>`;
        }).join('')}</tbody>
      </table></div>
      <div class="pf-det">${r.mapel.map(m => `<details style="margin:6px 0"><summary style="color:var(--doc-ink);font-size:12px">Rincian tugas ${esc(m.mapel)} (${m.tugas.length})</summary><div class="doc-twrap"><table class="doc-tbl">
        <thead><tr><th>Judul</th><th style="width:120px">Deadline</th><th style="width:130px">Status</th><th class="ctr" style="width:58px">Nilai</th></tr></thead>
        <tbody>${m.tugas.map(t => `<tr><td>${esc(t.judul)}</td><td>${esc(fmtTgl(t.deadline))}</td><td>${esc(stT(t))}</td><td class="ctr"><strong>${t.nilai == null ? '–' : esc(t.nilai)}</strong></td></tr>`).join('')}</tbody>
      </table></div></details>`).join('')}</div>`
      : '<p class="doc-note">Belum ada tugas atau nilai tercatat untuk kelas ini.</p>'}
    </section>`;

    const secKelas = (pk || ks) ? `<section class="doc-sec"><div class="doc-sec-h"><h3>${noSec++}. Piket &amp; Status Iuran Kas Kelas</h3></div>
      ${pk ? `<p class="doc-note"><strong>Piket kebersihan:</strong> ${pk.namaHari ? 'Jadwal hari ' + esc(pk.namaHari) : 'Belum terjadwal'}${pk.total ? ` · Terlaksana <strong>${pk.ya} dari ${pk.total} kali (${pk.persen}%)</strong>${pk.tidak ? `, tidak piket ${pk.tidak} kali` : ''}` : ' · Belum ada catatan piket'}.</p>` : ''}
      ${ks && ks.iuran && ks.iuran.length ? `<div class="doc-twrap"><table class="doc-tbl">
        <thead><tr><th class="ctr" style="width:32px">No</th><th>Nama Iuran Kas</th><th class="num" style="width:96px">Nominal</th><th class="num" style="width:96px">Dibayar</th><th style="width:130px">Status</th></tr></thead>
        <tbody>${ks.iuran.map((i, idx) => {
          const st = i.status === 'lunas' ? '<span class="doc-b ok">✓ Lunas</span>' : i.status === 'kurang' ? `<span class="doc-b warn">Kurang ${rp(i.nominal - i.dibayar)}</span>` : '<span class="doc-b bad">Belum bayar</span>';
          return `<tr><td class="ctr">${idx + 1}</td><td>${esc(i.judul)}</td><td class="num">${rp(i.nominal)}</td><td class="num">${rp(i.dibayar)}</td><td>${st}</td></tr>`;
        }).join('')}</tbody>
      </table></div>` : '<p class="doc-note">Belum ada iuran kas tercatat.</p>'}
    </section>` : '';

    $('pfBody').innerHTML = `<article class="doc-paper">
      <div class="doc-head">
        <div>
          <h2>Profil Perkembangan Siswa</h2>
          <div class="doc-meta">
            <span><strong>Nama:</strong> ${esc(s.nama)}</span>
            <span><strong>NIS:</strong> ${esc(s.nis)}</span>
            <span><strong>Kelas:</strong> ${esc(s.kelas)}</span>
            ${r.semester ? `<span><strong>Semester:</strong> ${esc(r.semester === 'semua' ? 'Semua semester' : r.semester)}</span>` : ''}
            ${s.role === 'ketua' ? '<span><strong>Peran:</strong> Ketua kelas</span>' : ''}
            ${r.wali ? `<span><strong>Wali kelas:</strong> ${esc(r.wali)}</span>` : ''}
          </div>
        </div>
        <div class="doc-date">Dicetak ${esc(cetakTgl)}</div>
      </div>
      ${kpiHtml}
      ${flagBox}
      ${secHarian}
      ${secMapel}
      ${secKelas}
      <div class="doc-ttd">
        <div><div>Mengetahui,</div><div>Orang Tua / Wali Siswa</div><div class="sp"></div><div class="nm">&nbsp;</div></div>
        <div><div>${esc(cetakTgl)}</div><div>Wali Kelas ${esc(s.kelas)}</div><div class="sp"></div><div class="nm">${r.wali ? esc(r.wali) : '&nbsp;'}</div></div>
      </div>
    </article>`;
  }

