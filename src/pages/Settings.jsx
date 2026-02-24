import React, { useState } from 'react';
import {
    Upload,
    Settings as SettingsIcon,
    Clock,
    FileText,
    Download,
    Activity,
    CheckCircle2,
    ShieldAlert,
    Save,
    Trash2,
    ChevronRight,
    Database,
    LayoutGrid,
    Zap,
    HardDrive,
    Mail,
    Cpu
} from 'lucide-react';
import * as XLSX from 'xlsx';
import { useVulnerability } from '../context/VulnerabilityContext';
import { downloadTemplate } from '../lib/templates';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';

const Settings = () => {
    const [activeTab, setActiveTab] = useState('ingestion');
    const { uploadVulnerabilities, uploadMailTracker, slaSettings, setSlaSettings, vulnerabilities, mailTrackers } = useVulnerability();
    const [uploadStatus, setUploadStatus] = useState(null);
    const [isDragging, setIsDragging] = useState(false);
    const navigate = useNavigate();

    const tabs = [
        { id: 'ingestion', label: 'Data Ingestion', icon: <Upload size={16} /> },
        { id: 'protocol', label: 'SLA Protocol', icon: <Clock size={16} /> },
        { id: 'blueprints', label: 'System Blueprints', icon: <FileText size={16} /> },
        { id: 'telemetry', label: 'System Telemetry', icon: <Activity size={16} /> },
    ];

    const handleFileUpload = (file, type) => {
        if (!file) return;

        setUploadStatus({ type, status: 'loading', message: 'Optimizing binary stream for indexing...' });

        const reader = new FileReader();
        reader.onload = (evt) => {
            try {
                const bstr = evt.target.result;
                const wb = XLSX.read(bstr, { type: 'binary' });
                const wsname = wb.SheetNames[0];
                const ws = wb.Sheets[wsname];
                const data = XLSX.utils.sheet_to_json(ws);

                if (type === 'vuln') {
                    uploadVulnerabilities(data);
                } else {
                    uploadMailTracker(data);
                }

                setUploadStatus({ type, status: 'success', message: `${data.length} records successfully committed. Redirecting...` });
                setTimeout(() => {
                    setUploadStatus(null);
                    navigate('/');
                }, 2000);
            } catch {
                setUploadStatus({ type, status: 'error', message: 'Protocol failure: Invalid stream format or schema mismatch.' });
            }
        };
        reader.readAsBinaryString(file);
    };

    const onDrop = (e, type) => {
        e.preventDefault();
        setIsDragging(false);
        const file = e.dataTransfer.files[0];
        handleFileUpload(file, type);
    };

    return (
        <div className="space-y-8 animate-page-enter animate-page-enter-active pb-12">
            {/* Header */}
            <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-6">
                <div>
                    <div className="flex items-center gap-2 mb-2 text-primary">
                        <SettingsIcon size={16} />
                        <span className="text-[10px] font-black uppercase tracking-[4px]">Central Command</span>
                    </div>
                    <h2 className="text-4xl font-black text-white tracking-tighter uppercase">Global <span className="text-primary">Configuration</span></h2>
                    <p className="text-slate-500 font-medium text-sm mt-1">Calibrate system-wide remediation protocols and data ingestion nodes.</p>
                </div>

                <div className="flex bg-black/40 p-1.5 rounded-2xl border border-white/5">
                    {tabs.map(tab => (
                        <button
                            key={tab.id}
                            onClick={() => setActiveTab(tab.id)}
                            className={`flex items-center gap-2 px-6 py-2.5 rounded-xl font-black text-[10px] uppercase tracking-widest transition-all duration-300 ${activeTab === tab.id ? 'bg-primary text-dark-bg shadow-neon-blue' : 'text-slate-500 hover:text-white hover:bg-white/5'}`}
                        >
                            {tab.icon}
                            {tab.label}
                        </button>
                    ))}
                </div>
            </div>

            <main className="min-h-[500px]">
                <AnimatePresence mode="wait">
                    {activeTab === 'ingestion' && (
                        <motion.div
                            key="ingestion"
                            initial={{ opacity: 0, x: 20 }}
                            animate={{ opacity: 1, x: 0 }}
                            exit={{ opacity: 0, x: -20 }}
                            className="grid grid-cols-1 md:grid-cols-2 gap-8"
                        >
                            {/* Node Status Summary */}
                            <div className="md:col-span-2 glass-card p-6 bg-primary/2 border-primary/20 flex items-center justify-between">
                                <div className="flex items-center gap-4">
                                    <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center text-primary shadow-neon-blue">
                                        <Activity size={24} />
                                    </div>
                                    <div>
                                        <p className="text-sm font-black text-white uppercase tracking-tight">Active Node Memory</p>
                                        <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Real-time indexing status for primary cluster</p>
                                    </div>
                                </div>
                                <div className="flex gap-8">
                                    <div className="flex flex-col items-end">
                                        <span className="text-[9px] font-black text-slate-500 uppercase tracking-widest">Vulnerabilities</span>
                                        <span className="text-xl font-black text-white font-mono tabular-nums">{vulnerabilities.length}</span>
                                    </div>
                                    <div className="flex flex-col items-end">
                                        <span className="text-[9px] font-black text-slate-500 uppercase tracking-widest">Mail Signals</span>
                                        <span className="text-xl font-black text-white font-mono tabular-nums">{mailTrackers.length}</span>
                                    </div>
                                    <div className="h-10 w-px bg-white/10"></div>
                                    <div className="flex flex-col items-end justify-center">
                                        <div className="flex items-center gap-2">
                                            <div className="w-2 h-2 rounded-full bg-success animate-pulse shadow-neon-blue"></div>
                                            <span className="text-[10px] font-black text-success uppercase tracking-widest">Node Online</span>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* Drag & Drop Upload Cards */}
                            {[
                                { id: 'vuln', label: 'Main Sheet Stream', icon: <Database />, color: 'primary' },
                                { id: 'mail', label: 'Mail Tracker Stream', icon: <Mail />, color: 'secondary' }
                            ].map(box => (
                                <div
                                    key={box.id}
                                    onDragOver={(e) => { e.preventDefault(); setIsDragging(box.id); }}
                                    onDragLeave={() => setIsDragging(null)}
                                    onDrop={(e) => onDrop(e, box.id)}
                                    className={`glass-card p-10 flex flex-col items-center text-center space-y-6 border-2 border-dashed transition-all duration-300
                                  ${isDragging === box.id ? 'border-primary bg-primary/5 scale-[1.02]' : 'border-white/5 hover:border-white/20'}`}
                                >
                                    <div className={`w-20 h-20 rounded-[30px] bg-black/40 flex items-center justify-center text-${box.color} border border-white/10 shadow-lg group-hover:scale-110 transition-transform duration-500`}>
                                        {React.cloneElement(box.icon, { size: 32 })}
                                    </div>
                                    <div>
                                        <h3 className="text-2xl font-black text-white uppercase tracking-tighter">{box.label}</h3>
                                        <p className="text-slate-500 text-sm mt-3 font-medium px-4">Index binary or structured datasets directly into the system node memory.</p>
                                    </div>
                                    <label className="btn-primary w-full justify-center cursor-pointer h-12 text-xs uppercase tracking-widest">
                                        <Upload size={18} />
                                        Select File Stream
                                        <input type="file" className="hidden" accept=".xlsx,.xls,.csv" onChange={(e) => handleFileUpload(e.target.files[0], box.id)} />
                                    </label>
                                    {uploadStatus?.type === box.id && (
                                        <div className={`w-full p-4 rounded-xl border text-[10px] font-black uppercase tracking-widest flex items-center justify-center gap-3 ${uploadStatus.status === 'success' ? 'bg-success/10 text-success border-success/20 shadow-[0_0_15px_rgba(0,183,117,0.1)]' : uploadStatus.status === 'loading' ? 'bg-primary/10 text-primary border-primary/20' : 'bg-critical/10 text-critical border-critical/20'}`}>
                                            {uploadStatus.status === 'success' ? <CheckCircle2 size={16} /> : uploadStatus.status === 'loading' ? <div className="w-4 h-4 border-2 border-primary border-t-transparent rounded-full animate-spin"></div> : <ShieldAlert size={16} />}
                                            {uploadStatus.message}
                                        </div>
                                    )}
                                </div>
                            ))}

                            {/* Additional Actions */}
                            <div className="md:col-span-2 glass-card p-8 bg-black/40 border-white/5">
                                <h4 className="text-lg font-black text-white uppercase tracking-tighter mb-6 flex items-center gap-2">
                                    <LayoutGrid className="text-primary" size={20} />
                                    Custom Column Configuration
                                </h4>
                                <div className="flex flex-wrap gap-3">
                                    {['Business Unit', 'Region', 'Compliance Year', 'Audit Ref'].map((col, i) => (
                                        <div key={i} className="flex items-center gap-3 px-4 py-2 bg-white/5 rounded-lg border border-white/10 group hover:border-white/20 transition-colors">
                                            <span className="text-[10px] font-black text-slate-300 uppercase tracking-widest">{col}</span>
                                            <button className="text-slate-500 hover:text-critical transition-colors"><Trash2 size={14} /></button>
                                        </div>
                                    ))}
                                    <button className="flex items-center gap-2 px-4 py-2 bg-primary/5 border border-dashed border-primary/30 rounded-lg text-primary text-[10px] font-black uppercase tracking-widest hover:bg-primary/10 transition-all">
                                        <Zap size={13} />
                                        Add Column
                                    </button>
                                </div>
                            </div>
                        </motion.div>
                    )}

                    {activeTab === 'protocol' && (
                        <motion.div
                            key="protocol"
                            initial={{ opacity: 0, x: 20 }}
                            animate={{ opacity: 1, x: 0 }}
                            exit={{ opacity: 0, x: -20 }}
                            className="glass-card p-10 bg-black/40 border-white/5"
                        >
                            <div className="flex items-center gap-4 mb-12">
                                <div className="w-12 h-12 rounded-2xl bg-primary/10 flex items-center justify-center text-primary border border-primary/20 shadow-neon-blue">
                                    <Clock size={24} />
                                </div>
                                <div>
                                    <h3 className="text-2xl font-black text-white uppercase tracking-tighter">SLA Threshold Calibrator</h3>
                                    <p className="text-slate-500 text-[10px] font-black uppercase tracking-[2px] mt-1">Operational lifecycle compliance windows</p>
                                </div>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-3 gap-12">
                                {[
                                    { key: 'Critical', label: 'Hyper-Priority (Critical)', color: 'critical' },
                                    { key: 'High', label: 'Tactical (High)', color: 'warning' },
                                    { key: 'Medium', label: 'Routine (Medium)', color: 'primary' },
                                ].map(item => (
                                    <div key={item.key} className="space-y-4">
                                        <label className={`text-[10px] font-black text-slate-500 uppercase tracking-[2px] block ml-1`}>{item.label}</label>
                                        <div className="relative group">
                                            <input
                                                type="number"
                                                value={slaSettings[item.key]}
                                                onChange={(e) => setSlaSettings(prev => ({ ...prev, [item.key]: parseInt(e.target.value) }))}
                                                className={`w-full bg-white/5 border border-white/10 rounded-2xl px-6 py-5 text-2xl font-black text-white outline-none focus:border-${item.color}/50 hover:bg-white/[0.08] transition-all font-mono tracking-widest`}
                                            />
                                            <span className={`absolute right-6 top-1/2 -translate-y-1/2 font-black text-[9px] uppercase tracking-widest text-${item.color}`}>Days</span>
                                        </div>
                                    </div>
                                ))}
                            </div>

                            <div className="mt-16 flex justify-end gap-4 border-t border-white/5 pt-10">
                                <button className="btn-secondary h-12 px-8 text-xs uppercase tracking-widest">Default Load</button>
                                <button className="btn-primary h-12 px-10 text-xs uppercase tracking-widest">
                                    <Save size={18} />
                                    Synchronize Protocols
                                </button>
                            </div>
                        </motion.div>
                    )}

                    {activeTab === 'blueprints' && (
                        <motion.div
                            key="blueprints"
                            initial={{ opacity: 0, x: 20 }}
                            animate={{ opacity: 1, x: 0 }}
                            exit={{ opacity: 0, x: -20 }}
                            className="grid grid-cols-1 md:grid-cols-2 gap-8"
                        >
                            {[
                                { name: 'Vulnerability Engine', desc: 'Full-spectrum master schema for core infrastructure scanning indices.', icon: <Database /> },
                                { name: 'Engagement Hub', desc: 'Secure communication schema for business owner remediation logs.', icon: <Mail /> }
                            ].map(item => (
                                <div key={item.name} className="glass-card p-10 flex items-center justify-between group bg-black/40 border-white/5 overflow-hidden relative">
                                    <div className="absolute -left-10 -top-10 w-32 h-32 bg-primary/5 rounded-full blur-3xl group-hover:bg-primary/10 transition-all"></div>
                                    <div className="flex items-center gap-6 relative z-10">
                                        <div className="w-16 h-16 rounded-[24px] bg-white/5 flex items-center justify-center text-slate-500 group-hover:text-primary group-hover:bg-primary/10 border border-white/5 group-hover:border-primary/20 transition-all duration-500">
                                            {React.cloneElement(item.icon, { size: 32 })}
                                        </div>
                                        <div className="flex flex-col gap-2">
                                            <h4 className="text-xl font-black text-white uppercase tracking-tighter">{item.name} Blueprint</h4>
                                            <p className="text-slate-500 text-xs font-medium max-w-[280px] leading-relaxed">{item.desc}</p>
                                        </div>
                                    </div>
                                    <button
                                        onClick={() => downloadTemplate(item.name.split(' ')[0])}
                                        className="w-14 h-14 rounded-2xl bg-white/5 border border-white/5 text-slate-500 hover:text-primary hover:border-primary/50 hover:shadow-neon-blue transition-all flex items-center justify-center"
                                    >
                                        <Download size={24} />
                                    </button>
                                </div>
                            ))}
                        </motion.div>
                    )}

                    {activeTab === 'telemetry' && (
                        <motion.div
                            key="telemetry"
                            initial={{ opacity: 0, x: 20 }}
                            animate={{ opacity: 1, x: 0 }}
                            exit={{ opacity: 0, x: -20 }}
                            className="glass-card p-10 bg-black/40 border-white/5 space-y-8"
                        >
                            <div className="flex justify-between items-center mb-4">
                                <h3 className="text-xl font-black text-white uppercase tracking-tighter flex items-center gap-3">
                                    <Activity size={20} className="text-primary" />
                                    Security Telemetry Log
                                </h3>
                                <div className="flex items-center gap-2 px-3 py-1 bg-success/10 rounded-lg text-success border border-success/20">
                                    <Zap size={12} />
                                    <span className="text-[9px] font-black uppercase tracking-widest">Real-time Stream</span>
                                </div>
                            </div>
                            <div className="space-y-4">
                                {[
                                    { time: '11:04:22', event: 'Primary indexing node recalibrated', status: 'Optimal', icon: <Cpu /> },
                                    { time: '10:52:04', event: 'User session authenticated: L3 Analyst', status: 'Secure', icon: <HardDrive /> },
                                    { time: '09:45:33', event: 'SLA threshold delta committed to DB', status: 'Static', icon: <Database /> },
                                    { time: '08:15:10', event: 'Global sync engine heartbeat detected', status: 'Active', icon: <Activity /> },
                                ].map((log, idx) => (
                                    <div key={idx} className="flex items-center justify-between p-5 rounded-2xl bg-white/2 border border-white/5 hover:border-white/20 transition-all hover:bg-white/5 group">
                                        <div className="flex items-center gap-6">
                                            <span className="text-[11px] font-mono font-bold text-slate-600 group-hover:text-primary transition-colors">{log.time}</span>
                                            <div className="flex items-center gap-4">
                                                <div className="text-slate-600 group-hover:text-primary transition-colors">{log.icon}</div>
                                                <span className="text-sm font-bold text-white uppercase tracking-tight">{log.event}</span>
                                            </div>
                                        </div>
                                        <span className={`text-[9px] font-black px-3 py-1 rounded-lg border uppercase tracking-[2px] ${log.status === 'Optimal' || log.status === 'Secure' ? 'bg-success/5 text-success border-success/20' : 'bg-primary/5 text-primary border-primary/20'}`}>
                                            {log.status}
                                        </span>
                                    </div>
                                ))}
                            </div>
                        </motion.div>
                    )}
                </AnimatePresence>
            </main >
        </div >
    );
};

export default Settings;
