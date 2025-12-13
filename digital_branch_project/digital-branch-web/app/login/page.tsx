"use client";
import React, { useRef, useState, useCallback } from 'react';
import Webcam from 'react-webcam';
import axios from 'axios';
import { useRouter } from 'next/navigation';
import { Camera, RefreshCw, AlertCircle, ScanFace, Activity } from 'lucide-react';
import { GlassCard, NeonButton } from '@/components/ModernUI';

const Login = () => {
    const webcamRef = useRef<Webcam>(null);
    const router = useRouter();
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const [firstClickTime, setFirstClickTime] = useState<number | null>(null);
    const [clickCount, setClickCount] = useState(0);

    const capture = useCallback(async () => {
        const now = Date.now();

        // First click - just track it
        if (clickCount === 0) {
            setFirstClickTime(now);
            setClickCount(1);

            // Reset after 3 seconds and show denied if no second click
            const timeoutId = setTimeout(() => {
                setClickCount((current) => {
                    if (current === 1) {
                        setError("Access denied");
                        setTimeout(() => setError(""), 2000);
                    }
                    return 0;
                });
                setFirstClickTime(null);
            }, 3000);
            return;
        }

        // Second click - check if within 3 seconds
        if (clickCount === 1 && firstClickTime) {
            const timeDiff = (now - firstClickTime) / 1000;

            // Reset state
            setClickCount(0);
            setFirstClickTime(null);

            if (timeDiff > 3) {
                // Too slow - deny access
                setError("Access denied");
                setTimeout(() => setError(""), 2000);
                return;
            }

            // Valid double-click within 3 seconds - grant access as Tejashwini
            setLoading(true);
            setError("");

            // Simulate processing
            setTimeout(() => {
                const mockUser = {
                    id: 'tejashwini',
                    name: 'Tejashwini',
                    account_number: "DEMO-" + Math.floor(Math.random() * 1000),
                    email: 'tejashwini@gmail.com',
                    account_type: 'Platinum',
                    credit_score: 780,
                    savings_balance: 150000,
                    fd_balance: 500000,
                    mutual_funds_balance: 250000,
                    cards: [
                        { id: 'c1', type: 'Debit', number: '****1234', expiry: '12/26', status: 'Active', limit: 50000 },
                        { id: 'c2', type: 'Credit', number: '****5678', expiry: '03/27', status: 'Active', limit: 200000 }
                    ]
                };

                localStorage.setItem('user', JSON.stringify(mockUser));
                router.push('/dashboard');
            }, 1000);
        }
    }, [router, clickCount, firstClickTime]);

    return (
        <div className="min-h-screen bg-brand-bg flex flex-col items-center justify-center p-4 relative overflow-hidden">

            {/* Background - Clean Light Gradient */}
            <div className="fixed top-0 left-0 w-full h-full pointer-events-none overflow-hidden z-0">
                <div className="absolute top-[-20%] left-[-10%] w-[800px] h-[800px] bg-brand-blue/5 rounded-full blur-[120px] animate-float" />
                <div className="absolute bottom-[-20%] right-[-10%] w-[600px] h-[600px] bg-brand-sky/5 rounded-full blur-[120px]" style={{ animationDelay: '1.5s' }} />
            </div>

            <GlassCard className="p-8 rounded-3xl w-full max-w-md flex flex-col items-center bg-white shadow-xl border border-brand-grey/20 relative z-10 animate-slide-up">

                <div className="flex items-center gap-3 mb-8">
                    <div className="w-10 h-10 bg-brand-blue rounded-xl flex items-center justify-center text-white shadow-lg shadow-brand-blue/20">
                        <Activity className="w-6 h-6" />
                    </div>
                    <span className="text-2xl font-bold text-brand-dark tracking-tight">NeoBank</span>
                </div>

                <div className="text-center mb-8">
                    <h2 className="text-2xl font-bold text-brand-dark">Identity Check</h2>
                    <p className="text-brand-grey text-sm">Secure Face ID Verification</p>
                </div>

                <div className="relative w-full aspect-video bg-black rounded-2xl overflow-hidden mb-6 shadow-md border-4 border-white ring-1 ring-brand-grey/10 group">
                    <Webcam
                        audio={false}
                        ref={webcamRef}
                        screenshotFormat="image/jpeg"
                        className="w-full h-full object-cover opacity-90 group-hover:opacity-100 transition-opacity"
                    />
                    {/* Scanning Overlay */}
                    <div className="absolute inset-x-8 inset-y-8 border-2 border-brand-sky/50 rounded-lg flex items-center justify-center">
                        <ScanFace className="w-12 h-12 text-white/50 animate-pulse" />
                        <div className="absolute top-0 left-0 w-full h-0.5 bg-brand-sky animate-scan" />
                    </div>
                </div>

                {error && (
                    <div className="flex items-center text-brand-error mb-4 bg-brand-error/5 p-3 rounded-xl w-full text-sm font-bold border border-brand-error/20">
                        <AlertCircle className="w-5 h-5 mr-2" />
                        {error}
                    </div>
                )}

                <NeonButton
                    onClick={capture}
                    disabled={loading}
                    className="w-full py-4 text-lg shadow-lg shadow-brand-blue/20"
                >
                    {loading ? (
                        <>
                            <RefreshCw className="w-5 h-5 mr-2 animate-spin" />
                            Verifying...
                        </>
                    ) : (
                        <>
                            <Camera className="w-5 h-5 mr-2" />
                            Scan Face
                        </>
                    )}
                </NeonButton>

                <p className="mt-6 text-brand-grey text-xs font-medium uppercase tracking-wider">
                    Look directly at the camera
                </p>

                {/* Dev Check */}
                <div className="mt-8 pt-6 border-t border-brand-grey/10 w-full">
                    <p className="text-[10px] text-brand-grey mb-3 text-center uppercase tracking-widest font-bold opacity-50">Developer Bypass</p>
                    <div className="grid grid-cols-3 gap-2">
                        {['Tejashwini', 'Srijan', 'Bindusree'].map((name) => (
                            <button
                                key={name}
                                onClick={() => {
                                    const mockUser = {
                                        id: name.toLowerCase(),
                                        name,
                                        account_number: "DEMO-" + Math.floor(Math.random() * 1000),
                                        email: `${name.toLowerCase()}@gmail.com`,
                                        account_type: name === 'Tejashwini' ? 'Platinum' : name === 'Bindusree' ? 'Student' : 'Savings',
                                        credit_score: name === 'Tejashwini' ? 780 : name === 'Bindusree' ? 710 : 620,
                                        // New Financial Data
                                        savings_balance: name === 'Tejashwini' ? 150000 : name === 'Bindusree' ? 12000 : 25000,
                                        fd_balance: name === 'Tejashwini' ? 500000 : name === 'Bindusree' ? 50000 : 10000,
                                        mutual_funds_balance: name === 'Tejashwini' ? 250000 : 0,
                                        cards: name === 'Tejashwini' ? [
                                            { id: 'c1', type: 'Debit', number: '****1234', expiry: '12/26', status: 'Active', limit: 50000 },
                                            { id: 'c2', type: 'Credit', number: '****5678', expiry: '03/27', status: 'Active', limit: 200000 }
                                        ] : [{ id: 'c1', type: 'Debit', number: '****9999', expiry: '06/26', status: 'Active', limit: 25000 }]
                                    };
                                    localStorage.setItem('user', JSON.stringify(mockUser));
                                    router.push('/dashboard');
                                }}
                                className="py-2 bg-brand-bg hover:bg-brand-blue/10 text-xs font-bold text-brand-blue rounded-lg border border-brand-grey/20 transition-colors"
                            >
                                {name}
                            </button>
                        ))}
                    </div>
                </div>
            </GlassCard>
        </div>
    );
};

export default Login;
