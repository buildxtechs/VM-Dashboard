import React from 'react';
import Sidebar from './Sidebar';
import { Search, Bell, HelpCircle, User, Upload, Zap, Activity } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useVulnerability } from '../../context/VulnerabilityContext';
import { useLocation, useNavigate } from 'react-router-dom';
import GlobalLoader from '../ui/GlobalLoader';

const MainLayout = ({ children }) => {
    const { loading, fastScan } = useVulnerability();
    const location = useLocation();
    const navigate = useNavigate();

    return (
        <div className="flex min-h-screen bg-dark-bg text-slate-200 overflow-hidden font-sans">
            <Sidebar />

            <div className="flex-1 flex flex-col h-screen relative overflow-hidden">
                {/* Top Navbar */}
                <header className="h-20 border-b border-white/5 bg-dark-bg/80 backdrop-blur-2xl flex items-center justify-between px-8 z-20 sticky top-0">
                    {/* Left: Search & Node Status */}
                    <div className="flex items-center gap-8">
                        <div className="flex items-center bg-white/5 border border-white/5 rounded-xl px-4 py-2 w-80 group focus-within:border-primary/50 transition-all">
                            <Search size={18} className="text-slate-500 group-focus-within:text-primary transition-colors" />
                            <input
                                type="text"
                                placeholder="Global Search (PCI/HIPAA)..."
                                className="bg-transparent border-none outline-none px-3 text-sm w-full placeholder:text-slate-600 text-white font-medium"
                            />
                        </div>
                        <div className="flex flex-col">
                            <span className="text-[10px] font-black uppercase tracking-widest text-slate-400">System Status</span>
                            <span className="text-[12px] font-black uppercase tracking-widest text-success">Active & Secure</span>
                        </div>
                    </div>

                    {/* Right: Actions & User */}
                    <div className="flex items-center gap-6">
                        <div className="flex items-center gap-2 px-1 py-1 bg-black/20 rounded-2xl border border-white/5">
                            <button
                                onClick={() => navigate('/settings')}
                                className="flex items-center gap-2 px-4 py-2 rounded-xl bg-primary text-dark-bg font-black text-[10px] uppercase tracking-widest shadow-neon-blue hover:scale-105 transition-all active:scale-95"
                            >
                                <Upload size={14} />
                                Ingest Data
                            </button>
                            <button
                                onClick={fastScan}
                                className="flex items-center gap-2 px-4 py-2 rounded-xl text-slate-400 font-black text-[10px] uppercase tracking-widest hover:bg-white/5 transition-all active:scale-95"
                            >
                                <Zap size={14} />
                                Fast Scan
                            </button>
                        </div>

                        <div className="h-8 w-px bg-white/10 mx-2"></div>

                        <div className="flex items-center gap-2">
                            <button className="p-2.5 bg-white/5 border border-white/5 rounded-xl text-slate-400 hover:text-white transition-all relative group">
                                <Bell size={18} className="group-hover:rotate-12 transition-transform" />
                                <span className="absolute top-2.5 right-2.5 w-1.5 h-1.5 bg-critical rounded-full border border-dark-bg shadow-neon-red"></span>
                            </button>
                            <button className="p-2.5 bg-white/5 border border-white/5 rounded-xl text-slate-400 hover:text-white transition-all">
                                <HelpCircle size={18} />
                            </button>
                        </div>

                        <div className="flex items-center gap-3 pl-4 border-l border-white/10 group cursor-pointer transition-all">
                            <div className="flex flex-col items-end">
                                <span className="text-[10px] font-black text-white uppercase tracking-tighter">System Console</span>
                                <span className="text-[9px] text-primary/80 font-black uppercase tracking-widest">v2.4.0-Stable</span>
                            </div>
                            <div className="w-10 h-10 border border-white/10 rounded-xl bg-white/5 flex items-center justify-center text-slate-400 group-hover:border-primary/30 transition-all">
                                <User size={20} />
                            </div>
                        </div>
                    </div>
                </header>

                {/* Page Content */}
                <main className="flex-1 overflow-y-auto p-8 custom-scrollbar relative">
                    {/* Subtle page background elements */}
                    <div className="absolute top-0 right-0 w-[600px] h-[600px] bg-primary/2 shadow-[0_0_200px_rgba(0,242,255,0.05)] rounded-full -mr-64 -mt-64 blur-[100px] pointer-events-none"></div>

                    <AnimatePresence mode="wait">
                        {loading ? (
                            <GlobalLoader key="loader" />
                        ) : (
                            <motion.div
                                key={location.pathname}
                                initial={{ opacity: 0, y: 10 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0, y: -10 }}
                                transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
                                className="max-w-[1600px] mx-auto min-h-full"
                            >
                                {children}
                            </motion.div>
                        )}
                    </AnimatePresence>

                    {/* Custom Footer */}
                    <footer className="mt-12 pt-6 border-t border-white/5 flex flex-col md:flex-row items-center justify-between gap-4 text-center md:text-left z-10 relative">
                        <p className="text-[10px] font-black uppercase tracking-widest text-slate-500">
                            Internal Use Only • Not for Public Distribution
                        </p>
                        <p className="text-[10px] font-black uppercase tracking-widest text-slate-400">
                            Designed by <span className="text-primary">Barath</span>
                        </p>
                    </footer>
                </main>
            </div>
        </div>
    );
};

export default MainLayout;
