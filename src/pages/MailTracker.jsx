import React, { useState, useMemo, useEffect } from 'react';
import {
    Mail,
    Send,
    Clock,
    CheckCircle2,
    Search,
    MessageSquare,
    ChevronLeft,
    ChevronRight,
    Database,
    Check,
    X,
    Pencil,
    Save
} from 'lucide-react';
import { useVulnerability } from '../context/VulnerabilityContext';

const MailTracker = () => {
    const { vulnerabilities, mailTrackers, setMailTrackers } = useVulnerability();
    const [editingId, setEditingId] = useState(null);
    const [editValues, setEditValues] = useState({});
    const [searchTerm, setSearchTerm] = useState('');
    const [currentPage, setCurrentPage] = useState(1);
    const itemsPerPage = 50;

    const API_URL = import.meta.env.VITE_API_URL || (import.meta.env.DEV ? 'http://localhost:5000/api' : '/api');

    // Derive unique APM ID + App Owner + App Name combos from vulnerability data
    const vulnDerivedEntries = useMemo(() => {
        const map = new Map();
        vulnerabilities.forEach(v => {
            const apmid = v['APM ID'] || '';
            if (!apmid) return;
            if (!map.has(apmid)) {
                map.set(apmid, {
                    APMID: apmid,
                    'App Name': v['Application Name'] || '',
                    'App Owners': v['App Owner'] || '',
                });
            }
        });
        return Array.from(map.values());
    }, [vulnerabilities]);

    // Merge: for each vuln-derived entry, find the matching mail tracker record (by APMID) or create a blank
    const mergedData = useMemo(() => {
        return vulnDerivedEntries.map(entry => {
            const existing = mailTrackers.find(m => m['APMID'] === entry.APMID);
            if (existing) {
                return {
                    ...existing,
                    'App Name': entry['App Name'],      // always use vuln sheet values
                    'App Owners': entry['App Owners'],
                };
            }
            return {
                ...entry,
                'Initial Mail Date': '',
                'Response For Initial': '',
                mailSent: false,
                _id: null, // no DB record yet
            };
        });
    }, [vulnDerivedEntries, mailTrackers]);

    const hasData = mergedData.length > 0;

    const stats = useMemo(() => ({
        total: mergedData.length,
        sent: mergedData.filter(m => m.mailSent).length,
        pending: mergedData.filter(m => !m.mailSent).length,
        responded: mergedData.filter(m => m['Response For Initial'] && m['Response For Initial'].trim() !== '').length,
    }), [mergedData]);

    const filteredData = useMemo(() => {
        if (!searchTerm) return mergedData;
        const term = searchTerm.toLowerCase();
        return mergedData.filter(m =>
            (m['App Name'] || '').toLowerCase().includes(term) ||
            (m['App Owners'] || '').toLowerCase().includes(term) ||
            (m['APMID'] || '').toLowerCase().includes(term)
        );
    }, [mergedData, searchTerm]);

    const totalPages = Math.ceil(filteredData.length / itemsPerPage);
    const displayData = useMemo(() => {
        return filteredData.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage);
    }, [filteredData, currentPage]);

    const startEditing = (item) => {
        setEditingId(item._id || item.APMID);
        setEditValues({
            'Initial Mail Date': item['Initial Mail Date'] || '',
            'Response For Initial': item['Response For Initial'] || '',
        });
    };

    const cancelEditing = () => {
        setEditingId(null);
        setEditValues({});
    };

    // Save: if record exists in DB, PATCH it. If not, POST a new mail tracker entry.
    const saveEdit = async (item) => {
        try {
            if (item._id) {
                const res = await fetch(`${API_URL}/mail-trackers/${item._id}`, {
                    method: 'PATCH',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(editValues),
                });
                if (res.ok) {
                    const updated = await res.json();
                    setMailTrackers(prev => prev.map(m => m._id === item._id ? updated : m));
                }
            } else {
                // Create new DB record
                const newRecord = {
                    APMID: item.APMID,
                    'App Name': item['App Name'],
                    'App Owners': item['App Owners'],
                    ...editValues,
                    mailSent: item.mailSent || false,
                };
                const res = await fetch(`${API_URL}/mail-trackers`, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify([newRecord]),
                });
                if (res.ok) {
                    // Refetch to get the _id
                    const refetch = await fetch(`${API_URL}/mail-trackers`);
                    if (refetch.ok) {
                        const allTrackers = await refetch.json();
                        setMailTrackers(allTrackers);
                    }
                }
            }
            setEditingId(null);
            setEditValues({});
        } catch (err) {
            console.error('Failed to save:', err);
        }
    };

    const toggleMailSent = async (item) => {
        const newVal = !item.mailSent;
        try {
            if (item._id) {
                const res = await fetch(`${API_URL}/mail-trackers/${item._id}`, {
                    method: 'PATCH',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ mailSent: newVal }),
                });
                if (res.ok) {
                    const updated = await res.json();
                    setMailTrackers(prev => prev.map(m => m._id === item._id ? updated : m));
                }
            } else {
                // Create new DB record with mailSent
                const newRecord = {
                    APMID: item.APMID,
                    'App Name': item['App Name'],
                    'App Owners': item['App Owners'],
                    'Initial Mail Date': item['Initial Mail Date'] || '',
                    'Response For Initial': item['Response For Initial'] || '',
                    mailSent: newVal,
                };
                const res = await fetch(`${API_URL}/mail-trackers`, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify([newRecord]),
                });
                if (res.ok) {
                    const refetch = await fetch(`${API_URL}/mail-trackers`);
                    if (refetch.ok) {
                        const allTrackers = await refetch.json();
                        setMailTrackers(allTrackers);
                    }
                }
            }
        } catch (err) {
            console.error('Failed to toggle:', err);
        }
    };

    const getItemKey = (item) => item._id || item.APMID;

    return (
        <div className="space-y-8 animate-page-enter animate-page-enter-active pb-12">
            {/* Header */}
            <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-6 bg-black/40 p-8 rounded-3xl border border-white/5 shadow-2xl relative overflow-hidden">
                <div className="absolute top-0 right-0 w-96 h-96 bg-primary/10 blur-[100px] rounded-full pointer-events-none -mr-20 -mt-20"></div>
                <div className="relative z-10">
                    <div className="flex items-center gap-2 mb-3 text-primary">
                        <MessageSquare size={18} />
                        <span className="text-xs font-black uppercase tracking-[4px]">Engagement Engine</span>
                    </div>
                    <h2 className="text-5xl font-black text-white tracking-tighter uppercase">Communication <span className="text-primary">Ops</span></h2>
                    <p className="text-slate-400 font-medium text-sm mt-3 max-w-lg leading-relaxed">Auto-derived from vulnerability data. Track mail status and owner responses.</p>
                </div>
            </div>

            {/* Summary Stats */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                {[
                    { label: 'Total Owners', val: stats.total, icon: <Database />, color: 'text-primary', bg: 'bg-primary/10', border: 'border-primary/20' },
                    { label: 'Mail Sent', val: stats.sent, icon: <CheckCircle2 />, color: 'text-success', bg: 'bg-success/10', border: 'border-success/20' },
                    { label: 'Pending Send', val: stats.pending, icon: <Clock />, color: 'text-warning', bg: 'bg-warning/10', border: 'border-warning/20' },
                    { label: 'Responses In', val: stats.responded, icon: <MessageSquare />, color: 'text-purple-400', bg: 'bg-purple-400/10', border: 'border-purple-400/20' },
                ].map((item, i) => (
                    <div key={i} className={`glass-card p-6 flex flex-col justify-between h-36 group border ${item.border} bg-black/40 hover:bg-white/[0.02] transition-colors relative overflow-hidden`}>
                        <div className={`absolute -right-6 -top-6 w-24 h-24 ${item.bg} rounded-full blur-2xl opacity-50 group-hover:opacity-100 transition-opacity`}></div>
                        <div className="flex justify-between items-start relative z-10">
                            <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest leading-snug w-24">{item.label}</span>
                            <div className={`p-2.5 rounded-xl border ${item.border} ${item.bg} ${item.color} shadow-lg transition-transform group-hover:scale-110`}>
                                {React.cloneElement(item.icon, { size: 18 })}
                            </div>
                        </div>
                        <h4 className="text-4xl font-black text-white font-mono tabular-nums tracking-tighter mt-4 relative z-10">{item.val}</h4>
                    </div>
                ))}
            </div>

            {/* Search Bar */}
            <div className="glass-card p-6 bg-black/40 border-white/5 shadow-2xl">
                <div className="relative group max-w-md">
                    <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 group-focus-within:text-primary transition-colors" size={16} />
                    <input
                        type="text"
                        placeholder="Search by App Name, Owner, or APMID..."
                        className="w-full bg-black/40 border border-white/10 hover:border-white/20 rounded-xl pl-12 pr-4 py-3.5 text-xs font-bold focus:border-primary/50 focus:shadow-[0_0_15px_rgba(0,242,255,0.1)] outline-none transition-all placeholder:text-slate-600 placeholder:font-medium"
                        value={searchTerm}
                        onChange={(e) => { setSearchTerm(e.target.value); setCurrentPage(1); }}
                    />
                </div>
            </div>

            {/* Main Editable Table */}
            <div className="glass-card bg-black/40 border-white/5 overflow-hidden shadow-2xl">
                <div className="overflow-x-auto custom-scrollbar">
                    <table className="w-full">
                        <thead>
                            <tr className="border-b border-white/10">
                                <th className="px-6 py-4 text-left text-[9px] font-black text-slate-500 uppercase tracking-[3px] w-12">Sent</th>
                                <th className="px-6 py-4 text-left text-[9px] font-black text-slate-500 uppercase tracking-[3px]">APM ID</th>
                                <th className="px-6 py-4 text-left text-[9px] font-black text-slate-500 uppercase tracking-[3px]">App Name</th>
                                <th className="px-6 py-4 text-left text-[9px] font-black text-slate-500 uppercase tracking-[3px]">Owner Name</th>
                                <th className="px-6 py-4 text-left text-[9px] font-black text-slate-500 uppercase tracking-[3px]">Mailed Date</th>
                                <th className="px-6 py-4 text-left text-[9px] font-black text-slate-500 uppercase tracking-[3px]">Response</th>
                                <th className="px-6 py-4 text-right text-[9px] font-black text-slate-500 uppercase tracking-[3px] w-24">Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {!hasData ? (
                                <tr>
                                    <td colSpan={7} className="px-6 py-20 text-center">
                                        <Mail size={40} className="mx-auto text-slate-700 mb-4" />
                                        <p className="text-sm font-black text-slate-500 uppercase tracking-widest">No Vulnerability Data Loaded</p>
                                        <p className="text-xs text-slate-600 mt-2">Upload vulnerability data from Settings to populate the mail tracker.</p>
                                    </td>
                                </tr>
                            ) : displayData.map((item) => {
                                const key = getItemKey(item);
                                const isEditing = editingId === key;

                                return (
                                    <tr key={key} className="border-b border-white/5 hover:bg-white/[0.02] transition-colors group">
                                        {/* Mail Sent Checkbox */}
                                        <td className="px-6 py-4">
                                            <button
                                                onClick={() => toggleMailSent(item)}
                                                className={`w-7 h-7 rounded-lg border-2 flex items-center justify-center transition-all cursor-pointer ${item.mailSent
                                                        ? 'bg-success/20 border-success text-success shadow-[0_0_10px_rgba(0,255,136,0.2)]'
                                                        : 'bg-white/5 border-white/20 text-transparent hover:border-white/40'
                                                    }`}
                                            >
                                                <Check size={14} strokeWidth={3} />
                                            </button>
                                        </td>

                                        {/* APM ID — always read-only, from vuln sheet */}
                                        <td className="px-6 py-4">
                                            <span className="text-[10px] font-mono font-black text-primary/80 tracking-wider">{item.APMID}</span>
                                        </td>

                                        {isEditing ? (
                                            <>
                                                {/* App Name — read-only from vuln */}
                                                <td className="px-6 py-4">
                                                    <span className="text-[11px] font-black text-white uppercase tracking-wider">{item['App Name'] || '—'}</span>
                                                </td>
                                                {/* Owner — read-only from vuln */}
                                                <td className="px-6 py-4">
                                                    <span className="text-xs font-bold text-slate-300 uppercase tracking-tight">{item['App Owners'] || '—'}</span>
                                                </td>
                                                {/* Mailed Date — editable */}
                                                <td className="px-6 py-3">
                                                    <input
                                                        type="date"
                                                        value={editValues['Initial Mail Date']}
                                                        onChange={(e) => setEditValues(p => ({ ...p, 'Initial Mail Date': e.target.value }))}
                                                        className="w-full bg-black/60 border border-primary/30 rounded-lg px-3 py-2 text-xs font-bold text-white focus:border-primary/60 focus:shadow-[0_0_10px_rgba(0,242,255,0.1)] outline-none"
                                                    />
                                                </td>
                                                {/* Response — editable */}
                                                <td className="px-6 py-3">
                                                    <input
                                                        value={editValues['Response For Initial']}
                                                        onChange={(e) => setEditValues(p => ({ ...p, 'Response For Initial': e.target.value }))}
                                                        className="w-full bg-black/60 border border-primary/30 rounded-lg px-3 py-2 text-xs font-bold text-white focus:border-primary/60 focus:shadow-[0_0_10px_rgba(0,242,255,0.1)] outline-none"
                                                        placeholder="Enter response..."
                                                    />
                                                </td>
                                                <td className="px-6 py-3">
                                                    <div className="flex items-center justify-end gap-2">
                                                        <button
                                                            onClick={() => saveEdit(item)}
                                                            className="p-2 bg-success/10 border border-success/30 rounded-lg text-success hover:bg-success/20 transition-all hover:shadow-[0_0_10px_rgba(0,255,136,0.2)]"
                                                        >
                                                            <Save size={14} />
                                                        </button>
                                                        <button
                                                            onClick={cancelEditing}
                                                            className="p-2 bg-white/5 border border-white/10 rounded-lg text-slate-400 hover:bg-white/10 transition-all"
                                                        >
                                                            <X size={14} />
                                                        </button>
                                                    </div>
                                                </td>
                                            </>
                                        ) : (
                                            <>
                                                {/* View Mode */}
                                                <td className="px-6 py-4">
                                                    <span className="text-[11px] font-black text-white uppercase tracking-wider">{item['App Name'] || '—'}</span>
                                                </td>
                                                <td className="px-6 py-4">
                                                    <span className="text-xs font-bold text-slate-300 uppercase tracking-tight">{item['App Owners'] || '—'}</span>
                                                </td>
                                                <td className="px-6 py-4">
                                                    <span className="text-[10px] font-mono font-bold text-slate-400 tabular-nums">{item['Initial Mail Date'] || '—'}</span>
                                                </td>
                                                <td className="px-6 py-4">
                                                    {item['Response For Initial'] ? (
                                                        <span className="px-2.5 py-1 bg-success/10 text-success border border-success/20 rounded-lg text-[10px] font-black uppercase tracking-widest">
                                                            {item['Response For Initial']}
                                                        </span>
                                                    ) : (
                                                        <span className="text-[10px] font-bold text-slate-600 uppercase tracking-widest">No response</span>
                                                    )}
                                                </td>
                                                <td className="px-6 py-4">
                                                    <div className="flex items-center justify-end">
                                                        <button
                                                            onClick={() => startEditing(item)}
                                                            className="p-2.5 bg-white/5 border border-white/5 hover:bg-primary/10 hover:text-primary rounded-xl transition-all hover:border-primary/30 hover:shadow-[0_0_10px_rgba(0,242,255,0.15)] opacity-0 group-hover:opacity-100"
                                                        >
                                                            <Pencil size={13} />
                                                        </button>
                                                    </div>
                                                </td>
                                            </>
                                        )}
                                    </tr>
                                );
                            })}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* Pagination */}
            {totalPages > 1 && (
                <div className="flex flex-col sm:flex-row items-center justify-between gap-4 py-2 px-2">
                    <div className="flex items-center gap-4">
                        <div className="w-10 h-10 flex items-center justify-center bg-black/40 border border-white/10 rounded-xl backdrop-blur-md">
                            <Database size={16} className="text-secondary" />
                        </div>
                        <div>
                            <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Dataset Range</p>
                            <p className="text-xs font-black text-white uppercase tracking-widest mt-0.5">
                                <span className="text-primary mr-1">{filteredData.length > 0 ? (currentPage - 1) * itemsPerPage + 1 : 0} - {Math.min(currentPage * itemsPerPage, filteredData.length)}</span>
                                of {filteredData.length.toLocaleString()} Entries
                            </p>
                        </div>
                    </div>
                    <div className="flex items-center gap-1.5 p-1 bg-black/40 rounded-2xl border border-white/5 backdrop-blur-md">
                        <button
                            onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                            disabled={currentPage === 1}
                            className="p-2 text-slate-500 hover:text-white hover:bg-white/10 rounded-xl disabled:opacity-30 disabled:hover:bg-transparent transition-all cursor-pointer"
                        >
                            <ChevronLeft size={18} />
                        </button>
                        <div className="flex items-center gap-2 px-3">
                            <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Page</span>
                            <span className="w-8 h-8 flex items-center justify-center text-xs font-black bg-primary text-dark-bg rounded-xl shadow-neon-blue">{currentPage}</span>
                            <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest">/ {totalPages}</span>
                        </div>
                        <button
                            onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
                            disabled={currentPage === totalPages}
                            className="p-2 text-slate-500 hover:text-white hover:bg-white/10 rounded-xl disabled:opacity-30 disabled:hover:bg-transparent transition-all cursor-pointer"
                        >
                            <ChevronRight size={18} />
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
};

export default MailTracker;
