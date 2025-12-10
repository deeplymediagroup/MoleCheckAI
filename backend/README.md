# MoleCheck AI - Backend API

Node.js + TypeScript backend for MoleCheck AI skin tracking application.

## 🚀 Quick Start

```bash
# Install dependencies
npm install

# Set up environment variables
cp .env.example .env
# Edit .env with your database URL and secrets

# Set up database
npm run prisma:push

# Generate Prisma client
npm run prisma:generate

# Start development server
npm run dev

# Build for production
npm run build

# Start production server
npm start
```

Server runs on `http://localhost:3000` (default)

## 📋 Environment Variables

Required variables in `.env`:

```bash
DATABASE_URL="postgresql://user:password@localhost:5432/molecheck_ai"
PORT=3000
NODE_ENV=development
JWT_SECRET=your-super-secret-jwt-key
JWT_EXPIRES_IN=7d
STORAGE_ENDPOINT=https://s3.amazonaws.com
STORAGE_REGION=us-east-1
STORAGE_BUCKET=molecheck-ai-uploads
STORAGE_ACCESS_KEY=your-access-key
STORAGE_SECRET_KEY=your-secret-key
STORAGE_PUBLIC_URL=https://your-bucket.s3.amazonaws.com
CORS_ORIGIN=http://localhost:19006
```

## 🗂️ Project Structure

```
backend/
├── src/
│   ├── controllers/       # Route handlers
│   │   ├── auth.controller.ts
│   │   ├── profiles.controller.ts
│   │   ├── lesions.controller.ts
│   │   ├── reminders.controller.ts
│   │   ├── reports.controller.ts
│   │   └── subscription.controller.ts
│   ├── middleware/        # Auth, validation
│   │   └── auth.middleware.ts
│   ├── routes/            # API routes
│   │   ├── auth.routes.ts
│   │   ├── profiles.routes.ts
│   │   ├── lesions.routes.ts
│   │   ├── reminders.routes.ts
│   │   ├── reports.routes.ts
│   │   └── subscription.routes.ts
│   ├── services/          # Business logic
│   │   ├── ai-risk.service.ts      # AI stub
│   │   └── storage.service.ts      # S3 stub
│   ├── types/             # TypeScript types
│   ├── config/            # Configuration
│   ├── utils/             # Utilities
│   └── index.ts           # Server entry point
├── prisma/
│   └── schema.prisma      # Database schema
└── package.json
```

## 🔌 API Endpoints

### Authentication
- `POST /auth/register` - Create user account
- `POST /auth/login` - Login
- `GET /auth/me` - Get current user (protected)

### Profiles
- `GET /profiles` - Get all profiles (protected)
- `POST /profiles` - Create profile (protected)
- `PATCH /profiles/:id` - Update profile (protected)

### Lesions
- `GET /lesions?profileId=...` - Get lesions (protected)
- `POST /lesions` - Create lesion (protected)
- `GET /lesions/:id` - Get lesion detail (protected)
- `DELETE /lesions/:id` - Delete lesion (protected)
- `POST /lesions/:id/photos` - Upload photo (protected, multipart)
- `GET /lesions/:id/photos` - Get photos (protected)
- `GET /lesions/:id/photos/:photoId` - Get photo detail (protected)

### Reminders
- `GET /reminders` - Get reminders (protected)
- `POST /reminders` - Create reminder (protected)
- `PATCH /reminders/:id` - Update reminder (protected)
- `DELETE /reminders/:id` - Delete reminder (protected)

### Reports (Premium)
- `POST /reports/:profileId` - Generate report (protected, premium)
- `GET /reports/:id` - Get report (protected)
- `GET /reports` - List reports (protected)

### Subscription
- `GET /subscription/status` - Get status (protected)
- `POST /subscription/upgrade` - Upgrade (protected, MOCK)
- `POST /subscription/cancel` - Cancel (protected, MOCK)

## 🗄️ Database Schema

Using Prisma ORM with PostgreSQL.

Models:
- `User` - User accounts
- `Profile` - User profiles (self or family)
- `Lesion` - Tracked moles/skin areas
- `LesionPhoto` - Photos with AI results
- `Reminder` - Check-up reminders
- `DoctorReport` - Generated reports

See `prisma/schema.prisma` for full schema.

### Database Commands

```bash
# Generate Prisma client after schema changes
npm run prisma:generate

# Push schema to database (development)
npm run prisma:push

# Create migration (production)
npm run prisma:migrate

# Open Prisma Studio (GUI)
npm run prisma:studio

# Reset database (⚠️ deletes all data)
npx prisma migrate reset
```

## 🔐 Authentication

JWT-based authentication:
- Passwords hashed with bcrypt
- JWT tokens expire after 7 days (configurable)
- Protected routes use `authenticate` middleware
- Premium routes use `requirePremium` middleware

## 📦 Storage Service

Current implementation: **LOCAL FILESYSTEM STUB**

For production, implement S3 upload in `src/services/storage.service.ts`:
- AWS S3
- Supabase Storage
- Cloudflare R2
- Any S3-compatible service

## 🤖 AI Risk Service

Current implementation: **MOCK/STUB with randomization**

⚠️ **DO NOT USE IN PRODUCTION FOR MEDICAL DECISIONS**

Replace stub in `src/services/ai-risk.service.ts` with:
- Validated medical AI model
- Regulatory compliance (FDA, CE marking)
- Clinical validation
- Proper error handling

## 🧪 Testing

```bash
# Run tests (TODO: implement tests)
npm test

# Run tests in watch mode
npm test:watch

# Coverage report
npm test:coverage
```

Recommended testing stack:
- Jest for unit tests
- Supertest for API integration tests
- Test database setup with Prisma

## 🚀 Deployment

See main [DEPLOYMENT.md](../docs/DEPLOYMENT.md) for full guide.

Quick deploy options:
- **Railway:** `railway up`
- **Render:** Connect GitHub repo
- **AWS:** Use Elastic Beanstalk or ECS

## 📊 Monitoring

Add monitoring service:
- Sentry for error tracking
- LogRocket for session replay
- Datadog/New Relic for APM
- CloudWatch for AWS deployments

## 🔒 Security

- CORS configured for mobile app only
- JWT tokens in Authorization header
- Password hashing with bcrypt
- Input validation on all endpoints
- Rate limiting (TODO: implement)
- SQL injection protection (Prisma)

## 📝 License

See main project README.md
