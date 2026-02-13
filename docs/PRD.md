# Product Requirements Document (PRD)
## Profit Pilot Lab v1.0.0

---

## 1. Overview

### 1.1 Product Vision
Profit Pilot Lab is a mobile-first Progressive Web Application designed to help solopreneurs and indie hackers transform micro-SaaS ideas into profitable businesses within 90 days. The app combines idea scoring, launch planning, and revenue tracking in an addictive, gamified interface.

### 1.2 Target Audience
- Indie hackers
- Solopreneurs
- Aspiring SaaS founders
- Side-project enthusiasts
- Digital nomads

### 1.3 Success Metrics
- User engagement (daily active users)
- Ideas captured per user
- Revenue goals achieved
- App installs (PWA)

---

## 2. Features & Requirements

### 2.1 Core Features

#### 2.1.1 Idea Inbox
| Field | Description | Priority |
|-------|-------------|----------|
| Title | Short, catchy name for the idea | Required |
| Description | Problem being solved | Optional |
| Category | Productivity, Marketing, Finance, Health, Other | Optional |
| Timestamp | Auto-generated | Auto |

**Acceptance Criteria:**
- Ideas persist across sessions (localStorage)
- Ideas can be deleted
- Ideas display creation date
- Empty state when no ideas exist

#### 2.1.2 Idea Scoreboard
**Scoring Criteria (1-10 scale):**

| Factor | Weight | Description |
|--------|--------|-------------|
| Pain Level | 1x | How painful is the problem for users? |
| Market Size | 1x | How large is the addressable market? |
| Build Speed | 1x | How quickly can MVP be built? |
| Competition | 1x | Inverse - lower competition = higher score |
| Monetization | 1x | How easy to generate revenue? |

**Total Score:** 5-50 points

**Acceptance Criteria:**
- Sliders update total in real-time
- Scores save per idea
- Leaderboard displays top 5 ideas
- Visual ranking (gold/silver/bronze)

#### 2.1.3 90-Day Launch Plan
**Phase 1: Days 1-30 (Validate & Build MVP)**
- Define target customer persona
- Create landing page
- Build core feature
- Set up payment processing
- Launch beta to 10 users

**Phase 2: Days 31-60 (Grow & Iterate)**
- Get first 100 signups
- Collect user feedback
- Ship 3 feature updates
- Create onboarding flow
- Reach $100 MRR

**Phase 3: Days 61-90 (Scale & Optimize)**
- Launch on Product Hunt
- Reach $500 MRR
- Build referral system
- Create content marketing plan
- Hire first contractor

**Acceptance Criteria:**
- Tasks can be checked/unchecked
- Progress saved per idea
- Visual progress bars per phase
- Overall progress ring display
- Phase badges (Days 1-30, etc.)

#### 2.1.4 Launch Checklist
**Categories:**
1. Technical (5 items)
2. Business (5 items)
3. Marketing (5 items)
4. Support (4 items)

**Acceptance Criteria:**
- Checkboxes persist state
- Progress counter displays "X/19 completed"
- "Ready to Launch" badge appears at 100%
- Smooth animations on completion

#### 2.1.5 Revenue Tracker
**Metrics:**
- Current MRR (Monthly Recurring Revenue)
- Customer count
- ARPU (Average Revenue Per User)
- Goal: $10,000 MRR
- Milestones: $100, $500, $1K, $5K, $10K

**Acceptance Criteria:**
- MRR can be updated via input
- Customer count editable
- Milestones unlock visually
- History shows last 10 updates
- Progress bar toward $10K goal

### 2.2 Technical Requirements

#### 2.2.1 PWA Requirements
- [x] Web App Manifest
- [x] Service Worker with caching strategy
- [x] Icons (72x72 through 512x512)
- [x] Works offline
- [x] Installable on iOS/Android

#### 2.2.2 Performance Requirements
- First Contentful Paint: < 1.5s
- Time to Interactive: < 3s
- Works on 3G connections
- Smooth 60fps animations

#### 2.2.3 Browser Support
- Chrome/Edge (last 2 versions)
- Safari (last 2 versions)
- Firefox (last 2 versions)
- iOS Safari 13+
- Chrome Android

### 2.3 Design Requirements

#### 2.3.1 Theme System
**Light Theme:**
- Primary: #6366f1 (Indigo)
- Background: #ffffff
- Card: #ffffff
- Text: #0f172a

**Dark Theme:**
- Primary: #6366f1 (Indigo)
- Background: #0f172a
- Card: #1e293b
- Text: #f8fafc

#### 2.3.2 Mobile-First Design
- Touch targets: min 44x44px
- Bottom navigation for thumb reachability
- Safe area insets for notched devices
- Viewport-locked scaling

---

## 3. Data Model

### 3.1 Idea Schema
```javascript
{
    id: Number,
    title: String,
    description: String,
    category: String,
    createdAt: ISOString
}
```

### 3.2 Score Schema
```javascript
{
    [ideaId]: {
        pain: Number (1-10),
        market: Number (1-10),
        speed: Number (1-10),
        competition: Number (1-10),
        monetization: Number (1-10),
        total: Number (5-50),
        updatedAt: ISOString
    }
}
```

### 3.3 Task Schema
```javascript
{
    [ideaId]: {
        [taskId]: Boolean
    }
}
```

### 3.4 Revenue Schema
```javascript
{
    mrr: Number,
    customers: Number,
    history: [
        { date: ISOString, mrr: Number }
    ]
}
```

### 3.5 Checklist Schema
```javascript
{
    [index]: Boolean
}
```

---

## 4. User Flows

### 4.1 First Time User
1. Open app
2. See empty Idea Inbox with CTA
3. Add first idea
4. Navigate to Scoreboard
5. Score the idea
6. View 90-Day Plan
7. Start checking off tasks

### 4.2 Returning User
1. Open app
2. See previously entered data (persisted)
3. Continue where they left off
4. Update revenue tracker

### 4.3 Theme Switching
1. User taps theme toggle
2. Theme switches instantly
3. Preference saved to localStorage
4. Applied on next visit

---

## 5. Technical Architecture

### 5.1 Stack
- HTML5 (semantic)
- CSS3 (custom properties, grid, flexbox)
- Vanilla JavaScript (ES6+)
- LocalStorage API
- Service Worker API
- Web App Manifest

### 5.2 Storage Strategy
All data stored in browser localStorage with key prefix `ppl_`:
- `ppl_ideas` - Array of ideas
- `ppl_scores` - Object of scores
- `ppl_tasks_[id]` - Tasks per idea
- `ppl_revenue` - Revenue data
- `ppl_checklist` - Checklist state
- `ppl_theme` - Theme preference

### 5.3 Caching Strategy
Service Worker uses "Cache First, then Network":
1. Check cache for request
2. Return cached version immediately
3. Fetch fresh version in background
4. Update cache with fresh data

---

## 6. Future Roadmap

### v1.1
- [ ] Export data to CSV/JSON
- [ ] Duplicate idea functionality
- [ ] Idea templates
- [ ] Drag-to-reorder ideas

### v1.2
- [ ] Cloud sync (Firebase)
- [ ] User accounts
- [ ] Multiple projects per user

### v2.0
- [ ] AI idea scoring
- [ ] Market research integration
- [ ] Competitor analysis
- [ ] Revenue projections

---

## 7. Open Questions

1. Should we integrate with real payment processors for live MRR data?
2. Do we want social features (share ideas, get feedback)?
3. Should we add push notifications for daily reminders?
4. Is there value in a web scraping tool for competitor research?

---

**Document Version:** 1.0.0  
**Last Updated:** 2026-02-12  
**Status:** Released
