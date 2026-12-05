# RE:SOURCE
> **"Unlock Idle Assets. Empower Innovation."**  
> *Developed for the 48-Hour Hackathon on "Unlock Underused Equipment and Spaces"*

---

## 🌟 Executive Summary

Valuable institutional resources—such as **industrial 3D printers, laser cutters, 4K cinema cameras, AI GPU superstations, electronics benches, cleanrooms, and robotic manipulators**—sit idle in universities, makerspaces, and research centers for up to 70% of the working week. Meanwhile, talented students, researchers, creators, and early-stage startup founders cannot afford private rentals or capital purchases.

Institutions hesitate to open up their facilities because of **safety liability, scheduling conflicts, equipment damage, monopolization, and lack of accountability**.

**RE:SOURCE** solves this problem through an intelligent, trusted, and transparent institutional resource-sharing ecosystem. Featuring:
1. **Interactive 3D WebGL Makerspace**: Cinematic Three.js visualization of connected laboratory assets.
2. **Digital Equipment Passport (DEP)**: Cryptographically verified identity, service lineage, lifetime runtime, and condition history for every listed machine.
3. **FairShare Allocation Engine**: Prevents resource monopolization with rolling usage quotas, academic priority weighting, and automated waiting-list release.
4. **Zero-Trust Check-In / Check-Out**: Tamper-proof photographic intake, QR code tokens, and accessory return checklists.
5. **Antigravity AI Suite**: Natural language project matching, safety prerequisite guidance, conflict detection, and manager incident summarization.
6. **Append-Only Immutable Audit Trail**: Cryptographically stamped event history recording every listing, request, approval, check-in, and resolution.

---

## 🎭 Judge Demo Personas & 1-Click Role Switcher

For seamless judging, the platform includes a **Judge Control Bar** pinned to the top of every screen. Click any persona to instantly assume their institutional role:

| Persona | Role | Campus Title | Pre-Loaded Scenarios |
| :--- | :--- | :--- | :--- |
| **Aarav Patel** | `Student Innovator` | Mech/Aero Eng. Senior | Senior capstone research; active Formlabs 3D printer loan; Sony A7IV past loan |
| **Marcus Vance** | `Resource Owner` | Lab Custodian #8820 | Manages Advanced Prototyping Core; Approval Desk; Equipment intake |
| **Maya Lin** | `Institution Manager` | Makerspace Director | Campus oversight; Incident Resolution Desk; FairShare policy controls |
| **Dr. Elena Rostova** | `Platform Administrator` | Vice Provost for Research | Multi-tenant analytics, Recharts telemetry, Global immutable audit trail |

---

## 🚀 5-Minute End-to-End Judge Walkthrough

Follow this exact test sequence to verify 100% of the platform's stateful, persistent lifecycle:

### Step 1: Discover & Request Equipment (As Student)
1. In the Judge Quick Bar, click **🎓 Aarav (Student)**.
2. Click **Explore Catalog** in the top navigation.
3. Locate the **Formlabs Form 3+ SLA Industrial 3D Printer**.
4. Click **Request Access**.
5. Notice the **Mandatory Safety Certification** card:
   - If missing certification, click **Take Exam (Demo Simulator)**.
   - The interactive exam verifies photopolymer and solvent safety, passing with 100% and updating your profile.
6. Select your intended date/time slot, accept the safety checklist, and submit the request.

### Step 2: Review & Approve Request (As Owner)
1. In the Judge Quick Bar, click **🔬 Marcus (Owner)**.
2. Navigate to **Owner Desk** -> **Approval Desk**.
3. Inspect Aarav’s project justification, verified trust score (98/100), and verified training badge.
4. Click **Approve Access** (or test the mandatory rejection reason modal).

### Step 3: Perform QR Check-In & Photo Proof (As Student)
1. Switch back to **🎓 Aarav (Student)**.
2. Navigate to **My Bookings**.
3. Find the approved booking and click **Perform Check-In**.
4. The system validates the encrypted **QR Code Pass**, displays initial condition inspection notes, and records the **tamper-proof condition photograph**.
5. Click **Confirm Check-In & Start Session**. The resource status transitions to `in_use`.

### Step 4: Complete Usage & Return Check-Out
1. In **My Bookings**, click **Return & Check-Out**.
2. Upload/verify the return condition photograph, check the accessory return box, and confirm return.
3. The booking completes, and the asset returns to `available` status.

### Step 5: Inspect the Digital Equipment Passport
1. Open the equipment catalog or click **Passport** on any card.
2. View the **Digital Equipment Passport**:
   - Cryptographic Hash Signature (`0x...`)
   - Updated lifetime operating hours
   - Complete maintenance and calibration log
   - The new verified photographic condition record just logged in Step 4!
3. Open the **Audit Trail** in the top navigation to view the tamper-resistant append-only ledger.

---

## 🛠️ Technology Stack & Architecture

- **Frontend & 3D**: React 18, TypeScript, Vite, Three.js, Tailwind CSS, Framer Motion, Recharts, Lucide Icons, Canvas Confetti.
- **Relational Storage**: Built-in High-Fidelity Persistent Browser Database Engine (IndexedDB/LocalStorage) with atomic transaction safety, double-booking prevention, and append-only audit enforcement.
- **Supabase Cloud Schema**: Complete PostgreSQL migration in `/supabase/schema.sql` with Row Level Security (RLS), custom ENUMs, triggers, and Exclusion constraints preventing overlapping approved bookings (`btree_gist`).
- **AI Engine**: Antigravity AI Suite with Google Gemini API support + deterministic intelligent fallback engine.

---

## 💻 Local Development Setup

```bash
# 1. Clone the repository
git clone https://github.com/your-username/re-source.git
cd re-source

# 2. Install dependencies
npm install

# 3. Start development server
npm run dev

# 4. Open in browser
# Platform runs at http://localhost:3000
```

To build for production:
```bash
npm run build
npm run preview
```

---

## Public evaluator link (GitHub Pages)

The workflow at `.github/workflows/deploy-pages.yml` builds and publishes the site whenever `main` or `master` is updated. Push this project to a GitHub repository, then open **Settings → Pages** and set **Build and deployment → Source** to **GitHub Actions**. After the workflow completes, GitHub displays the public evaluator URL in the deployment environment and the Pages settings. For a project repository, the URL is `https://<owner>.github.io/<repository>/`.

The development server and the private `10.x.x.x` address are only for your own computer or local network. Use the GitHub Pages link for evaluators outside that network.

---

## 🛡️ Trust, Fairness & Security Highlights

- **Anti-Monopolization Guard**: Users are restricted to a maximum of 2 active reservations across scarce hardware.
- **Explainable Decisions**: AI never makes independent safety, access, or disciplinary decisions. All approvals and rejections require human custodial sign-off.
- **Immutable Audit Trail**: Historical audit entries cannot be edited or erased by any role.

---
© 2026 RE:SOURCE Platform. Built for Innovation & Campus Shared Economies.

