import React, { useRef, useState } from 'react';
import { VoucherData, CompanySettings } from '../types';
import { formatCurrency } from '../utils';
import { PrinterIcon, ShareIcon, ChevronDownIcon } from './icons/Icons';
import html2canvas from 'html2canvas';
import jsPDF from 'jspdf';

interface VoucherModalProps {
    voucher: VoucherData;
    settings: CompanySettings;
    onClose: () => void;
}

const VoucherModal: React.FC<VoucherModalProps> = ({ voucher, settings, onClose }) => {
    const [format, setFormat] = useState<'ticket' | 'document'>(voucher.format);
    const [isDownloadMenuOpen, setDownloadMenuOpen] = useState(false);
    const voucherRef = useRef<HTMLDivElement>(null);

    const { transaction, credentials, timeBasedPlan, client, monthlyPlan, cashierName, monthsPaid } = voucher;

    const handlePrint = () => {
        const printWindow = window.open('', '_blank');
        if (printWindow && voucherRef.current) {
            const voucherHTML = voucherRef.current.innerHTML;
            const commonStyles = `
                body { margin: 0; }
                .text-red-500 { color: #ef4444 !important; } .line-through { text-decoration: line-through !important; }
                .font-bold { font-weight: bold !important; }
            `;
            const ticketStyles = `
                @page { size: 58mm 150mm; margin: 0; }
                body { font-family: 'Courier New', monospace; margin: 0; padding: 5px; color: #000; background: #fff; font-size: 10px; width: 58mm; }
                .ticket-receipt { max-width: 58mm; box-sizing: border-box; text-align: center; } 
                .ticket-receipt p, .ticket-receipt div { margin: 1px 0; }
                .logo { max-width: 120px; max-height: 40px; object-fit: contain; margin: 0 auto 5px auto; }
                h1 { font-size: 1.1em; margin: 0; } hr { border: none; border-top: 1px dashed #000; margin: 5px 0; }
                .credentials { margin: 8px 0; } .credentials p { margin: 2px 0; } .credentials span { font-weight: bold; font-size: 1.2em; letter-spacing: 2px; }
                .instructions { text-align: left; font-size: 0.9em; white-space: pre-wrap; word-wrap: break-word; }
                .dev-footer { font-size: 8px; margin-top: 8px; text-align: center; color: #555; word-wrap: break-word; }
            `;
            const documentStyles = `
                @page { size: A4; margin: 20mm; }
                body { font-family: sans-serif; margin: 0; padding: 20px; color: #000; background: #fff; font-size: 14px; }
                .receipt { max-width: 800px; margin: 0 auto; } .header { display: flex; justify-content: space-between; align-items: flex-start; border-bottom: 1px solid #ccc; padding-bottom: 15px; margin-bottom: 20px; }
                .logo { max-height: 60px; object-fit: contain; } 
                h1 { font-size: 2em; } h2 { font-size: 1.5em; } .details-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; margin: 20px 0; }
                .details p { display: flex; justify-content: space-between; padding: 8px 0; border-bottom: 1px solid #eee; }
                .footer { margin-top: 20px; font-size: 0.8em; color: #555; text-align: center; white-space: pre-wrap; word-wrap: break-word; }
                .dev-footer { font-size: 0.7em; margin-top: 20px; text-align: center; color: #777; }
            `;
            const styles = format === 'ticket' ? ticketStyles : documentStyles;
            const title = transaction.folio ? `Comprobante ${transaction.folio}` : 'Comprobante';
            printWindow.document.write(`<html><head><title>${title}</title><style>${commonStyles} ${styles}</style></head><body><div class="${format === 'ticket' ? 'ticket-receipt' : 'receipt'}">${voucherHTML}</div></body></html>`);
            printWindow.document.close();
            printWindow.focus();
            printWindow.print();
        }
    };

    const handleDownload = async (as: 'pdf' | 'png') => {
        if (!voucherRef.current) return;
        setDownloadMenuOpen(false);

        const canvas = await html2canvas(voucherRef.current, { backgroundColor: '#ffffff', scale: 2 });
        const fileName = `comprobante-${transaction.folio || Date.now()}`;

        if (as === 'png') {
            const image = canvas.toDataURL('image/png');
            const link = document.createElement('a');
            link.href = image;
            link.download = `${fileName}.png`;
            link.click();
        } else { // PDF
            const imgData = canvas.toDataURL('image/png');
            const pdf = new jsPDF({
                orientation: format === 'ticket' ? 'portrait' : 'p',
                unit: 'mm',
                format: format === 'ticket' ? [58, 150] : 'a4'
            });
            const pdfWidth = pdf.internal.pageSize.getWidth();
            const pdfHeight = (canvas.height * pdfWidth) / canvas.width;
            
            if (format === 'ticket' && pdfHeight > pdf.internal.pageSize.getHeight()) {
                 const newPdf = new jsPDF({ orientation: 'portrait', unit: 'mm', format: [58, pdfHeight + 10] });
                 newPdf.addImage(imgData, 'PNG', 0, 0, pdfWidth, pdfHeight);
                 newPdf.save(`${fileName}.pdf`);
            } else {
                 pdf.addImage(imgData, 'PNG', 0, 0, pdfWidth, pdfHeight > pdf.internal.pageSize.getHeight() ? pdf.internal.pageSize.getHeight() : pdfHeight);
                 pdf.save(`${fileName}.pdf`);
            }
        }
    };
    
    const handleShare = async () => {
        let shareText = '';
        if (format === 'ticket' && timeBasedPlan && credentials) {
            shareText = `*${settings.name} - Ficha de Internet*\n\nFolio: *${transaction.folio}*\nPlan: *${timeBasedPlan.name}*\nPrecio: *${formatCurrency(timeBasedPlan.price)}*\n\nAquí están tus credenciales de acceso:\nUsuario: \`${credentials.user}\`\nContraseña: \`${credentials.pass}\`\n\n*Instrucciones:*\n${settings.hourlyInstructions}\n\n¡Gracias por su compra!\n--\nAR Control Net System`;
        } else {
            const newDueDate = new Date();
            newDueDate.setMonth(newDueDate.getMonth() + (monthsPaid || 1));
            const typeText = transaction.type === 'income' ? (transaction.category === 'Pago Mensualidad' ? 'Pago de Mensualidad' : 'Ingreso') : 'Gasto';
            
            shareText = `*Comprobante de ${typeText} - ${settings.name}*\n\n`;
            if (client) shareText += `Cliente: *${client.name}*\n`;
            if (transaction.folio) shareText += `Folio: *${transaction.folio}*\n`;
            if (monthlyPlan) shareText += `Plan: ${monthlyPlan.name}\n`;
            
            shareText += `\nTotal: *${formatCurrency(transaction.amount)}*\n`;
            if (transaction.method) shareText += `Método: ${transaction.method.charAt(0).toUpperCase() + transaction.method.slice(1)}\n`;
            shareText += `Fecha: ${new Date(transaction.date).toLocaleDateString('es-MX')}\n`;

            if (transaction.category === 'Pago Mensualidad') {
                 shareText += `Mes(es) Pagado(s): ${monthsPaid || 1}\n`;
                 shareText += `\n*Nueva Fecha de Corte: ${newDueDate.toLocaleDateString('es-MX')}*\n\n${settings.monthlyInstructions}\n`;
            }

            shareText += `\n${settings.slogan || 'Movimiento registrado con éxito.'}\n--\nAR Control Net System`;
        }
        
        shareText = shareText.trim().replace(/^\s*\n/gm, '');

        if (navigator.share) {
            try {
                await navigator.share({ title: `Comprobante ${transaction.folio}`, text: shareText });
            } catch (error) { console.error('Error sharing:', error); }
        } else {
            navigator.clipboard.writeText(shareText);
            alert('Resumen del comprobante copiado al portapapeles.');
        }
    };
    
    const TicketView = () => {
        if (!timeBasedPlan || !credentials) return null;
        const expirationDate = new Date(new Date(transaction.date).getTime() + timeBasedPlan.duration * 60000);

        return (
            <div ref={voucherRef} className="ticket-receipt bg-white text-black p-2 rounded font-mono text-[10px] text-center max-w-[58mm] mx-auto">
                {settings.logo && <img src={settings.logo} alt="Logo" className="logo max-h-10 mx-auto mb-1" />}
                <h1 className="font-bold text-sm">{settings.name}</h1>
                <p>{settings.phone}</p>
                <p className="whitespace-pre-wrap break-words">{settings.address}</p>
                <hr />
                <p><strong>Folio:</strong> {transaction.folio}</p>
                <p><strong>Fecha:</strong> {new Date(transaction.date).toLocaleString('es-MX')}</p>
                <p><strong>Atendió:</strong> {cashierName || 'Admin'}</p>
                <hr />
                <p><strong>Tipo:</strong> Ficha de Internet por Tiempo</p>
                <p><strong>Tiempo:</strong> {timeBasedPlan.name}</p>
                <p><strong>Precio:</strong> {formatCurrency(transaction.amount)}</p>
                <hr />
                <div className="credentials"><p>Usuario:</p><span className="font-bold text-base tracking-widest">{credentials.user}</span><p className="mt-1">Contraseña:</p><span className="font-bold text-base tracking-widest">{credentials.pass}</span></div>
                <p><strong>Expira:</strong> {expirationDate.toLocaleString('es-MX')}</p>
                <hr />
                <div className="instructions text-left"><p className="font-bold">Instrucciones:</p><p>{settings.hourlyInstructions}</p></div>
                <hr />
                <p className="font-semibold italic">"{settings.slogan}"</p>
                <div className="dev-footer text-[8px] mt-2 text-gray-600 break-words"><p>AR Control Net System — Elaborado por ChrisRey91 — www.arcontrolinteligente.com</p></div>
            </div>
        );
    };

    const DocumentView = () => {
        const typeLabel = transaction.type === 'income' ? 'INGRESO' : 'GASTO';
        const amountColor = transaction.type === 'income' ? 'text-green-500' : 'text-red-500';
        const newDueDate = new Date();
        newDueDate.setMonth(newDueDate.getMonth() + (monthsPaid || 1));

        return (
             <div ref={voucherRef} className="receipt bg-white text-black p-6 rounded-lg font-sans text-sm text-left shadow-lg border">
                <div className="header flex justify-between items-start pb-4 mb-4 border-b">
                    <div>
                        {settings.logo && <img src={settings.logo} alt="Logo" className="logo max-h-16 object-contain" />}
                        <h1 className="font-bold text-2xl mt-2">{settings.name}</h1>
                        <p>{settings.address}</p>
                        <p>Tel: {settings.phone} / Email: {settings.email}</p>
                    </div>
                    <div className="text-right">
                        <h2 className="font-bold text-xl">COMPROBANTE DE {typeLabel}</h2>
                        <p><strong>Folio:</strong> {transaction.folio}</p>
                        <p><strong>Fecha:</strong> {new Date(transaction.date).toLocaleDateString('es-MX')}</p>
                    </div>
                </div>
                 {(client || monthlyPlan) && (
                    <div className="details-grid grid grid-cols-1 sm:grid-cols-2 gap-4 my-6">
                        {client && <div><h3 className="font-bold pb-1 border-b">Recibo Para:</h3><p>{client.name}</p><p>Folio: {client.folio}</p></div>}
                        {monthlyPlan && <div><h3 className="font-bold pb-1 border-b">Detalles del Servicio:</h3><p>Plan: {monthlyPlan.name}</p>{monthsPaid && <p>Mes(es) Pagado(s): {monthsPaid}</p>}<p>Próximo Pago: {newDueDate.toLocaleDateString('es-MX')}</p></div>}
                    </div>
                 )}
                <div className="details w-full mt-4">
                    <p className="flex justify-between py-2 border-b"><span>Descripción:</span> <span>{transaction.description}</span></p>
                    <p className={`flex justify-between py-2 text-lg font-bold ${amountColor}`}><span>TOTAL:</span> <span>{formatCurrency(transaction.amount)}</span></p>
                    {transaction.method && <p className="flex justify-between py-2 border-t"><span>Método de Pago:</span> <span>{transaction.method.charAt(0).toUpperCase() + transaction.method.slice(1)}</span></p>}
                </div>
                 <div className="footer mt-6 text-center text-xs">
                    <p className="font-bold italic">"{settings.slogan || 'Movimiento registrado exitosamente.'}"</p>
                    {transaction.category === 'Pago Mensualidad' && <p>{settings.monthlyInstructions}</p>}
                 </div>
                 <div className="dev-footer text-center text-[10px] mt-4 text-gray-500"><p>AR Control Net System — Elaborado por ChrisRey91 — www.arcontrolinteligente.com</p></div>
            </div>
        );
    };
    
    return (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50 animate-fade-in p-2 sm:p-4">
            <div className={`bg-slate-800 rounded-xl shadow-2xl w-full ${format === 'ticket' ? 'max-w-xs' : 'max-w-2xl'} max-h-[95vh] flex flex-col`}>
                 <div className="p-2 bg-slate-900/50 flex justify-center border-b border-slate-700">
                    <div className="bg-slate-700 p-1 rounded-lg flex">
                        <button onClick={() => setFormat('ticket')} className={`px-3 py-1 text-xs rounded ${format === 'ticket' ? 'bg-cyan-600' : ''}`}>Ticket 58mm</button>
                        <button onClick={() => setFormat('document')} className={`px-3 py-1 text-xs rounded ${format === 'document' ? 'bg-cyan-600' : ''}`}>Documento</button>
                    </div>
                </div>
                <div className="p-4 flex-grow overflow-y-auto">
                    {format === 'ticket' ? <TicketView /> : <DocumentView />}
                </div>
                 <div className="p-4 bg-slate-900/50 border-t border-slate-700 flex flex-wrap justify-end gap-2">
                    <button onClick={handlePrint} className="flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-500 text-white font-bold h-11 px-4 rounded-lg transition"><PrinterIcon className="h-5 w-5"/> Imprimir</button>
                    <button onClick={handleShare} className="flex items-center justify-center gap-2 bg-green-600 hover:bg-green-500 text-white font-bold h-11 px-4 rounded-lg transition"><ShareIcon /> Compartir</button>
                    <div className="relative">
                        <button onClick={() => setDownloadMenuOpen(prev => !prev)} className="flex items-center justify-center gap-2 bg-purple-600 hover:bg-purple-500 text-white font-bold h-11 px-4 rounded-lg transition">
                            Descargar <ChevronDownIcon className={`w-4 h-4 transition-transform ${isDownloadMenuOpen ? 'rotate-180' : ''}`} />
                        </button>
                        {isDownloadMenuOpen && (
                            <div className="absolute bottom-full right-0 mb-2 w-40 bg-slate-700 rounded-lg shadow-xl py-1">
                                <button onClick={() => handleDownload('pdf')} className="w-full text-left px-3 py-2 text-sm hover:bg-slate-600">Como PDF</button>
                                <button onClick={() => handleDownload('png')} className="w-full text-left px-3 py-2 text-sm hover:bg-slate-600">Como Imagen (PNG)</button>
                            </div>
                        )}
                    </div>
                    <button onClick={onClose} className="bg-slate-600 hover:bg-slate-500 text-white font-bold h-11 px-4 rounded-lg transition">Cerrar</button>
                </div>
            </div>
        </div>
    );
};

export default VoucherModal;