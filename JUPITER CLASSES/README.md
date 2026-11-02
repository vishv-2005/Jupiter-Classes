# 🪐 Jupiter Classes — Institute Management Web & Mobile App

> **Padra, Vadodara, Gujarat**  
> **Official Motto:** *LEARN | GROW | SUCCEED*  
> **Target Audience:** Standards 5th to 10th (GSEB Gujarati Medium & GSEB English Medium)  
> **Estimated Monthly Running Cost:** **₹0 / month** (100% Free Tier Architecture)

---

## 📌 Table of Contents
1. [About The Application](#-about-the-application)
2. [How to Test Locally on Your Computer](#-how-to-test-locally-on-your-computer)
3. [Test Login Credentials](#-test-login-credentials)
4. [Tour of Modules & Features](#-tour-of-modules--features)
5. [How to Feed Real Institute Data](#-how-to-feed-real-institute-data)
6. [Android & Google Play Store Deployment Guide](#-android--google-play-store-deployment-guide)
7. [Technology Stack & Zero-Cost Breakdown](#-technology-stack--zero-cost-breakdown)

---

## 📖 About The Application

Jupiter Classes is a custom-built, mobile-first management system designed specifically for the tuition institute located in **Padra, Vadodara**.

* **All 4 Permanent Faculty Members are Administrators:**
  1. **Hitesh Patel** (Mathematics)
  2. **Neha Shah** (Science & Biology)
  3. **Rajesh Joshi** (English & Social Science)
  4. **Bhavna Desai** (Physics & Chemistry)
  *All four faculty partners have full administrative permissions across all features (fees, student management, attendance, tests, analytics, settings).*
* **Strict Student Privacy Partitioning:**
  Parents and students can **only** see their own children's records (e.g. Rameshbhai Patel can only see Aarav and Dharmi Patel). They can never see other students' directories, marks, or fee details.
* **Official Theme & Branding:**
  Designed in Jupiter Classes' official **Royal Deep Navy (`#0A1120`, `#1B2A4A`)** and **Metallic Gold (`#C9A96E`)**, incorporating the official planetary JC logo and the motto *"LEARN | GROW | SUCCEED"*.

---

## 💻 How to Test Locally on Your Computer

Testing the app on your computer takes less than 2 minutes:

### Step 1: Open Your Terminal / PowerShell
Open **Windows PowerShell** or your terminal inside the project directory:
```powershell
cd "d:\JUPITER CLASSES"
```

### Step 2: Ensure Node.js & pnpm are Ready
If you haven't refreshed your PowerShell environment in the current window:
```powershell
$env:Path = [System.Environment]::GetEnvironmentVariable("Path", "Machine") + ";" + [System.Environment]::GetEnvironmentVariable("Path", "User")
```

### Step 3: Start the Development Server
Run the local server:
```powershell
pnpm run dev
```
You will see output indicating that the server is ready:
```text
▲ Next.js 14.2.21
- Local:        http://localhost:3000
- Environments: .env.local
✓ Ready in 1.8s
```

### Step 4: Open in Your Browser
Open Google Chrome, Microsoft Edge, or any browser and navigate to:
👉 **[http://localhost:3000](http://localhost:3000)**

*(If you are not logged in, you will be automatically redirected to the login screen at `http://localhost:3000/login`)*

---

## 🔑 Test Login Credentials

Use any of these demo accounts to test both administrator and parent experiences:

| Role | Name | Mobile Number | Password | What You Can Access |
|---|---|---|---|---|
| **Faculty & Admin** | **Hitesh Patel (Maths)** | `9825012341` | `jupiter@123` | Full access to fees, students, attendance, tests, analytics, backup |
| **Faculty & Admin** | **Neha Shah (Science)** | `9825012342` | `jupiter@123` | Full administrative control across all batches |
| **Faculty & Admin** | **Rajesh Joshi (English/SST)** | `9825012343` | `jupiter@123` | Full administrative control across all batches |
| **Faculty & Admin** | **Bhavna Desai (Physics/Chem)**| `9825012344` | `jupiter@123` | Full administrative control across all batches |
| **Parent** | **Rameshbhai Patel** | `9825100001` | `parent@123` | **Strictly locked** to his 2 children: Aarav (Std 10) & Dharmi (Std 7) |

---

## 🚀 Tour of Modules & Features

### 1. 🔐 Production Login (`/login`)
* Sleek Royal Navy & Gold card with the official Jupiter Classes logo.
* Mobile number + password authentication.
* Immediate error feedback on wrong credentials.
* Sessions stay active until you click **Sign Out**.

### 2. 📊 Main Dashboard (`/`)
* **Teacher View:** Today's attendance percentage, fees collection summary, birthday alerts, and early-warning alerts for struggling students.
* **Parent View:** Large overview card for their child showing attendance %, latest exam score, fee status, and a 1-tap sibling switcher.

### 3. 👥 Students Directory (`/students`)
* **Teacher Controls:**
  * **Add Student:** Enroll new students in Standards 5 to 10 (GSEB & English Medium) with Padra school name and parent phone.
  * **Edit Student (✏️):** Update student details anytime.
  * **Deactivate / Remove (🗑️):** Safely move students who have left to the **Archived** tab. Past marks, attendance, and fee history are preserved forever.
  * **Excel Bulk Import:** Download sample template, upload an Excel file, and preview errors before importing.
* **Parent View:** Completely transformed into **"My Children" (મારા બાળકો)** showing only their enrolled children. All other students are hidden.

### 4. 📅 Ultra-Fast Attendance (`/attendance`)
* **Sub-60 Second Marking:** Opens today's batch with all students defaulted to **Present**. Teachers only tap on absentees.
* **Session Types:** Regular Lecture, Extra Revision Class, or Holiday.
* **1-Tap WhatsApp Alerts:** Immediately after submit, opens a list of absentees with pre-filled WhatsApp messages in **Gujarati**, **Hindi**, or **English**.
* **Monthly Register:** 31-day heatmap with a 1-click **Export to Excel** button.

### 5. 📝 Tests & Examination Marks (`/tests`)
* Create unit tests, weekly tests, mid-term, and final exams.
* Fast numeric keyboard entry (zero leading-0 bugs).
* Automatic calculation of **Batch Average**, **Highest Score**, **Lowest Score**, **Pass %**, and **Student Rank**.
* 1-click Excel marks upload and graded marksheet export.

### 6. 💰 Fee Ledger, Receipts & Defaulters (`/fees`)
* **Record Payments:** Cash, UPI (GPay/PhonePe/Paytm), Cheque, or Bank Transfer with reference notes.
* **Official PDF Receipts:** 1-tap generates a professional, branded **A5 Fee Receipt (PDF)** with the Jupiter Classes Padra letterhead and unique receipt number (`JC-2026-0142`).
* **Defaulters Hub:** Filter overdue students and send pre-filled WhatsApp fee reminders in Gujarati/English.
* **Financial Audit Trail:** Every transaction is permanently logged with date, amount, mode, and who recorded it.

### 7. 📈 Performance & Early Warning Hub (`/analytics`)
* **Automated Early Warning Detection:** Auto-flags students needing mentor attention based on institute standards:
  * 📉 Attendance < 75%
  * ⚠️ Test score < 40% (Fail)
  * ⏳ Fee overdue > 20 days
* **Individual Student Profile (`/students/[id]`):** Attendance-to-marks correlation graphs and performance progression.
* **Official Monthly Report Card (PDF):** Generates an **A4 Progress Report Card (PDF)** complete with marks table, attendance rate, teacher remarks, and director signature spaces.

### 8. 📢 Notices & Homework Hub (`/notices`)
* Post daily homework assignments with submission due dates.
* Target all students or a specific batch.
* 1-tap **"Share to WhatsApp"** button formats the homework notice for the class WhatsApp group.

### 9. 🗓️ Master Weekly Timetable (`/timetable`)
* 7-day schedule (Monday to Sunday) across Halls A, B, C, and the lab.
* Switch between **By Batch** view and **By Faculty** view.
* Highlights **Today's** active lecture.
* Print & Save button for the physical notice board.

### 10. ⚙️ Settings & Institute Data Backup (`/settings`)
* **Download Everything as Excel (.xlsx):** Generates a multi-sheet Excel file containing:
  1. `Students_Roster`
  2. `Batches`
  3. `Faculty_Admins`
  4. `Test_Marks`
  5. `Fee_Receipts_Ledger`
* Language toggle: **English**, **ગુજરાતી (Gujarati)**, **हिन्दी (Hindi)**.
* Financial & administrative audit trail.

---

## 📥 How to Feed Real Institute Data

When you are ready to enter your actual Jupiter Classes student records:

1. Log in as any teacher (`9825012341` / `jupiter@123`).
2. Navigate to **Students** (`/students`).
3. Click the **"Import Excel"** button.
4. Click **"Download .xlsx Template"**.
5. Open the downloaded Excel file on your computer and paste your real student names, standards (5 to 10), Padra schools, parent names, and mobile numbers.
6. Upload the file back into the dialog. The system will preview every row and highlight any typos.
7. Click **"Import Valid Students"** to enroll them instantly.

---

## 📱 Android & Google Play Store Deployment Guide

This app is built as a **Progressive Web App (PWA)** using Google's **Trusted Web Activity (TWA)** standard. You can deploy it directly to the Google Play Store or install it on any phone:

### Option A: Install Directly on Phone (Free & Instant)
* **On Android (Google Chrome):** Open your live link, tap the **3 dots (⋮)** menu at top-right, and tap **"Install app"** or **"Add to Home screen"**.
* **On iPhone (Safari):** Open your live link, tap the **Share** button, and tap **"Add to Home Screen"**.
* The app will install with the official Jupiter Classes icon, open full-screen (without browser bars), and work offline.

### Option B: Publish to Google Play Store
1. Deploy your app to **Vercel** (free tier with HTTPS/SSL).
2. Go to **[PWABuilder.com](https://www.pwabuilder.com)** (Microsoft & Google's official free tool).
3. Enter your live Vercel URL and click **Start**.
4. Click **"Package for Store"** → Select **Android**.
5. PWABuilder will automatically generate your signed **Android App Bundle (`.aab`)** and APK with your official JC icons and theme colors.
6. Upload the `.aab` file to your **Google Play Console** account to publish it on the Play Store.

---

## 💰 Technology Stack & Zero-Cost Breakdown

| Component | Technology | Monthly Cost | Why This Choice? |
|---|---|---|---|
| **Frontend & Backend** | Next.js 14 (App Router) + TypeScript | **₹0** | Lightning-fast, mobile-optimized |
| **Hosting & SSL** | Vercel Free Tier | **₹0** | Unlimited bandwidth for tuition institute scale |
| **Styling & Theme** | Tailwind CSS (Royal Navy & Gold) | **₹0** | Clean, responsive touch targets |
| **PDF Receipts & Cards** | jsPDF + jsPDF-AutoTable | **₹0** | Client-side generation (no expensive server APIs) |
| **Excel Import / Backup** | SheetJS (xlsx) | **₹0** | Instant client-side spreadsheet generation |
| **Charts & Graphs** | Recharts | **₹0** | Smooth, responsive SVG charts |
| **Parent Communication** | WhatsApp direct `wa.me` links | **₹0** | No paid WhatsApp Business API needed |
| **Total Estimated Cost** | | **₹0 / month** | **100% Free** |

---

*© 2026 Jupiter Classes • Padra, Vadodara, Gujarat • All Rights Reserved.*

