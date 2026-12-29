import { appState, saveAppState } from '../../core/state.js';
import { isDemoMode } from '../../config/appMode.js';
import { formatRupiah } from '../../utils/formatters.js';

export function switchWargaSubTab(sub) {
  appState.activeWargaSubTab = sub;
  saveAppState();
  renderWargaView();
}

export function renderWargaView() {
  const user = appState.currentUser;
  const isUnlinkedAccount =
    user?.roleKey === 'pending' || (!isDemoMode() && !user?.unit);

  ['iuran', 'tamu', 'komunitas'].forEach((t) => {
    const btn = document.getElementById(`wsub-btn-${t}`);
    const pnl = document.getElementById(`wsub-panel-${t}`);
    const isAct = appState.activeWargaSubTab === t;
    if (btn) btn.className = `wsub-btn min-h-[42px] px-2.5 py-2 rounded-xl text-xs font-bold text-center leading-tight ${isAct ? 'bg-blue-600 text-white' : 'text-slate-600 hover:bg-slate-100'}`;
    if (pnl) {
      pnl.classList.toggle('hidden', !isAct);
      if (isAct) pnl.classList.add('grid');
    }
  });

  if (isUnlinkedAccount) {
    document.getElementById('warga-unit-badge').textContent = 'Belum Tertaut Unit';
    const pill = document.getElementById('warga-status-pill');
    pill.className = 'px-2.5 py-0.5 rounded-full text-xs font-bold bg-slate-200 text-slate-700';
    pill.textContent = '⏳ MENUNGGU PENAUTAN ADMIN/RT';
    document.getElementById('warga-welcome-title').textContent = `Halo, ${user?.name || 'Pengguna Baru'}`;
    document.getElementById('warga-fee-breakdown').textContent = `Akun ${user?.email || ''} belum ditautkan ke data Pemilik / Penghuni unit. Hubungi pengurus RT untuk aktivasi akses penuh.`;

    document.getElementById('warga-bill-card').innerHTML = `
      <div class="text-xs text-slate-300 font-semibold">Status Akses Akun</div>
      <div class="text-lg sm:text-xl font-extrabold tracking-tight">Menunggu Penautan Unit</div>
      <div class="text-[11px] text-slate-400">Tagihan, riwayat iuran, kode tamu, dan paket akan muncul setelah akun Anda ditautkan ke unit Pemilik / Penghuni oleh Admin/RT.</div>
    `;
    document.getElementById('warga-payment-history').innerHTML =
      `<div class="p-4 rounded-xl bg-slate-50 text-xs text-slate-500 text-center">Belum ada unit tertaut untuk menampilkan riwayat pembayaran.</div>`;
    document.getElementById('warga-guest-passes').innerHTML =
      `<div class="p-3 rounded-xl bg-slate-50 text-xs text-slate-500 text-center">Fitur izin tamu aktif setelah akun ditautkan ke unit.</div>`;
    document.getElementById('warga-parcels-list').innerHTML =
      `<div class="p-3 rounded-xl bg-slate-50 text-xs text-slate-500">Daftar paket aktif setelah akun ditautkan ke unit.</div>`;
    document.getElementById('warga-evoting-box').innerHTML =
      `<div class="p-3 rounded-xl border border-slate-200 bg-slate-50 text-xs text-slate-500 text-center">Hak suara e-voting aktif setelah akun ditautkan ke unit Pemilik / Penghuni.</div>`;

    document.getElementById('warga-fasum-list').innerHTML = appState.bookings.map((b) => `
      <div class="p-2.5 rounded-xl border border-slate-200 text-xs flex justify-between items-center">
        <div><div class="font-bold text-slate-800">${b.facility}</div><div class="text-[11px] text-slate-500">${b.date} • ${b.event}</div></div>
        <span class="px-2 py-0.5 rounded bg-blue-50 text-blue-700 font-bold text-[10px]">Unit ${b.unit}</span>
      </div>`).join('');

    document.getElementById('warga-umkm-list').innerHTML = appState.umkm.map((u) => `
      <div class="p-2.5 rounded-xl border border-slate-200 text-xs flex items-center justify-between gap-2">
        <div><div class="font-bold text-slate-900">${u.name}</div><div class="text-[11px] text-slate-500">Unit ${u.unit} • ${u.category}</div></div>
        <a href="https://wa.me/${u.phone}" target="_blank" class="px-2.5 py-1.5 rounded-xl bg-emerald-600 text-white font-bold text-[11px] shrink-0">Chat WA</a>
      </div>`).join('');
    return;
  }

  const userUnit = user?.unit || 'A-12';
  const res = appState.residents.find((r) => r.unit === userUnit) || appState.residents[1] || appState.residents[0];
  const totalFee = res.ipkl + res.ipl + res.uniqueCode;

  document.getElementById('warga-unit-badge').textContent = `Unit ${res.unit} (${res.block})`;
  const pill = document.getElementById('warga-status-pill');
  if (res.paid) {
    pill.className = 'px-2.5 py-0.5 rounded-full text-xs font-bold bg-emerald-100 text-emerald-800';
    pill.textContent = '✓ LUNAS BULAN INI';
  } else {
    pill.className = 'px-2.5 py-0.5 rounded-full text-xs font-bold bg-amber-100 text-amber-800';
    pill.textContent = '⏳ MENUNGGU PEMBAYARAN';
  }
  document.getElementById('warga-welcome-title').textContent = `Halo, ${res.name}`;
  document.getElementById('warga-fee-breakdown').textContent = `Status: ${res.occupancy} • IPKL: ${formatRupiah(res.ipkl)} + IPL: ${formatRupiah(res.ipl)}`;

  document.getElementById('warga-bill-card').innerHTML = `
    <div class="flex items-center justify-between text-xs text-slate-300">
      <span>Tagihan Des 2026 (Kode Unik <b class="text-amber-400">${res.uniqueCode}</b>)</span>
      <span class="px-2 py-0.5 rounded bg-slate-800 font-mono text-[11px]">BCA 8820-1192-00</span>
    </div>
    <div class="text-2xl sm:text-3xl font-extrabold tracking-tight">${formatRupiah(totalFee)}</div>
    <div class="text-[11px] text-slate-400">Rincian: IPKL ${formatRupiah(res.ipkl)} + IPL ${formatRupiah(res.ipl)} + Kode Unik Rp ${res.uniqueCode}</div>
  `;

  const unitHistory = appState.ledger.filter((tx) => tx.desc.includes(res.unit));
  document.getElementById('warga-payment-history').innerHTML = unitHistory.length
    ? unitHistory.map((tx) => `
      <div class="p-3 rounded-xl border border-slate-200 bg-slate-50 flex items-center justify-between gap-2 text-xs">
        <div>
          <div class="font-bold text-slate-900">${tx.desc}</div>
          <div class="text-[11px] text-slate-500">${tx.date} • Ref: ${tx.ref}</div>
        </div>
        <div class="text-right shrink-0">
          <div class="font-extrabold text-emerald-700">${formatRupiah(tx.amount)}</div>
          <span class="text-[10px] px-2 py-0.5 rounded bg-emerald-100 text-emerald-800 font-bold">${tx.method}</span>
        </div>
      </div>`).join('')
    : `<div class="p-4 rounded-xl bg-slate-50 text-xs text-slate-500 text-center">Belum ada riwayat pembayaran untuk Unit ${res.unit}.</div>`;

  const myPasses = appState.guestPasses.filter((g) => g.unit === res.unit);
  document.getElementById('warga-guest-passes').innerHTML = myPasses.map((g) => `
    <div class="p-3 rounded-xl border border-blue-200 bg-blue-50/50 flex items-center justify-between gap-2 text-xs">
      <div>
        <div class="font-bold text-slate-900">${g.guestName} (${g.plate || 'Tanpa Kendaraan'})</div>
        <div class="text-[11px] text-slate-600">Kode QR: <b class="font-mono text-blue-700">${g.code}</b> • ${g.checkedIn ? '✓ Sudah Masuk' : 'Menunggu di Gerbang'}</div>
      </div>
      <button type="button" onclick="shareGuestPassWA('${g.id}')" class="min-h-[36px] px-3 py-1.5 rounded-xl bg-emerald-600 text-white font-bold text-[11px] shrink-0">Kirim WA</button>
    </div>`).join('');

  const myParcels = appState.parcels.filter((p) => p.unit === res.unit && !p.pickedUp);
  document.getElementById('warga-parcels-list').innerHTML = myParcels.length
    ? myParcels.map((p) => `
      <div class="p-3 rounded-xl border border-slate-200 bg-slate-50 flex items-center justify-between text-xs">
        <div>
          <div class="font-bold text-slate-900">${p.courier}</div>
          <div class="text-[11px] text-slate-500">Diterima pos: ${p.time}</div>
        </div>
        <div class="px-3 py-1.5 rounded-xl bg-slate-900 text-amber-400 font-mono font-extrabold text-sm">PIN: ${p.pin}</div>
      </div>`).join('')
    : `<div class="p-3 rounded-xl bg-slate-50 text-xs text-slate-500">Tidak ada titipan paket aktif di pos satpam.</div>`;

  document.getElementById('warga-evoting-box').innerHTML = appState.polls.map((poll) => {
    const total = poll.votes.reduce((a, b) => a + b, 0) || 1;
    const hasVoted = poll.votedUnits.includes(res.unit);
    return `<div class="p-3 rounded-xl border border-slate-200 bg-slate-50 space-y-2 text-xs">
      <div class="font-bold text-slate-900">${poll.question}</div>
      ${poll.options.map((opt, idx) => {
        const pct = Math.round((poll.votes[idx] / total) * 100);
        return `<button type="button" ${hasVoted ? 'disabled' : `onclick="castEVote('${poll.id}', ${idx})"`} class="w-full text-left p-2.5 rounded-xl border ${hasVoted ? 'bg-white border-slate-200' : 'bg-white hover:border-blue-500 border-slate-300'} space-y-1">
          <div class="flex justify-between font-semibold"><span>${opt}</span><span>${poll.votes[idx]} suara (${pct}%)</span></div>
          <div class="w-full h-1.5 bg-slate-200 rounded-full overflow-hidden"><div class="h-full bg-blue-600" style="width:${pct}%"></div></div>
        </button>`;
      }).join('')}
      <div class="text-[10px] text-slate-500">${hasVoted ? `✓ Unit ${res.unit} sudah menggunakan hak suara.` : `Ketuk salah satu opsi untuk memilih (Unit ${res.unit}).`}</div>
    </div>`;
  }).join('');

  document.getElementById('warga-fasum-list').innerHTML = appState.bookings.map((b) => `
    <div class="p-2.5 rounded-xl border border-slate-200 text-xs flex justify-between items-center">
      <div><div class="font-bold text-slate-800">${b.facility}</div><div class="text-[11px] text-slate-500">${b.date} • ${b.event}</div></div>
      <span class="px-2 py-0.5 rounded bg-blue-50 text-blue-700 font-bold text-[10px]">Unit ${b.unit}</span>
    </div>`).join('');

  document.getElementById('warga-umkm-list').innerHTML = appState.umkm.map((u) => `
    <div class="p-2.5 rounded-xl border border-slate-200 text-xs flex items-center justify-between gap-2">
      <div><div class="font-bold text-slate-900">${u.name}</div><div class="text-[11px] text-slate-500">Unit ${u.unit} • ${u.category}</div></div>
      <a href="https://wa.me/${u.phone}" target="_blank" class="px-2.5 py-1.5 rounded-xl bg-emerald-600 text-white font-bold text-[11px] shrink-0">Chat WA</a>
    </div>`).join('');
}
