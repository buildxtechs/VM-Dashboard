import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { ShieldAlert, Database, Lock, Terminal, Activity } from 'lucide-react';

const GlobalLoader = () => {
    const [progress, setProgress] = useState(0);
    const [status, setStatus] = useState("Establishing Secure Connection...");

    const messages = [
        "Establishing Secure Connection...",
        "Bypassing Firewalls...",
        "Initializing decryption protocols...",
        "Verifying system integrity...",
        "Synchronizing telemetry stream...",
        "Access Granted. Loading IVM Dashboard..."
    ];

    useEffect(() => {
        let step = 0;
        const interval = setInterval(() => {
            step++;
            setProgress((prev) => {
                const newProgress = prev + (Math.random() * 15);
                return newProgress > 99 ? 99 : newProgress;
            });

            if (step < messages.length) {
                setStatus(messages[step]);
            }
        }, 800);

        return () => clearInterval(interval);
    }, []);

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-dark-bg overflow-hidden font-sans">
            {/* Background grids */}
            <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] opacity-[0.03]"></div>

            {/* Ambient cyber glow */}
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-primary/10 rounded-full blur-[150px]"></div>

            <div className="z-10 flex flex-col items-center w-full max-w-md p-8 relative">
                {/* Decorative border */}
                <div className="absolute inset-0 bg-gradient-to-b from-primary/20 to-transparent rounded-3xl opacity-20 blur-sm"></div>
                <div className="absolute inset-0 border border-white/10 rounded-3xl bg-black/40 backdrop-blur-xl"></div>

                <div className="relative z-20 flex flex-col items-center w-full">
                    {/* Glowing Shield Icon */}
                    <motion.div
                        animate={{
                            scale: [1, 1.1, 1],
                            opacity: [0.8, 1, 0.8]
                        }}
                        transition={{
                            duration: 2,
                            repeat: Infinity,
                            ease: "easeInOut"
                        }}
                        className="mb-8 relative"
                    >
                        <div className="absolute inset-0 bg-primary/30 blur-2xl rounded-full"></div>
                        <ShieldAlert className="text-primary relative z-10 w-20 h-20" strokeWidth={1.5} />
                    </motion.div>

                    <h1 className="text-3xl font-black text-white uppercase tracking-[0.2em] mb-2 shadow-primary drop-shadow-[0_0_15px_rgba(0,242,255,0.5)]">
                        IVM <span className="text-primary">System</span>
                    </h1>

                    <p className="text-xs font-mono text-slate-400 mb-10 tracking-widest uppercase">
                        Enterprise Command Initializing
                    </p>

                    {/* Progress Bar Container */}
                    <div className="w-full bg-white/5 rounded-full h-1.5 mb-4 overflow-hidden border border-white/10 relative">
                        <motion.div
                            className="h-full bg-primary relative"
                            initial={{ width: "0%" }}
                            animate={{ width: `${progress}%` }}
                            transition={{ ease: "circOut", duration: 0.5 }}
                        >
                            <div className="absolute top-0 right-0 bottom-0 w-20 bg-gradient-to-r from-transparent to-white/50 animate-pulse"></div>
                        </motion.div>
                    </div>

                    <div className="w-full flex justify-between items-center mb-8">
                        <span className="text-[10px] font-mono text-primary uppercase font-bold animate-pulse">
                            {status}
                        </span>
                        <span className="text-[10px] font-mono text-white font-black tabular-nums">
                            {Math.round(progress)}%
                        </span>
                    </div>

                    {/* Flashing Data Nodes */}
                    <div className="flex gap-4">
                        <motion.div animate={{ opacity: [0.2, 1, 0.2] }} transition={{ duration: 1.5, repeat: Infinity, delay: 0 }} className="p-2 border border-white/10 rounded-lg bg-white/5">
                            <Database size={14} className="text-slate-500" />
                        </motion.div>
                        <motion.div animate={{ opacity: [0.2, 1, 0.2] }} transition={{ duration: 1.5, repeat: Infinity, delay: 0.3 }} className="p-2 border border-white/10 rounded-lg bg-white/5">
                            <Lock size={14} className="text-slate-500" />
                        </motion.div>
                        <motion.div animate={{ opacity: [0.2, 1, 0.2] }} transition={{ duration: 1.5, repeat: Infinity, delay: 0.6 }} className="p-2 border border-white/10 rounded-lg bg-white/5">
                            <Activity size={14} className="text-slate-500" />
                        </motion.div>
                        <motion.div animate={{ opacity: [0.2, 1, 0.2] }} transition={{ duration: 1.5, repeat: Infinity, delay: 0.9 }} className="p-2 border border-white/10 rounded-lg bg-white/5">
                            <Terminal size={14} className="text-slate-500" />
                        </motion.div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default GlobalLoader;
