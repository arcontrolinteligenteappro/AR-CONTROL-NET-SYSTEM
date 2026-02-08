
import React, { useState, useEffect } from 'react';
import { Provider } from '../types';
import { getContractStatusFromDate, formatDate, formatCurrency } from '../utils';

interface ProviderManagerProps {
    providers: Provider[];
    onOpenModal: (provider: Provider | null) => void;
    onDelete: (providerId: string) => void;
}

const ProviderManager: React.FC<ProviderManagerProps> = ({ providers, onOpenModal, onDelete }) => {
    const [providerData, setProviderData] = useState<Provider[]>(providers);

    useEffect(() => {
        const interval = setInterval(() => {
            setProviderData(prevProviders => 
                prevProviders.map(p => {
                    const downloadFluctuation = (Math.random() - 0.2) * (p.contract.contractedDownloadSpeed * 0.05);
                    const uploadFluctuation = (Math.random() - 0.2) * (p.contract.contractedUploadSpeed * 0.05);
                    
                    const newDownload = Math.max(0, (p.currentUsage?.download || p.contract.contractedDownloadSpeed * 0.9) + downloadFluctuation);
                    const newUpload = Math.max(0, (p.currentUsage?.upload || p.contract.contractedUploadSpeed * 0.9) + uploadFluctuation);
                    
                    return { ...p, currentUsage: { download: newDownload, upload: newUpload }};
                })
            );
        }, 2000);
        return () => clearInterval(interval);
    }, []);

    const getStatusBadge = (provider: Provider) => {
        const { status, label } = getContractStatusFromDate(provider.contract.endDate);
        const colors = {
            active: 'bg-green-500/20 text-green-300',
            expiring_soon: 'bg-yellow-500/20 text-yellow-300',
            expired: 'bg-red-500/20 text-red-300',
        };
        return <span className={`px-3 py-1 text-xs font-bold rounded-full ${colors[status]}`}>{label}</span>;
    };

    return (
        <div className="animate-fade-in">
            <div className="flex flex-col sm:flex-row justify-between sm:items-center mb-4 gap-4">
                <h2 className="text-2xl font-semibold text-slate-100">Proveedores de Internet</h2>
                <button onClick={() => onOpenModal(null)} className="bg-cyan-600 hover:bg-cyan-500 text-white font-bold h-11 px-4 rounded-lg self-start sm:self-center">
                    Añadir Proveedor
                </button>
            </div>
            
            <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
                {providerData.map(provider => (
                    <div key={provider.id} className="bg-slate-800/50 rounded-xl shadow-lg flex flex-col">
                        <div className="p-4">
                            <div className="flex justify-between items-start">
                                <div>
                                    <h3 className="font-bold text-lg">{provider.alias}</h3>
                                    <p className="text-sm text-slate-400">{provider.name}</p>
                                </div>
                                {getStatusBadge(provider)}
                            </div>
                             <p className="text-xs text-slate-500 mt-1">{provider.serviceType}</p>
                        </div>
                        
                        <div className="p-4 border-y border-slate-700/50">
                            <h4 className="text-sm font-semibold text-cyan-300 mb-2">Ancho de Banda Actual (Simulado)</h4>
                             <div className="w-full bg-slate-700 rounded-full h-2.5 mb-2">
                                <div className="bg-sky-500 h-2.5 rounded-full" style={{ width: `${(provider.currentUsage?.download || 0) / provider.contract.contractedDownloadSpeed * 100}%` }}></div>
                            </div>
                            <p className="text-xs text-slate-400">Bajada: {provider.currentUsage?.download.toFixed(1) ?? '...'} / {provider.contract.contractedDownloadSpeed} Mbps</p>
                             <div className="w-full bg-slate-700 rounded-full h-2.5 my-2">
                                <div className="bg-cyan-500 h-2.5 rounded-full" style={{ width: `${(provider.currentUsage?.upload || 0) / provider.contract.contractedUploadSpeed * 100}%` }}></div>
                            </div>
                            <p className="text-xs text-slate-400">Subida: {provider.currentUsage?.upload.toFixed(1) ?? '...'} / {provider.contract.contractedUploadSpeed} Mbps</p>
                        </div>

                        <div className="p-4 text-xs text-slate-400">
                             <p><strong>Plan:</strong> {provider.contract.planName}</p>
                             <p><strong>Costo:</strong> {formatCurrency(provider.contract.monthlyCost)}/mes</p>
                             <p><strong>Vencimiento:</strong> {formatDate(provider.contract.endDate)}</p>
                        </div>

                        <div className="p-2 mt-auto bg-slate-900/30 rounded-b-xl flex justify-end gap-2">
                            <button onClick={() => onOpenModal(provider)} className="bg-yellow-600 hover:bg-yellow-500 text-white font-bold h-9 px-3 rounded-lg text-sm">Editar</button>
                            <button onClick={() => onDelete(provider.id)} className="bg-red-600 hover:bg-red-500 text-white font-bold h-9 px-3 rounded-lg text-sm">Eliminar</button>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
};

export default ProviderManager;
