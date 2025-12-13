"use client";
import React from 'react';
import { motion } from 'framer-motion';

interface AvatarProps {
    talking?: boolean;
}

const Avatar: React.FC<AvatarProps> = ({ talking }) => {
    return (
        <div className="relative w-48 h-48 mx-auto flex items-center justify-center">
            {/* Outer Glow Ring */}
            <motion.div
                animate={{
                    scale: [1, 1.1, 1],
                    opacity: [0.5, 0.8, 0.5],
                }}
                transition={{
                    duration: 3,
                    repeat: Infinity,
                    ease: "easeInOut",
                }}
                className="absolute inset-0 rounded-full border-2 border-cyan-400 opacity-50"
            />

            {/* Inner Circle / Face */}
            <div className="relative w-40 h-40 rounded-full bg-gradient-to-b from-slate-700 to-slate-900 flex items-center justify-center glass-card overflow-hidden">
                {/* Eyes */}
                <div className="flex space-x-8 mb-2">
                    <motion.div
                        animate={{ scaleY: [1, 0.1, 1] }}
                        transition={{ duration: 3, repeat: Infinity, repeatDelay: 4 }}
                        className="w-8 h-3 bg-cyan-300 rounded-full shadow-[0_0_10px_#06b6d4]"
                    />
                    <motion.div
                        animate={{ scaleY: [1, 0.1, 1] }}
                        transition={{ duration: 3, repeat: Infinity, repeatDelay: 4 }}
                        className="w-8 h-3 bg-cyan-300 rounded-full shadow-[0_0_10px_#06b6d4]"
                    />
                </div>

                {/* Mouth (Voice visualizer) */}
                <div className="absolute bottom-10 flex space-x-1 items-center justify-center h-4">
                    {[1, 2, 3, 4, 3, 2, 1].map((barHeight, idx) => (
                        <motion.div
                            key={idx}
                            animate={{ height: talking ? [5, 15, 5] : 2 }}
                            transition={{
                                duration: 0.5,
                                repeat: Infinity,
                                ease: "easeInOut",
                                delay: idx * 0.1
                            }}
                            className="w-1 bg-cyan-400 rounded-full"
                        />
                    ))}
                </div>
            </div>

            {/* Label */}
            <div className="absolute -bottom-8 text-center w-full">
                <span className="text-cyan-400 text-sm font-semibold tracking-wider">AI ASSISTANT</span>
            </div>
        </div>
    );
};

export default Avatar;
