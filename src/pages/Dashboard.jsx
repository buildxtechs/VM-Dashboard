import React, { useMemo, useState } from 'react';
import {
    ShieldAlert,
    AlertCircle,
    AlertTriangle,
    Clock,
    Zap,
    RefreshCcw,
    ShieldCheck,
    Activity,
    BarChart4,
    History,
    TrendingUp,
    Cpu,
    Database,
    Users
} from 'lucide-react';
import KPICard from '../components/dashboard/KPICard';
import {
    PieChart, Pie, Cell, ResponsiveContainer, Tooltip,
    LineChart, Line, XAxis, YAxis, CartesianGrid, Legend,
    BarChart, Bar, AreaChart, Area
} from 'recharts';
import { useVulnerability } from '../context/VulnerabilityContext';


const Dashboard = () => {
    const { vulnerabilities } = useVulnerability();
    const [selectedAppOwner, setSelectedAppOwner] = useState('All');

    const appOwners = useMemo(() => {
        const owners = new Set(vulnerabilities.map(v => v['App Owner']).filter(Boolean));
        return ['All', ...Array.from(owners).sort()];
    }, [vulnerabilities]);

    const appOwnerStats = useMemo(() => {
        const filtered = selectedAppOwner === 'All'
            ? vulnerabilities
            : vulnerabilities.filter(v => v['App Owner'] === selectedAppOwner);

        const critical = filtered.filter(v => v['Risk Rating'] === 'Critical').length;
        const high = filtered.filter(v => v['Risk Rating'] === 'High').length;
        const medium = filtered.filter(v => v['Risk Rating'] === 'Medium').length;

        const statuses = Array.from(new Set(vulnerabilities.map(v => v['Vuln Status']).filter(Boolean)));

        const vulnStatusCounts = {};
        statuses.forEach(status => {
            vulnStatusCounts[status] = filtered.filter(v => v['Vuln Status'] === status).length;
        });

        const apmIds = Array.from(new Set(filtered.map(v => v['APM ID']).filter(Boolean)));

        return { critical, high, medium, vulnStatusCounts, apmIds, statuses };
    }, [vulnerabilities, selectedAppOwner]);

    // Aggregations Layer
    const severityData = useMemo(() => [
        { name: 'Critical', value: vulnerabilities.filter(v => v['Risk Rating'] === 'Critical').length, color: '#ff0055' },
        { name: 'High', value: vulnerabilities.filter(v => v['Risk Rating'] === 'High').length, color: '#ffaa00' },
        { name: 'Medium', value: vulnerabilities.filter(v => v['Risk Rating'] === 'Medium').length, color: '#00f2ff' },
        { name: 'Low', value: vulnerabilities.filter(v => v['Risk Rating'] === 'Low').length, color: '#00ff88' },
    ].filter(item => item.value > 0), [vulnerabilities]);

    const envData = useMemo(() => Array.from(new Set(vulnerabilities.map(v => v['Env']))).map(env => ({
        env: env || 'UNK',
        count: vulnerabilities.filter(v => v['Env'] === env).length
    })).sort((a, b) => b.count - a.count).slice(0, 5), [vulnerabilities]);

    const displayPieData = severityData;
    const displayEnvData = envData;

    // Simple trend logic for demo: group by Month of discovery
    const trendData = useMemo(() => Array.from(new Set(vulnerabilities.map(v => {
        const d = new Date(v['First Found date']);
        return isNaN(d) ? 'Unknown' : d.toLocaleString('default', { month: 'short' });
    }))).map(month => ({
        name: month,
        critical: vulnerabilities.filter(v => {
            const d = new Date(v['First Found date']);
            return d.toLocaleString('default', { month: 'short' }) === month && v['Risk Rating'] === 'Critical';
        }).length,
        high: vulnerabilities.filter(v => {
            const d = new Date(v['First Found date']);
            return d.toLocaleString('default', { month: 'short' }) === month && v['Risk Rating'] === 'High';
        }).length,
        breaches: vulnerabilities.filter(v => {
            const d = new Date(v['First Found date']);
            return d.toLocaleString('default', { month: 'short' }) === month && v['Past due'] === 'Yes';
        }).length,
    })).slice(-6), [vulnerabilities]);


    const stats = useMemo(() => {
        const getCountByAge = (minDays, maxDays) => {
            return vulnerabilities.filter(v => {
                const age = parseInt(v['Vulnerability Age']);
                if (isNaN(age)) return false;
                if (maxDays === null) return age > minDays;
                return age > minDays && age <= maxDays;
            }).length;
        };

        return {
            total: vulnerabilities.length || 0,
            age30: getCountByAge(30, 60),
            age60: getCountByAge(60, 90),
            age90: getCountByAge(90, 120),
            age120: getCountByAge(120, null),
            zeroDayCritical: vulnerabilities.filter(v => v['isZeroDay'] && v['Risk Rating'] === 'Critical').length || 0,
            zeroDayHigh: vulnerabilities.filter(v => v['isZeroDay'] && v['Risk Rating'] === 'High').length || 0,
            pastDue: vulnerabilities.filter(v => v['Past due'] === 'Yes').length || 0,
        };
    }, [vulnerabilities]);

    const hasData = vulnerabilities.length > 0;

    return (
        <div className="space-y-8 animate-page-enter animate-page-enter-active">
            {/* Page Header */}
            <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-4">
                <div>
                    <div className="flex items-center gap-2 mb-2 text-primary">
                        <Activity size={16} />
                        <span className="text-[10px] font-black uppercase tracking-[4px]">Live Telemetry Stream</span>
                    </div>
                    <h2 className="text-4xl font-black text-white tracking-tighter">Security <span className="text-primary">Intelligence</span></h2>
                    <p className="text-slate-500 font-medium text-sm mt-1">Enterprise vulnerability posture and mission-critical compliance metrics.</p>
                </div>
                <div className="flex gap-3">
                    <div className="px-4 py-2 bg-black/40 border border-white/5 rounded-xl flex items-center gap-3">
                        <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Global Risk Score</span>
                        <span className="text-xl font-black text-primary font-mono tabular-nums">72<span className="text-[10px] opacity-40 ml-0.5">/100</span></span>
                    </div>
                </div>
            </div>

            {/* Ageing Metrics Row */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                <KPICard title="Ageing 30 - 60 Days" value={stats.age30} icon={<Clock />} color="cyan" sparkline={hasData ? "M 0 18 Q 25 12 50 15 T 100 8" : ""} />
                <KPICard title="Ageing 60 - 90 Days" value={stats.age60} icon={<Clock />} color="orange" sparkline={hasData ? "M 0 5 Q 25 15 50 8 T 100 12" : ""} />
                <KPICard title="Ageing 90 - 120 Days" value={stats.age90} icon={<Clock />} color="red" sparkline={hasData ? "M 0 15 Q 25 5 50 12 T 100 5" : ""} />
                <KPICard title="Ageing > 120 Days" value={stats.age120} icon={<Clock />} color="red" />
            </div>

            {/* Zero Day & SLA Row */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                <KPICard title="Zero-Day (Critical)" value={stats.zeroDayCritical} icon={<Zap />} color="red" />
                <KPICard title="Zero-Day (High)" value={stats.zeroDayHigh} icon={<Zap />} color="orange" />
                <KPICard title="Total Detected" value={stats.total} icon={<ShieldAlert />} color="cyan" />
                <KPICard title="Past Due SLA" value={stats.pastDue} icon={<Clock />} color="red" />
            </div>

            {/* App Owner Security Posture */}
            <div className="glass-card p-6 flex flex-col gap-6 border-white/5 bg-black/40">
                <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                    <h3 className="text-lg font-black text-white uppercase tracking-tighter flex items-center gap-2">
                        <Users className="text-primary" size={18} />
                        App Owner Security Posture
                    </h3>
                    <div className="w-full md:w-64">
                        <select
                            value={selectedAppOwner}
                            onChange={(e) => setSelectedAppOwner(e.target.value)}
                            className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-xs font-medium text-slate-300 focus:border-primary/50 outline-none transition-all"
                        >
                            {appOwners.map(owner => (
                                <option key={owner} value={owner}>{owner}</option>
                            ))}
                        </select>
                    </div>
                </div>

                <div className="flex flex-wrap gap-4">
                    <div className="flex-1 min-w-[120px] p-4 bg-white/5 rounded-xl border border-white/10">
                        <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-1">APM IDs</p>
                        <p className="text-xs font-black text-white truncate" title={appOwnerStats.apmIds.join(', ')}>
                            {selectedAppOwner === 'All' ? 'All Applications' : (appOwnerStats.apmIds.join(', ') || 'N/A')}
                        </p>
                    </div>
                    <div className="min-w-[100px] p-4 bg-critical/10 rounded-xl border border-critical/20">
                        <p className="text-[10px] font-black text-critical uppercase tracking-widest mb-1">Critical Risk</p>
                        <p className="text-xl font-black text-critical font-mono">{appOwnerStats.critical}</p>
                    </div>
                    <div className="min-w-[100px] p-4 bg-warning/10 rounded-xl border border-warning/20">
                        <p className="text-[10px] font-black text-warning uppercase tracking-widest mb-1">High Risk</p>
                        <p className="text-xl font-black text-warning font-mono">{appOwnerStats.high}</p>
                    </div>
                    <div className="min-w-[100px] p-4 bg-primary/10 rounded-xl border border-primary/20">
                        <p className="text-[10px] font-black text-primary uppercase tracking-widest mb-1">Medium Risk</p>
                        <p className="text-xl font-black text-primary font-mono">{appOwnerStats.medium}</p>
                    </div>

                    {appOwnerStats.statuses.map(status => (
                        <div key={status} className="min-w-[100px] p-4 bg-white/5 rounded-xl border border-white/10">
                            <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-1 truncate" title={status}>{status}</p>
                            <p className="text-xl font-black text-white font-mono">{appOwnerStats.vulnStatusCounts[status] || 0}</p>
                        </div>
                    ))}
                </div>
            </div>

            {/* Charts Grid (2x2) */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                {/* Chart 1: Severity Distribution */}
                <div className="glass-card p-8">
                    <div className="flex justify-between items-center mb-8">
                        <h3 className="text-lg font-black text-white uppercase tracking-tighter flex items-center gap-2">
                            <ShieldCheck className="text-primary" size={18} />
                            Severity Distribution
                        </h3>
                        <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest bg-white/5 px-2 py-1 rounded">Real-time</span>
                    </div>
                    <div className="h-[320px]">
                        <ResponsiveContainer width="100%" height="100%">
                            <PieChart>
                                <Pie data={displayPieData} cx="50%" cy="50%" innerRadius={80} outerRadius={110} paddingAngle={8} dataKey="value" stroke="none">
                                    {displayPieData.map((entry, index) => <Cell key={`cell-${index}`} fill={entry.color} />)}
                                </Pie>
                                <Tooltip contentStyle={{ backgroundColor: '#0f172a', border: 'none', borderRadius: '12px', boxShadow: '0 0 20px rgba(0,0,0,0.5)' }} itemStyle={{ fontSize: '12px', fontWeight: '800', color: '#fff' }} />
                                <Legend layout="vertical" align="right" verticalAlign="middle" iconType="circle" wrapperStyle={{ fontSize: '10px', fontWeight: '900', textTransform: 'uppercase', letterSpacing: '1px' }} />
                            </PieChart>
                        </ResponsiveContainer>
                    </div>
                </div>

                {/* Chart 2: Weekly Ageing Vector */}
                <div className="glass-card p-8">
                    <div className="flex justify-between items-center mb-8">
                        <h3 className="text-lg font-black text-white uppercase tracking-tighter flex items-center gap-2">
                            <TrendingUp className="text-primary" size={18} />
                            Remediation Velocity
                        </h3>
                    </div>
                    <div className="h-[320px]">
                        <ResponsiveContainer width="100%" height="100%">
                            <AreaChart data={trendData}>
                                <defs>
                                    <linearGradient id="colorPrimary" x1="0" y1="0" x2="0" y2="1">
                                        <stop offset="5%" stopColor="#00f2ff" stopOpacity={0.1} />
                                        <stop offset="95%" stopColor="#00f2ff" stopOpacity={0} />
                                    </linearGradient>
                                </defs>
                                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.03)" vertical={false} />
                                <XAxis dataKey="name" stroke="#64748b" fontSize={10} fontWeight={800} axisLine={false} tickLine={false} />
                                <YAxis stroke="#64748b" fontSize={10} fontWeight={800} axisLine={false} tickLine={false} />
                                <Tooltip contentStyle={{ backgroundColor: '#0f172a', border: 'none', borderRadius: '12px' }} />
                                <Area type="monotone" dataKey="critical" stroke="#ff0055" fillOpacity={0} strokeWidth={3} />
                                <Area type="monotone" dataKey="high" stroke="#00f2ff" fillOpacity={1} fill="url(#colorPrimary)" strokeWidth={3} />
                            </AreaChart>
                        </ResponsiveContainer>
                    </div>
                </div>

                {/* Chart 3: Infrastructure Loading */}
                <div className="glass-card p-8">
                    <div className="flex justify-between items-center mb-8">
                        <h3 className="text-lg font-black text-white uppercase tracking-tighter flex items-center gap-2">
                            <Cpu className="text-primary" size={18} />
                            Environment Load
                        </h3>
                    </div>
                    <div className="h-[300px]">
                        <ResponsiveContainer width="100%" height="100%">
                            <BarChart data={displayEnvData}>
                                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.03)" vertical={false} />
                                <XAxis dataKey="env" stroke="#64748b" fontSize={10} fontWeight={800} axisLine={false} tickLine={false} />
                                <YAxis stroke="#64748b" fontSize={10} fontWeight={800} axisLine={false} tickLine={false} />
                                <Tooltip cursor={{ fill: 'rgba(255,255,255,0.02)' }} contentStyle={{ backgroundColor: '#0f172a', border: 'none', borderRadius: '12px' }} />
                                <Bar dataKey="count" fill="#00f2ff" radius={[10, 10, 0, 0]} barSize={40} />
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                </div>

                {/* Chart 4: SLA Compliance Index */}
                <div className="glass-card p-8">
                    <div className="flex justify-between items-center mb-8">
                        <h3 className="text-lg font-black text-white uppercase tracking-tighter flex items-center gap-2">
                            <Activity className="text-secondary" size={18} />
                            SLA Breach Index
                        </h3>
                    </div>
                    <div className="h-[300px]">
                        <ResponsiveContainer width="100%" height="100%">
                            <LineChart data={trendData}>
                                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.03)" vertical={false} />
                                <XAxis dataKey="name" stroke="#64748b" fontSize={10} fontWeight={800} axisLine={false} tickLine={false} />
                                <YAxis stroke="#64748b" fontSize={10} fontWeight={800} axisLine={false} tickLine={false} />
                                <Tooltip contentStyle={{ backgroundColor: '#0f172a', border: 'none', borderRadius: '12px' }} />
                                <Line type="stepAfter" dataKey="breaches" stroke="#7000ff" strokeWidth={4} dot={{ fill: '#7000ff', strokeWidth: 2, r: 4 }} shadow="0 0 10px rgba(112,0,255,0.5)" />
                            </LineChart>
                        </ResponsiveContainer>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Dashboard;
