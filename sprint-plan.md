# StartupOS — Sprint Plan

> Derived from PRD v1.0. Each sprint = 2 weeks. Assumes 2-3 full-stack engineers.

---

## Dependency Graph (Simplified)

```
Sprint 0: Infrastructure ──► Sprint 1: Auth & RBAC
                                    │
                                    ▼
                         Sprint 2: HR Core (Employees, Depts, Hierarchy)
                                    │
              ┌─────────────────────┼─────────────────────┐
              ▼                     ▼                     ▼
    Sprint 3: Attendance   Sprint 4: Leave Mgmt    Sprint 5: Asset Mgmt
              │                     │                     │
              └─────────────────────┼─────────────────────┘
                                    ▼
                         Sprint 6: Document Studio
                                    │
                         Sprint 7: Recruitment (ATS)
                                    │
              ┌─────────────────────┴─────────────────────┐
              ▼                     ▼                     ▼
    Sprint 8: Project Mgmt   Sprint 9: CRM         Sprint 10: Investor CRM
              │                     │                     │
              └─────────────────────┼─────────────────────┘
                                    ▼
                         Sprint 11: Compliance Hub
                                    │
                                    ▼
                         Sprint 12: Founder Dashboard
                                    │
                                    ▼
                         Sprint 13: AI Copilot
                                    │
                                    ▼
                         Sprint 14: Polish & Performance
```

---

## Sprint 0: Infrastructure & Tooling
**Goal:** Production-ready scaffold.

| Task | Notes |
|------|-------|
| Monorepo setup (Next.js + NestJS) | Shared types package |
| PostgreSQL schema migration system | TypeORM or Prisma |
| MinIO object storage connection | For files/images |
| Docker Compose (local dev) | App, DB, MinIO, Redis |
| CI/CD pipeline (GitHub Actions) | Lint, test, build |
| Tailwind + ShadCN UI base theme | Colors, typography, layout shell |
| Deployment target configured | Vercel (frontend) + VPS/Railway (backend) |

**Deliverable:** `localhost:3000` shows a blank dashboard shell; `docker compose up` works.

---

## Sprint 1: Authentication & Access Control
**Goal:** Any user can sign up, log in, invite team members, and be assigned a role.

| Task | Notes |
|------|-------|
| Email + password auth (Auth.js) | Credentials provider |
| Password reset flow | Email via Resend/SES |
| Role-based access control (RBAC) | 7 roles: Super Admin, Founder, HR, Recruiter, Manager, Employee, Finance |
| Middleware/guards (Frontend + API) | Route protection based on role |
| User invitations | Invite by email, accept link |
| Team/Company entity | Multi-tenant foundation |
| Audit log table + middleware | Who did what, when |

**Deliverable:** Login works. Invited users can join. Roles restrict navigation.

---

## Sprint 2: HR Core — Employee Directory & Organization
**Goal:** Company structure is in the system.

| Task | Notes |
|------|-------|
| Employee CRUD | Profile fields: name, email, phone, DOB, joining date, etc. |
| Department CRUD | Engineering, Sales, etc. |
| Designation CRUD | Junior, Senior, Lead, etc. |
| Reporting hierarchy | Self-referential employee manager_id |
| Employee Directory (UI) | Searchable, filterable list |
| Employee profile page | Read-only for peers, editable for HR/self |

**Deliverable:** Complete employee directory with org chart/hierarchy view.

---

## Sprint 3: Attendance
**Goal:** Track daily attendance.

| Task | Notes |
|------|-------|
| Clock in/out API + UI | Button + timestamp |
| Attendance records table | Per employee, per day |
| Monthly attendance report | HR view, filter by month/employee |
| Admin correction ability | HR can fix missed entries |

**Deliverable:** Employees can clock in/out; HR sees monthly reports.

---

## Sprint 4: Leave Management
**Goal:** Request, approve, and track leave balances.

| Task | Notes |
|------|-------|
| Leave types (Sick, Casual, Paid, Unpaid) | Configurable |
| Leave request workflow | Employee requests → Manager/HR approves/rejects |
| Leave balance tracking | Accrual per year, per type |
| Leave calendar view | Team availability |
| Email/in-app notifications | Request submitted, approved, rejected |

**Deliverable:** Full leave workflow operational.

---

## Sprint 5: Asset Management
**Goal:** Track company assets assigned to employees.

| Task | Notes |
|------|-------|
| Asset master list | Laptops, monitors, etc. |
| Asset assignment workflow | Assign to employee with date |
| Asset return workflow | Mark returned, condition notes |
| Asset history per employee | What they have/had |

**Deliverable:** HR can assign/return assets; employees see their assigned items.

---

## Sprint 6: Document Studio
**Goal:** Generate standard documents dynamically.

| Task | Notes |
|------|-------|
| Template CRUD | Offer Letter, NDA, Employment Contract, Experience Letter, Relieving Letter, Invoice, Quotation |
| Dynamic variable system | `{{employee_name}}`, `{{designation}}`, `{{salary}}`, `{{joining_date}}`, etc. |
| Template editor | Simple rich text / HTML editor |
| PDF generation (Puppeteer/PDFKit) | Render template → PDF |
| DOCX export | Optional; can be v1.1 |
| Document history / version control | Who generated what, when |
| MinIO storage for outputs | Persist generated files |

**Deliverable:** HR can fill a form, pick a template, and download a PDF.

---

## Sprint 7: Recruitment (ATS)
**Goal:** Manage candidates through the hiring pipeline.

| Task | Notes |
|------|-------|
| Candidate CRUD | Name, email, phone, resume upload |
| Resume parser (basic) | Extract text for search |
| Pipeline stages | Applied → Screening → Interview → Assessment → Offer → Hired / Rejected |
| Stage transitions with notes | Why moved, who moved |
| Interview scheduling | Date, time, interviewer assignment |
| Interview notes & evaluations | Scorecards, comments |
| Offer letter generation | Integrates with Document Studio |
| Rejection email templates | Send from system |

**Deliverable:** Recruiters can manage full candidate lifecycle.

---

## Sprint 8: Project Management
**Goal:** Track projects and tasks.

| Task | Notes |
|------|-------|
| Project CRUD | Name, description, team members, start/end dates |
| Milestones | Within projects |
| Task CRUD | Title, description, assignee, due date, priority, status |
| Kanban board | Drag-and-drop columns: Todo, In Progress, Review, Done |
| List view | Sortable, filterable table |
| My Tasks view | For individual contributors |

**Deliverable:** Teams can create projects and manage tasks via Kanban.

---

## Sprint 9: CRM
**Goal:** Track leads and sales pipeline.

| Task | Notes |
|------|-------|
| Lead CRUD | Name, email, phone, source, assigned to |
| Sales pipeline | Lead → Qualified → Proposal → Negotiation → Won / Lost |
| Contact & Company records | Linked to leads/opportunities |
| Notes & activities log | Calls, emails, meetings per lead |
| Lead assignment | To sales team members |

**Deliverable:** Sales team can manage leads and opportunities.

---

## Sprint 10: Investor CRM
**Goal:** Track fundraising efforts.

| Task | Notes |
|------|-------|
| Investor database | Name, fund, stage focus, geography, check size, notes |
| Fundraising pipeline | Research → Outreach → Meeting Scheduled → Due Diligence → Negotiation → Closed |
| Meeting notes | Linked to investor records |
| Follow-up reminders | Date-based tasks |
| Document sharing | Pitch deck, financials via MinIO |

**Deliverable:** Founder can track investor conversations and pipeline.

---

## Sprint 11: Compliance Hub
**Goal:** Store and monitor compliance documents.

| Task | Notes |
|------|-------|
| Compliance document upload | GST, ROC, licenses, registrations, contracts |
| Document categorization | Type, issuing authority, validity period |
| Expiry & renewal alerts | Email + dashboard notification |
| Filing deadline tracker | Manual entry with reminders |
| Compliance calendar | Upcoming deadlines |

**Deliverable:** No compliance document expiry goes unnoticed.

---

## Sprint 12: Founder Dashboard
**Goal:** One-screen visibility into the entire company.

| Task | Notes |
|------|-------|
| Team metrics widget | Total employees, open positions, attendance summary |
| Recruitment metrics widget | Active candidates, time-to-hire |
| CRM metrics widget | Leads, opportunities, revenue pipeline value |
| Operations metrics widget | Active projects, delayed tasks count |
| Real-time data aggregation | Backend summary endpoints |
| Responsive dashboard layout | Grid of cards + sparklines |

**Deliverable:** Founder opens the app and sees the company pulse.

---

## Sprint 13: AI Copilot
**Goal:** Natural language interface for common actions.

| Task | Notes |
|------|-------|
| AI chat interface | Floating chat or sidebar |
| Intent recognition layer | Map prompts to actions |
| Generate offer letter / NDA / invoice | Calls Document Studio APIs |
| Query HR data | "Show pending leaves" → fetches leave data |
| Query recruitment data | "Show hiring status" → ATS summary |
| Summarize investor meetings | Takes notes input, returns summary |
| Generate founder update | Weekly summary across all modules |
| Ollama integration | Local LLM for MVP (privacy + cost) |

**Deliverable:** Users can type requests and get documents/answers.

---

## Sprint 14: Polish, Performance & Security Hardening
**Goal:** Production readiness.

| Task | Notes |
|------|-------|
| Performance audit | Page load < 2s, dashboard < 3s |
| API response optimization | Indexes, N+1 fixes |
| Security audit | JWT hardening, input validation, XSS/CSRF checks |
| Mobile responsiveness pass | All modules usable on mobile |
| Error boundaries & logging | Sentry integration |
| Onboarding flow | First-time company setup wizard |
| Seed data & demo mode | Pre-loaded data for sales demos |

**Deliverable:** Platform is production-ready.

---

## Timeline Summary

| Sprint | Duration | Module |
|--------|----------|--------|
| 0 | Week 1-2 | Infrastructure |
| 1 | Week 3-4 | Auth & RBAC |
| 2 | Week 5-6 | HR Core |
| 3 | Week 7-8 | Attendance |
| 4 | Week 9-10 | Leave Management |
| 5 | Week 11-12 | Asset Management |
| 6 | Week 13-14 | Document Studio |
| 7 | Week 15-16 | Recruitment (ATS) |
| 8 | Week 17-18 | Project Management |
| 9 | Week 19-20 | CRM |
| 10 | Week 21-22 | Investor CRM |
| 11 | Week 23-24 | Compliance Hub |
| 12 | Week 25-26 | Founder Dashboard |
| 13 | Week 27-28 | AI Copilot |
| 14 | Week 29-30 | Polish & Launch |

**Total MVP timeline: ~7-8 months** (2-week sprints, 14 sprints).

---

## Risk Flags & Mitigation

| Risk | Impact | Mitigation |
|------|--------|------------|
| Document Studio complexity (PDF/DOCX) | High | Start with PDF only; use Puppeteer for v1 |
| AI Copilot depends on all modules | High | Build it last; define clear API contracts early |
| 14 sprints is too long for MVP | High | See **Trimmed MVP** below |
| Multi-tenant data isolation | Medium | Add `company_id` to every table from Sprint 1 |
| Real-time dashboard aggregation | Medium | Use materialized views or scheduled jobs |

---

## Trimmed MVP (Launch in 10 Sprints / ~5 Months)

If you need to ship faster, cut these for v1.1:

| Cut | Rationale |
|-----|-----------|
| Asset Management (Sprint 5) | Nice-to-have; can be tracked manually early on |
| Document Studio DOCX export | PDF-only is sufficient for MVP |
| Investor CRM (Sprint 10) | Startups can track investors in a spreadsheet until Series A |
| AI Copilot (Sprint 13) | Requires all modules stable; add as "v1.1 wow feature" |
| Compliance Hub (Sprint 11) | Can be a simple document storage without reminders initially |

**Trimmed sequence:**
Sprints 0-2 → 3-4 → 6 → 7 → 8 → 9 → 12 (stripped-down) → 14

This gives you: **Auth + HR + Leave + Documents + ATS + Projects + CRM + Basic Dashboard** in ~5 months.

---

## Recommended Next Step

1. **Validate the sprint scope** — agree on trimmed vs. full MVP.
2. **Approve the technical stack** — any changes to Next.js/NestJS/PostgreSQL?
3. **Start Sprint 0** — I can scaffold the monorepo, Docker setup, and database schema now.

Want me to begin scaffolding Sprint 0?
