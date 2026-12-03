import { NextRequest, NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { COOKIE_NAME, verifySession } from '@/lib/auth';
import { generateOfficialProfilExcel } from '@/lib/excel-profil-generator';
import { buildCompleteProfilReport, PengurusSheetRow } from '@/lib/profil-report-builder';
import { MOCK_PROFIL_KESOS_RW } from '@/data/mock-kesos-profil';
import { MOCK_PROFIL_EKBANG_RW } from '@/data/mock-ekbang-profil';
import { PENDUDUK_API_CONFIGURED, listPenduduk, listTable } from '@/lib/sheets';
import type { PendudukRecord } from '@/types/penduduk';

async function ensureLurah(): Promise<NextResponse | null> {
  const cookieStore = await cookies();
  const session = await verifySession(cookieStore.get(COOKIE_NAME)?.value);
  if (!session) {
    return NextResponse.json({ error: 'Sesi berakhir, silakan login kembali' }, { status: 401 });
  }
  if (session.role !== 'lurah') {
    return NextResponse.json({ error: 'Laporan Profil Kelurahan hanya dapat diekspor oleh Lurah' }, { status: 403 });
  }
  return null;
}

async function fetchSheetsSources(): Promise<{
  pendudukList: PendudukRecord[];
  pengurusList: PengurusSheetRow[];
}> {
  if (!PENDUDUK_API_CONFIGURED) {
    return { pendudukList: [], pengurusList: [] };
  }

  const [pendudukRes, pengurusRes] = await Promise.allSettled([
    listPenduduk(),
    listTable<PengurusSheetRow>('pengurus'),
  ]);

  return {
    pendudukList: pendudukRes.status === 'fulfilled' ? pendudukRes.value : [],
    pengurusList: pengurusRes.status === 'fulfilled' ? pengurusRes.value : [],
  };
}

export async function GET(request: NextRequest) {
  const denied = await ensureLurah();
  if (denied) return denied;
  try {
    const { searchParams } = new URL(request.url);
    const rw = searchParams.get('rw') || 'ALL';
    const format = searchParams.get('format') || 'xlsx';

    const kesosData = MOCK_PROFIL_KESOS_RW;
    const ekbangData = MOCK_PROFIL_EKBANG_RW;
    const { pendudukList, pengurusList } = await fetchSheetsSources();

    const report = buildCompleteProfilReport({
      rw,
      kesosData,
      ekbangData,
      pendudukList,
      pengurusList,
    });

    if (format === 'json') {
      return NextResponse.json({ ok: true, report });
    }

    const buffer = await generateOfficialProfilExcel({
      rw,
      kesosData,
      ekbangData,
      prebuiltReport: report,
    });

    const filename =
      rw === 'ALL'
        ? `Profil-Kelurahan-Lebakgede-Lengkap-16RW.xlsx`
        : `Profil-Kelurahan-Lebakgede-${rw.replace(/\s+/g, '-')}-Lengkap.xlsx`;

    return new NextResponse(new Uint8Array(buffer), {
      status: 200,
      headers: {
        'Content-Type':
          'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
        'Content-Disposition': `attachment; filename="${filename}"`,
      },
    });
  } catch (error: unknown) {
    console.error('Export Profil Error:', error);
    const msg = error instanceof Error ? error.message : 'Gagal membuat file laporan profil';
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  const denied = await ensureLurah();
  if (denied) return denied;
  try {
    const body = await request.json();
    const { rw = 'ALL', kesosList, ekbangList, format = 'xlsx' } = body;

    const kesosData =
      Array.isArray(kesosList) && kesosList.length > 0 ? kesosList : MOCK_PROFIL_KESOS_RW;
    const ekbangData =
      Array.isArray(ekbangList) && ekbangList.length > 0 ? ekbangList : MOCK_PROFIL_EKBANG_RW;

    const { pendudukList, pengurusList } = await fetchSheetsSources();

    const report = buildCompleteProfilReport({
      rw,
      kesosData,
      ekbangData,
      pendudukList,
      pengurusList,
    });

    if (format === 'json') {
      return NextResponse.json({ ok: true, report });
    }

    const buffer = await generateOfficialProfilExcel({
      rw,
      kesosData,
      ekbangData,
      prebuiltReport: report,
    });

    const filename =
      rw === 'ALL'
        ? `Profil-Kelurahan-Lebakgede-Lengkap-16RW.xlsx`
        : `Profil-Kelurahan-Lebakgede-${rw.replace(/\s+/g, '-')}-Lengkap.xlsx`;

    return new NextResponse(new Uint8Array(buffer), {
      status: 200,
      headers: {
        'Content-Type':
          'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
        'Content-Disposition': `attachment; filename="${filename}"`,
      },
    });
  } catch (error: unknown) {
    console.error('Export Profil Error:', error);
    const msg = error instanceof Error ? error.message : 'Gagal membuat file laporan profil';
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}
