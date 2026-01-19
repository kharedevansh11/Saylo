# Saylo Architecture Documentation

## System Overview

Saylo is a mobile-first AI messaging assistant with two specialized modes:
1. **General Mode**: For relationship conflicts and general communication
2. **Dating Mode**: Specialized for dating app conversations with platform-specific nuances

## Architecture Principles

### 1. Cloud-Agnostic Design
- All services use environment variables
- No vendor-specific APIs
- Stateless architecture
- Horizontal scaling ready
- Easy migration from Railway/Render → AWS

### 2. Mobile-First Approach
- Single primary screen per mode
- Minimal UI with clear flow
- Optimistic updates with fallback
- Offline-capable where possible
- Fast response times (<2s for generation)

### 3. Privacy & Security
- Device-based authentication (no signup required initially)
- Optional account linking for cross-device sync
- JWT tokens with rotation
- No PII in logs
- Rate limiting per device + IP
- Webhook signature verification

## Component Architecture

### Backend (Node.js/Express)

```
┌─────────────────────────────────────────┐
│           API Gateway (Express)         │
├─────────────────────────────────────────┤
│  Auth Middleware → Rate Limit → Routes  │
└─────────────────────────────────────────┘
           │           │           │
           ▼           ▼           ▼
     ┌─────────┐  ┌─────────┐  ┌─────────┐
     │  Auth   │  │Generation│  │Webhooks │
     │ Service │  │ Service  │  │ Service │
     └─────────┘  └─────────┘  └─────────┘
           │           │           │
           ▼           ▼           ▼
     ┌─────────────────────────────────┐
     │      PostgreSQL (Prisma)        │
     └─────────────────────────────────┘
```

### Mobile (React Native/Expo)

```
┌─────────────────────────────────────────┐
│          UserContext Provider           │
├─────────────────────────────────────────┤
│  ├─ Auth State                          │
│  ├─ Subscription Status                 │
│  └─ Usage Tracking                      │
└─────────────────────────────────────────┘
           │
           ▼
     ┌─────────────────┐
     │  Main Screen    │
     │  Dating Screen  │
     │  Sub Screen     │
     └─────────────────┘
           │
           ▼
     ┌─────────────────┐
     │  API Services   │
     │  ├─ Auth        │
     │  ├─ Generation  │
     │  └─ Subscription│
     └─────────────────┘
```

## Data Flow

### 1. User Registration Flow

```
Mobile App                Backend                 Database
    │                        │                       │
    │─ Generate Device UUID  │                       │
    │─ POST /auth/device/register ─>                │
    │                        │─ Create Device ─────>│
    │                        │<─ Device Record ──────│
    │                        │─ Generate JWT         │
    │<─ Return Token ────────│                       │
    │─ Store in SecureStore  │                       │
```

### 2. Generation Flow (Dating Mode)

```
Mobile                 Backend              OpenAI             Database
  │                      │                    │                   │
  │─ Select vibe/risk ───>                    │                   │
  │                      │─ Check rate limit ─>                   │
  │                      │<─ Usage OK ─────────│                   │
  │                      │─ Build prompt       │                   │
  │                      │─ Generate ─────────>│                   │
  │                      │<─ 3 replies ─────────│                   │
  │                      │─ Save conversation ──────────────────>│
  │                      │─ Increment usage ─────────────────────>│
  │<─ Return replies ────│                    │                   │
  │─ Display + copy      │                    │                   │
```

### 3. Subscription Webhook Flow

```
RevenueCat/Stripe     Backend                Database
       │                 │                      │
       │─ Webhook Event ─>                      │
       │                 │─ Verify signature    │
       │                 │─ Parse event         │
       │                 │─ Update subscription ────────>│
       │                 │─ Sync to user ────────────────>│
       │<─ 200 OK ───────│                      │
```

## Database Schema Design

### Device-First Approach

Users start as anonymous devices:
```
Device (UUID) → Optional User → Subscription
```

Benefits:
- Zero friction onboarding
- Works immediately
- Easy account linking later
- Cross-device sync when needed

### Usage Tracking

Two-tier system:
1. **Redis**: Fast rate limiting (primary)
2. **PostgreSQL**: Fallback + historical data

```typescript
// Redis: usage:{deviceId}:{YYYY-MM-DD}
// Value: number of generations used today
// TTL: End of day

// PostgreSQL: Usage table
// Permanent record for analytics
```

## AI Prompt Strategy

### General Mode
- Focus on emotional intelligence
- Context: dating vs conflict
- Intent: calm, flirty, assertive, apologetic
- Tone level: safe, balanced, bold

### Dating Mode (Specialized)
- Platform-aware (Hinge, Bumble, Tinder)
- Vibe selection (playful, flirty, confident, mysterious)
- Risk level (low, medium, high)
- Optimized for attraction and authenticity

### Prompt Engineering Principles
1. Never sound robotic
2. Avoid clichés and over-explanation
3. Natural texting language
4. 1-3 sentences max
5. Varied approaches across 3 options
6. Context-appropriate

## Rate Limiting Strategy

### Three-Tier System

| Tier | Generations/Day | Price |
|------|----------------|-------|
| Free | 5 | $0 |
| Premium | 50 | $9.99/mo |
| Unlimited | 500 | $19.99/mo |

### Implementation

**Redis (Primary)**
```typescript
Key: usage:{deviceId}:{period}
Value: generation count
TTL: End of period
```

**PostgreSQL (Fallback)**
```sql
SELECT generationsUsed FROM Usage 
WHERE deviceId = ? 
AND periodStart <= NOW() 
AND periodEnd >= NOW()
```

### Grace Period
- 3 days after subscription expiry
- Maintains tier access
- Prevents abrupt service loss

## Subscription Architecture

### Dual Provider Strategy

**RevenueCat** (Primary for Mobile)
- iOS/Android in-app purchases
- Handles App Store/Play Store complexity
- Automatic receipt validation
- Cross-platform support

**Stripe** (Web/Backup)
- Web-based subscriptions
- More control over pricing
- Easier testing in development
- Good for promotional offers

### Webhook Processing

Both providers send webhooks to backend:
1. Verify signature
2. Parse event (purchase, renewal, cancellation, expiration)
3. Update subscription in database
4. Sync across all user devices
5. Return 200 OK

## Security Measures

### Authentication
- JWT with short expiry (24h device, 30d account)
- Secure token storage (SecureStore on mobile)
- Automatic refresh on 401

### Rate Limiting
- Per device: Tier-based generation limits
- Per IP: 100 requests/15 minutes
- Webhook endpoints: IP whitelist option

### Input Validation
- Zod schemas for all endpoints
- Max message length: 1000 characters
- Sanitize all user inputs
- Parameterized queries (Prisma)

### Error Handling
- No stack traces to users
- Structured error responses
- Correlation IDs for tracing
- Separate logging levels

## Scalability Considerations

### Horizontal Scaling
- Stateless services (no in-memory sessions)
- Redis for shared state
- PostgreSQL connection pooling
- Load balancer ready

### Database Optimization
- Indexes on frequently queried fields
- Pagination for list endpoints
- Conversation history limit (20 default)
- Periodic cleanup of old data

### Caching Strategy
- Rate limit data: Redis (1 day TTL)
- Subscription status: Redis (1 hour TTL)
- Static assets: CDN (future)

### Performance Targets
- API response time: <200ms (excluding OpenAI)
- OpenAI generation: <2s
- Database queries: <50ms
- Mobile app startup: <1s

## Monitoring & Observability

### Metrics to Track

**Business Metrics:**
- Daily/monthly active devices
- Conversion rate (free → paid)
- Churn rate
- Average generations per user
- Revenue per user
- Popular contexts/intents

**Technical Metrics:**
- API response time (p50, p95, p99)
- OpenAI API latency
- Error rate by endpoint
- Rate limit hit rate
- Database query performance
- Cache hit rate

### Logging Strategy

**Structured JSON logs:**
```json
{
  "timestamp": "2026-01-17T12:00:00Z",
  "level": "info",
  "message": "Generation request",
  "deviceId": "uuid",
  "context": "dating",
  "duration": 1234
}
```

**Log Levels:**
- ERROR: Failures requiring attention
- WARN: Unexpected but handled
- INFO: Important events
- DEBUG: Detailed troubleshooting

## Deployment Architecture

### Phase 1: Launch (Railway/Render)

```
┌──────────────────────────────────────┐
│     Railway/Render Web Service      │
│    (Node.js Express Backend)         │
└──────────────────────────────────────┘
              │         │
              ▼         ▼
   ┌──────────────┐  ┌──────────┐
   │  PostgreSQL  │  │  Redis   │
   │   (Managed)  │  │(Upstash) │
   └──────────────┘  └──────────┘
```

### Phase 2: Scale (AWS)

```
┌─────────────────────────────────────────┐
│        CloudFront (CDN)                 │
└─────────────────────────────────────────┘
                  │
┌─────────────────────────────────────────┐
│   Application Load Balancer (ALB)      │
└─────────────────────────────────────────┘
         │                    │
┌──────────────┐      ┌──────────────┐
│ ECS Fargate  │      │ ECS Fargate  │
│   (Task 1)   │      │   (Task 2)   │
└──────────────┘      └──────────────┘
         │                    │
         └─────────┬──────────┘
                   ▼
        ┌──────────────────┐
        │   RDS Postgres   │
        │   ElastiCache    │
        └──────────────────┘
```

## Migration Path (Railway → AWS)

### Prerequisites
- Docker image built and tested
- Environment variables documented
- Database backup created
- DNS access for domain

### Steps
1. Export PostgreSQL database
2. Create AWS RDS and import data
3. Set up ElastiCache Redis
4. Deploy container to ECS
5. Configure ALB with health checks
6. Update DNS records
7. Monitor for issues
8. Decommission old infrastructure

**Zero Code Changes Required** ✓

## Future Enhancements

### Short Term
- [ ] Push notifications for subscription status
- [ ] Conversation history sync across devices
- [ ] More context options
- [ ] Emoji support toggle
- [ ] Reply preview before copy

### Medium Term
- [ ] Voice input for messages
- [ ] Screenshot OCR for easier input
- [ ] Learning from user selections
- [ ] Personalized suggestions
- [ ] Team/family plans

### Long Term
- [ ] Multi-language support
- [ ] Custom tone training
- [ ] Browser extension
- [ ] Desktop app
- [ ] API for third-party integration

## Questions & Decisions

### Why device-first authentication?
- Lower friction = higher conversion
- Anonymous users can try immediately
- Easy to link account later for cross-device

### Why two generation modes?
- Dating requires different nuance than conflicts
- Platform-specific knowledge improves quality
- Risk levels allow personalization
- Users can choose their preferred mode

### Why RevenueCat + Stripe?
- RevenueCat handles mobile complexity
- Stripe enables web subscriptions (future)
- Dual provider = redundancy
- Better pricing flexibility

### Why Redis + PostgreSQL for rate limiting?
- Redis: Fast, perfect for transient data
- PostgreSQL: Reliable fallback, permanent history
- Best of both worlds

---

This architecture is designed for rapid launch while maintaining production-grade quality and easy scalability.
