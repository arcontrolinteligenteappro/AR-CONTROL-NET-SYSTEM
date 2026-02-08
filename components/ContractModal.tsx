
import React, { useRef } from 'react';
import { Client, Plan, CompanySettings, Document } from '../types';
import { formatDate, formatCurrency, processLogoImage } from '../utils';

interface ContractModalProps {
    client: Client;
    plan?: Plan;
    settings: CompanySettings;
    onClose: () => void;
    onAddDocument: (folio: string, document: Document) => void;
}

const ContractModal: React.FC<ContractModalProps> = ({ client, plan, settings, onClose, onAddDocument }) => {
    const contractRef = useRef<HTMLDivElement>(null);
    const fileInputRef = useRef<HTMLInputElement>(null);

    const handlePrint = () => {
        const printWindow = window.open('', '_blank');
        if (printWindow && contractRef.current) {
            const contractHTML = contractRef.current.innerHTML;
            const styles = `
                body { font-family: sans-serif; margin: 20px; color: #000; background: #fff; }
                .contract { max-width: 800px; margin: 0 auto; }
                .header { display: flex; justify-content: space-between; align-items: flex-start; border-bottom: 2px solid #333; padding-bottom: 10px; margin-bottom: 20px; }
                .logo { max-height: 50px; }
                h1 { font-size: 1.5em; margin: 0; }
                h2 { font-size: 1.2em; border-bottom: 1px solid #ccc; padding-bottom: 5px; margin-top: 20px; }
                p, li { line-height: 1.6; }
                .details-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 20px; margin: 20px 0; }
                .signatures { display: flex; justify-content: space-around; margin-top: 50px; }
                .signature-line { border-top: 1px solid #000; width: 200px; text-align: center; padding-top: 5px; }
            `;
            printWindow.document.write(`<html><head><title>Contrato de Servicio</title><style>${styles}</style></head><body><div class="contract">${contractHTML}</div></body></html>`);
            printWindow.document.close();
            printWindow.focus();
            printWindow.print();
        }
    };

    const handleFileSelect = async (event: React.ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];
        if (file) {
            try {
                const base64Url = await processLogoImage(file, 800, 1200);
                const newDoc: Document = {
                    id: `doc-${Date.now()}`,
                    name: `Contrato Firmado - ${client.folio}.jpg`,
                    type: 'SignedContract',
                    url: base64Url,
                    uploadDate: new Date().toISOString(),
                };
                onAddDocument(client.folio, newDoc);
                alert('Contrato firmado subido con éxito.');
                onClose();
            } catch (error) {
                console.error("Error processing contract image:", error);
                alert("Error al procesar la imagen del contrato.");
            }
        }
    };

    return (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50 animate-fade-in p-2 sm:p-4">
            <div className="bg-slate-800 rounded-xl shadow-2xl w-full max-w-4xl max-h-[95vh] flex flex-col">
                <div className="p-4 sm:p-6 border-b border-slate-700 flex justify-between items-center">
                    <h2 className="text-2xl font-bold text-cyan-300">Generar Contrato de Servicio</h2>
                    <button onClick={onClose} className="text-2xl text-slate-400 hover:text-white">&times;</button>
                </div>

                <div className="p-4 sm:p-6 flex-grow overflow-y-auto bg-white text-black">
                    <div ref={contractRef} className="contract">
                        <div className="header">
                            <div>
                                {settings.logo && <img src={settings.logo} alt="Logo" className="logo" />}
                                <h1 className="font-bold">{settings.name}</h1>
                                <p className="text-xs">{settings.address} - Tel: {settings.phone}</p>
                            </div>
                            <div className="text-right">
                                <p><strong>Contrato de Prestación de Servicios de Internet</strong></p>
                                <p><strong>Fecha:</strong> {new Date().toLocaleDateString('es-MX')}</p>
                            </div>
                        </div>

                        <h2>Datos del Cliente</h2>
                        <div className="details-grid">
                            <div><p><strong>Nombre:</strong> {client.name}</p></div>
                            <div><p><strong>Folio:</strong> {client.folio}</p></div>
                            <div><p><strong>Dirección:</strong> {client.address}</p></div>
                            <div><p><strong>Teléfono:</strong> {client.phone}</p></div>
                        </div>

                        <h2>Detalles del Servicio Contratado</h2>
                        {plan ? (
                             <div className="details-grid">
                                <div><p><strong>Plan:</strong> {plan.name}</p></div>
                                <div><p><strong>Velocidad:</strong> {plan.downloadSpeed} Mbps Bajada / {plan.uploadSpeed} Mbps Subida</p></div>
                                <div><p><strong>Costo Mensual:</strong> {formatCurrency(plan.price)}</p></div>
                             </div>
                        ) : <p>No se encontró el plan.</p>}
                        
                        <h2>Cláusulas del Servicio</h2>
                        <ol className="list-decimal list-inside text-sm space-y-2">
                           {settings.contractClauses.map((clause, index) => (
                               <li key={index}>{clause}</li>
                           ))}
                        </ol>
                        
                        <div className="signatures">
                            <div className="signature-line">
                                <p>{settings.name}</p>
                            </div>
                            <div className="signature-line">
                                <p>{client.name}</p>
                            </div>
                        </div>
                    </div>
                </div>

                <div className="p-4 bg-slate-800/50 border-t border-slate-700 flex flex-wrap justify-end gap-2">
                    <input type="file" accept="image/*" capture="environment" ref={fileInputRef} onChange={handleFileSelect} className="hidden" />
                    <button onClick={() => fileInputRef.current?.click()} className="bg-green-600 hover:bg-green-500 text-white font-bold h-11 px-4 rounded-lg">Subir Contrato Firmado</button>
                    <button onClick={handlePrint} className="bg-blue-600 hover:bg-blue-500 text-white font-bold h-11 px-4 rounded-lg">Imprimir</button>
                    <button onClick={onClose} className="bg-slate-600 hover:bg-slate-500 text-white font-bold h-11 px-4 rounded-lg">Cerrar</button>
                </div>
            </div>
        </div>
    );
};

export default ContractModal;
