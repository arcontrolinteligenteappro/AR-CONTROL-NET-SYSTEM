
import React, { useState, useMemo, useEffect } from 'react';
import { Client } from '../types';

interface MonitorProps {
    clients: Client[];
}

const getTimeAgo = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const seconds = Math.floor((now.getTime() - date.getTime()) / 1000);
    if (seconds < 60) return `hace ${seconds}s`;
    const minutes = Math.floor(seconds / 60);
    if (minutes < 60) return `hace ${minutes}m`;
    const hours = Math.floor(minutes / 60);
    if (hours < 24) return `hace ${hours}h`;
    const days = Math.floor(hours / 24);
    return `hace ${days}d`;
};


const Monitor: React.FC<MonitorProps> = ({ clients }) => {
    const [viewMode, setViewMode] = useState<'global' | 'list'>('global');
    const [searchTerm, setSearchTerm] = useState('');
    const [currentTime, setCurrentTime] = useState(new Date());

    useEffect(() => {
        const timer = setInterval(() => setCurrentTime(new Date()), 15000); // Update "time ago" every 15s
        return () => clearInterval(timer);
    }, []);

    const filteredClients = useMemo(() => {
        return clients.filter(client =>
            client.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
            client.folio.toLowerCase().includes(searchTerm.toLowerCase())
        );
    }, [clients, searchTerm]);

    const MonitorCard: React.FC<{ client: Client }> = ({ client }) => {
        const { monitoringData: data } = client;
        const isOnline = data.status === 'online';
        const signalColor = data.signal > -65 ? 'text-green-400' : data.signal > -75 ? 'text-yellow-400' : 'text-red-400';
        const antenna = client.equipment.find(eq => eq.type === 'Antenna');
        
        return (
            <div className={`bg-slate-900/50 rounded-lg p-3 border ${isOnline ? 'border-slate-700/50' : 'border-red-500/30'}`}>
                <div className="flex justify-between items-start">
                    <div>
                        <p className="font-bold text-sm truncate">{client.name}</p>
                        <p className="text-xs text-slate-500">{client.folio}</p>
                    </div>
                    <div className="flex items-center gap-2">
                        {data.alerts.length > 0 && <span title={data.alerts.join(', ')} className="text-yellow-400 font-bold text-xs">!</span>}
                        <div className={`w-3 h-3 rounded-full ${isOnline ? 'bg-green-500 animate-pulse' : 'bg-red-500'}`} title={isOnline ? 'Online' : 'Offline'}></div>
                    </div>
                </div>

                <div className="mt-3 space-y-2 text-xs">
                    <div className="flex justify-between">
                        <span className="text-slate-400">Consumo:</span>
                        <span className="font-mono">↓{data.throughputDown.toFixed(1)} / ↑{data.throughputUp.toFixed(1)} Mbps</span>
                    </div>
                     <div className="flex justify-between">
                        <span className="text-slate-400">Señal/CCQ:</span>
                        <span className={`font-mono font-semibold ${signalColor}`}>{data.signal}dBm / {data.ccq}%</span>
                    </div>
                    <div className="flex justify-between">
                        <span className="text-slate-400">Antena:</span>
                        <span className="font-mono truncate" title={antenna ? antenna.model : 'N/A'}>{antenna ? antenna.model : 'N/A'}</span>
                    </div>
                    <div className="flex justify-between">
                        <span className="text-slate-400">Latencia:</span>
                        <span className="font-mono">{isOnline ? `${data.latency}ms` : 'N/A'}</span>
                    </div>
                </div>
                
                <div className="mt-2 pt-2 border-t border-slate-800 flex justify-between items-center text-xs text-slate-500">
                   {isOnline ? <span>Activo: {data.uptime}</span> : <span />}
                   <span>Visto: {getTimeAgo(data.lastSeen)}</span>
                </div>
            </div>
        );
    };

    const GlobalView = () => (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
            {filteredClients.map(client => <MonitorCard key={client.folio} client={client} />)}
        </div>
    );
    
    const ListView = () => (
        <div className="bg-slate-800/50 rounded-xl shadow-lg overflow-hidden">
            <div className="overflow-x-auto">
                <table className="w-full text-sm text-left text-slate-300">
                    <thead className="text-xs text-slate-400 uppercase bg-slate-900/50">
                        <tr>
                            <th className="px-4 py-3">Estado</th>
                            <th className="px-4 py-3">Cliente</th>
                            <th className="px-4 py-3">Consumo (D/U)</th>
                            <th className="px-4 py-3">Señal/CCQ</th>
                            <th className="px-4 py-3">Latencia</th>
                            <th className="px-4 py-3">Activo / Visto</th>
                        </tr>
                    </thead>
                    <tbody>
                        {filteredClients.map(client => {
                            const data = client.monitoringData;
                            const isOnline = data.status === 'online';
                            return (
                                <tr key={client.folio} className="border-b border-slate-800 hover:bg-slate-800/40">
                                    <td className="px-4 py-3"><div className={`w-3 h-3 rounded-full ${isOnline ? 'bg-green-500' : 'bg-red-500'}`} title={isOnline ? 'Online' : 'Offline'}></div></td>
                                    <td className="px-4 py-3">
                                        <p className="font-semibold">{client.name}</p>
                                        <p className="text-xs text-slate-500">{client.folio}</p>
                                    </td>
                                    <td className="px-4 py-3 font-mono">{data.throughputDown.toFixed(1)} / {data.throughputUp.toFixed(1)} Mbps</td>
                                    <td className="px-4 py-3 font-mono">{data.signal}dBm / {data.ccq}%</td>
                                    <td className="px-4 py-3 font-mono">{isOnline ? `${data.latency}ms` : 'N/A'}</td>
                                    <td className="px-4 py-3 text-xs text-slate-400">{isOnline ? data.uptime : getTimeAgo(data.lastSeen)}</td>
                                </tr>
                            )
                        })}
                    </tbody>
                </table>
            </div>
        </div>
    );

    return (
        <div className="animate-fade-in">
             <div className="flex flex-col sm:flex-row justify-between items-center mb-4 gap-4">
                 <input
                    type="text"
                    placeholder="Buscar cliente..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="w-full sm:w-auto bg-slate-900 border border-slate-700 rounded-lg px-4 h-11 focus:outline-none focus:ring-2 focus:ring-cyan-500"
                />
                <div className="bg-slate-700 p-1 rounded-lg flex self-start sm:self-center">
                    <button onClick={() => setViewMode('global')} className={`px-3 py-1 text-xs rounded-md ${viewMode === 'global' ? 'bg-cyan-600 text-white shadow' : 'text-slate-300'}`}>Vista Global</button>
                    <button onClick={() => setViewMode('list')} className={`px-3 py-1 text-xs rounded-md ${viewMode === 'list' ? 'bg-cyan-600 text-white shadow' : 'text-slate-300'}`}>Vista de Lista</button>
                </div>
            </div>
            {viewMode === 'global' ? <GlobalView /> : <ListView />}
        </div>
    );
};

export default Monitor;
