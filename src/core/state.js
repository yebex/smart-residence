import { StorageSafe } from './storage.js';
import { isDemoMode } from '../config/appMode.js';

export const STORAGE_KEY = isDemoMode()
  ? 'smartresidence_v5_3_state'
  : 'smartresidence_v5_3_prod_state';

export function getInitialState() {
  return {
    currentUser: null,
    activeTab: 'view-warga',
    activeWargaSubTab: 'iuran',
    activeAdminSubTab: 'pengurus',
    offlineMode: false,
    sosAlert: null,
    blocks: ['Blok A', 'Blok B', 'Blok C'],
    occupancies: ['Pemilik', 'Penyewa', 'Rumah Kosong'],
    committeePositions: ['Ketua RT 05', 'Wakil Ketua RT', 'Bendahara Klaster', 'Admin IT & Sistem', 'Sekretaris & Humas', 'Koordinator Keamanan'],
    committeeRoles: [
      { key: 'rt', label: 'Ketua / Wakil RT (Admin Kontrol)' },
      { key: 'bendahara', label: 'Bendahara (Kas & Approval)' },
      { key: 'admin_it', label: 'Admin IT & Sistem (Master & Konfigurasi)' },
      { key: 'satpam', label: 'Koordinator Keamanan (Pos Jaga)' }
    ],
    committeeTerms: ['2025 - 2028', '2026 - 2029', '2028 - 2031'],
    divisions: ['Anggota Satpam', 'Komandan Regu Satpam', 'Petugas Kebersihan', 'Teknisi Taman & Fasum'],
    zones: ['Gerbang Utama', 'Gerbang Selatan', 'Blok A & Taman', 'Blok B & C'],
    schedules: ['Sif Pagi (07:00 - 19:00)', 'Sif Malam (19:00 - 07:00)', 'Sif Kebersihan (06:00 - 14:00)'],
    committee: [
      { id: 'PGR-01', name: 'Bpk. Hendra Wijaya', unit: 'A-01', position: 'Ketua RT 05', roleKey: 'rt', phone: '08111000201', term: '2025 - 2028', active: true },
      { id: 'PGR-02', name: 'Ibu Ratna Sari', unit: 'B-04', position: 'Bendahara Klaster', roleKey: 'bendahara', phone: '08111000202', term: '2025 - 2028', active: true },
      { id: 'PGR-03', name: 'Raka Pratama', unit: 'C-08', position: 'Admin IT & Sistem', roleKey: 'admin_it', phone: '08111000209', term: '2025 - 2028', active: true },
      { id: 'PGR-04', name: 'Pak Dedi Kurniawan', unit: 'C-02', position: 'Koordinator Keamanan', roleKey: 'satpam', phone: '08111000203', term: '2025 - 2028', active: true }
    ],
    pendingCommittee: [
      { id: 'REQ-01', name: 'Ibu Maya Putri', unit: 'A-09', position: 'Sekretaris & Humas', roleKey: 'rt', phone: '081277008899', term: '2025 - 2028', rtApproved: true, bendaharaApproved: false }
    ],
    pendingRegistrations: [],
    residents: [
      { unit: 'A-01', block: 'Blok A', name: 'Bpk. Hendra Wijaya', nik: '3671011203800001', occupancy: 'Pemilik', ipkl: 150000, ipl: 100000, uniqueCode: 101, paid: true, ktpFile: 'ktp_hendra.jpg', kkFile: 'kk_hendra.pdf' },
      { unit: 'A-12', block: 'Blok A', name: 'Bpk. Budi Santoso', nik: '3671012405850002', occupancy: 'Pemilik', ipkl: 150000, ipl: 100000, uniqueCode: 112, paid: false, ktpFile: 'ktp_budi.jpg', kkFile: 'kk_budi.jpg' },
      { unit: 'B-04', block: 'Blok B', name: 'Ibu Ratna Sari', nik: '3671015508880003', occupancy: 'Pemilik', ipkl: 150000, ipl: 100000, uniqueCode: 204, paid: true, ktpFile: 'ktp_ratna.jpg', kkFile: 'kk_ratna.jpg' },
      { unit: 'C-08', block: 'Blok C', name: 'Raka Pratama', nik: '3671011909920004', occupancy: 'Penyewa', ipkl: 150000, ipl: 100000, uniqueCode: 308, paid: true, ktpFile: 'ktp_raka.jpg', kkFile: 'kk_raka.jpg' },
      { unit: 'C-15', block: 'Blok C', name: 'Unit Investasi (Kosong)', nik: '3671010101750005', occupancy: 'Rumah Kosong', ipkl: 100000, ipl: 50000, uniqueCode: 315, paid: false, ktpFile: 'ktp_pemilik_c15.jpg', kkFile: '' }
    ],
    staff: [
      { id: 'STF-01', name: 'Pak Dedi Kurniawan', division: 'Komandan Regu Satpam', zone: 'Gerbang Utama', schedule: 'Sif Pagi (07:00 - 19:00)', active: true },
      { id: 'STF-02', name: 'Eko Saputra', division: 'Anggota Satpam', zone: 'Gerbang Selatan', schedule: 'Sif Malam (19:00 - 07:00)', active: true },
      { id: 'STF-03', name: 'Siti Aminah', division: 'Petugas Kebersihan', zone: 'Blok A & Taman', schedule: 'Sif Kebersihan (06:00 - 14:00)', active: true }
    ],
    kasBalance: 18450000,
    ledger: [],
    yellowQueue: [],
    usedHashes: [],
    attendanceLogs: [],
    patrolPoints: [],
    guestPasses: [],
    activeGuests: [],
    parcels: [],
    blacklist: [],
    polls: [],
    bookings: [],
    umkm: [],
    auditLogs: []
  };
}

export let appState = getInitialState();

export function saveAppState() {
  StorageSafe.set(STORAGE_KEY, JSON.stringify(appState));
}

export function loadAppState() {
  const raw = StorageSafe.get(STORAGE_KEY);
  if (raw) {
    try {
      const parsed = JSON.parse(raw);
      appState = Object.assign(getInitialState(), parsed);
    } catch {
      appState = getInitialState();
    }
  }
}

export function replaceAppState(nextState) {
  appState = nextState;
  saveAppState();
}
