# Digital Branch Banking Application - Setup Guide

## Overview

This is a contactless digital banking application with:
- **Frontend**: Next.js 16 with React 19, TypeScript, Tailwind CSS
- **Backend**: FastAPI with Python, Face Recognition, Mock Database

## Prerequisites

- **Python 3.8+** (for backend)
- **Node.js 18+** and npm (for frontend)
- **Windows OS** (paths are configured for Windows)

## Quick Start

### 1. Backend Setup

```powershell
# Navigate to backend directory
cd C:\Users\tejas\digital-branch-backend

# Install Python dependencies
python -m pip install -r requirements.txt

# Create faces directory for training data (optional - for face recognition)
mkdir faces

# Start the backend server
uvicorn main:app --reload
```

The backend will start at **http://127.0.0.1:8000**

**Note**: The face recognition feature requires training images in the `faces` directory. Without training data, you can still use the developer bypass on the login page.

### 2. Frontend Setup

```powershell
# Navigate to frontend directory
cd C:\Users\tejas\digital-branch-web

# Install Node.js dependencies
npm install

# Start the development server
npm run dev
```

The frontend will start at **http://localhost:3000**

## Using the Application

### Login

1. Navigate to **http://localhost:3000**
2. Click "Enter Digital Branch"
3. Use the **Developer Bypass** buttons at the bottom to login as:
   - **Tejashwini** (Platinum Account, ₹150,000 savings)
   - **Srijan** (Savings Account, ₹25,000 savings)
   - **Bindusree** (Student Account, ₹12,000 savings)

### Features

- **AI Assistant**: Voice-enabled chatbot with multi-language support (EN/HI/KN)
- **Money Transfer**: Transfer funds between users
- **Quick Withdraw/Deposit**: Manage your savings balance
- **Statements**: View transaction history
- **My Cards**: Manage debit/credit cards, block/unblock
- **Loans**: Multi-step loan application with document upload
- **Support**: Mock support ticket system

## Project Structure

```
digital-branch-backend/
├── main.py                 # FastAPI application entry point
├── requirements.txt        # Python dependencies
├── faces/                  # Face recognition training data (create manually)
└── services/
    ├── database.py         # Mock user database
    ├── banking.py          # Banking operations
    ├── chatbot.py          # AI chatbot logic
    └── face_auth.py        # Face recognition

digital-branch-web/
├── app/
│   ├── page.tsx           # Landing page
│   ├── login/page.tsx     # Login with face recognition
│   └── dashboard/page.tsx # Main dashboard
├── components/
│   ├── Avatar.tsx         # AI assistant avatar
│   ├── ModernUI.tsx       # Reusable UI components
│   └── Translations.ts    # Multi-language support
└── package.json           # Node.js dependencies
```

## API Endpoints

- `GET /` - Health check
- `POST /auth/login` - Face recognition login
- `GET /user/{name}` - Get user data and transaction history
- `POST /banking/transfer` - Transfer money
- `POST /banking/withdraw` - Withdraw funds
- `POST /banking/deposit` - Deposit funds
- `POST /banking/loan` - Apply for loan
- `POST /ocr/kyc` - KYC verification (mock)
- `POST /chat` - Chatbot interaction

## Known Limitations

1. **Face Recognition**: Requires training images in `faces` directory. Use developer bypass for quick testing.
2. **Mock Data**: All data is in-memory and resets on server restart.
3. **No Persistence**: Transactions are not saved to disk.
4. **CORS**: Backend only accepts requests from `localhost:3000`.

## Troubleshooting

### Backend won't start
- Ensure Python 3.8+ is installed: `python --version`
- Install dependencies: `pip install -r requirements.txt`
- Check if port 8000 is available

### Frontend won't start
- Ensure Node.js 18+ is installed: `node --version`
- Delete `node_modules` and reinstall: `rm -rf node_modules && npm install`
- Check if port 3000 is available

### Face recognition errors
- The app will work without face recognition using developer bypass
- To enable face recognition, install `opencv-contrib-python` and add training images to `faces/` directory

## Development

### Running in Development Mode

Both servers support hot-reload:
- **Backend**: `uvicorn main:app --reload`
- **Frontend**: `npm run dev`

### Building for Production

```powershell
# Frontend only
cd C:\Users\tejas\digital-branch-web
npm run build
npm start
```

## Credits

Built with Next.js, FastAPI, OpenCV, and Framer Motion.
