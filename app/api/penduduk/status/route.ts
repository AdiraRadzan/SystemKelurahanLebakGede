import { NextResponse } from 'next/server';
import { PENDUDUK_API_CONFIGURED } from '@/lib/sheets';
import { PENDUDUK_DEFAULT_API_URL, resolveApiUrl, resolvePin } from '@/config/penduduk';

// ============================================================================
// GET /api/penduduk/status
// ============================================================================
// Diagnosa konfigurasi backend. Tidak pernah mengirim PIN.

export const dynamic = 'force-dynamic';

export async function GET() {
  const url = resolveApiUrl();
  const pin = resolvePin();
  const urlFromEnv = Boolean((process.env.PENDUDUK_API_URL ?? '').trim());

  let urlHost = '';
  let endsWithExec = false;
  try {
    const u = new URL(url);
    urlHost = u.host;
    endsWithExec = u.pathname.endsWith('/exec');
  } catch {
    endsWithExec = false;
  }

  const problems: string[] = [];
  if (!url) problems.push('URL backend tidak tersedia.');
  else if (!endsWithExec) problems.push('URL backend harus diakhiri /exec.');

  return NextResponse.json({
    configured: PENDUDUK_API_CONFIGURED,
    environment: process.env.VERCEL_ENV || process.env.NODE_ENV || 'unknown',
    deployment: process.env.VERCEL_URL || null,
    backendUrl: {
      host: urlHost,
      endsWithExec,
      source: urlFromEnv ? 'environment' : 'bawaan kode (config/penduduk.ts)',
      defaultConfigured: Boolean(PENDUDUK_DEFAULT_API_URL),
    },
    auth: {
      mode: pin ? 'pin' : 'terbuka',
      pinPresent: Boolean(pin),
      note: pin
        ? 'PIN diset: server login dulu sebelum mengakses data.'
        : 'PIN tidak diset: backend dipakai tanpa login (REQUIRE_PIN = false di Code.gs).',
    },
    problems,
    hint:
      problems.length === 0
        ? 'Konfigurasi lengkap. Tidak ada variabel yang perlu diisi.'
        : 'Periksa URL backend di config/penduduk.ts.',
  });
}
