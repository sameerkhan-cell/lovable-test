# B1 Acceptance Test Checklist

Use this checklist before marking **B1 = DONE** and starting B2.

## Prerequisites

- [ ] Backend running (`npm run dev`) on port 3000
- [ ] Redis enabled (`REDIS_ENABLED=true`) if testing SLA/workers
- [ ] Frontend running (`npm run dev`) on port 5173
- [ ] Evolution API connected (for WhatsApp E2E)
- [ ] Two agent accounts (Org A) + optional Org B account for isolation
- [ ] Two browser sessions (Chrome normal + Chrome incognito, or two browsers)

---

## 1. Authentication

| # | Test | Pass |
|---|------|------|
| 1.1 | Login with valid credentials → redirects to `/inbox` | [ ] |
| 1.2 | Wrong password → friendly error, no crash | [ ] |
| 1.3 | Visit `/inbox` without auth → redirect to `/login` | [ ] |
| 1.4 | Refresh page while logged in → session persists | [ ] |
| 1.5 | Wait for access token expiry → refresh works silently | [ ] |
| 1.6 | Logout → tokens cleared, redirect to login | [ ] |

---

## 2. Tenant isolation

| # | Test | Pass |
|---|------|------|
| 2.1 | Org A agent cannot open Org B ticket by ID (403/404) | [ ] |
| 2.2 | Org A socket cannot join Org B organization room | [ ] |

---

## 3. Inbox

| # | Test | Pass |
|---|------|------|
| 3.1 | My tickets filter shows only assigned tickets | [ ] |
| 3.2 | Unassigned filter works | [ ] |
| 3.3 | Open / Pending / Resolved filters work | [ ] |
| 3.4 | Search by ticket number / title works | [ ] |
| 3.5 | Ticket selection updates URL and center/right panels | [ ] |
| 3.6 | Empty state when no tickets | [ ] |
| 3.7 | Loading skeleton while fetching | [ ] |
| 3.8 | Error state + Retry when backend down | [ ] |

---

## 4. Ticket

| # | Test | Pass |
|---|------|------|
| 4.1 | Ticket header shows number, status, priority, customer, channel, team, assignee, SLA | [ ] |
| 4.2 | Assign to me works | [ ] |
| 4.3 | Status change works + toast | [ ] |
| 4.4 | Priority change works + toast | [ ] |
| 4.5 | Resolve works + toast | [ ] |
| 4.6 | Reopen works (after resolve) | [ ] |
| 4.7 | Timeline shows events | [ ] |
| 4.8 | Internal note saved (not sent to customer) | [ ] |

---

## 5. Customer 360

| # | Test | Pass |
|---|------|------|
| 5.1 | Profile (name, phone, email) loads | [ ] |
| 5.2 | Open vs previous tickets separated | [ ] |
| 5.3 | Conversations list with last message | [ ] |
| 5.4 | Activity timeline (real data, not stubs) | [ ] |
| 5.5 | Attachments listed | [ ] |
| 5.6 | Notes section | [ ] |
| 5.7 | Empty states when no data | [ ] |

---

## 6. WhatsApp E2E (critical path)

```text
Customer WhatsApp → Evolution → Backend webhook → Ticket → Socket → Agent Inbox
```

| # | Test | Pass |
|---|------|------|
| 6.1 | Customer sends WhatsApp text → ticket appears in inbox | [ ] |
| 6.2 | Message appears in conversation panel **without page refresh** | [ ] |
| 6.3 | Duplicate webhook → no duplicate message in UI/DB | [ ] |
| 6.4 | Agent sends reply → customer receives on WhatsApp | [ ] |
| 6.5 | Outbound message shows in UI with ✓ sent | [ ] |
| 6.6 | Same conversation reused (no new ticket per message) | [ ] |

---

## 7. Realtime (2 agents)

Setup: Browser A + Browser B (both logged in as agents, same org)

| # | Test | Pass |
|---|------|------|
| 7.1 | WhatsApp message → appears instantly in Browser A | [ ] |
| 7.2 | Same message → appears instantly in Browser B | [ ] |
| 7.3 | Agent reply in A → appears in B without refresh | [ ] |
| 7.4 | Topbar shows **Live** when connected | [ ] |
| 7.5 | Stop backend briefly → shows **Reconnecting...** / **Offline** | [ ] |
| 7.6 | Restart backend → socket reconnects automatically | [ ] |

---

## 8. UX polish

| # | Test | Pass |
|---|------|------|
| 8.1 | Toast on successful send / resolve / assign | [ ] |
| 8.2 | Toast on failed send with friendly message | [ ] |
| 8.3 | Loading states (ticket, conversation, customer) | [ ] |
| 8.4 | Empty states (no tickets, no messages, no activity) | [ ] |
| 8.5 | Server down → "Unable to connect to support server" + Retry | [ ] |
| 8.6 | Message bubbles: Customer vs Agent styling | [ ] |
| 8.7 | Internal note banner visible in composer | [ ] |

---

## Definition of Done

**B1 = DONE** when ALL sections above pass.

Then proceed to **B2 — Agent Operations**.

---

## Notes from test session

_Date: ___________  
Tester: ___________

Issues found:

1.
2.
3.
