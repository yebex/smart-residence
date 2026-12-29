import { DEFAULT_PROFILES, ROLE_PERMISSIONS } from '../../config/permissions.js';
import { isDemoMode } from '../../config/appMode.js';
import { isSupabaseConfigured } from '../../config/supabase.js';
import { appState, getInitialState, replaceAppState, saveAppState, STORAGE_KEY } from '../../core/state.js';
import { StorageSafe } from '../../core/storage.js';
import {
  signInWithGoogle,
  signInWithEmailPassword,
  getCurrentSession,
  signOutSupabase,
  buildProfileFromSession
} from '../../services/supabaseAuth.js';

let generatedOTPCode = '';

export function quickSwitchRole(roleKey, { renderApp, showToast }) {
  if (!isDemoMode()) {
    showToast('Fitur ganti profil cepat hanya tersedia di mode demo.', 'error');
    return;
  }
  const profile = DEFAULT_PROFILES[roleKey] || DEFAULT_PROFILES.warga;
  const perms = ROLE_PERMISSIONS[roleKey] || ROLE_PERMISSIONS.warga;
  appState.currentUser = { ...profile };
  appState.activeTab = perms.defaultTab;
  saveAppState();
  renderApp();
  showToast(`Berhasil masuk sebagai ${profile.name} (${perms.roleLabel})`, 'success');
}

export function resetDemoData({ renderApp, showToast }) {
  if (!isDemoMode()) {
    showToast('Reset data demo hanya tersedia di mode demo.', 'error');
    return;
  }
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
  if (!isDemoMode() && isSupabaseConfigured()) {
    signOutSupabase().catch(console.error);
  }
  renderApp();
  showToast('Anda telah keluar dari sesi.', 'info');
}

export async function restoreProductionSession({ renderApp, showToast }) {
  if (isDemoMode() || !isSupabaseConfigured()) return;
  const isAdminPortal = typeof window !== 'undefined' && Boolean(window.IS_ADMIN_PORTAL);
  try {
    const session = await getCurrentSession();
    if (session) {
      const profile = await buildProfileFromSession(session);
      if (profile) {
        if (isAdminPortal && profile.roleKey !== 'rt' && profile.roleKey !== 'admin_it') {
          await signOutSupabase();
          appState.currentUser = null;
          saveAppState();
          renderApp();
          showToast('Akses ditolak. Portal ini khusus Ketua RT & Admin IT.', 'error');
          return;
        }
        const isFreshLogin = !appState.currentUser || appState.currentUser.id !== profile.id;
        appState.currentUser = profile;
        const perms = ROLE_PERMISSIONS[profile.roleKey] || ROLE_PERMISSIONS.pending;
        if (!perms.tabs.includes(appState.activeTab)) {
          appState.activeTab = perms.defaultTab;
        }
        saveAppState();
        renderApp();
        if (isFreshLogin) {
          showToast(`Berhasil masuk sebagai ${profile.name} (${perms.roleLabel})`, 'success');
        }
      }
    } else if (appState.currentUser && !isDemoMode()) {
      appState.currentUser = null;
      saveAppState();
      renderApp();
    }
  } catch (err) {
    console.error('Gagal memulihkan sesi Supabase:', err);
  }
}

export async function loginAdminPortal(e, { renderApp, showToast }) {
  e?.preventDefault?.();
  if (!isSupabaseConfigured()) {
    showToast('Konfigurasi Supabase belum diisi.', 'error');
    return;
  }
  const email = (document.getElementById('admin-login-email')?.value || '').trim().toLowerCase();
  const password = document.getElementById('admin-login-password')?.value || '';
  if (!email || !password) {
    showToast('Email dan password wajib diisi.', 'error');
    return;
  }
  try {
    const data = await signInWithEmailPassword(email, password);
    const profile = await buildProfileFromSession(data?.session);
    if (!profile || (profile.roleKey !== 'rt' && profile.roleKey !== 'admin_it')) {
      await signOutSupabase();
      showToast('Akses ditolak. Akun ini bukan Ketua RT atau Admin IT.', 'error');
      return;
    }
    const perms = ROLE_PERMISSIONS[profile.roleKey];
    appState.currentUser = { ...profile, authProvider: 'AdminEmail' };
    appState.activeTab = perms.defaultTab;
    saveAppState();
    renderApp();
    showToast(`Selamat datang, ${profile.name} (${perms.roleLabel})`, 'success');
  } catch (err) {
    console.error('Admin login error:', err);
    showToast(`Login gagal: ${err?.message || 'email atau password salah.'}`, 'error');
  }
}

export function sendMockWhatsAppOTP(showToast) {
  const phone = (document.getElementById('login-wa-phone')?.value || '').trim();
  if (phone.length < 9) {
    showToast('Masukkan nomor WhatsApp yang valid.', 'error');
    return;
  }
  if (!isDemoMode()) {
    if (!isSupabaseConfigured()) {
      showToast('Layanan OTP WhatsApp production belum terhubung ke backend/Supabase.', 'error');
      return;
    }
    const box = document.getElementById('otp-verify-box');
    if (box) box.classList.remove('hidden');
    showToast('Permintaan OTP telah dikirim. Periksa WhatsApp Anda.', 'info');
    return;
  }
  generatedOTPCode = String(Math.floor(100000 + Math.random() * 900000));
  const box = document.getElementById('otp-verify-box');
  const hint = document.getElementById('otp-hint-banner');
  const input = document.getElementById('login-otp-input');
  if (box) box.classList.remove('hidden');
  if (hint) {
    hint.classList.remove('hidden');
    hint.innerHTML = `Simulasi WA terkirim ke <b>${phone}</b>. Kode OTP Anda: <span class="font-mono font-extrabold text-sm underline">${generatedOTPCode}</span>`;
  }
  if (input) input.value = generatedOTPCode;
  showToast(`Kode OTP ${generatedOTPCode} dikirim ke WhatsApp`, 'success');
}

export function verifyWhatsAppOTP(deps) {
  if (!isDemoMode()) {
    deps.showToast('Verifikasi OTP production belum terhubung ke backend/Supabase.', 'error');
    return;
  }
  const entered = (document.getElementById('login-otp-input')?.value || '').trim();
  if (!generatedOTPCode || entered !== generatedOTPCode) {
    deps.showToast('Kode OTP tidak cocok. Silakan klik Kirim OTP.', 'error');
    return;
  }
  const roleKey = document.getElementById('login-profile-select')?.value || 'warga';
  quickSwitchRole(roleKey, deps);
}

export async function loginWithSocial(provider, { renderApp, showToast }) {
  if (!isDemoMode()) {
    if (provider === 'Google') {
      if (!isSupabaseConfigured()) {
        showToast('Konfigurasi Supabase belum diisi.', 'error');
        return;
      }
      try {
        showToast('Mengarahkan ke halaman login Google...', 'info');
        await signInWithGoogle();
      } catch (err) {
        console.error('Google OAuth error:', err);
        showToast(`Gagal memulai login Google: ${err?.message || 'periksa pengaturan provider di Supabase.'}`, 'error');
      }
      return;
    }
    showToast(`Login ${provider} production belum diaktifkan.`, 'error');
    return;
  }
  const roleKey = document.getElementById('login-profile-select')?.value || 'warga';
  const profile = DEFAULT_PROFILES[roleKey] || DEFAULT_PROFILES.warga;
  appState.currentUser = { ...profile, authProvider: provider };
  appState.activeTab = ROLE_PERMISSIONS[roleKey].defaultTab;
  saveAppState();
  renderApp();
  showToast(`Login ${provider} berhasil: ${profile.name}`, 'success');
}
