# Contactless Digital Branch

An AI-powered banking experience featuring Face Authentication, Voice Navigation, Chatbot assistance, and IoT integration (Ultrasonic Sensor & Servo control) for an immersive "Digital Branch".

## Project Structure

- **digital-branch-web/**: Next.js Frontend (React, TypeScript, Tailwind)
- **digital-branch-backend/**: FastAPI Backend (Python, OpenCV, Face Recognition, **Post-Quantum Crypto**)
- **laptop_receiver.py**: Bridge script to run on the laptop to receive IoT data via TCP.
- **final_pi_script.py**: Python script for the Raspberry Pi (Ultrasonic Sensor + Servo).
- **business_model_canvas.md**: The Profit & Strategic plan for this project.

## Setup Instructions

### 1. Backend
```bash
cd digital-branch-backend
python -m venv venv
# Activate venv (Windows: .\venv\Scripts\activate)
pip install -r requirements.txt
python -m uvicorn main:app --reload --host 0.0.0.0 --port 8000
```

### 2. Frontend
```bash
cd digital-branch-web
npm install
npm run dev
```

### 3. IoT Integration
1. **Laptop**: Run `python laptop_receiver.py` (Must allow Port 5000/6000 in firewall).
2. **Raspberry Pi**: Copy `final_pi_script.py` to Pi, run `python final_pi_script.py`.

## Features
- **Face Auth Login**: 3D-like scanning animation.
- **Voice Navigation**: "Show my balance", "Navigate to loans".
- **Auto-Logout**: IoT Sensor detects user absence (>100cm).
- **Servo Control**: Motor opens on Deposit/Withdraw transactions.
- **Quantum Security**: Lattice-based encryption (LWE-128) protection.
