import React, { useState } from 'react';
import { Plan, Note, TimeBasedPlan, SystemLog, LogEventType, AppStateBackup } from '../types';
import { formatCurrency } from '../utils';
import SystemConnectivity from './SystemConnectivity';
import SystemBackup from './SystemBackup';
import SystemData from './SystemData';

interface SystemManagerProps {
    plans: Plan[];
    onSavePlan: (plan: Plan) => void;
    onDeletePlan: (planId: string) => void;
    timeBasedPlans: TimeBasedPlan[];
    onSaveTimeBasedPlan: (plan: TimeBasedPlan) => void;
    onDeleteTimeBasedPlan: (planId: string) => void;
    notes: Note[];
    onSaveNote: (note: Note) => void;
    onDeleteNote: (noteId: string) => void;
    onToggleNoteComplete: (noteId: string) => void;
    systemLogs: SystemLog[];
    onExport: () => void;
    onImport: (data: AppStateBackup) => void;
    logSystemEvent: (eventType: LogEventType, description: string, details?: any) => void;
    onOpenWizard: () => void;
    onClearMockData: () => void;
}

const emptyPlan: Omit<Plan, 'id'> = { name: '', downloadSpeed: 0, uploadSpeed: 0, price: 0, description: '' };
const emptyTimePlan: Omit<TimeBasedPlan, 'id'> = { name: '', duration: 60, price: 10, speedLimit: '5M/1M' };
const emptyNote: Omit<Note, 'id' | 'creationDate'> = { content: '', isCompleted: false };

type SystemTab = 'plans' | 'connectivity' | 'backup' | 'data';

const SystemManager: React.FC<SystemManagerProps> = (props) => {
    const { 
        plans, onSavePlan, onDeletePlan,
        timeBasedPlans, onSaveTimeBasedPlan, onDeleteTimeBasedPlan,
        notes, onSaveNote, onDeleteNote, onToggleNoteComplete,
        onOpenWizard, onClearMockData
    } = props;

    const [activeTab, setActiveTab] = useState<SystemTab>('plans');
    const [editingPlan, setEditingPlan] = useState<Plan | Omit<Plan, 'id'>>(emptyPlan);
    const [isPlanModalOpen, setPlanModalOpen] = useState(false);
    
    const [editingTimePlan, setEditingTimePlan] = useState<TimeBasedPlan | Omit<TimeBasedPlan, 'id'>>(emptyTimePlan);
    const [isTimePlanModalOpen, setTimePlanModalOpen] = useState(false);
    
    const [newNoteContent, setNewNoteContent] = useState('');
    const [viewMode, setViewMode] = useState<'detailed' | 'compact'>('detailed');

    const handleOpenPlanModal = (plan: Plan | null = null) => {
        setEditingPlan(plan ? { ...plan } : emptyPlan);
        setPlanModalOpen(true);
    };

    const handleSavePlan = () => {
        onSavePlan(editingPlan as Plan);
        setPlanModalOpen(false);
    };

    const handleOpenTimePlanModal = (plan: TimeBasedPlan | null = null) => {
        setEditingTimePlan(plan ? { ...plan } : emptyTimePlan);
        setTimePlanModalOpen(true);
    };

    const handleSaveTimePlan = () => {
        onSaveTimeBasedPlan(editingTimePlan as TimeBasedPlan);
        setTimePlanModalOpen(false);
    };

    const handleAddNewNote = (e: React.FormEvent) => {
        e.preventDefault();
        if(!newNoteContent.trim()) return;
        const noteToSave: Note = { ...emptyNote, content: newNoteContent, id: `NOTE-${Date.now()}`, creationDate: new Date().toISOString() };
        onSaveNote(noteToSave);
        setNewNoteContent('');
    };
    
    const PlanModal = () => (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center p-4 z-50">
            <div className="bg-slate-800 rounded-xl shadow-lg w-full max-w-md p-6 space-y-4">
                <h2 className="text-xl font-bold">{'id' in editingPlan ? 'Editar' : 'Nuevo'} Plan Mensual</h2>
                <input type="text" placeholder="Nombre" value={editingPlan.name} onChange={e => setEditingPlan({...editingPlan, name: e.target.value})} className="w-full bg-slate-900 p-2 rounded h-11" />
                <div className="grid grid-cols-2 gap-4">
                    <input type="number" placeholder="Vel. Bajada (Mbps)" value={editingPlan.downloadSpeed} onChange={e => setEditingPlan({...editingPlan, downloadSpeed: Number(e.target.value)})} className="w-full bg-slate-900 p-2 rounded h-11" />
                    <input type="number" placeholder="Vel. Subida (Mbps)" value={editingPlan.uploadSpeed} onChange={e => setEditingPlan({...editingPlan, uploadSpeed: Number(e.target.value)})} className="w-full bg-slate-900 p-2 rounded h-11" />
                </div>
                <input type="number" placeholder="Precio (MXN)" value={editingPlan.price} onChange={e => setEditingPlan({...editingPlan, price: Number(e.target.value)})} className="w-full bg-slate-900 p-2 rounded h-11" />
                <textarea placeholder="Descripción" value={editingPlan.description} onChange={e => setEditingPlan({...editingPlan, description: e.target.value})} className="w-full bg-slate-900 p-2 rounded h-20" />
                <div className="flex justify-end space-x-2">
                    <button onClick={() => setPlanModalOpen(false)} className="bg-slate-600 hover:bg-slate-500 text-white font-bold py-2 px-4 rounded h-11">Cancelar</button>
                    <button onClick={handleSavePlan} className="bg-cyan-600 hover:bg-cyan-500 text-white font-bold py-2 px-4 rounded h-11">Guardar</button>
                </div>
            </div>
        </div>
    );

    const TimeBasedPlanModal = () => (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center p-4 z-50">
            <div className="bg-slate-800 rounded-xl shadow-lg w-full max-w-md p-6 space-y-4">
                <h2 className="text-xl font-bold">{'id' in editingTimePlan ? 'Editar' : 'Nueva'} Ficha / Plan por Tiempo</h2>
                <input type="text" placeholder="Nombre (Ej: 1 Hora, 1 Día)" value={editingTimePlan.name} onChange={e => setEditingTimePlan({...editingTimePlan, name: e.target.value})} className="w-full bg-slate-900 p-2 rounded h-11" />
                <div className="grid grid-cols-2 gap-4">
                    <input type="number" placeholder="Duración (minutos)" value={editingTimePlan.duration} onChange={e => setEditingTimePlan({...editingTimePlan, duration: Number(e.target.value)})} className="w-full bg-slate-900 p-2 rounded h-11" />
                    <input type="number" placeholder="Precio (MXN)" value={editingTimePlan.price} onChange={e => setEditingTimePlan({...editingTimePlan, price: Number(e.target.value)})} className="w-full bg-slate-900 p-2 rounded h-11" />
                </div>
                <input type="text" placeholder="Límite Velocidad (Ej: 5M/1M)" value={editingTimePlan.speedLimit} onChange={e => setEditingTimePlan({...editingTimePlan, speedLimit: e.target.value})} className="w-full bg-slate-900 p-2 rounded h-11" />
                <div className="flex justify-end space-x-2">
                    <button onClick={() => setTimePlanModalOpen(false)} className="bg-slate-600 hover:bg-slate-500 text-white font-bold py-2 px-4 rounded h-11">Cancelar</button>
                    <button onClick={handleSaveTimePlan} className="bg-cyan-600 hover:bg-cyan-500 text-white font-bold py-2 px-4 rounded h-11">Guardar</button>
                </div>
            </div>
        </div>
    );

    const PlansAndNotesTab = () => (
        <div className="animate-fade-in">
             <div className="flex flex-col sm:flex-row justify-between sm:items-center mb-6 gap-3">
                <h2 className="text-2xl font-bold text-slate-100">Planes, Fichas y Notas</h2>
                <div className="bg-slate-800 p-1 rounded-lg flex self-start sm:self-center">
                     <button title="Vista Detallada" onClick={() => setViewMode('detailed')} className={`p-2 rounded-md ${viewMode === 'detailed' ? 'bg-cyan-500' : ''}`}>
                         <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M3 4a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zm0 4a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zm0 4a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zm0 4a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1z" clipRule="evenodd" /></svg>
                    </button>
                     <button title="Vista Compacta" onClick={() => setViewMode('compact')} className={`p-2 rounded-md ${viewMode === 'compact' ? 'bg-cyan-500' : ''}`}>
                         <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor"><path d="M5 3a2 2 0 00-2 2v2a2 2 0 002 2h2a2 2 0 002-2V5a2 2 0 00-2-2H5zM5 11a2 2 0 00-2 2v2a2 2 0 002 2h2a2 2 0 002-2v-2a2 2 0 00-2-2H5zM11 5a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V5zM11 13a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z" /></svg>
                    </button>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 xl:grid-cols-3">
                {/* Plans Section */}
                <div className="bg-slate-800/50 p-3 rounded-xl">
                    <div className="flex justify-between items-center mb-3">
                        <h3 className="text-lg font-semibold text-cyan-300">Planes Mensuales</h3>
                        <button onClick={() => handleOpenPlanModal()} className="bg-cyan-600 hover:bg-cyan-500 text-white font-bold py-1 px-3 rounded-lg text-sm h-11">Nuevo</button>
                    </div>
                    <div className="space-y-1.5 max-h-96 overflow-y-auto">
                        {plans.map(plan => (
                            <div key={plan.id} className={`bg-slate-900/50 p-2 rounded-lg flex justify-between items-center ${viewMode === 'compact' ? 'flex-row' : 'flex-col sm:flex-row items-start sm:items-center'}`}>
                                <div className="w-full">
                                    <p className="font-bold text-sm">{plan.name}</p>
                                    <p className="text-xs text-slate-400">{plan.downloadSpeed}/{plan.uploadSpeed} Mbps - {formatCurrency(plan.price)}</p>
                                    {viewMode === 'detailed' && <p className="text-xs text-slate-500 pt-1">{plan.description}</p>}
                                </div>
                                <div className={`flex-shrink-0 ${viewMode === 'compact' ? '' : 'self-end mt-2 sm:self-center sm:mt-0'}`}>
                                    <button onClick={() => handleOpenPlanModal(plan)} className="text-xs text-yellow-400 hover:text-yellow-300 mr-2">Editar</button>
                                    <button onClick={() => onDeletePlan(plan.id)} className="text-xs text-red-400 hover:text-red-300">Eliminar</button>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>

                {/* Time Plans Section */}
                <div className="bg-slate-800/50 p-3 rounded-xl">
                    <div className="flex justify-between items-center mb-3">
                        <h3 className="text-lg font-semibold text-cyan-300">Planes por Tiempo (Fichas)</h3>
                        <button onClick={() => handleOpenTimePlanModal()} className="bg-cyan-600 hover:bg-cyan-500 text-white font-bold py-1 px-3 rounded-lg text-sm h-11">Nueva</button>
                    </div>
                    <div className="space-y-1.5 max-h-96 overflow-y-auto">
                        {timeBasedPlans.map(plan => (
                            <div key={plan.id} className={`bg-slate-900/50 p-2 rounded-lg flex justify-between items-center ${viewMode === 'compact' ? 'flex-row' : 'flex-col sm:flex-row items-start sm:items-center'}`}>
                                <div className="w-full">
                                    <p className="font-bold text-sm">{plan.name}</p>
                                    <p className="text-xs text-slate-400">{plan.duration} min - {plan.speedLimit} - {formatCurrency(plan.price)}</p>
                                </div>
                                <div className={`flex-shrink-0 ${viewMode === 'compact' ? '' : 'self-end mt-2 sm:self-center sm:mt-0'}`}>
                                    <button onClick={() => handleOpenTimePlanModal(plan)} className="text-xs text-yellow-400 hover:text-yellow-300 mr-2">Editar</button>
                                    <button onClick={() => onDeleteTimeBasedPlan(plan.id)} className="text-xs text-red-400 hover:text-red-300">Eliminar</button>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
                
                {/* Notes Section */}
                <div className="bg-slate-800/50 p-3 rounded-xl lg:col-span-2 xl:col-span-1">
                    <h3 className="text-lg font-semibold text-cyan-300 mb-3">Notas Rápidas</h3>
                    <form onSubmit={handleAddNewNote} className="flex gap-2 mb-3">
                        <input type="text" value={newNoteContent} onChange={e => setNewNoteContent(e.target.value)} placeholder="Añadir nueva nota..." className="flex-grow bg-slate-900 p-2 rounded h-11" />
                        <button type="submit" className="bg-cyan-600 hover:bg-cyan-500 text-white font-bold py-2 px-3 rounded h-11">Añadir</button>
                    </form>
                    <div className="space-y-1.5 max-h-80 overflow-y-auto">
                        {notes.map(note => (
                            <div key={note.id} className="flex items-center justify-between bg-slate-900/50 p-1.5 rounded-lg">
                                <div className="flex items-center">
                                    <input type="checkbox" checked={note.isCompleted} onChange={() => onToggleNoteComplete(note.id)} className="mr-3 h-4 w-4 rounded bg-slate-700 text-cyan-500 focus:ring-cyan-600" />
                                    <span className={`text-sm ${note.isCompleted ? 'line-through text-slate-500' : ''}`}>{note.content}</span>
                                </div>
                                <button onClick={() => onDeleteNote(note.id)} className="text-xs text-red-500 hover:text-red-400">×</button>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    );

    const tabOptions: { key: SystemTab, label: string }[] = [
        { key: 'plans', label: 'Planes y Notas' },
        { key: 'connectivity', label: 'Conectividad' },
        { key: 'backup', label: 'Respaldos' },
        { key: 'data', label: 'Datos de Sistema' },
    ];
    
    return (
        <div className="animate-fade-in">
            {isPlanModalOpen && <PlanModal />}
            {isTimePlanModalOpen && <TimeBasedPlanModal />}
             <h1 className="text-3xl font-bold text-slate-100 mb-6">Administración del Sistema</h1>
            <div className="mb-6 border-b border-slate-700">
                 <nav className="flex space-x-1 sm:space-x-4">
                    {tabOptions.map(opt => 
                         <button key={opt.key} onClick={() => setActiveTab(opt.key)} className={`px-2 sm:px-4 py-3 text-sm font-medium whitespace-nowrap ${activeTab === opt.key ? 'border-b-2 border-cyan-400 text-cyan-300' : 'text-slate-400 hover:text-white border-b-2 border-transparent'}`}>{opt.label}</button>
                    )}
                </nav>
            </div>
            
            {activeTab === 'plans' && <PlansAndNotesTab />}
            {activeTab === 'connectivity' && <SystemConnectivity runConnectivityCheck={onOpenWizard} systemLogs={props.systemLogs} />}
            {activeTab === 'backup' && <SystemBackup {...props} />}
            {activeTab === 'data' && <SystemData onClearMockData={onClearMockData} />}
        </div>
    );
};

export default SystemManager;