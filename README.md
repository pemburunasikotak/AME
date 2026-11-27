# ARUS Marine Engineering

Platform komputasi hidrodinamika kapal dan desain sistem propulsi terintegrasi berbasis web (**React + Vite**). Aplikasi ini mencakup prediksi hambatan kapal, evaluasi kinerja propeller, seleksi propeller ($K_T$ & $K_Q$), pemodelan geometri CAD 3D (WebGL/WASM), interaksi propulsi, hingga pencocokan mesin utama (*engine matching*).

---

## Fitur & Modul Utama

1. **Landing Page (`/`)** — Halaman pengenalan layanan teknik perkapalan, cakupan modul, dan alur kerja ARUS.
2. **Resistance & Extrapolation (`/resistance`)** — Prediksi hambatan kapal dengan 12 famili metode empiris serta ekstrapolasi hasil uji model (*towing-tank* `MT01–MT08`) ke skala penuh.
3. **Propeller Performance (`/performance`)** — Pembangkitan kurva *open-water* $K_T - 10K_Q - \eta_0 - J$, tabel numerik, dan preview CAD 3D untuk seri B-Series, MAU/NAU, Gawn, dan Kaplan.
4. **Propeller Selection (`/selection`)** — Pemilihan propeller pada mode **KT Ship** maupun **KQ Power**, lengkap dengan preview 3D CAD dan mode **Fullscreen** untuk diagram serta model 3D.
5. **Propeller CAD Geometry (`/geometry`)** — Studio CAD 3D berbasis WebGL/WebAssembly untuk inspeksi bilah propeller, stasiun radial, dan data offset.
6. **Propulsion Interaction (`/propulsion`)** — Estimasi faktor arus ikut (*wake fraction* $w$) dan deduksi gaya dorong (*thrust deduction* $t$).
7. **Integrated Calculation (`/integrated`)** — Alur perhitungan terpadu dari histori hambatan lambung, seleksi Top-20 propeller, pengecekan kavitasi, rasio gearbox, hingga evaluasi rating mesin & SFOC.
8. **Halaman Pendukung**:
   - **History (`/history`)** — Riwayat hasil kalkulasi yang tersimpan di browser.
   - **Guide Book (`/guide`)** — Panduan ringkas penggunaan modul.
   - **Contact Us (`/contact`)**, **My Account (`/account`)**, dan **Payments / QRIS (`/payment`)**.

---

## Teknologi yang Digunakan

- **Frontend**: React 19, React Router DOM
- **Build Tool**: Vite 8
- **3D Rendering**: WebGL + WebAssembly (`cadWasmBinary.js` / `cadWasmKernel.js`)
- **Linter**: Oxlint

---

## Struktur Direktori

```text
src/
├── components/
│   ├── common/              # LoadingSpinner, ErrorMessage
│   ├── layout/              # Sidebar (collapsible), Topbar, ModuleHeader
│   ├── modules/             # EngineHost, ResistanceModule, PerformanceModule,
│   │                        # SelectionModule, GeometryModule, PropulsionModule,
│   │                        # IntegratedModule, LoadProjectModal
│   ├── pages/               # HistoryPage, GuidePage, ContactPage, AccountPage, PaymentPage
│   ├── workflow/            # WorkflowSelector, WorkflowStages
│   ├── LandingPage.jsx      # Halaman utama (/)
│   ├── Login.jsx            # Halaman masuk (/login)
│   └── StudioShell.jsx      # Shell utama workspace & routing modul
├── data/
│   ├── bridge/              # Skrip bridge modular (fullscreen, CAD preview, layout, workflow)
│   ├── cadViewer/           # Komponen viewer 3D CAD (HTML, CSS, WASM kernel, WebGL, ViewCube)
│   ├── integrated/modules/  # Logika modular Integrated Calculation
│   ├── arusEngines.json     # Payload engine kalkulasi
│   └── arusIcons.json       # Ikon SVG navigasi
├── services/
│   ├── authService.js       # Abstraksi autentikasi (siap integrasi Backend API)
│   └── calculationService.js# Abstraksi layanan kalkulasi & histori (siap integrasi Backend API)
├── styles/
│   ├── engineTheme/         # Tema CSS modular untuk engine iframe
│   ├── arusStudio.css       # Styling utama workspace & sidebar
│   └── integratedStyles.css # Styling modul Integrated Calculation
├── utils/
│   ├── engineBuilder.js     # Penyusun dokumen engine + tema + bridge + CAD viewer
│   └── integratedBuilder.js # Penyusun dokumen Integrated Calculation
├── App.jsx                  # Konfigurasi routing utama
└── main.jsx                 # Entry point React
```

---

## Cara Menjalankan Proyek

### 1. Instalasi Dependensi
```bash
npm install
```

### 2. Menjalankan Mode Development
```bash
npm run dev
```
Aplikasi akan berjalan di server lokal Vite (misal `http://localhost:5173/` atau port berikutnya jika terpakai).

### 3. Build Produksi
```bash
npm run build
```
Hasil build akan tersimpan di folder `dist/`.

### 4. Preview Build & Linter
```bash
npm run preview
npm run lint
```

---

## Akun Demo Default

Saat masuk melalui halaman `/login`, tersedia kredensial bawaan untuk pengujian:
- **Email / Username**: `engineer@arus.marine`
- **Password**: `arus2026`

---

## Arsitektur Frontend & Backend (Express.js + MySQL)

Proyek ini telah dipisah menjadi:
- **Frontend (Root `./`)**: React + Vite
- **Backend (`./backend`)**: Express.js + MySQL (`mysql2`) + JWT (`jsonwebtoken`) + `bcryptjs`

### Menjalankan Backend & MySQL:
1. Import skema database MySQL:
   ```bash
   mysql -u root -p < backend/schema.sql
   ```
2. Salin konfigurasi environment backend:
   ```bash
   cp backend/.env.example backend/.env
   ```
   Sesuaikan `DB_USER`, `DB_PASSWORD`, `DB_NAME`, dan `JWT_SECRET` di `backend/.env`.
3. Install & isi data awal (*demo user* + katalog mesin):
   ```bash
   cd backend
   npm install
   npm run seed
   npm run dev
   ```
   Backend akan berjalan di `http://localhost:4000` (endpoint health: `GET /api/health`).
4. Untuk mengaktifkan mode Backend API di Frontend, buat file `.env` di root proyek:
   ```env
   VITE_USE_BACKEND=true
   ```
   Vite dev server sudah dikonfigurasi dengan proxy `/api` → `http://localhost:4000` di `vite.config.js`.
