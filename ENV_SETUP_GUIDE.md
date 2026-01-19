# Environment Variables Setup Guide

Complete guide for setting up `.env` files for both backend and frontend.

---

## 📋 Backend Environment Variables

### Location: `/backend/.env`

Copy `/backend/.env.example` to `/backend/.env` and fill in values:

```bash
cd backend
cp .env.example .env
# Then edit .env with your values
```

### Required Variables (For Local Testing)

#### 1. `DATABASE_URL`
**What it is:** PostgreSQL database connection string
**Format:** `postgresql://username:password@host:port/database`

**For local testing (using docker-compose):**
```bash
DATABASE_URL=postgresql://saylo:saylo_dev_password@localhost:5432/saylo
```

**For production (Railway example):**
```bash
DATABASE_URL=postgresql://postgres:complex_password@db.railway.app:5432/railway
```

---

#### 2. `OPENAI_API_KEY`
**What it is:** Your OpenAI API key for AI generation
**Format:** Starts with `sk-` followed by random characters

**How to get it:**
1. Go to https://platform.openai.com
2. Sign up (get $5 free credits!)
3. Go to https://platform.openai.com/api-keys
4. Click "Create new secret key"
5. Copy the key (looks like: `sk-proj-abc123...`)

**Example:**
```bash
OPENAI_API_KEY=sk-proj-abc123def456ghi789jkl012mno345pqr678stu901
```

**Important:** 
- Keep this secret!
- Don't commit to git
- Don't share publicly

---

#### 3. `JWT_SECRET`
**What it is:** Secret key for signing authentication tokens
**Format:** Long random string (32+ characters)

**How to generate:**
```bash
# Option 1: Using OpenSSL (Mac/Linux)
openssl rand -base64 32

# Option 2: Using Node.js
node -e "console.log(require('crypto').randomBytes(32).toString('base64'))"

# Option 3: Just make up a long random string
```

**Example:**
```bash
JWT_SECRET=7d8f9a6b5c4e3d2f1a0b9c8d7e6f5a4b3c2d1e0f9a8b7c6d5e4f3a2b1c0d
```

**Important:**
- Use different secret for dev/staging/production
- Never use the example above in production

---

#### 4. `NODE_ENV`
**What it is:** Environment type
**Format:** One of: `development`, `staging`, `production`

**For local testing:**
```bash
NODE_ENV=development
```

**For production:**
```bash
NODE_ENV=production
```

---

#### 5. `PORT`
**What it is:** Port the backend server runs on
**Format:** Number (1-65535)

**Default:**
```bash
PORT=3000
```

**If port 3000 is taken:**
```bash
PORT=3001
```

---

### Optional Variables

#### 6. `REDIS_URL`
**What it is:** Redis connection for faster rate limiting
**Format:** `redis://host:port` or `redis://user:pass@host:port`

**For local testing (using docker-compose):**
```bash
REDIS_URL=redis://localhost:6379
```

**For production (Upstash example):**
```bash
REDIS_URL=redis://default:your_password@happy-chipmunk-12345.upstash.io:6379
```

**If not set:** Falls back to database (slower but works)

---

#### 7. `OPENAI_BASE_URL`
**What it is:** OpenAI API endpoint (rarely needs changing)
**Format:** URL

**Default (don't change unless using proxy):**
```bash
OPENAI_BASE_URL=https://api.openai.com/v1
```

---

#### 8. `ALLOWED_ORIGINS`
**What it is:** CORS - which domains can call your API
**Format:** Comma-separated URLs

**For local testing:**
```bash
ALLOWED_ORIGINS=*
```

**For production:**
```bash
ALLOWED_ORIGINS=https://yourdomain.com,https://www.yourdomain.com
```

---

### NOT Needed for Local Testing

#### 9. `STRIPE_SECRET_KEY` (Only for payment testing/production)
**What it is:** Stripe API key for payment processing
**Format:** `sk_test_...` or `sk_live_...`

**How to get:**
1. Create account at https://stripe.com
2. Go to https://dashboard.stripe.com/apikeys
3. Copy "Secret key"

**Example:**
```bash
STRIPE_SECRET_KEY=sk_test_51ABCDefGHIjklMNOpqrSTUvwxYZ123456789
```

---

#### 10. `STRIPE_WEBHOOK_SECRET` (Only for payment testing/production)
**What it is:** Secret for verifying Stripe webhooks
**Format:** `whsec_...`

**How to get:**
1. Go to https://dashboard.stripe.com/webhooks
2. Add endpoint: `https://your-domain.com/api/v1/webhooks/stripe`
3. Copy "Signing secret"

**Example:**
```bash
STRIPE_WEBHOOK_SECRET=whsec_abc123def456ghi789jkl012mno345pqr
```

---

#### 11. `REVENUECAT_API_KEY` (Only for mobile payment testing/production)
**What it is:** RevenueCat API key for mobile subscriptions
**Format:** Alphanumeric string

**How to get:**
1. Create account at https://www.revenuecat.com
2. Create project
3. Go to Project Settings → API Keys
4. Copy API key

**Example:**
```bash
REVENUECAT_API_KEY=rcb_abcdefghijklmnopqrstuvwxyz123456
```

---

## 📱 Frontend Environment Variables

### Location: `/mobile/src/config/environment.ts`

The mobile app doesn't use a `.env` file. Instead, edit the configuration file directly.

**File:** `mobile/src/config/environment.ts`

```typescript
import Constants from 'expo-constants';

const ENV = {
  dev: {
    apiUrl: 'http://localhost:3000/api/v1',  // ← Change this for local testing
  },
  staging: {
    apiUrl: 'https://staging-api.yourdomain.com/api/v1',
  },
  prod: {
    apiUrl: 'https://api.yourdomain.com/api/v1',
  },
};

const getEnvVars = () => {
  const env = Constants.expoConfig?.extra?.env || 'dev';
  return ENV[env as keyof typeof ENV] || ENV.dev;
};

export default getEnvVars();
```

### What to Change for Local Testing

#### Testing on Phone (Same Wi-Fi)
Find your computer's IP address:

```bash
# macOS/Linux
ifconfig | grep "inet "
# Look for something like: inet 192.168.1.123

# Windows
ipconfig
# Look for IPv4 Address
```

Then update:
```typescript
dev: {
  apiUrl: 'http://192.168.1.123:3000/api/v1',  // ← Your computer's IP
}
```

#### Testing on Simulator/Emulator
```typescript
dev: {
  apiUrl: 'http://localhost:3000/api/v1',  // Localhost works
}
```

### RevenueCat Configuration (For Subscription Testing)

**File:** `mobile/src/services/revenuecat.service.ts`

```typescript
const REVENUECAT_API_KEY_IOS = 'your_ios_public_key';
const REVENUECAT_API_KEY_ANDROID = 'your_android_public_key';
```

**How to get these:**
1. Create project at https://www.revenuecat.com
2. Go to Project Settings → API Keys
3. Copy iOS and Android public keys (different from backend secret key!)

---

## 📝 Complete Examples

### Backend .env (Local Testing - Minimal)

```bash
# Required
DATABASE_URL=postgresql://saylo:saylo_dev_password@localhost:5432/saylo
OPENAI_API_KEY=sk-proj-abc123def456ghi789
JWT_SECRET=my-super-secret-key-for-local-testing-only
NODE_ENV=development
PORT=3000

# Optional
REDIS_URL=redis://localhost:6379
ALLOWED_ORIGINS=*
```

### Backend .env (Production - Complete)

```bash
# Required
DATABASE_URL=postgresql://user:pass@db.railway.app:5432/railway
OPENAI_API_KEY=sk-proj-abc123def456ghi789
JWT_SECRET=7d8f9a6b5c4e3d2f1a0b9c8d7e6f5a4b3c2d1e0f9a8b7c6d5e4f3a2b1c0d
NODE_ENV=production
PORT=3000

# Optional but recommended
REDIS_URL=redis://default:pass@redis.railway.app:6379
ALLOWED_ORIGINS=https://yourdomain.com,https://www.yourdomain.com

# Payment processing
STRIPE_SECRET_KEY=sk_live_abc123def456
STRIPE_WEBHOOK_SECRET=whsec_abc123def456
REVENUECAT_API_KEY=rcb_abc123def456
```

---

## ✅ Checklist

### For Local Testing

Backend `.env` file:
- [ ] `DATABASE_URL` - PostgreSQL connection
- [ ] `OPENAI_API_KEY` - Your OpenAI key (get $5 free!)
- [ ] `JWT_SECRET` - Random string
- [ ] `NODE_ENV=development`
- [ ] `PORT=3000`
- [ ] `REDIS_URL` - Optional but recommended
- [ ] `ALLOWED_ORIGINS=*` - Allow all for testing

Mobile `environment.ts`:
- [ ] `apiUrl` - Your computer's IP (if testing on phone)
- [ ] `apiUrl` - localhost (if testing on simulator)

### For Production Deployment

Everything above plus:
- [ ] `STRIPE_SECRET_KEY`
- [ ] `STRIPE_WEBHOOK_SECRET`
- [ ] `REVENUECAT_API_KEY`
- [ ] Change `NODE_ENV=production`
- [ ] Change `ALLOWED_ORIGINS` to your actual domains
- [ ] Use strong, unique `JWT_SECRET`

---

## 🔒 Security Best Practices

### DO:
- ✅ Use different secrets for dev/prod
- ✅ Generate strong random `JWT_SECRET`
- ✅ Keep `.env` in `.gitignore`
- ✅ Use environment variables on hosting platforms
- ✅ Rotate secrets periodically

### DON'T:
- ❌ Commit `.env` to git
- ❌ Share API keys publicly
- ❌ Use same secrets across environments
- ❌ Hardcode secrets in code
- ❌ Use weak/guessable secrets

---

## 🚨 Troubleshooting

### "Cannot connect to database"
Check `DATABASE_URL` format:
```bash
postgresql://username:password@host:port/database
```

### "OpenAI API error" / "Invalid API key"
- Check key starts with `sk-` or `sk-proj-`
- No extra spaces or quotes
- Check credits at https://platform.openai.com/usage

### "JWT secret not set"
- Make sure `JWT_SECRET` has a value
- No spaces, just the secret string

### Mobile app can't reach backend
- Check backend is running (`npm run dev`)
- If on phone: Use computer IP, not localhost
- If on simulator: localhost works
- Check port matches (default 3000)

---

## 📞 Quick Commands

```bash
# Generate JWT secret (Mac/Linux)
openssl rand -base64 32

# Find your IP (Mac/Linux)
ifconfig | grep "inet " | grep -v 127.0.0.1

# Find your IP (Windows)
ipconfig

# Check if backend is running
curl http://localhost:3000/health

# Test OpenAI key (replace YOUR_KEY)
curl https://api.openai.com/v1/models \
  -H "Authorization: Bearer YOUR_KEY"
```

---

## 🎯 Next Steps

1. **Create backend `.env`:**
   ```bash
   cd backend
   cp .env.example .env
   # Edit .env with your values
   ```

2. **Update mobile config** (if testing on phone):
   ```bash
   # Edit mobile/src/config/environment.ts
   # Change apiUrl to your computer's IP
   ```

3. **Test it works:**
   ```bash
   # Start backend
   cd backend && npm run dev
   
   # Visit http://localhost:3000/health
   # Should see: {"status":"ok"}
   ```

---

**Need help?** Check the troubleshooting sections in:
- `LOCAL_TESTING.md` for detailed setup help
- `QUICK_START.md` for step-by-step guide
- `SETUP_DIAGRAM.md` for visual explanations
