
import React, { useState, useMemo } from 'react';
import { FinancialTransaction, CompanySettings } from '../types';
import { formatCurrency } from '../utils';

interface CajaProps {
    transactions: FinancialTransaction[];
    companySettings: CompanySettings;
}

type CorteResult = {
    date: string;
    expected: number;
    counted: number;
    difference: number;
    transactions: FinancialTransaction[];
};

const Caja: React.FC<CajaProps> = ({ transactions, companySettings }) => {
    const [countedCash, setCountedCash] = useState<number | ''>('');
    const [corteToPrint, setCorteToPrint] = useState<CorteResult | null>(null);

    const cashTransactions = useMemo(() => transactions.filter(t => t.type === 'income' && t.method === 'cash'), [transactions]);
    const expectedCash = useMemo(() => cashTransactions.reduce((sum, t) => sum + t.amount, 0), [cashTransactions]);
    const difference = useMemo(() => (typeof countedCash === 'number' ? countedCash : 0) - expectedCash, [countedCash, expectedCash]);

    const handleRegisterCorte = () => {
        if (typeof countedCash === 'string' || isNaN(countedCash) || countedCash === '') {
            alert('Por favor, ingrese el monto de efectivo contado.');
            return;
        }
        const result: CorteResult = {
            date: new Date().toISOString(),
            expected: expectedCash,
            counted: countedCash,
            difference: difference,
            transactions: cashTransactions,
        };
        setCorteToPrint(result);
        console.log("Corte de caja registrado:", result);
    };

    const handlePrintReceipt = (receiptHTML: string, title: string) => {
        const printWindow = window.open('', '_blank');
        if (printWindow) {
            const styles = `
                body { font-family: 'Courier New', monospace; margin: 0; color: #000; background: #fff; }
                .receipt { max-width: 300px; margin: auto; padding: 10px; }
                .logo { max-width: 100px; margin-bottom: 5px; object-fit: contain; }
                h2, h3 { margin: 0; }
                h3 { margin: 5px 0; border-bottom: 1px dashed; padding-bottom: 5px; }
                p { margin: 2px 0; font-size: 0.9em; }
                strong { font-weight: bold; }
                .details p { display: flex; justify-content: space-between; }
            `;
            printWindow.document.write(`<html><head><title>${title}</title><style>${styles}</style></head><body>${receiptHTML}</body></html>`);
            printWindow.document.close();
            printWindow.focus();
            printWindow.print();
        }
    };

    const CorteDeCajaModal = () => {
        if (!corteToPrint) return null;

        const receiptHTML = `
            <div class="receipt">
                <div style="text-align: center;">
                    ${companySettings.logo ? `<img src="${companySettings.logo}" alt="Logo" class="logo"/>` : ''}
                    <h2>${companySettings.name}</h2>
                    <h3>CORTE DE CAJA</h3>
                    <p style="font-size: 0.8em;">${new Date(corteToPrint.date).toLocaleString('es-MX')}</p>
                </div>
                <div style="margin-top: 15px;">
                    <p>EFECTIVO ESPERADO: <strong>${formatCurrency(corteToPrint.expected)}</strong></p>
                    <p>EFECTIVO CONTADO: <strong>${formatCurrency(corteToPrint.counted)}</strong></p>
                    <p>DIFERENCIA: <strong style="color: ${corteToPrint.difference === 0 ? 'black' : corteToPrint.difference > 0 ? 'green' : 'red'};">${formatCurrency(corteToPrint.difference)} (${corteToPrint.difference > 0 ? 'SOBRANTE' : corteToPrint.difference < 0 ? 'FALTANTE' : 'OK'})</strong></p>
                </div>
                <h4 style="margin: 15px 0 5px; border-top: 1px dashed; padding-top: 10px;">DETALLE DE INGRESOS</h4>
                <div class="details" style="font-size: 0.8em;">
                    ${corteToPrint.transactions.map(t => `<p><span>${t.description.length > 20 ? t.description.substring(0, 18) + '...' : t.description}</span><span>${formatCurrency(t.amount)}</span></p>`).join('')}
                </div>
                <p style="margin-top: 20px; text-align: center; font-size: 0.7em;">AR Control Net System</p>
            </div>
        `;

        return (
             <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50 p-4">
                <div className="bg-slate-800 rounded-xl shadow-lg w-full max-w-sm">
                    <div className="p-4 bg-white" dangerouslySetInnerHTML={{ __html: receiptHTML }}></div>
                    <div className="p-4 flex justify-end gap-2">
                         <button onClick={() => setCorteToPrint(null)} className="bg-slate-600 hover:bg-slate-500 font-bold py-2 px-4 rounded-lg">Cerrar</button>
                         <button onClick={() => handlePrintReceipt(receiptHTML, 'Corte de Caja')} className="bg-cyan-600 hover:bg-cyan-500 font-bold py-2 px-4 rounded-lg">Imprimir</button>
                    </div>
                </div>
            </div>
        );
    };

    return (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 animate-fade-in">
            {corteToPrint && <CorteDeCajaModal />}
            <div className="lg:col-span-1 space-y-4">
                <div className="bg-slate-800/50 p-4 rounded-lg">
                    <h3 className="text-sm text-sky-300">Efectivo Esperado</h3>
                    <p className="text-2xl font-bold text-sky-300">{formatCurrency(expectedCash)}</p>
                    <p className="text-xs text-slate-400">Según {cashTransactions.length} transacciones en efectivo</p>
                </div>
                 <div className="bg-slate-800/50 p-4 rounded-lg">
                    <label className="text-sm text-slate-300">Efectivo Contado</label>
                    <input 
                        type="number"
                        value={countedCash}
                        onChange={e => setCountedCash(e.target.value === '' ? '' : Number(e.target.value))}
                        placeholder="0.00"
                        className="w-full bg-slate-900 text-2xl font-bold p-2 mt-1 rounded border border-slate-700 h-11"
                    />
                </div>
                 <div className={`p-4 rounded-lg ${difference === 0 ? 'bg-slate-800/50' : difference > 0 ? 'bg-green-500/20' : 'bg-red-500/20'}`}>
                    <h3 className={`text-sm ${difference === 0 ? 'text-slate-300' : difference > 0 ? 'text-green-300' : 'text-red-300'}`}>
                        Diferencia
                    </h3>
                    <p className={`text-2xl font-bold ${difference === 0 ? '' : difference > 0 ? 'text-green-300' : 'text-red-300'}`}>
                        {formatCurrency(difference)}
                    </p>
                    <p className="text-xs text-slate-400">{difference > 0 ? 'Sobrante' : difference < 0 ? 'Faltante' : 'Cuadre Exacto'}</p>
                </div>
                <button onClick={handleRegisterCorte} className="w-full bg-cyan-600 hover:bg-cyan-500 font-bold h-11 px-4 rounded-lg">
                    Registrar Corte
                </button>
            </div>
             <div className="lg:col-span-2 bg-slate-800/50 p-4 rounded-lg">
                 <h3 className="font-semibold mb-2">Detalle de Movimientos en Efectivo</h3>
                 <div className="max-h-96 overflow-y-auto">
                    <table className="w-full text-sm">
                         <tbody>
                             {cashTransactions.map(t => (
                                <tr key={t.id} className="border-b border-slate-700">
                                    <td className="py-2 pr-2">{t.description}<p className="text-xs text-slate-500">{new Date(t.date).toLocaleTimeString()}</p></td>
                                    <td className="py-2 text-right font-mono">{formatCurrency(t.amount)}</td>
                                </tr>
                             ))}
                         </tbody>
                    </table>
                 </div>
            </div>
        </div>
    );
};

export default Caja;
