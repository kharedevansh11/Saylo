# 5-Minute Quick Start (Local Testing)

## What You'll Have
A fully working AI messaging assistant on your computer in 5 minutes!

## Prerequisites (One-Time Setup)

1. **Install Docker Desktop** (5 min)
   - Download: https://www.docker.com/products/docker-desktop
   - Install and start it (look for whale icon)

2. **Install Node.js** (2 min if not installed)
   - Download: https://nodejs.org (get version 20.x)
   - Or: `brew install node@20` (macOS)

3. **Get OpenAI API Key** (2 min)
   - Sign up: https://platform.openai.com
   - Create key: https://platform.openai.com/api-keys
   - Copy the key (starts with `sk-`)
   - **You get $5 free credits = ~800 free generations!**

## Setup (5 Minutes)

```bash
# 1. Navigate to project
cd /Users/devanshkhare/Desktop/Saylo

# 2. Start database (Docker)
docker-compose up -d

# 3. Set up backend
cd backend
npm install
cp .env.local.example .env

# 4. Edit .env file - add your OpenAI key
# Open backend/.env in any text editor
# Find: OPENAI_API_KEY=sk-your-openai-key-here
# Replace with your actual key

# 5. Set up database
npm run prisma:generate
npm run prisma:migrate

# 6. Start backend
npm run dev
```

Open new terminal:

```bash
# 7. Set up mobile app
cd /Users/devanshkhare/Desktop/Saylo/mobile
npm install
npm start
```

## Test It!

1. Scan the QR code with **Expo Go** app on your phone
   - iOS: Get from App Store
   - Android: Get from Play Store

2. Or press `i` to open iPhone simulator (Mac only)

3. Try generating a reply:
   - Paste: "Hey, want to grab coffee?"
   - Context: Dating
   - Intent: Flirty
   - Wait 2 seconds → See 3 AI replies!

## That's It!

You now have:
- ✅ Backend API running (localhost:3000)
- ✅ PostgreSQL database (Docker)
- ✅ Redis cache (Docker)
- ✅ Mobile app (on your phone/simulator)
- ✅ AI-powered reply generation

**Cost:** $0 (using OpenAI free $5 credits)

## Stop Everything

```bash
# Stop mobile app: Ctrl+C in terminal
# Stop backend: Ctrl+C in terminal
docker-compose stop
```

## Troubleshooting

**Can't connect to database?**
```bash
docker-compose ps  # Check it's running
docker-compose up -d  # Start if not
```

**OpenAI errors?**
- Check your API key in `backend/.env`
- Check credits: https://platform.openai.com/usage

**Mobile app can't connect?**
- Make sure backend is running (terminal shows "running on port 3000")
- Update mobile app API URL to your computer's IP (see LOCAL_TESTING.md)

## Next Steps

- Read `LOCAL_TESTING.md` for detailed guide
- Try all 3 modes (General, Dating, Conflict)
- Check `GETTING_STARTED.md` for deployment

**Questions?** Everything is explained in `LOCAL_TESTING.md`

---

**Ready to test?** You're literally 5 minutes away from AI-powered replies! 🚀
