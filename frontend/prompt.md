# Technical Specifications & Prompt: Frontend Web Application - Gym Management System

## 1. Project Overview & Objective
The goal is to develop a clean, fast, and responsive Single Page Application (SPA) for a gym management dashboard.
The application will serve as the primary interface for the gym manager to authenticate, search and manage members, assign subscriptions, perform quick session check-ins, and view session logs.

---

## 2. Tech Stack & Environment
- **Framework:** Vite + React
- **Styling:** Tailwind CSS (Primary Theme Color: Red `#DC2626` / `#EF4444`)
- **Theme Support:** Dark / Light mode toggle (Dark mode enabled by default)
- **Icons:** Lucide React (or equivalent lightweight icon library)
- **State Management & Data Fetching:** React Query (TanStack Query) + Axios or Native Fetch API
- **Assets:** `frontend/public/image.png` (Main logo asset)

---

## 3. Global Layout & Theme Configuration

### Theme & Branding
- **Primary Color:** Red.
- **Theme Switcher:** Toggle control located in the sidebar or header to seamlessly switch between Dark Mode and Light Mode.
- **Main Asset:** `frontend/public/image.png` used across the branding containers.

### Navigation Sidebar (Left Sidebar)
- **Collapsible / Fixed Left Sidebar:**
  - **Top Section:** Displays `frontend/public/image.png` scaled with proportional dimensions when expanded.
  - **Navigation Buttons (Stacked vertically):**
    1. **Members (`/members`):** Main workspace for member management and check-ins.
    2. **Subscriptions (`/subscriptions`):** Overview and listing of subscriptions.
    3. **Sessions (`/sessions`):** Logs and check-in history.
    4. **Contact Us (`/contact`):** Placeholder page (currently empty / inactive).
  - **Bottom Section:** Theme switch toggle (Dark/Light) and Logout button.

---

## 4. Pages & User Interfaces

### A. Authentication Page (`/login`)
- Clean, centered login card displaying the logo `image.png`.
- Single form for Manager authentication (Email + Password).
- **No registration page/link** (signup is disabled).
- Upon successful login, stores the JWT access token and redirects to the **Members** view.

---

### B. Members View (`/members`) - Primary Workspace

#### 1. Header & Search Bar:
- **Search Input:** Real-time filter by member name, surname, or phone number.
- **Add Member Button:** Prominent red `+` button positioned to the right of the search bar.
  - *Action:* Opens a modal or drawer containing an empty Member Creation Form.
  - *Image Field:* Placeholder image area with a pencil edit icon. *(Webcam integration is skipped for now; leave as a visual image placeholder/file picker).*

#### 2. Simplified Member List:
- Single-row/horizontal card list displaying simplified member information (`Full Name`, `Phone`, `Status Badge`).
- Clicking a member row selects and opens their **Detailed Member Card**.

#### 3. Detailed Member Card (Selected Member):
- **Card Content:**
  - Member Avatar / Image placeholder.
  - Personal Information (Full Name, Phone Number, Birth Date, Registration Date).
  - Active Subscription Summary (Plan Type, Remaining Sessions, Status indicator).
- **Action Buttons:**
  - **Check-In Button:** Quick action next to the card to log a workout session for the member. Automatically sends `duration: 60` to the backend.
  - **Add Subscription Button:** Positioned to the right of the card to quickly assign/purchase a new subscription pass for this member.

---

### C. Subscriptions View (`/subscriptions`)
- Structured layout with search capabilities to query and filter all gym subscriptions.
- List/Table displaying subscription details (`Member Name`, `Plan Type`, `Total Sessions`, `Remaining Sessions`, `Purchase Date`, `Active Status`).
- Direct option to view associated member card or add a new subscription.

---

### D. Sessions Log View (`/sessions`)
- Search bar and filtering system matching the design structure of the Members view.
- Historical log of check-ins showing `Member Name`, `Date`, `Time`, and `Duration (mins)`.
- *Note:* New sessions are created exclusively via the **Check-In** button on the Member detail card.

---

### E. Contact Us View (`/contact`)
- Placeholder page with a clean placeholder container (no active logic or form currently required).

---

## 5. API Integration Guidelines

The frontend must inspect and integrate with the REST API endpoints defined in the `backend/` directory.

### API Rules:
1. **Base URL:** Loaded via environment variable (e.g., `NEXT_PUBLIC_API_URL` or `VITE_API_URL`).
2. **Authentication Header:** Attach the JWT token from login to every request: `Authorization: Bearer <token>`.
3. **Check-In Payload:** When invoking `POST /sessions/check-in`, pass `member_id` along with a default hardcoded `duration: 60`.
4. **Error Handling:** Gracefully handle HTTP errors (e.g., `400 Bad Request` when no sessions remain, displaying a clear red alert toast to the manager).

---

## 6. Project Structure Requirements
```text
frontend/
├── public/
│   └── image.png             # Logo asset
├── src/
│   ├── assets/
│   ├── components/
│   │   ├── layout/           # Sidebar, Navigation, Header
│   │   ├── members/          # MemberList, MemberCard, AddMemberModal
│   │   ├── subscriptions/    # SubscriptionList, AddSubscriptionModal
│   │   ├── sessions/         # SessionLogsTable
│   │   └── ui/               # Red buttons, Modals, Badges, Inputs
│   ├── context/              # AuthContext, ThemeContext
│   ├── services/             # API client & fetchers referencing backend/ endpoints
│   ├── pages/                # Login, Members, Subscriptions, Sessions, Contact
│   ├── App.jsx / page.jsx
│   └── main.jsx