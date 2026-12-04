import { NextResponse } from 'next/server';
import { PENDUDUK_API_CONFIGURED } from '@/lib/sheets';
import { PENDUDUK_DEFAULT_API_URL, resolveApiUrl, resolvePin } from '@/config/penduduk';

// ============================================================================
// GET /api/penduduk/status
// ============================================================================
// Diagnosa konfigurasi backend. Hanya melaporkan ADA/TIDAK-nya sebuah nilai,
// panjang karakter, dan nama host — TIDAK pernah mengirim PIN atau URL penuh.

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
  if (!url) problems.push('URL backend tidak tersedia (nilai bawaan gagal dimuat).');
  else if (!endsWithExec) problems.push('URL backend harus diakhiri /exec.');
  if (!pin) problems.push('PENDUDUK_PIN kosong atau tidak ada.');
  else if (pin.length < 6) problems.push('PENDUDUK_PIN kurang dari 6 karakter.');
  if ((process.env.PENDUDUK_PIN ?? '') !== pin) {
    problems.push('Nilai PENDUDUK_PIN mengandung spasi di awal/akhir.');
  }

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
    variable: {
      PENDUDUK_PIN: {
        present: Boolean(pin),
        length: pin.length,
        digitsOnly: /^\d+$/.test(pin),
      },
      PENDUDUK_API_URL: {
        present: urlFromEnv,
        note: urlFromEnv
          ? 'diisi lewat environment variable'
          : 'tidak perlu diisi; memakai URL bawaan di kode',
      },
      AUTH_SECRET: {
        present: Boolean(process.env.AUTH_SECRET),
      },
    },
    problems,
    hint:
      problems.length === 0
        ? 'Konfigurasi lengkap. Jika masih gagal, PIN kemungkinan tidak cocok atau Web App belum di-deploy ulang di Apps Script.'
        : 'Isi PENDUDUK_PIN di Vercel > Settings > Environment Variables (centang Production), lalu Redeploy.',
  });
}
