from .database import users_db, transactions_db, User
from datetime import datetime

class BankingService:
    @staticmethod
    def get_balance(user_name: str):
        user = users_db.get(user_name.lower())
        if not user:
            return None
        return user.savings_balance

    @staticmethod
    def deposit(user_name: str, amount: float):
        user = users_db.get(user_name.lower())
        if not user:
            raise ValueError("User not found")
        user.savings_balance += amount
        BankingService._log_transaction(user.name, "DEPOSIT", amount)
        return user.savings_balance

    @staticmethod
    def withdraw(user_name: str, amount: float):
        user = users_db.get(user_name.lower())
        if not user:
            raise ValueError("User not found")
        if user.savings_balance < amount:
            raise ValueError("Insufficient funds")
        user.savings_balance -= amount
        BankingService._log_transaction(user.name, "WITHDRAW", amount)
        return user.savings_balance

    @staticmethod
    def transfer(sender_name: str, receiver_name: str, amount: float):
        sender = users_db.get(sender_name.lower())
        receiver = users_db.get(receiver_name.lower())
        
        if not sender:
            raise ValueError(f"Sender {sender_name} not found")
        if not receiver:
            raise ValueError(f"Receiver {receiver_name} not found")
        
        if sender.savings_balance < amount:
            raise ValueError("Insufficient funds")
            
        sender.savings_balance -= amount
        receiver.savings_balance += amount
        
        BankingService._log_transaction(sender.name, "TRANSFER_OUT", amount, f"To {receiver.name}")
        BankingService._log_transaction(receiver.name, "TRANSFER_IN", amount, f"From {sender.name}")
        
        return sender.savings_balance

    @staticmethod
    def _log_transaction(user_name: str, type: str, amount: float, details: str = ""):
        transactions_db.append({
            "timestamp": datetime.now().isoformat(),
            "user": user_name,
            "type": type,
            "amount": amount,
            "details": details
        })

    @staticmethod
    def get_history(user_name: str):
        # normalize
        name = user_name.lower() # Actually stored users have proper case in .name, but keys are lower
        # We filter based on the user name string stored in the transaction
        # Let's get the proper display name first
        user = users_db.get(name)
        if not user: 
            return []
        display_name = user.name
        return [t for t in transactions_db if t["user"] == display_name]
