
import React, { useState, useMemo } from 'react';
import { FinancialTransaction, CompanySettings, VoucherData } from '../types';
import { formatCurrency, formatDate, generateFolio } from '../utils';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import Movimientos from './Movimientos';
import Caja from './Caja';
import VoucherModal from './VoucherModal';

interface FinancesProps {
    transactions: FinancialTransaction[];
    onAddTransaction: (transaction: Omit<FinancialTransaction, 'id'>) => FinancialTransaction;
    companySettings: CompanySettings;
}

const emptyMovement: Omit<FinancialTransaction, 'id' | 'type' | 'category' | 'date' | 'folio'> = {
    description: '',
    amount: 0,
    relatedId: null,
};

const Finances: React.FC<FinancesProps> = ({ transactions, onAddTransaction, companySettings }) => {
    const [activeTab, setActiveTab] = useState<'movimientos' | 'caja'>('movimientos');
    const [isModalOpen, setModalOpen] = useState(false);
    const [voucherToShow, setVoucherToShow] = useState<VoucherData | null>(null);
    const [newMovement, setNewMovement] = useState(emptyMovement);
    const [movementType, setMovementType] = useState<'expense' | 'income'>('expense');
    const [expenseCategory, setExpenseCategory] = useState<string>('Gasolina');
    const [startDate, setStartDate] = useState<string>(() => {
        const date = new Date();
        date.setDate(1);
        return date.toISOString().split('T')[0];
    });
    const [endDate, setEndDate] = useState<string>(new Date().toISOString().split('T')[0]);
    const [globalSearchTerm, setGlobalSearchTerm] = useState('');

    const filteredTransactions = useMemo(() => {
        const start = new Date(startDate);
        start.setHours(0, 0, 0, 0);
        const end = new Date(endDate);
        end.setHours(23, 59, 59, 999);

        const byDate = transactions
            .filter(t => {
                const tDate = new Date(t.date);
                return tDate >= start && tDate <= end;
            });

        if (!globalSearchTerm.trim()) {
            return byDate.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
        }
        
        const lowercasedTerm = globalSearchTerm.toLowerCase();
        
        const bySearch = byDate.filter(t => {
            return (
                t.folio?.toLowerCase().includes(lowercasedTerm) ||
                t.description.toLowerCase().includes(lowercasedTerm) ||
                t.amount.toString().includes(lowercasedTerm) ||
                new Date(t.date).toLocaleString('es-MX').toLowerCase().includes(lowercasedTerm)
            );
        });

        return bySearch.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
    }, [transactions, startDate, endDate, globalSearchTerm]);

    const summary = useMemo(() => {
        return filteredTransactions.reduce((acc, t) => {
            if (t.type === 'income') {
                acc.income += t.amount;
            } else {
                acc.expense += t.amount;
            }
            return acc;
        }, { income: 0, expense: 0 });
    }, [filteredTransactions]);

    const handleSaveMovement = () => {
        if (!newMovement.description || newMovement.amount <= 0) {
            alert('Por favor, complete la descripción y el monto.');
            return;
        }

        const folioType = movementType === 'expense' ? 'GAS' : 'ING';
        // FIX: The generateFolio function only expects one argument.
        const folio = generateFolio(folioType);
        const category = movementType === 'expense' ? 'Gasto Operativo' : 'Ingreso Manual';
        const description = movementType === 'expense' ? `${expenseCategory}: ${newMovement.description}` : newMovement.description;

        const newTransaction = onAddTransaction({
            date: new Date().toISOString(),
            type: movementType,
            category: category,
            description: description,
            amount: newMovement.amount,
            relatedId: null,
            folio: folio,
        });
        setNewMovement(emptyMovement);
        setModalOpen(false);
        setVoucherToShow({ transaction: newTransaction, format: 'document' });
    };

    const handleExportPDF = () => {
        const doc = new jsPDF();
        doc.text(`Reporte Financiero (${formatDate(startDate)} - ${formatDate(endDate)})`, 14, 16);
        autoTable(doc, {
            head: [['Folio', 'Fecha', 'Tipo', 'Categoría', 'Descripción', 'Monto']],
            body: filteredTransactions.map(t => [
                t.folio || 'N/A',
                new Date(t.date).toLocaleString('es-MX'),
                t.type === 'income' ? 'Ingreso' : 'Egreso',
                t.category,
                t.description,
                formatCurrency(t.amount * (t.type === 'income' ? 1 : -1))
            ]),
            startY: 20,
            didParseCell: (data) => {
                if (data.column.index === 5) {
                    const transaction = filteredTransactions[data.row.index];
                    if (transaction) {
                        data.cell.styles.textColor = transaction.type === 'income' ? '#22c55e' : '#ef4444';
                    }
                }
            }
        });
        const finalY = (doc as any).lastAutoTable.finalY || 20;
        doc.setFontSize(12);
        doc.text(`Total Ingresos: ${formatCurrency(summary.income)}`, 14, finalY + 10);
        doc.text(`Total Egresos: ${formatCurrency(summary.expense)}`, 14, finalY + 17);
        doc.setFont('helvetica', 'bold');
        doc.text(`Balance: ${formatCurrency(summary.income - summary.expense)}`, 14, finalY + 24);

        doc.save(`reporte_financiero_${startDate}_${endDate}.pdf`);
    };

    const handleViewVoucher = (transaction: FinancialTransaction) => {
        setVoucherToShow({ transaction, format: 'document' });
    };

    return (
        <div className="animate-fade-in">
            {isModalOpen && (
                 <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50 p-4">
                    <div className="bg-slate-800 rounded-xl shadow-lg w-full max-w-md p-6 space-y-4">
                        <h2 className="text-xl font-bold">Registrar Nuevo Movimiento</h2>
                        <select value={movementType} onChange={e => setMovementType(e.target.value as 'income' | 'expense')} className="w-full bg-slate-900 p-2 rounded h-11 border border-slate-700">
                            <option value="expense">Gasto</option>
                            <option value="income">Ingreso</option>
                        </select>
                        {movementType === 'expense' && (
                            <select value={expenseCategory} onChange={e => setExpenseCategory(e.target.value)} className="w-full bg-slate-900 p-2 rounded h-11 border border-slate-700">
                                <option>Gasolina</option><option>Sueldos</option><option>Equipo</option><option>Marketing</option><option>Otro</option>
                            </select>
                        )}
                        <input type="text" placeholder="Descripción" value={newMovement.description} onChange={e => setNewMovement({...newMovement, description: e.target.value})} className="w-full bg-slate-900 p-2 rounded h-11 border border-slate-700" />
                        <input type="number" placeholder="Monto (MXN)" value={newMovement.amount || ''} onChange={e => setNewMovement({...newMovement, amount: Number(e.target.value)})} className="w-full bg-slate-900 p-2 rounded h-11 border border-slate-700" />
                        <div className="flex justify-end gap-2">
                            <button onClick={() => setModalOpen(false)} className="bg-slate-600 hover:bg-slate-500 font-bold py-2 px-4 rounded-lg">Cancelar</button>
                            <button onClick={handleSaveMovement} className="bg-cyan-600 hover:bg-cyan-500 font-bold py-2 px-4 rounded-lg">Guardar Movimiento</button>
                        </div>
                    </div>
                 </div>
            )}

            {voucherToShow && (
                <VoucherModal
                    voucher={voucherToShow}
                    settings={companySettings}
                    onClose={() => setVoucherToShow(null)}
                />
            )}

            <div className="flex flex-col md:flex-row justify-between md:items-center gap-4 mb-6">
                <h1 className="text-3xl font-bold text-slate-100">Finanzas</h1>
                 <div className="flex items-center gap-2 flex-wrap">
                    <button onClick={handleExportPDF} className="bg-red-700 hover:bg-red-600 font-semibold h-11 px-3 rounded-lg text-sm">PDF</button>
                    <button onClick={() => setModalOpen(true)} className="bg-cyan-600 hover:bg-cyan-500 font-bold h-11 px-4 rounded-lg">Nuevo Movimiento</button>
                </div>
            </div>

             <div className="mb-6 border-b border-slate-700">
                <nav className="flex space-x-4">
                    <button onClick={() => setActiveTab('movimientos')} className={`px-4 py-2 text-sm font-medium ${activeTab === 'movimientos' ? 'border-b-2 border-cyan-400 text-cyan-300' : 'text-slate-400 hover:text-white'}`}>Movimientos</button>
                    <button onClick={() => setActiveTab('caja')} className={`px-4 py-2 text-sm font-medium ${activeTab === 'caja' ? 'border-b-2 border-cyan-400 text-cyan-300' : 'text-slate-400 hover:text-white'}`}>Corte de Caja</button>
                </nav>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 bg-slate-800/50 p-4 rounded-lg mb-4">
                <div className="flex flex-col sm:flex-row items-center gap-2">
                    <label className="font-semibold whitespace-nowrap">Filtrar por fecha:</label>
                    <input type="date" value={startDate} onChange={e => setStartDate(e.target.value)} className="bg-slate-900 p-2 rounded h-11 w-full" />
                    <span className="hidden sm:inline">-</span>
                    <input type="date" value={endDate} onChange={e => setEndDate(e.target.value)} className="bg-slate-900 p-2 rounded h-11 w-full" />
                </div>
                <input
                    type="text"
                    value={globalSearchTerm}
                    onChange={e => setGlobalSearchTerm(e.target.value)}
                    placeholder="Buscar por folio, descripción, monto..."
                    className="w-full bg-slate-900 p-2 rounded h-11 border border-slate-700"
                />
            </div>

            {activeTab === 'movimientos' ? 
                <Movimientos transactions={filteredTransactions} summary={summary} onViewVoucher={handleViewVoucher} /> 
                : 
                <Caja transactions={filteredTransactions} companySettings={companySettings} />
            }

        </div>
    );
};

export default Finances;
