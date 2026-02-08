
import React, { useMemo } from 'react';
import { SystemLog, ConnectionStatus } from '../types';
import { useNetwork } from '../context/MikroTikContext';

interface SystemConnectivityProps {
    runConnectivityCheck: () => void;
    systemLogs: SystemLog[];
}

const SystemConnectivity: React.FC<SystemConnectivityProps> = ({ runConnectivityCheck, systemLogs }) => {
    const { networkStatus } = useNetwork();
    
    const connectivityLogs = useMemo(() => {
        return systemLogs.filter(log => log.eventType === 'connectivity_error').slice(0, 10);
    }, [systemLogs]);
    
    const StatusCard: React.FC<{ label: string; status: ConnectionStatus }> = ({ label, status }) => {
        const statusConfig = {
            [ConnectionStatus.CONNECTED]: { text: 'Conectado', color: 'text-green-300', icon: '✓' },
            [ConnectionStatus.CONNECTING]: { text: 'Conectando...', color: 'text-yellow-300', icon: '...' },
            [ConnectionStatus.DISCONNECTED]: { text: 'Desconectado', color: 'text-slate-400', icon: '•' },
            [ConnectionStatus.ERROR]: { text: 'Error', color: 'text-red-400', icon: '✗' },
        };
        const config = statusConfig[status];
        
        return (
            <div className="bg-slate-900/50 p-4 rounded-lg flex items-center justify-between">
                <span className="font-semibold">{label}</span>
                <span className={`font-bold ${config.color}`}>{config.icon} {config.text}</span>
            </div>
        );
    };

    return (
        <div className="animate-fade-in grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-4">
                <div className="flex justify-between items-center">
                    <h2 className="text-xl font-semibold text-cyan-300">Estado de Conectividad</h2>
                    <button onClick={runConnectivityCheck} className="bg-cyan-600 hover:bg-cyan-500 text-white font-bold h-10 px-4 rounded-lg">
                        Probar Conexión Ahora
                    </button>
                </div>
                <div className="space-y-3">
                    <StatusCard label="Servidor Principal" status={networkStatus.server} />
                    <StatusCard label="Base de Datos" status={networkStatus.database} />
                    <StatusCard label="API MikroTik" status={networkStatus.mikrotik} />
                    <StatusCard label="API UISP (Ubiquiti)" status={networkStatus.ubiquiti} />
                </div>
            </div>
            
             <div className="space-y-4">
                 <h2 className="text-xl font-semibold text-cyan-300">Registro de Errores de Conexión</h2>
                 <div className="bg-slate-900/50 p-4 rounded-lg max-h-80 overflow-y-auto font-mono text-sm space-y-2">
                     {connectivityLogs.length > 0 ? (
                        connectivityLogs.map(log => (
                            <div key={log.id} className="text-red-400">
                                <span className="text-slate-500 mr-2">{new Date(log.timestamp).toLocaleTimeString()}</span>
                                {log.description}
                            </div>
                        ))
                     ) : (
                        <p className="text-green-400">No se han registrado errores de conexión recientemente.</p>
                     )}
                 </div>
            </div>
        </div>
    );
};

export default SystemConnectivity;
