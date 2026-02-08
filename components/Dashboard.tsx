import React from 'react';
import { Client, ConnectionStatus, Report, View, NetworkStatus, Provider } from '../types';
import { getClientStatusFromDueDate, getContractStatusFromDate } from '../utils';
import Logo from './Logo';

interface DashboardProps {
    clients: Client[];
    providers: Provider[];
    networkStatus: NetworkStatus;
    tickets: Report[]; // Renamed from tickets
    onNavigate: (view: View, folio?: string) => void;
    onOpenWizard: () => void;
    onProcessOverdue: () => void;
}

const Dashboard: React.FC<DashboardProps> = ({ clients, providers, networkStatus, tickets: reports, onNavigate, onOpenWizard, onProcessOverdue }) => {
    
    const activeClients = clients.filter(c => c.status === 'active').length;
    const suspendedClients = clients.filter(c => c.status === 'suspended').length;
    const overdueClients = clients.filter(c => getClientStatusFromDueDate(c.status, c.dueDate).status === 'overdue').length;
    const openReports = reports.filter(t => t.status === 'open' || t.status === 'in_progress').length;
    const expiringContracts = providers.filter(p => getContractStatusFromDate(p.contract.endDate).status === 'expiring_soon').length;


    const StatusIndicator: React.FC<{ status: ConnectionStatus; label: string }> = ({ status, label }) => {
        const colors = {
            [ConnectionStatus.CONNECTED]: 'bg-green-500',
            [ConnectionStatus.CONNECTING]: 'bg-yellow-500 animate-pulse',
            [ConnectionStatus.DISCONNECTED]: 'bg-red-500',
            [ConnectionStatus.ERROR]: 'bg-red-700 animate-pulse',
        };
         const text = {
            [ConnectionStatus.CONNECTED]: 'Conectado',
            [ConnectionStatus.CONNECTING]: 'Conectando...',
            [ConnectionStatus.DISCONNECTED]: 'Desconectado',
            [ConnectionStatus.ERROR]: 'Error',
        };

        return (
             <div className="flex items-center space-x-3 bg-slate-900 p-3 rounded-lg flex-1">
                <div className={`w-3 h-3 rounded-full ${colors[status] || 'bg-gray-500'}`}></div>
                <div>
                    <span className="font-semibold text-sm">{label}</span>
                    <p className="text-xs text-slate-400">{text[status]}</p>
                </div>
            </div>
        );
    };

    const stats = [
        { label: 'Clientes Activos', value: activeClients, color: 'text-green-400' },
        { label: 'Clientes Suspendidos', value: suspendedClients, color: 'text-amber-400' },
        { label: 'Reportes Abiertos', value: openReports, color: 'text-sky-400' },
        { label: 'Contratos por Vencer', value: expiringContracts, color: 'text-yellow-400' },
    ];

    return (
        <div className="animate-fade-in">
            <div className="flex items-center gap-4 mb-8">
                <Logo className="h-16 w-16 text-cyan-400 shrink-0" />
                <div>
                    <h1 className="text-2xl sm:text-4xl font-black tracking-wider text-slate-100" style={{ textShadow: '0 0 8px rgba(34, 211, 238, 0.4)' }}>
                        <span className="text-cyan-400">AR</span> CONTROL
                    </h1>
                    <p className="text-base sm:text-lg font-semibold tracking-[0.2em] text-slate-400">NET SYSTEM</p>
                </div>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-6">
                <div className="col-span-1 md:col-span-2 p-6 bg-slate-800/50 rounded-xl shadow-lg flex flex-col justify-between">
                    <div>
                        <h2 className="text-xl font-semibold text-cyan-300">Estado del Sistema</h2>
                        <p className="text-slate-400 mt-1">Resumen de la conexión de red y acciones rápidas.</p>
                    </div>
                    <div className="mt-4 space-y-3">
                         <div className="flex flex-col sm:flex-row items-center space-y-2 sm:space-y-0 sm:space-x-2">
                            <StatusIndicator status={networkStatus.starlink} label="Starlink" />
                            <StatusIndicator status={networkStatus.mikrotik} label="MikroTik" />
                            <StatusIndicator status={networkStatus.ubiquiti} label="Ubiquiti" />
                        </div>
                        <button 
                            onClick={onOpenWizard}
                            className="w-full bg-cyan-600 hover:bg-cyan-500 text-white font-bold h-11 px-4 rounded-lg transition duration-300 transform hover:scale-105 shadow-cyan-500/30 shadow-lg">
                            Probar Conexión Ahora
                        </button>
                         <button 
                            onClick={onProcessOverdue}
                            className="w-full bg-amber-600 hover:bg-amber-500 text-white font-bold h-11 px-4 rounded-lg transition duration-300">
                            Procesar Vencimientos de Clientes
                        </button>
                    </div>
                </div>

                {stats.map(stat => (
                    <div key={stat.label} className="p-6 bg-slate-800/50 rounded-xl shadow-lg flex flex-col items-center justify-center text-center">
                        <p className="text-slate-400 text-sm font-medium">{stat.label}</p>
                        <p className={`text-5xl font-bold mt-2 ${stat.color}`}>{stat.value}</p>
                    </div>
                ))}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <div className="lg:col-span-2 p-6 bg-slate-800/50 rounded-xl shadow-lg">
                     <h2 className="text-xl font-semibold text-cyan-300 mb-4">Reportes Recientes</h2>
                     <div className="space-y-3">
                        {reports.slice(0, 5).map(report => (
                            <div key={report.id} className="p-3 bg-slate-900/70 rounded-lg flex flex-col sm:flex-row justify-between items-start sm:items-center">
                                <div className="mb-2 sm:mb-0">
                                    <p className="font-semibold">{report.title}</p>
                                    <p className="text-sm text-slate-400">Cliente: {report.clientFolio} - Prioridad: <span className={`${report.priority === 'high' ? 'text-red-400' : report.priority === 'medium' ? 'text-yellow-400' : 'text-green-400'}`}>{report.priority}</span></p>
                                </div>
                                <span className={`self-start sm:self-center px-3 py-1 text-xs font-bold rounded-full ${report.status === 'open' ? 'bg-blue-500/20 text-blue-300' : report.status === 'in_progress' ? 'bg-yellow-500/20 text-yellow-300' : 'bg-gray-500/20 text-gray-300'}`}>{report.status}</span>
                            </div>
                        ))}
                     </div>
                </div>
                <div className="p-6 bg-slate-800/50 rounded-xl shadow-lg">
                    <h2 className="text-xl font-semibold text-cyan-300 mb-4">Accesos Rápidos</h2>
                    <div className="flex flex-col space-y-3">
                        <button onClick={() => onNavigate('clients')} className="w-full text-left p-3 bg-slate-900/70 hover:bg-slate-800 rounded-lg transition h-11">Gestionar Clientes</button>
                        <button onClick={() => onNavigate('pos')} className="w-full text-left p-3 bg-slate-900/70 hover:bg-slate-800 rounded-lg transition h-11">Punto de Venta</button>
                        <button onClick={() => onNavigate('reportes')} className="w-full text-left p-3 bg-slate-900/70 hover:bg-slate-800 rounded-lg transition h-11">Ver todos los Reportes</button>
                        <button onClick={() => onNavigate('operations')} className="w-full text-left p-3 bg-slate-900/70 hover:bg-slate-800 rounded-lg transition h-11">Panel de Operaciones</button>
                        <button onClick={() => onNavigate('settings')} className="w-full text-left p-3 bg-slate-700/70 hover:bg-slate-700/90 rounded-lg transition h-11 font-semibold text-cyan-300 border border-cyan-500/50">Editar Datos de Empresa</button>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Dashboard;
