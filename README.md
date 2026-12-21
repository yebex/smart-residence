# SmartResidence (v5.4 Modular)

## Arsitektur & Tech Stack
- Static WebApp (Zero-cost hosting: GitHub + Cloudflare Pages).
- HTML, Tailwind CSS (CDN), JavaScript ES Modules (`type="module"`), PWA (`manifest.json` & `sw.js`).
- Penyimpanan saat ini: `localStorage` (melalui `src/core/storage.js`), target produksi: Supabase.

## Aturan Wajib Saat Mengedit Kode
1. Pertahankan struktur modular di dalam `src/modules/` (auth, warga, bendahara, karyawan, satpam, admin, laporan).
2. Prioritas UI/UX mobile-first: bottom navigation, bottom-sheet modal, ukuran input minimal 16px, area sentuh ramah ibu jari.
3. RBAC mencakup 5 peran: Ketua RT, Bendahara, Admin IT (read-only pada Kas), Satpam, dan Warga.
4. Pastikan fungsi yang dipanggil dari `onclick` di `index.html` tetap diekspos ke `window` lewat `src/main.js`.