import React, { useState, useEffect } from 'react';
import { Client, Plan, PaymentDetails, CompanySettings } from '../types';
import { formatCurrency } from '../utils';

interface PaymentModalProps {
    client: Client;
    plan: Plan;
    cashierName: string;
    onClose: () => void;
    onSavePayment: (folio: string, paymentDetails: PaymentDetails, monthsPaid: number) => void;
    settings: CompanySettings;
}

const PaymentModal: React.FC<PaymentModalProps> = ({ client, plan, cashierName, onClose, onSavePayment, settings }) => {
    const [monthsToPay, setMonthsToPay] = useState(1);
    const [amount, setAmount] = useState(plan.price);
    const [originalAmount, setOriginalAmount] = useState(plan.price);
    const [method, setMethod] = useState<'cash' | 'card' | 'transfer' | 'other'>('cash');
    const [reference, setReference] = useState('');
    const [cashReceived, setCashReceived] = useState<number | ''>('');
    const [change, setChange] = useState(0);
    const [promoCode, setPromoCode] = useState('');
    const [appliedDiscount, setAppliedDiscount] = useState<{ code: string; percentage: number; } | null>(null);
    const [promoMessage, setPromoMessage] = useState('');

    useEffect(() => {
        const total = originalAmount * monthsToPay;
        setAmount(total);
        setAppliedDiscount(null);
        setPromoMessage('');
        setPromoCode('');
    }, [monthsToPay, originalAmount]);

    useEffect(() => {
        if (method === 'cash' && typeof cashReceived === 'number' && cashReceived >= amount) {
            setChange(cashReceived - amount);
        } else {
            setChange(0);
        }
    }, [cashReceived, amount, method]);

    const handleApplyPromo = () => {
        const totalBeforeDiscount = originalAmount * monthsToPay;
        const promotion = settings.promotions.find(p => p.code.toLowerCase() === promoCode.toLowerCase());
        if(promotion) {
            const discount = totalBeforeDiscount * (promotion.discountPercentage / 100);
            setAmount(totalBeforeDiscount - discount);
            setAppliedDiscount({ code: promotion.code, percentage: promotion.discountPercentage });
            setPromoMessage(`¡Descuento de ${promotion.discountPercentage}% aplicado!`);
        } else {
            setAmount(totalBeforeDiscount);
            setAppliedDiscount(null);
            setPromoMessage('Código no válido.');
        }
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        onSavePayment(client.folio, { 
            amount, 
            method, 
            reference,
            cashReceived: typeof cashReceived === 'number' ? cashReceived : undefined,
            discountApplied: appliedDiscount || undefined
        }, monthsToPay);
    };

    const getReferenceLabel = () => {
        switch (method) {
            case 'card': return 'Núm. Aprobación';
            case 'transfer': return 'Clave de Rastreo';
            case 'other': return 'Nota de Referencia';
            default: return '';
        }
    };
    
    const paymentMethods: {key: 'cash' | 'card' | 'transfer' | 'other', label: string}[] = [
        { key: 'cash', label: 'Efectivo' },
        { key: 'card', label: 'Tarjeta' },
        { key: 'transfer', label: 'Transferencia' },
        { key: 'other', label: 'Otro' },
    ];
    
    return (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50 animate-fade-in p-2 sm:p-4">
            <div className="bg-slate-800 rounded-xl shadow-2xl w-full max-w-lg max-h-[95vh] overflow-y-auto">
                <form onSubmit={handleSubmit} className="p-4 sm:p-8">
                    <div className="space-y-4">
                        <div>
                            <h2 className="text-2xl font-bold text-cyan-300">Registrar Pago</h2>
                            <p className="text-slate-400">Cliente: {client.name} ({client.folio})</p>
                        </div>

                         <div>
                            <label className="block text-sm font-medium text-slate-300">Meses a Pagar</label>
                            <input type="number" value={monthsToPay} onChange={e => setMonthsToPay(Math.max(1, Number(e.target.value)))} min="1" max="12" className="mt-1 w-full bg-slate-900 p-2 rounded border border-slate-700 h-11" />
                        </div>

                        <div className="bg-slate-900/50 p-3 rounded-lg">
                            <label className="block text-sm font-medium text-slate-300">Código Promocional</label>
                            <div className="mt-1 flex gap-2">
                                <input type="text" value={promoCode} onChange={e => setPromoCode(e.target.value)} placeholder="Ej: VERANO20" className="flex-grow bg-slate-800 p-2 rounded border border-slate-700 h-11" />
                                <button type="button" onClick={handleApplyPromo} className="bg-sky-600 hover:bg-sky-500 text-white font-semibold px-4 rounded-lg h-11">Aplicar</button>
                            </div>
                            {promoMessage && <p className={`mt-2 text-sm ${appliedDiscount ? 'text-green-400' : 'text-red-400'}`}>{promoMessage}</p>}
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-slate-300">Método de Pago</label>
                            <div className="mt-2 grid grid-cols-2 md:grid-cols-4 gap-2">
                                {paymentMethods.map((m) => (
                                    <button type="button" key={m.key} onClick={() => setMethod(m.key)} className={`px-4 py-2 rounded-lg text-sm font-semibold transition h-11 ${method === m.key ? 'bg-cyan-600 text-white' : 'bg-slate-700 hover:bg-slate-600'}`}>
                                        {m.label}
                                    </button>
                                ))}
                            </div>
                        </div>
                        <div>
                            <label htmlFor="amount" className="block text-sm font-medium text-slate-300">Monto Total a Pagar (MXN)</label>
                            <input id="amount" type="number" value={amount} onChange={(e) => setAmount(Number(e.target.value))} className="mt-1 w-full bg-slate-900 p-2 rounded border border-slate-700 h-11" readOnly />
                        </div>
                        {method === 'cash' && (
                             <div>
                                <label htmlFor="cashReceived" className="block text-sm font-medium text-slate-300">Efectivo Recibido</label>
                                <input id="cashReceived" type="number" value={cashReceived} onChange={e => setCashReceived(e.target.value === '' ? '' : Number(e.target.value))} placeholder="0.00" className="mt-1 w-full bg-slate-900 p-2 rounded border border-slate-700 h-11" />
                                {change > 0 && <p className="mt-2 text-green-400 font-bold">Cambio a devolver: {formatCurrency(change)}</p>}
                            </div>
                        )}
                        {method !== 'cash' && (
                            <div>
                                <label htmlFor="reference" className="block text-sm font-medium text-slate-300">{getReferenceLabel()}</label>
                                <input id="reference" type="text" value={reference} onChange={(e) => setReference(e.target.value)} className="mt-1 w-full bg-slate-900 p-2 rounded border border-slate-700 h-11" />
                            </div>
                        )}
                        <div className="border-t border-slate-700 pt-4 flex flex-col sm:flex-row justify-between items-center gap-3">
                             <button type="button" onClick={onClose} className="w-full sm:w-auto bg-slate-600 hover:bg-slate-500 text-white font-bold py-2 px-4 rounded-lg h-11">Cancelar</button>
                             <button type="submit" className="w-full sm:w-auto bg-green-600 hover:bg-green-500 text-white font-bold py-2 px-4 rounded-lg h-11">Confirmar Pago</button>
                        </div>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default PaymentModal;