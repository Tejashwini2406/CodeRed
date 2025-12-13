"use client";
import React, { useEffect, useState, useRef } from 'react';
import { useRouter } from 'next/navigation';
import axios from 'axios';
import Avatar from '@/components/Avatar';
import { GlassCard, NeonButton, CyberInput, StatusBadge } from '@/components/ModernUI';
import { Send, Mic, FileText, CreditCard, PieChart, User, LogOut, Settings, HelpCircle, Download, RefreshCw, Activity, ShieldCheck, DollarSign, Home, Car, GraduationCap, Stethoscope, Wallet, ArrowRightLeft, Headphones, UserCircle, ScanLine, FileCheck, Ticket, CheckCircle2, UploadCloud, ChevronRight } from 'lucide-react';
import { translations, Language } from '@/components/Translations';

interface UserData {
    name: string;
    // balance: number; // REMOVED
    id: string;
    account_number: string;
    email: string;
    dob?: string;
    account_type: string;
    credit_score: number;

    // Financial Portfolio
    savings_balance: number;
    fd_balance: number;
    mutual_funds_balance: number;
    cards: {
        id: string;
        type: string;
        number: string;
        expiry: string;
        limit?: number;
        status?: string; // Added status field
    }[];
}

type LoanCategory = 'PERSONAL' | 'HOME' | 'CAR' | 'STUDENT' | 'MEDICAL';

interface LoanConfig {
    id: LoanCategory;
    title: string;
    icon: any;
    maxAmount: number;
    interest: string;
    desc: string;
    color: string;
}

const LOAN_TYPES: LoanConfig[] = [
    { id: 'PERSONAL', title: 'Personal Loan', icon: DollarSign, maxAmount: 500000, interest: '10.5%', desc: 'Instant credit for your needs', color: 'text-green-400' },
    { id: 'HOME', title: 'Home Loan', icon: Home, maxAmount: 50000000, interest: '8.4%', desc: 'Buy your dream home', color: 'text-blue-400' },
    { id: 'CAR', title: 'Car Loan', icon: Car, maxAmount: 5000000, interest: '9.2%', desc: 'Drive your dream car', color: 'text-red-400' },
    { id: 'STUDENT', title: 'Student Loan', icon: GraduationCap, maxAmount: 2000000, interest: '7.5%', desc: 'Invest in your future', color: 'text-yellow-400' },
    { id: 'MEDICAL', title: 'Medical Loan', icon: Stethoscope, maxAmount: 1000000, interest: '0%', desc: 'Emergency health support', color: 'text-pink-400' },
];

interface Transaction {
    timestamp: string;
    details: string;
    amount: number;
    type: string;
}

interface UserDataWithHistory extends UserData {
    history: Transaction[];
}

export default function Dashboard() {
    const router = useRouter();
    const [user, setUser] = useState<UserDataWithHistory | null>(null);
    // const [balance, setBalance] = useState(0); // REMOVED - Using user.savings_balance now
    const [activeTab, setActiveTab] = useState('chat');
    const [showProfileMenu, setShowProfileMenu] = useState(false);

    // Support State
    const [ticketSubject, setTicketSubject] = useState("");
    const [ticketMessage, setTicketMessage] = useState("");
    const [ticketPriority, setTicketPriority] = useState("medium");
    const [tickets, setTickets] = useState<any[]>([]);


    // Feature States
    const [lang, setLang] = useState<Language>('en');
    const t = translations[lang];

    const [messages, setMessages] = useState<{ sender: string, text: string }[]>([]);
    const [inputText, setInputText] = useState("");

    // Transaction & KYC States
    const [amount, setAmount] = useState("");
    const [receiver, setReceiver] = useState("");
    const [statusMsg, setStatusMsg] = useState<{ type: 'success' | 'error', text: string } | null>(null);
    const [iotStatus, setIotStatus] = useState<number>(0); // IoT Sensor Status
    const [isQuantumSecure, setIsQuantumSecure] = useState(false); // PQC State
    const [loading, setLoading] = useState(false);
    const [kycData, setKycData] = useState<any>(null);

    // Advanced Loan State
    const [loanStep, setLoanStep] = useState<number>(0);
    const [selectedLoan, setSelectedLoan] = useState<LoanCategory | null>(null);
    const [uploadedDocs, setUploadedDocs] = useState<Record<string, boolean>>({});
    const [activeDoc, setActiveDoc] = useState<string | null>(null);
    const [processingStep, setProcessingStep] = useState<string>("");
    const fileInputRef = useRef<HTMLInputElement>(null);
    const messagesEndRef = useRef<HTMLDivElement>(null); // NEW: Scroll Ref

    // STT State
    const [isListening, setIsListening] = useState(false);

    // Auto-scroll to bottom of chat
    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    };

    useEffect(() => {
        scrollToBottom();
    }, [messages]); // Scroll whenever messages change

    useEffect(() => {
        setStatusMsg(null);
        setAmount("");
        setReceiver("");
    }, [activeTab]);

    useEffect(() => {
        const stored = localStorage.getItem('user');
        if (!stored) {
            router.push('/login');
            return;
        }
        try {
            const u = JSON.parse(stored);
            fetchLatestUserData(u.name);
        } catch (e) {
            console.error("Failed to parse user data", e);
            router.push('/login');
        }
    }, [router]);


    const speak = (text: string) => {
        if ('speechSynthesis' in window) {
            window.speechSynthesis.cancel();
            if (activeTab === 'chat' || activeTab === 'loans') {
                const utterance = new SpeechSynthesisUtterance(text);
                utterance.lang = lang === 'hi' ? 'hi-IN' : lang === 'kn' ? 'kn-IN' : 'en-US';
                window.speechSynthesis.speak(utterance);
            }
        }
    };

    const startListening = () => {
        if (!('webkitSpeechRecognition' in window)) {
            alert("Speech recognition not supported in this browser. Please use Chrome.");
            return;
        }
        const SpeechRecognition = (window as any).webkitSpeechRecognition;
        const recognition = new SpeechRecognition();
        recognition.continuous = false;
        recognition.interimResults = false;
        recognition.lang = lang === 'hi' ? 'hi-IN' : lang === 'kn' ? 'kn-IN' : 'en-US';
        setIsListening(true);
        recognition.onresult = (event: any) => {
            const transcript = event.results[0][0].transcript;
            setInputText(transcript);
            handleSend(transcript);
        };
        recognition.onend = () => setIsListening(false);
        recognition.onerror = () => setIsListening(false);
        recognition.start();
    };

    // PQC Initialization
    useEffect(() => {
        axios.get('http://127.0.0.1:8000/pqc/key')
            .then(res => {
                if (res.data.status === 'success') {
                    setIsQuantumSecure(true);
                    console.log("🔒 PQC Active:", res.data.algorithm);
                }
            })
            .catch(err => console.error("PQC Setup Failed:", err));
    }, []);

    // Fetch User Data & Initial Setup
    const fetchLatestUserData = async (name: string) => {
        try {
            const res = await axios.get(`http://127.0.0.1:8000/user/${name}`);
            const userData = res.data.user;
            const history = res.data.history;

            const fullUser = { ...userData, history };
            setUser(fullUser);
            localStorage.setItem('user', JSON.stringify(fullUser));
            // setBalance(userData.balance); // REMOVED

            if (messages.length === 0) {
                const welcomeMsg = `${translations['en'].welcome}, ${userData.name}!`;
                setMessages([{ sender: 'bot', text: welcomeMsg }]);
                speak(welcomeMsg);
            }
        } catch (e) {
            console.error("Failed to fetch latest user data", e);
        }
    };

    // Sensor Polling for Auto-Logout
    useEffect(() => {
        const checkSensor = async () => {
            try {
                const res = await axios.get('http://127.0.0.1:8000/iot/status');
                const val = res.data.ultrasonic;
                console.log("Sensor Poll Value:", val);
                setIotStatus(val); // Update UI

                if (val === -1 || val > 100) {
                    console.warn(`Ultrasonic sensor triggered logout! Value: ${val}`);
                    localStorage.removeItem('user');
                    router.push('/');
                }
            } catch (e) {
                // Ignore errors to prevent console spam if backend is down
            }
        };

        const interval = setInterval(checkSensor, 2000); // Check every 2 seconds
        return () => clearInterval(interval);
    }, [router]);



    const handleSend = async (textOverride?: string) => {
        const msg = textOverride || inputText;
        if (!msg.trim()) return;
        setMessages(prev => [...prev, { sender: 'user', text: msg }]);
        setInputText("");
        try {
            const res = await axios.post('http://127.0.0.1:8000/chat', { message: msg, user: user?.name });
            const botReply = res.data.response;
            setMessages(prev => [...prev, { sender: 'bot', text: botReply }]);
            speak(botReply);
        } catch (e) {
            setMessages(prev => [...prev, { sender: 'bot', text: "Connectivity Error." }]);
        }
    };

    const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>, isLoan = false) => {
        if (e.target.files && e.target.files[0] && user) {
            setLoading(true);
            const formData = new FormData();
            formData.append('file', e.target.files[0]);
            formData.append('user_name', user.name);
            try {
                const res = await axios.post('http://127.0.0.1:8000/ocr/kyc', formData, {
                    headers: { 'Content-Type': 'multipart/form-data' }
                });
                if (isLoan) {
                    setStatusMsg({ type: 'success', text: "Loan Eligibility Verified via OCR!" });
                    speak("Loan eligibility verified. You may now apply.");
                } else {
                    setKycData(res.data);
                    setStatusMsg({ type: 'success', text: t.feedback.success_kyc });
                    speak(t.feedback.success_kyc);
                }
            } catch (err) {
                setStatusMsg({ type: 'error', text: "Verification failed." });
            } finally {
                setLoading(false);
            }
        }
    };

    const handleTransaction = async (type: 'transfer' | 'withdraw' | 'deposit') => {
        if (!user || !amount) {
            setStatusMsg({ type: 'error', text: "Enter Amount" });
            return;
        }
        setLoading(true);
        setStatusMsg(null);
        try {
            let res;
            const payload = { user: user.name, amount: parseFloat(amount) };
            if (type === 'transfer') {
                if (!receiver) {
                    setStatusMsg({ type: 'error', text: "Enter Receiver" });
                    setLoading(false);
                    return;
                }
                res = await axios.post('http://127.0.0.1:8000/banking/transfer', { sender: user.name, receiver, amount: parseFloat(amount) });
            } else if (type === 'withdraw') {
                res = await axios.post('http://127.0.0.1:8000/banking/withdraw', payload);
            } else if (type === 'deposit') {
                res = await axios.post('http://127.0.0.1:8000/banking/deposit', payload);
            }
            if (res?.data.status === 'success') {
                // setBalance(res.data.new_balance); // REMOVED
                setStatusMsg({ type: 'success', text: `${t.feedback.success_trans} \u20B9${res.data.new_balance}` });
                speak(`${t.feedback.success_trans} ${res.data.new_balance}`);
                setAmount("");
                fetchLatestUserData(user.name); // Updates user state which contains savings_balance
            }
        } catch (e: any) {
            setStatusMsg({ type: 'error', text: e.response?.data?.detail || e.message || "Failed" });
            speak(t.feedback.fail_trans);
        } finally {
            setLoading(false);
        }
    };

    if (!user) return <div className="min-h-screen bg-slate-950 text-white flex items-center justify-center font-bold text-xl tracking-widest animate-pulse">AUTHENTICATING...</div>;

    const navItems = [
        { id: 'chat', label: t.nav.chat, icon: Mic },
        { id: 'statements', label: t.nav.statements, icon: FileText },
        { id: 'cards', label: t.nav.cards, icon: CreditCard },
        { id: 'loans', label: t.nav.loans, icon: DollarSign },
        { id: 'transfer', label: t.nav.transfer, icon: ArrowRightLeft },
        { id: 'withdraw', label: t.nav.withdraw, icon: Wallet },
        { id: 'deposit', label: t.nav.deposit, icon: Wallet },
        { id: 'support', label: t.nav.support, icon: Headphones },
    ];

    return (
        <div className="h-screen bg-brand-bg text-brand-text flex flex-col font-sans overflow-hidden">
            <div className="fixed top-0 left-0 w-full h-full pointer-events-none overflow-hidden z-0">
                <div className="absolute top-[-20%] left-[-10%] w-[800px] h-[800px] bg-brand-blue/5 rounded-full blur-[120px] animate-float" />
                <div className="absolute bottom-[-20%] right-[-10%] w-[600px] h-[600px] bg-brand-sky/5 rounded-full blur-[120px]" style={{ animationDelay: '1.5s' }} />
            </div>

            <nav className="w-full bg-white z-50 border-b border-brand-grey/20 px-6 py-4 flex items-center justify-between shadow-sm flex-shrink-0 relative">
                <div className="flex items-center gap-8">
                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-brand-blue rounded-xl flex items-center justify-center text-white shadow-lg shadow-brand-blue/20">
                            <Activity className="w-6 h-6" />
                        </div>
                        <span className="text-2xl font-bold text-brand-dark tracking-tight">NeoBank</span>
                    </div>

                    <div className="hidden lg:flex items-center gap-1">
                        {navItems.map((item) => (
                            <button
                                key={item.id}
                                onClick={() => setActiveTab(item.id)}
                                className={`flex items-center space-x-2 px-4 py-2.5 rounded-xl transition-all duration-200 font-bold text-sm ${activeTab === item.id
                                    ? 'bg-brand-blue text-white shadow-md shadow-brand-blue/20 transform scale-105'
                                    : 'text-brand-grey hover:bg-brand-bg hover:text-brand-dark'
                                    }`}
                            >
                                <item.icon className={`w-4 h-4 ${activeTab === item.id ? 'text-white' : 'text-current'}`} />
                                <span>{item.label}</span>
                            </button>
                        ))}
                    </div>
                </div>

                <div className="flex items-center gap-4">
                    <div className="hidden md:flex bg-brand-bg rounded-lg p-1">
                        {(['en', 'hi', 'kn'] as Language[]).map((l) => (
                            <button
                                key={l}
                                onClick={() => setLang(l)}
                                className={`px-3 py-1 rounded-md text-xs font-bold transition-all ${lang === l ? 'bg-white text-brand-blue shadow-sm' : 'text-brand-grey hover:text-brand-dark'}`}
                            >
                                {l.toUpperCase()}
                            </button>
                        ))}
                    </div>

                    <div className="relative">
                        <div
                            className="flex items-center gap-3 pl-4 border-l border-brand-grey/20 cursor-pointer hover:opacity-80 transition-opacity"
                            onClick={() => setShowProfileMenu(!showProfileMenu)}
                        >
                            <div className="text-right hidden md:block">
                                <div className="text-sm font-bold text-brand-dark">{user.name}</div>
                                <div className="text-xs text-brand-grey font-mono flex items-center justify-end gap-1">
                                    <span className="w-2 h-2 rounded-full bg-brand-teal"></span>
                                    {user.account_type || 'Savings'}
                                </div>
                            </div>
                            <div className="bg-brand-blue/10 p-1 rounded-full"><UserCircle className="w-8 h-8 text-brand-blue" /></div>
                        </div>

                        {showProfileMenu && (
                            <div className="absolute right-0 top-full mt-2 w-64 bg-white rounded-xl shadow-xl border border-brand-grey/10 p-4 z-50 animate-in fade-in slide-in-from-top-2">
                                <div className="border-b border-brand-grey/10 pb-3 mb-3">
                                    <div className="font-bold text-brand-dark">{user.name}</div>
                                    <div className="text-xs text-brand-grey">{user.email}</div>
                                </div>
                                <div className="space-y-1 mb-4">
                                    <div className="flex justify-between text-sm"><span className="text-brand-grey">Account Type</span><span className="font-medium text-brand-blue">{user.account_type || 'Savings'}</span></div>
                                    <div className="flex justify-between text-sm"><span className="text-brand-grey">Credit Score</span><span className={`font-bold ${user.credit_score >= 700 ? 'text-brand-teal' : 'text-brand-error'}`}>{user.credit_score}</span></div>
                                </div>
                                <button
                                    onClick={() => router.push('/')}
                                    className="w-full flex items-center justify-center space-x-2 p-2 rounded-lg bg-brand-error/5 text-brand-error hover:bg-brand-error/10 font-bold text-sm transition-colors"
                                >
                                    <LogOut className="w-4 h-4" />
                                    <span>{t.actions.end_session}</span>
                                </button>
                            </div>
                        )}
                    </div>
                </div>
            </nav>

            <main className="flex-1 overflow-y-auto relative z-10 p-4 md:p-8 pb-24">
                <header className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4 animate-slide-up">
                    <div>
                        <h1 className="text-3xl font-bold text-brand-dark tracking-tight">{t.welcome}, <span className="text-brand-blue">{user.name.split(' ')[0]}</span> 👋</h1>
                        <p className="text-brand-grey font-medium mt-1">Here is your financial overview for today.</p>
                    </div>
                    <div className="flex flex-wrap gap-4 w-full md:w-auto">
                        {/* Portfolio Summary Widget */}
                        <div className="flex gap-4">
                            <GlassCard className="px-6 py-4 bg-white border border-brand-grey/20 shadow-sm !rounded-2xl min-w-[180px]">
                                <div className="p-2 bg-brand-blue/10 rounded-lg text-brand-blue w-fit mb-2"><Wallet className="w-5 h-5" /></div>
                                <div className="text-xs text-brand-grey font-bold uppercase tracking-wider">Savings</div>
                                <div className="text-xl font-mono font-bold text-brand-dark">{"\u20B9"}{user.savings_balance.toLocaleString()}</div>
                            </GlassCard>

                            <GlassCard className="hidden md:block px-6 py-4 bg-white border border-brand-grey/20 shadow-sm !rounded-2xl min-w-[180px]">
                                <div className="p-2 bg-brand-teal/10 rounded-lg text-brand-teal w-fit mb-2"><Ticket className="w-5 h-5" /></div>
                                <div className="text-xs text-brand-grey font-bold uppercase tracking-wider">Fixed Deposits</div>
                                <div className="text-xl font-mono font-bold text-brand-dark">{"\u20B9"}{user.fd_balance.toLocaleString()}</div>
                            </GlassCard>

                            <GlassCard className="hidden md:block px-6 py-4 bg-white border border-brand-grey/20 shadow-sm !rounded-2xl min-w-[180px]">
                                <div className="p-2 bg-brand-warning/10 rounded-lg text-brand-warning w-fit mb-2"><Activity className="w-5 h-5" /></div>
                                <div className="text-xs text-brand-grey font-bold uppercase tracking-wider">Investments</div>
                                <div className="text-xl font-mono font-bold text-brand-dark">{"\u20B9"}{user.mutual_funds_balance.toLocaleString()}</div>
                            </GlassCard>
                        </div>
                    </div>
                </header>

                <div className="grid grid-cols-1 gap-6 min-h-[500px]">
                    <div className="flex flex-col">
                        <GlassCard className="flex-1 p-0 flex flex-col h-full min-h-[600px] bg-white shadow-md border border-brand-grey/10 relative overflow-hidden">

                            {activeTab === 'chat' && (
                                <div className="h-full flex flex-col animate-fade-in relative bg-slate-50/50">
                                    {/* Chat Header */}
                                    <div className="flex items-center justify-between p-4 border-b border-brand-grey/10 bg-white/80 backdrop-blur-md sticky top-0 z-10">
                                        <div className="flex items-center gap-4">
                                            {/* Existing header content if any */}
                                            <div className="px-3 py-1 bg-gray-100 rounded-full text-xs font-mono text-gray-500">
                                                IoT Sensor: {iotStatus === -1 ? 'Error' : `${iotStatus}cm`}
                                            </div>
                                            {/* Quantum Badge */}
                                            {isQuantumSecure && (
                                                <div className="flex items-center gap-1 px-3 py-1 bg-purple-100 border border-purple-200 rounded-full text-xs font-semibold text-purple-700 animate-pulse">
                                                    <ShieldCheck className="w-3 h-3" />
                                                    <span>Quantum Secured (LWE-128)</span>
                                                </div>
                                            )}
                                        </div>
                                        <div className="flex items-center gap-3">
                                            <div className="bg-brand-blue/10 p-2 rounded-xl">
                                                <Activity className="w-5 h-5 text-brand-blue" />
                                            </div>
                                            <div>
                                                <h3 className="font-bold text-brand-dark text-sm">AI Concierge</h3>
                                                <div className="text-[10px] uppercase font-bold text-brand-teal flex items-center gap-1.5 tracking-wider">
                                                    <span className="w-1.5 h-1.5 rounded-full bg-brand-teal animate-pulse" />
                                                    Online
                                                </div>
                                            </div>
                                        </div>
                                        <div className="transform scale-75 origin-right">
                                            <Avatar talking={isListening} />
                                        </div>
                                    </div>

                                    {/* Messages List - Fixed Height & Scroll */}
                                    <div className="flex-1 overflow-y-auto p-4 space-y-4 custom-scrollbar scroll-smooth">
                                        {messages.length === 0 && (
                                            <div className="flex flex-col items-center justify-center h-full text-brand-grey opacity-50 space-y-2">
                                                <Activity className="w-12 h-12" />
                                                <p className="text-sm">Start a conversation...</p>
                                            </div>
                                        )}
                                        {messages.map((m, i) => (
                                            <div key={i} className={`flex ${m.sender === 'user' ? 'justify-end' : 'justify-start'} animate-in slide-in-from-bottom-2 duration-300`}>
                                                <div className={`max-w-[80%] px-5 py-3 rounded-2xl text-sm shadow-sm leading-relaxed whitespace-pre-wrap ${m.sender === 'user'
                                                    ? 'bg-brand-blue text-white rounded-br-none shadow-brand-blue/20'
                                                    : 'bg-white text-brand-dark rounded-bl-none border border-brand-grey/5 shadow-sm'
                                                    }`}>
                                                    {m.text.split('**').map((part, index) =>
                                                        index % 2 === 1 ? <strong key={index}>{part}</strong> : part
                                                    )}
                                                </div>
                                            </div>
                                        ))}
                                        {/* Invisible div to scroll to */}
                                        <div ref={messagesEndRef} className="h-1" />
                                    </div>

                                    {/* Smart Prompts Chips */}
                                    <div className="px-4 py-2 flex gap-2 overflow-x-auto no-scrollbar">
                                        {[
                                            { label: "Check Savings", action: "What's my balance?" },
                                            { label: "My Cards", action: "Show my debit cards" },
                                            { label: "Loan Status", action: "Am I eligible for a loan?" }
                                        ].map((chip, idx) => (
                                            <button
                                                key={idx}
                                                onClick={() => {
                                                    if (chip.label === "My Cards") setActiveTab('cards');
                                                    else handleSend(chip.action);
                                                }}
                                                className="whitespace-nowrap px-3 py-1.5 rounded-full bg-brand-blue/5 text-brand-blue text-xs font-semibold hover:bg-brand-blue/10 transition-colors border border-brand-blue/10"
                                            >
                                                {chip.label}
                                            </button>
                                        ))}
                                    </div>

                                    {/* Input Area - Sticky Bottom */}
                                    <div className="p-4 bg-white border-t border-brand-grey/10 relative z-20 shadow-[0_-5px_20px_rgba(0,0,0,0.02)]">
                                        <div className="flex gap-3 items-center">
                                            <button
                                                onClick={startListening}
                                                className={`p-3 rounded-xl transition-all duration-300 ${isListening ? 'bg-red-500 text-white animate-pulse shadow-lg shadow-red-500/30' : 'bg-brand-bg text-brand-grey hover:bg-brand-blue/10 hover:text-brand-blue'}`}
                                            >
                                                <Mic className="w-5 h-5" />
                                            </button>
                                            <div className="flex-1">
                                                <CyberInput
                                                    value={inputText}
                                                    onChange={(e) => setInputText(e.target.value)}
                                                    onKeyDown={(e) => e.key === 'Enter' && handleSend()}
                                                    placeholder="Type your request here..."
                                                    className="w-full bg-brand-bg border-transparent focus:bg-white focus:border-brand-blue/30 pl-4 py-3 shadow-inner rounded-xl"
                                                />
                                            </div>
                                            <NeonButton onClick={() => handleSend()} className="px-4 py-3 shadow-none rounded-xl bg-brand-blue hover:bg-brand-dark" disabled={!inputText.trim()}>
                                                <Send className="w-5 h-5" />
                                            </NeonButton>
                                        </div>
                                    </div>
                                </div>
                            )}

                            {['transfer', 'withdraw', 'deposit'].includes(activeTab) && (
                                <div className="flex flex-col items-center justify-center h-full animate-fade-in p-8">
                                    <h2 className="text-2xl font-bold mb-6 capitalize text-brand-dark">{t.nav[activeTab as keyof typeof t.nav]}</h2>
                                    <div className="w-full max-w-md space-y-6">
                                        {activeTab === 'transfer' && (
                                            <div className="space-y-2">
                                                <label className="text-xs font-semibold text-brand-grey uppercase tracking-wider">{t.labels.recipient}</label>
                                                <CyberInput value={receiver} onChange={(e) => setReceiver(e.target.value)} placeholder={t.labels.enter_name} />
                                            </div>
                                        )}
                                        <div className="space-y-2">
                                            <label className="text-xs font-semibold text-brand-grey uppercase tracking-wider">{t.labels.amount}</label>
                                            <CyberInput type="number" value={amount} onChange={(e) => setAmount(e.target.value)} placeholder="0.00" className="text-2xl font-mono text-brand-dark font-bold" />
                                        </div>
                                        <NeonButton onClick={() => handleTransaction(activeTab as any)} disabled={loading} className="w-full py-4 text-lg">
                                            {loading ? t.actions.processing : t.actions.confirm}
                                        </NeonButton>
                                        {statusMsg && <div className={`text-center text-sm font-medium ${statusMsg.type === 'success' ? 'text-brand-teal' : 'text-brand-error'}`}>{statusMsg.text}</div>}
                                    </div>
                                </div>
                            )}

                            {activeTab === 'statements' && (
                                <div className="h-full overflow-y-auto animate-fade-in p-6">
                                    <div className="mb-6">
                                        <h2 className="text-2xl font-bold text-brand-dark flex items-center"><FileText className="mr-3 text-brand-blue" /> {t.nav.statements}</h2>
                                    </div>
                                    {user.history && user.history.length > 0 ? (
                                        <div className="rounded-2xl border border-brand-grey/20 overflow-hidden">
                                            <table className="w-full text-left text-sm">
                                                <thead className="bg-brand-bg text-brand-grey text-xs uppercase tracking-wider font-semibold">
                                                    <tr><th className="p-4">Date</th><th className="p-4">Description</th><th className="p-4 text-right">Amount</th></tr>
                                                </thead>
                                                <tbody className="divide-y divide-brand-grey/10 bg-white">
                                                    {user.history.slice().reverse().map((txn, i) => (
                                                        <tr key={i} className="hover:bg-brand-bg/50 transition-colors">
                                                            <td className="p-4 text-brand-text font-medium">{new Date(txn.timestamp).toLocaleDateString()}</td>
                                                            <td className="p-4">
                                                                <div className="font-bold text-brand-dark">{txn.type}</div>
                                                                <div className="text-xs text-brand-grey mt-0.5">{txn.details}</div>
                                                            </td>
                                                            <td className={`p-4 text-right font-mono font-bold ${['DEPOSIT', 'TRANSFER_IN'].includes(txn.type) ? 'text-brand-teal' : 'text-brand-text'}`}>
                                                                {['DEPOSIT', 'TRANSFER_IN'].includes(txn.type) ? '+' : '-'} {"\u20B9"}{txn.amount.toLocaleString()}
                                                            </td>
                                                        </tr>
                                                    ))}
                                                </tbody>
                                            </table>
                                        </div>
                                    ) : (
                                        <div className="flex flex-col items-center justify-center h-64 text-brand-grey">
                                            <FileText className="w-12 h-12 mb-4 opacity-20" />
                                            <div>No transactions found.</div>
                                        </div>
                                    )}
                                </div>
                            )}



                            {activeTab === 'cardless' && (
                                <div className="h-full flex flex-col items-center justify-center p-8 animate-fade-in text-center">
                                    <h2 className="text-2xl font-bold mb-2 text-brand-dark">Cardless Cash Withdrawal</h2>
                                    <p className="text-brand-grey mb-8">Scan this QR at any NeoBank ATM to withdraw cash instantly.</p>

                                    <div className="p-4 bg-white rounded-2xl shadow-xl border border-brand-grey/10 mb-8">
                                        <div className="w-64 h-64 bg-brand-dark flex items-center justify-center rounded-xl relative overflow-hidden">
                                            {/* Simulated QR Pattern */}
                                            <div className="absolute inset-0 opacity-20 bg-[url('https://upload.wikimedia.org/wikipedia/commons/d/d0/QR_code_for_mobile_English_Wikipedia.svg')] bg-cover bg-center" />
                                            <div className="z-10 bg-white p-2 rounded-lg"><Activity className="w-8 h-8 text-brand-dark" /></div>
                                            <div className="absolute top-0 w-full h-1 bg-brand-teal shadow-[0_0_15px_rgba(10,191,142,0.8)] animate-[scan_2s_ease-in-out_infinite]" />
                                        </div>
                                    </div>

                                    <div className="flex items-center gap-2 text-brand-error font-mono font-bold text-xl animate-pulse">
                                        <span className="w-2 h-2 rounded-full bg-brand-error" /> Expires in 14:59
                                    </div>
                                </div>
                            )}

                            {activeTab === 'cards' && (
                                <div className="h-full overflow-y-auto p-8 animate-fade-in">
                                    <h2 className="text-2xl font-bold mb-6 text-brand-dark">My Cards</h2>
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                                        {user.cards.length > 0 ? user.cards.map((card, idx) => (
                                            <div key={idx} className="flex flex-col gap-4">
                                                <div className={`w-full max-w-sm h-[220px] rounded-3xl relative p-8 text-white overflow-hidden transform hover:-translate-y-2 transition-transform duration-500 shadow-xl ${card.status === 'Blocked' ? 'grayscale' : 'bg-gradient-to-br from-[#0A4D8C] to-[#062F5B] shadow-brand-blue/30'}`}>
                                                    <div className="absolute top-[-50%] right-[-50%] w-64 h-64 bg-white/10 rounded-full blur-3xl opacity-50"></div>
                                                    <div className="flex justify-between items-start mb-8 relative z-10">
                                                        <span className="font-bold tracking-widest text-lg flex items-center gap-2"><div className="w-6 h-6 rounded-full bg-white/20" /> NeoBank</span>
                                                        <span className="px-2 py-1 rounded bg-white/20 text-[10px] font-bold uppercase">{card.type}</span>
                                                    </div>
                                                    <div className="text-2xl tracking-widest font-mono mb-6 text-shadow-sm">{card.number}</div>
                                                    <div className="flex justify-between relative z-10">
                                                        <div><div className="text-[10px] uppercase opacity-70 mb-1">Holder</div><div className="font-bold tracking-wide">{user.name.toUpperCase()}</div></div>
                                                        <div><div className="text-[10px] uppercase opacity-70 mb-1">Expires</div><div className="font-bold tracking-wide">{card.expiry}</div></div>
                                                    </div>
                                                    {card.status === 'Blocked' && (
                                                        <div className="absolute inset-0 flex items-center justify-center bg-black/60 font-bold tracking-widest text-2xl uppercase border-4 border-red-500 rounded-3xl m-1">BLOCKED</div>
                                                    )}
                                                </div>

                                                <div className="max-w-sm">
                                                    <NeonButton
                                                        variant="danger"
                                                        className={`text-xs py-2 h-auto w-full ${card.status === 'Blocked' ? 'bg-green-600 hover:bg-green-700' : ''}`}
                                                        onClick={() => {
                                                            const newStatus = card.status === 'Active' ? 'Blocked' : 'Active';
                                                            const updatedCards = [...user.cards];
                                                            updatedCards[idx].status = newStatus;
                                                            setUser({ ...user, cards: updatedCards });
                                                            speak(`Card ${newStatus.toLowerCase()}.`);
                                                        }}
                                                    >
                                                        {card.status === 'Active' ? 'Block Card' : 'Unblock Card'}
                                                    </NeonButton>
                                                </div>
                                            </div>
                                        )) : (
                                            <div className="col-span-2 text-center text-brand-grey py-12">No active cards found. Contact support to apply.</div>
                                        )}
                                    </div>
                                </div>
                            )}

                            {activeTab === 'loans' && (
                                <div className="h-full flex flex-col p-6 overflow-y-auto animate-fade-in">
                                    <div className="flex items-center justify-between mb-8">
                                        <div className="flex items-center gap-3">
                                            <div className="p-3 bg-brand-blue/10 rounded-xl text-brand-blue"><DollarSign /></div>
                                            <div>
                                                <h2 className="text-2xl font-bold text-brand-dark">Lending Center</h2>
                                                <div className="text-xs text-brand-grey flex gap-2 font-medium">
                                                    {['Selection', 'Eligibility', 'Documents', 'Processing', 'Status'].map((s, i) => (
                                                        <span key={s} className={i === loanStep ? "text-brand-blue font-bold" : i < loanStep ? "text-brand-teal" : "opacity-40"}>{s} {i < 4 && "›"}</span>
                                                    ))}
                                                </div>
                                            </div>
                                        </div>
                                    </div>

                                    {loanStep === 0 && (
                                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 animate-in fade-in slide-in-from-bottom-4">
                                            {LOAN_TYPES.map((type) => (
                                                <GlassCard
                                                    key={type.id}
                                                    className="p-6 cursor-pointer hover:bg-brand-bg transition-all border-l-4 hover:scale-[1.02] shadow-sm bg-white"
                                                    style={{ borderLeftColor: type.color.includes('green') ? '#22c55e' : type.color.includes('blue') ? '#3b82f6' : type.color.includes('red') ? '#ef4444' : type.color.includes('yellow') ? '#eab308' : '#ec4899' }}
                                                    onClick={() => {
                                                        setSelectedLoan(type.id);
                                                        setLoanStep(1);
                                                        speak(`You selected ${type.title}. Let's check your eligibility.`);
                                                    }}
                                                >
                                                    <div className={`p-4 rounded-full w-fit mb-4 bg-brand-bg text-brand-dark`}><type.icon className="w-8 h-8" /></div>
                                                    <h3 className="text-xl font-bold text-brand-dark mb-1">{type.title}</h3>
                                                    <p className="text-sm text-brand-grey mb-4 h-10">{type.desc}</p>
                                                    <div className="flex justify-between items-center text-xs font-mono bg-brand-bg p-2 rounded-lg text-brand-text">
                                                        <span>Rate: <span className="text-brand-dark font-bold">{type.interest}</span></span>
                                                        <span>Max: <span className="text-brand-dark font-bold">{(type.maxAmount / 100000).toFixed(1)}L</span></span>
                                                    </div>
                                                </GlassCard>
                                            ))}
                                        </div>
                                    )}

                                    {loanStep === 1 && selectedLoan && (
                                        <div className="max-w-xl mx-auto w-full animate-in fade-in slide-in-from-right-8 space-y-6">
                                            <h3 className="text-xl font-bold flex items-center gap-2 text-brand-dark"><CheckCircle2 className="text-brand-blue" /> Eligibility Check</h3>
                                            <GlassCard className="p-8 space-y-6 bg-white shadow-md border border-brand-grey/20">
                                                <div className="grid grid-cols-2 gap-4">
                                                    <div>
                                                        <label className="text-xs text-brand-grey mb-1 block uppercase font-bold">Monthly Income</label>
                                                        <CyberInput type="number" defaultValue="85000" />
                                                    </div>
                                                    <div>
                                                        <label className="text-xs text-brand-grey mb-1 block uppercase font-bold">Credit Score</label>
                                                        <CyberInput defaultValue={user?.credit_score.toString()} readOnly className="bg-green-50 text-green-600 border-green-200 font-bold" />
                                                    </div>
                                                </div>
                                                {selectedLoan === 'HOME' && (
                                                    <div><label className="text-xs text-brand-grey mb-1 block uppercase font-bold">Property Value</label><CyberInput type="number" defaultValue="6500000" /></div>
                                                )}
                                                {selectedLoan === 'CAR' && (
                                                    <div><label className="text-xs text-brand-grey mb-1 block uppercase font-bold">Vehicle Dealer Quote</label><CyberInput type="number" defaultValue="1200000" /></div>
                                                )}
                                                {selectedLoan === 'STUDENT' && (
                                                    <div><label className="text-xs text-brand-grey mb-1 block uppercase font-bold">University Admission Number</label><CyberInput defaultValue="UNI-2025-8829" /></div>
                                                )}
                                                <NeonButton className="w-full" onClick={() => setLoanStep(2)}>Check & Proceed</NeonButton>
                                            </GlassCard>
                                            <button onClick={() => setLoanStep(0)} className="text-sm text-brand-grey hover:text-brand-dark w-full underline decoration-dashed">Cancel Application</button>
                                        </div>
                                    )}

                                    {loanStep === 2 && selectedLoan && (
                                        <div className="max-w-xl mx-auto w-full animate-in fade-in slide-in-from-right-8 space-y-6">
                                            <h3 className="text-xl font-bold flex items-center gap-2 text-brand-dark"><UploadCloud className="text-brand-blue" /> Upload Documents</h3>
                                            <GlassCard className="p-8 space-y-6 bg-white shadow-md border border-brand-grey/20">
                                                <p className="text-sm text-brand-grey">Please upload the following required documents for <b>{LOAN_TYPES.find(l => l.id === selectedLoan)?.title}</b> to proceed with your application.</p>
                                                <div className="space-y-3">
                                                    {['Identity Proof (Aadhaar/PAN)', 'Income Proof (Payslips)', selectedLoan === 'HOME' ? 'Property Deed' : selectedLoan === 'CAR' ? 'Dealer Quotation' : selectedLoan === 'MEDICAL' ? 'Hospital Bill' : 'Bank Statements'].map((doc) => (
                                                        <div key={doc} className="flex items-center justify-between p-4 bg-brand-bg rounded-xl border border-brand-grey/10 transition-colors hover:border-brand-blue/30">
                                                            <div className="flex items-center gap-3">
                                                                <FileText className={`w-5 h-5 ${uploadedDocs[doc] ? 'text-brand-teal' : 'text-brand-grey'}`} />
                                                                <span className="text-sm font-medium text-brand-dark">{doc}</span>
                                                            </div>
                                                            {uploadedDocs[doc] ? <CheckCircle2 className="text-brand-teal w-6 h-6" /> : <div className="text-xs font-bold text-brand-blue cursor-pointer hover:underline" onClick={() => { setActiveDoc(doc); setTimeout(() => fileInputRef.current?.click(), 0); }}>Select File</div>}
                                                        </div>
                                                    ))}
                                                </div>
                                                <input ref={fileInputRef} type="file" className="hidden" onChange={(e) => {
                                                    if (activeDoc && e.target.files?.[0]) {
                                                        const file = e.target.files[0];
                                                        setLoading(true);
                                                        setTimeout(() => {
                                                            setLoading(false);
                                                            setUploadedDocs(prev => ({ ...prev, [activeDoc]: true }));
                                                            setActiveDoc(null);
                                                        }, 1000);
                                                        e.target.value = "";
                                                    }
                                                }} />
                                                <NeonButton
                                                    className={`w-full ${Object.keys(uploadedDocs).length < 2 ? 'opacity-50 cursor-not-allowed' : ''}`}
                                                    disabled={Object.keys(uploadedDocs).length < (selectedLoan === 'HOME' || selectedLoan === 'CAR' || selectedLoan === 'MEDICAL' ? 3 : 2)}
                                                    onClick={() => {
                                                        setLoanStep(3);
                                                        setProcessingStep("Initiating AI Verification...");
                                                        setTimeout(() => setProcessingStep("Verifying Identity Documents..."), 1500);
                                                        setTimeout(() => setProcessingStep("Analyzing Credit Score & History..."), 3000);
                                                        setTimeout(() => setProcessingStep("Checking Repayment Ratio..."), 4500);
                                                        setTimeout(() => {
                                                            setLoanStep(4);
                                                            if (user?.credit_score && user.credit_score < 700) {
                                                                setStatusMsg({ type: 'error', text: `Low Credit Score (${user.credit_score}). Policy requires >700.` });
                                                            } else {
                                                                setStatusMsg({ type: 'success', text: "Sanction Letter Generated. Ready for Disbursal." });
                                                            }
                                                        }, 6000);
                                                    }}
                                                >
                                                    {Object.keys(uploadedDocs).length < 2 ? "Upload Files to Proceed" : "Submit Application"}
                                                </NeonButton>
                                            </GlassCard>
                                        </div>
                                    )}

                                    {loanStep === 3 && (
                                        <div className="flex flex-col items-center justify-center h-full space-y-8 animate-in zoom-in duration-500">
                                            <div className="relative">
                                                <div className="w-40 h-40 rounded-full border-8 border-brand-bg border-t-brand-blue animate-spin" />
                                                <Activity className="absolute inset-0 m-auto text-brand-blue w-12 h-12 animate-pulse" />
                                            </div>
                                            <div className="text-center space-y-2">
                                                <h3 className="text-2xl font-bold text-brand-dark">AI Underwriting in Progress</h3>
                                                <p className="text-brand-blue font-mono">{processingStep}</p>
                                            </div>
                                        </div>
                                    )}

                                    {loanStep === 4 && (
                                        <div className="flex flex-col items-center justify-center py-12 text-center animate-fade-in">
                                            <div className={`w-24 h-24 rounded-full flex items-center justify-center mb-6 animate-bounce ${statusMsg?.type === 'error' ? 'bg-red-50 text-red-500' : 'bg-green-50 text-green-500'}`}>
                                                {statusMsg?.type === 'error' ? <LogOut className="w-12 h-12" /> : <CheckCircle2 className="w-12 h-12" />}
                                            </div>
                                            <h3 className="text-2xl font-bold text-brand-dark mb-2">
                                                {statusMsg?.type === 'error' ? "Application Rejected" : "Sanction Letter Generated"}
                                            </h3>
                                            <p className="text-brand-grey max-w-md mb-8">{statusMsg?.text}</p>

                                            {statusMsg?.type === 'success' && (
                                                <div className="bg-brand-bg p-6 rounded-2xl w-full max-w-sm mb-8 border border-brand-grey/10">
                                                    <div className="flex justify-between mb-2">
                                                        <span className="text-brand-grey text-sm">Loan Type</span>
                                                        <span className="font-bold text-brand-dark">{LOAN_TYPES.find(l => l.id === selectedLoan)?.title}</span>
                                                    </div>
                                                    <div className="flex justify-between mb-2">
                                                        <span className="text-brand-grey text-sm">Interest Rate</span>
                                                        <span className="font-bold text-brand-teal">{LOAN_TYPES.find(l => l.id === selectedLoan)?.interest}</span>
                                                    </div>
                                                    <div className="flex justify-between">
                                                        <span className="text-brand-grey text-sm">Max Amount</span>
                                                        <span className="font-bold text-brand-dark">{"\u20B9"}{(LOAN_TYPES.find(l => l.id === selectedLoan)?.maxAmount || 0).toLocaleString()}</span>
                                                    </div>
                                                </div>
                                            )}

                                            {statusMsg?.type === 'success' ? (
                                                <div className="w-full max-w-sm">
                                                    <NeonButton
                                                        className="w-full text-lg py-4 shadow-lg shadow-green-500/20"
                                                        onClick={() => {
                                                            setAmount("150000"); // Mock Loan Amount
                                                            handleTransaction('deposit');
                                                            setActiveTab('statements');
                                                            setLoanStep(0);
                                                        }}
                                                    >
                                                        Accept & Disburse Funds
                                                    </NeonButton>
                                                    <NeonButton
                                                        variant="secondary"
                                                        className="w-full mt-4"
                                                        onClick={() => { setLoanStep(0); setSelectedLoan(null); setActiveTab('dashboard'); }}
                                                    >
                                                        Later
                                                    </NeonButton>
                                                </div>
                                            ) : (
                                                <div className="w-full max-w-sm">
                                                    <NeonButton variant="secondary" className="w-full" onClick={() => setLoanStep(0)}>Return to Lending Center</NeonButton>
                                                </div>
                                            )}
                                        </div>
                                    )}
                                </div>
                            )}

                            {activeTab === 'support' && (
                                <div className="h-full flex flex-col p-8 overflow-y-auto animate-fade-in">
                                    <h2 className="text-2xl font-bold text-brand-dark mb-6 flex items-center gap-2"><Headphones className="text-brand-blue" /> Customer Support</h2>
                                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                                        <GlassCard className="p-6 bg-white shadow-sm border border-brand-grey/20">
                                            <h3 className="font-bold text-lg mb-4 text-brand-dark">Create New Ticket</h3>
                                            <div className="space-y-4">
                                                <div>
                                                    <label className="text-xs font-bold text-brand-grey uppercase">Subject</label>
                                                    <CyberInput value={ticketSubject} onChange={(e) => setTicketSubject(e.target.value)} placeholder="Brief description of your issue..." />
                                                </div>
                                                <div>
                                                    <label className="text-xs font-bold text-brand-grey uppercase">Priority</label>
                                                    <select value={ticketPriority} onChange={(e) => setTicketPriority(e.target.value)} className="w-full bg-white text-brand-text border border-brand-grey/30 rounded-xl px-4 py-3 outline-none focus:border-brand-blue focus:ring-2 focus:ring-brand-blue/10 transition-all">
                                                        <option value="low">Low</option>
                                                        <option value="medium">Medium</option>
                                                        <option value="high">High</option>
                                                    </select>
                                                </div>
                                                <div>
                                                    <label className="text-xs font-bold text-brand-grey uppercase">Message</label>
                                                    <textarea className="w-full bg-white rounded-xl p-4 text-brand-dark focus:outline-none border border-brand-grey/30 focus:border-brand-blue focus:ring-2 focus:ring-brand-blue/10 h-32 transition-all" placeholder="Describe your issue in detail..." value={ticketMessage} onChange={(e) => setTicketMessage(e.target.value)} />
                                                </div>
                                                <NeonButton onClick={async () => { if (!ticketSubject || !ticketMessage) { setStatusMsg({ type: 'error', text: 'Please fill in all fields' }); return; } try { const res = await axios.post('http://127.0.0.1:8000/support/tickets', { user: user?.name, subject: ticketSubject, message: ticketMessage, priority: ticketPriority }); setStatusMsg({ type: 'success', text: `Ticket ${res.data.ticket.id} created!` }); setTicketSubject(''); setTicketMessage(''); setTicketPriority('medium'); const ticketsRes = await axios.get(`http://127.0.0.1:8000/support/tickets/${user?.name}`); setTickets(ticketsRes.data.tickets); } catch (e) { setStatusMsg({ type: 'error', text: 'Failed to create ticket' }); } }} disabled={!ticketSubject || !ticketMessage}>Submit Ticket</NeonButton>
                                                {statusMsg && activeTab === 'support' && (
                                                    <div className={`text-center text-sm font-bold ${statusMsg.type === 'success' ? 'text-brand-teal' : 'text-brand-error'}`}>
                                                        {statusMsg.text}
                                                    </div>
                                                )}
                                            </div>
                                        </GlassCard>
                                        <div className="space-y-4">
                                            <div className="flex justify-between items-center">
                                                <h3 className="font-bold text-lg text-brand-dark">Your Tickets</h3>
                                                <NeonButton variant="secondary" className="text-xs px-3 py-2" onClick={async () => { try { const res = await axios.get(`http://127.0.0.1:8000/support/tickets/${user?.name}`); setTickets(res.data.tickets); setStatusMsg({ type: 'success', text: 'Tickets refreshed' }); } catch (e) { setStatusMsg({ type: 'error', text: 'Failed to load tickets' }); } }}>Refresh</NeonButton>
                                            </div>
                                            {tickets.length > 0 ? (
                                                <div className="space-y-3">
                                                    {tickets.slice().reverse().map((ticket, idx) => (
                                                        <GlassCard key={idx} className="p-4 bg-white shadow-sm border border-brand-grey/20">
                                                            <div className="flex justify-between items-start mb-2">
                                                                <div>
                                                                    <div className="font-bold text-brand-dark">{ticket.subject}</div>
                                                                    <div className="text-xs text-brand-grey mt-1">ID: {ticket.id}</div>
                                                                </div>
                                                                <div className="flex gap-2">
                                                                    <StatusBadge active={ticket.status === 'open'} text={ticket.status.toUpperCase()} />
                                                                    <span className={`px-2 py-1 rounded-full text-[10px] font-bold uppercase ${ticket.priority === 'high' ? 'bg-red-100 text-red-600' : ticket.priority === 'medium' ? 'bg-yellow-100 text-yellow-600' : 'bg-blue-100 text-blue-600'}`}>{ticket.priority}</span>
                                                                </div>
                                                            </div>
                                                            <p className="text-sm text-brand-text mb-3">{ticket.message}</p>
                                                            <div className="flex justify-between items-center text-xs text-brand-grey">
                                                                <span>Created: {new Date(ticket.created_at).toLocaleDateString()}</span>
                                                                {ticket.status === 'open' && (<button onClick={async () => { try { await axios.put(`http://127.0.0.1:8000/support/tickets/${ticket.id}/status?status=resolved`); const res = await axios.get(`http://127.0.0.1:8000/support/tickets/${user?.name}`); setTickets(res.data.tickets); setStatusMsg({ type: 'success', text: 'Ticket resolved' }); } catch (e) { setStatusMsg({ type: 'error', text: 'Failed to update ticket' }); } }} className="text-brand-blue hover:underline font-semibold">Mark as Resolved</button>)}
                                                            </div>
                                                        </GlassCard>
                                                    ))}
                                                </div>
                                            ) : (
                                                <div className="p-6 bg-brand-bg rounded-xl border border-brand-grey/10 text-center text-brand-grey">
                                                    <Headphones className="w-12 h-12 mx-auto mb-3 opacity-20" />
                                                    <p className="text-sm">No tickets yet. Create one if you need assistance!</p>
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                </div>
                            )}

                        </GlassCard>
                    </div>
                </div >
            </main >
        </div >
    );
}
