# 🚗 RentLux – Premium Car Rental Experience

[![Next.js](https://img.shields.io/badge/Next.js-14-black?logo=next.js)](https://nextjs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.0-blue?logo=typescript)](https://www.typescriptlang.org/)
[![Firebase](https://img.shields.io/badge/Firebase-Auth%20%2B%20Firestore-orange?logo=firebase)](https://firebase.google.com/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind-CSS-38B2AC?logo=tailwind-css)](https://tailwindcss.com/)
[![Redux Toolkit](https://img.shields.io/badge/Redux-Toolkit-764ABC?logo=redux)](https://redux-toolkit.js.org/)

> A modern, responsive car rental web application showcasing the power of Next.js 14, Firebase, and beautiful UI design.

## 🌟 Live Demo

**🔗 [Try RentLux Live](https://rentlux.netlify.app)**

---

## ✨ What Makes RentLux Special

**🎯 User Experience First**
- Seamless authentication flow with Firebase Auth
- Intuitive car browsing with stunning visuals  
- Smart booking system with real-time validation
- Personal dashboard for managing your rentals

**🛠️ Modern Tech Stack**
- **Next.js 14** with App Router for blazing-fast performance
- **TypeScript** for rock-solid type safety
- **Tailwind CSS** for pixel-perfect responsive design
- **Redux Toolkit** for predictable state management
- **Firebase** for authentication and real-time data

**📱 Responsive & Accessible**
- Mobile-first design that looks great on any device
- Accessible components following WCAG guidelines
- Progressive Web App capabilities

---

## 🚀 Quick Start

### Prerequisites
- Node.js 18+ 
- npm or yarn
- Firebase project (free tier works!)

### Installation

```bash
# Clone the repository
git clone https://github.com/yourusername/rentlux.git
cd rentlux

# Install dependencies
npm install

# Set up environment variables
cp .env.example .env.local
# Edit .env.local with your Firebase config

# Run the development server
npm run dev
```

**🎉 That's it! Open [http://localhost:3000](http://localhost:3000) and start exploring!**

---

## 🔧 Environment Setup

Create a `.env.local` file in your project root:

```env
# Firebase Configuration
NEXT_PUBLIC_FIREBASE_API_KEY=your_api_key_here
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=your_project.firebaseapp.com
NEXT_PUBLIC_FIREBASE_PROJECT_ID=your_project_id
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=your_project.appspot.com
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=your_sender_id
NEXT_PUBLIC_FIREBASE_APP_ID=your_app_id

# Optional: Analytics
NEXT_PUBLIC_GA_ID=G-XXXXXXXXXX
```

### Firebase Setup
1. Create a new Firebase project at [console.firebase.google.com](https://console.firebase.google.com)
2. Enable Authentication (Email/Password)
3. Create a Firestore database
4. Add your domain to authorized domains in Authentication settings

---

## 🏗️ Project Structure

```
src/
├── app/                  # Next.js 14 App Router
│   ├── (auth)/          # Auth-related pages
│   ├── cars/            # Car browsing & details
│   ├── bookings/        # User bookings dashboard
│   └── globals.css      # Global styles
├── components/          # Reusable UI components
│   ├── ui/             # Base UI components
│   ├── forms/          # Form components
│   └── layout/         # Layout components
├── lib/                # Utilities & configurations
│   ├── firebase/       # Firebase setup
│   ├── store/          # Redux store
│   └── utils/          # Helper functions
└── types/              # TypeScript definitions
```

---

## 🎨 Key Features

### 🔐 **Authentication**
- Secure email/password registration and login
- Protected routes with automatic redirects
- Persistent login state across sessions
- User profile management

### 🚙 **Car Management**
- Beautiful car listings with filtering
- Detailed car information pages
- High-quality images and specifications
- Real-time availability checking

### 📅 **Booking System**
- Intuitive date selection with calendar
- Form validation using React Hook Form + Zod
- Booking confirmation and management
- Status tracking (Pending → Confirmed → Active → Completed)

### 📊 **State Management**
- Redux Toolkit for global state
- Optimistic updates for better UX
- Persistent state with Redux Persist
- Type-safe actions and selectors

---

## 🚀 Deployment

### Deploy to Vercel (Recommended)
1. Push your code to GitHub
2. Connect your repo to [Vercel](https://vercel.com)
3. Add environment variables in Vercel dashboard
4. Deploy! 🎉

### Alternative: AWS Amplify
```bash
# Install Amplify CLI
npm install -g @aws-amplify/cli

# Initialize and deploy
amplify init
amplify add hosting
amplify publish
```

---

## 🧪 Development

### Available Scripts
```bash
npm run dev          # Start development server
npm run build        # Build for production
npm run start        # Start production server
npm run lint         # Run ESLint
npm run type-check   # TypeScript type checking
```

### Code Quality
- **ESLint** + **Prettier** for consistent formatting
- **TypeScript** for type safety
- **Husky** for pre-commit hooks
- **Conventional Commits** for better Git history

---

## 📖 API Structure

### Firestore Collections

**Cars Collection** (`/cars`)
```typescript
{
  id: string;
  name: string;
  brand: string;
  model: string;
  year: number;
  price: number; // per day
  category: 'economy' | 'luxury' | 'suv' | 'sports';
  features: string[];
  images: string[];
  available: boolean;
  location: string;
}
```

**Bookings Collection** (`/bookings`)
```typescript
{
  id: string;
  userId: string;
  carId: string;
  startDate: Date;
  endDate: Date;
  totalPrice: number;
  status: 'pending' | 'confirmed' | 'active' | 'completed' | 'cancelled';
  createdAt: Date;
  pickupLocation: string;
  dropoffLocation: string;
}
```

---

## 🤝 Contributing

We welcome contributions! Here's how you can help:

1. **Fork** the repository
2. **Create** a feature branch (`git checkout -b feature/amazing-feature`)
3. **Commit** your changes (`git commit -m 'Add some amazing feature'`)
4. **Push** to the branch (`git push origin feature/amazing-feature`)
5. **Open** a Pull Request

### Development Guidelines
- Follow the existing code style
- Write meaningful commit messages
- Add tests for new features
- Update documentation when needed

---

## 🐛 Troubleshooting

### Common Issues

**🔥 Firebase Auth Issues**
- Ensure your domain is added to authorized domains in Firebase Console
- Check that environment variables are correctly set
- Verify Firebase project permissions

**🎨 Styling Issues**
- Run `npm run dev` to ensure Tailwind is compiling
- Check for conflicting CSS classes
- Ensure Tailwind config includes all necessary paths

**🔄 State Management**
- Check Redux DevTools for state changes
- Verify actions are dispatched correctly
- Ensure reducers are handling actions properly

**Need help?** Open an issue on GitHub or reach out to the development team!

---

## 📝 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

---

## 🎯 About This Project

RentLux was built as a demonstration of modern web development practices using Next.js, TypeScript, and Firebase. It showcases:

- **Clean Architecture**: Well-organized code structure
- **Type Safety**: Full TypeScript implementation
- **Modern UI**: Beautiful, responsive design with Tailwind
- **Real-time Data**: Firebase integration for live updates
- **State Management**: Redux Toolkit for predictable state
- **Performance**: Optimized for speed and SEO

**Built with ❤️ by Dhananjaya **

---

<div align="center">

### 🌟 Star this repo if you found it helpful!

**Happy coding! 🚀**

</div>