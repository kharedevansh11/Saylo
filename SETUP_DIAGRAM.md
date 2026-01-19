# Saylo Setup - Visual Guide

## What You're Building (Locally)

```
┌─────────────────────────────────────────────────────────┐
│                    YOUR COMPUTER                         │
│                                                          │
│  ┌────────────────┐         ┌──────────────────┐       │
│  │  YOUR PHONE    │         │    SIMULATOR     │       │
│  │  (Expo Go)     │   OR    │   (Mac only)     │       │
│  │                │         │                  │       │
│  │  📱 Saylo App  │         │  📱 Saylo App   │       │
│  └────────┬───────┘         └────────┬─────────┘       │
│           │                          │                  │
│           └──────────┬───────────────┘                  │
│                      │ Wi-Fi                            │
│                      ▼                                  │
│         ┌─────────────────────────┐                     │
│         │   Backend API Server    │                     │
│         │   (Node.js/Express)     │                     │
│         │   Port: 3000            │                     │
│         └──────────┬──────────────┘                     │
│                    │                                    │
│         ┌──────────┴──────────┐                         │
│         │                     │                         │
│    ┌────▼────┐         ┌─────▼─────┐                  │
│    │ Docker  │         │  Docker   │                  │
│    │         │         │           │                  │
│    │ Postgre │         │   Redis   │                  │
│    │   SQL   │         │  (Cache)  │                  │
│    │  5432   │         │   6379    │                  │
│    └─────────┘         └───────────┘                  │
│                                                         │
└─────────────────────────────────────────────────────────┘
                      │
                      │ Internet
                      ▼
            ┌──────────────────┐
            │   OpenAI API     │
            │   (GPT-4o-mini)  │
            │   $5 free credits│
            └──────────────────┘
```

## How It Works (Step by Step)

### 1. You Open the App
```
Phone/Simulator → Sends request → Backend API
```

### 2. Backend Checks Rate Limit
```
Backend → Checks Redis → "How many generations today?"
```

### 3. Backend Gets Your Message
```
You: "Hey, want to grab coffee?"
Context: Dating
Intent: Flirty
```

### 4. Backend Calls OpenAI
```
Backend → Sends to OpenAI API → Gets 3 AI-generated replies
```

### 5. Backend Saves to Database
```
Backend → Saves conversation → PostgreSQL
Backend → Updates usage count → Redis
```

### 6. You See Results
```
Backend → Returns 3 replies → Phone shows them
You tap to copy → Done!
```

## What Each Part Does

### 📱 **Mobile App (React Native/Expo)**
- **What**: The app on your phone/simulator
- **Does**: Shows UI, collects your input, displays replies
- **Runs on**: Your phone or computer (simulator)
- **Cost**: Free

### 🖥️ **Backend API (Node.js/Express)**
- **What**: The "brain" - handles all logic
- **Does**: 
  - Receives requests from app
  - Checks if you can generate (rate limiting)
  - Calls OpenAI
  - Saves data to database
- **Runs on**: Your computer (localhost:3000)
- **Cost**: Free

### 🗄️ **PostgreSQL Database**
- **What**: Stores all data permanently
- **Does**:
  - Saves users/devices
  - Saves conversations
  - Saves usage history
- **Runs in**: Docker container
- **Cost**: Free (local)

### ⚡ **Redis Cache**
- **What**: Super-fast temporary storage
- **Does**: Tracks rate limiting (how many generations today)
- **Runs in**: Docker container
- **Cost**: Free (local)
- **Optional**: Works without it (slower)

### 🤖 **OpenAI API**
- **What**: The AI that generates replies
- **Does**: Takes your message + context → Returns 3 smart replies
- **Runs on**: OpenAI's servers (internet)
- **Cost**: $5 free credits (~800 generations)

### 🐳 **Docker**
- **What**: Runs PostgreSQL & Redis in isolated containers
- **Why**: No need to install databases directly on your computer
- **Analogy**: Like a mini virtual machine
- **Benefits**:
  - Clean (doesn't mess with your system)
  - Easy (start/stop with one command)
  - Consistent (works the same on everyone's computer)

## Installation Order & Why

```
1. Node.js First
   ↓
   Why: Need it to run npm install
   
2. Docker Second
   ↓
   Why: Need it for PostgreSQL & Redis
   
3. OpenAI API Key Third
   ↓
   Why: Need it for AI generation
   
4. Then install project dependencies
   ↓
   npm install in backend & mobile
   
5. Finally start everything
   ↓
   docker-compose → backend → mobile
```

## File Structure Explained

```
Saylo/
├── backend/              ← Node.js API server
│   ├── src/             ← Your code
│   ├── prisma/          ← Database schema
│   ├── .env             ← YOUR CONFIG (create this!)
│   └── package.json     ← Dependencies list
│
├── mobile/              ← React Native app
│   ├── src/             ← App code
│   ├── App.tsx          ← Entry point
│   └── package.json     ← Dependencies
│
├── docker-compose.yml   ← Starts PostgreSQL & Redis
│
└── Documentation/
    ├── QUICK_START.md      ← Start here! (5 min setup)
    ├── LOCAL_TESTING.md    ← Detailed guide
    ├── GETTING_STARTED.md  ← Full setup + deployment
    └── SETUP_DIAGRAM.md    ← This file!
```

## Common Questions

**Q: Do I need to pay for anything to test locally?**
A: No! OpenAI gives $5 free credits (800 generations). Everything else is free.

**Q: What happens when free credits run out?**
A: You can:
- Add a credit card to OpenAI (pay as you go ~$0.006/generation)
- Or stop testing and deploy for real

**Q: Can I use this without internet?**
A: No, the AI needs OpenAI API (internet). But everything else runs locally.

**Q: Do I need Xcode or Android Studio?**
A: Not for phone testing (use Expo Go app). Only for simulator.

**Q: Can I skip Docker?**
A: Technically yes, but you'd need to install PostgreSQL & Redis manually (harder).

**Q: What's Expo?**
A: A platform that lets you test React Native apps easily without building native code.

**Q: Can I test on my phone and simulator at same time?**
A: Yes! Both can connect to the same backend.

## Next Steps

1. **New to this?** → Start with `QUICK_START.md` (5 minutes)
2. **Want details?** → Read `LOCAL_TESTING.md` (complete guide)
3. **Ready to deploy?** → Follow `DEPLOYMENT.md` (production)

## Still Confused?

Think of it like this:

**Frontend (Mobile App)**
- Like the **menu** at a restaurant
- You see it, interact with it
- Sends your order (request) to kitchen

**Backend (API Server)**
- Like the **kitchen**
- Processes your order
- Calls the chef (OpenAI)
- Serves you the food (reply)

**Database (PostgreSQL)**
- Like the **filing cabinet**
- Remembers everything
- Who ordered what, when

**Cache (Redis)**
- Like **short-term memory**
- Quick checks: "Did they order 5 times today?"
- Forgets after a day

**OpenAI API**
- Like the **head chef**
- Actually creates the dish (reply)
- You pay per dish ($0.006)

**Docker**
- Like **disposable containers**
- Kitchen and filing cabinet run inside them
- Clean, isolated, easy to restart

---

**Ready?** Follow `QUICK_START.md` and you'll have it running in 5 minutes! 🚀
