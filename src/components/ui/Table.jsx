import React from 'react';

const Table = ({ headers, children, className }) => {
    return (
        <div className={`glass-card overflow-hidden flex flex-col border-white/5 shadow-2xl ${className}`}>
            <div className="overflow-x-auto custom-scrollbar">
                <table className="w-full text-left border-collapse min-w-[1200px]">
                    <thead>
                        <tr className="bg-dark-sidebar border-b border-white/10">
                            {headers.map((header, index) => (
                                <th
                                    key={index}
                                    className={`p-[15px] text-[10px] font-black text-slate-500 uppercase tracking-[2px] whitespace-nowrap sticky top-0 bg-dark-sidebar z-10
                    ${index === 0 ? 'sticky left-0 z-20 shadow-[4px_0_10px_rgba(0,0,0,0.5)]' : ''}
                  `}
                                >
                                    {header}
                                </th>
                            ))}
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-white/[0.03]">
                        {children}
                    </tbody>
                </table>
            </div>
        </div>
    );
};

export default Table;
