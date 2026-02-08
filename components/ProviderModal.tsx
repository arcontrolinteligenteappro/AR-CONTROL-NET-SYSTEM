
import React, { useState, useEffect } from 'react';
import { Provider, ContractDetails } from '../types';

interface ProviderModalProps {
    provider: Provider | null;
    onSave: (provider: Provider) => void;
    onClose: () => void;
}

const emptyContract: ContractDetails = {
    planName: '',
    contractedDownloadSpeed: 100,
    contractedUploadSpeed: 50,
    monthlyCost: 5000,
    startDate: new Date().toISOString().split('T')[0],
    endDate: new Date(new Date().setFullYear(new Date().getFullYear() + 1)).toISOString().split('T')[0],
};

const emptyProvider: Omit<Provider, 'id'> = {
    name: '',
    alias: '',
    serviceType: 'Fibra Óptica Dedicada',
    contactPerson: '',
    contactPhone: '',
    contract: emptyContract,
};

const ProviderModal: React.FC<ProviderModalProps> = ({ provider, onSave, onClose }) => {
    const [formData, setFormData] = useState<Provider | Omit<Provider, 'id'>>(emptyProvider);

    useEffect(() => {
        if (provider) {
            setFormData({
                ...provider,
                contract: {
                    ...provider.contract,
                    startDate: provider.contract.startDate.split('T')[0],
                    endDate: provider.contract.endDate.split('T')[0],
                }
            });
        } else {
            setFormData(emptyProvider);
        }
    }, [provider]);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleContractChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { name, value, type } = e.target;
        setFormData(prev => ({
            ...prev,
            contract: {
                ...prev.contract,
                [name]: type === 'number' ? Number(value) : value
            }
        }));
    };
    
    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        onSave(formData as Provider);
    };

    return (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50 animate-fade-in p-2 sm:p-4">
            <form onSubmit={handleSubmit} className="bg-slate-800 rounded-xl shadow-2xl w-full max-w-2xl max-h-[95vh] overflow-y-auto">
                 <div className="p-6 space-y-4">
                    <h2 className="text-2xl font-bold text-cyan-300">{provider ? 'Editar Proveedor' : 'Nuevo Proveedor'}</h2>
                    
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <input name="name" value={formData.name} onChange={handleChange} placeholder="Nombre Legal" required className="w-full bg-slate-900 p-2 rounded h-11" />
                        <input name="alias" value={formData.alias} onChange={handleChange} placeholder="Alias (Ej: Enlace Principal)" required className="w-full bg-slate-900 p-2 rounded h-11" />
                        <select name="serviceType" value={formData.serviceType} onChange={handleChange} className="w-full bg-slate-900 p-2 rounded h-11">
                            <option>Fibra Óptica Dedicada</option>
                            <option>Internet Satelital</option>
                            <option>Backhaul Inalámbrico</option>
                        </select>
                        <input name="contactPerson" value={formData.contactPerson} onChange={handleChange} placeholder="Persona de Contacto" className="w-full bg-slate-900 p-2 rounded h-11" />
                        <input name="contactPhone" value={formData.contactPhone} onChange={handleChange} placeholder="Teléfono de Contacto" className="w-full bg-slate-900 p-2 rounded h-11" />
                    </div>

                    <h3 className="text-xl font-semibold text-cyan-300 pt-2 border-t border-slate-700">Detalles del Contrato</h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                         <input name="planName" value={formData.contract.planName} onChange={handleContractChange} placeholder="Nombre del Plan" required className="w-full bg-slate-900 p-2 rounded h-11" />
                         <input name="monthlyCost" type="number" value={formData.contract.monthlyCost} onChange={handleContractChange} placeholder="Costo Mensual (MXN)" required className="w-full bg-slate-900 p-2 rounded h-11" />
                         <input name="contractedDownloadSpeed" type="number" value={formData.contract.contractedDownloadSpeed} onChange={handleContractChange} placeholder="Bajada (Mbps)" required className="w-full bg-slate-900 p-2 rounded h-11" />
                         <input name="contractedUploadSpeed" type="number" value={formData.contract.contractedUploadSpeed} onChange={handleContractChange} placeholder="Subida (Mbps)" required className="w-full bg-slate-900 p-2 rounded h-11" />
                         <div>
                            <label className="text-xs text-slate-400">Fecha de Inicio</label>
                            <input name="startDate" type="date" value={formData.contract.startDate} onChange={handleContractChange} required className="w-full bg-slate-900 p-2 rounded h-11" />
                         </div>
                         <div>
                            <label className="text-xs text-slate-400">Fecha de Vencimiento</label>
                            <input name="endDate" type="date" value={formData.contract.endDate} onChange={handleContractChange} required className="w-full bg-slate-900 p-2 rounded h-11" />
                         </div>
                    </div>
                </div>
                 <div className="p-4 bg-slate-800/50 border-t border-slate-700 flex justify-end space-x-2">
                    <button type="button" onClick={onClose} className="bg-slate-600 hover:bg-slate-500 text-white font-bold h-11 px-4 rounded-lg">Cancelar</button>
                    <button type="submit" className="bg-cyan-600 hover:bg-cyan-500 text-white font-bold h-11 px-4 rounded-lg">Guardar Proveedor</button>
                </div>
            </form>
        </div>
    );
};

export default ProviderModal;
