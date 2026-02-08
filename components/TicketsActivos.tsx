import React, { useState } from 'react';
import { ActiveTicket } from '../types';

interface TicketsActivosProps {
    tickets: ActiveTicket[];
    onUpdateNote: (folio: string, note: string) => void;
}

const TicketsActivos: React.FC<TicketsActivosProps> = ({ tickets, onUpdateNote }) => {
    const [editingFolio, setEditingFolio] = useState<string | null>(null);
    const [noteText, setNoteText] = useState('');

    const handleEditNote = (ticket: ActiveTicket) => {
        setEditingFolio(ticket.folio);
        setNoteText(ticket.note);
    };

    const handleSaveNote = (folio: string) => {
        onUpdateNote(folio, noteText);
        setEditingFolio(null);
        setNoteText('');
    };

    const getStatusColor = (status: ActiveTicket['status']) => {
        switch (status) {
            case 'connected': return 'bg-green-500/20 text-green-300';
            case 'sold_unused': return 'bg-sky-500/20 text-sky-300';
            case 'expired': return 'bg-slate-500/20 text-slate-300';
            case 'disconnected': return 'bg-red-500/20 text-red-300';
            default: return 'bg-gray-500/20 text-gray-400';
        }
    };
    
    const getStatusLabel = (status: ActiveTicket['status']) => {
        switch (status) {
            case 'connected': return 'Conectado';
            case 'sold_unused': return 'Vendido (Sin Usar)';
            case 'expired': return 'Expirado';
            case 'disconnected': return 'Desconectado';
            default: return 'Desconocido';
        }
    };

    return (
        <div className="bg-slate-800/50 p-6 rounded-xl shadow-lg animate-fade-in">
            <h2 className="text-xl font-semibold text-cyan-300 mb-4">Fichas Activas en Hotspot (Simulado)</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                {tickets.map(ticket => (
                    <div key={ticket.folio} className="bg-slate-900/50 p-3 rounded-lg flex flex-col justify-between">
                        <div>
                            <div className="flex justify-between items-start">
                                <p className="font-bold text-sm font-mono">{ticket.folio}</p>
                                <span className={`px-2 py-0.5 text-xs font-bold rounded-full ${getStatusColor(ticket.status)}`}>{getStatusLabel(ticket.status)}</span>
                            </div>
                            <p className="text-xs text-slate-400">{ticket.planName}</p>
                            {ticket.deviceInfo && (
                                <div className="mt-2 text-xs text-slate-500 font-mono">
                                    <p title={ticket.deviceInfo.mac}>MAC: {ticket.deviceInfo.mac}</p>
                                    <p>IP: {ticket.deviceInfo.ip}</p>
                                </div>
                            )}
                            {ticket.status === 'connected' && (
                                <div className="mt-1 text-xs text-cyan-400">
                                    <p>↓ {ticket.liveTraffic.rx} / ↑ {ticket.liveTraffic.tx} Mbps</p>
                                </div>
                            )}
                        </div>
                         <div className="mt-2 pt-2 border-t border-slate-700/50">
                            {editingFolio === ticket.folio ? (
                                <div>
                                    <textarea
                                        value={noteText}
                                        onChange={(e) => setNoteText(e.target.value)}
                                        className="w-full bg-slate-800 text-xs p-1 rounded border border-slate-600"
                                        rows={2}
                                        placeholder="Añadir nota..."
                                    />
                                    <div className="flex gap-2 mt-1">
                                        <button onClick={() => handleSaveNote(ticket.folio)} className="text-xs bg-green-600 hover:bg-green-500 px-2 py-1 rounded">Guardar</button>
                                        <button onClick={() => setEditingFolio(null)} className="text-xs bg-slate-600 hover:bg-slate-500 px-2 py-1 rounded">Cancelar</button>
                                    </div>
                                </div>
                            ) : (
                                <div>
                                    <p className="text-xs text-slate-400 italic truncate">{ticket.note || 'Sin notas'}</p>
                                    <button onClick={() => handleEditNote(ticket)} className="text-xs text-yellow-400 hover:text-yellow-300 mt-1">
                                        {ticket.note ? 'Editar Nota' : 'Añadir Nota'}
                                    </button>
                                </div>
                            )}
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
};

export default TicketsActivos;