# Deployment Guide

Complete guide for deploying Saylo to production.

## Option 1: Railway (Recommended for Launch)

### Backend Deployment

1. **Create Railway Account**
   - Sign up at https://railway.app
   - Connect your GitHub repository

2. **Create New Project**
   - Click "New Project"
   - Select "Deploy from GitHub repo"
   - Choose your repository
   - Select the `backend` directory

3. **Add PostgreSQL Database**
   - Click "New" → "Database" → "PostgreSQL"
   - Railway will automatically set `DATABASE_URL`

4. **Add Redis**
   - Click "New" → "Database" → "Redis"
   - Railway will automatically set `REDIS_URL`

5. **Set Environment Variables**
   ```
   NODE_ENV=production
   JWT_SECRET=<generate-random-secret>
   OPENAI_API_KEY=<your-openai-key>
   STRIPE_SECRET_KEY=<your-stripe-key>
   STRIPE_WEBHOOK_SECRET=<your-stripe-webhook-secret>
   REVENUECAT_API_KEY=<your-revenuecat-key>
   ALLOWED_ORIGINS=https://yourdomain.com
   ```

6. **Deploy**
   - Push to main branch
   - Railway automatically deploys
   - Get your deployment URL

7. **Run Migrations**
   - In Railway dashboard, open terminal
   - Run: `npm run prisma:migrate`

### Configure Webhooks

**Stripe:**
1. Go to Stripe Dashboard → Webhooks
2. Add endpoint: `https://your-railway-url.railway.app/api/v1/webhooks/stripe`
3. Select events: `customer.subscription.*`
4. Copy webhook secret to `STRIPE_WEBHOOK_SECRET`

**RevenueCat:**
1. Go to RevenueCat Dashboard → Integrations
2. Add webhook: `https://your-railway-url.railway.app/api/v1/webhooks/revenuecat`
3. Copy API key to `REVENUECAT_API_KEY`

## Option 2: Render

### Backend Deployment

1. **Create Render Account**
   - Sign up at https://render.com

2. **Create PostgreSQL Database**
   - New → PostgreSQL
   - Copy Internal Database URL

3. **Create Redis**
   - New → Redis
   - Copy Internal Redis URL

4. **Create Web Service**
   - New → Web Service
   - Connect GitHub repository
   - Root Directory: `backend`
   - Build Command: `npm install && npm run prisma:generate && npm run build`
   - Start Command: `npm start`

5. **Set Environment Variables** (same as Railway)

6. **Deploy**
   - Render automatically deploys on push

## Option 3: AWS (For Scale)

### Prerequisites

- AWS Account
- AWS CLI configured
- Docker installed
- Terraform (optional)

### Infrastructure Setup

1. **Create RDS PostgreSQL**
   ```bash
   aws rds create-db-instance \
     --db-instance-identifier saylo-prod \
     --db-instance-class db.t3.micro \
     --engine postgres \
     --master-username admin \
     --master-user-password <secure-password> \
     --allocated-storage 20
   ```

2. **Create ElastiCache Redis**
   ```bash
   aws elasticache create-cache-cluster \
     --cache-cluster-id saylo-redis \
     --cache-node-type cache.t3.micro \
     --engine redis \
     --num-cache-nodes 1
   ```

3. **Build and Push Docker Image**
   ```bash
   # Build
   cd backend
   docker build -t saylo-backend .
   
   # Tag for ECR
   docker tag saylo-backend:latest <account-id>.dkr.ecr.us-east-1.amazonaws.com/saylo-backend:latest
   
   # Push to ECR
   aws ecr get-login-password --region us-east-1 | docker login --username AWS --password-stdin <account-id>.dkr.ecr.us-east-1.amazonaws.com
   docker push <account-id>.dkr.ecr.us-east-1.amazonaws.com/saylo-backend:latest
   ```

4. **Create ECS Cluster**
   ```bash
   aws ecs create-cluster --cluster-name saylo-cluster
   ```

5. **Create Task Definition**
   - Use Fargate launch type
   - 512 CPU / 1024 Memory
   - Environment variables from Parameter Store

6. **Create Application Load Balancer**
   - Target group for ECS service
   - Health check: `/health`
   - SSL certificate for HTTPS

7. **Create ECS Service**
   ```bash
   aws ecs create-service \
     --cluster saylo-cluster \
     --service-name saylo-backend \
     --task-definition saylo-backend \
     --desired-count 2 \
     --launch-type FARGATE \
     --load-balancers targetGroupArn=<arn>,containerName=saylo-backend,containerPort=3000
   ```

## Mobile App Deployment

### iOS - App Store

1. **Configure App**
   - Update `app.json` with production values
   - Set bundle identifier
   - Add app icons and splash screens

2. **Build with EAS**
   ```bash
   eas build --platform ios --profile production
   ```

3. **Submit to App Store**
   ```bash
   eas submit --platform ios
   ```

4. **App Store Connect**
   - Fill in app metadata
   - Upload screenshots
   - Set pricing
   - Submit for review

### Android - Google Play

1. **Configure App**
   - Update `app.json`
   - Set package name
   - Add assets

2. **Build with EAS**
   ```bash
   eas build --platform android --profile production
   ```

3. **Submit to Google Play**
   ```bash
   eas submit --platform android
   ```

4. **Play Console**
   - Complete store listing
   - Upload screenshots
   - Set pricing
   - Submit for review

## Environment-Specific Configurations

### Development
```bash
NODE_ENV=development
DATABASE_URL=postgresql://localhost:5432/saylo_dev
REDIS_URL=redis://localhost:6379
```

### Staging
```bash
NODE_ENV=staging
DATABASE_URL=<staging-db-url>
REDIS_URL=<staging-redis-url>
```

### Production
```bash
NODE_ENV=production
DATABASE_URL=<production-db-url>
REDIS_URL=<production-redis-url>
```

## Post-Deployment Checklist

- [ ] SSL certificate configured
- [ ] Domain DNS configured
- [ ] Database migrations run
- [ ] Environment variables set
- [ ] Webhooks configured (Stripe, RevenueCat)
- [ ] Health check endpoint working
- [ ] Rate limiting tested
- [ ] Error tracking configured (Sentry)
- [ ] Monitoring set up
- [ ] Backup strategy in place
- [ ] Mobile app submitted to stores
- [ ] Terms of Service live
- [ ] Privacy Policy live

## Monitoring and Alerts

### Set Up Alerts

**Railway/Render:**
- Enable email notifications
- Set up Slack integration

**AWS:**
```bash
# Create CloudWatch alarms
aws cloudwatch put-metric-alarm \
  --alarm-name saylo-cpu-high \
  --alarm-description "CPU utilization > 80%" \
  --metric-name CPUUtilization \
  --namespace AWS/ECS \
  --statistic Average \
  --period 300 \
  --threshold 80 \
  --comparison-operator GreaterThanThreshold
```

### Logging

All platforms output to stdout. Logs are automatically captured by:
- Railway: Built-in logs
- Render: Built-in logs  
- AWS: CloudWatch Logs

## Rollback Strategy

### Railway/Render
- Use dashboard to redeploy previous version
- Or push previous git commit

### AWS
```bash
# Update service to previous task definition
aws ecs update-service \
  --cluster saylo-cluster \
  --service saylo-backend \
  --task-definition saylo-backend:previous-version
```

## Cost Estimates

### Railway (Launch Phase)
- Starter: $5/month per service
- PostgreSQL: $5/month
- Redis: $5/month
- **Total: ~$20/month**

### AWS (Scale Phase)
- ECS Fargate: ~$30/month (2 tasks)
- RDS t3.micro: ~$15/month
- ElastiCache t3.micro: ~$15/month
- ALB: ~$20/month
- Data transfer: Variable
- **Total: ~$80-100/month base**

## Support

For deployment issues, check logs first:

```bash
# Railway/Render
# Use web dashboard

# AWS
aws logs tail /ecs/saylo-backend --follow

# Local
docker-compose logs -f
```
