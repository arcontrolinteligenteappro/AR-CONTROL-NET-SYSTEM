import React, { useState, useEffect } from 'react';
import { Client, MonitoringData, HistoryEvent } from '../types';
import { ChevronDownIcon } from './icons/Icons';

interface ClientMonitorProps {
    initialClient: Client;
    onAddHistoryEvent: (folio: string, description: string, tags: string[], type: HistoryEvent['type']) => void;
}

const ClientMonitor: React.FC<ClientMonitorProps> = ({ initialClient, onAddHistoryEvent }) => {
    const [clientData, setClientData] = useState<Client>(initialClient);
    const [openAccordion, setOpenAccordion] = useState<string | null>(null);

    useEffect(() => {
        // TODO: IMPLEMENTACIÓN REAL: Reemplazar esta simulación con una llamada real a la API de MikroTik/UISP 
        // para obtener datos de telemetría del cliente en tiempo real a través de WebSockets o sondeo.
        const interval = setInterval(() => {
            setClientData(prev => {
                const { status, monitoringData } = prev;
                if (status !== 'active') return prev;

                const isOnline = Math.random() > 0.05; // 95% chance to stay online
                const newMonitoringData: MonitoringData = { ...monitoringData };

                if (isOnline) {
                    newMonitoringData.status = 'online';
                    newMonitoringData.throughputUp += (Math.random() - 0.4) * 2;
                    newMonitoringData.throughputDown += (Math.random() - 0.4) * 5;
                    newMonitoringData.latency += Math.floor((Math.random() - 0.5) * 10);
                    newMonitoringData.signal += Math.floor((Math.random() - 0.5) * 2);
                    
                    newMonitoringData.throughputUp = Math.max(0, parseFloat(newMonitoringData.throughputUp.toFixed(1)));
                    newMonitoringData.throughputDown = Math.max(0, parseFloat(newMonitoringData.throughputDown.toFixed(1)));
                    newMonitoringData.latency = Math.max(8, newMonitoringData.latency);
                    newMonitoringData.signal = Math.max(-90, Math.min(-40, newMonitoringData.signal));
                    newMonitoringData.lastSeen = new Date().toISOString();

                    const alerts = [];
                    if(newMonitoringData.latency > 80) alerts.push("Latencia alta");
                    if(newMonitoringData.signal < -75) alerts.push("Señal baja");
                    newMonitoringData.alerts = alerts;

                } else {
                    newMonitoringData.status = 'offline';
                    newMonitoringData.throughputUp = 0;
                    newMonitoringData.throughputDown = 0;
                    newMonitoringData.latency = 0;
                    newMonitoringData.alerts = ["Cliente sin respuesta (Ping fallido)"];
                }
                
                return { ...prev, monitoringData: newMonitoringData };
            });
        }, 2000);

        return () => clearInterval(interval);
    }, [initialClient]);
    
    const { monitoringData: data } = clientData;
    const isOnline = data.status === 'online';
    
    const Header = () => (
         <div className={`bg-slate-800/50 rounded-xl shadow-lg p-4 mb-6 transition-all ${!isOnline ? 'bg-red-900/30' : ''}`}>
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center">
                <div>
                    <h1 className="text-2xl font-bold">{clientData.name}</h1>
                    <p className="text-slate-400 font-mono text-sm">{clientData.folio}</p>
                </div>
                <div className="flex items-center gap-4 mt-3 md:mt-0">
                    <span className={`text-xl font-bold px-4 py-1.5 rounded-full ${isOnline ? 'bg-green-500/20 text-green-300' : 'bg-red-500/20 text-red-300'}`}>
                        {isOnline ? 'ONLINE' : 'OFFLINE'}
                    </span>
                </div>
            </div>
            <div className="mt-4 pt-4 border-t border-slate-700/50 flex flex-wrap gap-2">
                 <button className="flex-1 sm:flex-grow-0 bg-cyan-600 hover:bg-cyan-500 font-bold h-10 px-4 rounded-lg text-sm">🧪 Generar Reporte Técnico (REP)</button>
                 <button className="flex-1 sm:flex-grow-0 bg-slate-700 hover:bg-slate-600 font-bold h-10 px-3 rounded-lg text-sm">📡 Ping rápido</button>
                 <button className="flex-1 sm:flex-grow-0 bg-slate-700 hover:bg-slate-600 font-bold h-10 px-3 rounded-lg text-sm">🧾 Nueva nota (NTC)</button>
                 <button className="flex-1 sm:flex-grow-0 bg-slate-700 hover:bg-slate-600 font-bold h-10 px-3 rounded-lg text-sm">🎫 Nuevo ticket (TCK)</button>
            </div>
        </div>
    );

    const StatCard: React.FC<{ label: string; value: string; color?: string; subValue?: string }> = ({ label, value, color, subValue }) => (
        <div className={`p-4 rounded-lg ${!isOnline ? 'bg-red-500/10' : 'bg-slate-900/50'}`}>
            <p className="text-sm text-slate-400">{label}</p>
            <p className={`text-2xl font-bold ${color || ''}`}>{value}</p>
            {subValue && <p className="text-xs text-slate-500">{subValue}</p>}
        </div>
    );
    
    const signalColor = data.signal > -65 ? 'text-green-400' : data.signal > -75 ? 'text-yellow-400' : 'text-red-400';
    const latencyColor = data.latency < 50 ? 'text-green-400' : data.latency < 100 ? 'text-yellow-400' : 'text-red-400';

    const Accordion: React.FC<{ title: string; id: string; children: React.ReactNode }> = ({ title, id, children }) => (
        <div className="bg-slate-900/50 rounded-lg">
            <button onClick={() => setOpenAccordion(openAccordion === id ? null : id)} className="w-full flex justify-between items-center p-4">
                <h3 className="font-semibold text-cyan-300">{title}</h3>
                <ChevronDownIcon className={`w-5 h-5 transition-transform ${openAccordion === id ? 'rotate-180' : ''}`} />
            </button>
            <div className={`overflow-hidden transition-all duration-300 ${openAccordion === id ? 'max-h-96' : 'max-h-0'}`}>
                <div className="p-4 border-t border-slate-800">{children}</div>
            </div>
        </div>
    );

    return (
        <div>
            <Header />
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
                <StatCard label="Ping" value={isOnline ? `${data.latency}ms` : '❌ Sin respuesta'} color={latencyColor} />
                <StatCard label="Pérdida" value="0%" subValue="(simulado)" />
                <StatCard label="Señal (dBi)" value={`${data.signal} dBi`} color={signalColor} subValue={`Ruido: ${data.noise} dBi`} />
                <StatCard label="TX / RX" value={`${data.throughputUp} / ${data.throughputDown} Mbps`} />
            </div>
             {!isOnline && (
                 <div className="mb-6 p-4 bg-red-500/10 text-red-300 rounded-lg text-center">
                    <p className="font-bold">Sin conexión detectada.</p>
                    <p className="text-sm">El equipo del cliente no responde. Puede estar apagado o el enlace caído.</p>
                </div>
             )}
            <div className="space-y-4">
                <Accordion title="Enlace y Señal (Detallado)" id="signal">
                    <div className="grid grid-cols-2 md:grid-cols-3 gap-4 text-sm">
                        <div><strong className="text-slate-400 block">AP / Torre:</strong> <span>Torre Principal</span></div>
                        <div><strong className="text-slate-400 block">Equipo Cliente (CPE):</strong> <span>{clientData.equipment.find(e => e.type === 'Antenna')?.model || 'N/A'}</span></div>
                        <div><strong className="text-slate-400 block">IP:</strong> <span>{clientData.ipAddress}</span></div>
                        <div><strong className="text-slate-400 block">MAC:</strong> <span>{clientData.equipment.find(e => e.type === 'Antenna')?.macAddress || 'N/A'}</span></div>
                        <div><strong className="text-slate-400 block">CCQ:</strong> <span>{data.ccq}%</span></div>
                        <div><strong className="text-slate-400 block">Última Actualización:</strong> <span>{new Date(data.lastSeen).toLocaleTimeString()}</span></div>
                    </div>
                </Accordion>
                <Accordion title="Alertas Automáticas" id="alerts">
                   {data.alerts.length > 0 ? (
                       <ul className="space-y-2">
                           {data.alerts.map((alert, i) => (
                               <li key={i} className="flex items-center gap-2 p-2 rounded-md bg-yellow-500/10 text-yellow-300">
                                  <span className="font-bold">🟡</span> {alert}
                               </li>
                           ))}
                       </ul>
                   ) : <p className="text-slate-400">✅ No hay alertas activas.</p>}
                </Accordion>
            </div>
        </div>
    );
};

export default ClientMonitor;