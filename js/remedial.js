  /* ---------------- Remedial / Perbaikan Nilai (Siswa & Guru) + Pintasan Kak Zidan AI ---------------- */
  let rmAdminData = null, rmTabAktif = 'antre', rmStatusFil = 'menunggu', rmInstrTugasId = null;
  let rmSiswaTugasId = null, rmBuktiCtx = null, rmTolakId = null;

  function tanyaAiUntukTugas(tugasId) {
    if ($('dlgRemedialSiswa') && $('dlgRemedialSiswa').open) $('dlgRemedialSiswa').close();
    if (typeof aiChatBuka === 'function') {
      aiChatBuka(true);
      if (tugasId && $('aiTugasSel')) {
        aiChatSyncTugas();
        if ([...$('aiTugasSel').options].some(o => o.value === tugasId)) $('aiTugasSel').value = tugasId;
      }
      const inp = $('aiInput');
      if (inp) inp.focus();
    }
  }

  document.addEventListener('click', e => {
    const tBtn = e.target.closest('[data-tour-menu]');
    if (tBtn) { tourMulaiMenu(tBtn.dataset.tourMenu); return; }
    const aiBtn = e.target.closest('[data-ask-ai]');
    if (aiBtn) { tanyaAiUntukTugas(aiBtn.dataset.askAi); return; }
    const remBtn = e.target.closest('[data-rem-open]');
    if (remBtn) { bukaRemedialSiswa(remBtn.dataset.remOpen); return; }
    const bkBtn = e.target.closest('[data-rem-bukti]');
    if (bkBtn) { bukaBuktiRemedial({ id: bkBtn.dataset.remBukti, admin: false }); return; }
  });

  // ---- Sisi Siswa: Form Perbaikan Nilai ----
  function bukaRemedialSiswa(idTugas) {
    const t = tugasSiswa.find(x => x.id === idTugas);
    if (!t || !t.remedial || !t.remedial.instruksi || !t.remedial.instruksi.aktif) {
      toast('Instruksi perbaikan nilai belum tersedia.', true);
      return;
    }
    rmSiswaTugasId = t.id;
    const ins = t.remedial.instruksi, kir = t.remedial.kiriman;
    const kkm = aturanMapel(t.mapel).kkm, targetN = ins.targetNilai || kkm;
    const nilaiSk = t.kumpul ? t.kumpul.nilai : '-';
    $('rmsHead').textContent = 'Perbaikan Nilai: ' + t.judul;
    $('rmsMeta').innerHTML = `${esc(t.mapel)}${jenisTag(t.jenis)} · Nilai sekarang: <strong class="due-soon">${esc(nilaiSk)}</strong> → Target KKM: <strong>${esc(targetN)}</strong>`
      + (ins.deadline ? ` · Batas: <strong>${fmt(ins.deadline)}</strong>` : '');
    $('rmsInstr').textContent = ins.teks || 'Ikuti instruksi perbaikan dari guru.';

    const lampWrap = $('rmsLampiran');
    const lampParts = [];
    if (ins.adaLampiran) lampParts.push(`<button class="ghost small" type="button" id="rmsLampFileBtn">Lihat lampiran soal (${esc(ins.lampiranNama || 'soal')})</button>`);
    const uLamp = safeUrl(ins.lampiranLink);
    if (uLamp) lampParts.push(`<a class="tombol ghost small" href="${esc(uLamp)}" target="_blank" rel="noopener noreferrer" style="text-decoration:none">Buka link soal</a>`);
    lampWrap.innerHTML = lampParts.join('');
    lampWrap.hidden = !lampParts.length;
    if ($('rmsLampFileBtn')) $('rmsLampFileBtn').onclick = () => lihatLampiranRemedial(t.id, $('rmsLampFileBtn'));

    const sb = $('rmsStatusBox');
    if (kir && kir.status === 'ditolak') {
      sb.hidden = false;
      sb.innerHTML = `<div class="banner warn" style="margin:8px 0"><strong class="due-soon">Kiriman sebelumnya perlu diperbaiki</strong><div>${esc(kir.alasanTolak || kir.catatanAi || '')}</div></div>`;
    } else if (kir && kir.status === 'menunggu') {
      sb.hidden = false;
      sb.innerHTML = `<div class="banner" style="margin:8px 0"><strong>Kiriman sedang menunggu verifikasi guru</strong><div>${esc(kir.catatanAi || 'Kamu bisa mengganti bukti kiriman jika perlu.')}</div></div>`;
    } else {
      sb.hidden = true; sb.innerHTML = '';
    }

    $('rmsFiles').value = '';
    $('rmsThumbs').innerHTML = '';
    $('rmsLink').value = kir && kir.link ? kir.link : '';
    $('rmsLinkWrap').hidden = ins.bentuk === 'file';
    $('rmsCatatan').value = kir && kir.catatan ? kir.catatan : '';
    $('rmsErr').textContent = '';
    $('rmsKirim').disabled = false;
    $('rmsKirim').textContent = 'Kirim perbaikan nilai';
    $('dlgRemedialSiswa').showModal();
  }

  async function lihatLampiranRemedial(idTugas, btn) {
    const lb = btn ? btn.textContent : '';
    if (btn) { btn.disabled = true; btn.textContent = 'Memuat…'; }
    try {
      const r = await api('remedialLampiran', { idTugas });
      $('fsHead').textContent = r.nama || 'Lampiran soal';
      $('fsUnduh').href = r.dataUrl; $('fsUnduh').download = r.nama || 'soal';
      if (/^image\//i.test(r.mime)) $('fsBody').innerHTML = `<img src="${r.dataUrl}" alt="${esc(r.nama)}" style="max-width:100%;max-height:70vh;border-radius:8px;display:block;margin:0 auto">`;
      else if (r.mime === 'application/pdf') $('fsBody').innerHTML = `<iframe src="${r.dataUrl}" title="${esc(r.nama)}" style="width:100%;height:70vh;border:1px solid var(--line);border-radius:8px"></iframe>`;
      else $('fsBody').innerHTML = `<p class="muted">Klik <strong>Unduh file</strong> di bawah untuk membuka lampiran.</p>`;
      $('dlgFileSaya').showModal();
    } catch (e) { toast(e.message || 'Gagal membuka lampiran.', true); }
    if (btn) { btn.disabled = false; btn.textContent = lb; }
  }

  $('rmsFiles').onchange = () => {
    $('rmsErr').textContent = '';
    const files = [...($('rmsFiles').files || [])];
    if (files.length > 4) { $('rmsErr').textContent = ERR.remedial_terlalu_banyak_file; $('rmsFiles').value = ''; $('rmsThumbs').innerHTML = ''; return; }
    const extOk = /\.(jpe?g|png|webp|pdf|zip|html?)$/i;
    for (const f of files) {
      if (!extOk.test(f.name)) { $('rmsErr').textContent = ERR.tipe_file_tidak_didukung; $('rmsFiles').value = ''; $('rmsThumbs').innerHTML = ''; return; }
      if (files.length > 1 && !/\.(jpe?g|png|webp)$/i.test(f.name)) { $('rmsErr').textContent = ERR.remedial_multi_khusus_foto; $('rmsFiles').value = ''; $('rmsThumbs').innerHTML = ''; return; }
      if (f.size > 5 * 1024 * 1024 && !/\.(jpe?g|png|webp)$/i.test(f.name)) { $('rmsErr').textContent = ERR.file_terlalu_besar; $('rmsFiles').value = ''; $('rmsThumbs').innerHTML = ''; return; }
    }
    $('rmsThumbs').innerHTML = files.map((f, i) => {
      if (/\.(jpe?g|png|webp)$/i.test(f.name)) {
        const u = URL.createObjectURL(f);
        return `<div class="rem-thumb"><img src="${u}" alt="Foto ${i + 1}"></div>`;
      }
      return `<div class="rem-thumb"><span>${esc(f.name.slice(0, 22))}</span></div>`;
    }).join('');
  };

  $('rmsAskAi').onclick = () => tanyaAiUntukTugas(rmSiswaTugasId);
  $('rmsX').onclick = $('rmsBatal').onclick = () => $('dlgRemedialSiswa').close();

  $('rmsKirim').onclick = async () => {
    const t = tugasSiswa.find(x => x.id === rmSiswaTugasId);
    if (!t) return;
    const ins = t.remedial && t.remedial.instruksi;
    $('rmsErr').textContent = '';
    const rawFiles = [...($('rmsFiles').files || [])];
    let link = $('rmsLinkWrap').hidden ? '' : $('rmsLink').value.trim();
    if (link && !/^https?:\/\//i.test(link)) link = 'https://' + link;
    if (link && !/^https?:\/\/\S+$/i.test(link)) { $('rmsErr').textContent = ERR.link_tidak_valid; return; }
    if (ins && ins.bentuk === 'file' && !rawFiles.length) { $('rmsErr').textContent = ERR.remedial_butuh_file; return; }
    if (!rawFiles.length && !link) { $('rmsErr').textContent = 'Pilih foto/file bukti atau isi link dulu.'; return; }

    const btn = $('rmsKirim');
    btn.disabled = true; btn.textContent = 'Memeriksa bukti… jangan tutup halaman';
    try {
      const files = [];
      for (const f of rawFiles) {
        if (/\.(jpe?g|png|webp)$/i.test(f.name)) {
          const dataUrl = await kecilkan(f, 1280, 1600, 900000);
          files.push({ name: f.name.replace(/\.[^.]+$/, '') + '.jpg', data: String(dataUrl).split(',')[1] });
        } else {
          files.push({ name: f.name, data: await toB64(f) });
        }
      }
      const res = await api('kumpulRemedial', {
        idTugas: t.id, files, link, catatan: $('rmsCatatan').value.trim(), rid: newRid()
      }, { onRetry: (n, m) => { btn.textContent = `Server ramai, mencoba lagi (${n}/${m})…`; } });

      await loadTugasSiswa();
      if (res.status === 'lolos_ai') {
        rayakan(btn);
        $('dlgRemedialSiswa').close();
        toast(`Perbaikan nilai lolos! Nilaimu naik jadi ${res.nilaiBaru}.`);
      } else if (res.status === 'ditolak') {
        $('rmsStatusBox').hidden = false;
        $('rmsStatusBox').innerHTML = `<div class="banner warn" style="margin:8px 0"><strong class="due-soon">Belum lolos pemeriksaan otomatis</strong><div>${esc(res.catatanAi || 'Perbaiki foto/file lalu kirim ulang.')}</div></div>`;
        toast('Belum lolos pemeriksaan. Cek catatan lalu kirim ulang ya.', true);
      } else {
        $('dlgRemedialSiswa').close();
        toast(res.catatanAi || 'Remedial terkirim, menunggu verifikasi guru.');
      }
    } catch (e) {
      $('rmsErr').textContent = e.message || 'Gagal mengirim perbaikan nilai.';
    } finally {
      btn.disabled = false; btn.textContent = 'Kirim perbaikan nilai';
    }
  };

  // ---- Sisi Guru: Panel Remedial, Instruksi, & Verifikasi ----
  const RM_TPL = {
    kertas: 'Kerjakan soal perbaikan nilai di kertas folio/bergaris dengan tulisan rapi.\nWajib tulis Nama Lengkap & Kelas dengan pulpen di pojok kanan atas setiap halaman.\nFoto hasil pekerjaan dengan jelas dan terang (boleh upload sampai 4 foto sekaligus).',
    html: 'Buat struktur dasar HTML sederhana (<!DOCTYPE html>, html, head, title, body, heading, paragraf, dan minimal 1 daftar/gambar) di laptop/komputer lalu upload file .html langsung ke sini.\nJika tidak memiliki komputer/laptop, tulis kode HTML dengan rapi di kertas bergaris, tulis Nama Lengkap & Kelas di pojok kanan atas kertas, lalu foto dengan jelas dan upload.',
    poster: 'Buat poster bebas sesuai materi di Canva/Figma/Corel/aplikasi desain lalu export sebagai JPG/PNG/PDF dan upload ke sini (atau tempel link jika tidak bisa export).\nJika tidak memiliki laptop/aplikasi desain, gambar poster secara manual di kertas gambar/HVS, tulis Nama Lengkap & Kelas di pojok kanan atas, lalu foto dengan jelas dan upload.'
  };

  async function loadRemedialAdmin() {
    if (!$('rmAntreList').innerHTML && !$('rmInstrList').innerHTML) $('rmAntreList').innerHTML = skBerisi(skKartu(3));
    const semReq = !$('rmSem').hidden && $('rmSem').value ? $('rmSem').value : undefined;
    try {
      const r = await api('remedialDaftarAdmin', semReq ? { semester: semReq } : {});
      rmAdminData = r;
      if (r.semesterDaftar) semDaftar = r.semesterDaftar;
      isiSemSelect($('rmSem'), r.semester || semReq);
      const mapels = [...new Set((r.tugas || []).map(t => t.mapel))].sort();
      const kelass = [...new Set((r.tugas || []).flatMap(t => t.kelas || []))].sort();
      const curM = $('rmFilMapel').value, curK = $('rmFilKelas').value;
      $('rmFilMapel').innerHTML = '<option value="">Semua mapel</option>' + mapels.map(m => `<option>${esc(m)}</option>`).join('');
      $('rmFilKelas').innerHTML = '<option value="">Semua kelas</option>' + kelass.map(k => `<option>${esc(k)}</option>`).join('');
      if (mapels.includes(curM)) $('rmFilMapel').value = curM;
      if (kelass.includes(curK)) $('rmFilKelas').value = curK;
      drawRemedialAdmin();
    } catch (e) { msg('adminMsg', e.message); }
  }

  function drawRemedialAdmin() {
    if (!rmAdminData) return;
    const fm = $('rmFilMapel').value, fk = $('rmFilKelas').value, fq = $('rmFilCari').value.trim().toLowerCase();
    const allKir = (rmAdminData.kiriman || []).filter(x =>
      (!fm || x.mapel === fm) && (!fk || x.kelas === fk)
      && (!fq || (x.nama + ' ' + x.judulTugas + ' ' + x.mapel + ' ' + x.kelas).toLowerCase().includes(fq))
    );
    const cnt = { menunggu: 0, lolos_ai: 0, sah: 0, ditolak: 0, semua: allKir.length };
    allKir.forEach(x => { if (cnt[x.status] !== undefined) cnt[x.status]++; });

    const belumSinkron = (rmAdminData.kiriman || []).filter(x =>
      (x.status === 'sah' || x.status === 'lolos_ai') && (x.nilaiSekarang == null || Number(x.nilaiSekarang) < Number(x.nilaiTarget))
    );
    $('rmStats').innerHTML = `<div class="sum" style="margin:8px 0">`
      + `<span class="chip"><b>${cnt.menunggu}</b> perlu dicek guru</span>`
      + `<span class="chip"><b>${cnt.lolos_ai}</b> lolos AI (auto 75)</span>`
      + `<span class="chip"><b>${cnt.sah}</b> sah</span>`
      + `<span class="chip"><b>${cnt.ditolak}</b> ditolak</span>`
      + `</div>`
      + (belumSinkron.length
        ? `<div class="banner warn" style="margin:8px 0;display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap">`
          + `<div><strong>${belumSinkron.length} remedial sudah tuntas tapi nilainya belum naik ke target.</strong><div class="muted" style="font-size:.86rem">Klik sinkronkan untuk langsung memperbarui nilai di daftar tugas & rekap nilai.</div></div>`
          + `<button class="small" type="button" id="btnRmSinkron">Sinkronkan nilai (${belumSinkron.length})</button></div>`
        : '');

    document.querySelectorAll('[data-rmtab]').forEach(b => b.classList.toggle('on', b.dataset.rmtab === rmTabAktif));
    $('rmAntreWrap').hidden = rmTabAktif !== 'antre';
    $('rmInstrWrap').hidden = rmTabAktif !== 'instr';

    if (rmTabAktif === 'antre') {
      const labs = [['menunggu', 'Perlu dicek guru'], ['lolos_ai', 'Lolos AI (Auto 75)'], ['sah', 'Sah'], ['ditolak', 'Ditolak'], ['semua', 'Semua']];
      const sibukList = allKir.filter(x => x.status === 'menunggu' && x.jumlahFile > 0 && /sedang sibuk/i.test(x.catatanAi || ''));
      $('rmStatusBar').innerHTML = labs.map(([k, l]) => `<button class="ghost small${rmStatusFil === k ? ' on' : ''}" type="button" data-rmst="${k}">${l} (${cnt[k]})</button>`).join('')
        + (sibukList.length ? `<button class="small" type="button" id="btnRmCekAiSibuk" style="margin-left:auto">Cek ulang AI (${sibukList.length} sempat sibuk)</button>` : '');
      const list = rmStatusFil === 'semua' ? allKir : allKir.filter(x => x.status === rmStatusFil);
      const stBadge = s => ({ menunggu: '<span class="tag warn">Perlu dicek</span>', lolos_ai: '<span class="tag ok">Lolos AI · Auto 75</span>', sah: '<span class="tag ok">Sah</span>', ditolak: '<span class="tag bad">Ditolak</span>' }[s] || esc(s));
      $('rmAntreList').innerHTML = list.length ? '<div class="cards-grid">' + list.map(x => {
        const uLink = safeUrl(x.link);
        const tidakSinkron = (x.status === 'sah' || x.status === 'lolos_ai') && (x.nilaiSekarang == null || Number(x.nilaiSekarang) < Number(x.nilaiTarget));
        return `<div class="panel card"><div class="row"><span class="muted">${esc(x.kelas)} · ${esc(x.mapel)}${jenisTag(x.jenis)}</span>${stBadge(x.status)}</div>`
          + `<h3 style="margin:6px 0 2px">${esc(x.nama)}</h3>`
          + `<div class="muted">${esc(x.judulTugas)} · Nilai awal <strong>${esc(x.nilaiAwal ?? '–')}</strong> → Sekarang <strong${tidakSinkron ? ' class="late"' : ''}>${esc(x.nilaiSekarang ?? '–')}</strong> (target ${esc(x.nilaiTarget)})${tidakSinkron ? ' · <span class="late">belum sinkron</span>' : ''}</div>`
          + `<div class="muted" style="font-size:.82rem;margin-top:2px">Dikirim ${fmt(x.waktu)}${x.fileNama ? ' · ' + esc(x.fileNama) : ''}</div>`
          + (x.catatan ? `<div style="margin-top:6px;font-size:.88rem"><strong>Catatan siswa:</strong> ${esc(x.catatan)}</div>` : '')
          + (x.catatanAi ? `<div class="muted" style="margin-top:4px;font-size:.85rem"><strong>Catatan AI:</strong> ${esc(x.catatanAi)}</div>` : '')
          + (x.alasanTolak && x.status === 'ditolak' ? `<div class="due-soon" style="margin-top:4px;font-size:.85rem"><strong>Alasan tolak:</strong> ${esc(x.alasanTolak)}</div>` : '')
          + `<div style="margin-top:10px;display:flex;gap:6px;flex-wrap:wrap">`
          + (x.jumlahFile > 0 ? `<button class="ghost small" type="button" data-rma-bukti="${esc(x.id)}">Lihat bukti (${x.jumlahFile})</button>` : '')
          + (uLink ? `<a class="tombol ghost small" href="${esc(uLink)}" target="_blank" rel="noopener noreferrer" style="text-decoration:none">Buka link</a>` : '')
          + (x.status === 'menunggu' && x.jumlahFile > 0 ? `<button class="ghost small" type="button" data-rma-cekai="${esc(x.id)}">Cek ulang AI</button>` : '')
          + (x.status === 'menunggu' || x.status === 'ditolak' ? `<button class="small" type="button" data-rma-acc="${esc(x.id)}">ACC → ${esc(x.nilaiTarget)}</button>` : '')
          + (x.status === 'lolos_ai' ? `<button class="ghost small" type="button" data-rma-sah="${esc(x.id)}">Tandai Sah</button>` : '')
          + (x.status !== 'ditolak' ? `<button class="ghost small" type="button" data-rma-tolak="${esc(x.id)}">Batalkan / Tolak</button>` : '')
          + `</div></div>`;
      }).join('') + '</div>'
        : '<div class="panel"><p class="muted" style="margin:0">Tidak ada kiriman remedial pada filter ini.</p></div>';
    } else {
      const tList = (rmAdminData.tugas || []).filter(t =>
        (!fm || t.mapel === fm) && (!fk || (t.kelas || []).includes(fk))
        && (!fq || (t.judul + ' ' + t.mapel + ' ' + (t.kelas || []).join(' ')).toLowerCase().includes(fq))
      );
      $('rmInstrList').innerHTML = tList.length ? '<div class="cards-grid">' + tList.map(t => {
        const ins = t.instruksi, aktif = !!(ins && ins.aktif);
        return `<div class="panel card"><div class="row"><span class="muted">${esc(t.mapel)} · ${esc((t.kelas || []).join(', '))}${jenisTag(t.jenis)}</span><span class="tag${aktif ? ' ok' : ''}">${aktif ? 'Remedial Aktif' : 'Belum dibuka'}</span></div>`
          + `<h3 style="margin:6px 0 4px">${esc(t.judul)}</h3>`
          + `<div class="muted">${t.kurangCount} siswa nilai &lt; KKM (${t.kkm}) · ${t.stat.menunggu} menunggu cek · ${t.stat.lolos_ai + t.stat.sah} tuntas remedial</div>`
          + (ins && ins.teks ? `<p class="muted" style="margin:6px 0 0;font-size:.86rem">${esc(ins.teks.slice(0, 140))}${ins.teks.length > 140 ? '…' : ''}</p>` : '')
          + `<div style="margin-top:10px"><button class="${aktif ? 'ghost small' : 'small'}" type="button" data-rma-instr="${esc(t.id)}">${aktif ? 'Edit instruksi' : 'Buka & atur instruksi'}</button></div></div>`;
      }).join('') + '</div>'
        : '<div class="panel"><p class="muted" style="margin:0">Tidak ada tugas pada filter ini.</p></div>';
    }
    M.content(rmTabAktif === 'antre' ? $('rmAntreList') : $('rmInstrList'));
  }

  document.querySelectorAll('[data-rmtab]').forEach(b => b.onclick = () => { rmTabAktif = b.dataset.rmtab; drawRemedialAdmin(); });
  $('rmStats').onclick = async e => {
    const b = e.target.closest('#btnRmSinkron');
    if (!b) return;
    const lb = b.textContent;
    b.disabled = true; b.textContent = 'Menyinkronkan…';
    try {
      const r = await api('remedialSinkron', {});
      toast(r.diperbaiki ? `${r.diperbaiki} nilai remedial berhasil disinkronkan.` : 'Semua nilai remedial sudah sinkron.');
      await loadRemedialAdmin();
    } catch (err) { toast(err.message || 'Gagal menyinkronkan nilai remedial.', true); }
    if (b.isConnected) { b.disabled = false; b.textContent = lb; }
  };
  $('rmSem').onchange = () => { $('rmAntreList').innerHTML = skBerisi(skKartu(3)); loadRemedialAdmin(); };
  $('rmFilMapel').onchange = $('rmFilKelas').onchange = $('rmFilCari').oninput = drawRemedialAdmin;
  $('rmStatusBar').onclick = e => {
    const cb = e.target.closest('#btnRmCekAiSibuk');
    if (cb) return cekUlangAiBatch(cb);
    const b = e.target.closest('[data-rmst]');
    if (b) { rmStatusFil = b.dataset.rmst; drawRemedialAdmin(); }
  };

  $('rmAntreList').onclick = e => {
    const bk = e.target.closest('[data-rma-bukti]');
    if (bk) { const x = (rmAdminData.kiriman || []).find(k => k.id === bk.dataset.rmaBukti); if (x) bukaBuktiRemedial({ id: x.id, admin: true, rec: x }); return; }
    const cek = e.target.closest('[data-rma-cekai]');
    if (cek) return cekUlangAiRemedial(cek.dataset.rmaCekai, cek);
    const acc = e.target.closest('[data-rma-acc]');
    if (acc) return verifikasiRemedial(acc.dataset.rmaAcc, 'acc', '', acc);
    const sah = e.target.closest('[data-rma-sah]');
    if (sah) return verifikasiRemedial(sah.dataset.rmaSah, 'sah', '', sah);
    const tlk = e.target.closest('[data-rma-tolak]');
    if (tlk) return bukaTolakRemedial(tlk.dataset.rmaTolak);
  };
  $('rmInstrList').onclick = e => {
    const b = e.target.closest('[data-rma-instr]');
    if (b) bukaInstrRemedial(b.dataset.rmaInstr);
  };
  if ($('btnAturRemedial')) $('btnAturRemedial').onclick = async () => {
    if (!rekapId) return;
    if (!rmAdminData) {
      try { rmAdminData = await api('remedialDaftarAdmin'); } catch (e) { toast(e.message, true); return; }
    }
    bukaInstrRemedial(rekapId);
  };

  function bukaInstrRemedial(idTugas) {
    const daftar = (rmAdminData && rmAdminData.tugas) || [];
    const t = daftar.find(x => x.id === idTugas) || (curTugas && curTugas.id === idTugas ? { id: curTugas.id, judul: curTugas.judul, mapel: curTugas.mapel, kkm: aturanMapel(curTugas.mapel).kkm, instruksi: null } : null);
    if (!t) { toast('Tugas tidak ditemukan.', true); return; }
    rmInstrTugasId = t.id;
    const ins = t.instruksi || {};
    $('rmiHead').textContent = 'Instruksi Remedial: ' + t.judul;
    $('rmiSub').textContent = `${t.mapel} · KKM ${t.kkm || 75}`;
    $('rmiAktif').checked = ins.aktif !== undefined ? !!ins.aktif : true;
    $('rmiTeks').value = ins.teks || '';
    $('rmiBentuk').value = ins.bentuk === 'file' ? 'file' : 'link+file';
    $('rmiTarget').value = ins.targetNilai || t.kkm || 75;
    $('rmiDl').value = ins.deadline ? new Date(new Date(ins.deadline).getTime() + 7 * 36e5).toISOString().slice(0, 16) : '';
    $('rmiLampLink').value = ins.lampiranLink || '';
    $('rmiLampFile').value = '';
    $('rmiHapusLamp').checked = false;
    $('rmiLampAda').hidden = !ins.adaLampiran;
    $('rmiLampAda').textContent = ins.adaLampiran ? 'Lampiran saat ini: ' + (ins.lampiranNama || 'file soal') : '';
    $('rmiHapusLampWrap').hidden = !ins.adaLampiran;
    $('rmiErr').textContent = '';

    const sumberLain = daftar.filter(x => x.id !== t.id && x.instruksi && x.instruksi.teks);
    $('rmiCopyWrap').hidden = !sumberLain.length;
    if (sumberLain.length) {
      $('rmiCopySel').innerHTML = '<option value="">Pilih tugas lain untuk disalin…</option>'
        + sumberLain.map(x => `<option value="${esc(x.id)}">${esc(x.mapel + ' — ' + x.judul)}</option>`).join('');
    }
    $('dlgRemInstr').showModal();
  }

  document.querySelectorAll('[data-rmtpl]').forEach(b => b.onclick = () => {
    const t = RM_TPL[b.dataset.rmtpl];
    if (t) $('rmiTeks').value = t;
  });
  $('rmiCopyBtn').onclick = () => {
    const id = $('rmiCopySel').value;
    if (!id || !rmAdminData) return;
    const src = (rmAdminData.tugas || []).find(x => x.id === id);
    if (src && src.instruksi) {
      $('rmiTeks').value = src.instruksi.teks || '';
      $('rmiBentuk').value = src.instruksi.bentuk || 'link+file';
      $('rmiLampLink').value = src.instruksi.lampiranLink || '';
      toast('Instruksi disalin.');
    }
  };
  $('rmiX').onclick = $('rmiBatal').onclick = () => $('dlgRemInstr').close();
  $('rmiSimpan').onclick = async () => {
    $('rmiErr').textContent = '';
    const aktif = $('rmiAktif').checked, instruksi = $('rmiTeks').value.trim();
    if (aktif && instruksi.length < 5) { $('rmiErr').textContent = ERR.remedial_instruksi_kosong; return; }
    const fl = $('rmiLampFile').files[0];
    if (fl && !/\.(jpe?g|png|webp|pdf)$/i.test(fl.name)) { $('rmiErr').textContent = 'Lampiran soal harus JPG, PNG, WEBP, atau PDF.'; return; }
    if (fl && fl.size > 5 * 1024 * 1024) { $('rmiErr').textContent = ERR.file_terlalu_besar; return; }
    const btn = $('rmiSimpan'); btn.disabled = true; btn.textContent = 'Menyimpan…';
    try {
      const lampiranFile = fl ? { name: fl.name, data: await toB64(fl) } : null;
      await api('remedialSimpanInstruksi', {
        idTugas: rmInstrTugasId, aktif, instruksi, bentuk: $('rmiBentuk').value,
        targetNilai: $('rmiTarget').value, deadline: $('rmiDl').value,
        lampiranLink: $('rmiLampLink').value.trim(), lampiranFile, hapusLampiran: $('rmiHapusLamp').checked
      });
      $('dlgRemInstr').close();
      toast(aktif ? 'Instruksi remedial disimpan & dibuka untuk siswa.' : 'Pengaturan remedial disimpan.');
      if (!$('pRemedial').hidden) await loadRemedialAdmin();
      else rmAdminData = null;
    } catch (e) { $('rmiErr').textContent = e.message || 'Gagal menyimpan instruksi.'; }
    btn.disabled = false; btn.textContent = 'Simpan instruksi';
  };

  async function verifikasiRemedial(id, aksi, alasan, btn) {
    const lb = btn ? btn.textContent : '';
    if (btn) { btn.disabled = true; btn.textContent = 'Memproses…'; }
    try {
      await api('remedialVerifikasi', { id, aksi, alasan });
      toast(aksi === 'tolak' ? 'Remedial dibatalkan & nilai dikembalikan ke awal.' : aksi === 'sah' ? 'Ditandai sah.' : 'Remedial disetujui & nilai naik ke KKM.');
      if ($('dlgRemBukti').open) $('dlgRemBukti').close();
      await loadRemedialAdmin();
    } catch (e) { toast(e.message || 'Gagal memproses verifikasi.', true); }
    if (btn && btn.isConnected) { btn.disabled = false; btn.textContent = lb; }
  }

  let rmCekAiSibuk = false;
  async function cekUlangAiRemedial(id, btn) {
    if (rmCekAiSibuk) return;
    rmCekAiSibuk = true;
    const lb = btn ? btn.textContent : '';
    if (btn) { btn.disabled = true; btn.textContent = 'Mengecek AI…'; }
    try {
      const r = await api('remedialCekAi', { id });
      const pesan = r.status === 'lolos_ai'
        ? `Lolos cek AI! Nilai naik ke ${r.nilaiBaru}.`
        : r.status === 'ditolak'
          ? 'Ditolak oleh AI — siswa diminta mengirim ulang.'
          : (r.sibuk ? 'Server AI masih sibuk, coba lagi sebentar lagi.' : 'AI masih menyarankan pengecekan manual guru.');
      toast(pesan, !!r.sibuk);
      await loadRemedialAdmin();
    } catch (e) { toast(e.message || 'Gagal mengecek ulang dengan AI.', true); }
    finally {
      rmCekAiSibuk = false;
      if (btn && btn.isConnected) { btn.disabled = false; btn.textContent = lb; }
    }
  }

  async function cekUlangAiBatch(btn) {
    if (rmCekAiSibuk || !rmAdminData) return;
    const fm = $('rmFilMapel').value, fk = $('rmFilKelas').value, fq = $('rmFilCari').value.trim().toLowerCase();
    const target = (rmAdminData.kiriman || []).filter(x =>
      x.status === 'menunggu' && x.jumlahFile > 0 && /sedang sibuk/i.test(x.catatanAi || '')
      && (!fm || x.mapel === fm) && (!fk || x.kelas === fk)
      && (!fq || (x.nama + ' ' + x.judulTugas + ' ' + x.mapel + ' ' + x.kelas).toLowerCase().includes(fq))
    );
    if (!target.length) return;
    rmCekAiSibuk = true;
    const lb = btn ? btn.textContent : '';
    if (btn) btn.disabled = true;
    let lolos = 0, tolak = 0, tunggu = 0, gagal = 0;
    try {
      for (let i = 0; i < target.length; i++) {
        if (btn && btn.isConnected) btn.textContent = `Mengecek AI ${i + 1}/${target.length}…`;
        try {
          const r = await api('remedialCekAi', { id: target[i].id });
          if (r.status === 'lolos_ai') lolos++;
          else if (r.status === 'ditolak') tolak++;
          else tunggu++;
        } catch (e) { gagal++; }
      }
      const bagian = [];
      if (lolos) bagian.push(`${lolos} lolos AI`);
      if (tolak) bagian.push(`${tolak} ditolak`);
      if (tunggu) bagian.push(`${tunggu} masih menunggu`);
      if (gagal) bagian.push(`${gagal} gagal`);
      toast('Cek ulang AI selesai: ' + (bagian.join(', ') || 'tidak ada perubahan') + '.', gagal > 0);
      await loadRemedialAdmin();
    } finally {
      rmCekAiSibuk = false;
      if (btn && btn.isConnected) { btn.disabled = false; btn.textContent = lb; }
    }
  }

  function bukaTolakRemedial(id) {
    rmTolakId = id;
    const x = rmAdminData && (rmAdminData.kiriman || []).find(k => k.id === id);
    $('rmtSub').textContent = x
      ? `Nilai ${x.nama} pada "${x.judulTugas}" akan dikembalikan ke nilai awal (${x.nilaiAwal ?? '–'}) dan siswa diminta mengirim ulang.`
      : 'Nilai siswa akan dikembalikan ke nilai awal dan siswa diminta mengirim ulang.';
    $('rmtAlasan').value = '';
    $('rmtErr').textContent = '';
    $('dlgRemTolak').showModal();
  }
  $('rmtX').onclick = $('rmtBatal').onclick = () => $('dlgRemTolak').close();
  $('rmtKirim').onclick = async () => {
    const alasan = $('rmtAlasan').value.trim();
    if (alasan.length < 3) { $('rmtErr').textContent = ERR.alasan_kosong; return; }
    $('dlgRemTolak').close();
    await verifikasiRemedial(rmTolakId, 'tolak', alasan, null);
  };

  // ---- Modal Pratinjau Bukti Remedial (Multi-foto, PDF, & .html Aman) ----
  async function bukaBuktiRemedial(ctx) {
    rmBuktiCtx = Object.assign({ idx: 0, htmlMode: 'kode', lastData: null }, ctx);
    $('rmbHead').textContent = ctx.rec ? `Bukti: ${ctx.rec.nama}` : 'Bukti Perbaikan Nilai';
    $('rmbInfo').textContent = ctx.rec ? `${ctx.rec.kelas} · ${ctx.rec.judulTugas} (${ctx.rec.nilaiAwal ?? '–'} → ${ctx.rec.nilaiSekarang ?? '–'})` : '';
    $('rmbBody').innerHTML = '<p class="muted">Memuat bukti…</p>';
    $('rmbNav').hidden = true;
    $('rmbHtmlMode').hidden = true;
    $('rmbUnduh').hidden = true;
    $('rmbAcc').hidden = !(ctx.admin && ctx.rec && (ctx.rec.status === 'menunggu' || ctx.rec.status === 'ditolak'));
    if (ctx.rec) $('rmbAcc').textContent = `ACC → ${ctx.rec.nilaiTarget}`;
    $('rmbTolak').hidden = !(ctx.admin && ctx.rec && ctx.rec.status !== 'ditolak');
    $('dlgRemBukti').showModal();
    await muatFileBuktiRemedial(0);
  }

  function renderHtmlBukti() {
    const r = rmBuktiCtx && rmBuktiCtx.lastData;
    if (!r || r.mime !== 'text/html') return;
    document.querySelectorAll('[data-htmlmode]').forEach(b => b.classList.toggle('on', b.dataset.htmlmode === rmBuktiCtx.htmlMode));
    if (rmBuktiCtx.htmlMode === 'pratinjau') {
      // sandbox="" tanpa allow-scripts & tanpa allow-same-origin: 100% aman dari eksekusi JS / akses cookie
      $('rmbBody').innerHTML = `<iframe sandbox="" srcdoc="${esc(r.teks)}" title="Pratinjau aman HTML" style="width:100%;height:62vh;border:1.5px solid var(--line);border-radius:10px;background:#fff"></iframe>`;
    } else {
      $('rmbBody').innerHTML = `<pre class="code-prev">${esc(r.teks)}</pre>`;
    }
  }

  async function muatFileBuktiRemedial(idx) {
    if (!rmBuktiCtx) return;
    $('rmbBody').innerHTML = '<p class="muted">Memuat file…</p>';
    try {
      const r = await api('remedialFile', { id: rmBuktiCtx.id, idx });
      rmBuktiCtx.idx = r.idx;
      rmBuktiCtx.total = r.total;
      rmBuktiCtx.lastData = r;
      $('rmbNav').hidden = !(r.total > 1);
      if (r.total > 1) {
        $('rmbHal').textContent = `Foto ${r.idx + 1} dari ${r.total}`;
        $('rmbPrev').disabled = r.idx <= 0;
        $('rmbNext').disabled = r.idx >= r.total - 1;
      }
      if (r.mime === 'text/html' && typeof r.teks === 'string') {
        $('rmbHtmlMode').hidden = false;
        const blobUrl = URL.createObjectURL(new Blob([r.teks], { type: 'text/plain;charset=utf-8' }));
        $('rmbUnduh').href = blobUrl; $('rmbUnduh').download = r.nama || 'index.html'; $('rmbUnduh').hidden = false;
        renderHtmlBukti();
      } else {
        $('rmbHtmlMode').hidden = true;
        $('rmbUnduh').href = r.dataUrl; $('rmbUnduh').download = r.nama || 'bukti'; $('rmbUnduh').hidden = false;
        if (/^image\//i.test(r.mime)) $('rmbBody').innerHTML = `<img src="${r.dataUrl}" alt="${esc(r.nama)}" style="max-width:100%;max-height:66vh;border-radius:8px;display:block;margin:0 auto">`;
        else if (r.mime === 'application/pdf') $('rmbBody').innerHTML = `<iframe src="${r.dataUrl}" title="${esc(r.nama)}" style="width:100%;height:66vh;border:1px solid var(--line);border-radius:8px"></iframe>`;
        else $('rmbBody').innerHTML = `<p class="muted">Format berkas (${esc(r.mime || 'file')}) tidak mendukung pratinjau langsung. Klik <strong>Unduh file</strong> di bawah.</p>`;
      }
    } catch (e) {
      $('rmbBody').innerHTML = `<p class="due-soon">${esc(e.message || 'Gagal memuat file bukti.')}</p>`;
    }
  }
  $('rmbPrev').onclick = () => { if (rmBuktiCtx && rmBuktiCtx.idx > 0) muatFileBuktiRemedial(rmBuktiCtx.idx - 1); };
  $('rmbNext').onclick = () => { if (rmBuktiCtx && rmBuktiCtx.idx < rmBuktiCtx.total - 1) muatFileBuktiRemedial(rmBuktiCtx.idx + 1); };
  document.querySelectorAll('[data-htmlmode]').forEach(b => b.onclick = () => { if (rmBuktiCtx) { rmBuktiCtx.htmlMode = b.dataset.htmlmode; renderHtmlBukti(); } });
  $('rmbAcc').onclick = () => { if (rmBuktiCtx) verifikasiRemedial(rmBuktiCtx.id, 'acc', '', $('rmbAcc')); };
  $('rmbTolak').onclick = () => { if (rmBuktiCtx) { const id = rmBuktiCtx.id; $('dlgRemBukti').close(); bukaTolakRemedial(id); } };
  $('rmbX').onclick = $('rmbTutup').onclick = () => { $('rmbBody').innerHTML = ''; $('dlgRemBukti').close(); };

  let googleSiap = false, appMulai = false;
  const isInAppWebView = /WhatsApp|FBAN|FBAV|Instagram|Line\/|TikTok|;\s*wv\)/i.test(navigator.userAgent || '');

  function mulaiAplikasi() {
    if (appMulai) return;
    appMulai = true;
    const kosong = v => !v || v.indexOf('ISI_') === 0;
    if (kosong(CLIENT_ID) || kosong(API_URL)) { // config.js belum dibuat atau belum diisi
      show('vLogin'); msg('loginMsg', 'Aplikasi belum dikonfigurasi. Isi CLIENT_ID dan API_URL di file config.js (satu folder dengan index.html).'); return;
    }
    if (isInAppWebView) {
      if ($('loginWv')) $('loginWv').hidden = false;
      setLoginTab('user', false);
    }
    if (token && tokenBasi(token)) { token = null; hapusTok(); }
    if (!token) {
      $('who').hidden = true; $('btnBell').hidden = true; $('navbar').hidden = true;
      if ($('wsSide')) $('wsSide').hidden = true; if ($('wsHead')) $('wsHead').hidden = true;
      show('vLogin');
      setTimeout(() => {
        if (!googleSiap && $('vLogin') && !$('vLogin').hidden && $('gbtn') && !$('gbtn').childElementCount) {
          $('gbtn').innerHTML = '<p class="muted" style="margin:0;font-size:var(--text-sm)">Tombol Google sedang lambat atau terblokir jaringan. Kamu tetap bisa masuk lewat tab <strong>Username siswa</strong>.</p>';
        }
      }, 3500);
    } else {
      boot();
    }
  }

  function initGoogle() {
    if (googleSiap) return;
    const kosong = v => !v || v.indexOf('ISI_') === 0;
    if (kosong(CLIENT_ID) || kosong(API_URL)) return;
    if (!(window.google && google.accounts && google.accounts.id)) return;
    googleSiap = true;
    google.accounts.id.initialize({
      client_id: CLIENT_ID,
      auto_select: false,
      itp_support: true,
      use_fedcm_for_button: true,
      callback: r => {
        if (!r || !r.credential) {
          setLoginSibuk(false);
          msg('loginMsg', 'Login Google tidak mengembalikan token. Coba klik tombol masuk lagi.');
          return;
        }
        simpanTok(r.credential, false);
        if (sesiSelesai) { toast('Sesi diperbarui, melanjutkan…'); sesiSelesai(true); return; }
        msg('loginMsg');
        boot({ baruLogin: true });
      }
    });
    if ($('gbtn')) {
      $('gbtn').innerHTML = '';
      google.accounts.id.renderButton($('gbtn'), { theme: 'outline', size: 'large', text: 'signin_with', locale: 'id' });
    }
    if ($('dlgSesi') && $('dlgSesi').open && $('sesiGbtn') && !$('sesiGbtn').hidden) {
      $('sesiGbtn').innerHTML = '';
      try { google.accounts.id.renderButton($('sesiGbtn'), { theme: 'outline', size: 'large', text: 'signin_with', locale: 'id' }); } catch (e) {}
    }
    if (!token && !isInAppWebView && $('paneLoginGoogle') && !$('paneLoginGoogle').hidden) {
      try { google.accounts.id.prompt(); } catch (e) {}
    }
  }
  mulaiAplikasi();
  if (window.google && google.accounts && google.accounts.id) initGoogle();
