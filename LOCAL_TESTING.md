# Local Testing Guide - No Subscriptions Required

## TL;DR - Quick Local Testing

You can test Saylo completely free locally! Here's what you need:
- OpenAI gives you **$5 free credits** when you sign up
- Everything else runs locally (free)
- No subscription/payment setup needed for testing

---

## Prerequisites Explained (What & Why)

### 1. Node.js (JavaScript Runtime)
**What it is:** Allows you to run JavaScript code outside the browser
**Why you need it:** The backend is written in Node.js

**Install:**
```bash
# macOS (using Homebrew)
brew install node@20

# Or download from: https://nodejs.org (get LTS version 20.x)
```

**Verify installation:**
```bash
node --version  # Should show v20.x.x
npm --version   # Should show 10.x.x
```

### 2. Docker (Container Platform)
**What it is:** Runs software in isolated "containers" - think of it as a mini computer inside your computer
**Why you need it:** To easily run PostgreSQL and Redis without installing them directly

**Install:**
1. Download Docker Desktop: https://www.docker.com/products/docker-desktop
2. Install and start Docker Desktop
3. You'll see a whale icon in your menu bar when it's running

**Verify installation:**
```bash
docker --version  # Should show Docker version 20.x or newer
docker-compose --version
```

### 3. PostgreSQL (Database)
**What it is:** Database that stores users, conversations, usage data
**Why you need it:** Backend needs to save data
**How to run:** Via Docker (no manual install needed!)

### 4. Redis (Cache)
**What it is:** Fast in-memory data store for rate limiting
**Why you need it:** Makes rate limiting fast (optional for testing)
**How to run:** Via Docker (no manual install needed!)

### 5. OpenAI API Key
**What it is:** Access to OpenAI's AI models (GPT)
**Cost:** $5 free credits when you sign up (enough for ~800 generations!)
**After free credits:** ~$0.006 per generation with gpt-4o-mini

**How to get it:**
1. Go to https://platform.openai.com
2. Sign up (they'll give you $5 free credits)
3. Go to https://platform.openai.com/api-keys
4. Click "Create new secret key"
5. Copy the key (starts with `sk-`)
6. **Save it somewhere safe** (you can't see it again!)

**Free credits breakdown:**
- OpenAI gives $5 free credits
- Each generation costs ~$0.006
- **You get ~800 free generations for testing!**
- Credits expire after 3 months

---

## Complete Setup Guide (Step by Step)

### Step 1: Install Prerequisites (One-time setup)

```bash
# 1. Install Node.js (if not installed)
node --version  # Check if you have it
# If not: brew install node@20 (macOS) or download from nodejs.org

# 2. Install Docker Desktop (if not installed)
# Download from: https://www.docker.com/products/docker-desktop
# Start Docker Desktop app

# 3. Get OpenAI API Key
# Visit: https://platform.openai.com/api-keys
# Create account → Create API key → Save it
```

### Step 2: Clone/Navigate to Project

```bash
cd /Users/devanshkhare/Desktop/Saylo
```

### Step 3: Start Database Services (Docker)

```bash
# This starts PostgreSQL and Redis in containers
docker-compose up -d

# Check they're running:
docker-compose ps

# You should see:
# saylo-postgres  running  0.0.0.0:5432->5432/tcp
# saylo-redis     running  0.0.0.0:6379->6379/tcp
```

**What just happened?**
- Docker created two mini-computers (containers)
- One runs PostgreSQL on port 5432
- One runs Redis on port 6379
- They're isolated from your system
- You can stop/start them anytime

### Step 4: Set Up Backend

```bash
cd backend

# Install all Node.js packages
npm install

# Create environment file
cp .env.example .env
```

Now edit the `.env` file (open in any text editor):

```bash
# Required for local testing
DATABASE_URL=postgresql://saylo:saylo_dev_password@localhost:5432/saylo
REDIS_URL=redis://localhost:6379
OPENAI_API_KEY=sk-YOUR-KEY-HERE  # ← Paste your OpenAI key here
JWT_SECRET=any-random-string-for-local-testing
NODE_ENV=development
PORT=3000

# NOT needed for local testing (skip these):
# STRIPE_SECRET_KEY=
# STRIPE_WEBHOOK_SECRET=
# REVENUECAT_API_KEY=
```

**Set up the database:**
```bash
# Generate Prisma client
npm run prisma:generate

# Create database tables
npm run prisma:migrate

# Start the backend server
npm run dev
```

**You should see:**
```
Saylo backend running on port 3000
Environment: development
Health check: http://localhost:3000/health
```

**Test it works:**
Open http://localhost:3000/health in your browser
You should see: `{"status":"ok","timestamp":"..."}`

### Step 5: Set Up Mobile App

Open a **new terminal window** (keep backend running):

```bash
cd /Users/devanshkhare/Desktop/Saylo/mobile

# Install packages
npm install

# Start Expo
npm start
```

**You should see:**
```
› Metro waiting on exp://192.168.x.x:8081
› Scan the QR code above with Expo Go (Android) or the Camera app (iOS)

› Press a │ open Android
› Press i │ open iOS simulator
```

**How to test:**

**Option 1: On Your Phone (Easiest)**
1. Install "Expo Go" app from App Store (iOS) or Play Store (Android)
2. Scan the QR code shown in terminal
3. App will load on your phone!

**Option 2: iOS Simulator (Mac only)**
1. Press `i` in the terminal
2. Opens iPhone simulator
3. App loads automatically

**Option 3: Android Emulator**
1. Install Android Studio first
2. Set up emulator
3. Press `a` in terminal

---

## Testing Without Subscriptions

### How to Bypass Subscription Checks for Local Testing

The app is already configured to give you 5 free generations per day (free tier). But for testing, let's remove limits entirely:

**Option 1: Quick Hack (Recommended for Testing)**

Edit `backend/src/services/subscription.service.ts`:

```typescript
// Find this:
export const TIER_LIMITS: Record<SubscriptionTier, number> = {
  free: 5,
  premium: 50,
  unlimited: 500,
};

// Change to:
export const TIER_LIMITS: Record<SubscriptionTier, number> = {
  free: 999,  // ← Unlimited for local testing
  premium: 999,
  unlimited: 999,
};
```

Save the file. The backend will auto-reload.

**Option 2: Use Environment Variable**

Add to `.env`:
```bash
DISABLE_RATE_LIMITING=true
```

Then in `backend/src/middleware/rateLimit.middleware.ts`, add at the top of the function:
```typescript
if (config.NODE_ENV === 'development') {
  return next(); // Skip rate limiting in dev
}
```

---

## Complete Testing Flow

### 1. Start Everything

```bash
# Terminal 1: Start Docker services
docker-compose up -d

# Terminal 2: Start backend
cd backend
npm run dev

# Terminal 3: Start mobile app
cd mobile
npm start
```

### 2. Test the App

1. Open app (scan QR or press `i` for simulator)
2. You'll see "Saylo" home screen
3. Try generating a reply:
   - Paste any message: "Hey, want to grab coffee?"
   - Select context: "Dating"
   - Select intent: "Flirty"
   - Wait 2-3 seconds
   - See 3 AI-generated replies!
4. Tap any reply to copy it

### 3. Test All Three Modes

**General Mode** (default screen):
- Dating context + various intents
- Relationship conflict + various intents

**Dating Mode** (navigate if separate screen):
- Try different platforms (Hinge, Bumble, Tinder)
- Try different vibes (Playful, Flirty, Confident)
- Try different risk levels (Low, Medium, High)

**Conflict Resolution Mode** (navigate if separate screen):
- Try different outcomes (Calm, Set Boundary, Apologize)
- Try different tones (Soft, Neutral, Firm)

### 4. Check Your Usage

Each generation uses your OpenAI credits:
- Check usage at: https://platform.openai.com/usage
- With $5 free credits and ~$0.006 per generation = ~800 tests!

---

## Common Issues & Solutions

### Issue: "Cannot connect to database"
**Solution:**
```bash
# Check Docker is running
docker-compose ps

# If not running:
docker-compose up -d

# Check logs:
docker-compose logs postgres
```

### Issue: "OpenAI API error"
**Solution:**
- Check your API key is correct in `.env`
- Check you have credits: https://platform.openai.com/usage
- Make sure key starts with `sk-`

### Issue: "Port 3000 already in use"
**Solution:**
```bash
# Find what's using port 3000
lsof -ti:3000

# Kill that process
kill -9 <PID>

# Or change port in backend/.env:
PORT=3001
```

### Issue: "Cannot find module"
**Solution:**
```bash
# Delete node_modules and reinstall
rm -rf node_modules
npm install
```

### Issue: Mobile app won't connect to backend
**Solution:**
Update mobile API URL to use your computer's IP:

```typescript
// mobile/src/config/environment.ts
const ENV = {
  dev: {
    // Change from localhost to your computer's IP
    apiUrl: 'http://192.168.1.X:3000/api/v1',  // Replace X with your IP
  },
};
```

Find your IP:
```bash
# macOS/Linux
ifconfig | grep "inet "

# Look for something like: inet 192.168.1.123
```

---

## Stopping Everything

```bash
# Stop mobile app
# Press Ctrl+C in terminal 3

# Stop backend
# Press Ctrl+C in terminal 2

# Stop Docker services
docker-compose down

# Or keep them running for next time:
docker-compose stop  # Just pause them
```

---

## Cost Breakdown for Testing

| Service | Cost |
|---------|------|
| Node.js | Free |
| Docker | Free |
| PostgreSQL (local) | Free |
| Redis (local) | Free |
| OpenAI ($5 free credits) | Free for ~800 generations |
| Expo | Free |
| **Total for testing** | **$0** |

After free credits run out:
- ~$0.006 per generation
- 100 generations = $0.60
- 1000 generations = $6

---

## Next Steps After Local Testing

Once you're happy with testing locally:

1. **Keep using locally** - No deployment needed if just for personal use
2. **Deploy backend** - Follow `DEPLOYMENT.md` for Railway/Render (~$20/month)
3. **Submit to app stores** - Follow App Store / Play Store submission guide
4. **Add payments** - Set up RevenueCat and Stripe for real subscriptions

---

## Quick Reference Commands

```bash
# Start everything
docker-compose up -d
cd backend && npm run dev  # Terminal 1
cd mobile && npm start     # Terminal 2

# Stop everything
docker-compose stop
# Ctrl+C in both terminals

# Reset database (fresh start)
cd backend
npm run prisma:migrate reset

# Check OpenAI usage
# Visit: https://platform.openai.com/usage

# View backend logs
cd backend
npm run dev  # Logs appear here

# View database
cd backend
npm run prisma:studio  # Opens web UI at localhost:5555
```

---

## Summary

✅ **Free to test locally**: Everything runs on your computer
✅ **$5 OpenAI credits**: ~800 free generations
✅ **No subscriptions needed**: Use free tier (5/day) or hack it to unlimited
✅ **No deployment needed**: Just for local testing
✅ **Takes ~15 minutes**: To set up everything

You now have a complete AI messaging assistant running locally with zero cost (except OpenAI after free credits)!

**Ready to test?** Follow "Step 1" above and you'll be generating AI replies in 15 minutes! 🚀
