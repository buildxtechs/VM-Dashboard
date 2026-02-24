import React, { useState } from 'react';
import { NavLink } from 'react-router-dom';
import {
    LayoutDashboard,
    ShieldAlert,
    BarChart4,
    Mail,
    Settings,
    ChevronLeft,
    ChevronRight,
    LogOut,
    Zap,
    ShieldCheck,
    Trash2
} from 'lucide-react';
import { useVulnerability } from '../../context/VulnerabilityContext';
import { motion, AnimatePresence } from 'framer-motion';

const Sidebar = () => {
    const { userRole, setUserRole, clearAllData } = useVulnerability();
    const [collapsed, setCollapsed] = useState(false);

    const navItems = [
        { name: 'Dashboard', icon: <LayoutDashboard size={20} />, path: '/' },
        { name: 'Vulnerabilities', icon: <ShieldAlert size={20} />, path: '/vulnerabilities' },
        { name: 'Metrics Export', icon: <BarChart4 size={20} />, path: '/metrics' },
        { name: 'Mail Tracker', icon: <Mail size={20} />, path: '/mail-tracker' },
    ];

    if (userRole === 'Admin') {
        navItems.push({ name: 'Settings', icon: <Settings size={20} />, path: '/settings' });
    }

    return (
        <motion.aside
            initial={false}
            animate={{ width: collapsed ? 88 : 280 }}
            className="h-screen sticky top-0 bg-dark-sidebar border-r border-white/5 flex flex-col z-30 shadow-2xl relative"
        >
            {/* Collapse Toggle */}
            <button
                onClick={() => setCollapsed(!collapsed)}
                className="absolute -right-3 top-10 w-6 h-6 bg-primary text-dark-bg rounded-full flex items-center justify-center shadow-neon-blue z-40 hover:scale-110 transition-transform active:scale-95"
            >
                {collapsed ? <ChevronRight size={14} /> : <ChevronLeft size={14} />}
            </button>

            {/* Brand Logo */}
            <div className={`p-6 mb-8 flex items-center ${collapsed ? 'justify-center' : 'gap-4'}`}>
                <div className="w-12 h-12 bg-primary/10 rounded-2xl flex items-center justify-center border border-primary/20 shadow-neon-blue">
                    <ShieldCheck className="text-primary" size={28} />
                </div>
                {!collapsed && (
                    <motion.div
                        initial={{ opacity: 0, x: -10 }}
                        animate={{ opacity: 1, x: 0 }}
                        className="flex flex-col"
                    >
                        <h1 className="text-xl font-black tracking-tighter text-white leading-tight">IVM <span className="text-primary">SAAS</span></h1>
                        <span className="text-[9px] font-black text-slate-500 uppercase tracking-widest">Enterprise Command</span>
                    </motion.div>
                )}
            </div>

            {/* Navigation */}
            <nav className="flex-1 px-4 space-y-2 overflow-y-auto custom-scrollbar">
                {!collapsed && (
                    <p className="px-4 mb-4 text-[10px] font-black text-slate-600 uppercase tracking-[3px]">Navigation</p>
                )}
                {navItems.map((item) => (
                    <NavLink
                        key={item.path}
                        to={item.path}
                        className={({ isActive }) => `
              relative flex items-center px-4 py-3.5 rounded-xl transition-all duration-300 group
              ${isActive
                                ? 'bg-primary/10 text-primary'
                                : 'text-slate-400 hover:bg-white/5 hover:text-white'}
              ${collapsed ? 'justify-center' : 'gap-4'}
            `}
                    >
                        <span className={`${window.location.pathname === item.path ? 'text-primary' : 'group-hover:text-primary transition-colors'}`}>
                            {item.icon}
                        </span>
                        {!collapsed && (
                            <span className="font-bold text-sm tracking-tight">{item.name}</span>
                        )}

                        {/* Active Glow Indicator */}
                        {window.location.pathname === item.path && (
                            <motion.div
                                layoutId="active-pill"
                                className="absolute left-0 w-1 h-6 bg-primary rounded-r-full shadow-neon-blue"
                            />
                        )}

                        {collapsed && (
                            <div className="absolute left-full ml-4 px-3 py-1 bg-dark-sidebar border border-white/10 rounded-lg text-xs font-bold text-white opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none whitespace-nowrap z-50 shadow-premium">
                                {item.name}
                            </div>
                        )}
                    </NavLink>
                ))}
            </nav>

            {/* Bottom Actions */}
            <div className={`px-4 mt-2 mb-4 ${collapsed ? 'flex justify-center' : ''}`}>
                <button
                    onClick={() => {
                        if (window.confirm("Are you sure you want to clear all data? This action cannot be undone and will delete all MongoDB records.")) {
                            clearAllData();
                        }
                    }}
                    className={`flex items-center gap-3 p-3 w-full rounded-2xl bg-critical/10 text-critical hover:bg-critical hover:text-white transition-all group ${collapsed ? 'justify-center w-12 h-12 p-0' : ''}`}
                    title="Clear All Data"
                >
                    <Trash2 size={18} className="group-hover:scale-110 transition-transform" />
                    {!collapsed && <span className="font-bold text-sm uppercase tracking-wider">Clear Database</span>}
                </button>
            </div>

            {/* Footer / User Profile */}
            <div className="p-4 mt-auto border-t border-white/5 bg-black/20">
                <div
                    onClick={() => setUserRole(prev => prev === 'Admin' ? 'Analyst' : 'Admin')}
                    className={`flex items-center gap-3 p-3 rounded-2xl hover:bg-white/5 transition-colors cursor-pointer group ${collapsed ? 'justify-center' : ''}`}
                    title="Click to toggle identity"
                >
                    <div className="relative">
                        <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary to-secondary flex items-center justify-center text-sm font-black text-dark-bg shadow-lg">
                            {userRole === 'Admin' ? 'IT' : userRole[0]}
                        </div>
                        <div className="absolute -bottom-0.5 -right-0.5 w-3 h-3 bg-success rounded-full border-2 border-dark-sidebar shadow-[0_0_10px_rgba(0,255,136,0.3)]"></div>
                    </div>
                    {!collapsed && (
                        <div className="flex-1 overflow-hidden">
                            <p className="text-xs font-black text-white truncate uppercase">{userRole === 'Admin' ? 'IVM team' : 'L3 Analyst'}</p>
                            <p className="text-[10px] text-slate-500 truncate font-bold uppercase tracking-wider group-hover:text-primary transition-colors">Team Identity (Toggle)</p>
                        </div>
                    )}
                    {!collapsed && <LogOut size={16} className="text-slate-600 group-hover:text-critical transition-colors" />}
                </div>
            </div>
        </motion.aside>
    );
};

export default Sidebar;
