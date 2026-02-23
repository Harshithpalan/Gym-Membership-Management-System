# Gym Membership Management System | Universal Gym | Tactical Dashboard

A modern, responsive, and highly visual Gym Membership Management Web Application. Built with React (Next.js), it features a celestial/deep-space aesthetic with vibrant "juicy orange" accents, offering a premium and immersive user experience.

## ✨ Features

### 🌌 Immersive UI/UX
- **Deep Space Aesthetic**: Dynamic parallax star field background with glowing nebula atmospheric blobs.
- **Juicy Orange Redesign**: A modern color combination (#171717 background, #f2572b primary accents) for a sleek, premium look.
- **Glassmorphism Elements**: Stunning, semi-transparent UI cards and components.
- **Dark/Light Mode**: Full support with seamless system preference detection.

### 🔐 Authentication & Security
- Secure admin login and session management.
- Dashboard accessible strictly post-authentication.
- Zero-trace, fully modular authentication design.

### 📊 Tactical Dashboard (Ops Intel)
- Real-time statistics: Total Members, Active Members, Expired Members.
- Revenue analytics with interactive bar and line charts.
- Smooth micro-animations for an engaging and responsive feel.
- Recent payments and financial ledger tracking.

### 👥 Member Management (Personnel Identity)
- Comprehensive member catalog with unique Member IDs.
- Profile management (Add, Edit, Delete, View details).
- Status badges indicating activity (Active, Expiring Soon, Expired).
- Advanced search and filtering functionalities.

### 💳 Financial Intelligence & Payments
- Record and track payments, generate simple receipt views.
- Payment status tracking (Paid / Pending / Overdue).
- Surge pricing logic (if applicable to resources) and financial ledgers.

### ⏰ Expiry Tracking & Attendance Log
- Automated tracking of "Days Left to Renew".
- Visual highlights for pending expirations (< 5 days remaining).
- Daily attendance logging with history and percentage calculation.

## 🛠 Tech Stack

- **Frontend**: Next.js 16, React 19, TypeScript
- **Styling**: Tailwind CSS 4, shadcn/ui components
- **Backend/Database**: Firebase (Authentication & Firestore) and PostgreSQL with Prisma ORM (hybrid/migrating structure).
- **Charts**: Recharts for high-performance analytics.
- **Icons**: Lucide React.
- **Notifications**: Sonner for robust toast alerts.
- **Theming**: `next-themes` and custom dynamic backgrounds.

## 🚀 Getting Started

### Prerequisites

- Node.js 18+
- npm, yarn, or pnpm
- Firebase Project configured / PostgreSQL Database running

### Installation

1. **Clone the repository:**
   ```bash
   git clone <repository-url>
   cd gym-dashboard
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Set up environment variables:**
   Create a `.env.local` file in the root directory and add the following:
   ```env
   # Database Configurations
   DATABASE_URL="postgresql://username:password@localhost:5432/gym_db"
   
   # Auth Config (if using NextAuth)
   NEXTAUTH_SECRET="your-secret-key"
   NEXTAUTH_URL="http://localhost:3000"

   # Firebase Client Config
   NEXT_PUBLIC_FIREBASE_API_KEY="your-api-key"
   NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN="your-auth-domain"
   NEXT_PUBLIC_FIREBASE_PROJECT_ID="your-project-id"
   NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET="your-storage-bucket"
   NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID="your-sender-id"
   NEXT_PUBLIC_FIREBASE_APP_ID="your-app-id"
   ```

4. **Initialize Database (if using Prisma):**
   ```bash
   npx prisma generate
   npx prisma db push
   ```

5. **Seed the database (Optional):**
   ```bash
   npm run db:seed
   # OR for Firebase:
   npm run firebase:seed
   ```

6. **Start the development server:**
   ```bash
   npm run dev
   ```

7. **Access the application:**
   Open [http://localhost:3000](http://localhost:3000) in your browser.

## 📂 Project Structure

```
src/
├── app/                    # Next.js App Router & API routes
│   ├── dashboard/          # Protected dashboard pages
│   ├── login/              # Secure login page
│   └── layout.tsx          # Root layout featuring SolarBackground
├── components/             # Reusable UI elements (shadcn/ui + custom)
│   ├── ui/                 # Core components
│   └── solar-background.tsx # Interactive spatial background
├── lib/                    # Utilities and configurations
│   ├── firebase.ts         # Firebase initialization
│   ├── prisma.ts           # Prisma client instantiation
│   └── utils.ts            # Helper functions
└── types/                  # TypeScript interface definitions
```

## 📜 Available Scripts

- `npm run dev` - Start development server.
- `npm run build` - Build the application for production.
- `npm run start` - Start production server.
- `npm run lint` - Run ESLint.
- `npm run db:seed` / `npm run firebase:seed` - Seed database with sample data.

## 🚀 Deployment

This Next.js application is optimized for deployment on [Vercel](https://vercel.com).
1. Push your code to a GitHub repository.
2. Import the project into Vercel.
3. Add the necessary environment variables in the Vercel dashboard.
4. Deploy automatically.

## 📄 License
This project is licensed under the MIT License.

## 🤝 Support
For support and questions, please open an issue in the repository.
