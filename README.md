# MoleCheck AI: Skin Scanner

> Your structured, AI-assisted way to track moles and skin changes over time – so you don't have to rely on memory.

**⚠️ IMPORTANT MEDICAL DISCLAIMER**

This application is for **informational and educational purposes only**. It does NOT provide medical diagnosis, treatment, or professional medical advice. The AI risk assessment is a demonstration stub and must not be used for actual medical decisions.

Always consult with a qualified healthcare professional or dermatologist for:
- Professional skin examination
- Medical diagnosis
- Treatment recommendations
- Any health concerns

---

## 📋 Project Overview

**MoleCheck AI** is a mobile application designed to help users track moles and skin changes over time through:

- 📸 Structured photo tracking with timestamps
- 🤖 AI-assisted risk hints (ABCDE rule indicators)
- 📅 Reminder system for regular self-checks
- 📊 Side-by-side photo comparisons over time
- 📄 Doctor report export functionality
- 👥 Family member tracking (Premium)

### Target Users

1. **Post-diagnosis / High-risk users** - Recently had skin cancer removed, need structured monitoring
2. **Clinically high-risk** - Many moles, fair skin, family history, sun exposure
3. **Proactive health managers** - Want clean data, graphs, reminders, modern UX

---

## 🏗️ Architecture

This is a **full-stack mobile application** consisting of:

### Backend (`/backend`)
- **Runtime:** Node.js with TypeScript
- **Framework:** Express.js
- **Database:** PostgreSQL with Prisma ORM
- **Storage:** S3-compatible (stub implementation)
- **Auth:** JWT-based authentication
- **AI Service:** Stub implementation (mock risk assessment)

### Mobile App (`/mobile`)
- **Framework:** React Native with Expo
- **Language:** TypeScript
- **Navigation:** React Navigation (Bottom Tabs + Stacks)
- **State:** Zustand
- **Platform:** iOS + Android (cross-platform)

---

## 🚀 Quick Start

### Prerequisites

- **Node.js** 18+ and npm
- **PostgreSQL** 14+ database
- **Expo CLI** (for mobile development)
- **iOS Simulator** (Mac) or **Android Emulator** (or physical device)

### 1. Backend Setup

```bash
cd backend

# Install dependencies
npm install

# Set up environment variables
cp .env.example .env
# Edit .env with your database URL and secrets

# Set up database
npm run prisma:push

# Start development server
npm run dev
```

Backend runs on `http://localhost:3000`

### 2. Mobile App Setup

```bash
cd mobile

# Install dependencies
npm install

# Update API URL in src/constants/index.ts if needed

# Start Expo development server
npm start

# Then press:
# - 'i' for iOS simulator
# - 'a' for Android emulator
# - Scan QR code with Expo Go app on physical device
```

---

## 📱 Features

### Free Tier
- Track **1 mole** with unlimited photos
- AI risk hints based on ABCDE rule
- Monthly/quarterly reminders
- Basic educational content

### Premium Tier ($9.99/month or $59.99/year)
- **Unlimited** mole tracking
- Full-body scan sessions
- Side-by-side photo comparisons
- Doctor report export (PDF/JSON)
- Family member tracking
- Priority support

---

## 🗂️ Project Structure

```
MoleCheckAI/
├── backend/                 # Node.js + Express backend
│   ├── src/
│   │   ├── controllers/     # Route handlers
│   │   ├── middleware/      # Auth, validation
│   │   ├── routes/          # API routes
│   │   ├── services/        # Business logic (AI, storage)
│   │   ├── types/           # TypeScript types
│   │   ├── config/          # Configuration
│   │   └── index.ts         # Server entry point
│   ├── prisma/
│   │   └── schema.prisma    # Database schema
│   ├── package.json
│   └── tsconfig.json
│
├── mobile/                  # React Native + Expo app
│   ├── src/
│   │   ├── components/      # Reusable UI components
│   │   ├── constants/       # Colors, spacing, config
│   │   ├── navigation/      # Navigation setup
│   │   ├── screens/         # App screens
│   │   ├── services/        # API client
│   │   ├── store/           # Zustand state management
│   │   └── types/           # TypeScript types
│   ├── App.tsx              # App entry point
│   ├── app.json             # Expo configuration
│   ├── package.json
│   └── tsconfig.json
│
├── docs/                    # Documentation
│   ├── DEPLOYMENT.md        # Deployment guide
│   └── API.md               # API documentation
│
└── README.md                # This file
```

---

## 🔌 API Endpoints

### Authentication
- `POST /auth/register` - Create new user account
- `POST /auth/login` - Login with email/password
- `GET /auth/me` - Get current user info (requires auth)

### Profiles
- `GET /profiles` - Get all profiles for user
- `POST /profiles` - Create new profile (family member)
- `PATCH /profiles/:id` - Update profile

### Lesions
- `GET /lesions?profileId=...` - Get all lesions for profile
- `POST /lesions` - Create new lesion to track
- `GET /lesions/:id` - Get lesion details
- `DELETE /lesions/:id` - Delete lesion
- `POST /lesions/:id/photos` - Upload photo (multipart/form-data)
- `GET /lesions/:id/photos` - Get photo timeline
- `GET /lesions/:id/photos/:photoId` - Get photo details

### Reminders
- `GET /reminders` - Get all reminders
- `POST /reminders` - Create new reminder
- `PATCH /reminders/:id` - Update reminder
- `DELETE /reminders/:id` - Delete reminder

### Reports (Premium)
- `POST /reports/:profileId` - Generate doctor report
- `GET /reports/:id` - Get generated report
- `GET /reports` - List all reports

### Subscription
- `GET /subscription/status` - Get subscription status
- `POST /subscription/upgrade` - Upgrade to Premium (MOCK)
- `POST /subscription/cancel` - Cancel subscription (MOCK)

See `docs/API.md` for detailed API documentation.

---

## 🎨 Design System

### Brand Colors
- **Primary Blue:** `#346EBF`
- **Accent Peach:** `#FFB58A`
- **Accent Coral:** `#FF5A5F`
- **Background:** `#F9F9FB` (warm off-white)

### Risk Level Colors
- **Low:** Green `#34C759`
- **Monitor:** Orange `#FF9500`
- **See Dermatologist:** Red `#FF3B30`

### Design Principles
- Large rounded corners (24px+)
- Soft shadows
- High contrast, accessible text
- Big tap targets for all ages
- Clean, modern 2026-level UI

---

## 🧪 AI Risk Assessment (STUB)

**CRITICAL: The current AI implementation is a MOCK/STUB for demonstration only.**

Location: `backend/src/services/ai-risk.service.ts`

The stub:
- Uses randomization and simple heuristics
- Returns mock ABCDE flags
- Generates risk levels: `low`, `monitor`, `see_dermatologist`
- **Must NOT be used for real medical decisions**

### Production Requirements

To replace the stub with a real AI model:

1. **Obtain validated medical AI model** (trained on dermatology datasets)
2. **Regulatory compliance:**
   - FDA 510(k) clearance (USA)
   - CE marking (Europe)
   - Other regional medical device regulations
3. **Implement proper preprocessing** (image quality checks, normalization)
4. **Add confidence scores** and uncertainty quantification
5. **Clinical validation** with dermatologists
6. **Comprehensive testing** and audit trail
7. **Professional liability insurance**

---

## 🔐 Security & Privacy

### Current Implementation
- JWT-based authentication
- Password hashing with bcrypt
- CORS protection
- Input validation
- Secure token storage (expo-secure-store)

### Production Recommendations
1. **Encryption at rest** for photos and personal data
2. **HTTPS/TLS** for all communications
3. **Rate limiting** to prevent abuse
4. **2FA** option for accounts
5. **HIPAA compliance** (if operating in USA)
6. **GDPR compliance** (if operating in EU)
7. **Regular security audits**
8. **Data retention policies**
9. **Right to deletion** (user data export/delete)

### Privacy Commitment
- Photos never sold to third parties
- No AI training on user data without explicit consent
- Transparent data usage policies
- User owns their data

---

## 💳 Monetization

### Freemium Model

**Free Tier:**
- 1 mole tracking
- Basic AI hints
- Reminders

**Premium Tier:**
- **Monthly:** $9.99/month
- **Yearly:** $59.99/year (50% savings)

### Payment Integration (TO DO)

Current implementation uses **MOCK** endpoints. For production:

**iOS:** Apple In-App Purchase (IAP)
```typescript
// Use expo-in-app-purchases or react-native-iap
import * as InAppPurchases from 'expo-in-app-purchases';
```

**Android:** Google Play Billing
```typescript
// Use expo-in-app-purchases or react-native-iap
```

**Web/Alternative:** Stripe
```typescript
// Stripe SDK for one-time or subscription payments
```

See `backend/src/controllers/subscription.controller.ts` for integration points.

---

## 📦 Deployment

See **[docs/DEPLOYMENT.md](docs/DEPLOYMENT.md)** for detailed deployment instructions covering:

- Backend deployment (Railway, Render, AWS, etc.)
- Database hosting (Supabase, Neon, RDS)
- Mobile app publishing (App Store, Play Store)
- CI/CD setup
- Environment configuration
- Monitoring and logging

---

## 🧪 Testing

### Backend Testing (TODO)
```bash
cd backend
npm test
```

Recommended testing stack:
- **Jest** for unit tests
- **Supertest** for API integration tests
- **Prisma** test database setup

### Mobile Testing (TODO)
```bash
cd mobile
npm test
```

Recommended testing stack:
- **Jest** + **React Native Testing Library**
- **Detox** for E2E testing
- **Expo** preview builds for testing on devices

---

## 📄 License

This is a **prototype/demonstration project**.

For production use:
- Review and comply with all medical device regulations
- Obtain appropriate licenses and certifications
- Consult legal counsel for medical liability
- Implement comprehensive privacy policies
- Consider open-source licensing (MIT, Apache 2.0) or proprietary

---

## 🤝 Contributing

This is a prototype project. For production:

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Write tests
5. Submit a pull request

**Important:** Any medical AI changes require clinical validation and regulatory review.

---

## 📞 Support & Feedback

For questions or feedback about this prototype:
- Open an issue on GitHub
- Contact: [Your contact information]

**For medical emergencies or urgent skin concerns:**
- Contact your healthcare provider immediately
- Call emergency services if needed
- Do NOT rely on this app for urgent medical decisions

---

## 🙏 Acknowledgments

This project was created as a demonstration of:
- Modern mobile app development (React Native + Expo)
- Full-stack TypeScript architecture
- Health tech product design principles
- Responsible AI in healthcare (with appropriate disclaimers)

**ABCDE Rule** for melanoma detection developed by dermatology community.

---

## ⚖️ Legal Disclaimers

### Medical Disclaimer

MoleCheck AI is NOT a medical device. It does not diagnose, treat, cure, or prevent any disease. The AI risk assessment is for informational purposes only and should not replace professional medical advice, diagnosis, or treatment.

Always seek the advice of your physician or other qualified health provider with any questions regarding a medical condition. Never disregard professional medical advice or delay seeking it because of something you have read or seen in this app.

If you think you may have a medical emergency, call your doctor or emergency services immediately.

### AI Limitations

The current AI implementation is a **demonstration stub** using randomized heuristics. It has NOT been validated for medical use and must not be relied upon for health decisions.

### No Warranty

This software is provided "as is" without warranty of any kind, express or implied. Use at your own risk.

---

**Built with ❤️ for better skin health awareness**

*Remember: Early detection saves lives. See your dermatologist regularly.*
