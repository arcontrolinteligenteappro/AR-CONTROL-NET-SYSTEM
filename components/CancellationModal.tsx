import React, { useState, useMemo } from 'react';
import { Client, Plan } from '../types';
import { calculateCancellationPenalty, formatCurrency } from '../utils';

interface CancellationModalProps {
    client: Client;
    plan?: Plan;
    onClose: () => void;
    onConfirm: (folio: string, reason: string, penalty: number) => void;
}

const CancellationModal: React.FC<CancellationModalProps> = ({ client, plan, onClose, onConfirm }) => {
    const [reason, setReason] = useState('');
    
    const penalty = useMemo(() => calculateCancellationPenalty(client, plan), [client, plan]);

    const handleConfirm = () => {
        if (!reason.trim()) {
            alert('Por favor, especifique un motivo para la cancelación.');
            return;
        }
        onConfirm(client.folio, reason, penalty);
    };

    return (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50 animate-fade-in p-4">
            <div className="bg-slate-800 rounded-xl shadow-2xl w-full max-w-lg p-6">
                <h2 className="text-2xl font-bold text-red-400">Cancelar Servicio de Cliente</h2>
                <p className="text-slate-400 mt-1">Cliente: {client.name} ({client.folio})</p>
                
                <div className="my-6 p-4 bg-slate-900/50 rounded-lg space-y-3">
                    <p>Está a punto de cancelar permanentemente el servicio para este cliente. Esta acción no se puede deshacer.</p>
                    {penalty > 0 && (
                        <div className="p-3 bg-yellow-500/20 text-yellow-300 rounded-md">
                            <h3 className="font-bold">Penalización por Cancelación Anticipada</h3>
                            <p>El cliente tiene menos de 90 días con el servicio. Se aplicará una penalización de <span className="font-bold">{formatCurrency(penalty)}</span>.</p>
                        </div>
                    )}
                     {penalty === 0 && (
                        <div className="p-3 bg-green-500/20 text-green-300 rounded-md">
                             <p className="font-bold">No se aplicará ninguna penalización por cancelación.</p>
                        </div>
                    )}
                    <div>
                         <label htmlFor="cancellationReason" className="block text-sm font-medium text-slate-300 mb-1">Motivo de la Cancelación</label>
                        <textarea
                            id="cancellationReason"
                            value={reason}
                            onChange={(e) => setReason(e.target.value)}
                            rows={3}
                            className="w-full bg-slate-900 border border-slate-700 rounded-lg p-2"
                            placeholder="Ej: Cliente se mudó, insatisfecho con el servicio, etc."
                        />
                    </div>
                </div>

                <div className="flex justify-end gap-3">
                    <button onClick={onClose} className="bg-slate-600 hover:bg-slate-500 text-white font-bold h-11 px-4 rounded-lg">Volver</button>
                    <button onClick={handleConfirm} className="bg-red-600 hover:bg-red-500 text-white font-bold h-11 px-4 rounded-lg">Confirmar Cancelación</button>
                </div>
            </div>
        </div>
    );
};

export default CancellationModal;
