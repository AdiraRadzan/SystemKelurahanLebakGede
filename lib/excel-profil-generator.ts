import ExcelJS from 'exceljs';
import path from 'path';
import fs from 'fs';
import { ProfilKesosRwData, ProfilKesosAggregate } from '@/types/kesos';
import { ProfilEkbangRwData } from '@/types/ekbang';
import { PendudukRecord } from '@/types/penduduk';
import {
  buildCompleteProfilReport,
  CompleteProfilReport,
  PengurusSheetRow,
} from '@/lib/profil-report-builder';

export interface GenerateOptions {
  rw: string; // 'ALL' or 'RW 01' .. 'RW 16'
  kesosData: ProfilKesosRwData[];
  ekbangData: ProfilEkbangRwData[];
  aggKesos?: ProfilKesosAggregate;
  aggEkbang?: unknown;
  pendudukList?: PendudukRecord[];
  pengurusList?: PengurusSheetRow[];
  namaKetuaRw?: string;
  bulan?: string;
  tahun?: number;
  prebuiltReport?: CompleteProfilReport;
}

export async function generateOfficialProfilExcel(options: GenerateOptions): Promise<Buffer> {
  const report =
    options.prebuiltReport ||
    buildCompleteProfilReport({
      rw: options.rw,
      kesosData: options.kesosData,
      ekbangData: options.ekbangData,
      pendudukList: options.pendudukList,
      pengurusList: options.pengurusList,
      namaKetuaRw: options.namaKetuaRw,
      bulan: options.bulan,
      tahun: options.tahun,
    });

  // Gunakan template_master.xlsx terlebih dahulu karena memiliki border & merge resmi penuh,
  // lalu sisakan hanya sheet MODEL E dan PROFIL sesuai standar laporan profil kelurahan.
  const candidatePaths = [
    path.join(process.cwd(), 'data', 'template_master.xlsx'),
    path.join(process.cwd(), 'data', 'template_profil.xlsx'),
  ];

  let templatePath = '';
  for (const p of candidatePaths) {
    if (fs.existsSync(p)) {
      templatePath = p;
      break;
    }
  }

  if (!templatePath) {
    throw new Error(
      `Master template data/template_master.xlsx tidak ditemukan. Lokasi dicari: ${candidatePaths[0]}`
    );
  }

  const outWb = new ExcelJS.Workbook();
  await outWb.xlsx.readFile(templatePath);

  // Hapus sheet selain MODEL E dan PROFIL agar file ekspor fokus pada Cover MODEL E + Sheet PROFIL (509 baris)
  for (const ws of [...outWb.worksheets]) {
    if (ws.name !== 'MODEL E' && ws.name !== 'PROFIL') {
      outWb.removeWorksheet(ws.id);
    }
  }

  const modelESheet = outWb.getWorksheet('MODEL E');
  const profilSheet = outWb.getWorksheet('PROFIL');

  if (!profilSheet) {
    throw new Error('Sheet PROFIL tidak ditemukan di master template.');
  }

  const setCell = (sheet: ExcelJS.Worksheet, col: string, row: number, val: ExcelJS.CellValue) => {
    sheet.getCell(`${col}${row}`).value = val;
  };

  // Bersihkan catatan internal pengembangan jika ada pada template
  const devNoteAddresses = [
    'E5', 'G124', 'E131', 'E136', 'F154', 'E169', 'E180',
    'E393', 'E414', 'E425', 'E443', 'E447', 'E451', 'E459', 'E492', 'E496',
    'K382', 'L382', 'K390',
  ];
  for (const addr of devNoteAddresses) {
    const c = profilSheet.getCell(addr);
    const v = String(c.value ?? '').toLowerCase().trim();
    if (
      v.includes('sie ') ||
      v === 'kesos' ||
      v === 'ekbang' ||
      addr === 'K382' ||
      addr === 'L382' ||
      addr === 'K390'
    ) {
      c.value = null;
    }
  }

  // =========================================================================
  // 1. POPULATE SHEET: MODEL E (COVER PROFIL RESMI)
  // =========================================================================
  if (modelESheet) {
    setCell(modelESheet, 'A', 3, 'PROFIL');
    setCell(modelESheet, 'A', 4, report.meta.rwCoverTitle);
    setCell(modelESheet, 'A', 5, `KELURAHAN ${report.meta.kelurahan}`);
    setCell(modelESheet, 'A', 6, `KECAMATAN ${report.meta.kecamatan}`);
    setCell(modelESheet, 'A', 7, `KOTA ${report.meta.kota}`);
    setCell(modelESheet, 'A', 8, `TAHUN ${report.meta.tahun}`);

    setCell(modelESheet, 'C', 11, report.meta.rwShortLabel);
    setCell(modelESheet, 'C', 12, report.meta.kelurahan);
    setCell(modelESheet, 'C', 13, report.meta.kecamatan);
    setCell(modelESheet, 'C', 14, report.meta.kota);
    setCell(modelESheet, 'C', 15, report.meta.bulan);
    setCell(modelESheet, 'C', 16, report.meta.tahun);

    setCell(modelESheet, 'E', 22, `Bandung, ${report.meta.tanggalCetak}`);
    setCell(modelESheet, 'E', 24, report.meta.jabatanPenandatangan);
    setCell(modelESheet, 'E', 27, report.meta.namaPenandatangan);
  }

  // =========================================================================
  // 2. POPULATE SHEET: PROFIL (SELURUH BAGIAN I s/d IV — 509 BARIS)
  // =========================================================================

  // --- BAGIAN I.A: LEGALITAS KEPENGURUSAN RW (Rows 7-9) ---
  setCell(profilSheet, 'L', 7, ` ${report.kelembagaan.legalitas.skDari}`);
  setCell(profilSheet, 'L', 8, ` ${report.kelembagaan.legalitas.nomorSk}`);
  setCell(profilSheet, 'L', 9, ` ${report.kelembagaan.legalitas.tanggalSk}`);

  // --- BAGIAN I.B: JUMLAH PERSONAL KEPENGURUSAN RW (Rows 12-21) ---
  const prw = report.kelembagaan.pengurusRw;
  setCell(profilSheet, 'L', 12, prw.ketua);
  setCell(profilSheet, 'L', 13, prw.sekretaris);
  setCell(profilSheet, 'L', 14, prw.bendahara);
  setCell(profilSheet, 'L', 16, prw.seksiAgama);
  setCell(profilSheet, 'L', 17, prw.seksiEkbang);
  setCell(profilSheet, 'L', 18, prw.seksiKebersihan);
  setCell(profilSheet, 'L', 19, prw.seksiTrantibum);
  setCell(profilSheet, 'L', 20, prw.seksiKesos);
  setCell(profilSheet, 'L', 21, prw.seksiInformasi);

  // --- BAGIAN I.C: KEPENGURUSAN RT.01 s/d RT.10 (Rows 24-122) ---
  // Tiap blok RT berjarak 10 baris dimulai pada baris 24 (RT.01 = 24..32, RT.02 = 34..42, ..., RT.10 = 114..122)
  report.kelembagaan.pengurusRt.forEach((rtItem, idx) => {
    const baseRow = 24 + idx * 10;
    const rtNumStr = String(idx + 1).padStart(2, '0');
    // Perbaiki label sub-judul Seksi RT.06..RT.10 yang salah ketik jadi RT.05 di template asli
    setCell(profilSheet, 'D', baseRow + 4, `Seksi-Seksi Lingkup RT.${rtNumStr}`);

    setCell(profilSheet, 'L', baseRow + 1, ` ${rtItem.ketua}`);
    setCell(profilSheet, 'L', baseRow + 2, ` ${rtItem.sekretaris}`);
    setCell(profilSheet, 'L', baseRow + 3, ` ${rtItem.bendahara}`);

    setCell(profilSheet, 'L', baseRow + 5, rtItem.seksiPembangunan);
    setCell(profilSheet, 'L', baseRow + 6, rtItem.seksiKesos);
    setCell(profilSheet, 'L', baseRow + 7, rtItem.seksiPemuda);
    setCell(profilSheet, 'L', baseRow + 8, rtItem.seksiWanita);
  });

  // --- BAGIAN I.D: ORGANISASI KEMASYARAKATAN (Rows 125-129) ---
  const orm = report.kelembagaan.ormas;
  setCell(profilSheet, 'L', 125, orm.karangTarunaUnit);
  setCell(profilSheet, 'O', 125, orm.karangTarunaAnggota);

  setCell(profilSheet, 'L', 126, orm.posyanduUnit);
  setCell(profilSheet, 'O', 126, orm.posyanduKaderAktif);

  setCell(profilSheet, 'L', 127, orm.kelompokPengajian);
  setCell(profilSheet, 'O', 127, 0);

  setCell(profilSheet, 'L', 128, orm.kelompokArisan);
  setCell(profilSheet, 'O', 128, 0);

  setCell(profilSheet, 'L', 129, orm.relawanKebencanaan > 0 ? 1 : 0);
  setCell(profilSheet, 'O', 129, orm.relawanKebencanaan);

  // --- BAGIAN I.F: KELEMBAGAAN EKONOMI 16 JENIS USAHA (Rows 137-152) ---
  report.kelembagaan.ekonomi.forEach((eko, idx) => {
    const row = 137 + idx;
    setCell(profilSheet, 'H', row, eko.unit);
    if (eko.tenagaKerja !== null) {
      setCell(profilSheet, 'L', row, eko.tenagaKerja);
    }
  });

  // --- BAGIAN I.G: LEMBAGA PENDIDIKAN 13 ITEM (Rows 155-167) ---
  report.kelembagaan.pendidikan.forEach((p, idx) => {
    const row = 155 + idx;
    setCell(profilSheet, 'I', row, p.unit);
    setCell(profilSheet, 'M', row, p.peserta);
  });

  // --- BAGIAN I.H: KELEMBAGAAN KEAMANAN (Rows 170-178) ---
  const km = report.kelembagaan.keamanan;
  setCell(profilSheet, 'I', 170, km.posKeamanan);
  setCell(profilSheet, 'L', 170, km.posKeamanan);
  setCell(profilSheet, 'N', 170, 0);

  setCell(profilSheet, 'I', 171, km.linmas);
  setCell(profilSheet, 'I', 172, km.satpam);

  setCell(profilSheet, 'I', 173, km.cctv);
  setCell(profilSheet, 'L', 173, km.cctv);
  setCell(profilSheet, 'N', 173, 0);

  setCell(profilSheet, 'I', 174, km.cerminTikung);
  setCell(profilSheet, 'L', 174, km.cerminTikung);
  setCell(profilSheet, 'N', 174, 0);

  setCell(profilSheet, 'I', 175, km.titikRawanKejahatan);
  setCell(profilSheet, 'I', 176, km.apar);
  setCell(profilSheet, 'I', 177, km.kojing);
  setCell(profilSheet, 'I', 178, km.titikSumberAir);
  setCell(profilSheet, 'L', 178, km.titikSumberAir);
  setCell(profilSheet, 'N', 178, 0);

  // --- BAGIAN II: SUMBER DAYA ALAM (Rows 181-265) ---
  setCell(profilSheet, 'I', 181, report.sda.luasWilayah);
  setCell(profilSheet, 'I', 182, report.sda.luasPermukiman);
  setCell(profilSheet, 'I', 183, report.sda.luasKuburan);
  setCell(profilSheet, 'I', 184, report.sda.luasPertanian);
  setCell(profilSheet, 'I', 185, report.sda.luasTaman);
  setCell(profilSheet, 'I', 186, report.sda.luasPerkantoran);
  setCell(profilSheet, 'I', 187, report.sda.luasPrasaranaLain);
  setCell(profilSheet, 'I', 188, report.sda.titikParkir);

  // II.B Orbitas (Sungai, Rawan Banjir, Bebas Banjir)
  setCell(profilSheet, 'H', 191, report.sda.jumlahSungai);
  report.sda.orbitasPerRt.forEach((orb, idx) => {
    setCell(profilSheet, 'L', 193 + idx, orb.sungai);
    setCell(profilSheet, 'G', 205 + idx, orb.rawanBanjir);
    setCell(profilSheet, 'G', 217 + idx, orb.bebasBanjir);
    setCell(profilSheet, 'G', 242 + idx, orb.sumurResapan);
    setCell(profilSheet, 'G', 256 + idx, orb.taman);
  });

  // II.C Air Minum (Rows 230-233) & Kualitas Air Minum (Rows 236-239)
  report.sda.airMinum.forEach((air, idx) => {
    setCell(profilSheet, 'G', 230 + idx, air.unit);
    setCell(profilSheet, 'J', 230 + idx, air.penggunaKk);

    setCell(profilSheet, 'H', 236 + idx, air.kondisiBaik);
    setCell(profilSheet, 'L', 236 + idx, air.kondisiKurangBaik);
  });

  setCell(profilSheet, 'E', 253, `: ${report.sda.udara}`);

  // --- BAGIAN III: POTENSI SUMBER DAYA MANUSIA (Rows 270-390) ---
  // III.A Umur (hapus formula COUNTIFS ke MASTER agar tidak #REF!, gunakan nilai nyata + SUM mandiri)
  const findUmur = (key: number | '<1' | '>60') =>
    report.sdm.umurList.find((u) => u.ageKey === key) || { lk: 0, pr: 0, jumlah: 0 };

  // Blok atas: baris 270..287 => kiri (<1..17), kanan (18..35)
  for (let i = 0; i < 18; i++) {
    const row = 270 + i;
    const leftKey: number | '<1' = i === 0 ? '<1' : i;
    const rightKey = 18 + i;
    const uLeft = findUmur(leftKey);
    const uRight = findUmur(rightKey);

    setCell(profilSheet, 'D', row, uLeft.lk);
    setCell(profilSheet, 'E', row, uLeft.pr);
    setCell(profilSheet, 'F', row, { formula: `SUM(D${row}:E${row})`, result: uLeft.jumlah });

    setCell(profilSheet, 'H', row, uRight.lk);
    setCell(profilSheet, 'I', row, uRight.pr);
    setCell(profilSheet, 'J', row, { formula: `SUM(H${row}:I${row})`, result: uRight.jumlah });
  }

  // Blok bawah: baris 290..307 => kiri (36..53), kanan baris 290..296 (54..60), baris 297 (>60)
  for (let i = 0; i < 18; i++) {
    const row = 290 + i;
    const uLeft = findUmur(36 + i);
    setCell(profilSheet, 'D', row, uLeft.lk);
    setCell(profilSheet, 'E', row, uLeft.pr);
    setCell(profilSheet, 'F', row, { formula: `SUM(D${row}:E${row})`, result: uLeft.jumlah });

    if (i < 7) {
      const uRight = findUmur(54 + i);
      setCell(profilSheet, 'H', row, uRight.lk);
      setCell(profilSheet, 'I', row, uRight.pr);
      setCell(profilSheet, 'J', row, { formula: `SUM(H${row}:I${row})`, result: uRight.jumlah });
    } else if (i === 7) {
      const uOver60 = findUmur('>60');
      setCell(profilSheet, 'H', row, uOver60.lk);
      setCell(profilSheet, 'I', row, uOver60.pr);
      setCell(profilSheet, 'J', row, { formula: `SUM(H${row}:I${row})`, result: uOver60.jumlah });
    }
  }

  // Total Umur pada baris 299
  const sumUmurLk = report.sdm.umurList.reduce((a, b) => a + b.lk, 0);
  const sumUmurPr = report.sdm.umurList.reduce((a, b) => a + b.pr, 0);
  setCell(profilSheet, 'H', 299, {
    formula: 'SUM(D270:D287,H270:H287,D290:D307,H290:H297)',
    result: sumUmurLk,
  });
  setCell(profilSheet, 'I', 299, {
    formula: 'SUM(E270:E287,I270:I287,E290:E307,I290:I297)',
    result: sumUmurPr,
  });
  setCell(profilSheet, 'J', 299, {
    formula: 'H299+I299',
    result: sumUmurLk + sumUmurPr,
  });

  // III.B Pendidikan (Rows 310-334)
  report.sdm.pendidikanList.forEach((p, idx) => {
    setCell(profilSheet, 'I', 310 + idx, p.jumlah);
  });
  setCell(profilSheet, 'I', 334, {
    formula: 'SUM(I310:I333)',
    result: report.sdm.totalPendidikan,
  });

  // III.C Cacat Mental & Fisik (Rows 338-349)
  report.sdm.cacatFisik.forEach((cf, idx) => {
    setCell(profilSheet, 'I', 338 + idx, cf.jumlah);
  });
  setCell(profilSheet, 'I', 344, {
    formula: 'SUM(I338:I343)',
    result: report.sdm.totalCacatFisik,
  });

  report.sdm.cacatMental.forEach((cm, idx) => {
    setCell(profilSheet, 'I', 346 + idx, cm.jumlah);
  });
  setCell(profilSheet, 'I', 349, {
    formula: 'SUM(I346:I348)',
    result: report.sdm.totalCacatMental,
  });

  // III.D Tenaga Kerja (Rows 352-354)
  setCell(profilSheet, 'I', 352, report.sdm.tenagaKerja.usia15_60);
  setCell(profilSheet, 'I', 353, report.sdm.tenagaKerja.ibuRumahTangga);
  setCell(profilSheet, 'I', 354, report.sdm.tenagaKerja.masihSekolah);

  // III.D Mata Pencaharian Pokok (Rows 357-382)
  report.sdm.mataPencaharian.forEach((mp, idx) => {
    const row = 357 + idx;
    setCell(profilSheet, 'C', row, mp.no);
    setCell(profilSheet, 'I', row, mp.jumlah);
  });
  setCell(profilSheet, 'I', 382, {
    formula: 'SUM(I357:I381)',
    result: report.sdm.totalMataPencaharian,
  });

  // III.E Agama (Rows 385-390)
  report.sdm.agama.forEach((ag, idx) => {
    setCell(profilSheet, 'I', 385 + idx, ag.jumlah);
  });
  setCell(profilSheet, 'I', 390, {
    formula: 'SUM(I385:I389)',
    result: report.sdm.totalAgama,
  });

  // --- BAGIAN IV: POTENSI PRASARANA DAN SARANA (Rows 396-509) ---
  // IV.A Transportasi
  report.sarpras.transportasiJalan.forEach((jln, idx) => {
    setCell(profilSheet, 'I', 396 + idx, jln.meter);
  });
  report.sarpras.transportasiJembatan.forEach((jmb, idx) => {
    setCell(profilSheet, 'I', 400 + idx, jmb.unit);
  });
  report.sarpras.transportasiDarat.forEach((td, idx) => {
    setCell(profilSheet, 'I', 404 + idx, td.status);
  });
  report.sarpras.transportasiUdara.forEach((tu, idx) => {
    setCell(profilSheet, 'I', 410 + idx, tu.status);
  });

  // IV.B Komunikasi (Rows 416-419 & 421-423)
  setCell(profilSheet, 'I', 416, report.sarpras.komunikasi[0]?.nilai ?? 0);
  setCell(profilSheet, 'I', 417, report.sarpras.komunikasi[1]?.nilai ?? 0);
  setCell(profilSheet, 'I', 418, report.sarpras.komunikasi[2]?.nilai ?? 0);
  setCell(profilSheet, 'I', 419, report.sarpras.komunikasi[3]?.nilai ?? 0);
  setCell(profilSheet, 'I', 421, report.sarpras.komunikasi[4]?.nilai ?? 0);
  setCell(profilSheet, 'I', 422, report.sarpras.komunikasi[5]?.nilai ?? 0);
  setCell(profilSheet, 'I', 423, report.sarpras.komunikasi[6]?.nilai ?? 0);

  // IV.C Prasarana Air Bersih & MCK (Rows 427-441)
  const ab = report.sarpras.airBersih;
  setCell(profilSheet, 'I', 427, ab.sumurPompaUnit);
  setCell(profilSheet, 'I', 428, ab.sumurGaliUnit);
  setCell(profilSheet, 'I', 429, ab.hidranUmumUnit);
  setCell(profilSheet, 'I', 430, ab.mckUnit);
  setCell(profilSheet, 'I', 431, ab.pamUnit);
  setCell(profilSheet, 'I', 432, ab.sumurGaliKk);
  setCell(profilSheet, 'I', 433, ab.hidranUmumKk);
  setCell(profilSheet, 'I', 434, ab.sumurPompaKk);
  setCell(profilSheet, 'I', 435, ab.perpipaanKk);
  setCell(profilSheet, 'I', 436, ab.pamKk);
  setCell(profilSheet, 'I', 437, ab.mckKk);
  setCell(profilSheet, 'I', 439, ab.kondisiSumurPompaBaik);
  setCell(profilSheet, 'I', 440, ab.kondisiHidranUmumBaik);
  setCell(profilSheet, 'I', 441, ab.kondisiMckBaik);

  // IV.D Drainase (Rows 444-445)
  setCell(profilSheet, 'I', 444, report.sarpras.drainase.unit);
  setCell(profilSheet, 'I', 445, report.sarpras.drainase.kondisi);

  // IV.E Pemerintahan (Rows 448-449)
  setCell(profilSheet, 'I', 448, report.sarpras.pemerintahan.kantorRwUnit);
  setCell(profilSheet, 'I', 449, report.sarpras.pemerintahan.kepemilikan);

  // IV.F Peribadatan (Rows 452-457)
  report.sarpras.peribadatan.forEach((ib, idx) => {
    setCell(profilSheet, 'I', 452 + idx, ib.jumlah);
  });

  // IV.G Olahraga (Rows 460-468)
  report.sarpras.olahraga.forEach((ol, idx) => {
    setCell(profilSheet, 'I', 460 + idx, ol.jumlah);
  });

  // IV.H Kesehatan (Rows 471-480)
  report.sarpras.kesehatan.forEach((ks, idx) => {
    setCell(profilSheet, 'I', 471 + idx, ks.jumlah);
  });

  // IV.I Pendidikan (Rows 483-490)
  report.sarpras.pendidikanSarpras.forEach((pd, idx) => {
    setCell(profilSheet, 'I', 483 + idx, pd.jumlah);
  });

  // IV.J Penerangan (Rows 493-494)
  setCell(profilSheet, 'I', 493, report.sarpras.penerangan.lampuGang);
  setCell(profilSheet, 'I', 494, report.sarpras.penerangan.kondisi);

  // IV.K Hiburan / Pariwisata (Rows 497-507)
  report.sarpras.pariwisata.forEach((pw, idx) => {
    setCell(profilSheet, 'I', 497 + idx, pw.jumlah);
  });

  // IV.L TPS Umum (Row 509)
  setCell(profilSheet, 'I', 509, report.sarpras.tpsUmum);

  outWb.calcProperties.fullCalcOnLoad = true;

  const arr = await outWb.xlsx.writeBuffer();
  return Buffer.from(arr as ArrayBuffer);
}
