/**
 * Matriks Role-Based Access Control (RBAC) SmartResidence
 * Mengatur menu mana saja yang boleh diakses oleh masing-masing peran.
 */
export const ROLE_PERMISSIONS = {
  rt: {
    roleLabel: 'Ketua RT (Admin Kontrol)',
    tabs: [
      'view-warga',
      'view-bendahara',
      'view-karyawan',
      'view-satpam',
      'view-admin',
      'view-laporan'
    ],
    defaultTab: 'view-admin',
    canEditKas: false // Pemisahan wewenang: Ketua RT read-only di Buku Besar Kas
  },
  bendahara: {
    roleLabel: 'Bendahara Klaster',
    tabs: ['view-warga', 'view-bendahara', 'view-admin', 'view-laporan'],
    defaultTab: 'view-bendahara',
    canEditKas: true
  },
  admin_it: {
    roleLabel: 'Admin IT & Sistem',
    tabs: [
      'view-warga',
      'view-bendahara',
      'view-karyawan',
      'view-satpam',
      'view-admin',
      'view-laporan'
    ],
    defaultTab: 'view-admin',
    canEditKas: false // Pemisahan wewenang: Admin IT read-only di Buku Besar Kas
  },
  satpam: {
    roleLabel: 'Komandan Satpam',
    tabs: ['view-karyawan', 'view-satpam'],
    defaultTab: 'view-satpam',
    canEditKas: false
  },
  warga: {
    roleLabel: 'Warga Penghuni',
    tabs: ['view-warga', 'view-laporan'],
    defaultTab: 'view-warga',
    canEditKas: false
  },
  karyawan: {
    roleLabel: 'Karyawan Lapangan',
    tabs: ['view-karyawan'],
    defaultTab: 'view-karyawan',
    canEditKas: false
  },
  pending: {
    roleLabel: 'Pendaftaran Akun Baru',
    tabs: ['view-onboarding'],
    defaultTab: 'view-onboarding',
    canEditKas: false
  }
};

export const DEFAULT_PROFILES = {
  rt: { name: 'Bpk. Hendra Wijaya', roleKey: 'rt', unit: 'A-01', phone: '08111000201' },
  bendahara: { name: 'Ibu Ratna Sari', roleKey: 'bendahara', unit: 'B-04', phone: '08111000202' },
  admin_it: { name: 'Raka Pratama', roleKey: 'admin_it', unit: 'C-08', phone: '08111000209' },
  satpam: { name: 'Pak Dedi Kurniawan', roleKey: 'satpam', unit: 'POS-01', phone: '08111000203' },
  warga: { name: 'Bpk. Budi Santoso', roleKey: 'warga', unit: 'A-12', phone: '081288990011' }
};
