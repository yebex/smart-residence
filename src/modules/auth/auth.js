import { DEFAULT_PROFILES, ROLE_PERMISSIONS } from '../../config/permissions.js';
import { appState, getInitialState, replaceAppState, saveAppState, STORAGE_KEY } from '../../core/state.js';
import { StorageSafe } from '../../core/storage.js';

let generatedOTPCode = '';

export function quickSwitchRole(roleKey, { renderApp, showToast }) {
  const profile = DEFAULT_PROFILES[roleKey] || DEFAULT_PROFILES.warga;
  const perms = ROLE_PERMISSIONS[roleKey] || ROLE_PERMISSIONS.warga;
  appState.currentUser = { ...profile };
  appState.activeTab = perms.defaultTab;
  saveAppState();
  renderApp();
  showToast(`Berhasil masuk sebagai ${profile.name} (${perms.roleLabel})`, 'success');
}

export function resetDemoData({ renderApp, showToast }) {
  StorageSafe.remove(STORAGE_KEY);
  const currentRole = appState.currentUser ? appState.currentUser.roleKey : null;
  const fresh = getInitialState();
  if (currentRole) {
    fresh.currentUser = { ...DEFAULT_PROFILES[currentRole] };
    fresh.activeTab = ROLE_PERMISSIONS[currentRole].defaultTab;
  }
  replaceAppState(fresh);
  renderApp();
  showToast('Data demo berhasil dikembalikan ke pengaturan awal.', 'info');
}

export function logoutUser({ renderApp, showToast }) {
  appState.currentUser = null;
  saveAppState();
  renderApp();
  showToast('Anda telah keluar dari sesi.', 'info');
}

export function sendMockWhatsAppOTP(showToast) {
  const phone = (document.getElementById('login-wa-phone')?.value || '').trim();
  if (phone.length < 9) {
    showToast('Masukkan nomor WhatsApp yang valid.', 'error');
    return;
  }
  generatedOTPCode = String(Math.floor(100000 + Math.random() * 900000));
  const box = document.getElementById('otp-verify-box');
  const hint = document.getElementById('otp-hint-banner');
  const input = document.getElementById('login-otp-input');
  if (box) box.classList.remove('hidden');
  if (hint) {
    hint.innerHTML = `Simulasi WA terkirim ke <b>${phone}</b>. Kode OTP Anda: <span class="font-mono font-extrabold text-sm underline">${generatedOTPCode}</span>`;
  }
  if (input) input.value = generatedOTPCode;
  showToast(`Kode OTP ${generatedOTPCode} dikirim ke WhatsApp`, 'success');
}

export function verifyWhatsAppOTP(deps) {
  const entered = (document.getElementById('login-otp-input')?.value || '').trim();
  if (!generatedOTPCode || entered !== generatedOTPCode) {
    deps.showToast('Kode OTP tidak cocok. Silakan klik Kirim OTP.', 'error');
    return;
  }
  const roleKey = document.getElementById('login-profile-select')?.value || 'warga';
  quickSwitchRole(roleKey, deps);
}

export function loginWithSocial(provider, { renderApp, showToast }) {
  const roleKey = document.getElementById('login-profile-select')?.value || 'warga';
  const profile = DEFAULT_PROFILES[roleKey] || DEFAULT_PROFILES.warga;
  appState.currentUser = { ...profile, authProvider: provider };
  appState.activeTab = ROLE_PERMISSIONS[roleKey].defaultTab;
  saveAppState();
  renderApp();
  showToast(`Login ${provider} berhasil: ${profile.name}`, 'success');
}
