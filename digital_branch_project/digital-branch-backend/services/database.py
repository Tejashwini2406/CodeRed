from typing import Dict, List, Optional
from pydantic import BaseModel, Field

class Card(BaseModel):
    id: str
    type: str # Debit, Credit
    number: str
    expiry: str
    cvv: str
    status: str = "Active" # Active, Blocked
    limit: float = 0.0

class User(BaseModel):
    id: str
    name: str
    account_number: str
    email: str = Field(pattern=r"^[\w\.-]+@[\w\.-]+\.\w+$")
    dob: Optional[str] = None
    account_type: str = "Savings"
    credit_score: int = 650
    
    # Financial Portfolio
    savings_balance: float = 0.0
    fd_balance: float = 0.0
    mutual_funds_balance: float = 0.0
    
    cards: List[Card] = []

# Mock Database
users_db: Dict[str, User] = {
    "tejashwini": User(
        id="u1", name="Tejashwini", account_number="1234567890", email="tejashwini@gmail.com", dob="24/01/2006", 
        account_type="Platinum", credit_score=780,
        savings_balance=150000.0, fd_balance=500000.0, mutual_funds_balance=250000.0,
        cards=[
            Card(id="c1", type="Debit", number="4532 **** **** 1234", expiry="12/28", cvv="123"),
            Card(id="c2", type="Credit", number="5412 **** **** 9876", expiry="11/27", cvv="456", limit=500000.0)
        ]
    ),
    "srijan": User(
        id="u2", name="Srijan", account_number="0987654321", email="srijan@gmail.com", 
        account_type="Savings", credit_score=620,
        savings_balance=25000.0, fd_balance=10000.0, mutual_funds_balance=0.0,
        cards=[
            Card(id="c3", type="Debit", number="4532 **** **** 5678", expiry="10/26", cvv="789")
        ]
    ), 
    "bindusree": User(
        id="u3", name="Bindusree", account_number="1122334455", email="bindusree@gmail.com", 
        account_type="Student", credit_score=710,
        savings_balance=12000.0, fd_balance=50000.0, mutual_funds_balance=5000.0,
        cards=[
            Card(id="c4", type="Debit", number="4532 **** **** 4321", expiry="09/29", cvv="321")
        ]
    )
}

transactions_db: List[Dict] = []

def get_user_by_name(name: str) -> Optional[User]:
    # Normalize name for case-insensitive lookup
    return users_db.get(name.lower())

