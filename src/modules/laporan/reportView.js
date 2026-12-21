import { appState } from '../../core/state.js';
import { formatRupiah } from '../../utils/formatters.js';

/**
 * Render grafik kepatuhan pembayaran per blok dan pratinjau pesan WhatsApp.
 */
export function renderLaporanView() {
  const byBlock = {};
  appState.residents.forEach((r) => {
    if (!byBlock[r.block]) byBlock[r.block] = { total: 0, paid: 0 };
    byBlock[r.block].total += 1;
    if (r.paid) byBlock[r.block].paid += 1;
  });

  const blockEl = document.getElementById('report-block-compliance');
  if (blockEl) {
    blockEl.innerHTML = Object.entries(byBlock)
      .map(([blk, stat]) => {
        const pct = Math.round((stat.paid / stat.total) * 100);
        return `
          <div class="space-y-1 text-xs">
            <div class="flex justify-between font-bold">
              <span>${blk}</span>
              <span>${stat.paid}/${stat.total} Unit Lunas (${pct}%)</span>
            </div>
            <div class="w-full h-2.5 bg-slate-100 rounded-full overflow-hidden">
              <div class="h-full bg-emerald-600 rounded-full" style="width:${pct}%"></div>
            </div>
          </div>`;
      })
      .join('');
  }

  const paidAll = appState.residents.filter((r) => r.paid).length;
  const waText =
    `*LAPORAN KAS & KEPATUHAN PAGUYUBAN PERMATA HIJAU*\n` +
    `Periode: Desember 2026\n\n` +
    `• Saldo Kas Lingkungan: *${formatRupiah(appState.kasBalance)}*\n` +
    `• Kepatuhan Iuran IPKL/IPL: *${paidAll} dari ${appState.residents.length} Unit Lunas*\n` +
    `• Antrean Verifikasi Manual: ${appState.yellowQueue.length} transaksi\n` +
    `• Petugas Bertugas Hari Ini: ${appState.attendanceLogs.length} personel\n\n` +
    `Terima kasih atas partisipasi seluruh warga dalam menjaga kebersihan dan keamanan lingkungan.`;

  const previewEl = document.getElementById('report-wa-preview');
  if (previewEl) previewEl.textContent = waText;
}

/**
 * Menyalin ringkasan laporan ke clipboard untuk dibagikan ke grup WhatsApp.
 */
export function copyWhatsAppReport(showToast) {
  const txt = document.getElementById('report-wa-preview')?.textContent || '';
  if (navigator.clipboard) {
    navigator.clipboard.writeText(txt).catch(() => {});
  }
  if (typeof showToast === 'function') {
    showToast('Ringkasan laporan WhatsApp berhasil disalin!', 'success');
  }
}
