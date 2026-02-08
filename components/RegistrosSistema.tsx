
import React, { useState, useMemo } from 'react';
import { SystemLog, LogEventType } from '../types';

interface RegistrosSistemaProps {
    logs: SystemLog[];
}

const eventTypeLabels: Record<LogEventType, string> = {
    system_access: 'Acceso al Sistema',
    client_create: 'Creación de Cliente',
    client_update: 'Actualización de Cliente',
    client_delete: 'Eliminación de Cliente',
    client_suspend: 'Suspensión de Cliente',
    client_reactivate: 'Reactivación de Cliente',
    client_cancel: 'Cancelación de Cliente',
    payment_register: 'Registro de Pago',
    ficha_sale: 'Venta de Ficha',
    expense_add: 'Registro de Gasto',
    provider_update: 'Actualización de Proveedor',
    plan_update: 'Actualización de Plan',
    settings_update: 'Actualización de Ajustes',
    // FIX: Add missing properties to satisfy LogEventType record.
    backup_create: 'Creación de Respaldo',
    backup_restore: 'Restauración de Respaldo',
    connectivity_error: 'Error de Conectividad',
};

const RegistrosSistema: React.FC<RegistrosSistemaProps> = ({ logs }) => {
    const [filters, setFilters] = useState({
        startDate: '',
        endDate: '',
        user: '',
        eventType: '',
    });

    const filteredLogs = useMemo(() => {
        return logs.filter(log => {
            const logDate = new Date(log.timestamp);
            if (filters.startDate) {
                const start = new Date(filters.startDate);
                start.setHours(0, 0, 0, 0);
                if (logDate < start) return false;
            }
            if (filters.endDate) {
                const end = new Date(filters.endDate);
                end.setHours(23, 59, 59, 999);
                if (logDate > end) return false;
            }
            if (filters.user && log.user !== filters.user) return false;
            if (filters.eventType && log.eventType !== filters.eventType) return false;
            return true;
        });
    }, [logs, filters]);

    const users = useMemo(() => [...new Set(logs.map(log => log.user))], [logs]);
    const eventTypes = useMemo(() => [...new Set(logs.map(log => log.eventType))], [logs]);

    const handleFilterChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
        setFilters(prev => ({ ...prev, [e.target.name]: e.target.value }));
    };

    return (
        <div className="animate-fade-in">
            <h1 className="text-3xl font-bold text-red-400 mb-2">Registros de Sistema</h1>
            <p className="text-slate-400 mb-6">Bitácora de auditoría de todos los eventos críticos del sistema. (Solo lectura)</p>

            <div className="bg-slate-800/50 p-4 rounded-xl mb-6 flex flex-col md:flex-row gap-4">
                <input type="date" name="startDate" value={filters.startDate} onChange={handleFilterChange} className="bg-slate-900 p-2 rounded h-11"/>
                <input type="date" name="endDate" value={filters.endDate} onChange={handleFilterChange} className="bg-slate-900 p-2 rounded h-11"/>
                <select name="user" value={filters.user} onChange={handleFilterChange} className="bg-slate-900 p-2 rounded h-11">
                    <option value="">Todos los Usuarios</option>
                    {users.map(u => <option key={u} value={u}>{u}</option>)}
                </select>
                <select name="eventType" value={filters.eventType} onChange={handleFilterChange} className="bg-slate-900 p-2 rounded h-11">
                    <option value="">Todos los Eventos</option>
                    {eventTypes.map(et => <option key={et} value={et}>{eventTypeLabels[et] || et}</option>)}
                </select>
            </div>

            <div className="bg-slate-800/50 rounded-xl shadow-lg overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full text-sm text-left text-slate-300 font-mono">
                        <thead className="text-xs text-red-300 uppercase bg-red-900/20">
                            <tr>
                                <th scope="col" className="px-6 py-3">Timestamp</th>
                                <th scope="col" className="px-6 py-3">Usuario</th>
                                <th scope="col" className="px-6 py-3">Tipo de Evento</th>
                                <th scope="col" className="px-6 py-3">Descripción</th>
                                <th scope="col" className="px-6 py-3">ID Relacionado</th>
                            </tr>
                        </thead>
                        <tbody>
                            {filteredLogs.map(log => (
                                <tr key={log.id} className="border-b border-slate-800 hover:bg-slate-800/40">
                                    <td className="px-6 py-4">{new Date(log.timestamp).toLocaleString('es-MX')}</td>
                                    <td className="px-6 py-4">{log.user}</td>
                                    <td className="px-6 py-4 text-yellow-300">{eventTypeLabels[log.eventType] || log.eventType}</td>
                                    <td className="px-6 py-4">{log.description}</td>
                                    <td className="px-6 py-4">{log.details?.targetId || 'N/A'}</td>
                                </tr>
                            ))}
                             {filteredLogs.length === 0 && (
                                <tr><td colSpan={5} className="text-center p-8 text-slate-500">No hay registros que coincidan con los filtros.</td></tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
};

export default RegistrosSistema;
