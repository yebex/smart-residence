import { appState, saveAppState } from '../../core/state.js';
import { openModal, closeModal, showToast } from '../../core/ui.js';
import { renderWargaView } from './wargaView.js';

export function createGuestPass(e) {
  e.preventDefault();
  const unit = appState.currentUser?.unit || 'A-12';
  const guestName = document.getElementById('gp-name').value.trim();
  const plate = document.getElementById('gp-plate').value.trim().toUpperCase();
  const purpose = document.getElementById('gp-purpose').value.trim();
  const code = `QR-${unit}-${Math.floor(100 + Math.random() * 899)}`;
  appState.guestPasses.unshift({ id: 'GP-' + Date.now().toString().slice(-3), unit, guestName, plate, purpose, code, checkedIn: false });
  e.target.reset();
  saveAppState();
  renderWargaView();
  showToast(`QR Guest Pass ${code} berhasil dibuat!`, 'success');
}

export function shareGuestPassWA(id) {
  const g = appState.guestPasses.find((x) => x.id === id);
  if (!g) return;
  const text = encodeURIComponent(`Halo ${g.guestName}, berikut QR Guest Pass masuk Paguyuban Permata Hijau:\nUnit Tujuan: ${g.unit}\nKode Akses: *${g.code}*\nTunjukkan kode ini ke Satpam Gerbang Utama.`);
  window.open(`https://wa.me/?text=${text}`, '_blank');
}

export function submitFacilityBooking(e) {
  e.preventDefault();
  const facility = document.getElementById('fasum-name').value;
  const date = document.getElementById('fasum-date').value;
  const eventName = document.getElementById('fasum-event').value.trim();
  const unit = appState.currentUser?.unit || 'A-12';
  if (appState.bookings.some((b) => b.facility === facility && b.date === date)) {
    showToast('Jadwal bentrok! Fasilitas sudah dipesan pada tanggal tersebut.', 'error');
    return;
  }
  appState.bookings.unshift({ id: 'BKG-' + Date.now().toString().slice(-3), facility, date, event: eventName, unit });
  e.target.reset();
  saveAppState();
  renderWargaView();
  showToast('Reservasi fasilitas umum berhasil dicatat!', 'success');
}

export function openAddUMKMModal() {
  openModal('Daftarkan Usaha / Jasa Warga', `
    <form onsubmit="saveNewUMKM(event)" class="space-y-3 text-xs">
      <div><label class="block font-bold mb-1">Nama Usaha / Jasa *</label><input type="text" id="umkm-name" required class="w-full min-h-[44px] px-3 py-2 rounded-xl border border-slate-300"></div>
      <div><label class="block font-bold mb-1">Kategori *</label><input type="text" id="umkm-cat" required placeholder="Kuliner / Jasa / Laundry" class="w-full min-h-[44px] px-3 py-2 rounded-xl border border-slate-300"></div>
      <div><label class="block font-bold mb-1">Nomor WhatsApp (Awali 62) *</label><input type="tel" id="umkm-wa" required value="62812" class="w-full min-h-[44px] px-3 py-2 rounded-xl border border-slate-300 font-mono"></div>
      <button type="submit" class="w-full min-h-[44px] py-2.5 rounded-xl bg-emerald-600 text-white font-bold">Simpan ke Direktori</button>
    </form>
  `);
}

export function saveNewUMKM(e) {
  e.preventDefault();
  appState.umkm.unshift({
    name: document.getElementById('umkm-name').value.trim(),
    category: document.getElementById('umkm-cat').value.trim(),
    phone: document.getElementById('umkm-wa').value.trim(),
    unit: appState.currentUser?.unit || 'A-12'
  });
  closeModal();
  saveAppState();
  renderWargaView();
  showToast('UMKM berhasil ditambahkan ke direktori warga!', 'success');
}

export function castEVote(pollId, optIdx) {
  const unit = appState.currentUser?.unit || 'A-12';
  const poll = appState.polls.find((p) => p.id === pollId);
  if (!poll || poll.votedUnits.includes(unit)) return;
  poll.votes[optIdx] += 1;
  poll.votedUnits.push(unit);
  saveAppState();
  renderWargaView();
  showToast(`Suara Unit ${unit} berhasil direkam!`, 'success');
}
