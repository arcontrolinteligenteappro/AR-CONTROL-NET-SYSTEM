
import React from 'react';
import { FinancialTransaction } from '../types';
import { formatCurrency } from '../utils';
import { EyeIcon } from './icons/Icons';

interface MovimientosProps {
    transactions: FinancialTransaction[];
    summary: { income: number; expense: number };
    onViewVoucher: (transaction: FinancialTransaction) => void;
}

const Movimientos: React.FC<MovimientosProps> = ({ transactions, summary, onViewVoucher }) => {
    return (
        <>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
                <div className="bg-green-500/20 p-4 rounded-lg"><h3 className="text-sm text-green-300">Total Ingresos</h3><p className="text-2xl font-bold text-green-300">{formatCurrency(summary.income)}</p></div>
                <div className="bg-red-500/20 p-4 rounded-lg"><h3 className="text-sm text-red-300">Total Egresos</h3><p className="text-2xl font-bold text-red-300">{formatCurrency(summary.expense)}</p></div>
                <div className="bg-sky-500/20 p-4 rounded-lg"><h3 className="text-sm text-sky-300">Balance</h3><p className="text-2xl font-bold text-sky-300">{formatCurrency(summary.income - summary.expense)}</p></div>
            </div>
            <div className="bg-slate-800/50 rounded-xl shadow-lg overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full text-sm text-left text-slate-300">
                        <thead className="text-xs text-slate-400 uppercase bg-slate-900/50">
                            <tr>
                                <th className="px-6 py-3">Folio</th>
                                <th className="px-6 py-3">Fecha</th>
                                <th className="px-6 py-3">Descripción</th>
                                <th className="px-6 py-3 text-right">Monto</th>
                                <th className="px-6 py-3 text-right">Acciones</th>
                            </tr>
                        </thead>
                        <tbody>
                            {transactions.map(t => (
                                <tr key={t.id} className="border-b border-slate-800 hover:bg-slate-800/40">
                                    <td className="px-6 py-4 font-mono text-xs">{t.folio || 'N/A'}</td>
                                    <td className="px-6 py-4">{new Date(t.date).toLocaleString('es-MX')}</td>
                                    <td className="px-6 py-4">
                                        <p>{t.description}</p>
                                        <p className="text-xs text-slate-500">{t.category} {t.method && `(${t.method})`}</p>
                                    </td>
                                    <td className={`px-6 py-4 text-right font-bold ${t.type === 'income' ? 'text-green-400' : 'text-red-400'}`}>
                                        {t.type === 'income' ? '+' : '-'} {formatCurrency(t.amount)}
                                    </td>
                                    <td className="px-6 py-4 text-right">
                                        <button onClick={() => onViewVoucher(t)} className="bg-cyan-600/50 hover:bg-cyan-600/80 text-white font-semibold py-1 px-2 rounded-lg text-xs flex items-center gap-1">
                                            <EyeIcon /> Ver
                                        </button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
        </>
    );
};

export default Movimientos;