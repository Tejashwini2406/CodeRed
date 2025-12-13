from fastapi import FastAPI, UploadFile, File, Form, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from typing import Dict, List, Optional
from pydantic import BaseModel
from services.face_auth import train_model, recognize_face
from services.banking import BankingService
from services.database import get_user_by_name
from services.chatbot import get_bot_response
from datetime import datetime
import contextlib

@contextlib.asynccontextmanager
async def lifespan(app: FastAPI):
    # Startup: Train model
    print("Training Face Recognition Model...")
    train_model()
    yield
    # Shutdown

app = FastAPI(lifespan=lifespan)

import threading
import socket
import json

import requests

# Helper to Trigger Servo
def trigger_servo_open():
    try:
        # Calls the laptop_receiver.py Command Server
        requests.post("http://127.0.0.1:6000/send", json={"command": "OPEN"}, timeout=0.2)
        print("✅ Servo Open Signal Sent!")
    except Exception as e:
        print(f"⚠️ Failed to signal servo: {e}")

# Global sensor data store
sensor_data = {"ultrasonic": 0}



# CORS config
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"], # Allow all for now to prevent issues
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# --- Models ---
class OCRResponse(BaseModel):
    status: str
    extracted_data: Dict[str, str]

class TransferRequest(BaseModel):
    sender: str
    receiver: str
    amount: float

class TransactionRequest(BaseModel):
    user: str
    amount: float

class ChatRequest(BaseModel):
    message: str
    user: str

class LoanRequest(BaseModel):
    user: str
    amount: float


# --- Endpoints ---

@app.get("/")
def read_root():
    return {"status": "Contactless Digital Branch Backend Running"}

@app.post("/auth/login")
async def login(file: UploadFile = File(...)):
    print(f"Received login request with file: {file.filename}")
    recognized_name = recognize_face(file.file)
    
    if recognized_name:
        user = get_user_by_name(recognized_name)
        if user:
            return {"status": "success", "user": user}
            
    # Fallback/Error if not recognized or user not in DB but face recognized
    if recognized_name:
         # Face known but database mismatch (shouldn't happen with sync)
         raise HTTPException(status_code=404, detail=f"User {recognized_name} recognized but account not found.")
         
    raise HTTPException(status_code=401, detail="Face not recognized")

@app.get("/user/{name}")
def get_user(name: str):
    user = get_user_by_name(name)
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    history = BankingService.get_history(name)
    return {"user": user, "history": history}

@app.post("/banking/transfer")
def transfer(req: TransferRequest):
    try:
        new_balance = BankingService.transfer(req.sender, req.receiver, req.amount)
        return {"status": "success", "new_balance": new_balance}
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))

@app.post("/banking/withdraw")
def withdraw(req: TransactionRequest):
    try:
        new_balance = BankingService.withdraw(req.user, req.amount)
        trigger_servo_open() # Trigger Servo
        return {"status": "success", "new_balance": new_balance}
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))

@app.post("/banking/deposit")
def deposit(req: TransactionRequest):
    new_balance = BankingService.deposit(req.user, req.amount)
    trigger_servo_open() # Trigger Servo
    return {"status": "success", "new_balance": new_balance}

@app.post("/banking/loan")
def apply_loan(req: LoanRequest):
    user_name = req.user.lower()
    
    if "tejashwini" in user_name:
        return {"status": "approved", "message": "Congratulations! Your loan of ₹{:,.2f} has been approved.".format(req.amount)}
    elif "srijan" in user_name:
        return {"status": "rejected", "message": "Loan Rejected. Criteria not met for this account type."}
    else:
        # Default mock behavior for others
        return {"status": "pending", "message": "Application submitted for review."}

@app.post("/ocr/kyc")
async def ocr_kyc(file: UploadFile = File(...), user_name: str = Form(...)): # Accept user_name
    # Mock OCR processing
    import time
    time.sleep(1.5)
    
    u = user_name.lower()
    
    if "srijan" in u:
        return {
            "status": "verified",
            "extracted_data": {
                "name": "Srijan U",
                "dob": "26/02/2005",
                "gender": "Male",
                "id_number": "**** **** **** 2771"
            }
        }
    elif "tejashwini" in u:
         return {
            "status": "verified",
            "extracted_data": {
                "name": "Tejashwini S Uranakar",
                "dob": "24/01/2006",
                "gender": "Female",
                "id_number": "**** **** **** 1072"
            }
        }
    else:
        # Default/Fallback
        return {
            "status": "verified",
            "extracted_data": {
                "name": f"{user_name.capitalize()} (Verified)",
                "dob": "01/01/1990",
                "id_number": "XXXX-XXXX-XXXX"
            }
        }

@app.post("/chat")
def chat(req: ChatRequest):
    # Fetch full user object to give context-aware responses
    user = get_user_by_name(req.user)
    response = get_bot_response(req.message, user)
    return {"response": response}

# --- IOT SENSOR DATA ---
sensor_data = {"ultrasonic": 0}

class SensorUpdate(BaseModel):
    ultrasonic: float

@app.post("/iot/update")
async def update_sensor(data: SensorUpdate):
    print(f"📡 IoT Update Received: {data}")
    sensor_data["ultrasonic"] = data.ultrasonic
    return {"status": "updated", "value": data.ultrasonic}

@app.get("/iot/status")
async def get_sensor_status():
    return sensor_data

# --- SUPPORT TICKETS ---
tickets_db = []  # In-memory ticket storage
ticket_counter = 1000

class SupportTicket(BaseModel):
    user: str
    subject: str
    message: str
    priority: str = "medium"  # low, medium, high

@app.post("/support/tickets")
def create_ticket(ticket: SupportTicket):
    global ticket_counter
    ticket_counter += 1
    
    new_ticket = {
        "id": f"TKT-{ticket_counter}",
        "user": ticket.user,
        "subject": ticket.subject,
        "message": ticket.message,
        "priority": ticket.priority,
        "status": "open",  # open, in_progress, resolved, closed
        "created_at": datetime.now().isoformat(),
        "updated_at": datetime.now().isoformat(),
        "responses": []
    }
    
    tickets_db.append(new_ticket)
    return {"status": "success", "ticket": new_ticket}

@app.get("/support/tickets/{user_name}")
def get_user_tickets(user_name: str):
    user_tickets = [t for t in tickets_db if t["user"].lower() == user_name.lower()]
    return {"tickets": user_tickets}

@app.put("/support/tickets/{ticket_id}/status")
def update_ticket_status(ticket_id: str, status: str):
    for ticket in tickets_db:
        if ticket["id"] == ticket_id:
            ticket["status"] = status
            ticket["updated_at"] = datetime.now().isoformat()
            return {"status": "success", "ticket": ticket}
    raise HTTPException(status_code=404, detail="Ticket not found")

# --- POST QUANTUM CRYPTO (PQC) ---
from services.lwe import pqc_engine

@app.get("/pqc/key")
def get_quantum_key():
    """Generates a Post-Quantum LWE Public Key"""
    pub, priv = pqc_engine.generate_keypair()
    return {"status": "success", "public_key": pub, "algorithm": "Lattice-LWE-128"}

class PQCSignRequest(BaseModel):
    message: str
    public_key: dict

@app.post("/pqc/protect")
def protect_transaction(req: PQCSignRequest):
    """Protects a transaction using Lattice Cryptography"""
    token = pqc_engine.protect_message(req.message, req.public_key)
    return {
        "status": "secured", 
        "quantum_token": token,
        "algorithm": "Lattice-LWE (Quantum Resistant)"
    }

