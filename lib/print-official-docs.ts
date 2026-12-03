import { CompleteProfilReport } from '@/lib/profil-report-builder';
import { TableColumn } from '@/types/module';
import { formatIndonesianDate, formatRupiah } from '@/lib/utils';
import { toast } from '@/lib/toast';

// ============================================================================
// CETAK DOKUMEN RESMI (TATA NASKAH DINAS)
// Format: A4, huruf serif, hitam-putih, kop surat berlogo dengan garis ganda,
// penomoran Romawi/abjad/angka, tabel bergaris tegas, blok pengesahan + NIP.
// ============================================================================

function esc(val: unknown): string {
  return String(val ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function num(n: number | string | null | undefined): string {
  if (n === null || n === undefined || n === '') return '-';
  if (typeof n === 'number') return n === 0 ? '-' : n.toLocaleString('id-ID');
  return esc(n);
}

function logoUrl(): string {
  if (typeof window === 'undefined') return '/logo-lebakgede.png';
  return `${window.location.origin}/logo-lebakgede.png`;
}

function tanggalIndonesia(): string {
  return new Date().toLocaleDateString('id-ID', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
}

function openPrintDocumentWindow(html: string, docTitle: string) {
  const win = window.open('', '_blank');
  if (win) {
    win.document.open();
    win.document.write(html);
    win.document.close();
    win.document.title = docTitle;
    win.focus();
    return;
  }

  // Cadangan bila pop-up diblokir: cetak melalui iframe tersembunyi
  const iframe = document.createElement('iframe');
  Object.assign(iframe.style, {
    position: 'fixed',
    right: '0',
    bottom: '0',
    width: '0',
    height: '0',
    border: '0',
  });
  document.body.appendChild(iframe);
  const doc = iframe.contentWindow?.document;
  if (!doc) {
    toast.error(
      'Gagal Membuka Jendela Cetak',
      'Izinkan pop-up pada peramban Anda untuk melihat pratinjau dokumen cetak.'
    );
    document.body.removeChild(iframe);
    return;
  }
  doc.open();
  doc.write(html);
  doc.close();
  setTimeout(() => {
    if (document.body.contains(iframe)) document.body.removeChild(iframe);
  }, 60000);
}

// ----------------------------------------------------------------------------
// Gaya dokumen
// ----------------------------------------------------------------------------
function docStyles(orientation: 'portrait' | 'landscape' = 'portrait'): string {
  const pageW = orientation === 'portrait' ? '210mm' : '297mm';
  const pageH = orientation === 'portrait' ? '297mm' : '210mm';
  return `
  @page {
    size: A4 ${orientation};
    margin: 20mm 20mm 22mm 25mm;
    @bottom-right {
      content: "Hal. " counter(page) " dari " counter(pages);
      font-family: "Times New Roman", serif;
      font-size: 9pt;
      color: #000;
    }
  }
  @page :first { @bottom-right { content: none; } }

  * { box-sizing: border-box; }
  html, body {
    margin: 0;
    padding: 0;
    color: #000;
    background: #9CA3AF;
    font-family: "Bookman Old Style", "Times New Roman", Times, serif;
    font-size: 11.5pt;
    line-height: 1.45;
    -webkit-print-color-adjust: exact;
    print-color-adjust: exact;
  }

  /* ---------- Toolbar pratinjau (tidak ikut tercetak) ---------- */
  .toolbar {
    position: sticky; top: 0; z-index: 10;
    display: flex; align-items: center; justify-content: space-between; gap: 12px;
    padding: 10px 24px;
    background: #111827; color: #F9FAFB;
    font-family: system-ui, -apple-system, "Segoe UI", sans-serif; font-size: 13px;
  }
  .toolbar strong { font-weight: 600; }
  .toolbar .actions { display: flex; gap: 8px; }
  .toolbar button {
    font: inherit; font-weight: 600; cursor: pointer;
    border-radius: 4px; padding: 7px 16px;
  }
  .toolbar .btn-primary { background: #F9FAFB; color: #111827; border: 1px solid #F9FAFB; }
  .toolbar .btn-secondary { background: transparent; color: #F9FAFB; border: 1px solid #6B7280; }

  /* ---------- Kertas ---------- */
  .sheet {
    width: ${pageW};
    min-height: ${pageH};
    margin: 20px auto;
    padding: 20mm 20mm 22mm 25mm;
    background: #FFF;
    box-shadow: 0 2px 12px rgba(0,0,0,0.35);
  }
  .break { break-before: page; page-break-before: always; }
  .avoid-break { break-inside: avoid; page-break-inside: avoid; }

  /* ---------- Kop surat ---------- */
  .kop {
    display: grid;
    grid-template-columns: 26mm 1fr 26mm;
    align-items: center;
    padding-bottom: 6px;
    border-bottom: 3px solid #000;
    position: relative;
    margin-bottom: 3px;
  }
  .kop::after {
    content: ""; position: absolute; left: 0; right: 0; bottom: -6px;
    border-bottom: 1px solid #000;
  }
  .kop img { width: 24mm; height: 24mm; object-fit: contain; }
  .kop .text { text-align: center; line-height: 1.25; }
  .kop .l1 { font-size: 14pt; font-weight: bold; letter-spacing: 0.5px; }
  .kop .l2 { font-size: 14pt; font-weight: bold; letter-spacing: 0.5px; }
  .kop .l3 { font-size: 17pt; font-weight: bold; letter-spacing: 2px; }
  .kop .addr { font-size: 9.5pt; margin-top: 3px; }
  .kop-gap { height: 18px; }

  /* ---------- Judul naskah ---------- */
  .judul { text-align: center; margin: 4px 0 18px; }
  .judul .t1 { font-size: 12.5pt; font-weight: bold; text-transform: uppercase; text-decoration: underline; text-underline-offset: 3px; }
  .judul .t2 { font-size: 11.5pt; font-weight: bold; text-transform: uppercase; margin-top: 2px; }
  .judul .nomor { font-size: 11pt; margin-top: 4px; }

  /* ---------- Penomoran bab ---------- */
  .bab {
    display: grid; grid-template-columns: 10mm 1fr;
    font-weight: bold; text-transform: uppercase;
    margin: 18px 0 8px;
  }
  .subbab {
    display: grid; grid-template-columns: 10mm 7mm 1fr;
    font-weight: bold;
    margin: 12px 0 6px;
  }

  /* ---------- Tabel resmi ---------- */
  table.tbl {
    width: 100%;
    border-collapse: collapse;
    font-size: 10.5pt;
    margin: 0 0 6px;
  }
  table.tbl th, table.tbl td {
    border: 0.75pt solid #000;
    padding: 3px 6px;
    vertical-align: top;
  }
  table.tbl thead th {
    font-weight: bold;
    text-align: center;
    vertical-align: middle;
  }
  table.tbl thead tr.idx th {
    font-weight: normal; font-style: italic; font-size: 9pt; padding: 1px 4px;
  }
  table.tbl tr.jumlah td { font-weight: bold; }
  table.tbl thead { display: table-header-group; }
  table.tbl tr { break-inside: avoid; page-break-inside: avoid; }
  .c { text-align: center; }
  .r { text-align: right; }
  .no { width: 9mm; text-align: center; }

  /* ---------- Isian bergaya formulir (titik-titik) ---------- */
  table.isian { width: 100%; border-collapse: collapse; font-size: 11pt; margin-bottom: 4px; }
  table.isian td { padding: 1.5px 3px; vertical-align: top; }
  table.isian td.lbl { width: 46%; }
  table.isian td.sep { width: 4mm; text-align: center; }

  .catatan { font-size: 9.5pt; font-style: italic; margin: 2px 0 8px; }

  /* ---------- Pengesahan ---------- */
  .ttd-wrap { display: flex; justify-content: flex-end; margin-top: 28px; }
  .ttd {
    width: 75mm; text-align: center; font-size: 11.5pt; line-height: 1.4;
    break-inside: avoid; page-break-inside: avoid;
  }
  .ttd .jab { font-weight: bold; text-transform: uppercase; }
  .ttd .ruang { height: 24mm; }
  .ttd .nama { font-weight: bold; text-decoration: underline; text-transform: uppercase; }

  /* ---------- Sampul ---------- */
  .sampul { min-height: calc(${pageH} - 42mm); display: flex; flex-direction: column; }
  .sampul .model { text-align: right; font-weight: bold; }
  .sampul .center { flex: 1; display: flex; flex-direction: column; align-items: center; justify-content: center; text-align: center; }
  .sampul img { width: 42mm; height: 42mm; object-fit: contain; margin-bottom: 14mm; }
  .sampul .big { font-size: 24pt; font-weight: bold; letter-spacing: 6px; margin-bottom: 8mm; }
  .sampul .mid { font-size: 15pt; font-weight: bold; line-height: 1.6; text-transform: uppercase; }
  .sampul .year { font-size: 14pt; font-weight: bold; margin-top: 8mm; }
  .sampul table.isian { width: 120mm; margin: 14mm auto 0; font-size: 12pt; }
  .sampul table.isian td.lbl { width: 50mm; }
  .sampul .bawah { display: flex; justify-content: space-between; align-items: flex-end; gap: 12mm; margin-top: 12mm; font-size: 10.5pt; }
  .sampul .bawah ol { margin: 2px 0 0 16px; padding: 0; }

  @media print {
    html, body { background: #FFF; }
    .toolbar { display: none !important; }
    .sheet { width: auto; min-height: 0; margin: 0; padding: 0; box-shadow: none; }
    .sampul { min-height: 250mm; }
  }
  `;
}

function toolbar(title: string): string {
  return `
  <div class="toolbar">
    <div><strong>Pratinjau Cetak</strong> &mdash; ${esc(title)}</div>
    <div class="actions">
      <button type="button" class="btn-primary" onclick="window.print()">Cetak / Simpan PDF</button>
      <button type="button" class="btn-secondary" onclick="window.close()">Tutup</button>
    </div>
  </div>`;
}

function kopSurat(): string {
  return `
  <div class="kop">
    <img src="${logoUrl()}" alt="Logo Kelurahan Lebakgede" />
    <div class="text">
      <div class="l1">PEMERINTAH KOTA BANDUNG</div>
      <div class="l2">KECAMATAN COBLONG</div>
      <div class="l3">KELURAHAN LEBAKGEDE</div>
      <div class="addr">Jl. Sekeloa Utara No. 12 Kota Bandung 40132 &nbsp;&bull;&nbsp; Jawa Barat</div>
    </div>
    <div></div>
  </div>
  <div class="kop-gap"></div>`;
}

function pengesahan(opts: {
  tempatTanggal: string;
  pengantar?: string;
  jabatan: string;
  nama?: string;
  nip?: boolean;
}): string {
  const nama = opts.nama && opts.nama.trim() ? opts.nama : '';
  return `
  <div class="ttd-wrap">
    <div class="ttd">
      <div>${esc(opts.tempatTanggal)}</div>
      ${opts.pengantar ? `<div>${esc(opts.pengantar)}</div>` : ''}
      <div class="jab">${esc(opts.jabatan)},</div>
      <div class="ruang"></div>
      <div class="nama">${nama ? esc(nama) : '(&hellip;&hellip;&hellip;&hellip;&hellip;&hellip;&hellip;&hellip;&hellip;&hellip;&hellip;&hellip;&hellip;)'}</div>
      ${opts.nip ? '<div>NIP. &hellip;&hellip;&hellip;&hellip;&hellip;&hellip;&hellip;&hellip;&hellip;&hellip;&hellip;&hellip;</div>' : ''}
    </div>
  </div>`;
}

function wrapHtml(title: string, body: string, orientation: 'portrait' | 'landscape' = 'portrait'): string {
  return `<!DOCTYPE html>
<html lang="id">
<head>
  <meta charset="utf-8" />
  <title>${esc(title)}</title>
  <style>${docStyles(orientation)}</style>
</head>
<body>
  ${toolbar(title)}
  ${body}
  <script>
    window.addEventListener('load', function () {
      setTimeout(function () { try { window.print(); } catch (e) {} }, 400);
    });
  </script>
</body>
</html>`;
}

// ----------------------------------------------------------------------------
// Komponen tabel
// ----------------------------------------------------------------------------
const ROMAWI = ['I', 'II', 'III', 'IV', 'V', 'VI'];
const ABJAD = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');

function bab(idx: number, title: string): string {
  return `<div class="bab"><span>${ROMAWI[idx]}.</span><span>${esc(title)}</span></div>`;
}

function subbab(idx: number, title: string): string {
  return `<div class="subbab"><span></span><span>${ABJAD[idx]}.</span><span>${esc(title)}</span></div>`;
}

type UraianRow = { uraian: string; nilai: string | number; satuan?: string };

/** Tabel 4 kolom baku: No | Uraian | Jumlah | Satuan */
function tabelUraian(rows: UraianRow[], opts?: { jumlah?: UraianRow; kolomNilai?: string }): string {
  return `
  <table class="tbl">
    <thead>
      <tr>
        <th class="no">No.</th>
        <th>Uraian</th>
        <th style="width:30mm;">${esc(opts?.kolomNilai || 'Jumlah')}</th>
        <th style="width:24mm;">Satuan</th>
      </tr>
      <tr class="idx"><th>1</th><th>2</th><th>3</th><th>4</th></tr>
    </thead>
    <tbody>
      ${rows
        .map(
          (r, i) => `
        <tr>
          <td class="no">${i + 1}.</td>
          <td>${esc(r.uraian)}</td>
          <td class="${typeof r.nilai === 'number' ? 'r' : 'c'}">${typeof r.nilai === 'number' ? num(r.nilai) : esc(r.nilai)}</td>
          <td class="c">${esc(r.satuan || '')}</td>
        </tr>`
        )
        .join('')}
      ${
        opts?.jumlah
          ? `<tr class="jumlah"><td></td><td class="c">${esc(opts.jumlah.uraian)}</td><td class="r">${typeof opts.jumlah.nilai === 'number' ? num(opts.jumlah.nilai) : esc(opts.jumlah.nilai)}</td><td class="c">${esc(opts.jumlah.satuan || '')}</td></tr>`
          : ''
      }
    </tbody>
  </table>`;
}

/** Tabel bebas dengan header kustom */
function tabelBebas(
  headers: { label: string; width?: string }[],
  rows: (string | number)[][],
  opts?: { align?: ('l' | 'c' | 'r')[]; jumlah?: (string | number)[] }
): string {
  const align = opts?.align || [];
  const cell = (v: string | number, i: number) => {
    const a = align[i] || (typeof v === 'number' ? 'r' : 'l');
    const cls = a === 'l' ? '' : a;
    return `<td class="${cls}">${typeof v === 'number' ? num(v) : esc(v)}</td>`;
  };
  return `
  <table class="tbl">
    <thead>
      <tr>${headers.map((h) => `<th${h.width ? ` style="width:${h.width};"` : ''}>${esc(h.label)}</th>`).join('')}</tr>
      <tr class="idx">${headers.map((_, i) => `<th>${i + 1}</th>`).join('')}</tr>
    </thead>
    <tbody>
      ${rows.map((r) => `<tr>${r.map(cell).join('')}</tr>`).join('')}
      ${opts?.jumlah ? `<tr class="jumlah">${opts.jumlah.map(cell).join('')}</tr>` : ''}
    </tbody>
  </table>`;
}

// ============================================================================
// 1. DOKUMEN PROFIL LENGKAP (MODEL E + BAGIAN I s/d IV)
// ============================================================================
export function printOfficialProfilDocument(report: CompleteProfilReport) {
  const m = report.meta;
  const k = report.kelembagaan;
  const sda = report.sda;
  const sdm = report.sdm;
  const sp = report.sarpras;

  const wilayah = m.isAll ? 'Kelurahan Lebakgede' : `${m.rw} Kelurahan Lebakgede`;
  const docTitle = `Profil ${wilayah} — Keadaan ${m.bulan} ${m.tahun}`;
  const tempatTanggal = `Bandung, ${m.tanggalCetak}`;
  const jabatanTtd = m.isAll ? 'Lurah Lebakgede' : `Ketua Rukun Warga ${m.rw.replace('RW ', '')}`;
  const namaTtd = m.isAll ? '' : m.namaPenandatangan;

  // ---------------- Sampul (MODEL E) ----------------
  const sampul = `
  <div class="sheet">
    <div class="sampul">
      <div class="model">MODEL E.</div>
      <div class="center">
        <img src="${logoUrl()}" alt="Logo" />
        <div class="big">PROFIL</div>
        <div class="mid">${esc(m.rwCoverTitle)}</div>
        <div class="mid">KELURAHAN ${esc(m.kelurahan)}</div>
        <div class="mid">KECAMATAN ${esc(m.kecamatan)}</div>
        <div class="mid">KOTA ${esc(m.kota)}</div>
        <div class="year">TAHUN ${esc(m.tahun)}</div>

        <table class="isian">
          <tr><td class="lbl">RUKUN WARGA</td><td class="sep">:</td><td>${esc(m.rwShortLabel)}</td></tr>
          <tr><td class="lbl">KELURAHAN</td><td class="sep">:</td><td>${esc(m.kelurahan)}</td></tr>
          <tr><td class="lbl">KECAMATAN</td><td class="sep">:</td><td>${esc(m.kecamatan)}</td></tr>
          <tr><td class="lbl">KOTA</td><td class="sep">:</td><td>${esc(m.kota)}</td></tr>
          <tr><td class="lbl">KEADAAN BULAN</td><td class="sep">:</td><td>${esc(m.bulan)}</td></tr>
          <tr><td class="lbl">TAHUN</td><td class="sep">:</td><td>${esc(m.tahun)}</td></tr>
        </table>
      </div>

      <div class="bawah">
        <div>
          Sumber data pengisian Profil:
          <ol>
            <li>Para Ketua RT dan Ketua RW;</li>
            <li>Potensi yang ada di wilayah RT/RW;</li>
            <li>Basis Data Kependudukan Kelurahan.</li>
          </ol>
        </div>
        ${pengesahan({ tempatTanggal, jabatan: jabatanTtd, nama: namaTtd, nip: m.isAll })
          .replace('<div class="ttd-wrap">', '<div>')}
      </div>
    </div>
  </div>`;

  // ---------------- BAB I ----------------
  const rwP = k.pengurusRw;
  const babI = `
    ${bab(0, 'Potensi Kelembagaan')}

    ${subbab(0, 'Legalitas Kepengurusan RW')}
    <table class="isian">
      <tr><td class="lbl">1. Surat Keputusan Pengesahan dari</td><td class="sep">:</td><td>${esc(k.legalitas.skDari)}</td></tr>
      <tr><td class="lbl">2. Nomor Surat Keputusan</td><td class="sep">:</td><td>${esc(k.legalitas.nomorSk)}</td></tr>
      <tr><td class="lbl">3. Tanggal / Masa Bakti</td><td class="sep">:</td><td>${esc(k.legalitas.tanggalSk)}</td></tr>
    </table>

    ${subbab(1, 'Jumlah Personal Kepengurusan RW')}
    ${tabelUraian([
      { uraian: 'Ketua', nilai: rwP.ketua },
      { uraian: 'Sekretaris', nilai: rwP.sekretaris },
      { uraian: 'Bendahara', nilai: rwP.bendahara },
      { uraian: 'Seksi Agama', nilai: rwP.seksiAgama, satuan: 'orang' },
      { uraian: 'Seksi Perekonomian dan Pembangunan', nilai: rwP.seksiEkbang, satuan: 'orang' },
      { uraian: 'Seksi Kebersihan dan Lingkungan Hidup', nilai: rwP.seksiKebersihan, satuan: 'orang' },
      { uraian: 'Seksi Ketentraman dan Ketertiban Umum', nilai: rwP.seksiTrantibum, satuan: 'orang' },
      { uraian: 'Seksi Kesejahteraan Sosial', nilai: rwP.seksiKesos, satuan: 'orang' },
      { uraian: 'Seksi Informasi dan Pelaporan', nilai: rwP.seksiInformasi, satuan: 'orang' },
    ], { kolomNilai: 'Nama / Jumlah' })}

    ${subbab(2, 'Jumlah Personal Kepengurusan RT')}
    ${tabelBebas(
      [
        { label: 'No.', width: '9mm' },
        { label: 'RT', width: '16mm' },
        { label: 'Ketua' },
        { label: 'Sekretaris' },
        { label: 'Bendahara' },
      ],
      k.pengurusRt.map((rt, i) => [`${i + 1}.`, rt.rt, rt.ketua, rt.sekretaris, rt.bendahara]),
      { align: ['c', 'c', 'l', 'l', 'l'] }
    )}

    ${subbab(3, 'Organisasi Masyarakat / Kelompok yang Ada di Wilayah')}
    ${tabelBebas(
      [
        { label: 'No.', width: '9mm' },
        { label: 'Nama Organisasi / Kelompok' },
        { label: 'Unit / Kelompok', width: '32mm' },
        { label: 'Jumlah Anggota (orang)', width: '38mm' },
      ],
      [
        ['1.', 'Karang Taruna', k.ormas.karangTarunaUnit, k.ormas.karangTarunaAnggota],
        ['2.', 'Posyandu (Kader Aktif)', k.ormas.posyanduUnit, k.ormas.posyanduKaderAktif],
        ['3.', 'Kelompok Pengajian', k.ormas.kelompokPengajian, '-'],
        ['4.', 'Kelompok Arisan', k.ormas.kelompokArisan, '-'],
        ['5.', 'Kelompok Relawan Kebencanaan', k.ormas.relawanKebencanaan > 0 ? 1 : 0, k.ormas.relawanKebencanaan],
        ['6.', 'Pokja PKK RW / Dasawisma Aktif', k.ormas.pokjaPkkRw, `${num(k.ormas.dasawismaAktif)} dasawisma`],
      ],
      { align: ['c', 'l', 'r', 'r'] }
    )}

    ${subbab(4, 'Kelembagaan Politik')}
    <table class="isian">
      <tr><td class="lbl">Nama Partai Politik / Lokasi Sekretariat</td><td class="sep">:</td><td>NIHIL</td></tr>
    </table>

    ${subbab(5, 'Kelembagaan Ekonomi')}
    ${tabelBebas(
      [
        { label: 'No.', width: '9mm' },
        { label: 'Jenis Usaha' },
        { label: 'Jumlah (unit)', width: '30mm' },
        { label: 'Tenaga Kerja / Anggota (orang)', width: '44mm' },
      ],
      k.ekonomi.map((e) => [`${e.no}.`, e.label, e.unit, e.tenagaKerja === null ? '-' : e.tenagaKerja]),
      { align: ['c', 'l', 'r', 'r'], jumlah: ['', 'JUMLAH', k.totalUnitEkonomi, k.totalTenagaKerjaEkonomi] }
    )}

    ${subbab(6, 'Lembaga Pendidikan')}
    ${tabelBebas(
      [
        { label: 'No.', width: '9mm' },
        { label: 'Jenis Lembaga' },
        { label: 'Jumlah (unit)', width: '30mm' },
        { label: 'Guru / Staf Pengajar (orang)', width: '44mm' },
      ],
      k.pendidikan.map((p) => [`${p.no}.`, p.label, p.unit, p.peserta]),
      { align: ['c', 'l', 'r', 'r'] }
    )}

    ${subbab(7, 'Kelembagaan Keamanan')}
    ${tabelUraian([
      { uraian: 'Pos Keamanan', nilai: k.keamanan.posKeamanan, satuan: 'unit' },
      { uraian: 'Anggota Linmas', nilai: k.keamanan.linmas, satuan: 'orang' },
      { uraian: 'Satpam', nilai: k.keamanan.satpam, satuan: 'orang' },
      { uraian: 'CCTV', nilai: k.keamanan.cctv, satuan: 'unit' },
      { uraian: 'Cermin Tikung', nilai: k.keamanan.cerminTikung, satuan: 'unit' },
      { uraian: 'Titik Rawan Kejahatan', nilai: k.keamanan.titikRawanKejahatan, satuan: 'titik' },
      { uraian: 'Alat Pemadam Api Ringan (APAR)', nilai: k.keamanan.apar, satuan: 'unit' },
      { uraian: 'Sprinkle Warga (KOJING)', nilai: k.keamanan.kojing, satuan: 'unit' },
      { uraian: 'Titik Lokasi Sumber Air', nilai: k.keamanan.titikSumberAir, satuan: 'titik' },
    ])}
  `;

  // ---------------- BAB II ----------------
  const babII = `
    ${bab(1, 'Sumber Daya Alam')}

    ${subbab(0, 'Luas Daerah')}
    ${tabelUraian(
      [
        { uraian: 'Luas Permukiman', nilai: sda.luasPermukiman, satuan: 'm²' },
        { uraian: 'Luas Kuburan', nilai: sda.luasKuburan, satuan: 'm²' },
        { uraian: 'Luas Pertanian', nilai: sda.luasPertanian, satuan: 'm²' },
        { uraian: 'Luas Taman', nilai: sda.luasTaman, satuan: 'm²' },
        { uraian: 'Luas Perkantoran', nilai: sda.luasPerkantoran, satuan: 'm²' },
        { uraian: 'Luas Prasarana Umum Lainnya', nilai: sda.luasPrasaranaLain, satuan: 'm²' },
        { uraian: 'Jumlah Titik Parkir', nilai: sda.titikParkir, satuan: 'titik' },
      ],
      { jumlah: { uraian: 'LUAS WILAYAH', nilai: sda.luasWilayah, satuan: 'm²' } }
    )}

    ${subbab(1, 'Orbitas')}
    <table class="isian">
      <tr><td class="lbl">Jumlah sungai / kali yang melalui wilayah</td><td class="sep">:</td><td>${num(sda.jumlahSungai)} buah</td></tr>
    </table>
    ${tabelBebas(
      [
        { label: 'No.', width: '9mm' },
        { label: 'RT', width: '16mm' },
        { label: 'Sungai / Kali' },
        { label: 'Rawan Banjir', width: '30mm' },
        { label: 'Bebas Banjir', width: '30mm' },
        { label: 'Sumur Resapan (unit)', width: '26mm' },
        { label: 'Taman (unit)', width: '20mm' },
      ],
      sda.orbitasPerRt.map((o, i) => [
        `${i + 1}.`,
        o.rt,
        typeof o.sungai === 'number' ? (o.sungai === 0 ? '-' : `${o.sungai}`) : o.sungai || '-',
        o.rawanBanjir,
        o.bebasBanjir,
        o.sumurResapan,
        o.taman,
      ]),
      { align: ['c', 'c', 'l', 'c', 'c', 'r', 'r'] }
    )}

    ${subbab(2, 'Sumber Daya Air')}
    ${tabelBebas(
      [
        { label: 'No.', width: '9mm' },
        { label: 'Sumber Air Minum' },
        { label: 'Jumlah (unit)', width: '24mm' },
        { label: 'Pengguna (KK)', width: '24mm' },
        { label: 'Kualitas Baik (unit)', width: '28mm' },
        { label: 'Kurang Baik (unit)', width: '28mm' },
      ],
      sda.airMinum.map((a, i) => [`${i + 1}.`, a.label, a.unit, a.penggunaKk, a.kondisiBaik, a.kondisiKurangBaik]),
      { align: ['c', 'l', 'r', 'r', 'r', 'r'] }
    )}
    <table class="isian">
      <tr><td class="lbl">Kualitas Udara</td><td class="sep">:</td><td>${esc(sda.udara)}</td></tr>
    </table>
  `;

  // ---------------- BAB III ----------------
  const half = Math.ceil(sdm.umurList.length / 2);
  const umurRows: (string | number)[][] = [];
  for (let i = 0; i < half; i++) {
    const a = sdm.umurList[i];
    const b = sdm.umurList[i + half];
    umurRows.push([
      a.label, a.lk, a.pr, a.jumlah,
      b ? b.label : '', b ? b.lk : '', b ? b.pr : '', b ? b.jumlah : '',
    ]);
  }
  const totLk = sdm.umurList.reduce((s, u) => s + u.lk, 0);
  const totPr = sdm.umurList.reduce((s, u) => s + u.pr, 0);

  const babIII = `
    ${bab(2, 'Potensi Sumber Daya Manusia')}
    ${
      sdm.sumberDataPenduduk === 'kosong'
        ? '<div class="catatan">Catatan: Basis data kependudukan belum tersinkron; isian Umur, Pendidikan, Mata Pencaharian dan Agama belum terisi.</div>'
        : `<div class="catatan">Sumber: Basis Data Kependudukan Kelurahan, ${num(sdm.totalPendudukTerdata)} jiwa terdata.</div>`
    }

    ${subbab(0, 'Penduduk Menurut Kelompok Umur')}
    <table class="tbl">
      <thead>
        <tr>
          <th>Umur</th><th style="width:14mm;">LK</th><th style="width:14mm;">PR</th><th style="width:18mm;">Jumlah</th>
          <th>Umur</th><th style="width:14mm;">LK</th><th style="width:14mm;">PR</th><th style="width:18mm;">Jumlah</th>
        </tr>
      </thead>
      <tbody>
        ${umurRows
          .map(
            (r) =>
              `<tr>${r
                .map((v, i) => {
                  const isLabel = i === 0 || i === 4;
                  return `<td class="${isLabel ? '' : 'r'}">${typeof v === 'number' ? num(v) : esc(v)}</td>`;
                })
                .join('')}</tr>`
          )
          .join('')}
        <tr class="jumlah">
          <td colspan="5" class="c">JUMLAH</td>
          <td class="r">${num(totLk)}</td><td class="r">${num(totPr)}</td><td class="r">${num(totLk + totPr)}</td>
        </tr>
      </tbody>
    </table>

    ${subbab(1, 'Pendidikan')}
    ${tabelUraian(
      sdm.pendidikanList.map((p) => ({ uraian: p.label, nilai: p.jumlah, satuan: 'orang' })),
      { jumlah: { uraian: 'JUMLAH', nilai: sdm.totalPendidikan, satuan: 'orang' } }
    )}

    ${subbab(2, 'Penyandang Cacat Fisik dan Mental')}
    ${tabelUraian(
      [
        ...sdm.cacatFisik.map((c) => ({ uraian: `Cacat Fisik — ${c.label}`, nilai: c.jumlah, satuan: 'orang' })),
        ...sdm.cacatMental.map((c) => ({ uraian: `Cacat Mental — ${c.label}`, nilai: c.jumlah, satuan: 'orang' })),
      ],
      { jumlah: { uraian: 'JUMLAH', nilai: sdm.totalCacatFisik + sdm.totalCacatMental, satuan: 'orang' } }
    )}

    ${subbab(3, 'Tenaga Kerja')}
    ${tabelUraian([
      { uraian: 'Penduduk Usia 15 – 60 Tahun', nilai: sdm.tenagaKerja.usia15_60, satuan: 'orang' },
      { uraian: 'Ibu Rumah Tangga', nilai: sdm.tenagaKerja.ibuRumahTangga, satuan: 'orang' },
      { uraian: 'Penduduk Masih Sekolah', nilai: sdm.tenagaKerja.masihSekolah, satuan: 'orang' },
    ])}

    ${subbab(4, 'Mata Pencaharian Pokok')}
    ${tabelUraian(
      sdm.mataPencaharian.map((p) => ({ uraian: p.label, nilai: p.jumlah, satuan: 'orang' })),
      { jumlah: { uraian: 'JUMLAH', nilai: sdm.totalMataPencaharian, satuan: 'orang' } }
    )}

    ${subbab(5, 'Agama')}
    ${tabelUraian(
      sdm.agama.map((a) => ({ uraian: a.label, nilai: a.jumlah, satuan: 'orang' })),
      { jumlah: { uraian: 'JUMLAH', nilai: sdm.totalAgama, satuan: 'orang' } }
    )}

    ${subbab(6, 'Kesehatan Masyarakat dan Perlindungan Sosial')}
    ${tabelUraian([
      { uraian: 'Balita Ditimbang', nilai: sdm.kesehatanPrioritas.balitaDitimbang, satuan: 'anak' },
      { uraian: 'Balita Gizi Baik', nilai: sdm.kesehatanPrioritas.balitaGiziBaik, satuan: 'anak' },
      { uraian: 'Balita Gizi Kurang', nilai: sdm.kesehatanPrioritas.balitaGiziKurang, satuan: 'anak' },
      { uraian: 'Balita Stunting', nilai: sdm.kesehatanPrioritas.balitaStunting, satuan: 'anak' },
      { uraian: 'Baduta (Sasaran 1000 HPK)', nilai: sdm.kesehatanPrioritas.badutaTotal, satuan: 'anak' },
      { uraian: 'Ibu Hamil', nilai: sdm.kesehatanPrioritas.ibuHamilTotal, satuan: 'orang' },
      { uraian: 'Ibu Hamil Risiko Tinggi', nilai: sdm.kesehatanPrioritas.ibuHamilResti, satuan: 'orang' },
      { uraian: 'Lansia', nilai: sdm.kesehatanPrioritas.lansiaTotal, satuan: 'orang' },
      { uraian: 'Lansia Risiko Tinggi (Posbindu)', nilai: sdm.kesehatanPrioritas.lansiaRistiPosbindu, satuan: 'orang' },
      { uraian: 'Keluarga Penerima PKH', nilai: sdm.kesehatanPrioritas.keluargaPkh, satuan: 'KK' },
      { uraian: 'Keluarga Penerima BPNT', nilai: sdm.kesehatanPrioritas.keluargaBpnt, satuan: 'KK' },
      { uraian: 'Penerima PBI-JKN', nilai: sdm.kesehatanPrioritas.keluargaPbiJkn, satuan: 'jiwa' },
    ])}
  `;

  // ---------------- BAB IV ----------------
  const ab = sp.airBersih;
  const babIV = `
    ${bab(3, 'Potensi Prasarana dan Sarana')}

    ${subbab(0, 'Prasarana dan Sarana Transportasi')}
    ${tabelBebas(
      [
        { label: 'No.', width: '9mm' },
        { label: 'Uraian' },
        { label: 'Jumlah', width: '28mm' },
        { label: 'Satuan', width: '20mm' },
        { label: 'Kondisi / Keterangan', width: '36mm' },
      ],
      [
        ...sp.transportasiJalan.map((j) => [j.label, j.meter, 'meter', j.kondisi]),
        ...sp.transportasiJembatan.map((j) => [j.label, j.unit, 'unit', j.kondisi]),
        ...sp.transportasiDarat.map((t) => [t.label, '', '', t.status]),
        ...sp.transportasiUdara.map((t) => [t.label, '', '', t.status]),
      ].map((r, i) => [`${i + 1}.`, ...r] as (string | number)[]),
      { align: ['c', 'l', 'r', 'c', 'c'] }
    )}

    ${subbab(1, 'Prasarana Komunikasi')}
    ${tabelUraian(sp.komunikasi.map((c) => ({ uraian: c.label, nilai: c.nilai, satuan: c.satuan })))}

    ${subbab(2, 'Prasarana Air Bersih')}
    ${tabelUraian([
      { uraian: 'Sumur Pompa', nilai: ab.sumurPompaUnit, satuan: 'unit' },
      { uraian: 'Sumur Gali', nilai: ab.sumurGaliUnit, satuan: 'unit' },
      { uraian: 'Hidran Umum', nilai: ab.hidranUmumUnit, satuan: 'unit' },
      { uraian: 'MCK Umum', nilai: ab.mckUnit, satuan: 'unit' },
      { uraian: 'Sambungan PAM', nilai: ab.pamUnit, satuan: 'unit' },
      { uraian: 'Pengguna Air Sumur Gali', nilai: ab.sumurGaliKk, satuan: 'KK' },
      { uraian: 'Pengguna Hidran Umum', nilai: ab.hidranUmumKk, satuan: 'KK' },
      { uraian: 'Pengguna Sumur Pompa', nilai: ab.sumurPompaKk, satuan: 'KK' },
      { uraian: 'Pengguna Perpipaan', nilai: ab.perpipaanKk, satuan: 'KK' },
      { uraian: 'Pengguna PAM', nilai: ab.pamKk, satuan: 'KK' },
      { uraian: 'Pengguna MCK', nilai: ab.mckKk, satuan: 'KK' },
      { uraian: 'Kondisi Baik — Sumur Pompa', nilai: ab.kondisiSumurPompaBaik, satuan: 'unit' },
      { uraian: 'Kondisi Baik — Hidran Umum', nilai: ab.kondisiHidranUmumBaik, satuan: 'unit' },
      { uraian: 'Kondisi Baik — MCK', nilai: ab.kondisiMckBaik, satuan: 'unit' },
    ])}

    ${subbab(3, 'Prasarana Drainase, Pemerintahan dan Penerangan')}
    ${tabelUraian([
      { uraian: 'Saluran Drainase / Pembuangan Air Limbah', nilai: sp.drainase.unit, satuan: 'unit' },
      { uraian: 'Kondisi Saluran Drainase', nilai: sp.drainase.kondisi },
      { uraian: 'Kantor RW', nilai: sp.pemerintahan.kantorRwUnit, satuan: 'unit' },
      { uraian: 'Kepemilikan Kantor RW', nilai: sp.pemerintahan.kepemilikan },
      { uraian: 'Lampu Penerangan Gang', nilai: sp.penerangan.lampuGang },
      { uraian: 'Kondisi Penerangan Gang', nilai: sp.penerangan.kondisi },
    ])}

    ${subbab(4, 'Prasarana Peribadatan')}
    ${tabelUraian(sp.peribadatan.map((p) => ({ uraian: p.label.replace(/^Jumlah /, ''), nilai: p.jumlah, satuan: 'buah' })))}

    ${subbab(5, 'Prasarana Olah Raga')}
    ${tabelUraian(sp.olahraga.map((o) => ({ uraian: o.label, nilai: o.jumlah, satuan: 'buah' })))}

    ${subbab(6, 'Prasarana Kesehatan')}
    ${tabelUraian(sp.kesehatan.map((h) => ({ uraian: h.label, nilai: h.jumlah, satuan: 'unit' })))}

    ${subbab(7, 'Prasarana Pendidikan')}
    ${tabelUraian(sp.pendidikanSarpras.map((p) => ({ uraian: p.label, nilai: p.jumlah, satuan: 'unit' })))}

    ${subbab(8, 'Prasarana Hiburan dan Pariwisata')}
    ${tabelUraian(sp.pariwisata.map((p) => ({ uraian: p.label, nilai: p.jumlah, satuan: 'buah' })))}

    ${subbab(9, 'Prasarana Tempat Pembuangan Sampah (TPS) Umum')}
    <table class="isian">
      <tr><td class="lbl">Ketersediaan TPS Umum</td><td class="sep">:</td><td>${esc(sp.tpsUmum)}</td></tr>
    </table>
  `;

  const isi = `
  <div class="sheet break">
    ${kopSurat()}
    <div class="judul">
      <div class="t1">Profil ${esc(m.isAll ? 'Kelurahan Lebakgede' : `Rukun Warga ${m.rw.replace('RW ', '')}`)}</div>
      ${m.isAll ? '<div class="t2">Rekapitulasi 16 Rukun Warga</div>' : '<div class="t2">Kelurahan Lebakgede</div>'}
      <div class="nomor">Keadaan Bulan ${esc(m.bulan.charAt(0) + m.bulan.slice(1).toLowerCase())} Tahun ${esc(m.tahun)}</div>
    </div>

    ${babI}
    ${babII}
    ${babIII}
    ${babIV}

    ${pengesahan({ tempatTanggal, jabatan: jabatanTtd, nama: namaTtd, nip: m.isAll })}
  </div>`;

  openPrintDocumentWindow(wrapHtml(docTitle, sampul + isi), docTitle);
}

// ============================================================================
// 2. DOKUMEN TABEL UMUM (pengganti ekspor CSV)
// ============================================================================
export interface PrintTableOptions<T extends object = Record<string, unknown>> {
  title: string;
  subtitle?: string;
  columns: TableColumn[];
  data: T[];
  signatoryRole?: string;
  signatoryName?: string;
}

export function printOfficialTableDocument<T extends object = Record<string, unknown>>({
  title,
  subtitle,
  columns,
  data,
  signatoryRole = 'Lurah Lebakgede',
  signatoryName = '',
}: PrintTableOptions<T>) {
  if (!data || data.length === 0) {
    toast.warning('Tidak ada data untuk dicetak');
    return;
  }

  const cleanTitle = title.replace(/[-_]+/g, ' ').replace(/\s+/g, ' ').trim();
  const tanggal = tanggalIndonesia();
  const orientation: 'portrait' | 'landscape' = columns.length >= 6 ? 'landscape' : 'portrait';

  const rowsHtml = data
    .map((item, idx) => {
      const record = item as Record<string, unknown>;
      const cells = columns
        .map((col) => {
          const raw = record[col.key];
          let text: string;
          let cls = '';
          if (raw === undefined || raw === null || String(raw).trim() === '') {
            text = '-';
            cls = 'c';
          } else if (col.type === 'currency' && typeof raw === 'number') {
            text = formatRupiah(raw);
            cls = 'r';
          } else if (col.type === 'date') {
            text = formatIndonesianDate(String(raw));
            cls = 'c';
          } else if (typeof raw === 'number') {
            text = raw.toLocaleString('id-ID');
            cls = 'r';
          } else {
            text = String(raw);
          }
          return `<td class="${cls}">${esc(text)}</td>`;
        })
        .join('');
      return `<tr><td class="no">${idx + 1}.</td>${cells}</tr>`;
    })
    .join('');

  const body = `
  <div class="sheet">
    ${kopSurat()}
    <div class="judul">
      <div class="t1">Daftar ${esc(cleanTitle)}</div>
      <div class="nomor">${esc(subtitle || `Keadaan per tanggal ${tanggal}`)}</div>
    </div>

    <table class="tbl">
      <thead>
        <tr>
          <th class="no">No.</th>
          ${columns.map((c) => `<th>${esc(c.label)}</th>`).join('')}
        </tr>
        <tr class="idx">
          <th>1</th>
          ${columns.map((_, i) => `<th>${i + 2}</th>`).join('')}
        </tr>
      </thead>
      <tbody>${rowsHtml}</tbody>
    </table>
    <div class="catatan">Jumlah data: ${data.length.toLocaleString('id-ID')} baris.</div>

    ${pengesahan({
      tempatTanggal: `Bandung, ${tanggal}`,
      pengantar: 'Mengetahui,',
      jabatan: signatoryRole,
      nama: signatoryName,
      nip: true,
    })}
  </div>`;

  const docTitle = `Daftar ${cleanTitle}`;
  openPrintDocumentWindow(wrapHtml(docTitle, body, orientation), docTitle);
}
