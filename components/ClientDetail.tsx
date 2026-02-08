
import React, { useState, useMemo, useRef } from 'react';
import { Client, HistoryEvent, Plan, CompanySettings, Document, Report, ValidationData } from '../types';
import { formatDate, calculateClientAnalytics, processLogoImage } from '../utils';
import ContractModal from './ContractModal';
import ClientMonitor from './ClientMonitor';
import ClientFollowUp from './ClientFollowUp';
import ClientControl from './ClientControl';

interface ClientDetailProps {
    client: Client;
    plan?: Plan;
    companySettings: CompanySettings;
    onBack: () => void;
    onSuspend: (folio: string) => void;
    onPayment: (client: Client) => void;
    onAddHistoryEvent: (folio: string, description: string, tags: string[], type: HistoryEvent['type'], status?: HistoryEvent['status'], details?: HistoryEvent['details']) => void;
    onAddDocument: (folio: string, document: Document) => void;
    onEdit: (client: Client) => void;
    onDelete: (folio: string) => void;
    onOpenCancellationModal: (client: Client) => void;
    processingClients: Set<string>;
    onSaveReport: (report: Partial<Report>) => void;
    onUpdateClient: (clientData: Partial<Client>) => void;
}

type DetailTab = 'monitor' | 'follow_up' | 'info' | 'equipment' | 'documents' | 'control';

const ClientDetail: React.FC<ClientDetailProps> = (props) => {
    const { client, plan, companySettings, onBack, onAddHistoryEvent, onAddDocument, onSaveReport, onUpdateClient } = props;
    const [activeTab, setActiveTab] = useState<DetailTab>('monitor');
    const [isContractModalOpen, setContractModalOpen] = useState(false);
    const fileInputRef = useRef<HTMLInputElement>(null);

    const analytics = useMemo(() => calculateClientAnalytics(client.history, client.joinDate, client.dueDate), [client.history, client.joinDate, client.dueDate]);

    const handleFileSelect = async (event: React.ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];
        if (file) {
            try {
                const docType = (prompt("Tipo de documento (INE, ProofOfAddress, SignedContract, Other):", "Other") || 'Other') as Document['type'];
                const base64Url = await processLogoImage(file, 800, 1200);
                const newDoc: Document = {
                    id: `doc-${Date.now()}`,
                    name: file.name,
                    type: ['INE', 'ProofOfAddress', 'SignedContract', 'Other'].includes(docType) ? docType : 'Other',
                    url: base64Url,
                    uploadDate: new Date().toISOString(),
                };
                onAddDocument(client.folio, newDoc);
            } catch (error) {
                console.error("Error processing document:", error);
                alert("Error al procesar el documento.");
            }
        }
    };

    const InfoTab = () => (
         <div className="bg-slate-800/50 rounded-xl shadow-lg p-6">
            <h2 className="text-xl font-semibold mb-4 text-cyan-300">Información del Cliente</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                <div><strong className="text-slate-400">Dirección:</strong><p>{client.address}</p></div>
                <div><strong className="text-slate-400">Teléfono:</strong><p>{client.phone}</p></div>
                <div><strong className="text-slate-400">Email:</strong><p>{client.email}</p></div>
                <div><strong className="text-slate-400">Dirección IP:</strong><p>{client.ipAddress}</p></div>
                <div><strong className="text-slate-400">Fecha de Alta:</strong><p>{formatDate(client.joinDate)}</p></div>
                <div><strong className="text-slate-400">Fecha de Corte:</strong><p>{formatDate(client.dueDate)}</p></div>
                {client.status === 'cancelled' && <div><strong className="text-slate-400">Fecha de Cancelación:</strong><p>{formatDate(client.cancellationDate || '')}</p></div>}
            </div>
        </div>
    );

    const EquipmentTab = () => (
        <div className="bg-slate-800/50 rounded-xl shadow-lg p-6">
             <h2 className="text-xl font-semibold mb-4 text-cyan-300">Equipos Asignados</h2>
             <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {client.equipment.map(eq => (
                    <div key={eq.id} className="bg-slate-900/50 p-4 rounded-lg text-sm">
                        <p className="font-bold text-base">{eq.type}: <span className="text-cyan-300">{eq.model}</span></p>
                        <p><strong className="text-slate-400">Serial:</strong> {eq.serialNumber}</p>
                        <p><strong className="text-slate-400">MAC:</strong> {eq.macAddress}</p>
                        <p><strong className="text-slate-400">Propiedad:</strong> <span className={`font-semibold ${eq.ownership === 'company' ? 'text-yellow-400' : 'text-green-400'}`}>{eq.ownership === 'company' ? 'Empresa' : 'Cliente'}</span></p>
                    </div>
                ))}
                {client.equipment.length === 0 && <p className="text-slate-400">No hay equipos registrados para este cliente.</p>}
             </div>
        </div>
    );

    const DocumentsTab = () => (
         <div className="bg-slate-800/50 rounded-xl shadow-lg p-6">
             <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-4 gap-4">
                 <h2 className="text-xl font-semibold text-cyan-300">Documentos y Contrato</h2>
                 <div className="flex gap-2">
                     <button onClick={() => setContractModalOpen(true)} className="bg-sky-600 hover:bg-sky-500 text-white font-bold h-11 px-4 rounded-lg">Generar Contrato</button>
                    <input type="file" accept="image/*" capture="environment" ref={fileInputRef} onChange={handleFileSelect} className="hidden" />
                    <button onClick={() => fileInputRef.current?.click()} className="bg-green-600 hover:bg-green-500 text-white font-bold h-11 px-4 rounded-lg">Añadir Documento</button>
                 </div>
             </div>
             <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                {client.documents.map(doc => (
                    <div key={doc.id} className="bg-slate-900/50 p-3 rounded-lg text-center group">
                        <a href={doc.url} target="_blank" rel="noopener noreferrer">
                            <img src={doc.url} alt={doc.name} className="w-full h-32 object-cover rounded-md mb-2"/>
                            <p className="text-sm font-semibold truncate group-hover:text-cyan-300">{doc.name}</p>
                            <p className="text-xs text-slate-400">{doc.type}</p>
                        </a>
                    </div>
                ))}
                 {client.documents.length === 0 && <p className="text-slate-400 col-span-full">No hay documentos para este cliente.</p>}
             </div>
         </div>
    );
    
    const tabOptions: { key: DetailTab, label: string }[] = [
        { key: 'monitor', label: 'Monitoreo' },
        { key: 'follow_up', label: 'Seguimiento' },
        { key: 'info', label: 'Información' },
        { key: 'equipment', label: 'Equipos' },
        { key: 'documents', label: 'Documentos' },
        { key: 'control', label: 'Control' },
    ];

    return (
        <div className="animate-fade-in">
             {isContractModalOpen && <ContractModal client={client} plan={plan} settings={companySettings} onClose={() => setContractModalOpen(false)} onAddDocument={onAddDocument} />}
            <button onClick={onBack} className="mb-6 text-cyan-400 hover:text-cyan-300 flex items-center space-x-2">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M12.707 5.293a1 1 0 010 1.414L9.414 10l3.293 3.293a1 1 0 01-1.414 1.414l-4-4a1 1 0 010-1.414l4-4a1 1 0 011.414 0z" clipRule="evenodd" /></svg>
                <span>Volver a la lista</span>
            </button>

            <div className="mb-6 border-b border-slate-700">
                 <nav className="flex space-x-1 sm:space-x-4 overflow-x-auto">
                    {tabOptions.map(opt => 
                         <button key={opt.key} onClick={() => setActiveTab(opt.key)} className={`px-2 sm:px-4 py-3 text-sm font-medium whitespace-nowrap ${activeTab === opt.key ? 'border-b-2 border-cyan-400 text-cyan-300' : 'text-slate-400 hover:text-white border-b-2 border-transparent'}`}>{opt.label}</button>
                    )}
                </nav>
            </div>
            
            {activeTab === 'monitor' && <ClientMonitor initialClient={client} onAddHistoryEvent={onAddHistoryEvent} />}
            {activeTab === 'follow_up' && <ClientFollowUp client={client} onAddHistoryEvent={onAddHistoryEvent as any} onSaveReport={onSaveReport as any} />}
            {activeTab === 'info' && <InfoTab />}
            {activeTab === 'equipment' && <EquipmentTab />}
            {activeTab === 'documents' && <DocumentsTab />}
            {activeTab === 'control' && <ClientControl client={client} onUpdate={(data) => onUpdateClient({ ...client, ...data })} />}
        </div>
    );
};

export default ClientDetail;
