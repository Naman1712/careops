# CareOps Demo Video — Step-by-Step Script (3–5 min)

Use this like a teleprompter. Do the **ACTION** then say the **SAY** line. Total ~4 minutes.

**Before recording:** Open your deployment URL (or localhost) in a clean browser. Zoom 100%. Close other tabs. Start screen recording + mic.

---

## PART 1 — INTRO (0:00–0:20) ~20 sec

| Step | ACTION | SAY |
|------|--------|-----|
| 1 | Open your app URL. Show the **login page**. | *"This is CareOps — a unified operations platform for service businesses."* |
| 2 | Keep the login page visible. | *"Everything runs in one place: leads, bookings, email and SMS, forms, and inventory."* |
| 3 | (Optional) Point to Sign In / Quick demo buttons. | *"There are two internal roles: Owner and Staff. Customers never log in — they use our public contact form and booking page."* |

---

## PART 2 — WORKSPACE / ONBOARDING (0:20–1:10) ~50 sec

| Step | ACTION | SAY |
|------|--------|-----|
| 4 | In the address bar, go to **`/onboarding`** (e.g. `https://your-app.vercel.app/onboarding`). | *"Setting up the business is an 8-step onboarding flow."* |
| 5 | Show **Step 1**. Point to fields. | *"Step 1: Create workspace — business name, address, time zone, and contact email."* |
| 6 | Click **Next**. Show **Step 2**. | *"Step 2: Connect at least one channel — Email or SMS. Both are abstracted and failures are logged."* |
| 7 | Click **Next**. Show **Step 3**. | *"Step 3: Configure the public contact form — name, email or phone, optional message. When someone submits, a contact is created and a welcome message is sent automatically."* |
| 8 | Click **Next**. Show **Step 4**. | *"Step 4: Set up bookings — service types, duration, price. This generates the public booking page."* |
| 9 | Click **Next**. Show **Step 5**. | *"Step 5: Forms linked to bookings — intake, agreement. After a booking, these are sent automatically and completion is tracked."* |
| 10 | Click **Next**. Show **Step 6**. | *"Step 6: Inventory — items, quantity, low-stock threshold. Alerts when stock is low."* |
| 11 | Click **Next**. Show **Step 7**. | *"Step 7: Add staff and permissions — Inbox, Bookings, Forms, Inventory. Only the owner can change this later."* |
| 12 | Click **Next**. Show **Step 8**. | *"Step 8: Pre-activation checklist. We verify a channel is connected and at least one booking type exists."* |
| 13 | Click **Activate Workspace**. Wait for redirect to dashboard. | *"Once I activate, the workspace is live — contact form, booking page, and automation all start running."* |

---

## PART 3 — OWNER FLOW & DASHBOARD (1:10–2:00) ~50 sec

| Step | ACTION | SAY |
|------|--------|-----|
| 14 | Go to **/login** if needed. Click **Owner Login** (or enter name + `naman@gmail.com`). Land on dashboard. | *"I’m signing in as the owner."* |
| 15 | Point to the **alerts** at the top (e.g. Low Inventory, Unconfirmed Bookings, Overdue Forms). | *"As the owner, I see the full dashboard. These are key alerts — missed messages, unconfirmed bookings, overdue forms, inventory risks."* |
| 16 | Click **one alert link** (e.g. Restock → goes to Inventory). | *"Every alert links to the exact place where I need to act."* |
| 17 | Point to the **four stat cards**. | *"Here: today’s bookings, new leads, pending forms, and revenue. Plus today’s schedule and recent messages."* |
| 18 | In the sidebar, click **Settings**. | *"Only the owner can open Settings."* |
| 19 | Show **Business** tab (name, email, address, timezone). Then **Integrations** (Email, SMS). | *"I manage business info and integrations — Email and SMS. Staff cannot access this."* |
| 20 | In the sidebar, click **Automation**. | *"Automation is event-based only — no hidden logic."* |
| 21 | Scroll through the **six rules** (New contact → welcome, Booking created → confirmation, Before booking → reminder, Pending form → reminder, Inventory low → alert, Staff reply → pause). | *"All six required rules are here. Only the owner can enable or disable them."* |

---

## PART 4 — CONTENT CREATION & MESSAGING (2:00–2:50) ~50 sec

| Step | ACTION | SAY |
|------|--------|-----|
| 22 | Click **Bookings** in the sidebar. | *"Content creation: I’ll create a booking."* |
| 23 | Click **New Booking**. Fill: Client name, Service, Date, Time. Click **Create Booking**. | *"Once I save, the system sends confirmation and linked forms automatically."* |
| 24 | Click **Forms** in the sidebar. | *"Forms are linked to bookings. Here are the templates."* |
| 25 | Click the **Submissions** tab. Point to pending/overdue/completed. | *"We track every submission — pending, overdue, and completed. Staff can send reminders from here."* |
| 26 | Click **Inbox** in the sidebar. | *"All communication lives in one inbox — email, SMS, and automated messages."* |
| 27 | Click **one thread**. Scroll through messages. | *"One contact, one conversation. Full history is preserved. You’ll see automated messages — like welcome and confirmation — and manual replies."* |
| 28 | Point to the **Automation Paused** badge if the thread has a staff reply. | *"When staff reply, automation pauses for that contact, as per the rules."* |
| 29 | (Optional) Type a short reply and send. | *"Staff can reply here or share the booking link."* |

---

## PART 5 — CUSTOMER FLOWS, NO LOGIN (2:50–3:30) ~40 sec

| Step | ACTION | SAY |
|------|--------|-----|
| 30 | Open a **new incognito or private window**. Go to **`/contact`** (same app URL + /contact). | *"Customers never log in. Flow A: Contact first."* |
| 31 | Fill: Name, Email, Message. Click **Send Message**. | *"They submit the form. The system creates the contact, starts the conversation, and sends a welcome message. Staff see this in the Inbox."* |
| 32 | Show the success screen. Then in the address bar go to **`/book`**. | *"Flow B: Book first."* |
| 33 | Select a **service** → **Continue**. Select **date and time** → **Continue**. Enter **name and email** → **Confirm Booking**. | *"Customer picks service, date, and time, and enters their details. No account needed."* |
| 34 | Show the **Booking Confirmed** screen. | *"The system creates the contact and the booking, sends confirmation, sends forms, and schedules reminders — all without the customer logging in."* |

---

## PART 6 — STAFF FLOW & CLOSE (3:30–4:00) ~30 sec

| Step | ACTION | SAY |
|------|--------|-----|
| 35 | Go back to the **normal window** (logged in). Sign out if needed, then click **Staff Login** (or sign in with a staff email like `jane@luxesalon.com`). | *"Now as staff."* |
| 36 | Show the dashboard. Point to sidebar: Inbox, Bookings, Contacts, Forms, Inventory. | *"Staff see the same dashboard and can use Inbox, Bookings, Contacts, Forms, and Inventory."* |
| 37 | Click **Settings**. | *"But staff cannot open Settings — they’re blocked from changing configuration or automation."* |
| 38 | Return to **Dashboard** or **Inbox**. | *"So: CareOps is one platform — setup, bookings, communication, forms, inventory, and alerts. The deployment link and submission details are in the Telegram submission. Thanks for watching."* |

---

## QUICK REFERENCE — URLS TO OPEN

- Login: `https://YOUR-APP.vercel.app/login`
- Onboarding: `https://YOUR-APP.vercel.app/onboarding`
- Contact form (customer): `https://YOUR-APP.vercel.app/contact`
- Booking page (customer): `https://YOUR-APP.vercel.app/book`

Replace `YOUR-APP.vercel.app` with your real deployment URL.

---

## IF YOU’RE RUNNING OVER 5 MINUTES

- **Shorten onboarding:** Do only Steps 1, 2, 4, and 8 (about 25 sec).
- **Shorten owner:** Skip the Automation rules list; just say “Six event-based rules, owner can toggle.”
- **Shorten customer:** Do only Flow B (Book first), skip Flow A.

---

## AFTER RECORDING

1. Check length (3–5 min).
2. Upload to **YouTube** (Unlisted) or keep the file for Telegram.
3. Use the video link (or file) in your Telegram submission with your deployment link.
