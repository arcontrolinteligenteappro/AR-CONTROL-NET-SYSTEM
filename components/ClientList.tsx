
import React, { useState, useMemo } from 'react';
import { Client, Plan } from '../types';
import { getClientStatusFromDueDate } from '../utils';
import { EyeIcon, PowerIcon, SmallCurrencyDollarIcon } from './icons/Icons';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';

interface ClientListProps {
    clients: Client[];
    plans: Plan[];
    onSelect: (folio: string) => void;
    onSuspend: (folio: string) => void;
    onPayment: (client: Client) => void;
    onOpenModal: (client: Client | null) => void;
    onDelete: (folio: string) => void;
    processingClients: Set<string>;
}

type FilterType = 'all' | 'active' | 'due' | 'overdue' | 'suspended';
type ViewMode = 'compact' | 'detailed';

const ClientList: React.FC<ClientListProps> = ({ clients, plans, onSelect, onSuspend, onPayment, onOpenModal, onDelete, processingClients }) => {
    const [searchTerm, setSearchTerm] = useState('');
    const [filter, setFilter] = useState<FilterType>('all');
    const [daysUntilDue, setDaysUntilDue] = useState(7);
    const [viewMode, setViewMode] = useState<ViewMode>('compact');

    const filteredClients = useMemo(() => {
        const lowercasedTerm = searchTerm.toLowerCase();
        
        return clients.filter(client => {
            const clientPlan = plans.find(p => p.id === client.planId);
            const searchMatch = lowercasedTerm === '' ||
                client.name.toLowerCase().includes(lowercasedTerm) ||
                client.folio.toLowerCase().includes(lowercasedTerm) ||
                client.phone.toLowerCase().includes(lowercasedTerm) ||
                client.address.toLowerCase().includes(lowercasedTerm) ||
                client.email.toLowerCase().includes(lowercasedTerm) ||
                (clientPlan && clientPlan.name.toLowerCase().includes(lowercasedTerm));

            if (!searchMatch) return false;

            const statusInfo = getClientStatusFromDueDate(client.status, client.dueDate);
            switch (filter) {
                case 'active':
                    // Per user request, 'Activos' filter includes 'active' AND 'suspended' clients.
                    return statusInfo.status === 'active' || statusInfo.status === 'suspended';
                case 'due':
                    return statusInfo.status === 'due' && statusInfo.days <= daysUntilDue;
                case 'overdue':
                    return statusInfo.status === 'overdue';
                case 'suspended':
                    // This filter is for ONLY suspended clients.
                    return statusInfo.status === 'suspended';
                case 'all':
                default:
                    return true;
            }
        });
    }, [clients, plans, searchTerm, filter, daysUntilDue]);
    
    const handleExportPDF = () => {
        const doc = new jsPDF();
        doc.text(`Lista de Clientes (${filter})`, 14, 16);
        autoTable(doc, {
            head: [['Folio', 'Nombre', 'Teléfono', 'Dirección', 'Estado']],
            body: filteredClients.map(client => [
                client.folio,
                client.name,
                client.phone,
                client.address,
                getClientStatusFromDueDate(client.status, client.dueDate).label
            ]),
            startY: 20,
        });
        doc.save(`clientes_${filter}.pdf`);
    };

    const handleExportCSV = () => {
        const headers = ['Folio', 'Nombre', 'Teléfono', 'Dirección', 'Email', 'Plan', 'IP', 'Fecha Alta', 'Fecha Corte', 'Estado'];
        const rows = filteredClients.map(client => {
            const planName = plans.find(p => p.id === client.planId)?.name || 'N/A';
            const status = getClientStatusFromDueDate(client.status, client.dueDate).label;
            const rowData = [
                client.folio,
                client.name,
                `"${client.phone}"`,
                `"${client.address.replace(/"/g, '""')}"`, // Handle quotes in address
                client.email,
                planName,
                client.ipAddress,
                new Date(client.joinDate).toLocaleDateString(),
                new Date(client.dueDate).toLocaleDateString(),
                status
            ];
            return rowData.join(',');
        });

        const csvContent = "data:text/csv;charset=utf-8," + [headers.join(','), ...rows].join('\n');
        const encodedUri = encodeURI(csvContent);
        const link = document.createElement("a");
        link.setAttribute("href", encodedUri);
        link.setAttribute("download", `clientes_${filter}.csv`);
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    };

    const getStatusBadge = (client: Client) => {
        const { status, label } = getClientStatusFromDueDate(client.status, client.dueDate);
        const colors = {
            active: 'bg-green-500/20 text-green-300',
            due: 'bg-yellow-500/20 text-yellow-300',
            overdue: 'bg-red-500/20 text-red-300',
            suspended: 'bg-slate-500/20 text-slate-300',
            cancelled: 'bg-gray-500/20 text-gray-300',
        };
        return <span className={`px-3 py-1 text-xs font-bold rounded-full ${colors[status]}`}>{label}</span>;
    };
    
    const filterOptions: { key: FilterType, label: string }[] = [
        { key: 'all', label: 'Todos' },
        { key: 'active', label: 'Activos' },
        { key: 'due', label: 'Por Vencer' },
        { key: 'overdue', label: 'Vencidos' },
        { key: 'suspended', label: 'Suspendidos' },
    ];

    const CompactView = () => (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {filteredClients.map(client => {
                const isProcessing = processingClients.has(client.folio);
                const statusInfo = getClientStatusFromDueDate(client.status, client.dueDate);
                const dueDate = new Date(client.dueDate);
                const prevDueDate = new Date(dueDate);
                prevDueDate.setMonth(prevDueDate.getMonth() - 1);
                const totalDuration = dueDate.getTime() - prevDueDate.getTime();
                const elapsedTime = new Date().getTime() - prevDueDate.getTime();
                const progressPercentage = Math.min(100, Math.max(0, (elapsedTime / totalDuration) * 100));
                const progressColor = statusInfo.status === 'overdue' ? 'bg-red-500' : statusInfo.status === 'due' ? 'bg-yellow-500' : 'bg-green-500';

                return (
                    <div key={client.folio} className={`bg-slate-800/50 rounded-xl shadow-lg p-4 flex flex-col justify-between transition-all ${isProcessing ? 'animate-pulse bg-slate-700/60' : 'hover:bg-slate-800/80 transform hover:-translate-y-1'}`}>
                        <div>
                            <div className="flex justify-between items-start">
                                 <h3 className="font-bold text-base">{client.name}</h3>
                                 {getStatusBadge(client)}
                            </div>
                            <p className="text-sm text-slate-400">{client.folio}</p>
                            <p className="text-xs text-slate-500 mt-1 truncate">{client.address}</p>
                            <div className="w-full bg-slate-700 rounded-full h-1.5 mt-3">
                                <div className={`${progressColor} h-1.5 rounded-full`} style={{ width: `${progressPercentage}%` }}></div>
                            </div>
                        </div>
                        <div className="mt-4 flex flex-wrap gap-2 text-sm">
                            <button onClick={() => onSelect(client.folio)} disabled={isProcessing} className="flex-1 bg-cyan-700 hover:bg-cyan-600 text-white font-semibold min-h-[44px] px-2 rounded-lg active:scale-95 transition disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"><EyeIcon /><span>Ver</span></button>
                            <button onClick={() => onSuspend(client.folio)} disabled={isProcessing || client.status === 'cancelled'} className={`flex-1 font-semibold min-h-[44px] px-2 rounded-lg active:scale-95 transition disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 ${client.status === 'suspended' ? 'bg-green-700 hover:bg-green-600 text-white' : 'bg-orange-700 hover:bg-orange-600 text-white'}`}>
                                <PowerIcon /><span>{client.status === 'suspended' ? 'Activar' : 'Cortar'}</span>
                            </button>
                            <button onClick={() => onPayment(client)} disabled={isProcessing} className="flex-1 bg-green-600 hover:bg-green-500 text-white font-semibold min-h-[44px] px-2 rounded-lg active:scale-95 transition disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"><SmallCurrencyDollarIcon /><span>Pagar</span></button>
                        </div>
                    </div>
                );
            })}
        </div>
    );
    
    const DetailedView = () => (
        <div className="bg-slate-800/50 rounded-xl shadow-lg overflow-hidden">
            {/* Desktop Table */}
            <div className="hidden lg:block">
                 <table className="w-full text-sm text-left text-slate-300">
                    <thead className="text-xs text-slate-400 uppercase bg-slate-900/50">
                        <tr>
                            <th scope="col" className="px-6 py-3">Nombre</th>
                            <th scope="col" className="px-6 py-3">Contacto</th>
                            <th scope="col" className="px-6 py-3">Estado</th>
                            <th scope="col" className="px-6 py-3 text-right">Acciones</th>
                        </tr>
                    </thead>
                    <tbody>
                        {filteredClients.map(client => (
                            <tr key={client.folio} className="border-b border-slate-800 hover:bg-slate-800/40 transition">
                                <td className="px-6 py-4"><p className="font-medium">{client.name}</p><p className="text-xs text-slate-500">{client.folio}</p></td>
                                <td className="px-6 py-4"><p>{client.phone}</p><p className="text-xs text-slate-500">{client.address}</p></td>
                                <td className="px-6 py-4">{getStatusBadge(client)}</td>
                                <td className="px-6 py-4">
                                    <div className="flex items-center justify-end space-x-3">
                                        <button onClick={() => onSelect(client.folio)} className="text-cyan-400 hover:text-cyan-300 font-semibold">Ver</button>
                                        <button onClick={() => onOpenModal(client)} className="text-yellow-400 hover:text-yellow-300 font-semibold">Editar</button>
                                        <button onClick={() => onSuspend(client.folio)} disabled={client.status === 'cancelled'} className={`font-semibold disabled:opacity-50 disabled:cursor-not-allowed ${client.status === 'suspended' ? 'text-green-400 hover:text-green-300' : 'text-orange-400 hover:text-orange-300'}`}>
                                            {client.status === 'suspended' ? 'Reactivar' : 'Suspender'}
                                        </button>
                                    </div>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
            {/* Mobile Card List */}
            <div className="block lg:hidden p-2 space-y-2">
                {filteredClients.map(client => (
                    <div key={client.folio} className="bg-slate-900/50 rounded-lg p-4">
                        <div className="flex justify-between items-start">
                            <div>
                                <h3 className="font-bold">{client.name}</h3>
                                <p className="text-sm text-slate-400">{client.folio}</p>
                            </div>
                            {getStatusBadge(client)}
                        </div>
                        <div className="text-sm text-slate-400 mt-2 border-t border-slate-700 pt-2">
                             <p>{client.phone}</p>
                             <p className="text-xs text-slate-500">{client.address}</p>
                        </div>
                        <div className="mt-4 grid grid-cols-2 gap-2">
                           <button onClick={() => onSelect(client.folio)} className="w-full bg-cyan-700 hover:bg-cyan-600 text-white font-semibold min-h-[44px] px-3 rounded-lg active:scale-95 transition">Ver Detalles</button>
                           <button onClick={() => onOpenModal(client)} className="w-full bg-yellow-700 hover:bg-yellow-600 text-white font-semibold min-h-[44px] px-3 rounded-lg active:scale-95 transition">Editar</button>
                           <button onClick={() => onSuspend(client.folio)} disabled={client.status === 'cancelled'} className={`w-full font-semibold min-h-[44px] px-3 rounded-lg active:scale-95 transition disabled:opacity-50 disabled:cursor-not-allowed ${client.status === 'suspended' ? 'bg-green-700 hover:bg-green-600 text-white' : 'bg-orange-700 hover:bg-orange-600 text-white'}`}>
                                {client.status === 'suspended' ? 'Reactivar' : 'Suspender'}
                           </button>
                           <button onClick={() => onPayment(client)} className="w-full bg-green-600 hover:bg-green-500 text-white font-semibold min-h-[44px] px-3 rounded-lg active:scale-95 transition">Pagar</button>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );

    return (
        <div className="animate-fade-in">
            <div className="flex flex-col md:flex-row justify-between md:items-center mb-4 gap-4">
                 <div className="flex items-center space-x-4">
                    <h1 className="text-3xl font-bold text-slate-100">Clientes</h1>
                    <button onClick={() => onOpenModal(null)} className="bg-cyan-600 hover:bg-cyan-500 text-white font-bold min-h-[44px] px-4 rounded-lg active:scale-95 transition">
                        Nuevo Cliente
                    </button>
                </div>
                <div className="flex items-center gap-2 flex-wrap">
                    <input
                        type="text"
                        placeholder="Buscar..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="bg-slate-800 border border-slate-700 rounded-lg px-4 min-h-[44px] focus:outline-none focus:ring-2 focus:ring-cyan-500 w-full sm:w-auto md:max-w-xs"
                    />
                    <div className="bg-slate-800 p-1 rounded-lg flex">
                         <button onClick={() => setViewMode('compact')} className={`p-2 rounded-md ${viewMode === 'compact' ? 'bg-cyan-500' : ''}`}>
                             <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor"><path d="M5 3a2 2 0 00-2 2v2a2 2 0 002 2h2a2 2 0 002-2V5a2 2 0 00-2-2H5zM5 11a2 2 0 00-2 2v2a2 2 0 002 2h2a2 2 0 002-2v-2a2 2 0 00-2-2H5zM11 5a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V5zM11 13a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z" /></svg>
                        </button>
                        <button onClick={() => setViewMode('detailed')} className={`p-2 rounded-md ${viewMode === 'detailed' ? 'bg-cyan-500' : ''}`}>
                             <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M3 4a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zm0 4a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zm0 4a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zm0 4a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1z" clipRule="evenodd" /></svg>
                        </button>
                    </div>
                    <div className="flex items-center gap-2">
                        <button onClick={handleExportPDF} className="bg-red-700 hover:bg-red-600 text-white font-semibold min-h-[44px] px-3 rounded-lg text-sm active:scale-95 transition">PDF</button>
                        <button onClick={handleExportCSV} className="bg-green-700 hover:bg-green-600 text-white font-semibold min-h-[44px] px-3 rounded-lg text-sm active:scale-95 transition">CSV</button>
                    </div>
                </div>
            </div>

            <div className="mb-6 bg-slate-800/30 p-2 rounded-lg flex flex-wrap items-center gap-2">
                {filterOptions.map(opt =>
                    <button key={opt.key} onClick={() => setFilter(opt.key)} className={`px-4 rounded-md text-sm font-semibold transition min-h-[44px] ${filter === opt.key ? 'bg-cyan-500 text-white shadow' : 'bg-slate-700/50 hover:bg-slate-700'}`}>
                        {opt.label}
                    </button>
                )}
                {filter === 'due' && (
                    <div className="flex items-center gap-2 pl-2">
                        <span className="text-sm">En los próximos</span>
                        <input type="number" value={daysUntilDue} onChange={e => setDaysUntilDue(Number(e.target.value))} className="w-16 bg-slate-900 border border-slate-700 rounded-md px-2 text-center min-h-[44px]" />
                        <span className="text-sm">días</span>
                    </div>
                )}
            </div>
            
            {viewMode === 'compact' ? <CompactView /> : <DetailedView />}
        </div>
    );
};

export default ClientList;
