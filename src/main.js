import { ROLE_PERMISSIONS } from './config/permissions.js';
import { isDemoMode } from './config/appMode.js';
import { appState, loadAppState, saveAppState } from './core/state.js';
import { showToast, openModal, closeModal, renderSOSBanner, triggerSOSAlert, resolveSOSAlert } from './core/ui.js';

// Auth & Laporan
import { quickSwitchRole, resetDemoData, logoutUser, sendMockWhatsAppOTP, verifyWhatsAppOTP, loginWithSocial, loginAdminPortal, restoreProductionSession } from './modules/auth/auth.js';
import { renderOnboardingView, switchOnboardingType, setOnboardingKtpFile, submitOnboardingForm, checkOnboardingApprovalStatus, loadOnboardingStatusFromServer } from './modules/auth/onboarding.js';
import { renderLaporanView, copyWhatsAppReport } from './modules/laporan/reportView.js';

// Warga
import { switchWargaSubTab, renderWargaView } from './modules/warga/wargaView.js';
import { runSmartOCRSimulation } from './modules/warga/ocrScanner.js';
import { createGuestPass, shareGuestPassWA, submitFacilityBooking, openAddUMKMModal, saveNewUMKM, castEVote } from './modules/warga/community.js';

// Bendahara
import { renderBendaharaView } from './modules/bendahara/kasView.js';
import { approveYellowTx, rejectYellowTx, calculateProRataFee, openNewExpenseModal, saveNewExpense, issueNewMonthlyBills, openCorrectionModal, saveCorrectionTx } from './modules/bendahara/reconciliation.js';

// Karyawan
import { renderKaryawanView, submitQRCheckIn } from './modules/karyawan/attendance.js';
import { scanPatrolCheckpoint, resetPatrolCheckpoints } from './modules/karyawan/patrol.js';

// Satpam
import { renderSatpamView, toggleOfflineMode, checkInGuestPass, submitWalkInGuest, checkoutGuest } from './modules/satpam/gateLog.js';
import { receiveCourierParcel, pickupCourierParcel } from './modules/satpam/parcelDesk.js';

// Admin
import { switchAdminSubTab, renderAdminView, openAddCommitteeModal, saveNewCommittee, approvePendingCommittee, approvePendingRegistration, openEditCommitteeModal, saveEditCommittee, toggleCommitteeStatus, openManageCommitteeDropdownsModal, addCommitteeDropdownItem, editCommitteeDropdownItem, deleteCommitteeDropdownItem } from './modules/admin/committee.js';
import { setTempUpload, generateUnique3DigitCode, openAddResidentModal, saveNewResident, openEditResidentModal, saveEditResident, openManageResidentDropdownsModal, addResidentDropdownItem, editResidentDropdownItem, deleteResidentDropdownItem } from './modules/admin/residents.js';
import { openAddStaffModal, saveNewStaff, openEditStaffModal, saveEditStaff, toggleStaffStatus, openManageStaffDropdownsModal, addStaffDropdownItem, editStaffDropdownItem, deleteStaffDropdownItem } from './modules/admin/staffMaster.js';
import { addBlacklistPlate, removeBlacklistPlate, createNewPoll } from './modules/admin/auditLog.js';

// 1. Registrasi Service Worker PWA
if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('./sw.js').catch(console.error);
  });
}

// 2. Router Navigasi Utama
const NAV_ITEMS = [
  { id: 'view-warga', label: '1. Portal Warga', short: 'Warga', icon: '🏠' },
  { id: 'view-bendahara', label: '2. Bendahara & Kas', short: 'Kas', icon: '💰' },
  { id: 'view-karyawan', label: '3. Karyawan & QR', short: 'Karyawan', icon: '👷' },
  { id: 'view-satpam', label: '4. Pos Jaga', short: 'Pos Jaga', icon: '🛡️' },
  { id: 'view-admin', label: '5. Kontrol Admin', short: 'Admin', icon: '⚙️' },
  { id: 'view-laporan', label: '6. Laporan Terpadu', short: 'Laporan', icon: '📊' }
];

function switchTab(tabId) {
  if (!appState.currentUser) return;
  const allowed = ROLE_PERMISSIONS[appState.currentUser.roleKey]?.tabs || [];
  if (!allowed.includes(tabId)) {
    showToast('Akses ditolak untuk peran Anda.', 'error');
    return;
  }
  appState.activeTab = tabId;
  saveAppState();
  renderApp();
}

function renderApp() {
  const loginScreen = document.getElementById('login-screen');
  const appHeader = document.getElementById('app-header');
  const appWorkspace = document.getElementById('app-workspace');
  const mobileNav = document.getElementById('mobile-bottom-nav');

  renderSOSBanner();

  if (!appState.currentUser) {
    loginScreen?.classList.remove('hidden');
    appHeader?.classList.add('hidden');
    appWorkspace?.classList.add('hidden');
    mobileNav?.classList.add('hidden');
    return;
  }

  loginScreen?.classList.add('hidden');
  appHeader?.classList.remove('hidden');
  appWorkspace?.classList.remove('hidden');
  mobileNav?.classList.remove('hidden');

  const user = appState.currentUser;
  const fallbackPerms = isDemoMode() ? ROLE_PERMISSIONS.warga : ROLE_PERMISSIONS.pending;
  const perms = ROLE_PERMISSIONS[user.roleKey] || fallbackPerms;
  if (!perms.tabs.includes(appState.activeTab)) appState.activeTab = perms.defaultTab;

  const infoEl = document.getElementById('header-user-info');
  const badgeEl = document.getElementById('header-role-badge');
  if (infoEl) {
    infoEl.textContent = user.unit
      ? `${user.name} • Unit ${user.unit}`
      : `${user.name} • Belum Tertaut Unit`;
  }
  if (badgeEl) badgeEl.textContent = perms.roleLabel;

  const allowedNav = NAV_ITEMS.filter((item) => perms.tabs.includes(item.id));
  const topNav = document.getElementById('main-nav-tabs');
  const bottomNav = document.getElementById('mobile-bottom-nav-items');

  const isOnboarding = appState.activeTab === 'view-onboarding';
  if (topNav) {
    topNav.classList.toggle('hidden', isOnboarding);
    topNav.innerHTML = allowedNav.map((item) => {
      const active = appState.activeTab === item.id;
      return `<button type="button" onclick="switchTab('${item.id}')" class="cursor-pointer min-h-[36px] px-3 py-1.5 rounded-xl text-xs font-bold transition whitespace-nowrap ${active ? 'bg-blue-600 text-white shadow-2xs' : 'text-slate-600 hover:bg-slate-100'}">${item.label}</button>`;
    }).join('');
  }

  if (mobileNav) {
    mobileNav.classList.toggle('hidden', isOnboarding);
  }

  if (bottomNav) {
    bottomNav.innerHTML = allowedNav.map((item) => {
      const active = appState.activeTab === item.id;
      return `<button type="button" onclick="switchTab('${item.id}')" class="flex-1 min-h-[48px] py-1 px-1 rounded-xl flex flex-col items-center justify-center gap-0.5 transition ${active ? 'bg-blue-50 text-blue-700 font-extrabold' : 'text-slate-500 font-semibold'}">
        <span class="text-base leading-none">${item.icon}</span>
        <span class="text-[10px] leading-tight truncate max-w-[64px]">${item.short}</span>
      </button>`;
    }).join('');
  }

  document.querySelectorAll('.app-view').forEach((sec) => {
    const isAct = sec.id === appState.activeTab;
    sec.classList.toggle('hidden', !isAct);
    if (isAct && sec.id === 'view-karyawan') sec.classList.add('grid');
  });

  if (appState.activeTab === 'view-onboarding') renderOnboardingView();
  else if (appState.activeTab === 'view-warga') renderWargaView();
  else if (appState.activeTab === 'view-bendahara') renderBendaharaView();
  else if (appState.activeTab === 'view-karyawan') renderKaryawanView();
  else if (appState.activeTab === 'view-satpam') renderSatpamView();
  else if (appState.activeTab === 'view-admin') renderAdminView();
  else if (appState.activeTab === 'view-laporan') renderLaporanView();
}

// 3. Daftarkan seluruh handler ke window agar atribut onclick/onsubmit HTML bekerja
const authDeps = { renderApp, showToast };

Object.assign(window, {
  renderApp, showToast, openModal, closeModal, switchTab,
  triggerSOSAlert: () => triggerSOSAlert(renderApp),
  resolveSOSAlert: () => resolveSOSAlert(renderApp),

  // Onboarding & Auth
  switchOnboardingType, setOnboardingKtpFile, submitOnboardingForm, checkOnboardingApprovalStatus,
  quickSwitchRole: (roleKey) => quickSwitchRole(roleKey, authDeps),
  resetDemoData: () => resetDemoData(authDeps),
  logoutUser: () => logoutUser(authDeps),
  sendMockWhatsAppOTP: () => sendMockWhatsAppOTP(showToast),
  verifyWhatsAppOTP: () => verifyWhatsAppOTP(authDeps),
  loginWithSocial: (provider) => loginWithSocial(provider, authDeps),
  loginAdminPortal: (e) => loginAdminPortal(e, authDeps),

  // Laporan
  renderLaporanView,
  copyWhatsAppReport: () => copyWhatsAppReport(showToast),

  // Warga
  switchWargaSubTab, runSmartOCRSimulation,
  createGuestPass, shareGuestPassWA, submitFacilityBooking, openAddUMKMModal, saveNewUMKM, castEVote,

  // Bendahara
  approveYellowTx, rejectYellowTx, calculateProRataFee,
  openNewExpenseModal, saveNewExpense, issueNewMonthlyBills, openCorrectionModal, saveCorrectionTx,

  // Karyawan
  submitQRCheckIn, scanPatrolCheckpoint, resetPatrolCheckpoints,

  // Satpam
  toggleOfflineMode, checkInGuestPass, submitWalkInGuest, checkoutGuest,
  receiveCourierParcel, pickupCourierParcel,

  // Admin
  switchAdminSubTab,
  openAddCommitteeModal, saveNewCommittee, approvePendingCommittee, approvePendingRegistration,
  openEditCommitteeModal, saveEditCommittee, toggleCommitteeStatus,
  openManageCommitteeDropdownsModal, addCommitteeDropdownItem, editCommitteeDropdownItem, deleteCommitteeDropdownItem,
  setTempUpload, generateUnique3DigitCode, openAddResidentModal, saveNewResident,
  openEditResidentModal, saveEditResident, openManageResidentDropdownsModal, addResidentDropdownItem, editResidentDropdownItem, deleteResidentDropdownItem,
  openAddStaffModal, saveNewStaff, openEditStaffModal, saveEditStaff, toggleStaffStatus,
  openManageStaffDropdownsModal, addStaffDropdownItem, editStaffDropdownItem, deleteStaffDropdownItem,
  addBlacklistPlate, removeBlacklistPlate, createNewPoll
});

// Event delegation cadangan untuk tombol Demo Profil (hanya aktif di mode demo)
if (isDemoMode()) {
  document.addEventListener('click', (e) => {
    const demoBtn = e.target.closest('[data-demo-role]');
    if (demoBtn) {
      e.preventDefault();
      const role = demoBtn.getAttribute('data-demo-role');
      if (role) quickSwitchRole(role, authDeps);
    }
  });
}

// 4. Jalankan Aplikasi
loadAppState();
renderApp();
if (!isDemoMode()) {
  restoreProductionSession(authDeps).then(() => {
    if (appState.currentUser?.roleKey === 'pending') {
      loadOnboardingStatusFromServer();
    }
  });
}
