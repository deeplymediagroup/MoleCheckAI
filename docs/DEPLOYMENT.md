# Deployment Guide: MoleCheck AI

This guide covers deploying the MoleCheck AI application to production.

---

## 🎯 Deployment Overview

The application consists of two main components:
1. **Backend API** (Node.js + Express + PostgreSQL)
2. **Mobile App** (React Native + Expo)

---

## 📦 Backend Deployment

### Option 1: Railway (Recommended for Beginners)

**Railway** provides simple deployment with PostgreSQL included.

1. **Sign up** at [railway.app](https://railway.app)

2. **Install Railway CLI:**
   ```bash
   npm install -g @railway/cli
   railway login
   ```

3. **Initialize project:**
   ```bash
   cd backend
   railway init
   ```

4. **Add PostgreSQL:**
   ```bash
   railway add
   # Select: PostgreSQL
   ```

5. **Set environment variables:**
   ```bash
   railway variables set JWT_SECRET=your-super-secret-key
   railway variables set NODE_ENV=production
   # DATABASE_URL is auto-set by Railway
   ```

6. **Deploy:**
   ```bash
   railway up
   ```

7. **Run database migrations:**
   ```bash
   railway run npx prisma db push
   ```

8. **Get your API URL:**
   ```bash
   railway domain
   # Example: https://your-app.up.railway.app
   ```

---

### Option 2: Render

**Render** offers free tier with PostgreSQL.

1. **Sign up** at [render.com](https://render.com)

2. **Create PostgreSQL Database:**
   - Dashboard → New → PostgreSQL
   - Copy the **Internal Database URL**

3. **Create Web Service:**
   - Dashboard → New → Web Service
   - Connect your GitHub repo
   - Settings:
     - **Build Command:** `cd backend && npm install && npx prisma generate`
     - **Start Command:** `cd backend && npm run build && npm start`
     - **Environment:**
       - `DATABASE_URL` = [your database URL]
       - `JWT_SECRET` = [generate strong secret]
       - `NODE_ENV` = `production`
       - `PORT` = `10000` (Render default)

4. **Deploy:**
   - Click "Create Web Service"
   - Render auto-deploys on git push

5. **Run migrations:**
   - Shell tab → `npx prisma db push`

---

### Option 3: AWS (Production Scale)

**AWS** provides full control and scalability.

**Services needed:**
- **Elastic Beanstalk** or **ECS** for backend
- **RDS PostgreSQL** for database
- **S3** for photo storage
- **CloudFront** for CDN
- **Secrets Manager** for secrets

**Deployment steps:**

1. **Set up RDS PostgreSQL:**
   ```bash
   aws rds create-db-instance \
     --db-instance-identifier molecheck-db \
     --db-instance-class db.t3.micro \
     --engine postgres \
     --master-username admin \
     --master-user-password [SECURE_PASSWORD] \
     --allocated-storage 20
   ```

2. **Create S3 bucket:**
   ```bash
   aws s3 mb s3://molecheck-ai-uploads
   aws s3api put-bucket-cors --bucket molecheck-ai-uploads --cors-configuration file://cors.json
   ```

3. **Deploy with Elastic Beanstalk:**
   ```bash
   cd backend
   eb init -p node.js-18 molecheck-api
   eb create molecheck-production
   eb setenv DATABASE_URL="[RDS_URL]" JWT_SECRET="[SECRET]"
   eb deploy
   ```

4. **Set up CloudWatch** for logging and monitoring.

---

### Environment Variables (Backend)

Required for all deployments:

```bash
# Database
DATABASE_URL="postgresql://user:password@host:5432/molecheck_ai"

# Server
PORT=3000
NODE_ENV=production

# JWT
JWT_SECRET=generate-a-strong-random-secret-here
JWT_EXPIRES_IN=7d

# Storage (S3 or compatible)
STORAGE_ENDPOINT=https://s3.amazonaws.com
STORAGE_REGION=us-east-1
STORAGE_BUCKET=molecheck-ai-uploads
STORAGE_ACCESS_KEY=your-access-key
STORAGE_SECRET_KEY=your-secret-key
STORAGE_PUBLIC_URL=https://your-bucket.s3.amazonaws.com

# CORS
CORS_ORIGIN=https://your-mobile-app-domain.com,exp://your-expo-url
```

**Generate strong JWT secret:**
```bash
node -e "console.log(require('crypto').randomBytes(64).toString('hex'))"
```

---

### Database Setup

After deployment, initialize the database:

```bash
# Using Railway
railway run npx prisma db push

# Using Render
# Use Shell tab in Render dashboard
npx prisma db push

# Using SSH to server
ssh your-server
cd backend
npx prisma db push
```

---

## 📱 Mobile App Deployment

### Prerequisites

1. **Apple Developer Account** ($99/year) for iOS
2. **Google Play Developer Account** ($25 one-time) for Android
3. **Expo Account** (free)

---

### Step 1: Configure Expo

Update `mobile/app.json`:

```json
{
  "expo": {
    "name": "MoleCheck AI",
    "slug": "molecheck-ai",
    "version": "1.0.0",
    "ios": {
      "bundleIdentifier": "com.yourdomain.molecheckai",
      "buildNumber": "1"
    },
    "android": {
      "package": "com.yourdomain.molecheckai",
      "versionCode": 1
    }
  }
}
```

Update API URL in `mobile/src/constants/index.ts`:

```typescript
export const API_CONFIG = {
  baseURL: 'https://your-backend-api.com',
  timeout: 30000,
};
```

---

### Step 2: Build for iOS

**Using EAS Build (Recommended):**

```bash
cd mobile

# Install EAS CLI
npm install -g eas-cli

# Login to Expo
eas login

# Configure project
eas build:configure

# Build for iOS
eas build --platform ios

# For App Store submission
eas build --platform ios --profile production
```

**Manual build:**

```bash
# Generate iOS project
npx expo prebuild --platform ios

# Open in Xcode
open ios/MoleCheckAI.xcworkspace

# In Xcode:
# 1. Set signing team
# 2. Set bundle identifier
# 3. Archive → Distribute to App Store
```

---

### Step 3: Build for Android

**Using EAS Build (Recommended):**

```bash
cd mobile

# Build AAB for Play Store
eas build --platform android

# For Play Store submission
eas build --platform android --profile production
```

**Manual build:**

```bash
# Generate Android project
npx expo prebuild --platform android

# Build release APK/AAB
cd android
./gradlew bundleRelease

# Output: android/app/build/outputs/bundle/release/app-release.aab
```

---

### Step 4: Submit to App Stores

**iOS - App Store:**

1. **App Store Connect:**
   - Create new app at [appstoreconnect.apple.com](https://appstoreconnect.apple.com)
   - Fill in app metadata (description, screenshots, privacy policy)
   - Upload build using Xcode or Transporter

2. **Submit for Review:**
   - Complete all required info
   - Submit for App Review
   - Wait 24-48 hours for approval

**Android - Google Play:**

1. **Google Play Console:**
   - Create app at [play.google.com/console](https://play.google.com/console)
   - Upload AAB file
   - Fill in store listing (description, screenshots)
   - Complete content rating questionnaire

2. **Release:**
   - Start with Internal Testing
   - Then Closed Beta
   - Finally Production release
   - First review takes 1-7 days

---

### Step 5: Over-The-Air (OTA) Updates

**Expo Updates** allow you to push JavaScript/asset updates without app store review:

```bash
cd mobile

# Configure Updates
eas update:configure

# Publish update
eas update --branch production --message "Bug fixes and improvements"
```

Updates are automatically downloaded by users.

**Note:** OTA updates only work for JS code changes, not native code.

---

## 🔒 Security Checklist

Before going live:

### Backend
- [ ] Use HTTPS/TLS (SSL certificate)
- [ ] Set strong `JWT_SECRET` (64+ random characters)
- [ ] Enable CORS only for your mobile app domains
- [ ] Set up rate limiting (e.g., `express-rate-limit`)
- [ ] Enable request logging
- [ ] Set up error monitoring (Sentry, LogRocket)
- [ ] Configure firewall rules
- [ ] Regular security updates (`npm audit`)
- [ ] Database backups enabled
- [ ] Environment variables never committed to git

### Mobile
- [ ] Update `API_CONFIG.baseURL` to production URL
- [ ] Remove any console.logs with sensitive data
- [ ] Enable ProGuard/R8 (Android) for code obfuscation
- [ ] Test on real devices (iOS + Android)
- [ ] Verify camera permissions work
- [ ] Test offline behavior
- [ ] Set up crash reporting (Sentry)
- [ ] Test payment flows (if using real payments)

---

## 📊 Monitoring & Analytics

### Backend Monitoring

**Option 1: Sentry (Recommended)**

```bash
npm install @sentry/node
```

```typescript
// backend/src/index.ts
import * as Sentry from '@sentry/node';

Sentry.init({
  dsn: process.env.SENTRY_DSN,
  environment: process.env.NODE_ENV,
});
```

**Option 2: LogRocket**

For full session replay and debugging.

### Mobile Analytics

**Expo Analytics:**

```bash
npm install expo-analytics
```

**Firebase Analytics:**

```bash
expo install @react-native-firebase/analytics
```

**Mixpanel or Amplitude** for user behavior tracking.

---

## 🔄 CI/CD Pipeline

### GitHub Actions Example

Create `.github/workflows/deploy.yml`:

```yaml
name: Deploy

on:
  push:
    branches: [main]

jobs:
  deploy-backend:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - uses: actions/setup-node@v3
        with:
          node-version: '18'
      - name: Install dependencies
        run: cd backend && npm install
      - name: Run tests
        run: cd backend && npm test
      - name: Deploy to Railway
        run: |
          npm install -g @railway/cli
          railway up
        env:
          RAILWAY_TOKEN: ${{ secrets.RAILWAY_TOKEN }}

  deploy-mobile:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - uses: actions/setup-node@v3
      - name: Install dependencies
        run: cd mobile && npm install
      - name: Publish update
        run: |
          npm install -g eas-cli
          cd mobile && eas update --branch production
        env:
          EXPO_TOKEN: ${{ secrets.EXPO_TOKEN }}
```

---

## 💾 Database Backups

### Automated Backups

**Railway / Render:** Automatic daily backups included.

**AWS RDS:**

```bash
aws rds create-db-snapshot \
  --db-instance-identifier molecheck-db \
  --db-snapshot-identifier molecheck-backup-$(date +%Y%m%d)
```

Set up automated snapshots in RDS settings.

**Manual Backup:**

```bash
pg_dump $DATABASE_URL > backup-$(date +%Y%m%d).sql
```

---

## 🚨 Disaster Recovery

### Backup Strategy

1. **Daily database backups** (retained 30 days)
2. **Weekly full backups** (retained 90 days)
3. **S3 photo backups** (versioning enabled)
4. **Code in version control** (GitHub)
5. **Secrets in secure vault** (1Password, AWS Secrets Manager)

### Recovery Steps

1. **Database failure:**
   ```bash
   # Restore from latest backup
   psql $DATABASE_URL < backup-latest.sql
   ```

2. **Server failure:**
   - Redeploy from git
   - Restore database
   - Update DNS if needed

3. **Data breach:**
   - Rotate all secrets
   - Force user password resets
   - Notify affected users
   - File required regulatory reports

---

## 📈 Scaling Considerations

### Backend Scaling

**Horizontal Scaling:**
- Use load balancer (AWS ALB, Railway autoscaling)
- Stateless API design (JWT auth)
- Database connection pooling (Prisma already does this)
- Read replicas for database

**Caching:**
- Redis for session storage
- CDN for static assets (CloudFront, Cloudflare)
- API response caching

**Performance:**
- Database indexing (see Prisma schema)
- Image compression/resizing
- Pagination for large datasets
- Background jobs (Bull, BullMQ)

### Cost Optimization

**Free Tier Options:**
- **Backend:** Render (free tier), Railway (trial)
- **Database:** Supabase (500MB free), Neon (free tier)
- **Storage:** Cloudflare R2 (10GB free)
- **Mobile:** Expo (free for OTA updates)

**Paid Scaling:**
- Start small: $10-20/month
- Scale based on users:
  - 1-1000 users: $20-50/month
  - 1000-10000 users: $100-300/month
  - 10000+ users: $500+/month

---

## ✅ Pre-Launch Checklist

### Legal & Compliance
- [ ] Privacy Policy published
- [ ] Terms of Service published
- [ ] Medical disclaimers visible
- [ ] HIPAA compliance (if USA)
- [ ] GDPR compliance (if EU)
- [ ] Data retention policy
- [ ] Cookie policy (if web)

### Technical
- [ ] SSL certificate installed
- [ ] Database backups automated
- [ ] Error monitoring configured
- [ ] Analytics configured
- [ ] Rate limiting enabled
- [ ] Security headers set
- [ ] CORS properly configured

### App Stores
- [ ] Screenshots prepared (all required sizes)
- [ ] App description written
- [ ] Keywords optimized
- [ ] Privacy policy URL added
- [ ] Support URL added
- [ ] Content rating completed
- [ ] Beta testing completed

### User Experience
- [ ] Tested on iOS devices
- [ ] Tested on Android devices
- [ ] Tested on different network speeds
- [ ] Offline mode tested
- [ ] Push notifications tested
- [ ] Payment flow tested

---

## 🎉 Launch Strategy

### Soft Launch
1. **Internal beta** (friends/family) - 1-2 weeks
2. **Private beta** (TestFlight/Play Store beta) - 2-4 weeks
3. **Invite-only launch** - Fix critical bugs
4. **Public launch**

### Marketing
- Product Hunt launch
- Social media announcement
- Blog post
- Email to beta users
- App store optimization (ASO)
- Consider PR for health tech publications

---

## 📞 Support

### Post-Launch Support Plan

1. **Bug reporting:**
   - In-app feedback form
   - Email: support@molecheckai.com
   - GitHub Issues (public bugs)

2. **Response times:**
   - Critical (app crash): 4 hours
   - High (feature broken): 24 hours
   - Medium (minor bug): 3 days
   - Low (enhancement): As capacity allows

3. **Communication:**
   - Status page (status.molecheckai.com)
   - Twitter/X for updates
   - Email for critical issues

---

## 🔮 Future Enhancements

Post-launch roadmap:

1. **Phase 1 (Months 1-3):**
   - Bug fixes from launch
   - Performance optimization
   - User feedback implementation

2. **Phase 2 (Months 4-6):**
   - 3D body mapping (AR)
   - Improved comparison tools
   - AI model improvements (with medical validation)

3. **Phase 3 (Months 7-12):**
   - Telemedicine integration
   - Insurance partnerships
   - Clinical trials for AI validation

---

**🎊 Ready to deploy! Good luck with your launch!**

Need help? Create an issue on GitHub or reach out to the team.
