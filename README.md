# తేజోమహిమ ప్రత్యక్షత — Tejomahima Prathyakshatha

Tejomahima Prathyakshatha (TMP Church) is a full-stack web, PWA, and Android mobile application built for a worship community to stay connected through live services, sermon archives, prayer requests, pastoral appointments, video fellowship meetings, and ministry announcements. It combines real-time Firebase cloud sync with AI-powered Telugu daily devotionals and native Capacitor Android integration.

**Live Demo:** [https://tejomahima-prathyakshatha.ai.studio](https://tejomahima-prathyakshatha.ai.studio)

---

## Features

- **Ministry Dashboard & AI Devotionals:** Displays daily Bible promises, church updates, and Gemini-generated Telugu devotional reflections.
- **Live Worship & Sermon Archive:** Streams live YouTube services and past sermons with category filtering, search, sermon notes, and real-time Firestore live chat.
- **PIN-Protected Video Fellowship:** Hosts online church meetings via Jitsi Meet on web and the native Jitsi Android SDK through a custom Capacitor plugin.
- **Text & Voice Prayer Requests:** Lets members submit text or voice-recorded prayer requests, pray for others, and receive pastor text or audio replies.
- **Pastoral Appointments:** Enables members to book counseling or blessing slots and pastors/admins to manage and approve requests.
- **Church Events & RSVPs:** Lists categorized church events with capacity tracking and one-tap member RSVP support.
- **Member Directory:** Provides a searchable congregation directory filterable by ministry department with role and department management.
- **Pastor Hub & Admin Panel:** Gives pastors and admins role-gated controls to manage meeting PINs, publish sermons, post announcements, and moderate prayers.
- **Authentication & Notifications:** Supports Google Sign-In and email/password login via Firebase Auth alongside real-time in-app and browser push notifications.

---

## Tech Stack

- **Frontend:** React 19, TypeScript, Vite 6, Tailwind CSS v4, Lucide React, Motion
- **Mobile / Native:** Capacitor 8, Java (custom Capacitor `JitsiMeetPlugin`), Jitsi Meet Android SDK (13.1.1)
- **Backend & APIs:** Node.js, Express, Google Gemini API (`@google/genai`), Firebase Cloud Functions v2, `jsonwebtoken`, YouTube Embed & RSS feed
- **Database & Auth:** Firebase Firestore, Firebase Authentication, Firebase Storage, Firebase Admin SDK

---

## Local Setup

1. **Clone the repository and install dependencies:**
   ```bash
   git clone <your-repo-url>
   cd <repo-folder>
   npm install
   ```

2. **Configure environment variables:**
   Copy `.env.example` to `.env` and fill in your credentials:
   ```bash
   cp .env.example .env
   ```
   - `VITE_FIREBASE_*` — Your Firebase Web App configuration values.
   - `GEMINI_API_KEY` — Your Google Gemini API key for server-side Telugu devotional generation.
   - `JAAS_APP_ID`, `JAAS_KEY_ID`, `JAAS_PRIVATE_KEY` *(optional)* — Only required if using 8x8 JaaS; if left empty, the app gracefully falls back to the free public Jitsi (`meet.jit.si`) mode.

3. **Run the development server:**
   ```bash
   npm run dev
   ```
   The app will be available at `http://localhost:3000`.

4. **Build for production:**
   ```bash
   npm run build
   npm start
   ```

---

*Built with [Google AI Studio](https://aistudio.google.com/).*
