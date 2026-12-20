  /* ---------------- Kelasku: info kelas dan susunan pengurus ---------------- */
  const tglPanjang = iso => new Date(iso).toLocaleDateString('id-ID', { timeZone: 'Asia/Jakarta', day: 'numeric', month: 'long', year: 'numeric' });
  const STN = { S: 'Sakit', I: 'Izin', A: 'Alpa' }, STATUS_TH = ['S', 'I', 'A'];
  const tombolSurat = (id, ada) => `<div style="display:flex;gap:6px;flex-wrap:wrap;justify-content:flex-end;align-items:center">${ada ? `<span class="tag ok">Surat terkirim</span><button class="ghost small" type="button" data-lsurat="${esc(id)}">Lihat</button>` : ''}<button class="small${ada ? ' ghost' : ''}" type="button" data-usurat="${esc(id)}">${ada ? 'Ganti foto' : 'Upload surat'}</button></div>`;
  function sayaHtml(r) { // kehadiran harian milik siswa yang sedang login
    const s = r.saya; if (!s) return '';
    const kepala = s.total ? `<div class="muted">${Math.round(s.H / s.total * 100)}% hadir dari ${s.total} hari tercatat</div><div class="sum" style="margin-top:8px">${ST.map(k => `<span class="chip"><b>${s[k]}</b> ${NAMA_ST[k]}</span>`).join('')}</div>`
      : '<p class="muted">Belum ada absensi harian yang tercatat untukmu.</p>';
    const warn = s.suratBelum ? `<div class="late" style="margin-top:8px"><strong>${s.suratBelum} surat sakit belum diupload.</strong></div>` : '';
    const hari = s.hari.length ? '<h3 style="margin:14px 0 4px">Hari tidak hadir</h3>' + s.hari.map(x => item(esc(tglIndo(x.tanggal)), STN[x.status],
      x.status === 'S' && x.wajib !== false && !x.surat ? '<div class="late">Surat sakit wajib diupload</div>' : x.surat ? '' : '<div class="muted">Surat opsional</div>', tombolSurat(x.id, x.surat))).join('') : '';
    return `<div class="panel"><div class="row" style="margin-bottom:6px"><h2 style="margin:0">Kehadiran Harian Kelas</h2><button class="ghost small" type="button" data-gomapel="1">Lihat Absen Mapel →</button></div>${kepala}${warn}${hari}</div>`;
  }
  const rp = n => (Number(n) < 0 ? '-' : '') + 'Rp ' + Math.abs(Number(n) || 0).toLocaleString('id-ID');
  function kasKetBadge(raw) {
    const s = String(raw || '').trim(), m = /^\[([^\]]{1,30})\]\s*(.*)$/.exec(s);
    return m ? `<span class="kas-kat">${esc(m[1])}</span>${esc(m[2] || s)}` : esc(s);
  }
  function kasHtml(r) { // kas kelas: kartu KPI, tabel iuran, tabel pengeluaran, tabel pemasukan lain, & ringkasan bulanan
    const k = r.kas; if (!k) return '';
    const cekTeks = k.cek
      ? (k.cek.cocok ? '✓ Cocok' : (k.izin ? 'Selisih ' + rp(k.cek.selisih) : 'Diperiksa'))
      : 'Belum dicek';
    const cekSub = k.cek
      ? `${tglPendek(k.cek.tanggal)}${!k.cek.cocok && k.izin ? (k.cek.selisih < 0 ? ' · kurang' : ' · lebih') : ''}`
      : 'Cocokkan uang fisik';
    const kpis = `<div class="kas-kpis">
      <div class="kas-kpi utama"><div class="kl">Saldo saat ini</div><div class="kn">${rp(k.saldo)}</div><div class="ks">Total masuk ${rp(k.totalMasuk)}</div></div>
      <div class="kas-kpi"><div class="kl">Masuk bulan ini</div><div class="kn">${rp(k.masukBulan)}</div><div class="ks">${esc(laBlnNama(k.bulan))}</div></div>
      <div class="kas-kpi"><div class="kl">Keluar bulan ini</div><div class="kn">${rp(k.keluarBulan)}</div><div class="ks">Total keluar ${rp(k.totalKeluar)}</div></div>
      <div class="kas-kpi"><div class="kl">Cek uang fisik</div><div class="kn" style="font-size:1.05rem">${esc(cekTeks)}</div><div class="ks">${esc(cekSub)}</div></div>
    </div>`;

    const tombolList = [];
    if (k.izin) {
      tombolList.push('<button class="small" type="button" data-kcatat="1">+ Catat transaksi</button>');
      tombolList.push('<button class="ghost small" type="button" data-kiuran="1">Iuran siswa</button>');
      tombolList.push('<button class="ghost small" type="button" data-kriwayat="1">Riwayat &amp; cek saldo</button>');
    }
    if (me && (me.role === 'admin' || me.role === 'wali')) {
      tombolList.push('<button class="ghost small" type="button" data-lapkas="1">Laporan kas PDF</button>');
    }
    const tombol = tombolList.length ? `<div style="display:flex;gap:6px;flex-wrap:wrap;margin:6px 0 4px">${tombolList.join('')}</div>` : '';

    // Tabel 1 (Siswa): Iuranmu
    const saya = k.saya && k.saya.length
      ? `<div class="panel"><h3 style="margin:0 0 8px">Iuranmu</h3><div class="ktbl-wrap"><table class="ktbl">
          <thead><tr><th>Nama Iuran</th><th class="num">Nominal</th><th class="num">Sudah Dibayar</th><th class="ctr">Status</th></tr></thead>
          <tbody>${k.saya.map(i => `<tr><td><strong>${esc(i.judul)}</strong></td><td class="num">${rp(i.nominal)}</td><td class="num">${rp(i.dibayar)}</td><td class="ctr"><span class="tag ${i.status === 'lunas' ? 'ok' : i.status === 'kurang' ? 'warn' : 'bad'}">${i.status === 'lunas' ? 'Lunas' : i.status === 'kurang' ? 'Kurang ' + rp(i.nominal - i.dibayar) : 'Belum bayar'}</span></td></tr>`).join('')}</tbody>
        </table></div></div>` : '';

    // Tabel 2: Status Iuran Kelas (dengan 1-klik Catat ke iuran terkait!)
    const iuranList = k.iuran || [];
    const iuranPanel = `<div class="panel"><div class="row" style="margin-bottom:6px"><h3 style="margin:0">Status iuran kelas</h3>${k.izin ? '<button class="ghost small" type="button" data-kiuran="1">Kelola iuran</button>' : ''}</div>`
      + (iuranList.length
        ? `<div class="ktbl-wrap"><table class="ktbl">
            <thead><tr><th class="ctr" style="width:36px">No</th><th>Nama Iuran</th><th class="num">Nominal</th><th style="min-width:128px">Lunas</th><th class="num">Terkumpul</th>${k.izin ? '<th class="ctr" style="width:82px">Aksi</th>' : ''}</tr></thead>
            <tbody>${iuranList.map((i, idx) => {
              const pct = i.jumlahSiswa ? Math.round(i.lunas / i.jumlahSiswa * 100) : 0;
              const cls = pct === 100 ? 'ok' : pct >= 70 ? 'warn' : 'bad';
              return `<tr><td class="ctr muted">${idx + 1}</td><td><strong>${esc(i.judul)}</strong></td><td class="num">${rp(i.nominal)}</td><td><span class="tag ${cls}">${i.lunas}/${i.jumlahSiswa} (${pct}%)</span><div class="kas-prog"><span style="width:${pct}%"></span></div></td><td class="num"><strong>${rp(i.terkumpul)}</strong><div class="muted" style="font-size:.74rem">dari ${rp(i.target)}</div></td>${k.izin ? `<td class="ctr"><button class="ghost small" type="button" data-kiuranid="${esc(i.id)}">Catat</button></td>` : ''}</tr>`;
            }).join('')}</tbody>
          </table></div>`
        : '<p class="muted" style="margin:4px 0 0">Belum ada iuran kas di kelas ini.</p>') + '</div>';

    // Tabel 3: Pengeluaran Terakhir
    const totKel = k.pengeluaran.reduce((s, x) => s + Number(x.jumlah || 0), 0);
    const keluarPanel = `<div class="panel"><div class="row" style="margin-bottom:6px"><h3 style="margin:0">Pengeluaran terakhir</h3>${k.izin ? '<button class="ghost small" type="button" data-kcatat="1">+ Catat pengeluaran</button>' : ''}</div>`
      + (k.pengeluaran.length
        ? `<div class="ktbl-wrap"><table class="ktbl">
            <thead><tr><th style="width:118px">Tanggal</th><th>Kategori &amp; Keterangan</th><th class="num">Nominal</th><th>Validasi</th><th class="ctr" style="width:84px">Bukti</th></tr></thead>
            <tbody>${k.pengeluaran.map(x => `<tr><td style="white-space:nowrap">${esc(tglPendek(x.tanggal))}</td><td>${kasKetBadge(x.ket)}</td><td class="num"><strong>${rp(x.jumlah)}</strong></td><td>${vTag('kas', x.id) || '<span class="muted">–</span>'}${vAlasan('kas', x.id)}${vAksi('kas', x.id)}</td><td class="ctr">${x.adaNota ? `<button class="ghost small" type="button" data-knota="${esc(x.id)}">Nota</button>` : '<span class="muted">–</span>'}</td></tr>`).join('')}</tbody>
            <tfoot><tr><td colspan="2" style="text-align:right">Total (${k.pengeluaran.length} transaksi terakhir)</td><td class="num">${rp(totKel)}</td><td colspan="2"></td></tr></tfoot>
          </table></div>`
        : '<p class="muted" style="margin:4px 0 0">Belum ada pengeluaran kas.</p>') + '</div>';

    // Tabel 4: Pemasukan Lain (jika ada)
    const lainPanel = k.lain.length
      ? `<div class="panel"><h3 style="margin:0 0 8px">Pemasukan lain (di luar iuran)</h3><div class="ktbl-wrap"><table class="ktbl">
          <thead><tr><th style="width:118px">Tanggal</th><th>Keterangan</th><th class="num">Nominal</th><th>Validasi</th></tr></thead>
          <tbody>${k.lain.map(x => `<tr><td style="white-space:nowrap">${esc(tglPendek(x.tanggal))}</td><td>${esc(x.ket)}</td><td class="num"><strong>${rp(x.jumlah)}</strong></td><td>${vTag('kas', x.id) || '<span class="muted">–</span>'}${vAlasan('kas', x.id)}${vAksi('kas', x.id)}</td></tr>`).join('')}</tbody>
        </table></div></div>` : '';

    // Panel 5: Ringkasan Kas Bulanan cepat
    const bulananPanel = `<div class="panel"><div class="row" style="margin-bottom:8px"><h3 style="margin:0">Ringkasan kas per bulan</h3><div class="bar" style="margin:0"><input id="kasBln" type="month" value="${esc(k.bulan)}" style="width:auto;margin:0" aria-label="Bulan"><button class="small" type="button" data-kbulan="1">Tampilkan</button></div></div><div id="kasBulan"><p class="muted" style="margin:0">Pilih bulan lalu klik <strong>Tampilkan</strong> untuk melihat rekap kas bulan tersebut.</p></div></div>`;

    return `<div class="panel"><div class="row"><h2 style="margin:0">Kas kelas</h2></div>${kpis}${tombol}</div>${saya}${iuranPanel}${keluarPanel}${lainPanel}${bulananPanel}`;
  }
  function kasBulanHtml(r) {
    const kpis = `<div class="kas-kpis">
      <div class="kas-kpi"><div class="kl">Saldo awal</div><div class="kn">${rp(r.saldoAwal)}</div><div class="ks">Awal bulan</div></div>
      <div class="kas-kpi"><div class="kl">+ Pemasukan</div><div class="kn">${rp((r.masukIuran || 0) + (r.masukLain || 0))}</div><div class="ks">Iuran ${rp(r.masukIuran)}${r.masukLain ? ' · Lain ' + rp(r.masukLain) : ''}</div></div>
      <div class="kas-kpi"><div class="kl">− Pengeluaran</div><div class="kn">${rp(r.keluar)}</div><div class="ks">${r.pengeluaran.length} transaksi</div></div>
      <div class="kas-kpi utama"><div class="kl">= Saldo akhir</div><div class="kn">${rp(r.saldoAkhir)}</div><div class="ks">Akhir periode</div></div>
    </div>`;
    const pengTbl = r.pengeluaran.length
      ? `<h4 style="margin:12px 0 4px">Pengeluaran bulan ini</h4><div class="ktbl-wrap"><table class="ktbl">
          <thead><tr><th style="width:118px">Tanggal</th><th>Kategori &amp; Keterangan</th><th class="num">Nominal</th><th class="ctr" style="width:84px">Bukti</th></tr></thead>
          <tbody>${r.pengeluaran.map(x => `<tr><td style="white-space:nowrap">${esc(tglPendek(x.tanggal))}</td><td>${kasKetBadge(x.ket)}</td><td class="num"><strong>${rp(x.jumlah)}</strong></td><td class="ctr">${x.adaNota ? `<button class="ghost small" type="button" data-knota="${esc(x.id)}">Nota</button>` : '<span class="muted">–</span>'}</td></tr>`).join('')}</tbody>
          <tfoot><tr><td colspan="2" style="text-align:right">Total pengeluaran</td><td class="num">${rp(r.keluar)}</td><td></td></tr></tfoot>
        </table></div>`
      : '<p class="muted" style="margin:8px 0">Tidak ada pengeluaran pada bulan ini.</p>';
    const iurTbl = r.iuran.length
      ? `<h4 style="margin:12px 0 4px">Status iuran</h4><div class="ktbl-wrap"><table class="ktbl">
          <thead><tr><th>Nama Iuran</th><th class="ctr">Lunas</th><th class="num">Terkumpul</th><th class="num">Target</th></tr></thead>
          <tbody>${r.iuran.map(i => `<tr><td><strong>${esc(i.judul)}</strong></td><td class="ctr">${i.lunas}/${i.jumlahSiswa} siswa</td><td class="num"><strong>${rp(i.terkumpul)}</strong></td><td class="num">${rp(i.target)}</td></tr>`).join('')}</tbody>
        </table></div>` : '';
    return kpis + pengTbl + iurTbl + (r.dibatalkan ? `<div class="muted" style="margin-top:8px">${r.dibatalkan} transaksi dibatalkan bulan ini (tidak dihitung).</div>` : '');
  }
  function jadwalHtml(r) { // jadwal pelajaran + seragam (dibaca semua), tombol briefing dan atur jadwal untuk yang berizin
    const j = r.jadwal; if (!j) return '';
    const sekarang = new Date(hariIni() + 'T12:00:00+07:00').getUTCDay();
    const baris = j.hari.map(x => item(esc(x.nama) + (x.hari === sekarang ? ' · hari ini' : ''), x.baris.length ? x.baris.map(b => `${esc(jamTitik(b.mulai))} - ${esc(jamTitik(b.selesai))} · ${esc(b.mapel)}`).join('<br>') : '<span class="muted">Belum ada jadwal</span>',
      x.seragam ? `<div class="muted">Seragam: ${esc(x.seragam)}</div>` : '', '')).join('');
    const tombol = r.izin.briefing ? '<div style="display:flex;gap:6px;flex-wrap:wrap;margin:8px 0"><button class="small" type="button" data-bfcepat="1">Briefing hari ini</button><button class="ghost small" type="button" data-bfdialog="1">Catatan dan tanggal lain</button><button class="ghost small" type="button" data-jwatur="1">Atur jadwal</button><button class="ghost small" type="button" data-jwfoto="1">Baca jadwal dari foto</button></div>' : '';
    return `<div class="panel"><h2 style="margin:0">Jadwal pelajaran</h2>${tombol}${baris}</div>`;
  }
  function piketHtml(r) { // jadwal piket per hari, hari piket sendiri, dan catatan piket untuk yang berizin
    const p = r.piket; if (!p) return '';
    const jadwal = p.jadwal.map(j => item(esc(j.nama) + (p.hariIni === j.hari ? ' · hari ini' : ''), j.orang.length ? j.orang.map(o => esc(o.nama)).join(', ') : '<span class="muted">Belum ada jadwal</span>',
      p.saya && p.saya.hari === j.hari ? '<div><span class="tag me">Hari piketmu</span></div>' : '', '')).join('');
    const rekap = p.saya && p.saya.total ? `<div class="muted" style="margin-top:8px">Piketmu tercatat ${p.saya.total} kali, terlaksana ${p.saya.ya} kali.</div>` : '';
    const lapor = r.izin.piketLapor && p.laporan && p.laporan.length ? '<h3 style="margin:14px 0 4px">Catatan piket terakhir</h3>' + p.laporan.map(x => item(esc(tglIndo(x.tanggal)),
      `${x.ya} piket, ${x.tidak} tidak${x.kondisi ? ' · kelas ' + esc(x.kondisi) : ''}${x.foto ? ' · ' + x.foto + ' foto' : ''}`, `<div>${vTag('piket', x.id)}</div>${vAlasan('piket', x.id)}${vAksi('piket', x.id)}`, `<button class="ghost small" type="button" data-plapor="${esc(x.tanggal)}">Buka</button>`)).join('') : '';
    const tombol = (r.izin.piket ? '<button class="ghost small" type="button" data-pjadwal="1">Atur jadwal</button>' : '') + (r.izin.piketLapor ? `<button class="small" type="button" data-plapor="${hariIni()}">Catat piket</button>` : '');
    return `<div class="panel"><div class="row"><h2 style="margin:0">Jadwal piket</h2><div style="display:flex;gap:6px;flex-wrap:wrap">${tombol}</div></div>${jadwal}${rekap}${lapor}</div>`;
  }
  function keamananHtml(r) { // laporan keamanan insidental (tidak wajib harian), hanya untuk divisi keamanan/ketua/wakil
    if (!r.izin.keamananLapor || !r.keamanan) return '';
    const KOND = { aman: 'Aman', perlu_perhatian: 'Perlu perhatian', bermasalah: 'Bermasalah' };
    const lapor = r.keamanan.laporan.length ? '<h3 style="margin:14px 0 4px">Catatan keamanan terakhir</h3>' + r.keamanan.laporan.map(x => item(esc(tglIndo(x.tanggal)),
      x.kondisi ? esc(KOND[x.kondisi] || x.kondisi) : 'Belum diisi', (x.catatan ? `<div class="muted">${esc(x.catatan)}</div>` : '') + `<div>${vTag('keamanan', x.id)}</div>${vAlasan('keamanan', x.id)}${vAksi('keamanan', x.id)}`,
      `<button class="ghost small" type="button" data-mlapor="${esc(x.tanggal)}">Buka</button>`)).join('') : '<p class="muted">Belum ada catatan kejadian. Cukup diisi saat ada laporan/kondisi keamanan.</p>';
    return `<div class="panel"><div class="row"><h2 style="margin:0">Keamanan (insidental)</h2><button class="ghost small" type="button" data-mlapor="${hariIni()}">Catat kejadian</button></div>${lapor}</div>`;
  }
  let harianBulan = '';
  function harianHtml(r) { // daftar hari absensi untuk yang boleh mengisi (sekretaris, ketua, wakil, guru)
    if (!r.izin.absensi) return '';
    const semua = r.harian || [];
    const bulans = [...new Set(semua.map(a => String(a.tanggal || '').slice(0, 7)).filter(Boolean))].sort().reverse();
    if (harianBulan && harianBulan !== 'semua' && !bulans.includes(harianBulan)) harianBulan = '';
    const aktif = harianBulan || bulans[0] || 'semua';
    const tampil = aktif === 'semua' ? semua : semua.filter(a => String(a.tanggal || '').slice(0, 7) === aktif);
    const barFilter = semua.length ? `<div class="bar" style="margin:8px 0 4px"><select data-hbln="1" aria-label="Filter bulan absensi" style="width:auto;margin:0">${bulans.map(b => `<option value="${esc(b)}"${b === aktif ? ' selected' : ''}>${esc(laBlnNama(b))}</option>`).join('')}<option value="semua"${aktif === 'semua' ? ' selected' : ''}>Semua (${semua.length} hari)</option></select><span class="muted">${tampil.length} hari tercatat</span></div>` : '';
    const list = tampil.length ? tampil.map(a => item(esc(tglIndo(a.tanggal)), `Hadir ${a.ringkas.H}, sakit ${a.ringkas.S}, izin ${a.ringkas.I}, alpa ${a.ringkas.A}${a.ringkas.belum ? ', belum ' + a.ringkas.belum : ''}`,
      (a.suratBelum ? `<div class="late">${a.suratBelum} surat sakit belum diupload</div>` : '') + `<div>${vTag('absen', a.id)}</div>${vAlasan('absen', a.id)}${vAksi('absen', a.id)}`,
      `<div style="display:flex;gap:6px;flex-wrap:wrap;justify-content:flex-end">${a.suratAda ? `<button class="ghost small" type="button" data-suratpdf="${esc(a.id)}">PDF surat (${a.suratAda})</button>` : ''}<button class="ghost small" type="button" data-abuka="${esc(a.tanggal)}">Buka</button></div>`)).join('') : '<p class="muted">Belum ada absensi harian.</p>';
    const rapikanBtn = me && me.role === 'admin' ? '<button class="ghost small" type="button" data-suratrapikan="1">Rapikan Drive</button>' : '';
    return `<div class="panel"><div class="row"><h2 style="margin:0">Absen harian</h2><div style="display:flex;gap:6px;flex-wrap:wrap"><button class="ghost small" type="button" data-liburatur="1">Libur / Ujian</button><button class="ghost small" type="button" data-ablapor="1">Laporan absensi</button>${rapikanBtn}<button class="ghost small" type="button" data-abimpor="1">Impor Excel</button><button class="small" type="button" data-abuka="${hariIni()}">Isi hari ini</button></div></div>${barFilter}${list}</div>`;
  }
  // ----- Validasi laporan: ketua, wakil, dan guru menerima atau menolak laporan pengurus -----
  const vStatus = (j, id) => (kelasData && kelasData.validasi && kelasData.validasi.status[j + '|' + id]) || null;
  const vTag = (j, id) => { const v = vStatus(j, id); return !v ? '' : v.s === 'diterima' ? '<span class="tag ok">Diterima</span>' : v.s === 'ditolak' ? '<span class="tag bad">Ditolak</span>' : `<span class="tag warn">${v.lagi ? 'Diubah, menunggu validasi' : 'Menunggu validasi'}</span>`; };
  // Tombol validasi langsung di daftar (Kas, Piket, Absen), bukan hanya di panel "Menunggu validasi" yang membatasi 7 hari terakhir
  const vAksi = (j, id) => { const a = kelasData && kelasData.validasi && kelasData.validasi.antrian.find(x => x.jenis === j && x.id === id && x.s === 'menunggu' && x.bisa); return a ? `<div style="display:flex;gap:6px;flex-wrap:wrap;margin:6px 0"><button class="small" type="button" data-vterima="${esc(j + '|' + id)}">Terima</button><button class="ghost small danger" type="button" data-vtolak="${esc(j + '|' + id)}">Tolak</button></div>` : ''; };
  const vAlasan = (j, id) => { const v = vStatus(j, id); return v && v.s === 'ditolak' ? `<div class="late">Ditolak${v.o ? ' oleh ' + esc(v.o) : ''}: ${esc(v.a)}</div>` : ''; };
  const vTanggal7 = () => new Date(Date.parse(hariIni() + 'T12:00:00+07:00') - 7 * 864e5).toLocaleDateString('sv-SE', { timeZone: 'Asia/Jakarta' });
  function vAntrian(r) { // yang ditolak selalu tampil; yang menunggu hanya 7 hari terakhir supaya tidak menumpuk
    const v = r.validasi; if (!v) return { tolak: [], tunggu: [] };
    const batas = vTanggal7();
    return { tolak: v.antrian.filter(x => x.s === 'ditolak'), tunggu: v.antrian.filter(x => x.s === 'menunggu' && x.tanggal >= batas) };
  }
  function vBaris(x, r) {
    const kunci = esc(x.jenis + '|' + x.id), tgl = esc(tglIndo(x.tanggal));
    const lihat = x.jenis === 'kas' ? (x.foto ? `<button class="ghost small" type="button" data-knota="${esc(x.id)}">Lihat nota</button>` : '')
      : x.jenis === 'piket' ? `<button class="ghost small" type="button" data-plapor="${esc(x.tanggal)}">Lihat${x.foto ? ' foto' : ''}</button>`
      : x.jenis === 'absen' ? `<button class="ghost small" type="button" data-abuka="${esc(x.tanggal)}">Lihat</button>`
      : x.jenis === 'keamanan' ? `<button class="ghost small" type="button" data-mlapor="${esc(x.tanggal)}">Lihat</button>` : '';
    const nilai = x.bisa ? `<button class="small" type="button" data-vterima="${kunci}">Terima</button><button class="ghost small danger" type="button" data-vtolak="${kunci}">Tolak</button>` : '';
    const betul = x.s === 'ditolak' && x.perbaiki ? (x.jenis === 'kas' ? (r.kas && r.kas.izin ? `<button class="small" type="button" data-kganti="${esc(x.id)}">Ganti foto nota</button>` : '')
      : x.jenis === 'piket' ? `<button class="small" type="button" data-plapor="${esc(x.tanggal)}">Perbaiki</button>`
      : x.jenis === 'absen' ? `<button class="small" type="button" data-abuka="${esc(x.tanggal)}">Perbaiki</button>`
      : x.jenis === 'keamanan' ? `<button class="small" type="button" data-mlapor="${esc(x.tanggal)}">Perbaiki</button>`
      : `<button class="small" type="button" data-kriwayat="1">Cek ulang saldo</button>`) : '';
    const info = `${x.pembuat ? 'Dibuat ' + esc(x.pembuat) : ''}${x.jenis === 'kas' && !x.foto ? (x.pembuat ? ' · ' : '') + 'tanpa foto nota' : ''}`;
    return item(tgl, esc(x.judul), (info ? `<div class="muted">${info}</div>` : '') + (x.s === 'ditolak' ? `<div class="late">Ditolak: ${esc(x.a)}</div>` : x.lagi ? '<div class="muted">Sudah diubah setelah divalidasi.</div>' : '')
      + `<div style="display:flex;gap:6px;flex-wrap:wrap;margin-top:8px">${nilai}${betul}${lihat}</div>`,
''); // tombol di bawah isi supaya judul tidak terjepit di layar sempit
  }
  function validasiHtml(r) {
    const { tolak, tunggu } = vAntrian(r); if (!tolak.length && !tunggu.length) return '';
    const daftar = a => a.slice(0, 5).map(x => vBaris(x, r)).join('') + (a.length > 5 ? `<details style="margin-top:6px"><summary class="muted">Tampilkan ${a.length - 5} lagi</summary>${a.slice(5).map(x => vBaris(x, r)).join('')}</details>` : '');
    return '<div id="kValidasi">' + (tolak.length ? `<h2 class="sec">Laporan ditolak (${tolak.length})</h2><div class="panel">${daftar(tolak)}</div>` : '')
      + (tunggu.length ? `<h2 class="sec">Menunggu validasi (${tunggu.length})</h2><div class="panel">${daftar(tunggu)}</div>` : '') + '</div>';
  }
  async function segarKelas() { // muat ulang diam-diam (tanpa kerangka loading) supaya posisi gulir tidak lompat
    try { const r = await api('kelasSaya', kelasData && kelasData.kelas ? { kelas: kelasData.kelas } : {}); kelasData = r; $(kelasEl).innerHTML = kelasHalaman(r); } catch (e) { toast(e.message, true); }
  }
  function liburDetailDari(r) {
    if (r && Array.isArray(r.liburDetail) && r.liburDetail.length) return r.liburDetail;
    return ((r && r.libur) || []).map(t => ({ tanggal: t, keterangan: 'Libur' }));
  }
  function liburKetMap(r) {
    const m = {};
    liburDetailDari(r).forEach(x => { if (x && x.tanggal) m[x.tanggal] = x.keterangan || 'Libur'; });
    return m;
  }
  function liburKelompokkan(detail) {
    const list = (detail || []).slice().sort((a, b) => a.tanggal.localeCompare(b.tanggal));
    const groups = [];
    const nextSekolah = t => {
      let cur = new Date(t + 'T12:00:00+07:00');
      do { cur.setUTCDate(cur.getUTCDate() + 1); } while (cur.getUTCDay() === 0); // lewati Minggu
      return cur.toLocaleDateString('sv-SE', { timeZone: 'Asia/Jakarta' });
    };
    list.forEach(x => {
      const ket = (x.keterangan || 'Libur').trim() || 'Libur';
      const last = groups[groups.length - 1];
      if (last && last.keterangan === ket && nextSekolah(last.sampai) === x.tanggal) {
        last.sampai = x.tanggal; last.tanggalList.push(x.tanggal);
      } else {
        groups.push({ dari: x.tanggal, sampai: x.tanggal, keterangan: ket, tanggalList: [x.tanggal] });
      }
    });
    return groups;
  }
  function liburRentangTeks(dari, sampai) {
    if (!dari) return '';
    if (!sampai || dari === sampai) return tglPendek(dari);
    if (dari.slice(0, 7) === sampai.slice(0, 7)) return `${Number(dari.slice(8, 10))}–${tglPendek(sampai)}`;
    return `${tglPendek(dari)} – ${tglPendek(sampai)}`;
  }
  function renderLiburDaftar() {
    const wrap = $('libDaftar'); if (!wrap) return;
    const groups = liburKelompokkan(liburDetailDari(kelasData)).reverse();
    if (!groups.length) { wrap.innerHTML = '<p class="muted" style="margin:0;font-size:.875rem">Belum ada periode libur atau ujian yang ditandai.</p>'; return; }
    wrap.innerHTML = groups.slice(0, 24).map(g => {
      const rtg = liburRentangTeks(g.dari, g.sampai);
      return `<div class="item" style="padding:8px 0"><div class="grow"><div class="t">${esc(g.keterangan)}</div><div class="muted">${esc(rtg)} (${g.tanggalList.length} hari)</div></div><button class="ghost small danger" type="button" data-libhapus="${esc(g.dari + '|' + g.sampai)}">Hapus</button></div>`;
    }).join('');
  }
  function bukaLiburDlg(tglAwal) {
    if (!kelasData) return;
    const t = tglAwal || hariIni();
    $('libDari').value = t; $('libSampai').value = t;
    $('libKet').value = ''; $('libErr').textContent = '';
    const isAdmin = me && me.role === 'admin';
    $('libSemuaWrap').hidden = !isAdmin;
    $('libSemua').checked = false;
    renderLiburDaftar();
    $('dlgLibur').showModal();
    $('libKet').focus();
  }
  $('libX').onclick = $('libTutup').onclick = () => $('dlgLibur').close();
  document.querySelectorAll('[data-libpr]').forEach(b => {
    b.onclick = () => { $('libKet').value = b.dataset.libpr; $('libKet').focus(); };
  });
  $('libSimpan').onclick = async () => {
    $('libErr').textContent = '';
    const dari = $('libDari').value, sampai = $('libSampai').value;
    const keterangan = ($('libKet').value || '').trim() || 'Libur';
    if (!dari || !sampai || dari > sampai) { $('libErr').textContent = 'Isi rentang tanggal dengan benar (dari tidak boleh setelah sampai).'; return; }
    const semuaKelas = me && me.role === 'admin' && $('libSemua').checked;
    $('libSimpan').disabled = true;
    try {
      const res = await api('liburTandai', { kelas: kelasData.kelas, dari, sampai, keterangan, libur: true, semuaKelas });
      toast(semuaKelas && res.jumlahKelas > 1
        ? `${keterangan} (${liburRentangTeks(dari, sampai)}) diterapkan ke ${res.jumlahKelas} kelas.`
        : `Ditandai ${keterangan} (${liburRentangTeks(dari, sampai)}).`);
      await segarKelas();
      renderLiburDaftar();
    } catch (e) { $('libErr').textContent = e.message; }
    $('libSimpan').disabled = false;
  };
  $('libDaftar').onclick = async e => {
    const b = e.target.closest('[data-libhapus]'); if (!b) return;
    const [dari, sampai] = b.dataset.libhapus.split('|');
    if (!(await konfirmasi(`Hapus tanda libur/ujian untuk ${liburRentangTeks(dari, sampai)}?`, { ya: 'Hapus', bahaya: true }))) return;
    b.disabled = true;
    try {
      await api('liburTandai', { kelas: kelasData.kelas, dari, sampai, libur: false });
      toast('Tanda libur/ujian dihapus.');
      await segarKelas();
      renderLiburDaftar();
    } catch (err) { toast(err.message, true); b.disabled = false; }
  };
  async function liburKlik(t) { bukaLiburDlg(t); }
  async function vSet(kunci, status) {
    const p = kunci.indexOf('|'), jenis = kunci.slice(0, p), id = kunci.slice(p + 1); let alasan = '';
    if (status === 'ditolak') { alasan = await mintaTeks('Tolak laporan', 'Kenapa ditolak? (wajib, supaya pembuatnya tahu apa yang harus diperbaiki)', { wajib: true, ya: 'Tolak laporan', bahaya: true }); if (!alasan) return; }
    try { await api('validasiSet', { kelas: kelasData.kelas, jenis, id, status, alasan }); toast(status === 'diterima' ? 'Laporan diterima.' : 'Laporan ditolak. Pembuatnya akan melihat alasannya.'); await segarKelas(); }
    catch (e) { toast(e.message, true); }
  }
  function gantiNota(id) { // bendahara memilih foto nota baru untuk transaksi yang ditolak
    const inp = document.createElement('input'); inp.type = 'file'; inp.accept = 'image/*';
    inp.onchange = async () => {
      const f = inp.files[0]; if (!f) return;
      try { const data = (await kecilkan(f)).split(',')[1]; await api('kasGantiNota', { kelas: kelasData.kelas, id, nota: { name: f.name, data } }); toast('Foto nota diganti. Menunggu validasi ulang.'); await segarKelas(); }
      catch (e) { toast(e.message === 'gambar_rusak' ? 'Gambar tidak bisa dibaca. Coba file lain (JPG atau PNG).' : e.message, true); }
    };
    inp.click();
  }
  // ----- Kelasku bertab: "Hari ini" lebih dulu, bagian lain dibuka sesuai kebutuhan -----
  const KTABS = [['hari', 'Hari ini'], ['absensi', 'Absen harian'], ['jadwal', 'Jadwal'], ['kas', 'Kas'], ['info', 'Info']];
  let kelasTab = 'hari';
  const dowIni = () => new Date(hariIni() + 'T12:00:00+07:00').getUTCDay(); // 0 = Minggu
  function perluItems(r) { // hal yang perlu dikerjakan pengguna ini sekarang, dari data yang sudah ada
    const a = [], hari = hariIni(), dow = dowIni(), p = r.piket, k = r.kas;
    const liburMap = liburKetMap(r), libur = new Set(Object.keys(liburMap));
    const hariIniLibur = libur.has(hari);
    if (hariIniLibur) {
      const grp = liburKelompokkan(liburDetailDari(r)).find(g => g.dari <= hari && g.sampai >= hari);
      const label = grp ? `${grp.keterangan} (${liburRentangTeks(grp.dari, grp.sampai)})` : liburMap[hari];
      a.push({ t: `Sedang periode ${label} — Absen harian & piket kelas dijeda`, tab: 'absensi', info: true });
    }
    if (r.saya && r.saya.suratBelum) a.push({ t: `${r.saya.suratBelum} surat sakit belum diupload`, b: 'Upload', d: 'ktab', v: 'absensi', tab: 'absensi', bahaya: true });
    if (k && k.saya) {
      const n = k.saya.filter(i => i.status !== 'lunas');
      if (n.length) a.push({ t: n.length === 1 ? `Iuran "${n[0].judul}" ${n[0].status === 'kurang' ? 'masih kurang ' + rp(n[0].nominal - n[0].dibayar) : 'belum dibayar'}` : `${n.length} iuran belum lunas`, b: 'Lihat', d: 'ktab', v: 'kas', tab: 'kas' });
    }
    if (!hariIniLibur && p && p.saya && dow >= 1 && p.saya.hari === dow) a.push({ t: 'Hari ini giliran piketmu', tab: 'jadwal' });
    // Hari ini DAN hari-hari kelewat (7 hari terakhir, Senin–Sabtu): yang belum diisi tidak hilang begitu ganti hari.
    // Hari sebelum data pertama tercatat dan tanggal yang ditandai libur/ujian dilewati supaya tidak menagih hari yang memang tanpa KBM.
    const mundur = n => new Date(Date.parse(hari + 'T12:00:00+07:00') - n * 864e5).toLocaleDateString('sv-SE', { timeZone: 'Asia/Jakarta' });
    const dowDari = t => new Date(t + 'T12:00:00+07:00').getUTCDay(), hariKelewat = [];
    for (let n = 0; n <= 7; n++) { const t = n === 0 ? hari : mundur(n); if (dowDari(t) >= 1 && !libur.has(t)) hariKelewat.push(t); }
    const harian = r.harian || [], tglHarian = new Set(harian.map(x => x.tanggal)), awalHarian = harian.length ? harian.reduce((m, x) => x.tanggal < m ? x.tanggal : m, hari) : hari;
    const lap = (p && p.laporan) || [], tglLap = new Set(lap.map(x => x.tanggal)), awalLap = lap.length ? lap.reduce((m, x) => x.tanggal < m ? x.tanggal : m, hari) : hari;
    const libuBtn = t => ({ b2: 'Libur / Ujian', d2: 'libur', v2: t });
    if (r.izin.absensi) hariKelewat.filter(t => !tglHarian.has(t) && t >= awalHarian).slice(0, 5).forEach(t => a.push(Object.assign({ t: t === hari ? 'Absen harian hari ini belum diisi' : `Absen harian ${tglIndo(t)} belum diisi`, b: 'Isi sekarang', d: 'abuka', v: t, tab: 'absensi', bahaya: true }, libuBtn(t))));
    if (r.izin.piketLapor && p) hariKelewat.filter(t => !tglLap.has(t) && t >= awalLap && (p.jadwal.find(x => x.hari === dowDari(t)) || { orang: [] }).orang.length).slice(0, 5).forEach(t => a.push(Object.assign({ t: t === hari ? 'Catatan piket hari ini belum ada' : `Catatan piket ${tglIndo(t)} belum ada`, b: 'Catat piket', d: 'plapor', v: t, tab: 'jadwal', bahaya: t !== hari }, libuBtn(t))));
    const vt = vAntrian(r);
    if (vt.tolak.length) a.push({ t: vt.tolak.length === 1 ? 'Satu laporan ditolak, perbaiki dulu' : `${vt.tolak.length} laporan ditolak, perbaiki dulu`, b: 'Lihat', d: 'vgulir', v: '1', tab: '-', bahaya: true });
    if (r.validasi && r.validasi.izin && vt.tunggu.some(x => x.bisa)) a.push({ t: `${vt.tunggu.filter(x => x.bisa).length} laporan menunggu validasimu`, b: 'Periksa', d: 'vgulir', v: '1', tab: '-' });
    return a;
  }
  const kelasLencana = r => perluItems(r).filter(x => x.b).reduce((m, x) => { m[x.tab] = (m[x.tab] || 0) + 1; return m; }, {});
  function kelasTabBar(r) {
    const lb = kelasLencana(r);
    return '<div class="ktabs" role="tablist" aria-label="Bagian Kelasku">' + KTABS.map(([id, nm]) => `<button class="ftab${kelasTab === id ? ' on' : ''}" type="button" role="tab" aria-selected="${kelasTab === id}" data-ktab="${id}">${nm}${lb[id] ? `<span class="kdot" aria-label="${lb[id]} perlu dikerjakan">${lb[id]}</span>` : ''}</button>`).join('') + '</div>';
  }
  const todoBaris = (x, btns) => `<div class="todo${x.bahaya ? ' bahaya' : ''}"><span class="t">${esc(x.t)}</span>${btns ? `<span class="btns">${btns}</span>` : ''}</div>`;
  function perluHtml(r) {
    const a = perluItems(r);
    if (!a.length) return '<div class="todo ok"><span class="t">Beres. Tidak ada yang perlu kamu kerjakan sekarang.</span></div>';
    return '<h2 class="sec">Perlu kamu kerjakan</h2>' + a.map(x => todoBaris(x, (x.b ? `<button class="small" type="button" data-${x.d}="${esc(x.v)}">${esc(x.b)}</button>` : '') + (x.b2 ? `<button class="ghost small" type="button" data-${x.d2}="${esc(x.v2)}">${esc(x.b2)}</button>` : ''))).join('');
  }
  function setupHtml(r) { // petunjuk awal untuk yang boleh mengelola: apa yang masih kosong
    const s = [];
    if (r.izin.briefing && r.jadwal && !r.jadwal.hari.some(x => x.baris.length)) s.push(todoBaris({ t: 'Jadwal pelajaran belum diisi' }, '<button class="small" type="button" data-jwfoto="1">Baca dari foto</button><button class="ghost small" type="button" data-jwatur="1">Isi manual</button>'));
    if (r.izin.piket && r.piket && !r.piket.jadwal.some(x => x.orang.length)) s.push(todoBaris({ t: 'Jadwal piket belum diatur' }, '<button class="small" type="button" data-pjadwal="1">Atur jadwal piket</button>'));
    if (me.role === 'admin' && (!r.wali || r.pengurus.some(x => !x.orang.length))) s.push(todoBaris({ t: 'Wali kelas atau pengurus belum lengkap' }, '<button class="small" type="button" data-atur="1">Atur kelas</button>'));
    return s.length ? '<h2 class="sec">Lengkapi dulu</h2>' + s.join('') : '';
  }
  function hariIniHtml(r) {
    const j = r.jadwal, p = r.piket; if (!j) return '';
    const dow = dowIni(), besok = dow === 0, h = besok ? 1 : dow, tgl = new Date(hariIni() + 'T12:00:00+07:00');
    if (besok) tgl.setUTCDate(tgl.getUTCDate() + 1);
    const tglStr = tgl.toLocaleDateString('sv-SE', { timeZone: 'Asia/Jakarta' });
    const libKet = liburKetMap(r)[tglStr] || '';
    const label = tgl.toLocaleDateString('id-ID', { timeZone: 'Asia/Jakarta', weekday: 'long', day: 'numeric', month: 'long' });
    const jd = j.hari.find(x => x.hari === h), pk = p && p.jadwal.find(x => x.hari === h);
    const jam = libKet
      ? `<span class="tag ok">${esc(libKet)}</span> <span class="muted">Tanpa KBM — absen harian &amp; piket dijeda</span>`
      : (jd && jd.baris.length ? jd.baris.map(b => `<div>${esc(jamTitik(b.mulai))}–${esc(jamTitik(b.selesai))} · <strong>${esc(b.mapel)}</strong></div>`).join('') : '<span class="muted">Belum ada jadwal pelajaran</span>');
    const piket = libKet
      ? `<span class="muted">Dijeda (${esc(libKet)})</span>`
      : (pk && pk.orang.length ? pk.orang.map(o => o.nama === me.nama ? `<strong>${esc(o.nama)}</strong> <span class="tag me">kamu</span>` : esc(o.nama)).join(', ') : '<span class="muted">Belum ada jadwal piket</span>');
    return `<div class="panel"><div class="row"><h2 style="margin:0">${besok ? 'Besok' : 'Hari ini'}</h2><span class="muted">${esc(label)}</span></div>`
      + `<div class="kv" style="margin-top:8px"><span class="k">Seragam</span><span>${jd && jd.seragam ? esc(jd.seragam) : '<span class="muted">Belum diisi</span>'}</span></div>`
      + `<div class="kv"><span class="k">Jadwal</span><div>${jam}</div></div><div class="kv"><span class="k">Piket</span><div>${piket}</div></div></div>`;
  }
  function aksiCepatHtml(r) { // tombol langsung sesuai jabatan, tanpa mencari di halaman panjang
    const hari = hariIni(), q = [];
    if (r.izin.absensi) q.push(['Isi absen harian', 'Kehadiran seluruh kelas hari ini', 'abuka', hari, true]);
    if (r.izin.absensi || r.izin.piketLapor) q.push(['Libur / Ujian', 'Tandai UTS, UAS, Class Meeting', 'liburatur', '1']);
    if (r.izin.briefing) q.push(['Briefing hari ini', 'Teks siap kirim ke WhatsApp', 'bfcepat', '1', !r.izin.absensi]);
    if (r.izin.piketLapor) q.push(['Catat piket', 'Siapa piket dan foto kelas', 'plapor', hari]);
    if (r.kas && r.kas.izin) q.push(['Catat transaksi', 'Pemasukan atau pengeluaran kas', 'kcatat', '1'], ['Iuran siswa', 'Catat siapa yang sudah bayar', 'kiuran', '1']);
    if (r.izin.info) q.push(['Tulis info', 'Kabar untuk seluruh kelas', 'kbaru', '1']);
    if (r.izin.briefing) q.push(['Atur jadwal', 'Jam pelajaran dan seragam', 'jwatur', '1']);
    if (r.izin.piket) q.push(['Atur jadwal piket', 'Regu piket tiap hari', 'pjadwal', '1']);
    if (r.izin.keamananLapor) q.push(['Catat keamanan', 'Jika ada kejadian/catatan kelas', 'mlapor', hari]);
    if (!q.length) return '';
    return '<h2 class="sec">Aksi cepat</h2><div class="qa">' + q.map(([nm, ket, d, v, utama]) => `<button type="button"${utama ? ' class="utama"' : ''} data-${d}="${esc(v)}"><span class="h">${esc(nm)}</span><span class="s">${esc(ket)}</span></button>`).join('') + '</div>';
  }
  function infoSematHtml(r) {
    if (!r.info.length) return '';
    return '<h2 class="sec">Kabar kelas</h2>' + r.info.slice(0, 2).map(i => `<div class="panel" style="margin-bottom:8px"><strong>${esc(i.judul)}</strong>${i.sematkan ? ' <span class="tag">Disematkan</span>' : ''}<div class="muted" style="white-space:pre-wrap">${esc(i.isi.length > 160 ? i.isi.slice(0, 160) + '…' : i.isi)}</div></div>`).join('')
      + (r.info.length > 2 || r.info.some(i => i.isi.length > 160) ? '<button class="ghost small" type="button" data-ktab="info">Lihat semua kabar</button>' : '');
  }
  function kelasIsi(r, pengurus, info) {
    switch (kelasTab) {
      case 'absensi': return sayaHtml(r) + harianHtml(r) || '<p class="muted">Belum ada data kehadiran.</p>';
      case 'jadwal': return jadwalHtml(r) + piketHtml(r);
      case 'kas': return kasHtml(r);
      case 'info': return `<div class="panel"><div class="row"><h2 style="margin:0">Info kelas</h2>${r.izin.info ? '<button class="small" type="button" data-kbaru="1">Tulis info</button>' : ''}</div>${info}</div><div class="panel"><h2>Pengurus kelas</h2>${pengurus}</div>`;
      default: return `<div class="kelas-grid"><div class="kelas-col">${perluHtml(r) + validasiHtml(r) + setupHtml(r) + aksiCepatHtml(r)}</div><div class="kelas-col">${hariIniHtml(r) + keamananHtml(r) + infoSematHtml(r)}</div></div>`;
    }
  }
  function kelasHtml(r) {
    const pengurus = r.pengurus.map(p => item(esc(p.nama), p.orang.length ? esc(p.orang.join(', ')) : '<span class="muted">Belum ditentukan</span>', '', '')).join('');
    const info = r.info.length ? r.info.map(i => `<div class="item"><div class="grow"><div class="t">${esc(i.judul)}${i.sematkan ? ' <span class="tag">Disematkan</span>' : ''}</div>`
      + `<div class="muted">${tglPanjang(i.dibuat)}${i.olehNama ? ' · ' + esc(i.olehNama) : ''}</div><div style="white-space:pre-wrap;margin-top:4px">${esc(i.isi)}</div></div>`
      + (r.izin.info ? `<div style="display:flex;flex-direction:column;gap:6px"><button class="ghost small" type="button" data-kedit="${esc(i.id)}">Ubah</button><button class="ghost small danger" type="button" data-khapus="${esc(i.id)}">Hapus</button></div>` : '') + '</div>').join('')
      : '<p class="muted">Belum ada info kelas.</p>';
    return `<div class="panel"><div class="row"><div><h2 style="margin:0">${esc(r.kelas)}</h2><div class="muted">${r.wali ? 'Wali kelas: ' + esc(r.wali) + ' · ' : ''}${r.jumlah} siswa</div></div><div style="display:flex;gap:6px;flex-wrap:wrap"><button class="small" type="button" data-lapkelas="1">Laporan kelas</button>${me.role === 'admin' ? '<button class="ghost small" type="button" data-atur="1">Atur kelas</button>' : ''}</div></div></div>`
      + kelasTabBar(r) + `<div class="kpanel">${kelasIsi(r, pengurus, info)}</div>`;
  }
  const kelasHalaman = r => (r.kelasAktif && r.kelasAktif.length > 1 ? `<div class="bar"><label for="kSel" style="margin:0">Kelas</label><select id="kSel" style="width:auto;margin:0">${r.kelasAktif.map(k => `<option${k === r.kelas ? ' selected' : ''}>${esc(k)}</option>`).join('')}</select></div>` : '') + kelasHtml(r);
  async function loadKelas(elId, kelas) {
    const el = $(elId); kelasEl = elId;
    const pakaiCache = me && me.role !== 'admin' && me.email && !kelas;
    const cached = pakaiCache ? bacaCacheKelas(me.email) : null;
    if (cached) { kelasData = cached; el.innerHTML = kelasHalaman(cached); M.content(el); }
    else el.innerHTML = skBerisi(skPanel(3));
    try {
      const r = await api('kelasSaya', kelas ? { kelas } : {}); kelasData = r;
      if (pakaiCache) simpanCacheKelas(me.email, r);
      el.innerHTML = kelasHalaman(r);
      if (!cached) M.content(el);
    } catch (e) {
      if (cached) toast('Menampilkan jadwal & info Kelasku dari simpanan terakhir.', true);
      else el.innerHTML = galat(e.message || 'Coba lagi sebentar.', 'kelas');
    }
  }
  let ikId = null;
  function bukaInfoKelas(id) { // id kosong = info baru
    const i = id ? kelasData.info.find(x => x.id === id) : null; ikId = id || null;
    $('ikHead').textContent = i ? 'Ubah info kelas' : 'Tulis info kelas';
    $('ikJudul').value = i ? i.judul : ''; $('ikIsi').value = i ? i.isi : ''; $('ikSemat').checked = !!(i && i.sematkan);
    $('ikErr').textContent = ''; $('dlgInfoKelas').showModal(); $('ikJudul').focus();
  }
  async function kelasKlik(e) {
    const d = (e.target.closest('button') || e.target).dataset; // klik pada teks di dalam tombol (mis. ubin aksi cepat) tetap terbaca
    if (d.retry === 'kelas') return loadKelas(kelasEl, kelasData && kelasData.kelas);
    if (d.gomapel) return goSiswa('sHadir');
    if (d.kbaru) return bukaInfoKelas(null);
    if (d.abuka) return bukaAbsKelas(d.abuka);
    if (d.libur) return liburKlik(d.libur);
    if (d.liburatur) return bukaLiburDlg();
    if (d.suratpdf) {
      const btn = e.target.closest('button'); if (btn) { btn.disabled = true; btn.textContent = 'Menyiapkan PDF…'; }
      try {
        const r = await api('suratPdfTanggal', { kelas: kelasData.kelas, id: d.suratpdf });
        const b64 = String(r.dataUrl || '').split(',')[1] || '';
        const bin = atob(b64), arr = new Uint8Array(bin.length);
        for (let i = 0; i < bin.length; i++) arr[i] = bin.charCodeAt(i);
        const blobUrl = URL.createObjectURL(new Blob([arr], { type: 'application/pdf' }));
        const win = window.open(blobUrl, '_blank');
        if (!win) {
          const a = document.createElement('a'); a.href = blobUrl; a.download = r.nama || 'rekap-surat.pdf'; a.click();
        }
        toast(`PDF siap cetak (${r.jumlah} surat) tersimpan di folder tanggal Drive.`);
      } catch (err) { toast(err.message || 'Gagal membuat PDF surat.', true); }
      if (btn) { btn.disabled = false; $(kelasEl).innerHTML = kelasHalaman(kelasData); }
      return;
    }
    if (d.suratrapikan) {
      if (!(await konfirmasi('Rapikan semua foto surat lama di Drive ke subfolder per tanggal dan buatkan file PDF siap cetak untuk tiap tanggal?', { ya: 'Rapikan sekarang' }))) return;
      const btn = e.target.closest('button'); if (btn) { btn.disabled = true; btn.textContent = 'Merapikan…'; }
      try {
        const r = await api('suratRapikanDrive', {});
        toast(`Drive rapi! ${r.dipindah} foto dipindah ke folder tanggal, ${r.pdfDibuat} PDF siap cetak dibuat.`);
      } catch (err) { toast(err.message || 'Gagal merapikan Drive.', true); }
      if (btn) { btn.disabled = false; btn.textContent = 'Rapikan Drive'; }
      return;
    }
    if (d.abimpor) return abBuka();
    if (d.ablapor) return laBuka({ jenis: 'kelas', kelas: kelasData.kelas });
    if (d.bfcepat) return briefingCepat();
    if (d.bfdialog) return bukaBriefing();
    if (d.jwatur) return bukaJadwal();
    if (d.jwfoto) return bukaJadwalFoto();
    if (d.ktab) { kelasTab = d.ktab; $(kelasEl).innerHTML = kelasHalaman(kelasData); const isi = $(kelasEl).querySelector('.kpanel'); anim(isi); M.content(isi); const t = $(kelasEl).querySelector('.ftab.on'); if (t) { M.popBtn(t); t.focus(); } window.scrollTo({ top: 0 }); return; }
    if (d.lapkelas) return bukaLapKelas();
    if (d.lapkas) return bukaLapKelas('kas');
    if (d.atur) return bukaAturKelas();
    if (d.kcatat) return bukaKasTrx();
    if (d.kiuran) return bukaIuran();
    if (d.kiuranid) return bukaIuran(d.kiuranid);
    if (d.kriwayat) return bukaKasRiwayat();
    if (d.knota) return lihatNota(d.knota);
    if (d.vterima) return vSet(d.vterima, 'diterima');
    if (d.vtolak) return vSet(d.vtolak, 'ditolak');
    if (d.kganti) return gantiNota(d.kganti);
    if (d.vgulir) { const e = $('kValidasi'); if (e) e.scrollIntoView({ behavior: 'smooth', block: 'start' }); return; }
    if (d.kbulan) return lihatKasBulan();
    if (d.kbagi && kasBulanData) return bagikan('Laporan kas ' + kasBulanData.bulan, pesanKas(kasBulanData));
    if (d.pjadwal) return bukaPiketJadwal();
    if (d.plapor) return bukaPiketLapor(d.plapor);
    if (d.mlapor) return bukaKeamananLapor(d.mlapor);
    if (d.usurat) { suratTarget = { id: d.usurat }; $('suratFile').value = ''; $('suratFile').click(); return; }
    if (d.lsurat && me && me.nis) {
      const btn = e.target.closest('button'); if (btn) btn.disabled = true;
      try {
        const r = await api('suratFoto', { id: d.lsurat, nis: me.nis });
        $('srHead').textContent = 'Surat saya'; $('srInfo').textContent = 'Diunggah ' + fmt(r.waktu); $('srImg').src = r.dataUrl; $('dlgSurat').showModal();
      } catch (err) { toast(err.message || 'Gagal membuka foto surat.', true); }
      if (btn) btn.disabled = false;
      return;
    }
    if (d.kedit) return bukaInfoKelas(d.kedit);
    if (d.khapus) {
      if (!(await konfirmasi('Hapus info ini?', { ya: 'Hapus', bahaya: true }))) return;
      try { await api('hapusInfoKelas', { id: d.khapus, kelas: kelasData.kelas }); toast('Info dihapus.'); loadKelas(kelasEl, kelasData.kelas); } catch (err) { toast(err.message, true); }
    }
  }
  $('sKelasBody').onclick = $('pKelasBody').onclick = kelasKlik;
  const kelasUbah = e => {
    if (e.target.id === 'kSel') { harianBulan = ''; return loadKelas('pKelasBody', e.target.value); }
    if (e.target.dataset.hbln && kelasData) { harianBulan = e.target.value; $(kelasEl).innerHTML = kelasHalaman(kelasData); }
  };
  $('sKelasBody').onchange = $('pKelasBody').onchange = kelasUbah;
  $('kmBack').onclick = () => goAdmin('pHome');
  $('ikBatal').onclick = () => $('dlgInfoKelas').close();
  $('ikSimpan').onclick = async () => {
    const judul = $('ikJudul').value.trim(), isi = $('ikIsi').value.trim();
    if (!judul || !isi) { $('ikErr').textContent = ERR.info_kosong; return; }
    $('ikSimpan').disabled = true;
    try {
      await api('simpanInfoKelas', { id: ikId, kelas: kelasData.kelas, judul, isi, sematkan: $('ikSemat').checked });
      $('dlgInfoKelas').close(); toast('Info kelas tersimpan.'); loadKelas(kelasEl, kelasData.kelas);
    } catch (err) { $('ikErr').textContent = err.message; }
    $('ikSimpan').disabled = false;
  };

  /* ---------------- Absensi harian kelas dan surat ---------------- */
  let ak = null, suratTarget = null;
  const sama = (a, b) => Object.keys({ ...a, ...b }).every(k => (a[k] || '') === (b[k] || ''));
  const akUbah = () => !!ak && !sama(ak.status, ak.asli);
  const akBoleh = () => !!(kelasData && kelasData.izin.surat); // guru, sekretaris, ketua, wakil boleh upload surat atas nama siswa
  async function bukaAbsKelas(tanggal) {
    let r;
    try { r = await api('absenKelasHari', { kelas: kelasData.kelas, tanggal }); } catch (e) { toast(e.message, true); return; }
    ak = { tanggal: r.tanggal, id: r.id, sis: r.siswa, status: { ...r.data }, asli: { ...r.data }, surat: r.surat || {} };
    $('akTgl').value = ak.tanggal; $('akTgl').max = hariIni(); $('akErr').textContent = ''; $('akHapus').hidden = !(ak.id && me.role === 'admin'); $('akCari').value = '';
    $('akDaftar').innerHTML = ak.sis.length ? ak.sis.map((s, i) => `<div class="abrow" tabindex="0" data-nis="${esc(s.nis)}" data-nama="${esc(String(s.nama).toLowerCase())}"><span class="abnama"><span class="muted">${i + 1}</span> ${esc(s.nama)}<span class="absurat"></span></span>`
      + `<span class="abtns" role="group" aria-label="Status ${esc(s.nama)}">${ST.map(k => `<button class="abtn" type="button" data-s="${k}" title="${NAMA_ST[k]}" aria-label="${NAMA_ST[k]}">${k}</button>`).join('')}</span></div>`).join('')
      : '<p class="muted" style="padding:12px">Belum ada siswa di kelas ini.</p>';
    segarkanAk(); if (!$('dlgAbsKelas').open) $('dlgAbsKelas').showModal();
    const r1 = $('akDaftar').querySelector('.abrow'); if (r1) r1.focus();
  }
  $('akCari').oninput = () => {
    const q = $('akCari').value.trim().toLowerCase();
    $('akDaftar').querySelectorAll('.abrow').forEach(r => { r.hidden = !!q && !(r.dataset.nama || '').includes(q); });
  };
  function segarkanAk() {
    const c = { H: 0, S: 0, I: 0, A: 0 };
    ak.sis.forEach(s => { if (c[ak.status[s.nis]] !== undefined) c[ak.status[s.nis]]++; });
    const belum = ak.sis.length - c.H - c.S - c.I - c.A;
    $('akRingkas').innerHTML = ST.map(k => `<span class="chip"><b>${c[k]}</b> ${NAMA_ST[k]}</span>`).join('') + `<span class="chip${belum ? ' belum' : ''}"><b>${belum}</b> belum</span>`;
    $('akDaftar').querySelectorAll('.abrow').forEach(r => {
      const nis = r.dataset.nis, st = ak.status[nis], el = r.querySelector('.absurat');
      r.querySelectorAll('.abtn').forEach(b => { const on = st === b.dataset.s; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); });
      if (!STATUS_TH.includes(st)) { el.innerHTML = ''; return; }
      const ada = !!ak.surat[nis], tersimpan = !!ak.id && ak.asli[nis] === st;
      let t = '';
      if (ada) t += ' <span class="tag ok">Surat terkirim</span>' + (me.role === 'admin' ? ` <button class="ghost small" type="button" data-lihat="${esc(nis)}">Lihat</button>` : '');
      else t += st === 'S' ? ' <span class="late">surat belum ada</span>' : ' <span class="muted">(surat opsional)</span>';
      if (akBoleh()) t += tersimpan ? ` <button class="${ada ? 'ghost ' : ''}small" type="button" data-up="${esc(nis)}">${ada ? 'Ganti foto' : 'Upload surat'}</button>` : ' <span class="muted">(simpan dulu)</span>';
      el.innerHTML = t;
    });
    return belum;
  }
  $('akDaftar').addEventListener('keydown', e => {
    const row = e.target.closest('.abrow'); if (!row || !ak || (e.target.closest('button') && (e.key === 'Enter' || e.key === ' '))) return;
    const k = e.key.toUpperCase(), geser = d => { let n = d > 0 ? row.nextElementSibling : row.previousElementSibling; while (n && n.hidden) n = d > 0 ? n.nextElementSibling : n.previousElementSibling; if (n) n.focus(); };
    if (ST.includes(k) && e.key.length === 1) { e.preventDefault(); ak.status[row.dataset.nis] = k; segarkanAk(); geser(1); }
    else if (e.key === 'Backspace' || e.key === 'Delete') { e.preventDefault(); delete ak.status[row.dataset.nis]; segarkanAk(); }
    else if (e.key === 'ArrowDown') { e.preventDefault(); geser(1); } else if (e.key === 'ArrowUp') { e.preventDefault(); geser(-1); }
  });
  $('akDaftar').onclick = async e => {
    const b = e.target.closest('button'); if (!b || !ak) return;
    const row = b.closest('.abrow'), nis = row && row.dataset.nis;
    if (b.dataset.s) { if (ak.status[nis] === b.dataset.s) delete ak.status[nis]; else ak.status[nis] = b.dataset.s; segarkanAk(); }
    else if (b.dataset.up) { suratTarget = { id: ak.id, nis: b.dataset.up }; $('suratFile').value = ''; $('suratFile').click(); }
    else if (b.dataset.lihat) {
      const s = ak.sis.find(x => x.nis === b.dataset.lihat); b.disabled = true;
      try {
        const r = await api('suratFoto', { id: ak.id, nis: b.dataset.lihat });
        $('srHead').textContent = 'Surat ' + (s ? s.nama : ''); $('srInfo').textContent = 'Diunggah ' + fmt(r.waktu); $('srImg').src = r.dataUrl; $('dlgSurat').showModal();
      } catch (err) { toast(err.message, true); }
      b.disabled = false;
    }
  };
  $('akSisa').onclick = () => { ak.sis.forEach(s => { if (!ak.status[s.nis]) ak.status[s.nis] = 'H'; }); segarkanAk(); };
  $('akKosong').onclick = async () => { if (Object.keys(ak.status).length && !(await konfirmasi('Kosongkan semua tanda di tanggal ini?', { ya: 'Kosongkan', bahaya: true }))) return; ak.status = {}; segarkanAk(); };
  $('akTgl').onchange = async () => {
    if (!$('akTgl').value) return;
    if (akUbah() && !(await konfirmasi('Perubahan belum disimpan. Pindah tanggal?', { ya: 'Pindah tanpa menyimpan' }))) { $('akTgl').value = ak.tanggal; return; }
    bukaAbsKelas($('akTgl').value);
  };
  $('akSimpan').onclick = async () => {
    const belum = segarkanAk();
    if (belum && !(await konfirmasi(`Masih ada ${belum} siswa yang belum ditandai. Simpan tetap?`, { ya: 'Simpan tetap' }))) return;
    $('akSimpan').disabled = true; $('akErr').textContent = '';
    try { await api('simpanAbsenKelas', { kelas: kelasData.kelas, tanggal: ak.tanggal, data: ak.status }); toast('Absensi tersimpan.'); await bukaAbsKelas(ak.tanggal); loadKelas(kelasEl, kelasData.kelas); }
    catch (e) { $('akErr').textContent = e.message; }
    $('akSimpan').disabled = false;
  };
  $('akHapus').onclick = async () => {
    if (!(await konfirmasi('Hapus absensi tanggal ini beserta surat-suratnya?', { ya: 'Hapus', bahaya: true }))) return;
    try { await api('hapusAbsenKelas', { id: ak.id }); ak = null; $('dlgAbsKelas').close(); toast('Absensi dihapus.'); loadKelas(kelasEl, kelasData.kelas); }
    catch (e) { $('akErr').textContent = e.message; }
  };
  const akTutup = async () => { if (akUbah() && !(await konfirmasi('Perubahan belum disimpan. Tutup?', { ya: 'Tutup tanpa menyimpan', bahaya: true }))) return; ak = null; $('dlgAbsKelas').close(); loadKelas(kelasEl, kelasData && kelasData.kelas); };
  $('akX').onclick = akTutup;
  $('dlgAbsKelas').oncancel = e => { e.preventDefault(); akTutup(); };
  $('suratFile').onchange = async e => { // foto surat dikecilkan di browser, lalu dikirim
    const f = e.target.files[0]; if (!f || !suratTarget) return;
    toast('Mengunggah surat…');
    try {
      const u = await kecilkan(f);
      await api('uploadSuratKelas', { kelas: kelasData && kelasData.kelas, id: suratTarget.id, nis: suratTarget.nis, file: { name: f.name, data: u.split(',')[1] }, rid: newRid() });
      toast('Surat terkirim. Terima kasih.');
    } catch (err) { toast(err.message === 'gambar_rusak' ? 'Foto tidak bisa dibaca. Coba foto lain (JPG atau PNG).' : (err.message || 'Gagal mengunggah. Coba lagi.'), true); }
    if (ak && $('dlgAbsKelas').open) { // dialog absensi terbuka: hanya status surat yang disegarkan, centangan yang belum disimpan tetap
      try { const r = await api('absenKelasHari', { kelas: kelasData.kelas, tanggal: ak.tanggal }); ak.surat = r.surat || {}; segarkanAk(); } catch (err) { /* abaikan */ }
    } else loadKelas(kelasEl, kelasData && kelasData.kelas);
  };

  /* ---------------- Piket dan Atur kelas ---------------- */
  const HARI_ID = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];
  const muatUlangKelas = () => loadKelas(kelasEl, kelasData && kelasData.kelas);
  function bukaPiketJadwal() {
    const sis = kelasData.siswa || [];
    $('pjDaftar').innerHTML = sis.length ? sis.map((s, i) => `<div class="abrow"><span class="abnama"><span class="muted">${i + 1}</span> ${esc(s.nama)}</span>`
      + `<select data-nis="${esc(s.nis)}" style="width:auto;margin:0" aria-label="Hari piket ${esc(s.nama)}"><option value="0">Tidak piket</option>${[1, 2, 3, 4, 5, 6].map(x => `<option value="${x}"${s.hari === x ? ' selected' : ''}>${HARI_ID[x]}</option>`).join('')}</select></div>`).join('')
      : '<p class="muted" style="padding:12px">Belum ada siswa di kelas ini.</p>';
    $('pjErr').textContent = ''; $('dlgPiketJadwal').showModal();
  }
  $('pjX').onclick = $('pjBatal').onclick = () => $('dlgPiketJadwal').close();
  $('pjSimpan').onclick = async () => {
    const jadwal = {}; $('pjDaftar').querySelectorAll('select').forEach(s => { jadwal[s.dataset.nis] = Number(s.value); });
    $('pjSimpan').disabled = true; $('pjErr').textContent = '';
    try { await api('simpanPiket', { kelas: kelasData.kelas, jadwal }); $('dlgPiketJadwal').close(); toast('Jadwal piket tersimpan.'); muatUlangKelas(); }
    catch (e) { $('pjErr').textContent = e.message; }
    $('pjSimpan').disabled = false;
  };

  let pl = null;
  async function bukaPiketLapor(tanggal) {
    let r;
    try { r = await api('piketHari', { kelas: kelasData.kelas, tanggal }); } catch (e) { toast(e.message, true); return; }
    pl = { tanggal: r.tanggal, data: { ...r.data }, foto: r.foto || 0 };
    $('plTgl').value = r.tanggal; $('plTgl').max = hariIni(); $('plHari').textContent = r.namaHari; $('plKondisi').value = r.kondisi || ''; $('plCatatan').value = r.catatan || ''; $('plErr').textContent = '';
    $('plDaftar').innerHTML = r.anggota.length ? r.anggota.map(a => `<div class="abrow" data-nis="${esc(a.nis)}"><span class="abnama">${esc(a.nama)}</span>`
      + '<span class="abtns"><button class="abtn" type="button" data-s="H" data-v="ya">Ya</button><button class="abtn" type="button" data-s="A" data-v="tidak">Tidak</button></span></div>').join('')
      : `<p class="muted" style="padding:12px">Tidak ada yang dijadwalkan piket di hari ${esc(r.namaHari)}.</p>`;
    segarkanPl(); gambarFotoPl(); $('plFoto').value = ''; if (!$('dlgPiketLapor').open) $('dlgPiketLapor').showModal();
  }
  function segarkanPl() {
    $('plDaftar').querySelectorAll('.abrow').forEach(r => r.querySelectorAll('.abtn').forEach(b => { const on = pl.data[r.dataset.nis] === b.dataset.v; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); }));
  }
  $('plDaftar').onclick = e => {
    const b = e.target.closest('.abtn'); if (!b || !pl) return;
    const nis = b.closest('.abrow').dataset.nis;
    if (pl.data[nis] === b.dataset.v) delete pl.data[nis]; else pl.data[nis] = b.dataset.v;
    segarkanPl();
  };
  function gambarFotoPl() { // foto bukti yang sudah tersimpan: lihat atau hapus
    $('plFotoAda').innerHTML = Array.from({ length: pl.foto }, (_, n) => `<div class="row" style="margin-bottom:6px"><span>Foto ${n + 1}</span><span style="display:flex;gap:6px"><button class="ghost small" type="button" data-flihat="${n}">Lihat</button><button class="ghost small danger" type="button" data-fhapus="${n}">Hapus</button></span></div>`).join('');
  }
  $('plFotoAda').onclick = async e => {
    const b = e.target.closest('button'); if (!b || !pl) return;
    try {
      if (b.dataset.flihat !== undefined) {
        const r = await api('piketFoto', { kelas: kelasData.kelas, tanggal: pl.tanggal, nomor: Number(b.dataset.flihat) });
        $('srHead').textContent = 'Foto bukti piket'; $('srInfo').textContent = tglIndo(r.tanggal); $('srImg').src = r.dataUrl; $('dlgSurat').showModal();
      } else if (b.dataset.fhapus !== undefined) {
        if (!(await konfirmasi('Hapus foto ini?', { ya: 'Hapus', bahaya: true }))) return;
        const r = await api('piketFotoHapus', { kelas: kelasData.kelas, tanggal: pl.tanggal, nomor: Number(b.dataset.fhapus) });
        pl.foto = r.foto; gambarFotoPl(); toast('Foto dihapus.');
      }
    } catch (err) { toast(err.message, true); }
  };
  $('plFoto').onchange = () => { $('plErr').textContent = $('plFoto').files.length + pl.foto > 3 ? ERR.foto_terlalu_banyak : ''; };
  $('plTgl').onchange = () => { if ($('plTgl').value) bukaPiketLapor($('plTgl').value); };
  $('plX').onclick = $('plBatal').onclick = () => $('dlgPiketLapor').close();
  $('plSimpan').onclick = async () => {
    $('plSimpan').disabled = true; $('plErr').textContent = '';
    try {
      const files = [...$('plFoto').files];
      if (files.length + pl.foto > 3) { $('plErr').textContent = ERR.foto_terlalu_banyak; $('plSimpan').disabled = false; return; }
      const foto = []; for (const f of files) foto.push({ name: f.name, data: (await kecilkan(f)).split(',')[1] });
      await api('simpanPiketLapor', { kelas: kelasData.kelas, tanggal: pl.tanggal, data: pl.data, kondisi: $('plKondisi').value, catatan: $('plCatatan').value, foto });
      $('dlgPiketLapor').close(); toast('Catatan piket tersimpan.'); muatUlangKelas();
    } catch (e) { $('plErr').textContent = e.message === 'gambar_rusak' ? 'Foto tidak bisa dibaca. Coba foto lain (JPG atau PNG).' : e.message; }
    $('plSimpan').disabled = false;
  };

  let ml = null;
  async function bukaKeamananLapor(tanggal) {
    let r;
    try { r = await api('keamananHari', { kelas: kelasData.kelas, tanggal }); } catch (e) { toast(e.message, true); return; }
    ml = { tanggal: r.tanggal };
    $('mlTgl').value = r.tanggal; $('mlTgl').max = hariIni(); $('mlHari').textContent = r.namaHari;
    $('mlKondisi').value = r.kondisi || ''; $('mlCatatan').value = r.catatan || ''; $('mlErr').textContent = '';
    if (!$('dlgKeamananLapor').open) $('dlgKeamananLapor').showModal();
  }
  $('mlTgl').onchange = () => { if ($('mlTgl').value) bukaKeamananLapor($('mlTgl').value); };
  $('mlX').onclick = $('mlBatal').onclick = () => $('dlgKeamananLapor').close();
  $('mlSimpan').onclick = async () => {
    $('mlSimpan').disabled = true; $('mlErr').textContent = '';
    try {
      await api('simpanKeamananLapor', { kelas: kelasData.kelas, tanggal: ml.tanggal, kondisi: $('mlKondisi').value, catatan: $('mlCatatan').value });
      $('dlgKeamananLapor').close(); toast('Catatan keamanan tersimpan.'); muatUlangKelas();
    } catch (e) { $('mlErr').textContent = e.message; }
    $('mlSimpan').disabled = false;
  };

  const JAB_ATUR = [['ketua', 'Ketua kelas', 1], ['wakil', 'Wakil ketua', 1], ['sekretaris', 'Sekretaris', 3], ['bendahara', 'Bendahara', 2], ['kebersihan', 'Divisi kebersihan', 2], ['keamanan', 'Divisi keamanan', 2]];
  function bukaAturKelas() {
    const sis = kelasData.siswa || [], pn = kelasData.pengurusNis || {};
    $('atWali').value = kelasData.wali || '';
    $('atBody').innerHTML = JAB_ATUR.map(([j, nm, n]) => Array.from({ length: n }, (_, i) => {
      const cur = (pn[j] || [])[i] || '';
      return `<label for="at_${j}_${i}">${nm}${n > 1 ? ' ' + (i + 1) : ''}</label><select id="at_${j}_${i}" data-j="${j}"><option value="">(kosong)</option>`
        + sis.map(s => `<option value="${esc(s.nis)}"${s.nis === cur ? ' selected' : ''}>${esc(s.nama)}</option>`).join('') + '</select>';
    }).join('')).join('');
    $('atErr').textContent = ''; $('dlgAturKelas').showModal();
  }
  $('atX').onclick = $('atBatal').onclick = () => $('dlgAturKelas').close();
  $('atSimpan').onclick = async () => {
    const pengurus = {};
    $('atBody').querySelectorAll('select').forEach(s => { if (s.value) (pengurus[s.dataset.j] = pengurus[s.dataset.j] || []).push(s.value); });
    if (Object.values(pengurus).some(l => l.some((n, i) => l.indexOf(n) !== i))) { $('atErr').textContent = 'Satu orang tidak boleh dipilih dua kali di jabatan yang sama.'; return; }
    $('atSimpan').disabled = true; $('atErr').textContent = '';
    try { await api('aturKelas', { kelas: kelasData.kelas, wali: $('atWali').value, pengurus }); $('dlgAturKelas').close(); toast('Kelas diperbarui.'); muatUlangKelas(); }
    catch (e) { $('atErr').textContent = e.message; }
    $('atSimpan').disabled = false;
  };

  /* ---------------- Kas kelas ---------------- */
  let kk = null, kasBulanData = null, iuDet = null;
  const muatKas = async () => { kk = await api('kasKelola', { kelas: kelasData.kelas }); return kk; };
  async function lihatNota(id) { // nota boleh dilihat semua anggota kelas
    try {
      const r = await api('kasNota', { kelas: kelasData.kelas, id });
      $('srHead').textContent = 'Nota kas'; $('srInfo').textContent = `${tglIndo(r.tanggal)} · ${rp(r.jumlah)} · ${r.ket}`; $('srImg').src = r.dataUrl; $('dlgSurat').showModal();
    } catch (e) { toast(e.message, true); }
  }
  function pesanKas(r) {
    const L = [`*Laporan kas ${kelasData.kelas}*`, `Bulan ${r.bulan}`, '', `Saldo awal: ${rp(r.saldoAwal)}`, `Pemasukan iuran: ${rp(r.masukIuran)}`, `Pemasukan lain: ${rp(r.masukLain)}`, `Pengeluaran: ${rp(r.keluar)}`, `*Saldo akhir: ${rp(r.saldoAkhir)}*`];
    if (r.pengeluaran.length) { L.push('', '*Pengeluaran*'); r.pengeluaran.forEach(x => L.push(`- ${tglIndo(x.tanggal)} ${x.ket}: ${rp(x.jumlah)}`)); }
    r.iuran.forEach(i => L.push(`${i.judul}: ${i.lunas} dari ${i.jumlahSiswa} siswa lunas`));
    return L.join('\n');
  }
  async function lihatKasBulan() {
    const b = $('kasBln').value; if (!b) return;
    $('kasBulan').innerHTML = '<p class="muted">Memuat…</p>';
    try {
      const r = await api('kasLaporan', { kelas: kelasData.kelas, bulan: b }); kasBulanData = r;
      $('kasBulan').innerHTML = kasBulanHtml(r) + (kelasData.kas && kelasData.kas.izin ? '<div style="margin-top:10px"><button class="ghost small" type="button" data-kbagi="1">Bagikan ke WhatsApp</button></div>' : '');
    } catch (e) { $('kasBulan').innerHTML = ''; toast(e.message, true); }
  }

  // catat pemasukan lain / pengeluaran
  function updKtPreview() {
    const j = Number($('ktJumlah').value), keluar = $('ktJenis').value === 'keluar';
    $('ktKatWrap').hidden = !keluar;
    if (!isFinite(j) || j < 1) { $('ktPreview').textContent = ''; return; }
    const saldo = kelasData && kelasData.kas ? Number(kelasData.kas.saldo || 0) : null;
    const kurang = keluar && saldo !== null && j > saldo;
    $('ktPreview').innerHTML = `Terbaca: <strong>${rp(j)}</strong>` + (kurang ? ` · <span class="late">Melebihi saldo saat ini (${rp(saldo)}) — pastikan nominal benar.</span>` : '');
  }
  function bukaKasTrx() {
    $('ktJenis').value = 'keluar'; $('ktKat').value = 'ATK & Spidol'; $('ktTgl').value = hariIni(); $('ktTgl').max = hariIni();
    $('ktJumlah').value = ''; $('ktKet').value = ''; $('ktNota').value = ''; $('ktNotaPrev').hidden = true; $('ktNotaPrev').removeAttribute('src'); $('ktErr').textContent = '';
    updKtPreview(); $('dlgKasTrx').showModal(); $('ktJumlah').focus();
  }
  $('ktJenis').onchange = updKtPreview;
  $('ktJumlah').oninput = updKtPreview;
  $('ktChips').onclick = e => {
    const b = e.target.closest('[data-ktnom]'); if (!b) return;
    $('ktJumlah').value = (Number($('ktJumlah').value) || 0) + Number(b.dataset.ktnom);
    updKtPreview(); $('ktJumlah').focus();
  };
  $('ktNota').onchange = async e => {
    const f = e.target.files[0]; $('ktNotaPrev').hidden = true; if (!f) return;
    try { const u = await kecilkan(f); $('ktNotaPrev').src = u; $('ktNotaPrev').hidden = false; }
    catch (err) { e.target.value = ''; toast('Foto nota tidak bisa dibaca.', true); }
  };
  $('ktX').onclick = $('ktBatal').onclick = () => $('dlgKasTrx').close();
  $('ktSimpan').onclick = async () => {
    const jumlah = Number($('ktJumlah').value), rawKet = $('ktKet').value.trim(), f = $('ktNota').files[0];
    if (!Number.isInteger(jumlah) || jumlah < 1) { $('ktErr').textContent = ERR.jumlah_tidak_valid; return; }
    if (rawKet.length < 3) { $('ktErr').textContent = ERR.keterangan_kosong; return; }
    const kat = $('ktJenis').value === 'keluar' ? $('ktKat').value : '';
    const ket = kat && kat !== 'Lainnya' && !/^\[/.test(rawKet) ? `[${kat}] ${rawKet}`.slice(0, 120) : rawKet;
    $('ktSimpan').disabled = true; $('ktErr').textContent = '';
    try {
      const nota = f ? { name: f.name, data: (await kecilkan(f)).split(',')[1] } : null;
      await api('kasCatat', { kelas: kelasData.kelas, tanggal: $('ktTgl').value, jenis: $('ktJenis').value, jumlah, keterangan: ket, nota, rid: newRid() });
      $('dlgKasTrx').close(); toast('Transaksi tercatat.'); muatUlangKelas();
    } catch (e) { $('ktErr').textContent = e.message === 'gambar_rusak' ? 'Foto nota tidak bisa dibaca. Coba foto lain.' : e.message; }
    $('ktSimpan').disabled = false;
  };

  // iuran: 2 mode input -> (1) Per iuran (banyak siswa sekaligus + lunasi terlihat + total live) & (2) Per siswa (bayar rapel multi-iuran)
  let iuHanyaBelum = false, iuMode = 'iuran', iuSisList = [], iuSisAktif = null, iuSisTunggakOnly = false;
  function isiIuSel(pilih) { $('iuSel').innerHTML = kk.iuran.map(i => `<option value="${esc(i.id)}"${i.id === pilih ? ' selected' : ''}>${esc(i.judul)} · ${rp(i.nominal)}</option>`).join(''); }
  function updIuLiveTotal() {
    let n = 0, tot = 0;
    $('iuDaftar').querySelectorAll('input[data-nis]').forEach(i => { const v = Number(i.value); if (v > 0) { n++; tot += v; } });
    $('iuLiveTotal').textContent = n ? `Akan dicatat: ${n} siswa · Total ${rp(tot)}` : 'Isi nominal atau klik "Lunasi" pada siswa yang membayar.';
  }
  function updIuSisLiveTotal() {
    let n = 0, tot = 0;
    $('iuSisIuran').querySelectorAll('input[data-iuid]').forEach(i => { const v = Number(i.value); if (v > 0) { n++; tot += v; } });
    $('iuSisLiveTotal').textContent = n ? `Akan dicatat: ${n} iuran · Total ${rp(tot)}` : 'Isi nominal atau klik "Lunasi" untuk mencatat bayar rapel.';
  }
  function syncIuMode() {
    $('iuModeBar').querySelectorAll('[data-iumode]').forEach(b => b.className = (b.dataset.iumode === iuMode ? '' : 'ghost ') + 'small');
    $('iuModeIuran').hidden = iuMode !== 'iuran';
    $('iuModeSiswa').hidden = iuMode !== 'siswa';
    $('iuSimpan').hidden = (iuMode === 'iuran' && $('iuIsi').hidden) || (iuMode === 'siswa' && !iuSisAktif);
    $('iuErr').textContent = '';
  }
  function saringIuran() {
    const q = ($('iuCari').value || '').trim().toLowerCase();
    $('iuDaftar').querySelectorAll('.abrow').forEach(r => {
      const sembunyiCari = !!q && !(r.dataset.nama || '').includes(q);
      const sembunyiLunas = iuHanyaBelum && r.dataset.lunas === '1';
      r.hidden = sembunyiCari || sembunyiLunas;
    });
    $('iuBelumBtn').classList.toggle('ghost', !iuHanyaBelum);
    $('iuBelumBtn').setAttribute('aria-pressed', iuHanyaBelum ? 'true' : 'false');
  }
  async function muatDetailIuran() {
    if (!$('iuSel').value) { $('iuIsi').hidden = true; syncIuMode(); return; }
    try { iuDet = await api('kasIuranDetail', { kelas: kelasData.kelas, id: $('iuSel').value }); } catch (e) { $('iuErr').textContent = e.message; return; }
    const nom = iuDet.iuran.nominal;
    $('iuDaftar').innerHTML = iuDet.siswa.map((s, i) => `<div class="abrow" data-nama="${esc(String(s.nama).toLowerCase())}" data-lunas="${s.dibayar >= nom ? '1' : '0'}"><span class="abnama"><span class="muted">${i + 1}</span> ${esc(s.nama)} <span class="muted">· ${rp(s.dibayar)} / ${rp(nom)}</span></span>`
      + (s.dibayar >= nom ? '<span class="tag ok">Lunas</span>' : `<span style="display:flex;gap:6px;align-items:center"><input type="number" inputmode="numeric" min="1" max="${nom - s.dibayar}" data-nis="${esc(s.nis)}" placeholder="Bayar" aria-label="Bayar ${esc(s.nama)}" style="width:96px;margin:0"><button class="ghost small" type="button" data-lunasi="${esc(s.nis)}" data-sisa="${nom - s.dibayar}">Lunasi</button></span>`) + '</div>').join('');
    const ik = kk.iuran.find(i => i.id === iuDet.iuran.id);
    $('iuRingkas').textContent = ik ? `${ik.lunas} lunas, ${ik.kurang} kurang, ${ik.belum} belum · terkumpul ${rp(ik.terkumpul)} dari ${rp(ik.target)}` : '';
    $('iuIsi').hidden = false;
    saringIuran(); updIuLiveTotal(); syncIuMode();
  }
  function gambarSiswaIuranList() {
    const q = ($('iuSisCari').value || '').trim().toLowerCase();
    const list = iuSisList.filter(s => (!q || s.nama.toLowerCase().includes(q)) && (!iuSisTunggakOnly || s.sisa > 0));
    $('iuSisTunggakBtn').classList.toggle('ghost', !iuSisTunggakOnly);
    $('iuSisTunggakBtn').setAttribute('aria-pressed', iuSisTunggakOnly ? 'true' : 'false');
    $('iuSisDaftar').innerHTML = list.length ? list.map((s, i) => `<div class="abrow"><span class="abnama"><span class="muted">${i + 1}</span> ${esc(s.nama)}<div class="muted">${s.sisa > 0 ? `${s.belumCount} iuran belum lunas · kurang ${rp(s.sisa)}` : 'Semua iuran lunas'}</div></span>`
      + `<button class="${s.sisa > 0 ? '' : 'ghost '}small" type="button" data-pilsis="${esc(s.nis)}">${s.sisa > 0 ? 'Bayar' : 'Lihat'}</button></div>`).join('')
      : '<p class="muted" style="padding:12px">Tidak ada siswa yang cocok.</p>';
  }
  function bukaDetailSiswaIuran(nis) {
    const s = iuSisList.find(x => x.nis === nis); if (!s) return;
    iuSisAktif = s;
    $('iuSisListWrap').hidden = true; $('iuSisDetWrap').hidden = false;
    $('iuSisNama').textContent = s.nama;
    $('iuSisTgl').value = $('iuTgl').value || hariIni(); $('iuSisTgl').max = hariIni();
    $('iuSisRingkas').textContent = s.sisa > 0 ? `Total sudah dibayar ${rp(s.totalDibayar)} dari ${rp(s.totalTagihan)} · sisa tunggakan ${rp(s.sisa)}` : `Semua iuran sudah lunas (${rp(s.totalDibayar)}).`;
    $('iuSisIuran').innerHTML = s.rincian.length ? s.rincian.map(r => `<div class="abrow"><span class="abnama">${esc(r.judul)}<div class="muted">${rp(r.dibayar)} / ${rp(r.nominal)}</div></span>`
      + (r.sisa === 0 ? '<span class="tag ok">Lunas</span>' : `<span style="display:flex;gap:6px;align-items:center"><input type="number" inputmode="numeric" min="1" max="${r.sisa}" data-iuid="${esc(r.id)}" placeholder="Bayar" aria-label="Bayar ${esc(r.judul)}" style="width:96px;margin:0"><button class="ghost small" type="button" data-sislunasi="${esc(r.id)}" data-sisa="${r.sisa}">Lunasi</button></span>`) + '</div>').join('')
      : '<p class="muted" style="padding:12px">Belum ada iuran di kelas ini.</p>';
    updIuSisLiveTotal(); syncIuMode();
  }
  async function muatModeSiswa() {
    $('iuSisDaftar').innerHTML = '<p class="muted" style="padding:12px">Memuat data siswa…</p>';
    iuSisAktif = null; $('iuSisListWrap').hidden = false; $('iuSisDetWrap').hidden = true; syncIuMode();
    try { const r = await api('kasSiswaDetail', { kelas: kelasData.kelas }); iuSisList = r.siswa || []; gambarSiswaIuranList(); }
    catch (e) { $('iuSisDaftar').innerHTML = ''; $('iuErr').textContent = e.message; }
  }
  async function bukaIuran(pilihId) {
    try { await muatKas(); } catch (e) { toast(e.message, true); return; }
    iuMode = 'iuran'; iuSisAktif = null;
    isiIuSel(pilihId); $('iuErr').textContent = ''; $('iuCari').value = ''; iuHanyaBelum = false; $('iuTgl').value = hariIni(); $('iuTgl').max = hariIni();
    $('iuFormBaru').hidden = kk.iuran.length > 0; $('iuJudul').value = ''; $('iuNominal').value = ''; $('iuMinggu').value = '1';
    if (!$('dlgIuran').open) $('dlgIuran').showModal();
    syncIuMode(); await muatDetailIuran();
  }
  $('iuModeBar').onclick = e => {
    const b = e.target.closest('[data-iumode]'); if (!b || b.dataset.iumode === iuMode) return;
    iuMode = b.dataset.iumode; syncIuMode();
    if (iuMode === 'siswa') muatModeSiswa(); else muatDetailIuran();
  };
  $('iuNomChips').onclick = e => { const b = e.target.closest('[data-iunom]'); if (b) { $('iuNominal').value = b.dataset.iunom; $('iuNominal').focus(); } };
  $('iuCari').oninput = saringIuran;
  $('iuBelumBtn').onclick = () => { iuHanyaBelum = !iuHanyaBelum; saringIuran(); };
  $('iuLunasiSemua').onclick = () => {
    let n = 0;
    $('iuDaftar').querySelectorAll('.abrow').forEach(r => {
      if (r.hidden) return;
      const b = r.querySelector('[data-lunasi]'), inp = r.querySelector('input[data-nis]');
      if (b && inp) { inp.value = b.dataset.sisa; n++; }
    });
    updIuLiveTotal(); if (!n) toast('Tidak ada siswa belum lunas yang terlihat.');
  };
  $('iuKosongSemua').onclick = () => { $('iuDaftar').querySelectorAll('input[data-nis]').forEach(i => { i.value = ''; }); updIuLiveTotal(); };
  $('iuSalinBelum').onclick = async () => {
    if (!iuDet) return;
    const nom = iuDet.iuran.nominal, belum = iuDet.siswa.filter(s => s.dibayar < nom);
    if (!belum.length) return toast('Semua siswa sudah lunas.');
    const teks = `*Belum lunas: ${iuDet.iuran.judul}* (${rp(nom)})\nKelas ${kelasData.kelas}\n\n`
      + belum.map((s, i) => `${i + 1}. ${s.nama}` + (s.dibayar > 0 ? ` (kurang ${rp(nom - s.dibayar)})` : '')).join('\n');
    await salin(teks);
    toast(`${belum.length} nama belum lunas disalin.`);
  };
  $('iuSel').onchange = muatDetailIuran;
  $('iuBaru').onclick = () => { $('iuFormBaru').hidden = !$('iuFormBaru').hidden; if (!$('iuFormBaru').hidden) $('iuJudul').focus(); };
  $('iuBatalBaru').onclick = () => { $('iuFormBaru').hidden = true; };
  $('iuBuat').onclick = async () => {
    const judul = $('iuJudul').value.trim(), nominal = Number($('iuNominal').value), minggu = Number($('iuMinggu').value) || 1;
    if (!judul) { $('iuErr').textContent = ERR.judul_kosong; return; }
    if (!Number.isInteger(nominal) || nominal < 1) { $('iuErr').textContent = ERR.jumlah_tidak_valid; return; }
    $('iuBuat').disabled = true; $('iuErr').textContent = '';
    try {
      const r = await api('kasBuatIuran', { kelas: kelasData.kelas, judul, nominal, minggu });
      await muatKas(); isiIuSel(r.id); $('iuFormBaru').hidden = true; $('iuJudul').value = ''; $('iuNominal').value = ''; $('iuMinggu').value = '1';
      await muatDetailIuran(); toast(r.dibuat > 1 ? `${r.dibuat} iuran mingguan dibuat.` : 'Iuran dibuat.');
    } catch (e) { $('iuErr').textContent = e.message; }
    $('iuBuat').disabled = false;
  };
  $('iuDaftar').onclick = e => {
    const b = e.target.closest('[data-lunasi]'); if (!b) return;
    const inp = $('iuDaftar').querySelector(`input[data-nis="${CSS.escape(b.dataset.lunasi)}"]`);
    if (inp) { inp.value = inp.value === String(b.dataset.sisa) ? '' : b.dataset.sisa; updIuLiveTotal(); }
  };
  $('iuDaftar').oninput = updIuLiveTotal;
  $('iuDaftar').onkeydown = e => {
    if (e.key !== 'Enter' || !e.target.matches('input[data-nis]')) return;
    e.preventDefault();
    const all = [...$('iuDaftar').querySelectorAll('input[data-nis]')].filter(x => !x.closest('.abrow').hidden);
    const nx = all[all.indexOf(e.target) + 1]; if (nx) { nx.focus(); nx.select(); }
  };
  $('iuSisCari').oninput = gambarSiswaIuranList;
  $('iuSisTunggakBtn').onclick = () => { iuSisTunggakOnly = !iuSisTunggakOnly; gambarSiswaIuranList(); };
  $('iuSisDaftar').onclick = e => { const b = e.target.closest('[data-pilsis]'); if (b) bukaDetailSiswaIuran(b.dataset.pilsis); };
  $('iuSisBack').onclick = () => { iuSisAktif = null; $('iuSisDetWrap').hidden = true; $('iuSisListWrap').hidden = false; syncIuMode(); };
  $('iuSisLunasiAll').onclick = () => {
    $('iuSisIuran').querySelectorAll('[data-sislunasi]').forEach(b => {
      const inp = $('iuSisIuran').querySelector(`input[data-iuid="${CSS.escape(b.dataset.sislunasi)}"]`);
      if (inp) inp.value = b.dataset.sisa;
    });
    updIuSisLiveTotal();
  };
  $('iuSisIuran').onclick = e => {
    const b = e.target.closest('[data-sislunasi]'); if (!b) return;
    const inp = $('iuSisIuran').querySelector(`input[data-iuid="${CSS.escape(b.dataset.sislunasi)}"]`);
    if (inp) { inp.value = inp.value === String(b.dataset.sisa) ? '' : b.dataset.sisa; updIuSisLiveTotal(); }
  };
  $('iuSisIuran').oninput = updIuSisLiveTotal;
  $('iuX').onclick = $('iuTutup').onclick = () => { $('dlgIuran').close(); muatUlangKelas(); };
  $('iuSimpan').onclick = async () => {
    $('iuErr').textContent = '';
    if (iuMode === 'siswa') {
      if (!iuSisAktif) return;
      const items = [];
      $('iuSisIuran').querySelectorAll('input[data-iuid]').forEach(i => { if (i.value) items.push({ id: i.dataset.iuid, jumlah: Number(i.value) }); });
      if (!items.length) { $('iuErr').textContent = 'Isi jumlah pembayaran minimal satu iuran.'; return; }
      $('iuSimpan').disabled = true;
      try {
        const r = await api('kasBayarSiswa', { kelas: kelasData.kelas, nis: iuSisAktif.nis, tanggal: $('iuSisTgl').value, items, rid: newRid() });
        toast(`${iuSisAktif.nama}: ${r.jumlah} iuran tercatat (${rp(r.total)}).`);
        const nisKeep = iuSisAktif.nis;
        const fresh = await api('kasSiswaDetail', { kelas: kelasData.kelas });
        iuSisList = fresh.siswa || []; gambarSiswaIuranList(); bukaDetailSiswaIuran(nisKeep);
      } catch (e) { $('iuErr').textContent = e.message; }
      $('iuSimpan').disabled = false;
      return;
    }
    const bayar = {}; $('iuDaftar').querySelectorAll('input[data-nis]').forEach(i => { if (i.value) bayar[i.dataset.nis] = Number(i.value); });
    if (!Object.keys(bayar).length) { $('iuErr').textContent = 'Isi jumlah pembayaran minimal satu siswa.'; return; }
    $('iuSimpan').disabled = true;
    try {
      const r = await api('kasBayarIuran', { kelas: kelasData.kelas, id: iuDet.iuran.id, tanggal: $('iuTgl').value, bayar, rid: newRid() });
      toast(`${r.jumlah} pembayaran tercatat (${rp(r.total)}).`); const pilih = iuDet.iuran.id; await muatKas(); isiIuSel(pilih); await muatDetailIuran();
    } catch (e) { $('iuErr').textContent = e.message; }
    $('iuSimpan').disabled = false;
  };

  // riwayat transaksi, pembatalan, dan cek saldo fisik
  function gambarRiwayat() {
    const c = kk.cek[0];
    $('rwSaldo').innerHTML = `Saldo di aplikasi: <strong>${rp(kk.saldo)}</strong>` + (c ? ` · cek terakhir ${esc(tglIndo(c.tanggal))}: ${c.selisih === 0 ? 'cocok' : 'selisih ' + rp(c.selisih)}` : '');
    const fl = $('rwFilter') ? $('rwFilter').value : 'semua', q = ($('rwCari') ? $('rwCari').value : '').trim().toLowerCase();
    const list = kk.riwayat.filter(x => {
      if (fl === 'keluar' && !(x.jenis === 'keluar' && !x.batal)) return false;
      if (fl === 'lain' && !(x.jenis === 'masuk' && !x.isIuran && !x.batal)) return false;
      if (fl === 'iuran' && !x.isIuran) return false;
      if (fl === 'batal' && !x.batal) return false;
      if (q && !(String(x.ket + ' ' + x.siswa + ' ' + x.iuran).toLowerCase().includes(q))) return false;
      return true;
    });
    $('rwDaftar').innerHTML = list.length ? list.map(x => {
      const label = x.iuran ? `${esc(x.iuran)}: ${esc(x.siswa)}` : esc(x.ket), isi = `${esc(tglIndo(x.tanggal))} · ${x.jenis === 'masuk' ? '+' : '−'}${rp(x.jumlah)} · ${label}`;
      return `<div class="abrow" data-id="${esc(x.id)}"><span class="abnama" style="flex:1;min-width:0">${x.batal ? `<s>${isi}</s>` : isi}<div class="muted">${x.batal ? 'Dibatalkan: ' + esc(x.alasan) : 'Dicatat ' + (x.oleh ? esc(x.oleh) : 'guru')}</div>${x.batal || x.iuran ? '' : vTag('kas', x.id) + vAlasan('kas', x.id)}</span>`
        + `<span style="display:flex;gap:6px">${x.adaNota ? `<button class="ghost small" type="button" data-nota="${esc(x.id)}">Nota</button>` : ''}${x.batal ? '' : `<button class="ghost small danger" type="button" data-batal="${esc(x.id)}">Batalkan</button>`}</span></div>`;
    }).join('') : '<p class="muted" style="padding:12px">Tidak ada transaksi yang cocok.</p>';
  }
  if ($('rwFilter')) $('rwFilter').onchange = gambarRiwayat;
  if ($('rwCari')) $('rwCari').oninput = gambarRiwayat;
  async function bukaKasRiwayat() {
    try { await muatKas(); } catch (e) { toast(e.message, true); return; }
    if ($('rwFilter')) $('rwFilter').value = 'semua'; if ($('rwCari')) $('rwCari').value = '';
    gambarRiwayat(); $('rwFisik').value = ''; $('rwKet').value = ''; $('rwCekHasil').textContent = ''; if (!$('dlgKasRiwayat').open) $('dlgKasRiwayat').showModal();
  }
  $('rwX').onclick = $('rwTutup').onclick = () => { $('dlgKasRiwayat').close(); muatUlangKelas(); };
  $('rwDaftar').onclick = async e => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.dataset.nota) return lihatNota(b.dataset.nota);
    if (b.dataset.batal) {
      const alasan = await mintaTeks('Batalkan transaksi', 'Alasan pembatalan (wajib, tercatat di riwayat)', { wajib: true, ya: 'Batalkan transaksi', bahaya: true }); if (!alasan) return;
      b.disabled = true;
      try { await api('kasBatal', { kelas: kelasData.kelas, id: b.dataset.batal, alasan }); toast('Transaksi dibatalkan.'); await muatKas(); gambarRiwayat(); }
      catch (err) { toast(err.message, true); b.disabled = false; }
    }
  };
  $('rwCek').onclick = async () => {
    const fisik = Number($('rwFisik').value);
    if ($('rwFisik').value === '' || !Number.isInteger(fisik) || fisik < 0) { $('rwCekHasil').textContent = ERR.jumlah_tidak_valid; return; }
    $('rwCek').disabled = true;
    try {
      const r = await api('kasCek', { kelas: kelasData.kelas, tanggal: hariIni(), fisik, catatan: $('rwKet').value });
      $('rwCekHasil').innerHTML = r.cocok ? '<span class="tag">Cocok</span> Uang fisik sama dengan saldo catatan.' : `<span class="late">Selisih ${rp(r.selisih)}</span> (uang fisik ${rp(fisik)}, saldo catatan ${rp(r.catatan)}). ${r.selisih < 0 ? 'Uang fisik kurang.' : 'Uang fisik lebih.'} Cek lagi transaksi yang mungkin belum dicatat.`;
      await muatKas(); gambarRiwayat();
    } catch (e) { $('rwCekHasil').textContent = e.message; }
    $('rwCek').disabled = false;
  };

  /* ---------------- Laporan kelas terpadu (mingguan / bulanan) ---------------- */
  // Boleh dibaca semua anggota kelas: hanya angka agregat, tanpa nama siswa yang absen, belum bayar, atau tidak piket.
  let lapState = { mode: 'minggu', tanggal: hariIni(), bulan: hariIni().slice(0, 7), kelas: undefined }, lapData = null, lapEl = 'sLapKelasBody';
  const pc = n => (n === null || n === undefined ? '–' : n + '%');
  const bar = n => `<div style="height:8px;background:var(--line);border-radius:4px;overflow:hidden" role="img" aria-label="${n}%"><div style="height:8px;width:${Math.max(0, Math.min(100, n))}%;background:var(--ok)"></div></div>`;
  const angka = (n, l, hot) => `<div class="panel stat${hot ? ' hot' : ''}" style="margin:0"><div class="n">${n}</div><div class="l">${l}</div></div>`;
  const lapJudul = r => r.mode === 'bulan' ? new Date(r.bulan + '-01T12:00:00+07:00').toLocaleDateString('id-ID', { timeZone: 'Asia/Jakarta', month: 'long', year: 'numeric' }) : `${tglPendek(r.dari)} – ${tglPendek(r.sampai)} ${r.sampai.slice(0, 4)}`;
  const pctDari = (a, b) => (b ? Math.round(a / b * 100) : 0);
  function lapHtml(r) {
    const a = r.absensi, p = r.piket, k = r.kas, grid = x => `<div class="stats" style="margin:10px 0">${x}</div>`;
    const kontrol = `<div class="row"><h1 style="margin:0">Laporan ${esc(r.kelas)}</h1><button class="ghost small" type="button" data-lback="1">← Kembali</button></div>`
      + `<div class="sum" style="margin-top:10px"><button class="small${r.mode === 'minggu' ? '' : ' ghost'}" type="button" data-lmode="minggu">Mingguan</button><button class="small${r.mode === 'bulan' ? '' : ' ghost'}" type="button" data-lmode="bulan">Bulanan</button></div>`
      + `<div class="row" style="margin:6px 0 12px"><button class="ghost small" type="button" data-lgeser="-1">‹ Sebelumnya</button><strong>${esc(lapJudul(r))}</strong><button class="ghost small" type="button" data-lgeser="1"${r.sampai >= hariIni() ? ' disabled' : ''}>Berikutnya ›</button></div>`
      + '<div style="display:flex;gap:6px;flex-wrap:wrap;margin-bottom:6px"><button class="ghost small" type="button" data-lbagi="1">Bagikan ke WhatsApp</button><button class="ghost small" type="button" data-lcetak="1">Cetak</button></div>';
    const hadir = `<div class="panel"><h2>Kehadiran kelas</h2>${grid(angka(pc(a.persen), 'rata-rata hadir', true) + angka(a.S, 'sakit') + angka(a.I, 'izin') + angka(a.A, 'alpa'))}`
      + (a.hari.length ? a.hari.map(x => { const n = pctDari(x.H, x.total); return `<div class="item"><div class="grow"><div class="muted">${esc(tglPendek(x.tanggal))}</div>${bar(n)}</div><strong>${n}%</strong></div>`; }).join('') : '<p class="muted">Belum ada absensi harian di periode ini.</p>')
      + (a.saya ? `<div class="muted" style="margin-top:8px"><strong>Kehadiranmu:</strong> hadir ${a.saya.H}, sakit ${a.saya.S}, izin ${a.saya.I}, alpa ${a.saya.A}</div>` : '') + '</div>';
    const piket = `<div class="panel"><h2>Piket</h2>${p.catatan ? grid(angka(pc(p.persen), 'piket terlaksana', true) + angka(p.kondisi.bersih, 'kelas bersih') + angka(p.kondisi.cukup, 'cukup') + angka(p.kondisi.kotor, 'kotor')) + (p.foto ? `<div class="muted">${p.foto} foto bukti kelas terlampir</div>` : '') : '<p class="muted">Belum ada catatan piket di periode ini.</p>'}`
      + (p.saya ? `<div class="muted"><strong>Piketmu:</strong> ${p.saya.hari ? 'hari ' + esc(p.saya.nama) : 'belum terjadwal'}${p.saya.tercatat ? `, tercatat ${p.saya.tercatat} kali, terlaksana ${p.saya.ya}` : ''}</div>` : '') + '</div>';
    const kas = `<div class="panel"><h2>Kas kelas</h2>${grid(angka(rp(k.saldoAkhir), 'saldo akhir', true) + angka(rp(k.masuk), 'masuk') + angka(rp(k.keluar), 'keluar'))}`
      + (k.pengeluaran.length ? '<h3 style="margin:10px 0 4px">Pengeluaran</h3>' + k.pengeluaran.map(x => item(esc(tglPendek(x.tanggal)), esc(x.ket), '', `<strong>${rp(x.jumlah)}</strong>`)).join('') : '')
      + (k.iuran.length ? '<h3 style="margin:10px 0 4px">Iuran</h3>' + k.iuran.map(i => item(esc(i.judul), `${i.lunas} dari ${i.jumlahSiswa} siswa lunas`, bar(pctDari(i.terkumpul, i.nominal * i.jumlahSiswa)) + `<div class="muted">Terkumpul ${rp(i.terkumpul)} dari ${rp(i.nominal * i.jumlahSiswa)}</div>`, '')).join('') : '')
      + (k.saya && k.saya.length ? '<div class="muted" style="margin-top:8px"><strong>Iuranmu:</strong> ' + k.saya.map(i => `${esc(i.judul)}: ${i.status === 'lunas' ? 'lunas' : i.status === 'kurang' ? 'kurang ' + rp(i.nominal - i.dibayar) : 'belum bayar'}`).join(' · ') + '</div>' : '') + '</div>';
    const tugas = `<div class="panel"><h2>Tugas yang jatuh tempo</h2>` + (r.tugas.length ? r.tugas.map(t => item(esc(t.mapel), esc(t.judul), bar(pctDari(t.kumpul, t.total)) + `<div class="muted">${t.kumpul} dari ${t.total} siswa sudah mengumpulkan · deadline ${esc(fmt(t.deadline))}</div>`,
      t.saya ? `<span class="tag ${t.saya === 'sudah' ? 'ok' : t.saya === 'terlambat' ? 'warn' : 'bad'}">${t.saya === 'sudah' ? 'Sudah' : t.saya === 'terlambat' ? 'Terlambat' : 'Belum'}</span>` : '')).join('') : '<p class="muted">Tidak ada tugas yang jatuh tempo di periode ini.</p>') + '</div>';
    const info = r.info.length ? `<div class="panel"><h2>Info kelas</h2>${r.info.map(i => `<div class="muted">${esc(tglPendek(i.tanggal))} · ${esc(i.judul)}</div>`).join('')}</div>` : '';
    return kontrol + hadir + piket + kas + tugas + info;
  }
  function pesanLapKelas(r) {
    const a = r.absensi, p = r.piket, k = r.kas;
    const L = [`*Laporan ${r.kelas}*`, lapJudul(r), '', '*Kehadiran*', a.total ? `Rata-rata hadir ${pc(a.persen)} (${a.hari.length} hari tercatat: sakit ${a.S}, izin ${a.I}, alpa ${a.A})` : 'Belum ada absensi harian.',
      '', '*Piket*', p.catatan ? `Terlaksana ${pc(p.persen)}. Kondisi kelas: bersih ${p.kondisi.bersih}, cukup ${p.kondisi.cukup}, kotor ${p.kondisi.kotor}` : 'Belum ada catatan piket.',
      '', '*Kas*', `Saldo awal ${rp(k.saldoAwal)}, masuk ${rp(k.masuk)}, keluar ${rp(k.keluar)}, saldo akhir ${rp(k.saldoAkhir)}`];
    k.pengeluaran.forEach(x => L.push(`- ${tglPendek(x.tanggal)} ${x.ket}: ${rp(x.jumlah)}`));
    k.iuran.forEach(i => L.push(`${i.judul}: ${i.lunas} dari ${i.jumlahSiswa} siswa lunas`));
    if (r.tugas.length) { L.push('', '*Tugas*'); r.tugas.forEach(t => L.push(`- ${t.judul} (${t.mapel}): ${t.kumpul} dari ${t.total} sudah mengumpulkan`)); }
    L.push('', 'Detail lengkap: ' + appUrl());
    return L.join('\n');
  }
  async function loadLapKelas(elId) {
    const el = $(elId); lapEl = elId; el.innerHTML = skBerisi(skPanel(3));
    try { lapData = await api('laporanKelas', { kelas: lapState.kelas, mode: lapState.mode, tanggal: lapState.tanggal, bulan: lapState.bulan }); el.innerHTML = lapHtml(lapData); }
    catch (e) { el.innerHTML = galat(e.message || 'Coba lagi sebentar.', 'lap'); }
  }
  function bukaLapKelas(preset) {
    if (me.role === 'admin' || me.role === 'wali') {
      lbKelasAuto = kelasData ? kelasData.kelas : '';
      lbPresetAuto = typeof preset === 'string' ? preset : '';
      lbMode = 'bulan';
      return goAdmin('pLapor');
    }
    lapState.kelas = undefined;
    lapState.mode = 'bulan';
    goSiswa('sLapKelas');
  }
  function lapGeser(arah) {
    if (lapState.mode === 'bulan') { const [y, m] = lapState.bulan.split('-').map(Number), d = new Date(Date.UTC(y, m - 1 + arah, 1)); lapState.bulan = d.toISOString().slice(0, 7); }
    else lapState.tanggal = new Date(new Date(lapState.tanggal + 'T12:00:00+07:00').getTime() + arah * 7 * 864e5).toLocaleDateString('sv-SE', { timeZone: 'Asia/Jakarta' });
  }
  function lapKlik(e) {
    const b = e.target.closest('button'); if (!b) return;
    const d = b.dataset;
    if (d.retry === 'lap') return loadLapKelas(lapEl);
    if (d.lmode) { lapState.mode = d.lmode; return loadLapKelas(lapEl); }
    if (d.lgeser) { lapGeser(Number(d.lgeser)); return loadLapKelas(lapEl); }
    if (d.lbagi && lapData) return bagikan('Laporan ' + lapData.kelas, pesanLapKelas(lapData));
    if (d.lcetak) return window.print();
    if (d.lback) return me.role === 'admin' ? goAdmin('pKelas') : goSiswa('sKelas');
  }
  $('sLapKelasBody').onclick = lapKlik;

  /* ---------------- Class briefing (teks harian untuk WhatsApp channel kelas) dan jadwal pelajaran ---------------- */
  const KECIL = { a: 'ᴀ', b: 'ʙ', c: 'ᴄ', d: 'ᴅ', e: 'ᴇ', f: 'ꜰ', g: 'ɢ', h: 'ʜ', i: 'ɪ', j: 'ᴊ', k: 'ᴋ', l: 'ʟ', m: 'ᴍ', n: 'ɴ', o: 'ᴏ', p: 'ᴘ', q: 'ǫ', r: 'ʀ', s: 'ꜱ', t: 'ᴛ', u: 'ᴜ', v: 'ᴠ', w: 'ᴡ', x: 'x', y: 'ʏ', z: 'ᴢ' };
  const kecil = s => String(s).toLowerCase().replace(/[a-z]/g, c => KECIL[c]); // huruf kapital kecil untuk judul bagian
  const jamTitik = j => String(j).replace(':', '.');
  const barisTeks = t => String(t || '').split('\n').map(x => x.trim()).filter(Boolean);
  function pesanBriefing(r, denganTugas) {
    const tgl = new Date(r.tanggal + 'T12:00:00+07:00').toLocaleDateString('id-ID', { timeZone: 'Asia/Jakarta', day: 'numeric', month: 'long', year: 'numeric' });
    const L = [`✨🎀 ${kecil('class briefing')} 🎀✨`, '', `🎀 ${r.namaHari} ${tgl}`, `][ ${r.kode} ][`, ''];
    if (r.seragam) L.push(`👔 ${kecil('uniform')}`, r.seragam, '');
    L.push(`📚 ${kecil('subject & schedule')}`);
    if (r.jadwal.length) r.jadwal.forEach(j => L.push(`${jamTitik(j.mulai)} - ${jamTitik(j.selesai)} : ${j.mapel}`)); else L.push('Tidak ada jadwal pelajaran');
    const tugas = barisTeks(r.pr);
    if (denganTugas) r.tugas.forEach(t => tugas.push(`${t.mapel} : ${t.judul} (deadline ${t.kapan} ${jamTitik(t.jam)})`));
    L.push('', `📝 ${kecil('tasks & homework')}`, ...(tugas.length ? tugas : ['Tidak ada']));
    L.push('', `🧹 ${kecil('clean the class!')}`, ...(r.piket.length ? r.piket.map(n => `・${n}`) : ['Tidak ada jadwal piket']));
    const ing = barisTeks(r.pengingat);
    if (ing.length) L.push('', `📌 ${kecil('reminder')}`, ...ing);
    if (r.penutup) L.push('', r.penutup);
    return L.join('\n');
  }
  async function briefingCepat() { // satu tombol: briefing hari ini langsung muncul, tinggal salin
    try { const r = await api('briefingHari', { kelas: kelasData.kelas }); bagikan('Class briefing', pesanBriefing(r, true)); }
    catch (e) { toast(e.message, true); }
  }
  async function muatCatatan() {
    $('bfErr').textContent = '';
    try {
      const r = await api('briefingHari', { kelas: kelasData.kelas, tanggal: $('bfTgl').value });
      $('bfPr').value = r.pr; $('bfIng').value = r.pengingat;
      $('bfInfo').textContent = `${r.namaHari}: ${r.jadwal.length} jam pelajaran, ${r.piket.length} orang piket, ${r.tugas.length} tugas dari aplikasi`;
    } catch (e) { $('bfErr').textContent = e.message; }
  }
  async function bukaBriefing() {
    $('bfTgl').value = hariIni(); $('bfTugas').checked = true; $('bfErr').textContent = '';
    $('dlgBriefing').showModal(); await muatCatatan();
  }
  $('bfX').onclick = $('bfBatal').onclick = () => $('dlgBriefing').close();
  $('bfTgl').onchange = () => { if ($('bfTgl').value) muatCatatan(); };
  const simpanCatatan = () => api('simpanCatatanHarian', { kelas: kelasData.kelas, tanggal: $('bfTgl').value, pr: $('bfPr').value, pengingat: $('bfIng').value });
  $('bfSimpan').onclick = async () => {
    if (!$('bfTgl').value) { $('bfErr').textContent = 'Pilih tanggalnya dulu.'; return; }
    try { await simpanCatatan(); toast('Catatan tersimpan.'); } catch (e) { $('bfErr').textContent = e.message; }
  };
  $('bfBuat').onclick = async () => {
    const tgl = $('bfTgl').value, denganTugas = $('bfTugas').checked;
    if (!tgl) { $('bfErr').textContent = 'Pilih tanggalnya dulu.'; return; }
    $('bfBuat').disabled = true; $('bfErr').textContent = '';
    try { await simpanCatatan(); const r = await api('briefingHari', { kelas: kelasData.kelas, tanggal: tgl }); $('dlgBriefing').close(); bagikan('Class briefing', pesanBriefing(r, denganTugas)); }
    catch (e) { $('bfErr').textContent = e.message; }
    $('bfBuat').disabled = false;
  };

  // editor jadwal pelajaran: satu hari sekali
  let jw = null;
  const jwData = hari => kelasData.jadwal.hari.find(x => x.hari === hari);
  function jwTambahBaris(b) {
    const d = document.createElement('div'); d.className = 'jwrow'; d.style.cssText = 'display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr) auto;gap:6px;align-items:center;margin-bottom:10px';
    d.innerHTML = `<input type="time" class="jwm" aria-label="Jam mulai" style="min-width:0;margin:0"><input type="time" class="jws" aria-label="Jam selesai" style="min-width:0;margin:0">`
      + '<input class="jwp" list="jwSaran" maxlength="40" placeholder="Nama mapel" aria-label="Nama mapel" style="grid-column:1/-1;min-width:0;margin:0"><button class="ghost small jwx" type="button" aria-label="Hapus baris" style="grid-column:3;grid-row:1">✕</button>';
    d.querySelector('.jwm').value = b ? b.mulai : ''; d.querySelector('.jws').value = b ? b.selesai : ''; d.querySelector('.jwp').value = b ? b.mapel : '';
    $('jwBaris').appendChild(d);
  }
  const jwBaris = () => [...$('jwBaris').querySelectorAll('.jwrow')].map(r => ({ mulai: r.querySelector('.jwm').value, selesai: r.querySelector('.jws').value, mapel: r.querySelector('.jwp').value.trim() }))
    .filter(b => b.mulai || b.selesai || b.mapel); // baris yang benar-benar kosong dilewati
  const jwKeadaan = () => JSON.stringify({ s: $('jwSeragam').value.trim(), p: $('jwPenutup').value.trim(), b: jwBaris() });
  function jwIsi(hari) {
    jw = { hari }; const x = jwData(hari);
    $('jwHari').innerHTML = [1, 2, 3, 4, 5, 6].map(n => `<option value="${n}"${n === hari ? ' selected' : ''}>${HARI_ID[n]}</option>`).join('');
    $('jwSalin').innerHTML = [1, 2, 3, 4, 5, 6].filter(n => n !== hari).map(n => `<option value="${n}">${HARI_ID[n]}</option>`).join('');
    $('jwSeragam').value = x.seragam; $('jwPenutup').value = kelasData.jadwal.penutup || '';
    $('jwBaris').innerHTML = ''; x.baris.forEach(jwTambahBaris); if (!x.baris.length) jwTambahBaris();
    $('jwSaran').innerHTML = [...new Set(kelasData.jadwal.hari.flatMap(d => d.baris.map(b => b.mapel)))].map(m => `<option value="${esc(m)}">`).join('');
    $('jwErr').textContent = ''; jw.awal = jwKeadaan();
  }
  function bukaJadwal() { const h = new Date(hariIni() + 'T12:00:00+07:00').getUTCDay(); jwIsi(h >= 1 ? h : 1); $('dlgJadwal').showModal(); }
  $('jwX').onclick = $('jwTutup').onclick = async () => { if (jw && jwKeadaan() !== jw.awal && !(await konfirmasi('Perubahan belum disimpan. Tutup?', { ya: 'Tutup tanpa menyimpan', bahaya: true }))) return; $('dlgJadwal').close(); };
  $('jwHari').onchange = async () => {
    if (jwKeadaan() !== jw.awal && !(await konfirmasi('Perubahan hari ini belum disimpan. Pindah hari?', { ya: 'Pindah tanpa menyimpan' }))) { $('jwHari').value = jw.hari; return; }
    jwIsi(Number($('jwHari').value));
  };
  $('jwTambah').onclick = () => { if ($('jwBaris').children.length < 15) jwTambahBaris(); };
  $('jwBaris').onclick = e => { const b = e.target.closest('.jwx'); if (b) b.closest('.jwrow').remove(); };
  $('jwSalinBtn').onclick = () => { const x = jwData(Number($('jwSalin').value)); if (!x) return; $('jwBaris').innerHTML = ''; x.baris.forEach(jwTambahBaris); if (!x.baris.length) jwTambahBaris(); $('jwSeragam').value = x.seragam; };
  $('jwSimpan').onclick = async () => {
    $('jwSimpan').disabled = true; $('jwErr').textContent = '';
    try {
      await api('simpanJadwalHari', { kelas: kelasData.kelas, hari: jw.hari, baris: jwBaris(), seragam: $('jwSeragam').value, penutup: $('jwPenutup').value });
      toast(`Jadwal ${HARI_ID[jw.hari]} tersimpan.`); await muatUlangKelas(); jwIsi(jw.hari);
    } catch (e) { $('jwErr').textContent = e.message; }
    $('jwSimpan').disabled = false;
  };

  // baca jadwal dari foto (hasilnya usulan: diperiksa dulu, baru diterapkan)
  function jfParse(teks) {
    const baris = [], salah = [];
    String(teks || '').split('\n').map(x => x.trim()).filter(Boolean).forEach(l => {
      const m = l.match(/^(\d{1,2}[:.]\d{2})\s*[-–—]\s*(\d{1,2}[:.]\d{2})\s+(.+)$/);
      if (m) baris.push({ mulai: m[1].replace('.', ':'), selesai: m[2].replace('.', ':'), mapel: m[3].trim() }); else salah.push(l);
    });
    return { baris, salah };
  }
  // Jadwal bernomor jam (tanpa jam): server mengembalikan baris dengan jpMulai/jpSelesai. Waktunya diisi lewat tabel jam, dihitung ulang di sini tanpa memanggil AI lagi.
  let jfData = null;
  const JF_JAM_MAKS = 12;
  let jfJamS = { sk: {}, jm: {}, sb: {}, ist: {} }, jfG = 'sk', jfMentah = [];
  function jfJamTampil() {
    $('jfJam').innerHTML = Array.from({ length: JF_JAM_MAKS }, (_, i) => i + 1).map(n => `<div style="display:grid;grid-template-columns:3.2rem minmax(0,1fr) minmax(0,1fr);gap:6px;align-items:center;margin-bottom:6px"><span class="muted">Jam ${n}</span><input type="time" style="min-width:0;width:100%;padding-left:8px;padding-right:8px" data-jn="${n}" data-p="0" value="${esc((jfJamS[jfG][n] || [])[0] || '')}" aria-label="Jam ke-${n} mulai"><input type="time" style="min-width:0;width:100%;padding-left:8px;padding-right:8px" data-jn="${n}" data-p="1" value="${esc((jfJamS[jfG][n] || [])[1] || '')}" aria-label="Jam ke-${n} selesai"></div>`).join('');
    $('jfGrup').querySelectorAll('[data-jg]').forEach(b => b.className = (b.dataset.jg === jfG ? '' : 'ghost ') + 'small');
    const x = jfJamS.ist[jfG] || {};
    $('jfIstK').innerHTML = '<option value="">Tanpa istirahat</option>' + Array.from({ length: JF_JAM_MAKS - 1 }, (_, i) => i + 1).map(n => `<option value="${n}"${Number(x.setelah) === n ? ' selected' : ''}>Setelah jam ke-${n}</option>`).join('');
    $('jfIstM').value = x.mulai || ''; $('jfIstS').value = x.selesai || '';
  }
  function jfJamBaca() { // simpan isian layar ke state hari yang sedang tampil
    const t = {}; $('jfJam').querySelectorAll('input[data-jn]').forEach(i => { (t[i.dataset.jn] = t[i.dataset.jn] || ['', ''])[Number(i.dataset.p)] = i.value; });
    jfJamS[jfG] = t; jfJamS.ist[jfG] = { setelah: $('jfIstK').value, mulai: $('jfIstM').value, selesai: $('jfIstS').value };
  }
  function jfJamIsi(jam) {
    jam = jam || {}; const sk = {}; Object.keys(jam).forEach(k => { if (/^\d+$/.test(k)) sk[k] = jam[k]; });
    jfJamS = { sk: sk, jm: jam.jm || {}, sb: jam.sb || {}, ist: Object.assign({}, jam.ist) }; jfJamTampil();
  }
  $('jfGrup').onclick = e => { const b = e.target.closest('[data-jg]'); if (!b || b.dataset.jg === jfG) return; jfJamBaca(); jfG = b.dataset.jg; jfJamTampil(); };
  const jfTanpaJam = () => (jfData || []).reduce((t, x) => t + x.baris.filter(b => !b.mulai).length, 0);
  function jfRender() {
    $('jfHari').innerHTML = jfData.map(x => { const tak = x.baris.filter(b => !b.mulai).length, ada = x.baris.length - tak;
      return `<div class="jfd" data-h="${x.hari}" style="margin-bottom:10px"><label style="display:flex;gap:8px;align-items:center;font-weight:600;margin:0 0 4px"><input type="checkbox" class="jfc" style="width:auto;margin:0"${ada ? ' checked' : ''}> ${HARI_ID[x.hari]}</label>`
        + `<textarea class="jft" rows="${Math.max(3, ada + 1)}" aria-label="Jadwal ${HARI_ID[x.hari]}" style="min-height:4rem">${esc(x.baris.filter(b => b.mulai).map(b => `${b.mulai}-${b.selesai} ${b.mapel}`).join('\n'))}</textarea>`
        + (tak ? `<div class="late" style="font-size:.85rem">${tak} jam pelajaran belum ada waktunya: ${esc(x.baris.filter(b => !b.mulai).map(b => `${b.mapel} (jam ke-${b.jpMulai === b.jpSelesai ? b.jpMulai : b.jpMulai + '–' + b.jpSelesai})`).join(', '))}.</div>` : '') + '</div>'; }).join('');
  }
  function jfCatatan(r) {
    const ada = jfData.reduce((t, x) => t + x.baris.length, 0), tak = jfTanpaJam();
    $('jfCatatan').textContent = (ada ? `Terbaca ${ada} jam pelajaran.` : 'Tidak ada jadwal yang berhasil dibaca.') + (r && r.dibuang ? ` ${r.dibuang} baris dibuang karena jamnya tidak valid.` : '')
      + (tak ? ` ${tak} di antaranya hanya bernomor jam: isi dulu "Waktu tiap jam pelajaran" di atas lalu tekan Simpan, baru edit hasilnya.` : '') + (r && r.catatan ? ' Catatan AI: ' + r.catatan : '');
  }
  $('jfJamSimpan').onclick = async () => {
    $('jfErr').textContent = ''; const b = $('jfJamSimpan'); b.disabled = true;
    try {
      jfJamBaca();
      const r = await api('jamPelajaranSimpan', { kelas: kelasData.kelas, jam: jfJamS.sk, jm: jfJamS.jm, sb: jfJamS.sb, ist: jfJamS.ist, mentah: jfData ? jfMentah : undefined });
      if (kelasData.jadwal) kelasData.jadwal.jam = r.jam;
      if (jfData && r.hari) { jfData = r.hari; jfRender(); jfCatatan(null); }
      jfJamIsi(r.jam);
      toast('Waktu jam pelajaran disimpan.');
    } catch (e) { $('jfErr').textContent = e.message; }
    b.disabled = false;
  };
  function bukaJadwalFoto() {
    jfData = null; jfMentah = []; jfG = 'sk'; jfJamIsi((kelasData.jadwal && kelasData.jadwal.jam) || {});
    $('jfFile').value = ''; $('jfStatus').textContent = ''; $('jfErr').textContent = ''; $('jfHasil').hidden = true; $('jfTerapkan').hidden = true; $('jfBaca').disabled = false;
    $('dlgJadwalFoto').showModal();
  }
  $('jwFoto').onclick = bukaJadwalFoto;
  $('jfX').onclick = $('jfTutup').onclick = () => $('dlgJadwalFoto').close();
  $('jfBaca').onclick = async () => {
    const f = $('jfFile').files[0]; $('jfErr').textContent = '';
    if (!f) { $('jfErr').textContent = 'Pilih foto jadwalnya dulu.'; return; }
    $('jfBaca').disabled = true; $('jfHasil').hidden = true; $('jfTerapkan').hidden = true; $('jfStatus').textContent = 'Membaca foto… bisa sampai setengah menit.';
    try {
      const foto = { name: f.name, data: (await kecilkan(f, 2200, 2200, 3.8e6)).split(',')[1] };
      const r = await api('bacaJadwalFoto', { kelas: kelasData.kelas, foto });
      jfData = r.hari; jfMentah = r.mentah || []; jfJamIsi(r.jam || {}); jfRender(); jfCatatan(r);
      if (r.jamKurang && r.jamKurang.length) $('jfJamWrap').open = true; // foto bernomor jam: tabel jam perlu diisi
      $('jfHasil').hidden = false; $('jfTerapkan').hidden = false; $('jfStatus').textContent = '';
    } catch (e) { $('jfStatus').textContent = ''; $('jfErr').textContent = e.message === 'gambar_rusak' ? 'Foto tidak bisa dibaca. Coba foto lain (JPG atau PNG).' : e.message; }
    $('jfBaca').disabled = false;
  };
  $('jfTerapkan').onclick = async () => {
    const hari = [], kosong = []; $('jfErr').textContent = '';
    for (const d of $('jfHari').querySelectorAll('.jfd')) {
      if (!d.querySelector('.jfc').checked) continue;
      const h = Number(d.dataset.h), p = jfParse(d.querySelector('.jft').value);
      if (p.salah.length) { $('jfErr').textContent = `${HARI_ID[h]}: baris tidak terbaca "${p.salah[0]}". Pakai format 07:00-08:30 Nama mapel.`; return; }
      if (!p.baris.length) kosong.push(HARI_ID[h]);
      hari.push({ hari: h, baris: p.baris });
    }
    if (!hari.length) { $('jfErr').textContent = 'Centang minimal satu hari yang mau diterapkan.'; return; }
    const tak = jfTanpaJam(); if (tak && !(await konfirmasi(`${tak} jam pelajaran belum punya waktu (hanya bernomor jam) dan tidak ikut diterapkan. Lanjut?`, { ya: 'Lanjut' }))) return;
    if (kosong.length && !(await konfirmasi(`${kosong.join(', ')} dicentang tapi kosong: jadwal lama hari itu akan DIKOSONGKAN. Lanjut?`, { ya: 'Kosongkan', bahaya: true }))) return;
    $('jfTerapkan').disabled = true;
    try {
      await api('simpanJadwalMinggu', { kelas: kelasData.kelas, hari });
      $('dlgJadwalFoto').close(); toast(`Jadwal ${hari.length} hari diterapkan.`); await muatUlangKelas(); if (jw && $('dlgJadwal').open) jwIsi(jw.hari);
    } catch (e) { $('jfErr').textContent = e.message; }
    $('jfTerapkan').disabled = false;
  };

  /* ---------------- Dialog tanya (pengganti confirm/prompt bawaan browser) ---------------- */
  // konfirmasi(pesan, { ya, tidak, bahaya, judul }) -> Promise<boolean>; mintaTeks(judul, label, { wajib, ya, bahaya }) -> Promise<string | null>.
  let tanyaAntri = Promise.resolve();
  function tanya(o) {
    const p = tanyaAntri.then(() => new Promise(res => {
      const d = $('dlgTanya'), isi = !!o.label;
      if (d.open) d.close();
      $('tqJudul').textContent = o.judul || (isi ? 'Isi dulu' : 'Konfirmasi'); $('tqPesan').textContent = o.pesan || ''; $('tqPesan').hidden = !o.pesan;
      $('tqIsiWrap').hidden = !isi; $('tqLabel').textContent = o.label || ''; $('tqIsi').value = o.nilai || ''; $('tqErr').textContent = '';
      $('tqYa').textContent = o.ya || (isi ? 'Simpan' : 'Ya'); $('tqTidak').textContent = o.tidak || 'Batal'; $('tqYa').className = o.bahaya ? 'danger solid' : '';
      let done = false;
      const selesai = v => { if (done) return; done = true; if (d.open) d.close(); res(v); };
      $('tqYa').onclick = () => {
        if (!isi) return selesai(true);
        const t = $('tqIsi').value.trim();
        if (o.wajib && t.length < 3) { $('tqErr').textContent = 'Tulis minimal 3 huruf.'; return; }
        selesai(t);
      };
      $('tqTidak').onclick = () => selesai(isi ? null : false);
      d.oncancel = e => { e.preventDefault(); selesai(isi ? null : false); };
      d.showModal(); (isi ? $('tqIsi') : $('tqTidak')).focus(); // fokus awal ke pilihan yang aman
    }));
    tanyaAntri = p.then(() => {}, () => {});
    return p;
  }
  const konfirmasi = (pesan, o = {}) => tanya({ pesan, ...o }).then(v => v === true);
  const mintaTeks = (judul, label, o = {}) => tanya({ judul, label, ...o });
  $('tqIsi').onkeydown = e => { if (e.key === 'Enter') $('tqYa').click(); };

  // ringkasan Kelas wali di Beranda guru (satu kali lihat: apa yang perlu perhatian hari ini)
  async function muatRingkasKelasAdmin() {
    let r; try { r = await api('kelasSaya', {}); } catch (e) { return; } // modul kelas belum aktif atau gagal dimuat: kartu tidak ditampilkan
    const el = $('aKelasRingkas'); if (!el) return;
    const hari = hariIni(), dow = dowIni(), ada = (r.harian || []).find(x => x.tanggal === hari), surat = (r.harian || []).reduce((t, x) => t + (x.suratBelum || 0), 0);
    const vt = vAntrian(r), nv = vt.tolak.length + vt.tunggu.length;
    const kartu = (n, l, hot, kt) => `<button class="stat${hot ? ' hot' : ''}" type="button" data-go="pKelas"${kt ? ` data-ktab="${kt}"` : ''}><div class="n">${n}</div><div class="l">${l}</div></button>`;
    el.innerHTML = `<div class="panel"><div class="row"><h2 style="margin:0">Kelas wali · ${esc(r.kelas)}</h2><button class="ghost small" type="button" data-go="pKelas" data-ktab="hari">Buka</button></div><div class="stats s3" style="margin-top:10px">`
      + kartu(dow === 0 ? '–' : ada ? 'Sudah' : 'Belum', 'absen harian hari ini', dow >= 1 && !ada, 'absensi') + kartu(surat, 'surat sakit belum', surat > 0, 'absensi')
      + kartu(rp(r.kas.saldo), 'saldo kas', false, 'kas') + '</div>'
      + (nv ? `<div style="margin-top:10px">${todoBaris({ t: `${nv} laporan menunggu validasi atau ditolak`, bahaya: vt.tolak.length > 0 }, '<button class="small" type="button" data-go="pKelas" data-ktab="hari">Periksa</button>')}</div>` : '') + '</div>';
  }

