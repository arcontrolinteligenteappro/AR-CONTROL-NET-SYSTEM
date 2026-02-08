
import React, { useState } from 'react';
import { Client } from '../types';

interface ClientControlProps {
    client: Client;
    onUpdate: (updatedData: Partial<Client>) => void;
}

const ClientControl: React.FC<ClientControlProps> = ({ client, onUpdate }) => {
    const [speedLimitDown, setSpeedLimitDown] = useState(client.speedLimitDown);
    const [speedLimitUp, setSpeedLimitUp] = useState(client.speedLimitUp);
    const [dataLimit, setDataLimit] = useState(client.dataLimit);

    const handleSave = () => {
        onUpdate({ speedLimitDown, speedLimitUp, dataLimit });
        alert('Límites actualizados (simulado). En producción, esto se aplicaría en MikroTik/UISP.');
    };
    
    const usagePercentage = client.dataLimit > 0 ? (client.dataUsage / client.dataLimit) * 100 : 0;

    return (
        <div className="bg-slate-800/50 rounded-xl shadow-lg p-6 animate-fade-in max-w-2xl mx-auto">
            <h2 className="text-xl font-semibold mb-4 text-cyan-300">Control de Ancho de Banda y Datos</h2>
            <div className="space-y-6">
                <div>
                    <h3 className="text-lg font-semibold">Límites de Velocidad</h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-2">
                        <div>
                            <label className="block text-sm font-medium text-slate-400">Límite de Bajada (Mbps)</label>
                            <input
                                type="number"
                                value={speedLimitDown}
                                onChange={(e) => setSpeedLimitDown(Number(e.target.value))}
                                className="w-full bg-slate-900 p-2 rounded h-11 border border-slate-700 mt-1"
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-slate-400">Límite de Subida (Mbps)</label>
                            <input
                                type="number"
                                value={speedLimitUp}
                                onChange={(e) => setSpeedLimitUp(Number(e.target.value))}
                                className="w-full bg-slate-900 p-2 rounded h-11 border border-slate-700 mt-1"
                            />
                        </div>
                    </div>
                </div>

                <div>
                    <h3 className="text-lg font-semibold">Límite de Datos Mensual</h3>
                     <div className="mt-2">
                        <label className="block text-sm font-medium text-slate-400">Límite de Datos (GB) - 0 para ilimitado</label>
                        <input
                            type="number"
                            value={dataLimit}
                            onChange={(e) => setDataLimit(Number(e.target.value))}
                            className="w-full bg-slate-900 p-2 rounded h-11 border border-slate-700 mt-1"
                        />
                    </div>
                    {client.dataLimit > 0 && (
                        <div className="mt-4">
                             <div className="flex justify-between text-sm font-medium text-slate-300 mb-1">
                                <span>Consumo Actual</span>
                                <span>{client.dataUsage.toFixed(2)} / {client.dataLimit} GB</span>
                            </div>
                            <div className="w-full bg-slate-700 rounded-full h-2.5">
                                <div className="bg-cyan-500 h-2.5 rounded-full" style={{ width: `${Math.min(usagePercentage, 100)}%` }}></div>
                            </div>
                        </div>
                    )}
                </div>

                <div className="pt-4 border-t border-slate-700 flex justify-end">
                     <button
                        onClick={handleSave}
                        className="bg-cyan-600 hover:bg-cyan-500 text-white font-bold h-11 px-6 rounded-lg transition"
                    >
                        Guardar Cambios
                    </button>
                </div>
            </div>
        </div>
    );
};

export default ClientControl;
