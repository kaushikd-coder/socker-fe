# 🎨 Frontend Project

Welcome to my frontend project!

## 🏗️ Architecture Overview


1. **Entry Hall (Core Files)**
   - `App.tsx` - The main gallery entrance
   - `main.tsx` - The power switch that starts everything

2. **Exhibition Rooms (Pages)**
   - `AuthPage.tsx` - Where visitors get their passes
   - `BrandsPage.tsx` - The brands showcase
   - `DashboardPage.tsx` - The main control center

3. **Art Pieces (Components)**
   - `components/ui/` - Our reusable art pieces
     - Buttons, Cards, Headers (like standard frames)
   - `components/auth/` - Special security pieces
     - Login and Registration forms

4. **Gallery Systems (Features)**
   - `features/auth/` - Security system
   - `features/brands/` - Brand management system
   - `features/outlets/` - Outlet control system
   - `features/sockets/` - Real-time update system

5. **Behind the Scenes (Services)**
   - `services/` - Like the gallery's support staff
     - Talking to the backend
     - Managing user sessions
     - Handling real-time updates

## 🛠️ Detailed Setup Guide

### Step 1: Getting Your Tools Ready
1. Install [Node.js](https://nodejs.org/) (v16 or newer)
2. Clone this project to your computer

### Step 2: Setting Up Your Environment
Create a `.env` file in the root folder with these settings:
```env
VITE_API_URL=http://localhost:5000
VITE_WS_URL=ws://localhost:5000
```

### Step 3: Installing Dependencies
```bash
npm install
```

### Step 4: Starting the Project
For development:
```bash
npm run dev
```

For production:
```bash
npm run build
npm run preview
```

## 🎯 Main Features

1. **User Authentication**
   - Easy login and registration
   - Secure session management
   - Protected routes for safety

2. **Brand Management**
   - Create new brands
   - View brand listings
   - Interactive brand updates

3. **Outlet Control**
   - Real-time outlet management
   - Live status updates
   - Interactive controls

4. **Real-Time Updates**
   - Live data synchronization
   - Instant notifications
   - Seamless user experience

## 📁 Project Structure

```plaintext
src/
├── components/     # Reusable UI pieces
│   ├── auth/       # Authentication forms
│   └── ui/         # Common UI components
├── features/       # Main application features
│   ├── auth/       # Authentication logic
│   ├── brands/     # Brand management
│   ├── outlets/    # Outlet controls
│   └── sockets/    # Real-time updates
├── pages/          # Main application pages
├── services/       # Backend communication
└── store/          # State management
```

## 💻 Tech Stack

- **React**: Our main building tool
- **TypeScript**: For safer code
- **Redux Toolkit**: For state management
- **TailwindCSS**: For beautiful styling
- **Vite**: For super-fast development
- **Socket.io-client**: For real-time features

## 🎨 Design Patterns

We use modern React patterns:
- Functional Components
- Redux for State Management
- Custom Hooks for Logic
- Component Composition
- Protected Routes



## 🏃‍♂️ Quick Commands

```bash
npm run dev      # Start development server
npm run build    # Build for production
npm run preview  # Preview production build
npm run lint     # Check code quality
```

## 🔗 Connecting with Backend

The frontend talks to our backend through:
- REST API calls for data
- WebSocket for real-time updates
- HTTP-only cookies for security

Happy coding!! 🚀