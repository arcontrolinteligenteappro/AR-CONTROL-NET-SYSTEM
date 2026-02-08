
import React, { useState, useMemo } from 'react';
import { Client, HistoryEvent, ValidationData, Report } from '../types';
import ClientHistoryList from './ClientHistoryList';
import TechnicalValidation from './TechnicalValidation';

interface ClientFollowUpProps {
    client: Client;
    onAddHistoryEvent: (folio: string, description: string, tags: string[], type: HistoryEvent['type'], status?: HistoryEvent['status'], details?: HistoryEvent['details']) => void;
    onSaveReport: (report: Partial<Report>) => void;
}

type FollowUpTab = 'history' | 'tickets' | 'notes' | 'reports' | 'payments' | 'changes';

const ClientFollowUp: React.FC<ClientFollowUpProps> = ({ client, onAddHistoryEvent, onSaveReport }) => {
    const [activeTab, setActiveTab] = useState<FollowUpTab>('history');
    const [newNote, setNewNote] = useState('');
    const [newTicket, setNewTicket] = useState({ title: '', description: '', priority: 'low' as Report['priority'] });
    const [showValidation, setShowValidation] = useState(false);

    const filteredHistory = useMemo(() => {
        const history = client.history;
        switch (activeTab) {
            case 'tickets':
                return history.filter(e => e.type === 'report');
            case 'notes':
                return history.filter(e => e.type === 'note');
            case 'reports':
                return history.filter(e => e.type === 'validation');
            case 'payments':
                return history.filter(e => e.type === 'payment');
            case 'changes':
                return history.filter(e => e.type === 'plan_change' || e.type === 'suspension' || e.type === 'cancellation');
            case 'history':
            default:
                return history;
        }
    }, [client.history, activeTab]);

    const handleAddNote = () => {
        if (!newNote.trim()) return;
        onAddHistoryEvent(client.folio, newNote, ['manual', 'note'], 'note', 'ok');
        setNewNote('');
    };

    const handleAddTicket = () => {
        if (!newTicket.title.trim() || !newTicket.description.trim()) return;
        const report: Partial<Report> = {
            clientFolio: client.folio,
            title: newTicket.title,
            description: newTicket.description,
            priority: newTicket.priority,
            status: 'open',
            assignedTo: 'Soporte N1',
        };
        onSaveReport(report); // This will also create a history event
        setNewTicket({ title: '', description: '', priority: 'low' });
    };

    const handleValidationComplete = (data: ValidationData) => {
        onAddHistoryEvent(client.folio, `Reporte técnico: ${data.summary}`, ['technical', 'validation'], 'validation', data.finalState, data);
        setShowValidation(false);
    };

    const tabOptions: { key: FollowUpTab; label: string }[] = [
        { key: 'history', label: 'Historial' },
        { key: 'tickets', label: 'Tickets' },
        { key: 'notes', label: 'Notas' },
        { key: 'reports', label: 'Reportes Téc.' },
        { key: 'payments', label: 'Pagos' },
        { key: 'changes', label: 'Cambios' },
    ];
    
    return (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2">
                <div className="mb-4 border-b border-slate-700">
                    <nav className="flex flex-wrap -mb-px">
                        {tabOptions.map(opt =>
                             <button key={opt.key} onClick={() => setActiveTab(opt.key)} className={`whitespace-nowrap px-4 py-3 text-sm font-medium ${activeTab === opt.key ? 'border-b-2 border-cyan-400 text-cyan-300' : 'border-transparent text-slate-400 hover:text-white'}`}>{opt.label}</button>
                        )}
                    </nav>
                </div>
                <ClientHistoryList history={filteredHistory} />
            </div>

            <div className="space-y-6">
                <div className="bg-slate-900/50 p-4 rounded-lg">
                    <h3 className="font-semibold text-cyan-300 mb-2">📝 Nueva Nota Rápida (NTC)</h3>
                    <textarea value={newNote} onChange={e => setNewNote(e.target.value)} placeholder="Añadir nota administrativa..." className="w-full bg-slate-800 p-2 rounded h-20 border border-slate-700" />
                    <button onClick={handleAddNote} className="w-full mt-2 bg-sky-600 hover:bg-sky-500 text-white font-bold h-10 px-4 rounded-lg">Guardar Nota</button>
                </div>
                <div className="bg-slate-900/50 p-4 rounded-lg">
                    <h3 className="font-semibold text-cyan-300 mb-2">🎟️ Nuevo Ticket de Soporte (TCK)</h3>
                    <input type="text" value={newTicket.title} onChange={e => setNewTicket({...newTicket, title: e.target.value})} placeholder="Título del ticket" className="w-full bg-slate-800 p-2 rounded h-10 border border-slate-700 mb-2"/>
                    <textarea value={newTicket.description} onChange={e => setNewTicket({...newTicket, description: e.target.value})} placeholder="Descripción del problema..." className="w-full bg-slate-800 p-2 rounded h-20 border border-slate-700 mb-2" />
                    <select value={newTicket.priority} onChange={e => setNewTicket({...newTicket, priority: e.target.value as Report['priority']})} className="w-full bg-slate-800 p-2 rounded h-10 border border-slate-700">
                        <option value="low">Prioridad Baja</option>
                        <option value="medium">Prioridad Media</option>
                        <option value="high">Prioridad Alta</option>
                    </select>
                    <button onClick={handleAddTicket} className="w-full mt-2 bg-amber-600 hover:bg-amber-500 text-white font-bold h-10 px-4 rounded-lg">Crear Ticket</button>
                </div>
                <div className="bg-slate-900/50 p-4 rounded-lg">
                    <h3 className="font-semibold text-cyan-300 mb-2">🧪 Validación Técnica (REP)</h3>
                    {!showValidation ? (
                        <button onClick={() => setShowValidation(true)} className="w-full bg-indigo-600 hover:bg-indigo-500 text-white font-bold h-10 px-4 rounded-lg">Iniciar Validación</button>
                    ) : (
                       <TechnicalValidation clientIp={client.ipAddress} onComplete={handleValidationComplete} />
                    )}
                </div>
            </div>
        </div>
    );
};

export default ClientFollowUp;
