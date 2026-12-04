import { NextResponse } from 'next/server';
import { PENDUDUK_API_CONFIGURED } from '@/lib/sheets';

// ============================================================================
// GET /api/penduduk/status
// ============================================================================
// Diagnosa konfigurasi backend. Hanya melaporkan ADA/TIDAK-nya sebuah nilai,
// panjang karakter, dan nama host — TIDAK pernah mengirim PIN atau URL penuh.
// Berguna memastikan apakah Environment Variables di Vercel sudah terbaca.

export const dynamic = 'force-dynamic';

export async function GET() {
  const rawUrl = process.env.PENDUDUK_API_URL ?? '';
  const rawPin = process.env.PENDUDUK_PIN ?? '';

  const url = rawUrl.trim();
  const pin = rawPin.trim();

  let urlHost = '';
  let urlValid = false;
  try {
    const u = new URL(url);
    urlHost = u.host;
    urlValid = u.pathname.endsWith('/exec');
  } catch {
    urlValid = false;
  }

  const problems: string[] = [];
  if (!url) problems.push('PENDUDUK_API_URL kosong atau tidak ada.');
  else if (!urlValid) problems.push('PENDUDUK_API_URL harus URL lengkap yang diakhiri /exec.');
  if (!pin) problems.push('PENDUDUK_PIN kosong atau tidak ada.');
  else if (pin.length < 6) problems.push('PENDUDUK_PIN kurang dari 6 karakter.');
  if (rawUrl !== url) problems.push('Nilai PENDUDUK_API_URL mengandung spasi di awal/akhir.');
  if (rawPin !== pin) problems.push('Nilai PENDUDUK_PIN mengandung spasi di awal/akhir.');

  return NextResponse.json({
    configured: PENDUDUK_API_CONFIGURED,
    environment: process.env.VERCEL_ENV || process.env.NODE_ENV || 'unknown',
    deployment: process.env.VERCEL_URL || null,
    variable: {
      PENDUDUK_API_URL: {
        present: Boolean(rawUrl),
        length: rawUrl.length,
        host: urlHost,
        endsWithExec: urlValid,
      },
      PENDUDUK_PIN: {
        present: Boolean(rawPin),
        length: rawPin.length,
        digitsOnly: /^\d+$/.test(pin),
      },
      AUTH_SECRET: {
        present: Boolean(process.env.AUTH_SECRET),
      },
    },
    problems,
    hint:
      problems.length === 0
        ? 'Konfigurasi lengkap. Jika masih gagal, PIN kemungkinan tidak cocok atau Web App belum di-deploy ulang di Apps Script.'
        : 'Isi variabel yang bermasalah di Vercel > Settings > Environment Variables (centang Production), lalu Redeploy.',
  });
}
