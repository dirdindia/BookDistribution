# ISKCON Book Distribution Management System
## Software Requirements Specification (SRS), Hierarchy Architecture & Detailed Implementation Plan

---

### Executive Vision & Purpose
The **ISKCON Book Distribution WebApp & Mobile Application** is dedicated to facilitating, tracking, and scaling the distribution of Srila Prabhupada's transcendental literature (Bhagavad Gita As It Is, Srimad Bhagavatam, Caitanya Caritamrita, Krishna Book, and other BBT titles) across India and globally.

The system replaces manual diary logging and scattered WhatsApp reports with a unified, hierarchical, real-time reporting system from the frontline Devotee (Sankirtan warrior) up to the Apex Super Admin (National/Global GBC level).

---

## 1. Hierarchy & 5-Level Architecture Overview

The system strictly follows a 5-tier organizational hierarchy with an Apex Super Admin:

```mermaid
flowchart TD
    SA["Level 0: Super Admin (National / Global HQ)<br/>• Adds Geographical Locations (Delhi, Mumbai, Mayapur, etc.)<br/>• Global Target Allocation & National Leaderboard"]
    
    L1["Level 1: Temple Super Master Admin (Actual Temple)<br/>• E.g., ISKCON Delhi (Glory of India), ISKCON Noida, etc.<br/>• Allocates Temple Target across Categories"]
    
    L2["Level 2: Category Master Admin<br/>• E.g., BACE, Congregation, IYF, Temple Brahmacharis<br/>• Allocates Category Target to Center Incharges"]
    
    L3["Level 3: Center Incharge<br/>• E.g., BACE Center #1, IYF Center East<br/>• Registers Devotees & Sets Individual Targets"]
    
    L4["Level 4: Devotee (Sankirtan Distributor)<br/>• Enters Daily Book Distribution Data<br/>• Real-time Target vs Achievement Tracker"]
    
    SA -->|Creates & Oversees| L1
    L1 -->|Manages & Sets Targets| L2
    L2 -->|Manages & Sets Targets| L3
    L3 -->|Manages & Sets Targets| L4
    L4 -.->|Daily Logs Roll Up (Bottom-Up)| L3
    L3 -.->|Consolidates To| L2
    L2 -.->|Consolidates To| L1
    L1 -.->|Consolidates To| SA
```

---

## 2. Comprehensive Role-by-Role Specification

### 2.0 Level 0: Super Admin (National / Apex Directorate)
- **Role Definition:** The overarching administrator managing national/international operations, zones, and central configurations.
- **Key Responsibilities:**
  1. **Geographical Location Management:**
     - Add/Edit/Deactivate Zones/States/Cities (e.g., Delhi NCR, Mumbai Metro, Mayapur/Bengal, Vrindavan, South India, Gujarat, etc.).
  2. **Temple Onboarding:**
     - Create actual ISKCON Temples under locations (e.g., Delhi NCR -> ISKCON East of Kailash, ISKCON Punjabi Bagh, ISKCON Rohini, ISKCON Noida, etc.).
     - Generate Temple Super Master Admin accounts (Credentials + Auto-onboarding invite link).
  3. **Global Target & Campaign Management:**
     - Setup Annual / Marathon Campaigns (e.g., "Srila Prabhupada Gita Marathon - Dec 2026").
     - Allocate master book distribution targets (Qty & Amount) to each Temple.
  4. **Master Book Catalog Management:**
     - Manage books and price lists:
       * *Bhagavad Gita Hindi* (MRP / Laxmi amount)
       * *Bhagavad Gita English*
       * *Bhagavad Gita Regional (Bengali, Gujarati, Marathi, Tamil, Telugu, etc.)*
       * *Krishna Book*
       * *Small Books / Other BBT Books*
  5. **National Consolidated Analytics:**
     - Real-time heatmaps, national leaderboards (Top Temples, Top Categories, Top Sankirtan devotees).
     - Target vs Achievement aggregated at city/state/national levels.
  6. **Broadcast Remarks & Circulars:**
     - Send high-priority motivational quotes, circulars, or instructions across all temples or to specific temple presidents.

---

### 2.1 Level 1: Temple Super Master Admin (Actual Temple)
- **Role Definition:** Temple President / Sankirtan Department Head of a specific registered temple (e.g., ISKCON Delhi - Glory of India).
- **Key Responsibilities:**
  1. **Category Management:**
     - Create and configure categories of preaching/distribution wings under the temple:
       * **BACE** (Bhaktivedanta Academy for Culture and Education)
       * **IYF** (ISKCON Youth Forum)
       * **Congregation / Bhakti Vriksha**
       * **Temple Resident Brahmacharis / Full-time Sankirtan Party**
       * **Life Patron / Congregation Families**
     - Create Category Master Admin logins for each wing.
  2. **Temple Target Breakdown:**
     - Allocate the total temple target (received from Super Admin or internal target) across categories in terms of:
       * Target Quantity (Book-wise: BG Hindi, BG English, Krishna Book, Others)
       * Target Amount (Laxmi in ₹)
  3. **Temple-Level Real-Time Monitoring:**
     - Live dashboard displaying:
       * `Category Name | Target Qty | Target Amount | Achieved Qty | Achieved Amount | % Achieved | Center Count | Active Devotees`
     - Drill-down ability to view centers under any category.
  4. **Remark & Guidance System:**
     - Send remarks/praise/instructions to specific Category Heads or broadcast to all centers in the temple.

---

### 2.2 Level 2: Category Master Admin (Wing / Forum Coordinator)
- **Role Definition:** The leader/coordinator of a specific wing under a temple (e.g., IYF Coordinator or BACE Overseer).
- **Key Responsibilities:**
  1. **Center Creation & Incharge Assignment:**
     - Add centers under their category (e.g., BACE 1 to BACE 16; IYF North Campus, IYF South Campus, etc.).
     - Assign/Create Center Incharge logins (Name, Phone, Email, Spiritual Mentor).
  2. **Target Distribution to Centers:**
     - Divide the category target among all registered centers.
     - Book-wise targets (BG Hindi, BG English, Krishna Book, Others) + Total Laxmi Amount.
  3. **Category Dashboard:**
     - View:
       * `Center Name | Center Incharge | Target Qty | Target Amount | Achieved Qty | Achieved Amount | % Achieved | Devotee Count`
  4. **Remarks & Target Adjustments:**
     - Send remarks/feedback to Center Incharges.
     - Review requests for target re-allocation or inventory issues.

---

### 2.3 Level 3: Center Incharge (Local Center / BACE / Vriksha Leader)
- **Role Definition:** The leader of a specific center (e.g., BACE Center #4 Incharge).
- **Key Responsibilities:**
  1. **Devotee Management:**
     - Register and manage devotees associated with this center.
     - Store devotee profile:
       * Material Name (Legal name, e.g., Rahul Sharma)
       * Devotee Spiritual Name (Initiated name, e.g., Radhavallabh Das or Aspiring/Uninitiated)
       * Spiritual Guide Name (Diksha/Siksa Guru / Mentor)
       * Phone / WhatsApp Number & Email
       * Center, Temple, and Location auto-bound
  2. **Target Assignment to Devotees:**
     - Allocate individual targets to each devotee (e.g., Devotee ABC: 100 BG, ₹25,000).
  3. **Center Dashboard (As specified in SRS):**
     ```
     Header:
     - Center Name: [BACE Center 1]
     - Center Incharge Name: [Govinda Das]
     - Spiritual Guide Name: [HG Sundar Gopal Das]
     - Temple Name: [ISKCON Delhi]
     - Location Name: [Delhi NCR]

     Table:
     | Devotee Name | Target Qty | Target Amount (₹) | Achieved Qty | Achieved Amount (₹) | Percent Achieved |
     | ABC          | 100        | 25,000            | 50           | 12,500              | 50.0%            |
     | DEF          | 200        | 50,000            | 120          | 30,000              | 60.0%            |
     | GHI          | 150        | 37,500            | 200          | 50,000              | 133.3%           |
     | XYZ          | 500        | 125,000           | 400          | 100,000             | 80.0%            |
     | TOTAL TARGET | 950        | 237,500           | 770          | 192,500             | 81.05%           |
     ```
  4. **Approval & Verification (Optional Guardrail):**
     - Quick verification of devotee logs (to prevent accidental typos, e.g. entering 5000 instead of 50).
  5. **Remarks & Encouragement:**
     - Send daily messages/sutras to inspire devotees.

---

### 2.4 Level 4: Devotee (Sankirtan Distributor)
- **Role Definition:** The frontline devotee distributing books on streets, colleges, offices, stalls, door-to-door, or online.
- **Key Responsibilities & Interface:**
  1. **Devotee Profile Header (SRS Format):**
     * Devotee Material Name: (e.g. Amit Kumar)
     * Devotee Spiritual Name: (e.g. Achyuta Krishna Das)
     * Spiritual Guide Name: (e.g. HH Gopal Krishna Goswami Maharaja)
     * Center Name: (e.g. BACE Center #3)
     * Temple Name: (e.g. ISKCON Delhi - East of Kailash)
     * Location Name: (e.g. Delhi NCR)
  2. **Daily Book Distribution Entry Form:**
     - Date of Distribution
     - Book Category & Language Selector:
       * Bhagavad Gita Hindi
       * Bhagavad Gita English
       * Bhagavad Gita Other Languages
       * Krishna Book
       * Other Books / Small Books
     - Quantity Distributed (e.g. 15)
     - Amount Collected / Laxmi (₹)
     - Distribution Spot / Mode (Street, Table Stall, Corporate, Friends/Family, Online)
     - Devotee Notes / Remark
  3. **Devotee Status Table (SRS Format):**
     ```
     Bhagavad Gita Distribution Status:
     | Type of Book | Target in Qty | Target in Amount (₹) | Achievement in Qty | Achievement in Amount (₹) | Percent Achieved |
     | BG Hindi     | 200           | 50,000               | 120                | 30,000                    | 60%              |
     | BG English   | 100           | 25,000               | 75                 | 18,750                    | 75%              |
     | Krishna Book | 50            | 20,000               | 30                 | 12,000                    | 60%              |
     | Other Books  | 100           | 10,000               | 110                | 11,000                    | 110%             |
     | TOTAL        | 450           | 105,000              | 335                | 71,750                    | 68.3%            |
     ```
  4. **Personal Milestones & Inspiration:**
     - Progress bar towards Marathon target.
     - Badges (e.g., "Maha-Bhagavata", "Centurion 100 BG", "Super Sankirtan Hero").
     - Daily Prabhupada Quote on Book Distribution.
     - View remarks sent by Center Incharge or Temple President.

---

## 3. Public Landing Page Blueprint

The landing page serves as the spiritual and operational gateway for all devotees, temple leaders, and visitors.

### 3.1 Design Aesthetics & Spiritual Branding
- **Color Palette:**
  - Sacred Saffron / Kesariya (`#FF9933` / `#E67E22`)
  - Vedic Deep Gold (`#D4AF37`)
  - Spiritual Royal Navy (`#1A2530` / `#0F172A`)
  - Pure Lotus White / Cream (`#FAFAF9` / `#FFFDF9`)
- **Visual Elements:**
  - Silhouette of Srila Prabhupada presenting Bhagavad Gita.
  - Tilak iconography & Lotus motifs.
  - Sacred typography (clean modern sans-serif paired with elegant headings).

### 3.2 Landing Page Sections
1. **Top Navigation Bar:**
   - ISKCON Book Distribution Logo + Tilak emblem.
   - Quick navigation: *About Mission*, *Live Marathon Tracker*, *Hierarchy*, *Srila Prabhupada Quotes*, *FAQs*.
   - **"Login to Portal" Button** (opens unified role selector or direct login).
2. **Hero Section:**
   - Heading: *"Distribute Books, Distribute Love of Godhead"*
   - Subheading: *The Centralized Sankirtan Platform for Real-Time Book Distribution Tracking across ISKCON Temples & Centers.*
   - **Interactive Live Counters (Real-time):**
     * Total Books Distributed (e.g., `1,428,950+`)
     * Bhagavad Gita Distributed (e.g., `850,210+`)
     * Active Temples (e.g., `108+ Temples`)
     * Active Centers & BACEs (e.g., `640+ Centers`)
     * Sankirtan Warriors (e.g., `12,500+ Devotees`)
   - CTAs:
     - `[ Enter Devotee Portal ]`
     - `[ Center / Temple Incharge Login ]`
     - `[ View National Marathon Leaderboard ]`
3. **Hierarchy Walkthrough (Interactive Graphic):**
   - Visual step-by-step diagram showing how every single book logged by a devotee rolls up to Center -> Category -> Temple -> Global ISKCON record.
4. **Srila Prabhupada's Words on Book Distribution:**
   - Dynamic quote carousel:
     > *"If you sell one book, that will make a permanent impression on the reader... There is no literature throughout the whole world like Srimad Bhagavatam and Bhagavad-gita."*
5. **Live Marathon Leaderboard Preview:**
   - Top 5 Performing Temples.
   - Top 5 Performing Centers.
   - Top 5 Sankirtan Warriors of the week/month (privacy toggle: displays spiritual name).
6. **Unified Login Modal / Portal Access:**
   - One clean, secure login interface where users can log in via Phone / Email + Password / OTP.
   - System automatically detects role (Super Admin / Temple Admin / Category Master / Center Incharge / Devotee) and navigates to the designated dashboard!

---

## 4. Technical Architecture & Database Design

### 4.1 Technology Stack
- **Frontend WebApp:**
  - React 18+ / Vite (SPA with fast client routing)
  - TailwindCSS for responsive styling
  - Lucide React Icons for crisp, clean UI
  - Headless UI / Radix primitives for accessible modals and dropdowns
  - Chart.js / Recharts for Target vs Achievement visual graphs
- **Mobile Readiness (Hybrid/PWA):**
  - Mobile-first responsive UI (fits 360px phones up to 4K monitors)
  - PWA (Progressive Web App) manifest + Service Worker ready for offline/quick home screen install
  - Designed for seamless packaging into **Capacitor / React Native** for Google Play Store and Apple App Store in Phase 2.
- **State Management & Mock Data Engine:**
  - Unified local storage + Mock State service simulating real backend CRUD, role switching, real-time calculations, and persistent multi-role testing.
  - Readily extensible to Node.js/Express + PostgreSQL or Supabase backend.

### 4.2 Relational Data Models (Database Schema)

```
1. LOCATIONS (Zones/Cities)
   - id: UUID / String
   - name: String ("Delhi NCR", "Mumbai", "Mayapur")
   - state: String
   - country: String
   - is_active: Boolean

2. TEMPLES (Actual Temples)
   - id: UUID
   - location_id: FK -> LOCATIONS.id
   - name: String ("ISKCON Delhi - Glory of India")
   - code: String ("DEL-EOK")
   - address: String
   - president_name: String
   - admin_user_id: FK -> USERS.id

3. CATEGORIES (Wings under Temple)
   - id: UUID
   - temple_id: FK -> TEMPLES.id
   - name: String ("BACE", "IYF", "Congregation", "Temple Resident")
   - incharge_user_id: FK -> USERS.id

4. CENTERS (Individual Centers under Category)
   - id: UUID
   - category_id: FK -> CATEGORIES.id
   - temple_id: FK -> TEMPLES.id
   - name: String ("BACE Center 1 - Laxmi Nagar", "IYF South Campus")
   - address: String
   - incharge_user_id: FK -> USERS.id

5. USERS (Unified Authentication & Profiles)
   - id: UUID
   - role: Enum ('SUPER_ADMIN', 'TEMPLE_ADMIN', 'CATEGORY_ADMIN', 'CENTER_INCHARGE', 'DEVOTEE')
   - material_name: String ("Rahul Sharma")
   - spiritual_name: String ("Radhavallabh Das")
   - spiritual_guide: String ("HH Gopal Krishna Goswami")
   - phone: String (Unique)
   - email: String (Unique)
   - password_hash: String
   - location_id: FK -> LOCATIONS.id
   - temple_id: FK -> TEMPLES.id
   - category_id: FK -> CATEGORIES.id (if applicable)
   - center_id: FK -> CENTERS.id (if devotee or center incharge)
   - is_active: Boolean

6. TARGETS (Hierarchical Target Allocations)
   - id: UUID
   - campaign_year: Integer (e.g. 2026)
   - target_level: Enum ('TEMPLE', 'CATEGORY', 'CENTER', 'DEVOTEE')
   - target_entity_id: UUID (Reference to Temple, Category, Center, or Devotee)
   - bg_hindi_qty: Integer
   - bg_english_qty: Integer
   - krishna_book_qty: Integer
   - other_books_qty: Integer
   - target_amount: Decimal (₹)
   - assigned_by_user_id: FK -> USERS.id
   - assigned_at: Timestamp

7. DISTRIBUTION_LOGS (Daily Devotee Distribution Records)
   - id: UUID
   - devotee_id: FK -> USERS.id
   - center_id: FK -> CENTERS.id
   - date: Date
   - book_type: Enum ('BG_HINDI', 'BG_ENGLISH', 'KRISHNA_BOOK', 'OTHER_BOOKS')
   - qty: Integer
   - amount_collected: Decimal (₹)
   - distribution_location: String (e.g. "Connaught Place Metro")
   - remarks: Text
   - created_at: Timestamp

8. REMARKS_MESSAGES (Hierarchical Messaging / Communication)
   - id: UUID
   - sender_user_id: FK -> USERS.id
   - target_level: Enum ('ALL', 'TEMPLE', 'CATEGORY', 'CENTER', 'DEVOTEE')
   - target_entity_id: UUID
   - message_type: Enum ('INSPIRATION', 'TARGET_UPDATE', 'REMARK', 'URGENT')
   - message_text: Text
   - created_at: Timestamp
```

---

## 5. Calculation Engine & Consolidation Formulae

1. **Devotee Level:**
   - $\text{Total Qty Achieved} = \sum (\text{Qty of all logged books})$
   - $\text{Total Amount Achieved} = \sum (\text{Amount collected})$
   - $\text{Percentage Achieved (Qty)} = \frac{\text{Total Qty Achieved}}{\text{Total Qty Target}} \times 100\%$
   - $\text{Percentage Achieved (Amount)} = \frac{\text{Total Amount Achieved}}{\text{Total Amount Target}} \times 100\%$

2. **Center Level (Bottom-Up Rollup):**
   - $\text{Center Achieved Qty} = \sum_{d \in \text{Devotees of Center}} \text{Devotee Achieved Qty}$
   - $\text{Center Achieved Amount} = \sum_{d \in \text{Devotees of Center}} \text{Devotee Achieved Amount}$
   - $\text{Center Target Qty} = \text{Assigned by Category Admin or } \sum \text{Devotee Targets}$

3. **Category Level:**
   - $\text{Category Achieved Qty} = \sum_{c \in \text{Centers of Category}} \text{Center Achieved Qty}$
   - $\text{Category Achieved Amount} = \sum_{c \in \text{Centers of Category}} \text{Center Achieved Amount}$

4. **Temple Level:**
   - $\text{Temple Achieved Qty} = \sum_{k \in \text{Categories of Temple}} \text{Category Achieved Qty}$
   - $\text{Temple Achieved Amount} = \sum_{k \in \text{Categories of Temple}} \text{Category Achieved Amount}$

5. **Super Admin Level:**
   - National sum across all temples, location-wise breakdowns, daily growth velocity.

---

## 6. Implementation Phases Roadmap

### Phase 1: Project Setup, Design System & Public Landing Page
- Modern Vite + React + TailwindCSS workspace initialization.
- Spiritual aesthetic theme, navbar, hero section, live stats counters, Prabhupada quote carousel, interactive hierarchy diagram, and footer.
- Role-based Login Modal with demo credentials for instant testing of all 5 levels.

### Phase 2: Core State Engine, Mock Data & RBAC Auth
- In-memory & LocalStorage state store simulating complete database hierarchy (Locations, Temples, Categories, Centers, Devotees, Targets, Logs, Remarks).
- Role-based route guard and instant "Switch Role" floating toolbar for rapid testing and demonstrations.

### Phase 3: Devotee & Center Incharge Dashboards
- **Devotee Dashboard:**
  * Profile header with material & spiritual names, spiritual guide, center, temple, location.
  * Real-time Target vs Achievement status table (BG Hindi, BG English, Krishna Book, Other Books).
  * Daily Book Distribution entry form with instant recalculation.
  * Recent activity logs.
- **Center Incharge Dashboard:**
  * Exact SRS table format showing all devotees under the center with Target Qty, Target Amount, Achieved Qty, Achieved Amount, % Achieved.
  * "Add Devotee" modal & Target allocation tool.
  * Send remarks/encouragement to devotees.

### Phase 4: Category Master & Temple Super Master Dashboards
- **Category Master Dashboard:**
  * Centers under category overview, target assignment to centers.
  * Aggregated live performance table.
- **Temple Super Master Dashboard:**
  * Category-wise breakdown (BACE, IYF, Congregation, etc.).
  * Temple target assignment across categories.
  * Overall temple metrics and remark broadcasting.

### Phase 5: Super Admin Panel & Real-time Consolidated Analytics
- Location management (Add Delhi, Mumbai, Mayapur, Vrindavan, etc.).
- Temple management (Add Temples under Locations, assign Super Master Logins).
- Global campaign targets, nationwide leaderboard, and exportable reports (Excel/PDF style).

### Phase 6: Mobile PWA Optimization & App Readiness
- PWA manifest, touch-friendly mobile bottom navigation for Devotee mode.
- Verification, documentation, and handover for production deployment and future native app compilation.
