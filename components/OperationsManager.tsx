import React, { useState } from 'react';
import { Report, Provider, CompanySettings, Client, ActiveTicket } from '../types';
import { getAiAnalysis } from '../services/geminiService';
import ProviderManager from './ProviderManager';
import Monitor from './Monitor';
import TicketsActivos from './TicketsActivos';

interface OperationsManagerProps {
    tickets: Report[];
    providers: Provider[];
    companySettings: CompanySettings;
    onOpenProviderModal: (provider: Provider | null) => void;
    onDeleteProvider: (providerId: string) => void;
    clients: Client[];
    activeTickets: ActiveTicket[];
    onUpdateTicketNote: (folio: string, note: string) => void;
}

type OperationsTab = 'ai_assistant' | 'providers' | 'monitoring' | 'active_tickets';

const OperationsManager: React.FC<OperationsManagerProps> = ({ tickets: reports, providers, companySettings, onOpenProviderModal, onDeleteProvider, clients, activeTickets, onUpdateTicketNote }) => {
    const [activeTab, setActiveTab] = useState<OperationsTab>('active_tickets');
    const [aiPrompt, setAiPrompt] = useState('');
    const [aiResponse, setAiResponse] = useState('¡Bienvenido al Asistente de IA! Formula una pregunta técnica o de negocio, o selecciona uno de los ejemplos para empezar.');
    const [isAiLoading, setIsAiLoading] = useState(false);

    const examplePrompts = [
        "Dame un script de MikroTik para crear un perfil de Hotspot para un plan de 10 Mbps de bajada y 2 Mbps de subida.",
        "¿Cuáles son las causas más comunes de intermitencia en una red que usa Starlink?",
        "Genera un texto de marketing para promocionar un nuevo plan de internet 'Pro' de 100 Mbps.",
        "¿Cómo puedo verificar el estado de la conexión de una antena Ubiquiti LiteBeam desde el router MikroTik?"
    ];

    const handleAiQuery = async () => {
        if (!aiPrompt.trim()) return;
        setIsAiLoading(true);
        setAiResponse('');
        const response = await getAiAnalysis(aiPrompt);
        setAiResponse(response);
        setIsAiLoading(false);
    };

    const AIAssistantTab = () => (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 animate-fade-in">
            <div className="bg-slate-800/50 p-6 rounded-xl shadow-lg">
                <h2 className="text-xl font-semibold mb-4 text-cyan-300">{companySettings.name || 'AR Control'} AI - Asistente Técnico</h2>
                <div className="space-y-3">
                    <h3 className="text-base font-semibold mb-2 text-slate-300">Ejemplos de Consultas:</h3>
                    <div className="flex flex-wrap gap-2 mb-4">
                        {examplePrompts.map((prompt, index) => (
                            <button
                                key={index}
                                onClick={() => setAiPrompt(prompt)}
                                className="bg-slate-700/50 hover:bg-slate-700 text-xs text-slate-300 font-medium py-1.5 px-3 rounded-full transition text-left"
                            >
                                {prompt}
                            </button>
                        ))}
                    </div>
                    <textarea
                        value={aiPrompt}
                        onChange={(e) => setAiPrompt(e.target.value)}
                        placeholder="Ej: ¿Cómo configuro un hotspot en un MikroTik con perfiles de velocidad?"
                        className="w-full h-24 bg-slate-900 border border-slate-700 rounded-lg p-3 focus:outline-none focus:ring-2 focus:ring-cyan-500"
                    />
                    <button 
                        onClick={handleAiQuery}
                        disabled={isAiLoading}
                        className="w-full bg-cyan-600 hover:bg-cyan-500 text-white font-bold h-11 px-4 rounded-lg transition disabled:bg-slate-600">
                        {isAiLoading ? 'Consultando IA...' : 'Obtener Análisis'}
                    </button>
                    {aiResponse && (
                        <div className="prose prose-invert prose-sm max-w-none bg-slate-900/50 p-4 rounded-lg max-h-80 overflow-y-auto">
                            <pre className="whitespace-pre-wrap font-sans text-slate-300">{aiResponse}</pre>
                        </div>
                    )}
                </div>
            </div>
            
            <div className="bg-slate-800/50 p-6 rounded-xl shadow-lg">
                <h2 className="text-xl font-semibold mb-4 text-cyan-300">Métricas de Red</h2>
                <ul className="space-y-3">
                    <li>Reportes Abiertos: {reports.filter(t => t.status === 'open' || t.status === 'in_progress').length}</li>
                    <li>Reportes Prioridad Alta: {reports.filter(t => t.priority === 'high' && t.status !== 'closed').length}</li>
                    <li>Tiempo Resolución Promedio: 3.5 horas (simulado)</li>
                    <li>Uptime de Red: 99.98% (simulado)</li>
                </ul>
            </div>
        </div>
    );

    return (
        <div className="animate-fade-in">
            <h1 className="text-3xl font-bold text-slate-100 mb-6">Operaciones</h1>
            
            <div className="mb-6 border-b border-slate-700">
                <nav className="flex space-x-1 sm:space-x-4">
                    <button onClick={() => setActiveTab('active_tickets')} className={`px-2 sm:px-4 py-2 text-sm font-medium ${activeTab === 'active_tickets' ? 'border-b-2 border-cyan-400 text-cyan-300' : 'text-slate-400 hover:text-white'}`}>Fichas Activas</button>
                    <button onClick={() => setActiveTab('monitoring')} className={`px-2 sm:px-4 py-2 text-sm font-medium ${activeTab === 'monitoring' ? 'border-b-2 border-cyan-400 text-cyan-300' : 'text-slate-400 hover:text-white'}`}>Monitoreo de Red</button>
                    <button onClick={() => setActiveTab('providers')} className={`px-2 sm:px-4 py-2 text-sm font-medium ${activeTab === 'providers' ? 'border-b-2 border-cyan-400 text-cyan-300' : 'text-slate-400 hover:text-white'}`}>Gestión de Proveedores</button>
                    <button onClick={() => setActiveTab('ai_assistant')} className={`px-2 sm:px-4 py-2 text-sm font-medium ${activeTab === 'ai_assistant' ? 'border-b-2 border-cyan-400 text-cyan-300' : 'text-slate-400 hover:text-white'}`}>Asistente IA y Métricas</button>
                </nav>
            </div>

            {activeTab === 'active_tickets' && <TicketsActivos tickets={activeTickets} onUpdateNote={onUpdateTicketNote} />}
            {activeTab === 'monitoring' && <Monitor clients={clients} />}
            {activeTab === 'providers' && <ProviderManager providers={providers} onOpenModal={onOpenProviderModal} onDelete={onDeleteProvider} />}
            {activeTab === 'ai_assistant' && <AIAssistantTab />}
        </div>
    );
};

export default OperationsManager;