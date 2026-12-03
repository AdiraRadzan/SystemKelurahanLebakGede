import { toast } from '@/lib/toast';
import { CompleteProfilReport } from '@/lib/profil-report-builder';
import { printOfficialProfilDocument } from '@/lib/print-official-docs';

export async function triggerOfficialProfilExcelDownload(
  rw: string = 'ALL',
  kesosList?: unknown[],
  ekbangList?: unknown[]
) {
  toast.info(
    'Menyiapkan Buku Profil Excel...',
    'Menyusun Cover MODEL E dan seluruh Bagian I–IV pada Sheet PROFIL (509 baris)...'
  );

  try {
    const res = await fetch('/api/export-profil', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        rw,
        kesosList,
        ekbangList,
        format: 'xlsx',
      }),
    });

    if (!res.ok) {
      let errMsg = `Status ${res.status}: ${res.statusText}`;
      try {
        const errJson = await res.json();
        if (errJson?.error) errMsg = errJson.error;
      } catch {
        // use default statusText
      }
      throw new Error(errMsg);
    }

    const blob = await res.blob();
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;

    const filename =
      rw === 'ALL'
        ? 'Profil-Kelurahan-Lebakgede-Lengkap-16RW.xlsx'
        : `Profil-Kelurahan-Lebakgede-${rw.replace(/\s+/g, '-')}-Lengkap.xlsx`;

    a.download = filename;
    document.body.appendChild(a);
    a.click();
    window.URL.revokeObjectURL(url);
    document.body.removeChild(a);

    toast.success(
      'Unduh Berhasil!',
      `File Excel resmi "${filename}" (Cover MODEL E + Sheet PROFIL lengkap Bagian I–IV) berhasil diunduh.`
    );
  } catch (err: unknown) {
    console.error('Download error:', err);
    try {
      const link = document.createElement('a');
      link.href = `/api/export-profil?rw=${encodeURIComponent(rw)}`;
      link.download = '';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    } catch {
      const msg = err instanceof Error ? err.message : 'Terjadi kesalahan saat memproses ekspor Excel.';
      toast.error('Gagal Mengunduh', msg);
    }
  }
}

export async function triggerOfficialProfilPrint(
  rw: string = 'ALL',
  kesosList?: unknown[],
  ekbangList?: unknown[]
) {
  toast.info(
    'Menyiapkan Dokumen Cetak Profil...',
    'Menggabungkan seluruh data Bagian I–IV Sheet PROFIL untuk dicetak / simpan PDF...'
  );

  try {
    const res = await fetch('/api/export-profil', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        rw,
        kesosList,
        ekbangList,
        format: 'json',
      }),
    });

    if (!res.ok) {
      let errMsg = `Status ${res.status}: ${res.statusText}`;
      try {
        const errJson = await res.json();
        if (errJson?.error) errMsg = errJson.error;
      } catch {
        // use default statusText
      }
      throw new Error(errMsg);
    }

    const payload = (await res.json()) as { ok?: boolean; report?: CompleteProfilReport; error?: string };
    if (!payload?.report) {
      throw new Error(payload?.error || 'Data laporan profil tidak ditemukan.');
    }

    printOfficialProfilDocument(payload.report);
  } catch (err: unknown) {
    console.error('Print profil error:', err);
    const msg = err instanceof Error ? err.message : 'Gagal menyiapkan dokumen cetak profil.';
    toast.error('Gagal Menyiapkan Dokumen', msg);
  }
}
