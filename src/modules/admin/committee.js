import { appState, saveAppState } from '../../core/state.js';
import { isDemoMode } from '../../config/appMode.js';
import { openModal, closeModal, recordAudit, showToast } from '../../core/ui.js';
import { approveRegistrationInSupabase } from '../../services/supabaseAuth.js';
import { renderResidentsAdmin } from './residents.js';
import { renderStaffAdmin } from './staffMaster.js';
import { renderAuditAndBlacklist } from './auditLog.js';

export function switchAdminSubTab(sub) {
  appState.activeAdminSubTab = sub;
  saveAppState();
  renderAdminView();
}

export function renderAdminView() {
  const subSelect = document.getElementById('admin-sub-select');
  if (subSelect) subSelect.value = appState.activeAdminSubTab;

  ['pengurus', 'warga', 'karyawan', 'komunitas', 'audit'].forEach((t) => {
    const pnl = document.getElementById(`admin-panel-${t}`);
    const isAct = appState.activeAdminSubTab === t;
    if (pnl) {
      pnl.classList.toggle('hidden', !isAct);
      if (isAct && t === 'komunitas') pnl.classList.add('grid');
    }
  });

  const currentRole = appState.currentUser?.roleKey;
  document.getElementById('pending-committee-box').innerHTML = appState.pendingCommittee.map((p) => `
    <div class="p-3.5 rounded-2xl border border-amber-300 bg-amber-50/80 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
      <div>
        <div class="font-extrabold text-amber-950">⏳ Menunggu Multi-Approval: ${p.name} (${p.position} • Unit ${p.unit})</div>
        <div class="text-[11px] text-amber-800 mt-0.5">
          Persetujuan Ketua RT: <b>${p.rtApproved ? '✓ Sudah' : '⏳ Belum'}</b> •
          Persetujuan Bendahara: <b>${p.bendaharaApproved ? '✓ Sudah' : '⏳ Belum'}</b>
        </div>
      </div>
      <div class="flex gap-2">
        ${(currentRole === 'rt' && !p.rtApproved) ? `<button type="button" onclick="approvePendingCommittee('${p.id}', 'rt')" class="min-h-[38px] px-3.5 py-1.5 rounded-xl bg-blue-600 text-white font-bold">✓ Setujui (Ketua RT)</button>` : ''}
        ${(currentRole === 'bendahara' && !p.bendaharaApproved) ? `<button type="button" onclick="approvePendingCommittee('${p.id}', 'bendahara')" class="min-h-[38px] px-3.5 py-1.5 rounded-xl bg-emerald-600 text-white font-bold">✓ Setujui (Bendahara)</button>` : ''}
      </div>
    </div>`).join('');

  const regBox = document.getElementById('pending-registrations-box');
  if (regBox) {
    const regs = appState.pendingRegistrations || [];
    regBox.innerHTML = regs.map((r) => `
      <div class="p-3.5 rounded-2xl border border-indigo-300 bg-indigo-50/70 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
        <div class="space-y-0.5">
          <div class="font-extrabold text-indigo-950">⏳ Pendaftaran ${r.regType === 'warga' ? 'Warga' : 'Karyawan'}: ${r.fullName} (${r.email})</div>
          <div class="text-[11px] text-indigo-900">
            ${r.regType === 'warga'
              ? `${r.block} • Unit ${r.unit} • ${r.occupancy} • NIK ${r.nik} • KTP: <b>${r.ktpFile || '-'}</b>`
              : `Jabatan: <b>${r.division}</b>`}
          </div>
          <div class="text-[11px] text-indigo-800">
            Admin IT: <b>${r.adminItApproved ? '✓ Sudah' : '⏳ Belum'}</b> •
            Ketua RT: <b>${r.rtApproved ? '✓ Sudah' : '⏳ Belum'}</b>
          </div>
        </div>
        <div class="flex flex-wrap gap-2 shrink-0">
          ${(currentRole === 'admin_it' && !r.adminItApproved) ? `<button type="button" onclick="approvePendingRegistration('${r.id}', 'admin_it')" class="min-h-[38px] px-3.5 py-1.5 rounded-xl bg-purple-600 text-white font-bold">✓ Setujui (Admin IT)</button>` : ''}
          ${(currentRole === 'rt' && !r.rtApproved) ? `<button type="button" onclick="approvePendingRegistration('${r.id}', 'rt')" class="min-h-[38px] px-3.5 py-1.5 rounded-xl bg-blue-600 text-white font-bold">✓ Setujui (Ketua RT)</button>` : ''}
        </div>
      </div>`).join('');
  }

  document.getElementById('admin-committee-mobile').innerHTML = appState.committee.map((c) => `
    <div class="p-3.5 rounded-2xl border border-slate-200 bg-slate-50/70 space-y-2 text-xs">
      <div class="flex justify-between items-start">
        <div><div class="font-bold text-slate-900">${c.name} (Unit ${c.unit})</div><div class="text-[11px] text-blue-700 font-semibold">${c.position}</div></div>
        <span class="px-2 py-0.5 rounded-full text-[10px] font-bold ${c.active ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-200 text-slate-600'}">${c.active ? 'Aktif' : 'Nonaktif'}</span>
      </div>
      <div class="flex justify-between items-center pt-1">
        <span class="text-[11px] text-slate-500 font-mono">${c.phone} • ${c.term}</span>
        <div class="flex gap-1.5">
          <button type="button" onclick="openEditCommitteeModal('${c.id}')" class="px-2.5 py-1 rounded-lg border border-slate-300 bg-white font-bold">Edit</button>
          <button type="button" onclick="toggleCommitteeStatus('${c.id}')" class="px-2.5 py-1 rounded-lg bg-slate-900 text-white font-bold">${c.active ? 'Nonaktifkan' : 'Aktifkan'}</button>
        </div>
      </div>
    </div>`).join('');

  document.getElementById('admin-committee-tbody').innerHTML = appState.committee.map((c) => `
    <tr>
      <td class="py-3 px-4"><div class="font-bold text-slate-900">${c.name}</div><div class="text-[11px] text-slate-500">Unit ${c.unit}</div></td>
      <td class="py-3 px-4"><div class="font-semibold text-slate-800">${c.position}</div><div class="text-[11px] text-blue-700 font-bold uppercase">${c.roleKey}</div></td>
      <td class="py-3 px-4 font-mono">${c.phone}</td>
      <td class="py-3 px-4">${c.term}</td>
      <td class="py-3 px-4"><span class="px-2.5 py-0.5 rounded-full text-[11px] font-bold ${c.active ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-200 text-slate-600'}">${c.active ? 'Aktif' : 'Nonaktif'}</span></td>
      <td class="py-3 px-4 text-right space-x-1.5">
        <button type="button" onclick="openEditCommitteeModal('${c.id}')" class="px-2.5 py-1.5 rounded-lg border border-slate-300 hover:bg-slate-100 font-bold">Edit</button>
        <button type="button" onclick="toggleCommitteeStatus('${c.id}')" class="px-2.5 py-1.5 rounded-lg bg-slate-900 text-white font-bold">${c.active ? 'Nonaktifkan' : 'Aktifkan'}</button>
      </td>
    </tr>`).join('');

  renderResidentsAdmin();
  renderStaffAdmin();
  renderAuditAndBlacklist();
}

export function openAddCommitteeModal() {
  openModal('Ajukan Pengurus Baru (Multi-Approval)', `
    <form onsubmit="saveNewCommittee(event)" class="space-y-3 text-xs">
      <div><label class="block font-bold mb-1">Nama Lengkap Pengurus *</label><input type="text" id="com-name" required class="w-full min-h-[44px] px-3 py-2 rounded-xl border border-slate-300"></div>
      <div class="grid grid-cols-2 gap-2.5">
        <div><label class="block font-bold mb-1">Unit Rumah *</label><input type="text" id="com-unit" required placeholder="B-02" class="w-full min-h-[44px] px-3 py-2 rounded-xl border border-slate-300 uppercase"></div>
        <div><label class="block font-bold mb-1">WhatsApp Login *</label><input type="tel" id="com-phone" required placeholder="0812..." class="w-full min-h-[44px] px-3 py-2 rounded-xl border border-slate-300 font-mono"></div>
      </div>
      <div>
        <div class="flex justify-between mb-1"><label class="font-bold">Jabatan Pengurus *</label><button type="button" onclick="openManageCommitteeDropdownsModal('positions')" class="text-blue-600 font-bold">✎ Edit Opsi</button></div>
        <select id="com-pos" class="w-full min-h-[44px] px-3 py-2 rounded-xl border border-slate-300 bg-white">${appState.committeePositions.map((p) => `<option value="${p}">${p}</option>`).join('')}</select>
      </div>
      <div>
        <div class="flex justify-between mb-1"><label class="font-bold">Profil Hak Akses RBAC *</label><button type="button" onclick="openManageCommitteeDropdownsModal('roles')" class="text-blue-600 font-bold">✎ Edit Opsi</button></div>
        <select id="com-role" class="w-full min-h-[44px] px-3 py-2 rounded-xl border border-slate-300 bg-white">${appState.committeeRoles.map((r) => `<option value="${r.key}">${r.label}</option>`).join('')}</select>
      </div>
      <div>
        <div class="flex justify-between mb-1"><label class="font-bold">Masa Bakti *</label><button type="button" onclick="openManageCommitteeDropdownsModal('terms')" class="text-blue-600 font-bold">✎ Edit Opsi</button></div>
        <select id="com-term" class="w-full min-h-[44px] px-3 py-2 rounded-xl border border-slate-300 bg-white">${appState.committeeTerms.map((t) => `<option value="${t}">${t}</option>`).join('')}</select>
      </div>
      <button type="submit" class="w-full min-h-[44px] py-2.5 rounded-xl bg-blue-600 text-white font-bold">Kirim ke Antrean Multi-Approval</button>
    </form>
  `);
}

export function saveNewCommittee(e) {
  e.preventDefault();
  const roleKey = appState.currentUser?.roleKey;
  const req = {
    id: 'REQ-' + Date.now().toString().slice(-3),
    name: document.getElementById('com-name').value.trim(),
    unit: document.getElementById('com-unit').value.trim().toUpperCase(),
    phone: document.getElementById('com-phone').value.trim(),
    position: document.getElementById('com-pos').value,
    roleKey: document.getElementById('com-role').value,
    term: document.getElementById('com-term').value,
    rtApproved: roleKey === 'rt',
    bendaharaApproved: roleKey === 'bendahara'
  };
  appState.pendingCommittee.unshift(req);
  recordAudit(`Mengajukan pengurus baru: ${req.name} (${req.position})`);
  closeModal();
  saveAppState();
  renderAdminView();
  showToast('Pengajuan pengurus masuk antrean persetujuan Ketua RT & Bendahara.', 'info');
}

export async function approvePendingRegistration(reqId, approverRole) {
  const list = appState.pendingRegistrations || [];
  const req = list.find((r) => String(r.id) === String(reqId));
  if (!req) return;

  if (approverRole === 'admin_it') req.adminItApproved = true;
  if (approverRole === 'rt') req.rtApproved = true;

  if (!isDemoMode()) {
    try {
      await approveRegistrationInSupabase(req.id, approverRole, req);
    } catch (err) {
      console.error('Gagal update approval ke Supabase:', err);
    }
  }

  if (req.adminItApproved && req.rtApproved) {
    appState.pendingRegistrations = list.filter((r) => String(r.id) !== String(reqId));
    if (req.regType === 'warga') {
      const exists = appState.residents.find((x) => x.unit === req.unit);
      if (!exists) {
        const nextCode = 100 + Math.floor(Math.random() * 899);
        appState.residents.push({
          unit: req.unit,
          block: req.block,
          name: req.fullName,
          nik: req.nik,
          occupancy: req.occupancy,
          ipkl: req.occupancy === 'Rumah Kosong' ? 100000 : 150000,
          ipl: req.occupancy === 'Rumah Kosong' ? 50000 : 100000,
          uniqueCode: nextCode,
          paid: false,
          ktpFile: req.ktpFile || '',
          kkFile: ''
        });
      }
      recordAudit(`Double Approval lengkap: Akun Warga ${req.fullName} (Unit ${req.unit}) diaktifkan.`);
    } else {
      appState.staff.push({
        id: 'STF-' + Date.now().toString().slice(-3),
        name: req.fullName,
        division: req.division,
        zone: 'Gerbang Utama',
        schedule: 'Sif Pagi (07:00 - 19:00)',
        active: true
      });
      recordAudit(`Double Approval lengkap: Akun Karyawan ${req.fullName} (${req.division}) diaktifkan.`);
    }
    showToast(`Double approval lengkap! ${req.fullName} resmi aktif.`, 'success');
  } else {
    recordAudit(`Menyetujui pendaftaran ${req.fullName} sebagai ${approverRole}. Menunggu pihak kedua.`);
    showToast('Persetujuan tercatat. Menunggu approval kedua.', 'info');
  }

  saveAppState();
  renderAdminView();
}

export function approvePendingCommittee(id, approverRole) {
  const idx = appState.pendingCommittee.findIndex((p) => p.id === id);
  if (idx === -1) return;
  const item = appState.pendingCommittee[idx];
  if (approverRole === 'rt') item.rtApproved = true;
  if (approverRole === 'bendahara') item.bendaharaApproved = true;

  if (item.rtApproved && item.bendaharaApproved) {
    appState.pendingCommittee.splice(idx, 1);
    appState.committee.unshift({
      id: 'PGR-' + Date.now().toString().slice(-3),
      name: item.name, unit: item.unit, position: item.position, roleKey: item.roleKey,
      phone: item.phone, term: item.term, active: true
    });
    recordAudit(`Multi-Approval selesai: ${item.name} resmi aktif sebagai ${item.position}`);
    showToast(`${item.name} resmi aktif setelah disetujui Ketua RT & Bendahara!`, 'success');
  } else {
    recordAudit(`Menyetujui pengajuan ${item.name} (Tahap 1/2 oleh ${approverRole.toUpperCase()})`);
    showToast('Persetujuan tahap 1 tercatat. Menunggu persetujuan pengurus kedua.', 'info');
  }
  saveAppState();
  renderAdminView();
}

export function openEditCommitteeModal(id) {
  const c = appState.committee.find((x) => x.id === id);
  if (!c) return;
  openModal(`Edit Data Pengurus (${c.id})`, `
    <form onsubmit="saveEditCommittee(event, '${c.id}')" class="space-y-3 text-xs">
      <div><label class="block font-bold mb-1">Nama Lengkap *</label><input type="text" id="ecom-name" required value="${c.name}" class="w-full min-h-[44px] px-3 py-2 rounded-xl border border-slate-300"></div>
      <div class="grid grid-cols-2 gap-2.5">
        <div><label class="block font-bold mb-1">Unit *</label><input type="text" id="ecom-unit" required value="${c.unit}" class="w-full min-h-[44px] px-3 py-2 rounded-xl border border-slate-300 uppercase"></div>
        <div><label class="block font-bold mb-1">WhatsApp *</label><input type="tel" id="ecom-phone" required value="${c.phone}" class="w-full min-h-[44px] px-3 py-2 rounded-xl border border-slate-300 font-mono"></div>
      </div>
      <div><label class="block font-bold mb-1">Jabatan *</label><select id="ecom-pos" class="w-full min-h-[44px] px-3 py-2 rounded-xl border border-slate-300 bg-white">${appState.committeePositions.map((p) => `<option value="${p}" ${p === c.position ? 'selected' : ''}>${p}</option>`).join('')}</select></div>
      <div><label class="block font-bold mb-1">Role RBAC *</label><select id="ecom-role" class="w-full min-h-[44px] px-3 py-2 rounded-xl border border-slate-300 bg-white">${appState.committeeRoles.map((r) => `<option value="${r.key}" ${r.key === c.roleKey ? 'selected' : ''}>${r.label}</option>`).join('')}</select></div>
      <div><label class="block font-bold mb-1">Masa Bakti *</label><select id="ecom-term" class="w-full min-h-[44px] px-3 py-2 rounded-xl border border-slate-300 bg-white">${appState.committeeTerms.map((t) => `<option value="${t}" ${t === c.term ? 'selected' : ''}>${t}</option>`).join('')}</select></div>
      <button type="submit" class="w-full min-h-[44px] py-2.5 rounded-xl bg-blue-600 text-white font-bold">Simpan Perubahan Pengurus</button>
    </form>
  `);
}

export function saveEditCommittee(e, id) {
  e.preventDefault();
  const c = appState.committee.find((x) => x.id === id);
  if (!c) return;
  c.name = document.getElementById('ecom-name').value.trim();
  c.unit = document.getElementById('ecom-unit').value.trim().toUpperCase();
  c.phone = document.getElementById('ecom-phone').value.trim();
  c.position = document.getElementById('ecom-pos').value;
  c.roleKey = document.getElementById('ecom-role').value;
  c.term = document.getElementById('ecom-term').value;
  recordAudit(`Mengubah data pengurus ${c.name} (${c.id})`);
  closeModal();
  saveAppState();
  renderAdminView();
  showToast('Data pengurus berhasil diperbarui!', 'success');
}

export function toggleCommitteeStatus(id) {
  const c = appState.committee.find((x) => x.id === id);
  if (!c) return;
  c.active = !c.active;
  recordAudit(`Mengubah status pengurus ${c.name} menjadi ${c.active ? 'Aktif' : 'Nonaktif'}`);
  saveAppState();
  renderAdminView();
  showToast(`Status ${c.name} diperbarui.`, 'info');
}

export function openManageCommitteeDropdownsModal(tab) {
  const configs = {
    positions: { label: 'Jabatan Pengurus', list: appState.committeePositions },
    roles: { label: 'Label Profil RBAC', list: appState.committeeRoles.map((r) => r.label) },
    terms: { label: 'Masa Bakti', list: appState.committeeTerms }
  };
  const cur = configs[tab] || configs.positions;
  openModal(`Kelola Master Dropdown: ${cur.label}`, `
    <div class="space-y-3 text-xs">
      <div class="flex gap-1.5">
        <button type="button" onclick="openManageCommitteeDropdownsModal('positions')" class="px-2.5 py-1.5 rounded-lg font-bold ${tab==='positions'?'bg-blue-600 text-white':'bg-slate-100'}">Jabatan</button>
        <button type="button" onclick="openManageCommitteeDropdownsModal('roles')" class="px-2.5 py-1.5 rounded-lg font-bold ${tab==='roles'?'bg-blue-600 text-white':'bg-slate-100'}">Role RBAC</button>
        <button type="button" onclick="openManageCommitteeDropdownsModal('terms')" class="px-2.5 py-1.5 rounded-lg font-bold ${tab==='terms'?'bg-blue-600 text-white':'bg-slate-100'}">Masa Bakti</button>
      </div>
      ${tab !== 'roles' ? `<form onsubmit="addCommitteeDropdownItem(event, '${tab}')" class="flex gap-2">
        <input type="text" id="new-com-opt" required placeholder="Tambah opsi ${cur.label} baru..." class="flex-1 min-h-[40px] px-3 py-1.5 rounded-xl border border-slate-300">
        <button type="submit" class="px-3.5 py-1.5 rounded-xl bg-emerald-600 text-white font-bold">+ Tambah</button>
      </form>` : ''}
      <div class="space-y-1.5 max-h-60 overflow-y-auto">
        ${cur.list.map((val, idx) => `
          <div class="p-2.5 rounded-xl border border-slate-200 flex items-center justify-between gap-2">
            <span class="font-semibold">${val}</span>
            <div class="flex gap-1.5">
              <button type="button" onclick="editCommitteeDropdownItem('${tab}', ${idx})" class="px-2 py-1 rounded bg-slate-100 hover:bg-slate-200 font-bold">Edit</button>
              ${tab !== 'roles' && cur.list.length > 1 ? `<button type="button" onclick="deleteCommitteeDropdownItem('${tab}', ${idx})" class="px-2 py-1 rounded bg-rose-50 text-rose-700 font-bold">Hapus</button>` : ''}
            </div>
          </div>`).join('')}
      </div>
    </div>
  `);
}

export function addCommitteeDropdownItem(e, type) {
  e.preventDefault();
  const val = document.getElementById('new-com-opt').value.trim();
  if (!val) return;
  if (type === 'positions') appState.committeePositions.push(val);
  if (type === 'terms') appState.committeeTerms.push(val);
  saveAppState();
  openManageCommitteeDropdownsModal(type);
}

export function editCommitteeDropdownItem(type, idx) {
  const arr = type === 'positions' ? appState.committeePositions : (type === 'terms' ? appState.committeeTerms : appState.committeeRoles);
  const oldVal = type === 'roles' ? arr[idx].label : arr[idx];
  const nextVal = prompt('Ubah nama opsi dropdown:', oldVal);
  if (!nextVal || !nextVal.trim()) return;
  const clean = nextVal.trim();
  if (type === 'roles') arr[idx].label = clean;
  else {
    arr[idx] = clean;
    if (type === 'positions') appState.committee.forEach((c) => { if (c.position === oldVal) c.position = clean; });
    if (type === 'terms') appState.committee.forEach((c) => { if (c.term === oldVal) c.term = clean; });
  }
  saveAppState();
  renderAdminView();
  openManageCommitteeDropdownsModal(type);
}

export function deleteCommitteeDropdownItem(type, idx) {
  if (type === 'positions') appState.committeePositions.splice(idx, 1);
  if (type === 'terms') appState.committeeTerms.splice(idx, 1);
  saveAppState();
  openManageCommitteeDropdownsModal(type);
}
