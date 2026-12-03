import React from 'react';
import { notFound, redirect } from 'next/navigation';
import { cookies } from 'next/headers';
import { COOKIE_NAME, verifySession } from '@/lib/auth';
import { getModuleConfig } from '@/config/modules';
import { TabelView } from '@/components/tabel/tabel-view';
import { PENDUDUK_API_CONFIGURED, listTable } from '@/lib/sheets';

interface PengurusRwPageProps {
  params: Promise<{ role: string; rw: string }>;
}

export default async function PengurusRwPage({ params }: PengurusRwPageProps) {
  const { role, rw } = await params;

  const cookieStore = await cookies();
  const token = cookieStore.get(COOKIE_NAME)?.value;
  const session = await verifySession(token);

  if (!session) {
    redirect('/login?pesan=sesi_berakhir');
  }

  if (session.role !== role) {
    redirect('/akses-ditolak');
  }

  const config = getModuleConfig(role, 'pengurus');
  if (!config) {
    notFound();
  }

  let rows: Record<string, unknown>[] = [];
  let error: string | null = null;

  if (!PENDUDUK_API_CONFIGURED) {
    error =
      'Basis data Google Sheets belum tersambung. Isi PENDUDUK_API_URL dan PENDUDUK_PIN di Environment Variables Vercel (versi online) atau di .env.local (versi lokal).';
  } else {
    try {
      rows = await listTable('pengurus');
    } catch (err) {
      error = err instanceof Error ? err.message : 'Gagal memuat data.';
    }
  }

  const activeGroup = decodeURIComponent(rw);

  return (
    <TabelView
      table="pengurus"
      config={config}
      role={role}
      initialItems={rows}
      initialError={error}
      groupBy="Wilayah"
      groupLabel="RW"
      activeGroup={activeGroup}
    />
  );
}
