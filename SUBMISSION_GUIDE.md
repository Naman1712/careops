# CareOps Hackathon — Deployment, Demo Video & Telegram Submission

Use this guide to complete your submission.

---

## 1. Deployment (Vercel — free)

### Option A: Deploy via Vercel website (easiest)

1. **Push your code to GitHub** (if not already):
   - Create a repo at https://github.com/new
   - Push your `Hackathonproject` (or at least the `careops` folder) to the repo

2. **Sign up / log in to Vercel**
   - Go to https://vercel.com and sign in with GitHub

3. **Import the project**
   - Click **Add New… → Project**
   - Select your GitHub repo
   - **Root Directory:** If your Next.js app is inside `careops`, set it to `careops`. If the repo root is the Next.js app, leave it as `.`
   - **Framework Preset:** Next.js (auto-detected)
   - Click **Deploy**

4. **Wait for build**
   - Build usually takes 1–2 minutes
   - You’ll get a URL like `https://your-project.vercel.app`

5. **Save your deployment link**
   - Copy the live URL — you’ll need it for the demo video and Telegram.

### Option B: Deploy via Vercel CLI

1. **Install Vercel CLI** (one time):
   ```bash
   npm i -g vercel
   ```

2. **From your project folder** (where `package.json` and `next.config` are, e.g. `careops`):
   ```bash
   cd careops
   vercel
   ```

3. **Follow prompts**
   - Log in or link your account
   - Confirm project settings (leave defaults)
   - For production: run `vercel --prod`

4. **Copy the URL** Vercel prints (e.g. `https://careops-xxx.vercel.app`).

### After deployment

- Open your URL and quickly check:
  - **/** → redirects to login
  - **/login** → sign in page
  - **/contact** → public contact form
  - **/book** → public booking page
  - **/dashboard** (after login) → dashboard loads

**Note:** The app uses in-memory data on the server. On Vercel, serverless functions are stateless, so data will reset between requests or after a short time. For the hackathon demo this is acceptable — you’re showing flows and UX. Mention in the video that “data is reset in this demo environment.”

---

## 2. Demo Video (3–5 minutes)

The brief asks for: **Workspace flow, Owner flow, Content creation, Messaging.**

Use this script to stay within 3–5 minutes.

### Before you record

- Deploy first and use the **live URL** in the browser (or run `npm run dev` and use localhost if the video is only for practice).
- Use a clean browser window; zoom 100%; close extra tabs.
- Speak clearly and at a steady pace.

---

### Script (≈4 minutes)

**[0:00–0:20] Intro (20 sec)**  
- “This is CareOps — a unified operations platform for service businesses. One place for leads, bookings, communication, forms, and inventory.”
- Show the login page. Say: “There are two roles: Owner and Staff. Customers never log in; they use public forms and the booking page.”

**[0:20–1:10] Workspace / onboarding flow (50 sec)**  
- Go to **/onboarding** (or open it from the login page if you added a link).
- “Setting up the business is an 8-step flow.”
- Quickly scroll or click through:  
  - Step 1: Workspace (name, address, timezone, email)  
  - Step 2: Email & SMS — “At least one channel is required.”  
  - Step 3: Contact form fields and welcome message  
  - Step 4: Booking types and availability  
  - Step 5: Forms linked to bookings  
  - Step 6: Inventory and thresholds  
  - Step 7: Staff and permissions (Inbox, Bookings, Forms, Inventory)  
  - Step 8: Checklist and Activate  
- Click **Activate** and land on the dashboard. Say: “After activation, the workspace is live — contact form, booking page, and automation all run.”

**[1:10–2:00] Owner flow & dashboard (50 sec)**  
- Sign in as **Owner** (e.g. use “Owner Login” if you have that button, or name + `naman@gmail.com`).
- “As the owner, I get the full dashboard.”
- Point out:  
  - **Alerts** at the top (e.g. low stock, unconfirmed bookings, overdue forms) and click one — “Every alert links to where I need to act.”  
  - **Stats:** today’s bookings, new leads, pending forms, revenue.  
  - **Today’s schedule** and **Recent messages** with a link to Inbox.
- Open **Settings**: “Only the owner can change workspace settings, integrations, and staff.” Show Business info and Integrations (Email, SMS). Optionally show Staff and Activity log.
- Open **Automation**: “All six automation rules are here — new contact welcome, booking confirmation, reminders, form reminders, inventory alerts, and pause when staff reply. Only the owner can turn rules on or off.”

**[2:00–2:50] Content creation & messaging (50 sec)**  
- **Content creation:**  
  - Go to **Bookings** → **New Booking** → create one (client, service, date, time). Save. Say: “Booking created; confirmation and forms are sent automatically.”  
  - Go to **Forms** → show templates and the **Submissions** tab. Say: “Forms are sent after booking; we track pending and completed.”
- **Messaging:**  
  - Go to **Inbox**. “All communication is in one place — email, SMS, and automated messages.”  
  - Open a thread. Point out automated welcome/confirmation messages and a manual reply. Say: “When staff reply, automation pauses for that contact.”  
  - Type a short reply and send (optional).  
  - Optionally: “Staff can share the booking link from here.”

**[2:50–3:30] Customer flows (no login) (40 sec)**  
- Open a **new incognito/private window** (or different browser) to act as the customer.
- **Flow A — Contact first:**  
  - Go to **/contact**. Fill name, email, message. Submit. “Contact is created, conversation started, welcome message sent. Staff see this in Inbox.”
- **Flow B — Book first:**  
  - Go to **/book**. Choose service, date, time. Enter name and email. Confirm. “Booking is created, contact created, confirmation and forms sent, reminders scheduled — no login for the customer.”

**[3:30–4:00] Staff flow & close (30 sec)**  
- Sign in as **Staff** (e.g. “Staff Login” or another email).
- “Staff see the same dashboard and can use Inbox, Bookings, Contacts, Forms, and Inventory.”  
- Open **Settings**: “Staff are blocked from Settings — they can’t change configuration or automation.”
- Closing: “CareOps is one platform for setup, bookings, communication, forms, inventory, and alerts. Deployment link and code are in the submission.”

---

### Tips

- If you’re over 5 minutes, shorten the onboarding (e.g. only show steps 1, 2, 4, 8) and the second customer flow.
- If you have a deployment link, say it at the start or end and put it in the video description or Telegram message.
- Optional: add short text overlays (e.g. “Owner only”, “Automation pauses”) for clarity.

---

## 3. Telegram submission

- **Group link:** https://t.me/+aHXf5zBd1-Y2MWM9  
- **Deadline:** Saturday, end of day, 11:59 pm (confirm timezone with the organisers).

### What to send in Telegram

Send **one or two messages** that include:

1. **Deployment link**  
   - Your live app URL (e.g. `https://your-careops.vercel.app`).

2. **Demo video**  
   - Upload the 3–5 min video file, **or**  
   - Upload to YouTube (unlisted is fine) and send the link.

3. **Short description** (optional but useful)  
   - Example:  
     - “CareOps – unified ops platform: onboarding, dashboard, inbox, bookings, contacts, forms, inventory, automation (6 rules), Email/SMS/Webhooks. Next.js + Node API. [Deployment link] [Video link].”

### Suggested format

**Message 1 (text):**  
```
CareOps Hackathon Submission

🔗 Live app: [your Vercel URL]
🎥 Demo video (3–5 min): [YouTube link or attach file]

Features: 8-step onboarding, owner/staff roles, dashboard with alerts, unified inbox, booking + contact flows (no customer login), forms auto-sent & tracked, inventory alerts, 6 event-based automation rules, Email + SMS + Webhooks.
```

**Message 2 (optional):**  
- Attach the video file if you’re not using YouTube.

### Before you send

- Test the deployment link once more.
- Ensure the video plays and audio is clear.
- If the group has a specific format (e.g. form link, hashtag), follow that.

---

## Checklist

- [ ] Code pushed to GitHub (if using Vercel “Import”)
- [ ] Project deployed on Vercel; URL works
- [ ] Demo video recorded (3–5 min) covering workspace, owner, content/messaging, and optionally staff + customer flows
- [ ] Video uploaded (YouTube or file) and link ready
- [ ] Joined Telegram: https://t.me/+aHXf5zBd1-Y2MWM9
- [ ] Sent submission message with: deployment link + video link (or file)
- [ ] Deadline: Saturday 11:59 pm

Good luck with your submission.
