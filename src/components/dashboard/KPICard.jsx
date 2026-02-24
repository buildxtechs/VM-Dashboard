import React from 'react';
import { TrendingUp, TrendingDown } from 'lucide-react';
import { motion } from 'framer-motion';

const KPICard = ({ title, value, subvalue, icon, color, trend, sparkline }) => {
    const getSeverityColor = (c) => {
        switch (c) {
            case 'red': return 'text-critical border-critical/20 bg-critical/5 shadow-neon-red';
            case 'orange': return 'text-warning border-warning/20 bg-warning/5';
            case 'cyan': return 'text-primary border-primary/20 bg-primary/5 shadow-neon-blue';
            case 'purple': return 'text-secondary border-secondary/20 bg-secondary/5';
            case 'green': return 'text-success border-success/20 bg-success/5';
            default: return 'text-slate-400 border-white/5 bg-white/5';
        }
    };

    const severityStyle = getSeverityColor(color);

    return (
        <motion.div
            whileHover={{ y: -4, scale: 1.02 }}
            className="glass-card glass-card-hover p-6 flex flex-col justify-between h-44 relative overflow-hidden group border-white/5"
        >
            {/* Background Icon Decoration */}
            <div className="absolute -right-4 -bottom-4 opacity-[0.03] group-hover:opacity-[0.08] group-hover:scale-110 transition-all duration-700 text-white">
                {React.cloneElement(icon, { size: 120 })}
            </div>

            <div className="flex justify-between items-start relative z-10">
                <div className={`p-2.5 rounded-xl border ${severityStyle}`}>
                    {React.cloneElement(icon, { size: 20 })}
                </div>
                {trend !== undefined && (
                    <div className={`flex items-center gap-1 px-2 py-0.5 rounded-lg border text-[10px] font-black uppercase tracking-wider ${trend > 0 ? 'bg-success/10 text-success border-success/20' : 'bg-critical/10 text-critical border-critical/20'}`}>
                        {trend > 0 ? <TrendingUp size={12} /> : <TrendingDown size={12} />}
                        {Math.abs(trend)}%
                    </div>
                )}
            </div>

            <div className="mt-4 relative z-10">
                <div className="flex flex-col">
                    <span className="text-[10px] font-black text-slate-500 uppercase tracking-[2px] mb-1">{title}</span>
                    <div className="flex items-baseline gap-2">
                        <span className="text-3xl font-black text-white font-mono tracking-tighter tracking-widest">{value}</span>
                        {subvalue && <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-1">{subvalue}</span>}
                    </div>
                </div>
            </div>

            {/* Mini Sparkline Visualization */}
            <div className="absolute bottom-0 left-0 w-full h-12 opacity-40 overflow-hidden pointer-events-none">
                <svg viewBox="0 0 100 20" className="w-full h-full preserve-3d">
                    <motion.path
                        d={sparkline || "M 0 18 Q 25 10 50 15 T 100 5"}
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                        className={`${color === 'red' ? 'text-critical' : 'text-primary'} animate-spark`}
                    />
                </svg>
            </div>
        </motion.div>
    );
};

export default KPICard;
