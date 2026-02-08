
import React from 'react';
import { HistoryEvent, ValidationData } from '../types';
import { formatCurrency } from '../utils';
// FIX: Import 'EyeIcon' to resolve missing component error.
import { PrinterIcon, ShareIcon, EyeIcon } from './icons/Icons';

interface ClientHistoryListProps {
    history: HistoryEvent[];
}

const getHistoryIcon = (type: HistoryEvent['type']) => {
    const iconClass = "w-6 h-6";
    switch(type) {
        case 'payment': return <span title="Pago" className={iconClass}>💰</span>;
        case 'suspension': return <span title="Suspensión" className={iconClass}>🔌</span>;
        case 'cancellation': return <span title="Cancelación" className={iconClass}>❌</span>;
        case 'report': return <span title="Ticket" className={iconClass}>🎟️</span>;
        case 'note': return <span title="Nota" className={iconClass}>📝</span>;
        case 'validation': return <span title="Reporte Técnico" className={iconClass}>🧪</span>;
        case 'plan_change': return <span title="Cambio de Plan" className={iconClass}>🔄</span>;
        case 'usage_summary': return <span title="Resumen de Uso" className={iconClass}>📊</span>;
        default: return <span title="Evento de Sistema" className={iconClass}>⚙️</span>;
    }
};

const getStatusIndicator = (status?: HistoryEvent['status']) => {
    const baseClass = "w-2.5 h-2.5 rounded-full";
    switch(status) {
        case 'ok': return <div className={`${baseClass} bg-green-500`} title="OK"></div>;
        case 'warning': return <div className={`${baseClass} bg-yellow-500`} title="Advertencia"></div>;
        case 'critical': return <div className={`${baseClass} bg-red-500`} title="Crítico"></div>;
        default: return <div className={`${baseClass} bg-slate-600`} title="Informativo"></div>;
    }
};

const ValidationDetails: React.FC<{ data: ValidationData }> = ({ data }) => (
    <div className="mt-2 p-3 bg-slate-900/50 rounded-lg text-xs space-y-1 font-mono">
        <p><strong>Resumen:</strong> <span className={data.finalState === 'critical' ? 'text-red-400' : data.finalState === 'warning' ? 'text-yellow-400' : 'text-green-400'}>{data.summary}</span></p>
    </div>
);


const ClientHistoryList: React.FC<ClientHistoryListProps> = ({ history }) => {
    if (history.length === 0) {
        return <p className="text-center text-slate-500 py-8">No hay eventos en el historial.</p>;
    }

    return (
        <ul className="space-y-4">
            {history.map(event => (
                 <li key={event.id} className="bg-slate-900/40 p-3 rounded-lg">
                    <div className="flex justify-between items-start">
                        <span className="text-xs font-mono text-cyan-400 bg-cyan-900/50 px-2 py-0.5 rounded">{event.folio}</span>
                        <div className="flex items-center gap-1.5">
                            {getStatusIndicator(event.status)}
                            <span className="text-xs font-semibold">{event.status?.charAt(0).toUpperCase() + (event.status || '').slice(1)}</span>
                        </div>
                    </div>
                    <div className="flex items-center gap-3 my-2">
                        {getHistoryIcon(event.type)}
                        <p className="font-semibold text-sm">{event.description}</p>
                    </div>
                    {typeof event.details === 'object' && <ValidationDetails data={event.details} />}
                    <p className="text-xs text-slate-400 mt-2">📅 {new Date(event.timestamp).toLocaleString('es-MX')} por {event.user}</p>
                    <div className="mt-3 pt-3 border-t border-slate-700/50 flex gap-2">
                        <button className="text-xs bg-slate-700 hover:bg-slate-600 px-3 py-1 rounded flex items-center gap-1"><EyeIcon /> Ver</button>
                        <button className="text-xs bg-slate-700 hover:bg-slate-600 px-3 py-1 rounded flex items-center gap-1"><ShareIcon /> Compartir</button>
                        <button className="text-xs bg-slate-700 hover:bg-slate-600 px-3 py-1 rounded flex items-center gap-1"><PrinterIcon className="h-4 w-4" /> Imprimir</button>
                    </div>
                </li>
            ))}
        </ul>
    );
};

export default ClientHistoryList;
