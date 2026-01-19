# Saylo Backend

AI-powered messaging assistant backend built with Node.js, Express, and Prisma.

## Features

- Device-based authentication with optional account linking
- Subscription management (RevenueCat + Stripe)
- Redis-backed rate limiting with database fallback
- OpenAI integration for intelligent reply generation
- Cloud-agnostic architecture (Railway/Render → AWS)

## Tech Stack

- **Runtime**: Node.js 20+
- **Framework**: Express.js
- **Database**: PostgreSQL (Prisma ORM)
- **Cache**: Redis
- **AI**: OpenAI API
- **Payments**: RevenueCat + Stripe

## Setup

### 1. Install Dependencies

```bash
npm install
```

### 2. Environment Variables

Copy `.env.example` to `.env` and fill in your values:

```bash
cp .env.example .env
```

Required variables:
- `DATABASE_URL` - PostgreSQL connection string
- `JWT_SECRET` - Secret for JWT token signing
- `OPENAI_API_KEY` - OpenAI API key

Optional (for production):
- `REDIS_URL` - Redis connection string
- `STRIPE_SECRET_KEY` - Stripe secret key
- `STRIPE_WEBHOOK_SECRET` - Stripe webhook secret
- `REVENUECAT_API_KEY` - RevenueCat API key

### 3. Database Setup

```bash
# Generate Prisma client
npm run prisma:generate

# Run migrations
npm run prisma:migrate

# (Optional) Open Prisma Studio
npm run prisma:studio
```

### 4. Start Development Server

```bash
npm run dev
```

The server will start on `http://localhost:3000`

## API Endpoints

### Authentication

- `POST /api/v1/auth/device/register` - Register device
- `POST /api/v1/auth/account/link` - Link account to device

### Generation

- `POST /api/v1/generate` - Generate AI replies (requires auth + rate limit check)

### User

- `GET /api/v1/user/subscription` - Get subscription status
- `GET /api/v1/user/history` - Get conversation history
- `GET /api/v1/user/profile` - Get user profile

### Webhooks

- `POST /api/v1/webhooks/revenuecat` - RevenueCat webhook handler
- `POST /api/v1/webhooks/stripe` - Stripe webhook handler

## Deployment

### Railway/Render

1. Connect your repository
2. Set environment variables
3. Deploy (automatically handles build)

### AWS (Future)

1. Build Docker image: `docker build -t saylo-backend .`
2. Push to ECR
3. Deploy to ECS Fargate
4. No code changes needed!

## Project Structure

```
backend/
├── src/
│   ├── config/         # Environment configuration
│   ├── db/             # Database and Redis clients
│   ├── middleware/     # Express middleware
│   ├── routes/         # API routes
│   ├── services/       # Business logic
│   ├── utils/          # Utility functions
│   └── server.ts       # Entry point
├── prisma/
│   └── schema.prisma   # Database schema
└── package.json
```

## Development

```bash
# Run in development mode with auto-reload
npm run dev

# Build for production
npm run build

# Start production server
npm start
```

## License

Private
