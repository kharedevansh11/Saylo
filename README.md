# Saylo

AI-powered messaging assistant that helps you craft emotionally intelligent replies to texts.

## Project Overview

Saylo is a mobile-first application that takes a message, understands the context, and generates 3 high-quality, human-sounding reply options based on your desired intent and tone.

### Core Features

- **Zero Prompt Writing**: Users never write prompts - just select context and intent
- **Minimal UI**: Single primary screen with intuitive stepper flow
- **Emotionally Intelligent**: AI trained to generate authentic, relationship-appropriate responses
- **Subscription-Based**: Freemium model with RevenueCat and Stripe integration
- **Cloud-Agnostic**: Built for Railway/Render with easy AWS migration

## Architecture

```
saylo/
├── backend/          # Node.js Express API
├── mobile/           # React Native Expo app
└── README.md         # This file
```

### Tech Stack

**Backend:**
- Node.js 20+ with Express
- PostgreSQL with Prisma ORM
- Redis for rate limiting
- OpenAI API for generation
- RevenueCat + Stripe for payments

**Mobile:**
- React Native with Expo
- React Navigation
- RevenueCat SDK
- Axios for API calls

## 🚀 Quick Start

**New to Saylo?** Start here:
- **Just want to test?** → [`QUICK_START.md`](QUICK_START.md) (5 minutes)
- **Want detailed guide?** → [`LOCAL_TESTING.md`](LOCAL_TESTING.md) (complete setup)
- **Need visual explanation?** → [`SETUP_DIAGRAM.md`](SETUP_DIAGRAM.md) (diagrams)
- **Not sure where to start?** → [`START_HERE.md`](START_HERE.md) (guide selector)

### Prerequisites

- Node.js 20+ ([download](https://nodejs.org))
- Docker Desktop ([download](https://www.docker.com/products/docker-desktop))
- OpenAI API key ([get $5 free credits](https://platform.openai.com/api-keys))

### 1. Backend Setup

```bash
cd backend

# Install dependencies
npm install

# Set up environment variables
cp .env.example .env
# Edit .env with your values

# Set up database
npm run prisma:generate
npm run prisma:migrate

# Start development server
npm run dev
```

Backend will run on `http://localhost:3000`

### 2. Mobile Setup

```bash
cd mobile

# Install dependencies
npm install

# Update API URL in src/config/environment.ts

# Start Expo
npm start
```

Scan QR code with Expo Go app or press `i` for iOS / `a` for Android.

## Development Workflow

### Backend Development

```bash
cd backend
npm run dev          # Start with hot reload
npm run build        # Build for production
npm run prisma:studio # Open database UI
```

### Mobile Development

```bash
cd mobile
npm start            # Start Expo dev server
npm run ios          # Run iOS simulator
npm run android      # Run Android emulator
```

## Deployment

### Backend - Railway/Render

1. Connect your repository
2. Set environment variables:
   - `DATABASE_URL`
   - `REDIS_URL`
   - `OPENAI_API_KEY`
   - `JWT_SECRET`
   - `STRIPE_SECRET_KEY`
   - `STRIPE_WEBHOOK_SECRET`
   - `REVENUECAT_API_KEY`
3. Deploy automatically

### Mobile - App Store / Google Play

```bash
# Install EAS CLI
npm install -g eas-cli

# Build for iOS
eas build --platform ios

# Build for Android
eas build --platform android

# Submit to stores
eas submit --platform ios
eas submit --platform android
```

## API Documentation

### Authentication

#### Register Device
```http
POST /api/v1/auth/device/register
Content-Type: application/json

{
  "deviceId": "uuid",
  "platform": "ios" | "android"
}
```

#### Link Account
```http
POST /api/v1/auth/account/link
Authorization: Bearer {token}
Content-Type: application/json

{
  "email": "user@example.com",
  "password": "password"
}
```

### Generation

#### Generate Replies (General)
```http
POST /api/v1/generate
Authorization: Bearer {token}
Content-Type: application/json

{
  "message": "The message you received",
  "context": "dating" | "relationship_conflict",
  "intent": "calm" | "flirty" | "assertive" | "apologetic",
  "toneLevel": "safe" | "balanced" | "bold"
}
```

#### Generate Dating Replies (Specialized)
```http
POST /api/v1/generate/dating
Authorization: Bearer {token}
Content-Type: application/json

{
  "message": "The message you received",
  "platform": "hinge" | "bumble" | "tinder" | "other",
  "vibe": "playful" | "flirty" | "confident" | "mysterious",
  "riskLevel": "low" | "medium" | "high"
}
```

#### Generate Conflict Mediation Replies (Specialized)
```http
POST /api/v1/generate/conflict
Authorization: Bearer {token}
Content-Type: application/json

{
  "message": "The message you received",
  "outcome": "calm" | "set_boundary" | "apologize" | "clarify",
  "toneStrength": "soft" | "neutral" | "firm"
}
```

### User

#### Get Subscription Status
```http
GET /api/v1/user/subscription
Authorization: Bearer {token}
```

#### Get Conversation History
```http
GET /api/v1/user/history?limit=20
Authorization: Bearer {token}
```

### Webhooks

#### RevenueCat Webhook
```http
POST /api/v1/webhooks/revenuecat
```

#### Stripe Webhook
```http
POST /api/v1/webhooks/stripe
```

## Subscription Tiers

| Tier | Daily Generations | Price |
|------|------------------|-------|
| Free | 5 | $0 |
| Premium | 50 | $9.99/mo |
| Unlimited | 500 | $19.99/mo |

## Environment Variables

### Backend

```bash
# Database
DATABASE_URL=postgresql://user:password@localhost:5432/saylo

# Redis
REDIS_URL=redis://localhost:6379

# OpenAI
OPENAI_API_KEY=sk-...
OPENAI_BASE_URL=https://api.openai.com/v1

# Payments
REVENUECAT_API_KEY=...
STRIPE_SECRET_KEY=sk_test_...
STRIPE_WEBHOOK_SECRET=whsec_...

# App
NODE_ENV=development
PORT=3000
JWT_SECRET=your-secret-key
ALLOWED_ORIGINS=http://localhost:8081
```

### Mobile

Update `src/config/environment.ts` with your API URL.

## Cloud Migration Path

The architecture is designed for easy migration from Railway/Render to AWS:

1. **Current Setup (Launch)**
   - Backend: Railway or Render
   - Database: Managed Postgres
   - Cache: Upstash Redis

2. **Future Setup (Scale)**
   - Backend: AWS ECS Fargate
   - Database: AWS RDS Postgres
   - Cache: AWS ElastiCache
   - Load Balancer: ALB

**Migration Steps:**
1. Export Postgres database
2. Set up AWS RDS and import data
3. Deploy Docker container to ECS
4. Update DNS
5. Zero code changes required

## Security

- JWT authentication with short expiry
- Rate limiting per device and IP
- Webhook signature verification
- Input sanitization
- CORS restrictions
- Helmet.js security headers
- No PII in logs

## Monitoring

- Structured JSON logging (Winston)
- Health check endpoint: `/health`
- Error tracking ready for Sentry
- Request correlation IDs

## Contributing

This is a private project. For questions, contact the development team.

## License

Private and confidential.

---

Built with modern best practices for production deployment.
