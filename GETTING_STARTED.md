# Getting Started with Saylo

## 🎉 Your Complete AI Messaging Assistant is Ready!

All components have been built and are ready to deploy. Follow this guide to get Saylo running.

## What You Have

✅ **Backend API** - Complete Node.js/Express server
✅ **Mobile App** - React Native Expo app for iOS/Android  
✅ **Database Schema** - PostgreSQL with Prisma ORM
✅ **AI Generation** - Two specialized modes (general + dating)
✅ **Authentication** - Device-first with optional account linking
✅ **Subscriptions** - RevenueCat + Stripe integration
✅ **Rate Limiting** - Redis-backed with PostgreSQL fallback
✅ **Documentation** - Complete deployment and architecture docs

## Prerequisites

Before starting, you'll need:

- [ ] Node.js 20+ installed
- [ ] PostgreSQL 14+ (or use Docker)
- [ ] Redis (optional, or use Docker)
- [ ] OpenAI API key ([get one here](https://platform.openai.com/api-keys))
- [ ] Expo account (free) for mobile development
- [ ] Code editor (VS Code recommended)

## Step 1: Local Development Setup (10 minutes)

### A. Start Local Services

```bash
# From project root
cd Saylo
docker-compose up -d
```

This starts PostgreSQL and Redis locally.

### B. Set Up Backend

```bash
cd backend

# Install dependencies
npm install

# Create environment file
cp .env.example .env
```

Edit `.env` and add your OpenAI API key:

```bash
DATABASE_URL=postgresql://saylo:saylo_dev_password@localhost:5432/saylo
REDIS_URL=redis://localhost:6379
OPENAI_API_KEY=sk-your-key-here  # ← Add your key
JWT_SECRET=your-super-secret-jwt-key-change-this
NODE_ENV=development
PORT=3000
```

```bash
# Set up database
npm run prisma:generate
npm run prisma:migrate

# Start backend
npm run dev
```

Backend should now be running on `http://localhost:3000`

### C. Set Up Mobile App

```bash
# In a new terminal
cd mobile

# Install dependencies
npm install

# Start Expo
npm start
```

Expo will open. You can:
- Press `i` for iOS simulator (requires Xcode)
- Press `a` for Android emulator (requires Android Studio)
- Scan QR code with Expo Go app on your phone

## Step 2: Test the App (5 minutes)

1. Open the app in simulator or on your phone
2. The app will automatically register your device
3. Try generating a reply:
   - Paste a message
   - Select context (Dating/Conflict)
   - Select intent (Calm/Flirty/etc.)
   - View AI-generated replies
4. Test the dating mode for specialized dating app replies

## Step 3: Deploy Backend (20 minutes)

### Option A: Railway (Recommended)

1. **Sign up at [railway.app](https://railway.app)**

2. **Create New Project**
   - Click "New Project"
   - Select "Deploy from GitHub repo"
   - Choose your Saylo repository
   - Root directory: `backend`

3. **Add Database**
   - Click "New" → "Database" → "PostgreSQL"
   - Railway automatically sets `DATABASE_URL`

4. **Add Redis**
   - Click "New" → "Database" → "Redis"
   - Railway automatically sets `REDIS_URL`

5. **Set Environment Variables**
   
   In Railway dashboard, add these variables:
   ```
   NODE_ENV=production
   JWT_SECRET=<generate a strong random string>
   OPENAI_API_KEY=<your openai key>
   ALLOWED_ORIGINS=*
   ```

6. **Deploy**
   - Push to GitHub main branch
   - Railway automatically deploys
   - Copy your deployment URL (e.g., `https://saylo-backend.railway.app`)

7. **Run Database Migrations**
   - In Railway, open your backend service
   - Go to "Settings" → "Deploy"
   - Under "Custom Start Command", temporarily set: `npm run prisma:migrate && npm start`
   - Trigger a redeploy
   - After migration completes, change back to just `npm start`

### Option B: Render

1. **Sign up at [render.com](https://render.com)**

2. **Create PostgreSQL Database**
   - New → PostgreSQL
   - Copy Internal Database URL

3. **Create Redis**
   - New → Redis
   - Copy Internal Redis URL

4. **Create Web Service**
   - New → Web Service
   - Connect your GitHub repository
   - Settings:
     - Root Directory: `backend`
     - Build Command: `npm install && npm run prisma:generate && npm run build`
     - Start Command: `npm start`

5. **Set Environment Variables**
   ```
   DATABASE_URL=<postgres url>
   REDIS_URL=<redis url>
   NODE_ENV=production
   JWT_SECRET=<strong secret>
   OPENAI_API_KEY=<your key>
   ALLOWED_ORIGINS=*
   ```

6. **Deploy**
   - Click "Create Web Service"
   - Copy your deployment URL

## Step 4: Connect Mobile to Backend

Update mobile app to use your deployed backend:

```typescript
// mobile/src/config/environment.ts
const ENV = {
  dev: {
    apiUrl: 'http://localhost:3000/api/v1',  // Local
  },
  prod: {
    apiUrl: 'https://your-railway-url.railway.app/api/v1',  // ← Your URL
  },
};
```

## Step 5: Set Up Payments (Optional, for Premium Features)

### A. RevenueCat Setup

1. **Create account at [revenuecat.com](https://www.revenuecat.com)**

2. **Create a new app**
   - iOS bundle ID: `com.saylo.app` (or your chosen ID)
   - Android package: `com.saylo.app`

3. **Configure products**
   - Create products: `premium_monthly`, `unlimited_monthly`
   - Set pricing: $9.99 and $19.99

4. **Get API keys**
   - Copy public iOS key
   - Copy public Android key
   - Copy webhook URL

5. **Update mobile app**
   ```typescript
   // mobile/src/services/revenuecat.service.ts
   const REVENUECAT_API_KEY_IOS = 'your_ios_key';
   const REVENUECAT_API_KEY_ANDROID = 'your_android_key';
   ```

6. **Configure webhook**
   - In RevenueCat: Settings → Integrations → Webhooks
   - URL: `https://your-backend-url/api/v1/webhooks/revenuecat`
   - Add to backend environment: `REVENUECAT_API_KEY=<your_api_key>`

### B. Stripe Setup (Optional, for Web)

1. **Create account at [stripe.com](https://stripe.com)**

2. **Get API keys**
   - Dashboard → Developers → API keys
   - Copy Secret key

3. **Create products**
   - Products → Add product
   - Premium: $9.99/month
   - Unlimited: $19.99/month

4. **Set up webhook**
   - Developers → Webhooks → Add endpoint
   - URL: `https://your-backend-url/api/v1/webhooks/stripe`
   - Events: `customer.subscription.*`
   - Copy webhook signing secret

5. **Update backend environment**
   ```bash
   STRIPE_SECRET_KEY=sk_test_...
   STRIPE_WEBHOOK_SECRET=whsec_...
   ```

## Step 6: Submit to App Stores

### iOS App Store

1. **Install EAS CLI**
   ```bash
   npm install -g eas-cli
   ```

2. **Configure EAS**
   ```bash
   cd mobile
   eas build:configure
   ```

3. **Build for iOS**
   ```bash
   eas build --platform ios
   ```

4. **Submit**
   ```bash
   eas submit --platform ios
   ```

5. **App Store Connect**
   - Fill in app information
   - Add screenshots
   - Set pricing
   - Submit for review

### Android Google Play

1. **Build for Android**
   ```bash
   eas build --platform android
   ```

2. **Submit**
   ```bash
   eas submit --platform android
   ```

3. **Play Console**
   - Complete store listing
   - Add screenshots
   - Set pricing
   - Submit for review

## Quick Commands Reference

### Backend
```bash
npm run dev          # Development mode
npm run build        # Build for production
npm start            # Start production server
npm run prisma:studio  # Database UI
```

### Mobile
```bash
npm start            # Start Expo dev server
npm run ios          # Run iOS simulator
npm run android      # Run Android emulator
eas build            # Build for app stores
```

### Database
```bash
docker-compose up -d        # Start PostgreSQL + Redis
docker-compose down         # Stop services
docker-compose logs -f      # View logs
```

## Troubleshooting

### Backend won't start
- Check PostgreSQL is running: `docker-compose ps`
- Check environment variables are set
- Check OpenAI API key is valid
- View logs: `npm run dev`

### Mobile can't connect to backend
- Check backend is running
- Update `apiUrl` in `mobile/src/config/environment.ts`
- For physical device, use your computer's IP address
- Check firewall settings

### Database migration errors
- Delete migrations: `rm -rf backend/prisma/migrations`
- Recreate: `npm run prisma:migrate`
- Or reset: `npx prisma migrate reset`

### OpenAI errors
- Check API key is valid
- Check you have credits
- Check rate limits
- View logs for detailed error

## Next Steps

1. ✅ **Test thoroughly** - Try all features locally
2. ✅ **Deploy backend** - Get it live on Railway/Render
3. ✅ **Set up payments** - Configure RevenueCat and Stripe
4. ✅ **Submit apps** - Get on App Store and Play Store
5. ✅ **Monitor** - Watch logs and metrics
6. ✅ **Iterate** - Improve based on user feedback

## Need Help?

- Check `README.md` for detailed documentation
- Check `ARCHITECTURE.md` for system design
- Check `DEPLOYMENT.md` for deployment guides
- Check `CONTRIBUTING.md` for development guidelines

## Cost Estimates

### Development (Free)
- Local development: Free
- Expo: Free
- GitHub: Free

### Production (Minimal)
- Railway: ~$15-20/month
- OpenAI API: ~$0.01-0.03 per generation
- RevenueCat: Free up to $2.5k MRR
- Domain: ~$10/year (optional)

**Total: ~$20-30/month to start**

## What's Next?

Your complete AI messaging assistant is ready to launch! The system includes:

- ✅ Production-ready backend
- ✅ Beautiful mobile app
- ✅ Two specialized AI modes
- ✅ Subscription system
- ✅ Rate limiting
- ✅ Complete documentation

**You're ready to go live!** 🚀

Follow the steps above, and you'll have Saylo running in production within an hour.

Good luck with your launch!
