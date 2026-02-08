
import React, { useState, useEffect } from 'react';
import { Client, Plan, Equipment } from '../types';

interface ClientModalProps {
    client: Client | null;
    plans: Plan[];
    onSave: (client: Partial<Client>) => void;
    onClose: () => void;
}

const emptyEquipment: Equipment = { id: `eq-${Date.now()}`, type: 'Antenna', model: '', serialNumber: '', macAddress: '', ownership: 'company' };

const ClientModal: React.FC<ClientModalProps> = ({ client, plans, onSave, onClose }) => {
    const [formData, setFormData] = useState<Partial<Client>>({});

    useEffect(() => {
        if (client) {
            setFormData(client);
        } else {
            setFormData({
                name: '',
                address: '',
                phone: '',
                email: '',
                planId: plans[0]?.id || '',
                ipAddress: '192.168.1.',
                equipment: [{ ...emptyEquipment, id: `eq-${Date.now()}` }]
            });
        }
    }, [client, plans]);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleEquipmentChange = (index: number, field: keyof Equipment, value: string) => {
        const updatedEquipment = [...(formData.equipment || [])];
        const newEq = { ...updatedEquipment[index], [field]: value };
        updatedEquipment[index] = newEq;
        setFormData(prev => ({ ...prev, equipment: updatedEquipment }));
    };

    const addEquipment = () => {
        const newEquipment: Equipment = { id: `eq-${Date.now()}`, type: 'Antenna', model: '', serialNumber: '', macAddress: '', ownership: 'company' };
        setFormData(prev => ({ ...prev, equipment: [...(prev.equipment || []), newEquipment] }));
    };
    
    const removeEquipment = (index: number) => {
        setFormData(prev => ({ ...prev, equipment: (prev.equipment || []).filter((_, i) => i !== index) }));
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        onSave(formData);
    };

    return (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50 animate-fade-in p-2 sm:p-4">
            <form onSubmit={handleSubmit} className="bg-slate-800 rounded-xl shadow-2xl w-full max-w-3xl max-h-[95vh] flex flex-col">
                <div className="p-6 border-b border-slate-700">
                    <h2 className="text-2xl font-bold text-cyan-300">{client ? 'Editar Cliente' : 'Nuevo Cliente'}</h2>
                </div>
                <div className="p-6 space-y-4 flex-grow overflow-y-auto">
                    {/* Client Info */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <input type="text" name="name" value={formData.name || ''} onChange={handleChange} required placeholder="Nombre Completo" className="w-full bg-slate-900 p-2 rounded h-11 border border-slate-700" />
                        <input type="tel" name="phone" value={formData.phone || ''} onChange={handleChange} required placeholder="Teléfono" className="w-full bg-slate-900 p-2 rounded h-11 border border-slate-700" />
                    </div>
                    <input type="text" name="address" value={formData.address || ''} onChange={handleChange} required placeholder="Dirección" className="w-full bg-slate-900 p-2 rounded h-11 border border-slate-700" />
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <input type="email" name="email" value={formData.email || ''} onChange={handleChange} placeholder="Email" className="w-full bg-slate-900 p-2 rounded h-11 border border-slate-700" />
                        <input type="text" name="ipAddress" value={formData.ipAddress || ''} onChange={handleChange} placeholder="Dirección IP" className="w-full bg-slate-900 p-2 rounded h-11 border border-slate-700" />
                    </div>
                    <select name="planId" value={formData.planId || ''} onChange={handleChange} required className="w-full bg-slate-900 p-2 rounded h-11 border border-slate-700">
                        {plans.map(plan => (<option key={plan.id} value={plan.id}>{plan.name} ({plan.downloadSpeed} Mbps)</option>))}
                    </select>

                    {/* Equipment Section */}
                    <div className="pt-4 border-t border-slate-700">
                        <div className="flex justify-between items-center mb-2">
                            <h3 className="text-lg font-semibold text-cyan-300">Equipos Asignados</h3>
                            <button type="button" onClick={addEquipment} className="bg-sky-600 hover:bg-sky-500 text-white font-bold py-1 px-3 text-sm rounded-lg">+</button>
                        </div>
                        <div className="space-y-3 max-h-48 overflow-y-auto pr-2">
                            {(formData.equipment || []).map((eq, index) => (
                                <div key={eq.id} className="p-2 bg-slate-900/50 rounded-lg space-y-2">
                                    <div className="flex justify-end">
                                        <button type="button" onClick={() => removeEquipment(index)} className="text-red-500 hover:text-red-400 text-lg leading-none">&times;</button>
                                    </div>
                                    <div className="grid grid-cols-2 gap-2">
                                        <select value={eq.type} onChange={e => handleEquipmentChange(index, 'type', e.target.value)} className="bg-slate-800 p-1 rounded border border-slate-700 text-sm h-9">
                                            <option>Antenna</option><option>Router</option><option>Modem</option><option>Otro</option>
                                        </select>
                                        <select value={eq.ownership} onChange={e => handleEquipmentChange(index, 'ownership', e.target.value)} className="bg-slate-800 p-1 rounded border border-slate-700 text-sm h-9">
                                            <option value="company">Empresa</option><option value="client">Cliente</option>
                                        </select>
                                    </div>
                                    <input type="text" value={eq.model} onChange={e => handleEquipmentChange(index, 'model', e.target.value)} placeholder="Modelo" className="w-full bg-slate-800 p-1 rounded border border-slate-700 text-sm h-9" />
                                    <div className="grid grid-cols-2 gap-2">
                                        <input type="text" value={eq.serialNumber} onChange={e => handleEquipmentChange(index, 'serialNumber', e.target.value)} placeholder="Número de Serie" className="w-full bg-slate-800 p-1 rounded border border-slate-700 text-sm h-9" />
                                        <input type="text" value={eq.macAddress} onChange={e => handleEquipmentChange(index, 'macAddress', e.target.value)} placeholder="Dirección MAC" className="w-full bg-slate-800 p-1 rounded border border-slate-700 text-sm h-9" />
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
                <div className="p-4 bg-slate-800/50 border-t border-slate-700 flex justify-end space-x-2">
                    <button type="button" onClick={onClose} className="bg-slate-600 hover:bg-slate-500 text-white font-bold h-11 px-4 rounded-lg">Cancelar</button>
                    <button type="submit" className="bg-cyan-600 hover:bg-cyan-500 text-white font-bold h-11 px-4 rounded-lg">Guardar Cliente</button>
                </div>
            </form>
        </div>
    );
};

export default ClientModal;
