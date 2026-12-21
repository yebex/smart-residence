import { ROLE_PERMISSIONS, DEFAULT_PROFILES } from '../config/permissions.js';
import { appState, saveAppState } from './state.js';

export function showToast(msg, type = 'info') {
  const box = document.getElementById('toast-container');
  if (!box) return;
  const colors = {
    success: 'bg-emerald-900 text-white border-emerald-700',
    error: 'bg-rose-900 text-white border-rose-700',
    warning: 'bg-amber-900 text-white border-amber-700',
    info: 'bg-slate-900 text-white border-slate-700'
  };
  const el = document.createElement('div');
  el.className = `pointer-events-auto px-4 py-3 rounded-2xl border shadow-xl text-xs font-bold flex items-center justify-between gap-3 transition ${colors[type] || colors.info}`;
  el.innerHTML = `<span>${msg}</span>`;
  box.appendChild(el);
  setTimeout(() => el.remove(), 3400);
}

export function openModal(title, bodyHTML) {
  const titleEl = document.getElementById('modal-title');
  const bodyEl = document.getElementById('modal-body');
  const overlay = document.getElementById('modal-overlay');
  if (titleEl) titleEl.textContent = title;
  if (bodyEl) bodyEl.innerHTML = bodyHTML;
  if (overlay) overlay.classList.remove('hidden');
}

export function closeModal() {
  const overlay = document.getElementById('modal-overlay');
  if (overlay) overlay.classList.add('hidden');
}

export function recordAudit(actionText) {
  const roleLabel = ROLE_PERMISSIONS[appState.currentUser?.roleKey]?.roleLabel || '';
  const actor = appState.currentUser ? `${appState.currentUser.name} (${roleLabel})` : 'Sistem';
  const now = new Date().toLocaleString('id-ID', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  });
  appState.auditLogs.unshift({ time: now, actor, action: actionText });
  if (appState.auditLogs.length > 40) appState.auditLogs.pop();
}

export function renderSOSBanner() {
  const banner = document.getElementById('global-sos-banner');
  const txt = document.getElementById('global-sos-text');
  if (!banner || !txt) return;
  if (appState.sosAlert) {
    banner.classList.remove('hidden');
    txt.textContent = `SINYAL DARURAT DARI UNIT ${appState.sosAlert.unit} (${appState.sosAlert.name}) • Pukul ${appState.sosAlert.time}`;
  } else {
    banner.classList.add('hidden');
  }
}

export function triggerSOSAlert(renderApp) {
  const u = appState.currentUser || DEFAULT_PROFILES.warga;
  appState.sosAlert = {
    unit: u.unit,
    name: u.name,
    time: new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' }) + ' WIB'
  };
  recordAudit(`Memicu Tombol Panik SOS dari Unit ${u.unit}`);
  saveAppState();
  renderApp();
  showToast('🚨 Sinyal Darurat SOS dikirim ke Pos Satpam & Ketua RT!', 'error');
}

export function resolveSOSAlert(renderApp) {
  appState.sosAlert = null;
  recordAudit('Menangani & mematikan sirene darurat SOS');
  saveAppState();
  renderApp();
  showToast('Status darurat SOS telah ditangani.', 'success');
}
