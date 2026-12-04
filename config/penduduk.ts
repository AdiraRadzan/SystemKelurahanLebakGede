// ============================================================================
// Konfigurasi backend Data Penduduk
// ============================================================================
// URL Web App Apps Script BUKAN rahasia: tanpa PIN, endpoint ini hanya
// menjawab `wrong_pin` dan tidak membocorkan data apa pun. Karena itu URL
// ditanam di sini supaya deployment cukup menyetel PENDUDUK_PIN saja.
//
// PIN tetap HANYA boleh lewat environment variable (`PENDUDUK_PIN`), karena
// dengan URL + PIN siapa pun bisa membaca data warga.

export const PENDUDUK_DEFAULT_API_URL =
  'https://script.google.com/macros/s/AKfycbzyXdqN0fC2Y-nzB_t55bi0ZHYdWPyzuwqo8dYrTKrNZx1YqKUHINdaytPSzwLW4wE_ag/exec';

/** URL backend: environment variable menang, kalau kosong pakai nilai di atas. */
export function resolveApiUrl(): string {
  const fromEnv = (process.env.PENDUDUK_API_URL ?? '').trim();
  return fromEnv || PENDUDUK_DEFAULT_API_URL;
}

/** PIN admin Apps Script. Hanya dari environment variable. */
export function resolvePin(): string {
  return (process.env.PENDUDUK_PIN ?? '').trim();
}
