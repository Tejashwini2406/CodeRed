from services.database import User

def get_bot_response(message: str, user: User = None) -> str:
    msg = message.lower()
    user_name = user.name if user else "Guest"
    
    # --- GREETINGS ---
    if "hello" in msg or "hi" in msg or "hey" in msg:
        if user:
            total_wealth = user.savings_balance + user.fd_balance + user.mutual_funds_balance
            return f"""Hello {user_name}! 👋 Welcome back to NeoBank Digital Branch.

📊 **Quick Overview:**
• Total Portfolio: ₹{total_wealth:,.2f}
• Savings: ₹{user.savings_balance:,.2f}
• Fixed Deposits: ₹{user.fd_balance:,.2f}
• Investments: ₹{user.mutual_funds_balance:,.2f}
• Credit Score: {user.credit_score}

I'm your AI banking assistant. I can help you with:
💰 Account & Balance Queries
💸 Money Transfers & Payments
🏦 Loans & Credit
💳 Card Management
📊 Financial Insights
🎯 Personalized Recommendations

What would you like to do today?"""
        return "Hello! Welcome to NeoBank. Please log in to access your personalized banking assistant."
        
    # --- BALANCE & PORTFOLIO ---
    if "balance" in msg or "portfolio" in msg or "wealth" in msg or "money" in msg:
        if user:
            total = user.savings_balance + user.fd_balance + user.mutual_funds_balance
            
            # Calculate percentages
            savings_pct = (user.savings_balance / total * 100) if total > 0 else 0
            fd_pct = (user.fd_balance / total * 100) if total > 0 else 0
            mf_pct = (user.mutual_funds_balance / total * 100) if total > 0 else 0
            
            response = f"""💰 **{user_name}'s Financial Portfolio**

**Total Wealth:** ₹{total:,.2f}

**Breakdown:**
• Savings Account: ₹{user.savings_balance:,.2f} ({savings_pct:.1f}%)
• Fixed Deposits: ₹{user.fd_balance:,.2f} ({fd_pct:.1f}%)
• Mutual Funds: ₹{user.mutual_funds_balance:,.2f} ({mf_pct:.1f}%)

**Account Type:** {user.account_type}
**Credit Score:** {user.credit_score}/850"""

            # Add personalized recommendations
            if user.savings_balance > 100000 and user.fd_balance < 50000:
                response += "\n\n💡 **Suggestion:** You have significant savings. Consider moving some to Fixed Deposits for better returns (7-8% p.a.)!"
            elif user.mutual_funds_balance == 0 and total > 50000:
                response += "\n\n💡 **Suggestion:** Diversify your portfolio! Start investing in mutual funds for long-term wealth creation."
            
            return response
        return "Please log in to check your balance and portfolio."
        
    # --- TRANSACTION HISTORY ---
    if "history" in msg or "transaction" in msg or "statement" in msg or "last" in msg or "recent" in msg:
        if user:
            from services.banking import BankingService
            history = BankingService.get_history(user.name)
            
            if not history:
                return f"""📋 **Transaction History**

You have no transactions yet, {user_name}. Your account is ready for:
• Money Transfers
• Deposits & Withdrawals
• Bill Payments

Start transacting to build your financial history!"""
            
            # Analyze transactions
            total_deposits = sum(t['amount'] for t in history if t['type'] in ['DEPOSIT', 'TRANSFER_IN'])
            total_withdrawals = sum(t['amount'] for t in history if t['type'] in ['WITHDRAW', 'TRANSFER_OUT'])
            
            last_txn = history[-1]
            last_date = last_txn['timestamp'].split('T')[0]
            
            return f"""📋 **Transaction History Summary**

**Last Transaction:**
• Type: {last_txn['type']}
• Amount: ₹{last_txn['amount']:,.2f}
• Date: {last_date}
• Details: {last_txn.get('details', 'N/A')}

**Overall Activity:**
• Total Deposits: ₹{total_deposits:,.2f}
• Total Withdrawals: ₹{total_withdrawals:,.2f}
• Net Flow: ₹{(total_deposits - total_withdrawals):,.2f}

View detailed statements in the **Statements** tab."""
        return "Please log in to view your transaction history."

    # --- LOAN ELIGIBILITY ---
    if "loan" in msg or "borrow" in msg or "credit" in msg or "emi" in msg:
        if user:
            # Detailed loan eligibility
            eligible_loans = []
            
            if user.credit_score >= 700:
                eligible_loans.append("✅ Personal Loan (up to ₹5,00,000 @ 10.5%)")
                eligible_loans.append("✅ Home Loan (up to ₹50,00,000 @ 8.4%)")
                eligible_loans.append("✅ Car Loan (up to ₹15,00,000 @ 9.2%)")
            
            if user.account_type == "Student" or user.credit_score >= 650:
                eligible_loans.append("✅ Education Loan (up to ₹20,00,000 @ 7.5%)")
            
            eligible_loans.append("✅ Medical Emergency Loan (up to ₹10,00,000 @ 0%)")
            
            response = f"""🏦 **Loan Eligibility for {user_name}**

**Credit Score:** {user.credit_score}/850
**Account Type:** {user.account_type}

**You are eligible for:**
"""
            for loan in eligible_loans:
                response += f"\n{loan}"
            
            if user.credit_score >= 750:
                response += "\n\n🌟 **Excellent Credit!** You qualify for our lowest interest rates and instant approval."
            elif user.credit_score >= 700:
                response += "\n\n✨ **Good Credit!** You have access to most loan products with competitive rates."
            elif user.credit_score < 700:
                response += "\n\n⚠️ **Note:** Your credit score is below 700. Consider improving it for better loan terms."
            
            response += "\n\nVisit the **Loans** tab to apply instantly!"
            return response
        return "Please log in to check your loan eligibility."

    # --- TRANSFER / PAYMENTS ---
    if "transfer" in msg or "send" in msg or "pay" in msg:
        if user:
            if user.savings_balance < 500:
                return f"""⚠️ **Low Balance Alert**

Your current savings balance is ₹{user.savings_balance:,.2f}, which is below the minimum transfer threshold.

**Recommended Actions:**
1. Deposit funds via the **Deposit Funds** tab
2. Transfer from Fixed Deposits to Savings
3. Contact support for assistance

Minimum balance for transfers: ₹500"""
            
            return f"""💸 **Money Transfer Guide**

**Your Available Balance:** ₹{user.savings_balance:,.2f}

**How to Transfer:**
1. Click on the **Money Transfer** tab
2. Enter recipient's name (e.g., Srijan, Bindusree)
3. Enter amount (max: ₹{user.savings_balance:,.2f})
4. Review and confirm
5. Instant transfer! ⚡

**Features:**
• Real-time processing
• Zero transfer fees
• Instant notifications
• Transaction history tracking

**Security:** All transfers are encrypted and verified."""
        return "Please log in to make transfers."

    # --- DEPOSIT ---
    if "deposit" in msg or "add money" in msg or "add funds" in msg:
        return f"""💰 **Deposit Funds**

**Quick Deposit Process:**
1. Navigate to the **Deposit Funds** tab
2. Enter the amount you want to add
3. Click **Confirm**
4. Your balance updates instantly! ⚡

**Deposit Methods:**
• Cash Deposit at Branch
• Cheque Deposit
• Online Transfer
• UPI Payment

**Benefits:**
• Instant credit to your account
• No deposit fees
• Earn interest on savings
• Build your financial portfolio

Current Savings Balance: ₹{user.savings_balance:,.2f if user else '0.00'}"""

    # --- WITHDRAW ---
    if "withdraw" in msg or "cash" in msg or "atm" in msg:
        if user:
            return f"""🏧 **Cash Withdrawal**

**Available Balance:** ₹{user.savings_balance:,.2f}

**Withdrawal Process:**
1. Go to **Quick Withdraw** tab
2. Enter amount (₹100 - ₹{min(user.savings_balance, 50000):,.2f})
3. Confirm transaction
4. Collect cash from ATM/Branch

**Daily Limits:**
• ATM: ₹50,000 per day
• Branch: No limit
• Contactless: ₹10,000 per transaction

**Free Withdrawals:** 5 per month at any ATM
**Charges:** ₹20 after 5 free transactions"""
        return "Please log in to withdraw cash."

    # --- CARDS ---
    if "card" in msg or "debit" in msg or "credit" in msg or "block" in msg:
        if user:
            card_count = len(user.cards)
            card_types = [c['type'] for c in user.cards]
            
            return f"""💳 **Card Management**

**Your Cards:** {card_count} active card(s)
• {', '.join(card_types)}

**Available Actions:**
• View card details
• Block/Unblock cards instantly
• Check transaction limits
• Request new cards

**Security Features:**
• Instant block/unblock
• Real-time fraud alerts
• Secure PIN management
• Contactless payments

Go to **My Cards** tab to manage your cards."""
        return "Please log in to manage your cards."

    # --- SUPPORT & HELP ---
    if "support" in msg or "help" in msg or "contact" in msg or "issue" in msg or "problem" in msg:
        return f"""🎧 **Customer Support**

**Get Help:**
• **Support Tab:** Create tickets for issues
• **AI Assistant:** Ask me anything (I'm here 24/7!)
• **Phone:** 1800-XXX-XXXX (Toll-free)
• **Email:** support@neobank.com

**Common Issues I Can Help With:**
• Account queries
• Transaction problems
• Loan applications
• Card issues
• Technical support

**Response Time:**
• AI Assistant: Instant
• Support Tickets: 24-48 hours
• Phone Support: Mon-Sat, 9 AM - 6 PM

What specific issue can I help you with?"""

    # --- CREDIT SCORE ---
    if "credit score" in msg or "cibil" in msg or "credit rating" in msg:
        if user:
            score = user.credit_score
            rating = "Excellent" if score >= 750 else "Good" if score >= 700 else "Fair" if score >= 650 else "Poor"
            
            return f"""📊 **Credit Score Report**

**Your Score:** {score}/850
**Rating:** {rating}

**What This Means:**
{f"🌟 Outstanding! You qualify for the best loan rates and premium credit cards." if score >= 750 else
 f"✨ Good standing! You have access to most financial products." if score >= 700 else
 f"⚠️ Fair. Work on improving for better loan terms." if score >= 650 else
 f"❌ Needs improvement. Focus on timely payments and reducing debt."}

**How to Improve:**
• Pay bills on time
• Keep credit utilization below 30%
• Maintain old credit accounts
• Avoid multiple loan applications

**Impact on Loans:**
• Personal Loan Rate: {10.5 if score >= 750 else 12.5 if score >= 700 else 15.0}%
• Home Loan Rate: {8.4 if score >= 750 else 9.0 if score >= 700 else 10.5}%"""
        return "Please log in to check your credit score."

    # --- ACCOUNT INFO ---
    if "account" in msg or "profile" in msg or "details" in msg:
        if user:
            return f"""👤 **Account Information**

**Name:** {user.name}
**Account Number:** {user.account_number}
**Email:** {user.email}
**Account Type:** {user.account_type}
**Credit Score:** {user.credit_score}/850

**Financial Summary:**
• Savings: ₹{user.savings_balance:,.2f}
• Fixed Deposits: ₹{user.fd_balance:,.2f}
• Investments: ₹{user.mutual_funds_balance:,.2f}
• Total Cards: {len(user.cards)}

**Account Status:** ✅ Active & Verified

Need to update your details? Visit the profile menu."""
        return "Please log in to view account details."

    # --- DEFAULT RESPONSE ---
    if user:
        return f"""🤖 **AI Banking Assistant**

Hi {user_name}! I'm here to help with all your banking needs.

**I can assist you with:**

💰 **Accounts & Balances**
• Check balance & portfolio
• View transaction history
• Account statements

💸 **Transactions**
• Money transfers
• Deposits & withdrawals
• Payment guidance

🏦 **Loans & Credit**
• Check loan eligibility
• View credit score
• Loan recommendations

💳 **Cards**
• Manage debit/credit cards
• Block/unblock cards
• Transaction limits

📊 **Financial Insights**
• Portfolio analysis
• Spending patterns
• Savings recommendations

🎧 **Support**
• Technical help
• Issue resolution
• General queries

**Just ask me anything!** For example:
• "What's my balance?"
• "How do I transfer money?"
• "Am I eligible for a loan?"
• "Show my transaction history"

What would you like to know?"""
    
    return "Welcome to NeoBank! Please log in to access personalized banking assistance."
