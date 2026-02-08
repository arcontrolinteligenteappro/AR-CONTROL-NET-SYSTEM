
import React, { useState, useRef, useEffect } from 'react';
import { Report, Client, ReportUpdate, CompanySettings } from '../types';
import { formatDate } from '../utils';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';

interface ReportsProps {
    reports: Report[];
    clients: Client[];
    onSaveReport: (report: Report) => void;
    settings: CompanySettings;
}

const emptyReport: Omit<Report, 'id' | 'creationDate' | 'updates'> = {
    // FIX: Add missing 'folio' property
    folio: '',
    clientFolio: null,
    title: '',
    description: '',
    status: 'open',
    priority: 'low',
    assignedTo: '',
    laborCost: 0,
    materialCost: 0,
};

type FilterType = 'all' | 'open' | 'in_progress' | 'closed';

const Reports: React.FC<ReportsProps> = ({ reports, clients, onSaveReport, settings }) => {
    const [isModalOpen, setModalOpen] = useState(false);
    const [editingReport, setEditingReport] = useState<Report | Omit<Report, 'id' | 'creationDate'>>(emptyReport);
    const [newUpdate, setNewUpdate] = useState('');
    const [filter, setFilter] = useState<FilterType>('open');

    const updatesEndRef = useRef<null | HTMLDivElement>(null);
    const reportRef = useRef<null | HTMLDivElement>(null);

    useEffect(() => {
        updatesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }, [editingReport]);

    const handleOpenModal = (report: Report | null = null) => {
        if (report) {
            setEditingReport({ ...report });
        } else {
            setEditingReport({ ...emptyReport, updates: [] });
        }
        setNewUpdate('');
        setModalOpen(true);
    };

    const handleSave = () => {
        let reportToSave: Report;
        if ('id' in editingReport) {
            reportToSave = editingReport as Report;
        } else {
            reportToSave = {
                ...editingReport,
                id: `REP-${Date.now()}`,
                creationDate: new Date().toISOString(),
                updates: [{ id: `upd-${Date.now()}`, timestamp: new Date().toISOString(), update: 'Reporte creado', user: 'Admin' }]
            } as Report;
        }
        onSaveReport(reportToSave);
        setModalOpen(false);
    };

    const handleAddUpdate = () => {
        if (!newUpdate.trim() || !('updates' in editingReport)) return;
        const update: ReportUpdate = {
            id: `upd-${Date.now()}`,
            timestamp: new Date().toISOString(),
            update: newUpdate,
            user: 'Admin'
        };
        setEditingReport(prev => ({...prev, updates: [...(prev.updates || []), update]}));
        setNewUpdate('');
    };

    const filteredReports = reports.filter(t => filter === 'all' || t.status === filter);

    const handleExportPDF = () => {
        const doc = new jsPDF();
        const filterText = { all: 'Todos', open: 'Abiertos', in_progress: 'En Progreso', closed: 'Cerrados' };
        doc.text(`Reportes de Soporte (${filterText[filter]})`, 14, 16);
        autoTable(doc, {
            head: [['ID', 'Título', 'Cliente', 'Estado', 'Prioridad', 'Asignado a']],
            body: filteredReports.map(report => [
                report.id,
                report.title,
                clients.find(c => c.folio === report.clientFolio)?.name || 'N/A',
                report.status,
                report.priority,
                report.assignedTo
            ]),
            startY: 20,
        });
        doc.save(`reportes_${filter}.pdf`);
    };

    const handleExportCSV = () => {
        const headers = ['ID', 'Título', 'Descripción', 'Folio Cliente', 'Nombre Cliente', 'Estado', 'Prioridad', 'Asignado a', 'Fecha Creación', 'Costo Mano Obra', 'Costo Material'];
        const rows = filteredReports.map(report => {
            const clientName = clients.find(c => c.folio === report.clientFolio)?.name || 'N/A';
            const rowData = [
                report.id,
                `"${report.title.replace(/"/g, '""')}"`,
                `"${report.description.replace(/"/g, '""')}"`,
                report.clientFolio || 'N/A',
                clientName,
                report.status,
                report.priority,
                report.assignedTo,
                new Date(report.creationDate).toLocaleDateString(),
                report.laborCost,
                report.materialCost
            ];
            return rowData.join(',');
        });

        const csvContent = "data:text/csv;charset=utf-8," + [headers.join(','), ...rows].join('\n');
        const encodedUri = encodeURI(csvContent);
        const link = document.createElement("a");
        link.setAttribute("href", encodedUri);
        link.setAttribute("download", `reportes_${filter}.csv`);
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    };

    const filterOptions: { key: FilterType, label: string }[] = [
        { key: 'all', label: 'Todos' },
        { key: 'open', label: 'Abiertos' },
        { key: 'in_progress', label: 'En Progreso' },
        { key: 'closed', label: 'Cerrados' },
    ];
    
    const ReportModalContent = () => {
        if (!('id' in editingReport)) return null;
        const clientName = clients.find(c => c.folio === editingReport.clientFolio)?.name || 'N/A';
        return (
             <div ref={reportRef} className="bg-white text-black p-4 font-sans text-sm">
                 <h2 className="text-lg font-bold">Reporte de Soporte #{editingReport.id}</h2>
                 <p className="text-xs">{new Date(editingReport.creationDate).toLocaleString()}</p>
                 <hr className="my-2" />
                 <p><strong>Cliente:</strong> {clientName} ({editingReport.clientFolio})</p>
                 <p><strong>Título:</strong> {editingReport.title}</p>
                 <p><strong>Descripción:</strong> {editingReport.description}</p>
                 <hr className="my-2" />
                 <p><strong>Estado:</strong> {editingReport.status}</p>
                 <p><strong>Prioridad:</strong> {editingReport.priority}</p>
                 <p><strong>Asignado a:</strong> {editingReport.assignedTo}</p>
                 <hr className="my-2" />
                 <h3 className="font-bold">Actualizaciones:</h3>
                 {(editingReport.updates || []).map(upd => (
                     <div key={upd.id} className="text-xs my-1">
                         <p>{upd.update}</p>
                         <p className="text-gray-600">{new Date(upd.timestamp).toLocaleString()} por {upd.user}</p>
                     </div>
                 ))}
                 <div className="text-xs text-center mt-4 text-gray-500">
                    <p>AR Control Net System — Elaborado por ChrisRey91 — www.arcontrolinteligente.com</p>
                </div>
            </div>
        );
    };

    const ReportModal = () => {
        const handleShareReport = async () => {
            if (!('id' in editingReport)) return;
            const clientName = clients.find(c => c.folio === editingReport.clientFolio)?.name || 'N/A';
            const lastUpdate = editingReport.updates.length > 0 ? editingReport.updates[editingReport.updates.length - 1].update : 'Sin actualizaciones.';
            const reportSummary = `*Resumen de Reporte - ${settings.name}*

ID: *${editingReport.id}*
Título: ${editingReport.title}
Cliente: ${clientName} (${editingReport.clientFolio})

Estado: *${editingReport.status}*
Prioridad: ${editingReport.priority}
Asignado a: ${editingReport.assignedTo}

Última Actualización:
_"${lastUpdate}"_

--
AR Control Net System — Elaborado por ChrisRey91 — www.arcontrolinteligente.com`.trim();

            if (navigator.share) {
                try {
                    await navigator.share({ title: `Reporte de Soporte #${editingReport.id}`, text: reportSummary });
                } catch (error) { console.error('Error al compartir reporte:', error); }
            } else {
                navigator.clipboard.writeText(reportSummary);
                alert('Resumen del reporte copiado al portapapeles.');
            }
        };

        const handlePrintReport = () => {
            const printWindow = window.open('', '_blank');
            if (printWindow && reportRef.current) {
                const reportHTML = reportRef.current.innerHTML;
                printWindow.document.write(`<html><head><title>Reporte ${('id' in editingReport) && editingReport.id}</title></head><body>${reportHTML}</body></html>`);
                printWindow.document.close();
                printWindow.focus();
                printWindow.print();
            }
        };

        return (
            <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4 z-50 animate-fade-in">
                <div className="bg-slate-800 rounded-xl shadow-lg w-full max-w-4xl max-h-[90vh] flex flex-col">
                    <div className="p-6 border-b border-slate-700">
                         <h2 className="text-2xl font-bold">{'id' in editingReport ? `Editar Reporte #${editingReport.folio}` : 'Nuevo Reporte'}</h2>
                    </div>
                    <div className="p-6 flex-grow overflow-y-auto grid grid-cols-1 md:grid-cols-2 gap-6">
                        {/* Left Column: Details */}
                        <div className="space-y-4">
                            <input type="text" placeholder="Título" value={editingReport.title} onChange={e => setEditingReport({...editingReport, title: e.target.value})} className="w-full bg-slate-900 border border-slate-700 rounded-lg p-2 h-11" />
                            <select value={editingReport.clientFolio || ''} onChange={e => setEditingReport({...editingReport, clientFolio: e.target.value || null})} className="w-full bg-slate-900 border border-slate-700 rounded-lg p-2 h-11">
                                <option value="">Asociar a un cliente...</option>
                                {clients.map(c => <option key={c.folio} value={c.folio}>{c.folio} - {c.name}</option>)}
                            </select>
                            <textarea placeholder="Descripción del Problema" value={editingReport.description} onChange={e => setEditingReport({...editingReport, description: e.target.value})} className="bg-slate-900 border border-slate-700 rounded-lg p-2 w-full h-24" />
                            
                            <div className="grid grid-cols-2 gap-4">
                                <select value={editingReport.status} onChange={e => setEditingReport({...editingReport, status: e.target.value as Report['status']})} className="bg-slate-900 border border-slate-700 rounded-lg p-2 h-11">
                                    <option value="open">Abierto</option><option value="in_progress">En Progreso</option><option value="closed">Cerrado</option>
                                </select>
                                <select value={editingReport.priority} onChange={e => setEditingReport({...editingReport, priority: e.target.value as Report['priority']})} className="bg-slate-900 border border-slate-700 rounded-lg p-2 h-11">
                                    <option value="low">Baja</option><option value="medium">Media</option><option value="high">Alta</option>
                                </select>
                                <input type="text" placeholder="Asignado a" value={editingReport.assignedTo} onChange={e => setEditingReport({...editingReport, assignedTo: e.target.value})} className="bg-slate-900 border border-slate-700 rounded-lg p-2 h-11" />
                                <input type="number" placeholder="Costo Mano Obra" value={editingReport.laborCost} onChange={e => setEditingReport({...editingReport, laborCost: Number(e.target.value)})} className="bg-slate-900 border border-slate-700 rounded-lg p-2 h-11" />
                                <input type="number" placeholder="Costo Material" value={editingReport.materialCost} onChange={e => setEditingReport({...editingReport, materialCost: Number(e.target.value)})} className="bg-slate-900 border border-slate-700 rounded-lg p-2 h-11" />
                            </div>
                        </div>
                        {/* Right Column: Follow-up */}
                        <div className="flex flex-col">
                            <h3 className="text-lg font-semibold mb-2 text-cyan-300">Seguimiento</h3>
                            <div className="flex-grow bg-slate-900/50 p-3 rounded-lg space-y-3 overflow-y-auto mb-2">
                                {('updates' in editingReport && editingReport.updates) && editingReport.updates.map(upd => (
                                    <div key={upd.id}>
                                        <p className="text-sm">{upd.update}</p>
                                        <p className="text-xs text-slate-400">{new Date(upd.timestamp).toLocaleString()} por {upd.user}</p>
                                    </div>
                                ))}
                                <div ref={updatesEndRef} />
                            </div>
                            <div className="flex gap-2">
                                <input type="text" value={newUpdate} onChange={e => setNewUpdate(e.target.value)} placeholder="Añadir actualización..." className="flex-grow bg-slate-900 p-2 rounded h-11" />
                                <button onClick={handleAddUpdate} className="bg-sky-600 hover:bg-sky-500 text-white font-bold py-2 px-3 rounded h-11">Añadir</button>
                            </div>
                        </div>
                    </div>
                    <div className="p-4 bg-slate-800/50 border-t border-slate-700 flex justify-end items-center space-x-2">
                        <div className="hidden"><ReportModalContent /></div>
                        <button type="button" onClick={handleShareReport} className="bg-green-600 hover:bg-green-500 text-white font-bold h-11 px-4 rounded-lg mr-auto" disabled={!('id' in editingReport)}>Compartir</button>
                        <button type="button" onClick={handlePrintReport} className="bg-blue-600 hover:bg-blue-500 text-white font-bold h-11 px-4 rounded-lg" disabled={!('id' in editingReport)}>Imprimir</button>
                        <button onClick={() => setModalOpen(false)} className="bg-slate-600 hover:bg-slate-500 text-white font-bold h-11 px-4 rounded-lg">Cancelar</button>
                        <button onClick={handleSave} className="bg-cyan-600 hover:bg-cyan-500 text-white font-bold h-11 px-4 rounded-lg">Guardar Reporte</button>
                    </div>
                </div>
            </div>
        )
    };

    return (
        <div className="animate-fade-in">
            {isModalOpen && <ReportModal />}
            <div className="flex flex-col sm:flex-row justify-between sm:items-center mb-6 gap-4">
                <h1 className="text-3xl font-bold">Reportes de Soporte</h1>
                <div className="flex items-center gap-2 flex-wrap">
                    <button onClick={handleExportPDF} className="bg-red-700 hover:bg-red-600 text-white font-semibold h-11 px-3 rounded-lg text-sm">PDF</button>
                    <button onClick={handleExportCSV} className="bg-green-700 hover:bg-green-600 text-white font-semibold h-11 px-3 rounded-lg text-sm">Excel</button>
                    <button onClick={() => handleOpenModal(null)} className="bg-cyan-600 hover:bg-cyan-500 text-white font-bold h-11 px-4 rounded-lg">Nuevo Reporte</button>
                </div>
            </div>
            <div className="flex flex-wrap gap-2 mb-4">
                {filterOptions.map(opt => 
                    <button key={opt.key} onClick={() => setFilter(opt.key)} className={`px-4 py-2 rounded-full text-sm font-semibold transition h-11 ${filter === opt.key ? 'bg-cyan-500/30 text-cyan-200' : 'bg-slate-700/50 hover:bg-slate-700'}`}>{opt.label}</button>
                )}
            </div>
            <div className="space-y-4">
                {filteredReports.map(report => (
                    <div key={report.id} className="bg-slate-800/50 p-4 rounded-lg shadow-md cursor-pointer hover:bg-slate-800/80" onClick={() => handleOpenModal(report)}>
                        <div className="flex flex-col sm:flex-row justify-between items-start">
                            <div className="mb-2 sm:mb-0">
                                <h3 className="font-bold">{report.title} <span className="text-sm text-slate-400">({report.folio})</span></h3>
                                <p className="text-sm text-slate-400">Cliente: {clients.find(c => c.folio === report.clientFolio)?.name || 'N/A'}</p>
                                <p className="text-xs text-slate-500">Creado: {formatDate(report.creationDate)} | Asignado a: {report.assignedTo}</p>
                            </div>
                            <div className="text-left sm:text-right">
                                <span className={`px-2 py-1 text-xs font-bold rounded-full ${report.status === 'open' ? 'bg-blue-500/20 text-blue-300' : report.status === 'in_progress' ? 'bg-yellow-500/20 text-yellow-300' : 'bg-slate-500/20 text-slate-300'}`}>{report.status}</span>
                                <p className={`text-sm mt-1 font-semibold ${report.priority === 'high' ? 'text-red-400' : report.priority === 'medium' ? 'text-yellow-400' : 'text-green-400'}`}>Prioridad {report.priority}</p>
                            </div>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
};

export default Reports;
