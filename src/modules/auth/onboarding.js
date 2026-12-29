import { appState, saveAppState } from '../../core/state.js';
import { isDemoMode } from '../../config/appMode.js';
import { ROLE_PERMISSIONS } from '../../config/permissions.js';
import { recordAudit, showToast } from '../../core/ui.js';
import {
  buildProfileFromSession,
  fetchMyRegistrationRequest,
  getCurrentSession,
  submitRegistrationRequest
} from '../../services/supabaseAuth.js';

let selectedRegType = 'warga';
let selectedKtpFileName = '';
let cachedRemoteRequest = undefined; // undefined = belum di-fetch, null = tidak ada

export function switchOnboardingType(type) {
  selectedRegType = type === 'karyawan' ? 'karyawan' : 'warga';
  renderOnboardingView();
}

export function setOnboardingKtpFile(input) {
  const file = input?.files?.[0];
  selectedKtpFileName = file ? file.name : '';
  const label = document.getElementById('onb-ktp-filename');
  if (label) {
    label.textContent = selectedKtpFileName
      ? `File dipilih: ${selectedKtpFileName}`
      : 'Belum ada file dipilih (JPG, PNG, atau PDF)';
  }
}

function getLocalRequestForUser(email) {
  if (!email) return null;
  const list = appState.pendingRegistrations || [];
  return list.find((r) => (r.email || '').toLowerCase() === email.toLowerCase()) || null;
}

export function renderOnboardingView() {
  const container = document.getElementById('view-onboarding');
  if (!container) return;

  const user = appState.currentUser || {};
  const email = (user.email || '').toLowerCase();

  // Ambil request dari local state atau cache Supabase
  const req = cachedRemoteRequest !== undefined
    ? cachedRemoteRequest
    : getLocalRequestForUser(email);

  if (req) {
    const isWarga = req.regType === 'warga';
    const adminApproved = Boolean(req.adminItApproved);
    const rtApproved = Boolean(req.rtApproved);
    container.innerHTML = `
      <div class="bg-white rounded-3xl border border-slate-200 shadow-sm p-5 sm:p-7 space-y-5">
        <div class="text-center space-y-2">
          <div class="w-12 h-12 rounded-2xl bg-amber-100 text-amber-700 font-extrabold text-xl flex items-center justify-center mx-auto">⏳</div>
          <h2 class="text-lg sm:text-xl font-extrabold text-slate-900">Pendaftaran Menunggu Double Approval</h2>
          <p class="text-xs text-slate-500">Data pendaftaran Anda telah dikirim dan akan diaktifkan setelah disetujui oleh <b>Admin IT</b> dan <b>Ketua RT</b>.</p>
        </div>

        <div class="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
          <div class="p-3.5 rounded-2xl border ${adminApproved ? 'bg-emerald-50 border-emerald-200 text-emerald-900' : 'bg-amber-50 border-amber-200 text-amber-900'} flex items-center justify-between">
            <span class="font-bold">Persetujuan Admin IT</span>
            <span class="font-extrabold">${adminApproved ? '✓ Disetujui' : '⏳ Menunggu'}</span>
          </div>
          <div class="p-3.5 rounded-2xl border ${rtApproved ? 'bg-emerald-50 border-emerald-200 text-emerald-900' : 'bg-amber-50 border-amber-200 text-amber-900'} flex items-center justify-between">
            <span class="font-bold">Persetujuan Ketua RT</span>
            <span class="font-extrabold">${rtApproved ? '✓ Disetujui' : '⏳ Menunggu'}</span>
          </div>
        </div>

        <div class="p-4 rounded-2xl bg-slate-50 border border-slate-200 text-xs space-y-2">
          <div class="font-extrabold text-slate-900 text-sm">Ringkasan Data Pendaftaran</div>
          <div class="grid grid-cols-2 gap-y-1.5 gap-x-3">
            <span class="text-slate-500">Tipe Akun</span><span class="font-bold text-slate-900">${isWarga ? '🏠 Warga' : '👷 Karyawan'}</span>
            <span class="text-slate-500">Email Login</span><span class="font-mono text-slate-800 break-all">${req.email}</span>
            <span class="text-slate-500">Nama Lengkap</span><span class="font-bold text-slate-900">${req.fullName}</span>
            ${isWarga ? `
              <span class="text-slate-500">Blok Rumah</span><span class="font-bold text-slate-900">${req.block}</span>
              <span class="text-slate-500">Nomor Unit</span><span class="font-bold text-slate-900">${req.unit}</span>
              <span class="text-slate-500">NIK KTP</span><span class="font-mono font-bold text-slate-900">${req.nik}</span>
              <span class="text-slate-500">Status Hunian</span><span class="font-bold text-slate-900">${req.occupancy}</span>
              <span class="text-slate-500">File KTP</span><span class="font-semibold text-blue-700 break-all">${req.ktpFile || '-'}</span>
            ` : `
              <span class="text-slate-500">Jabatan / Posisi</span><span class="font-bold text-slate-900">${req.division}</span>
            `}
          </div>
        </div>

        <button type="button" onclick="checkOnboardingApprovalStatus()" class="w-full min-h-[46px] py-2.5 rounded-2xl bg-blue-600 hover:bg-blue-700 active:scale-95 text-white text-xs font-extrabold transition">
          ↻ Cek Status Approval
        </button>
      </div>
    `;
    return;
  }

  const blocks = appState.blocks || ['Blok A', 'Blok B', 'Blok C'];
  const occupancies = appState.occupancies || ['Pemilik', 'Penyewa', 'Rumah Kosong'];
  const divisions = appState.divisions || ['Anggota Satpam', 'Komandan Regu Satpam', 'Petugas Kebersihan', 'Teknisi Taman & Fasum'];

  container.innerHTML = `
    <div class="bg-white rounded-3xl border border-slate-200 shadow-sm p-5 sm:p-7 space-y-5">
      <div class="text-center space-y-1.5">
        <div class="w-12 h-12 rounded-2xl bg-blue-600 text-white font-extrabold text-xl flex items-center justify-center mx-auto shadow-md">SR</div>
        <h2 class="text-lg sm:text-xl font-extrabold text-slate-900">Lengkapi Pendaftaran Diri</h2>
        <p class="text-xs text-slate-500">Akun <b>${user.email || '-'}</b> wajib melengkapi data di bawah ini dan menunggu <b>double approval</b> dari <b>Admin IT</b> &amp; <b>Ketua RT</b>.</p>
      </div>

      <div class="grid grid-cols-2 gap-2.5">
        <button type="button" onclick="switchOnboardingType('warga')" class="min-h-[48px] px-3 py-2.5 rounded-2xl border text-xs font-extrabold transition ${selectedRegType === 'warga' ? 'bg-blue-600 text-white border-blue-600 shadow-sm' : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-50'}">
          🏠 Daftar sebagai Warga
        </button>
        <button type="button" onclick="switchOnboardingType('karyawan')" class="min-h-[48px] px-3 py-2.5 rounded-2xl border text-xs font-extrabold transition ${selectedRegType === 'karyawan' ? 'bg-blue-600 text-white border-blue-600 shadow-sm' : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-50'}">
          👷 Daftar sebagai Karyawan
        </button>
      </div>

      <form onsubmit="submitOnboardingForm(event)" class="space-y-3.5 text-xs">
        ${selectedRegType === 'warga' ? `
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label class="block font-bold text-slate-700 mb-1">Blok Rumah <span class="text-rose-600">*</span></label>
              <select id="onb-block" required class="w-full min-h-[44px] px-3 py-2 rounded-xl border border-slate-300 bg-white text-base sm:text-xs font-semibold">
                ${blocks.map((b) => `<option value="${b}">${b}</option>`).join('')}
              </select>
            </div>
            <div>
              <label class="block font-bold text-slate-700 mb-1">Nomor Unit <span class="text-rose-600">*</span></label>
              <input type="text" id="onb-unit" required placeholder="Contoh: A-12" class="w-full min-h-[44px] px-3 py-2 rounded-xl border border-slate-300 text-base sm:text-xs uppercase font-bold">
            </div>
          </div>

          <div>
            <label class="block font-bold text-slate-700 mb-1">Nama Lengkap <span class="text-rose-600">*</span></label>
            <input type="text" id="onb-name" required value="${user.name || ''}" placeholder="Nama sesuai KTP" class="w-full min-h-[44px] px-3 py-2 rounded-xl border border-slate-300 text-base sm:text-xs">
          </div>

          <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label class="block font-bold text-slate-700 mb-1">NIK KTP (16 Digit) <span class="text-rose-600">*</span></label>
              <input type="text" id="onb-nik" required maxlength="16" minlength="16" pattern="[0-9]{16}" inputmode="numeric" placeholder="3671xxxxxxxxxxxx" class="w-full min-h-[44px] px-3 py-2 rounded-xl border border-slate-300 text-base sm:text-xs font-mono">
            </div>
            <div>
              <label class="block font-bold text-slate-700 mb-1">Status Hunian <span class="text-rose-600">*</span></label>
              <select id="onb-occupancy" required class="w-full min-h-[44px] px-3 py-2 rounded-xl border border-slate-300 bg-white text-base sm:text-xs font-semibold">
                ${occupancies.map((o) => `<option value="${o}">${o}</option>`).join('')}
              </select>
            </div>
          </div>

          <div>
            <label class="block font-bold text-slate-700 mb-1">Upload KTP <span class="text-rose-600">*</span></label>
            <label class="flex flex-col items-center justify-center w-full min-h-[96px] border-2 border-dashed border-slate-300 rounded-2xl bg-slate-50 hover:bg-blue-50/40 cursor-pointer p-3 text-center transition">
              <span class="text-sm font-bold text-blue-700">📎 Pilih Foto / Scan KTP</span>
              <span id="onb-ktp-filename" class="text-[11px] text-slate-500 mt-1">${selectedKtpFileName ? `File dipilih: ${selectedKtpFileName}` : 'Belum ada file dipilih (JPG, PNG, atau PDF)'}</span>
              <input type="file" id="onb-ktp-file" accept="image/*,.pdf" required onchange="setOnboardingKtpFile(this)" class="sr-only">
            </label>
          </div>
        ` : `
          <div>
            <label class="block font-bold text-slate-700 mb-1">Nama Lengkap <span class="text-rose-600">*</span></label>
            <input type="text" id="onb-name" required value="${user.name || ''}" placeholder="Nama lengkap karyawan" class="w-full min-h-[44px] px-3 py-2 rounded-xl border border-slate-300 text-base sm:text-xs">
          </div>

          <div>
            <label class="block font-bold text-slate-700 mb-1">Jabatan / Posisi <span class="text-rose-600">*</span></label>
            <select id="onb-division" required class="w-full min-h-[44px] px-3 py-2 rounded-xl border border-slate-300 bg-white text-base sm:text-xs font-semibold">
              ${divisions.map((d) => `<option value="${d}">${d}</option>`).join('')}
            </select>
          </div>
        `}

        <button type="submit" class="w-full min-h-[48px] py-3 rounded-2xl bg-blue-600 hover:bg-blue-700 active:scale-95 text-white text-xs sm:text-sm font-extrabold shadow-sm transition">
          Kirim Pendaftaran (Menunggu Double Approval)
        </button>
      </form>
    </div>
  `;
}

export async function loadOnboardingStatusFromServer() {
  if (isDemoMode()) return;
  const email = appState.currentUser?.email;
  if (!email) return;
  try {
    const remote = await fetchMyRegistrationRequest(email);
    if (remote) {
      cachedRemoteRequest = {
        id: remote.id,
        email: remote.email,
        regType: remote.reg_type,
        fullName: remote.full_name,
        block: remote.block || '',
        unit: remote.unit || '',
        nik: remote.nik || '',
        occupancy: remote.occupancy || '',
        ktpFile: remote.ktp_file || '',
        division: remote.division || '',
        adminItApproved: Boolean(remote.admin_it_approved),
        rtApproved: Boolean(remote.rt_approved),
        status: remote.status || 'pending'
      };
      renderOnboardingView();
    } else {
      cachedRemoteRequest = null;
    }
  } catch (err) {
    console.error('Gagal memuat status pendaftaran:', err);
  }
}

export async function submitOnboardingForm(e) {
  e.preventDefault();
  const user = appState.currentUser || {};
  const email = (user.email || '').toLowerCase();
  const fullName = (document.getElementById('onb-name')?.value || '').trim();

  if (!fullName) {
    showToast('Nama lengkap wajib diisi.', 'error');
    return;
  }

  let req = {
    id: `REG-${Date.now().toString().slice(-5)}`,
    email,
    authUserId: user.id || null,
    regType: selectedRegType,
    fullName,
    block: '',
    unit: '',
    nik: '',
    occupancy: '',
    ktpFile: '',
    division: '',
    adminItApproved: false,
    rtApproved: false,
    status: 'pending',
    createdAt: new Date().toISOString()
  };

  if (selectedRegType === 'warga') {
    const block = document.getElementById('onb-block')?.value || '';
    const unit = (document.getElementById('onb-unit')?.value || '').trim().toUpperCase();
    const nik = (document.getElementById('onb-nik')?.value || '').trim();
    const occupancy = document.getElementById('onb-occupancy')?.value || '';
    const fileInput = document.getElementById('onb-ktp-file');
    const ktpFile = selectedKtpFileName || fileInput?.files?.[0]?.name || '';

    if (!/^[0-9]{16}$/.test(nik)) {
      showToast('NIK KTP wajib 16 digit angka.', 'error');
      return;
    }
    if (!unit) {
      showToast('Nomor unit wajib diisi.', 'error');
      return;
    }
    if (!ktpFile) {
      showToast('Upload file KTP wajib diisi.', 'error');
      return;
    }

    req = { ...req, block, unit, nik, occupancy, ktpFile };
  } else {
    const division = document.getElementById('onb-division')?.value || '';
    req = { ...req, division };
  }

  // Simpan ke local state untuk antrean admin lokal / demo
  appState.pendingRegistrations = appState.pendingRegistrations || [];
  appState.pendingRegistrations = [
    req,
    ...appState.pendingRegistrations.filter((r) => (r.email || '').toLowerCase() !== email)
  ];
  cachedRemoteRequest = req;
  recordAudit(`Pendaftaran akun baru (${req.regType}): ${req.fullName} (${req.email})`);
  saveAppState();

  // Kirim ke Supabase jika dikonfigurasi
  if (!isDemoMode()) {
    try {
      const saved = await submitRegistrationRequest(req);
      if (saved?.id) {
        cachedRemoteRequest.id = saved.id;
      }
      showToast('Pendaftaran terkirim ke Supabase. Menunggu approval Admin IT & Ketua RT.', 'success');
    } catch (err) {
      console.error('Gagal menyimpan pendaftaran ke Supabase:', err);
      showToast('Data tersimpan lokal, namun gagal kirim ke Supabase. Pastikan tabel registration_requests sudah dibuat.', 'error');
    }
  } else {
    showToast('Pendaftaran terkirim. Menunggu double approval Admin IT & Ketua RT.', 'success');
  }

  renderOnboardingView();
}

export async function checkOnboardingApprovalStatus() {
  if (isDemoMode()) {
    renderOnboardingView();
    showToast('Status pendaftaran diperbarui.', 'info');
    return;
  }
  try {
    const session = await getCurrentSession();
    if (session) {
      const profile = await buildProfileFromSession(session);
      if (profile && profile.roleKey !== 'pending') {
        appState.currentUser = profile;
        const perms = ROLE_PERMISSIONS[profile.roleKey] || ROLE_PERMISSIONS.pending;
        appState.activeTab = perms.defaultTab;
        cachedRemoteRequest = undefined;
        saveAppState();
        window.renderApp?.();
        showToast(`Akun Anda telah disetujui sebagai ${perms.roleLabel}!`, 'success');
        return;
      }
    }
    await loadOnboardingStatusFromServer();
    showToast('Status approval sudah dicek. Masih menunggu persetujuan Admin IT & Ketua RT.', 'info');
  } catch (err) {
    console.error('Gagal cek status approval:', err);
    showToast('Gagal memeriksa status approval saat ini.', 'error');
  }
}
