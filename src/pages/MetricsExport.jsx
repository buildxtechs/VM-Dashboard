import React from 'react';
import {
    Download,
    Copy,
    Calendar,
    ChevronDown,
    ShieldAlert,
    Clock,
    FileText,
    TrendingUp,
    BarChart4,
    CheckCircle2,
    FileSpreadsheet,
    Share2,
    Printer,
    Monitor,
    Database,
    Activity
} from 'lucide-react';
import Table from '../components/ui/Table';
import { useVulnerability } from '../context/VulnerabilityContext';

const MetricsExport = () => {
    const { vulnerabilities } = useVulnerability();
    const [selectedWeek, setSelectedWeek] = React.useState('All Weeks');

    const getMetricsByAge = (days) => {
        return vulnerabilities.filter(v => {
            const age = parseInt(v['Vulnerability Age']);
            const weekMatch = selectedWeek === 'All Weeks' || v['week 1'] === selectedWeek || v['week 2'] === selectedWeek;
            return !isNaN(age) && age >= days && weekMatch;
        }).length;
    };

    const getZeroDayCount = (severity) => {
        return vulnerabilities.filter(v => {
            const weekMatch = selectedWeek === 'All Weeks' || v['week 1'] === selectedWeek || v['week 2'] === selectedWeek;
            return v['isZeroDay'] && v['Risk Rating'] === severity && weekMatch;
        }).length;
    };

    const metricsData = [
        { label: '(Sec) Number of vulnerabilities ageing greater than 30 days-Number', count: getMetricsByAge(30) },
        { label: '(Sec) Number of vulnerabilities ageing greater than 60 days-Number', count: getMetricsByAge(60) },
        { label: '(Sec) Number of vulnerabilities ageing greater than 90 days-Number', count: getMetricsByAge(90) },
        { label: '(Sec) Number of vulnerabilities ageing greater than 120 days-Number', count: getMetricsByAge(120) },
        { label: '(Sec) Number of Zero-Day vulnerabilities by severity Critical', count: getZeroDayCount('Critical') },
        { label: '(Sec) Number of Zero-Day vulnerabilities by severity High', count: getZeroDayCount('High') },
    ];

    const getCountBySeverity = (severity) => {
        return vulnerabilities.filter(v => {
            const weekMatch = selectedWeek === 'All Weeks' || v['week 1'] === selectedWeek || v['week 2'] === selectedWeek;
            return v['Risk Rating'] === severity && weekMatch;
        }).length;
    };

    const severityData = [
        { label: 'Critical', count: getCountBySeverity('Critical'), color: 'text-critical' },
        { label: 'High', count: getCountBySeverity('High'), color: 'text-warning' },
        { label: 'Medium', count: getCountBySeverity('Medium'), color: 'text-primary' },
        { label: 'Low', count: getCountBySeverity('Low'), color: 'text-slate-400' },
    ];

    const copyToClipboard = () => {
        const text = metricsData.map(m => `${m.label}\t${m.count}`).join('\n');
        navigator.clipboard.writeText(text);
        alert('Weekly metrics copied to clipboard!');
    };

    const copySeverityData = () => {
        const text = severityData.map(s => `${s.label}\t${s.count}`).join('\n');
        navigator.clipboard.writeText(text);
        alert('Severity table data copied to clipboard!');
    };

    const hasData = vulnerabilities.length > 0;
    const complianceRate = hasData
        ? ((vulnerabilities.filter(v => v['Past due'] === 'No').length / vulnerabilities.length) * 100).toFixed(1)
        : "0.0";


    return (
        <div className="space-y-8 animate-page-enter animate-page-enter-active pb-12">
            {/* Ultra-wide Monitor Message */}
            <div className="show-on-ultra-wide flex-col items-center justify-center min-h-[60vh] text-center space-y-6 glass-card p-12 border-warning/20 bg-warning/5">
                <div className="w-20 h-20 rounded-full bg-warning/10 flex items-center justify-center text-warning shadow-neon-blue">
                    <Monitor size={40} />
                </div>
                <h2 className="text-3xl font-black text-white uppercase tracking-tighter">Display Optimization <span className="text-warning">Required</span></h2>
                <p className="text-slate-400 max-w-md font-medium">The Metrics Engine is optimized for laptop and standard desktop resolutions to maintain data integrity and readability. Please resize your window or use a standard display to view detailed analytics.</p>
            </div>

            <div className="hide-on-ultra-wide space-y-8">
                {/* Header & Global Actions */}
                <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-6 bg-black/40 p-8 rounded-3xl border border-white/5 shadow-2xl relative overflow-hidden">
                    <div className="absolute top-0 right-0 w-96 h-96 bg-primary/10 blur-[100px] rounded-full pointer-events-none -mr-20 -mt-20"></div>
                    <div className="relative z-10">
                        <div className="flex items-center gap-2 mb-3 text-primary">
                            <BarChart4 size={18} />
                            <span className="text-xs font-black uppercase tracking-[4px]">Intelligence Engine</span>
                        </div>
                        <h2 className="text-5xl font-black text-white tracking-tighter uppercase">Reporting <span className="text-primary">Ops</span></h2>
                        <p className="text-slate-400 font-medium text-sm mt-3 max-w-lg leading-relaxed">Executive-level telemetry and audit-ready metrics for compliance review and remediation strategy.</p>
                    </div>

                    <div className="relative z-10 flex flex-wrap gap-4 w-full md:w-auto">
                        <button className="flex-1 md:flex-none btn-secondary h-12 px-6 text-xs uppercase tracking-widest group">
                            <Download size={16} className="group-hover:-translate-y-1 transition-transform" />
                            Ingest Data
                        </button>
                        <button className="flex-1 md:flex-none btn-primary h-12 px-8 text-xs uppercase tracking-widest group shadow-[0_0_20px_rgba(0,242,255,0.3)] hover:shadow-[0_0_30px_rgba(0,242,255,0.5)]">
                            <FileSpreadsheet size={16} className="group-hover:rotate-12 transition-transform" />
                            Export Excel
                        </button>
                    </div>
                </div>

                {/* KPI/Compliance Banner */}
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                    <div className="lg:col-span-2 glass-card p-6 border-white/5 flex items-center justify-between bg-gradient-to-r from-primary/10 to-transparent relative overflow-hidden">
                        <div className="absolute left-0 top-0 bottom-0 w-1 bg-primary shadow-[0_0_20px_rgba(0,242,255,1)]"></div>
                        <div className="flex items-center gap-5 ml-4">
                            <div className="w-14 h-14 rounded-2xl bg-black/40 flex items-center justify-center text-primary shadow-inner border border-white/5">
                                <CheckCircle2 size={28} />
                            </div>
                            <div>
                                <h4 className="text-lg font-black text-white uppercase tracking-tighter">System Compliance Rate</h4>
                                <p className="text-xs font-bold text-slate-500 tracking-wide mt-1">Fleet-wide PCI-DSS remediation tracking.</p>
                            </div>
                        </div>
                        <div className="flex flex-col items-end gap-2">
                            <span className="text-3xl font-black text-white font-mono">{complianceRate}%</span>
                            <div className="w-48 h-1.5 bg-black/40 rounded-full overflow-hidden border border-white/5">
                                <div className="h-full bg-primary shadow-neon-blue transition-all duration-1000" style={{ width: `${complianceRate}%` }}></div>
                            </div>
                        </div>
                    </div>

                    {/* Critical Alert Card */}
                    <div className="glass-card p-6 border-critical/20 bg-critical/5 flex flex-col justify-center relative overflow-hidden group hover:bg-critical/10 transition-colors">
                        <div className="absolute -right-4 -top-4 w-24 h-24 bg-critical/20 blur-2xl rounded-full"></div>
                        <div className="flex items-center gap-3 mb-3 relative z-10">
                            <div className="p-2 rounded-lg bg-critical/10 text-critical border border-critical/20">
                                <ShieldAlert size={16} />
                            </div>
                            <span className="text-[10px] font-black text-critical uppercase tracking-widest">Mandatory Escalation</span>
                        </div>
                        <p className="text-xs font-bold text-slate-300 leading-relaxed relative z-10">
                            <strong className="text-white text-lg font-mono tracking-tight mr-1">{getMetricsByAge(120)}</strong>
                            assets breached <span className="text-critical">120-day</span> SLA. Immediate business owner review required.
                        </p>
                    </div>
                </div>

                {/* Dashboard Engine Area */}
                <div className="glass-card border-white/5 bg-black/20 p-2 rounded-3xl">
                    {/* Modern Tabs Bar */}
                    <div className="flex bg-black/40 p-2 rounded-2xl border border-white/5 mb-6 overflow-x-auto custom-scrollbar">
                        {['All Weeks', 'week 1', 'week 2', 'week 3', 'week 4'].map((week) => (
                            <button
                                key={week}
                                onClick={() => setSelectedWeek(week)}
                                className={`flex-1 min-w-[120px] flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl font-black text-[11px] uppercase tracking-widest transition-all duration-300 ${selectedWeek === week ? 'bg-primary text-dark-bg shadow-neon-blue' : 'text-slate-500 hover:text-white hover:bg-white/5'}`}
                            >
                                <Calendar size={14} className={selectedWeek === week ? 'text-dark-bg' : 'text-slate-600'} />
                                {week}
                            </button>
                        ))}
                    </div>

                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 p-4">
                        {/* Weekly Metrics Panel */}
                        <div className="glass-card p-0 border-white/5 flex flex-col h-full bg-black/40 overflow-hidden">
                            <div className="p-8 border-b border-white/5 flex justify-between items-center bg-white/[0.02]">
                                <div className="flex items-center gap-4">
                                    <div className="w-12 h-12 rounded-[20px] bg-primary/10 flex items-center justify-center text-primary border border-primary/20 shadow-neon-blue">
                                        <Clock size={20} />
                                    </div>
                                    <div>
                                        <h3 className="text-xl font-black text-white uppercase tracking-tighter">Volume & Aging</h3>
                                        <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest mt-1">Lifecycle Tracking Matrix</p>
                                    </div>
                                </div>
                                <button
                                    onClick={copyToClipboard}
                                    className="w-10 h-10 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center text-primary hover:bg-primary/20 hover:border-primary/50 transition-all group"
                                    title="Copy data to clipboard"
                                >
                                    <Copy size={16} className="group-hover:scale-110 transition-transform" />
                                </button>
                            </div>

                            <div className="flex-1 p-6 flex flex-col justify-center gap-3">
                                {metricsData.map((row, idx) => (
                                    <div key={idx} className="flex items-center justify-between p-4 rounded-2xl bg-white/2 hover:bg-primary/5 border border-white/5 hover:border-primary/20 transition-all group">
                                        <div className="flex gap-4 items-center">
                                            <span className="text-slate-600 group-hover:text-primary transition-colors">
                                                <Activity size={16} />
                                            </span>
                                            <span className="text-xs font-black text-slate-300 uppercase tracking-tight w-[280px] truncate" title={row.label}>{row.label}</span>
                                        </div>
                                        <div className="flex items-center gap-4 border-l border-white/10 pl-4 py-1">
                                            <span className="font-mono text-xl font-black text-white tabular-nums w-12 text-right">{row.count}</span>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>

                        {/* Severity Panel */}
                        <div className="glass-card p-0 border-white/5 flex flex-col h-full bg-black/40 overflow-hidden">
                            <div className="p-8 border-b border-white/5 flex justify-between items-center bg-white/[0.02]">
                                <div className="flex items-center gap-4">
                                    <div className="w-12 h-12 rounded-[20px] bg-critical/10 flex items-center justify-center text-critical border border-critical/20 shadow-[0_0_15px_rgba(255,0,85,0.2)]">
                                        <ShieldAlert size={20} />
                                    </div>
                                    <div>
                                        <h3 className="text-xl font-black text-white uppercase tracking-tighter">Severity Index</h3>
                                        <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest mt-1">Risk Rating Distribution</p>
                                    </div>
                                </div>
                                <button
                                    onClick={copySeverityData}
                                    className="w-10 h-10 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center text-primary hover:bg-primary/20 hover:border-primary/50 transition-all group"
                                    title="Copy severity data"
                                >
                                    <Copy size={16} className="group-hover:scale-110 transition-transform" />
                                </button>
                            </div>

                            <div className="flex-1 p-6 flex flex-col justify-center gap-4">
                                {severityData.map((row, idx) => {
                                    const total = severityData.reduce((acc, curr) => acc + curr.count, 0);
                                    const percentage = total === 0 ? 0 : ((row.count / total) * 100).toFixed(1);

                                    return (
                                        <div key={idx} className="p-5 rounded-2xl bg-white/2 border border-white/5 relative overflow-hidden group hover:border-white/10 transition-all">
                                            <div className="flex justify-between items-center mb-3">
                                                <div className="flex items-center gap-3">
                                                    <span className={`w-2 h-2 rounded-full shadow-[0_0_8px_currentColor] ${row.color}`}></span>
                                                    <span className={`text-sm font-black uppercase tracking-wider ${row.color}`}>{row.label}</span>
                                                </div>
                                                <div className="flex items-end gap-3">
                                                    <span className="text-[10px] font-black text-slate-500 font-mono tracking-widest">{percentage}%</span>
                                                    <span className="text-2xl font-mono font-black text-white tabular-nums leading-none">{row.count}</span>
                                                </div>
                                            </div>

                                            {/* Custom Progress Bar inside Severity Card */}
                                            <div className="w-full h-1.5 bg-black/60 rounded-full overflow-hidden border border-white/5">
                                                <div
                                                    className={`h-full opacity-80 group-hover:opacity-100 transition-all duration-1000 ${row.color.replace('text-', 'bg-')}`}
                                                    style={{ width: `${percentage}%` }}
                                                ></div>
                                            </div>
                                        </div>
                                    )
                                })}
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default MetricsExport;
