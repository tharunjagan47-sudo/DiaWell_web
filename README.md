# DiaWell Web Application

A React + Vite + TypeScript web application for **DiaWell**, sharing the exact PHP backend (`DiaWell_backend`) and MySQL database (`diawell`) used by the DiaWell Android application (`diawell123`).

---

## 1. Project Overview
DiaWell is a diabetes care and wellness platform enabling patients to:
- Track fasting, pre-meal, post-meal, and bedtime blood glucose readings with 7d/30d/90d trend curves.
- Log daily meals, explore nutrition & glycemic index data, and analyze meal photos using Vision AI (**Snap Food**).
- Manage medication schedules, adherence status (`Taken`, `Snoozed`, `Skipped`, `Missed`), and reminders.
- Log walking, running, and cycling workouts with glucose impact tracking.
- Consult **Dr. JARVIS / DIVA AI** (powered by local Ollama `qwen2.5:0.5b` + Personal Health RAG).
- Review 7-day weekly health reports, export CSV/printable clinical summaries, and manage profile/security preferences.

---

## 2. Technology Stack
- **Frontend**: React 19, TypeScript 6, Vite 8, Tailwind CSS v4, React Router DOM 7, Axios, Lucide React
- **Architecture**: MVVM (`Models` -> `API Services` -> `Repositories` -> `ViewModel Hooks` -> `Pages/Views`)
- **Backend (Existing)**: PHP 8+ REST API (`c:\xampp\htdocs\DiaWell_backend`)
- **Database (Existing)**: MySQL (`diawell`)
- **AI / SLM**: Local Ollama (`qwen2.5:0.5b`) + Qwen Vision + Personal Health RAG via PHP (`ai/chat.php`, `ai/analyze_food.php`, `ai/food_recommendations.php`)

---

## 3. System Architecture
```text
Browser (React + Vite)
  ├── ViewModels (src/viewmodels/use*ViewModel.ts)
  ├── Repositories (src/data/repository/*Repository.ts)
  ├── Axios Client (src/services/apiClient.ts) + X-User-Id & PHPSESSID
  └── Vite Dev Proxy (/diawell_backend -> http://127.0.0.1/DiaWell_backend)
        │
        ▼
Apache / PHP Backend (DiaWell_backend)
  ├── Auth, Profile, Home, Glucose, Diet, Meds, Activity, Reports, Notifications, Settings
  ├── MySQL Database (diawell)
  └── Local Ollama SLM & Vision Endpoints
```

---

## 4. Folder Structure
```text
src/
├── components/         # Reusable UI primitives, charts, brand logo, navigation chrome
├── data/
│   ├── api/            # Modular Axios API services & endpoint map
│   ├── local/          # sessionManager.ts (session, onboarding, app lock PIN)
│   ├── models/         # TypeScript request/response interfaces
│   └── repository/     # Repository layer with error normalization
├── hooks/              # useAuth, useTheme, useToast, useMediaQuery
├── layouts/            # AppShellLayout, AuthLayout, MainLayout, OnboardingLayout
├── pages/              # Feature pages (auth, dashboard, glucose, diet, assistant, meds, activity, reports, notifications, settings)
├── routes/             # AppRouter.tsx (React.lazy code splitting), RouteGuard.tsx, routeCatalog.ts
├── services/           # Centralized Axios client & barrel exports
├── store/              # AuthContext, ThemeContext, ToastContext
├── types/              # Shared API & session types
├── utilities/          # env.ts, mediaUrl.ts, cn.ts, designTokens.ts, storage.ts
└── viewmodels/         # 11 React ViewModel hooks mirroring Android ViewModels
```

---

## 5. Android & Web Feature Comparison
| Feature | Android (`diawell123`) | Web (`DiaWell_web`) |
| --- | --- | --- |
| User Role | Patient (`users` table) | Patient (`role: 'patient'`) |
| Auth (Login, SignUp, Forgot Password) | Implemented | Implemented |
| OTP Verification | Not present in Android/PHP | Not applicable (direct reset in PHP) |
| 2-Step Clinical Onboarding | Implemented | Implemented |
| App Lock PIN Gate | PIN + Biometric | PIN Gate (Web) |
| Patient Dashboard | Implemented | Implemented (KPIs, SVG chart, tables, modals) |
| Glucose CRUD & Trends | Implemented | Implemented |
| Diet, Explore, Log, Summary & Snap Food | Implemented | Implemented |
| Dr. JARVIS / DIVA AI Chat | Text + Voice | Text Chat + Quick Prompts + RAG Context |
| Medications CRUD & Search | Implemented | Implemented |
| Activity Tracking & History | Implemented | Implemented |
| Weekly Report & Export | Implemented (PDF/CSV) | Implemented (Summary, CSV download, Print/PDF) |
| Notifications & Settings | Implemented | Implemented |

---

## 6. API Integration Documentation
All endpoints are routed through `VITE_API_BASE_URL` (`/diawell_backend` in dev proxy):
- **Auth & Profile**: `auth/login.php`, `auth/signup.php`, `auth/forgotpassword.php`, `auth/logout.php`, `auth/patientdetails.php`, `auth/healthpreferences.php`, `auth/editprofile.php`, `auth/foodpreferences.php`, `auth/uploadprofile.php`, `auth/update_profile_pic.php`
- **Dashboard**: `home/dashboard.php`
- **Glucose**: `glucose/log.php`, `glucose/history.php`, `glucose/details.php`
- **Diet & AI**: `diet/explore.php`, `diet/details.php`, `diet/log.php`, `diet/summary.php`, `ai/food_recommendations.php`, `ai/analyze_food.php`, `ai/chat.php`
- **Medications**: `meds/list.php`, `meds/add.php`, `meds/update_status.php`, `meds/delete.php`, `meds/search.php`
- **Activity**: `activity/recommendations.php`, `activity/log.php`, `activity/history.php`
- **Reports & Notifications**: `reports/weekly.php`, `export_patient_report.php`, `settings/export_records.php`, `notifications/list.php`, `notifications/mark_read.php`, `notifications/clear_all.php`
- **Settings**: `settings/notification_preferences.php`, `settings/change_password.php`, `settings/reset_logs.php`, `settings/delete_account.php`

---

## 7. Database Integration Overview
Both Android and Web share the MySQL `diawell` database via `DiaWell_backend/config/db.php`, including `users`, `health_preferences`, `food_preferences`, `glucose_readings`, `food_logs`, `medications`, `activity_logs`, `notifications`, and `notification_preferences`.

---

## 8. AI, SLM & RAG Integration
- **Chat**: `POST /ai/chat.php` invokes local Ollama `qwen2.5:0.5b` (`temperature: 0.3`) with `patient_context` and the last 6 conversation turns.
- **Snap Food**: `POST /ai/analyze_food.php` accepts `multipart/form-data` (`image`, `meal_type`) and `GET ?warmup=1`.
- **Recommendations**: `GET/POST /ai/food_recommendations.php` and `GET /activity/recommendations.php`.

---

## 9. Installation & Execution
```bash
npm install
npm run dev
```
Ensure XAMPP Apache & MySQL are running so `http://127.0.0.1/DiaWell_backend` is reachable.

---

## 10. Environment Variable Configuration
Copy `.env.example` to `.env`:
```env
VITE_APP_NAME=DiaWell
VITE_API_BASE_URL=/diawell_backend
VITE_API_TIMEOUT_MS=30000
DEV_BACKEND_TARGET=http://127.0.0.1/DiaWell_backend
```
No database credentials or private API keys are exposed in `VITE_*` variables.

---

## 11. Production Deployment
```bash
npm run build
```
Serve the generated `dist/` directory behind Apache/Nginx with SPA fallback to `index.html` and reverse-proxy `/diawell_backend` to your PHP backend origin (or set `VITE_API_BASE_URL` to the production backend URL).

---

## 12. Testing & Verification Report
- **TypeScript & Vite Build (`npm run build`)**: Verified passing with route-based `React.lazy()` code splitting.
- **ESLint (`npm run lint`)**: Verified passing with 0 errors and 0 warnings.
- **Live Backend & AI API Checks** (verified when XAMPP Apache/MySQL was running via Vite proxy):
  - Auth lifecycle (`signup`, `patientdetails`, `healthpreferences`, `login`, `forgotpassword`, `change_password`, `logout`, `delete_account`) verified `200`/`201`/`401`/`409`.
  - Dashboard (`home/dashboard.php`, `glucose/history.php`, `meds/list.php`, `activity/history.php`) verified `200`.
  - AI endpoints (`ai/chat.php`, `ai/food_recommendations.php`, `ai/analyze_food.php?warmup=1`, `activity/recommendations.php`) verified `200`.

---

## 13. Known Limitations
- **Android-only Hardware Features**: Android biometric fingerprint prompt, background alarm broadcasts (`MedAlarmActivity`), and native voice/TTS overlays are not replicated as native OS alarms in standard web browsers; web provides PIN lock and text-based DIVA chat.
- **Automated Chrome UI E2E**: Automated browser inspection via `chrome_devtools` MCP was unavailable in this environment; interactive UI testing should be performed in Chrome with XAMPP running.
