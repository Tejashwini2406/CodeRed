import { motion } from "framer-motion";
import { cn } from "@/lib/utils";
import React from 'react';

// Reusing "GlassCard" name but implementing "FintechCard" style for compatibility
interface GlassCardProps extends React.HTMLAttributes<HTMLDivElement> {
    children: React.ReactNode;
    className?: string;
    onClick?: () => void;
}

export const GlassCard = ({ children, className, ...props }: GlassCardProps) => {
    return (
        <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className={cn(
                "fintech-card bg-white relative overflow-hidden",
                className
            )}
            {...(props as any)}
        >
            {children}
        </motion.div>
    );
};

// Reusing "NeonButton" name but implementing "PrimaryButton" style
interface NeonButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
    children: React.ReactNode;
    variant?: 'primary' | 'secondary' | 'danger';
    className?: string;
}

export const NeonButton = ({ children, variant = 'primary', className, ...props }: NeonButtonProps) => {
    const variants = {
        primary: "bg-brand-blue text-white hover:bg-brand-dark shadow-md hover:shadow-lg",
        secondary: "bg-white text-brand-blue border border-brand-blue hover:bg-brand-bg",
        danger: "bg-brand-error text-white hover:bg-red-700"
    };

    return (
        <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            className={cn(
                "relative px-6 py-3 rounded-xl font-bold transition-all duration-300 flex items-center justify-center gap-2",
                variants[variant],
                className
            )}
            {...props}
        >
            {children}
        </motion.button>
    );
};

// Reusing "CyberInput" name but implementing "CleanInput" style
interface CyberInputProps extends React.InputHTMLAttributes<HTMLInputElement> {
    className?: string;
}

export const CyberInput = ({ className, ...props }: CyberInputProps) => {
    return (
        <div className="relative group">
            <input
                className={cn(
                    "w-full bg-white text-brand-text border border-brand-grey/30 rounded-xl px-4 py-3 outline-none focus:border-brand-blue focus:ring-2 focus:ring-brand-blue/10 transition-all placeholder:text-brand-grey/50",
                    className
                )}
                {...props}
            />
        </div>
    );
};

export const StatusBadge = ({ active, text }: { active: boolean; text: string }) => (
    <div className={cn(
        "inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-semibold",
        active ? "bg-brand-teal/10 text-brand-teal border border-brand-teal/20" : "bg-brand-grey/10 text-brand-grey border border-brand-grey/20"
    )}>
        <span className={cn("w-2 h-2 rounded-full", active ? "bg-brand-teal animate-pulse" : "bg-brand-grey")} />
        {text}
    </div>
);

export const Avatar = ({ talking }: { talking: boolean }) => (
    <div className="relative w-16 h-16 flex items-center justify-center">
        {/* Clean Avatar Circle */}
        <div className={cn(
            "w-12 h-12 bg-gradient-to-br from-brand-blue to-brand-dark rounded-full flex items-center justify-center shadow-lg z-10 transition-all duration-300",
            talking ? "scale-110" : "scale-100"
        )}>
            <div className="w-8 h-8 rounded-full border-2 border-white/20 bg-white/10" />
        </div>

        {/* Ripple Effect (Subtle) */}
        {talking && (
            <>
                <div className="absolute inset-0 bg-brand-sky/20 rounded-full animate-ping opacity-75" />
            </>
        )}
    </div>
);
