
import React, { useState } from 'react';
import { CompanySettings, Promotion } from '../types';
import { processLogoImage } from '../utils';
import { getAiAnalysis } from '../services/geminiService';
import { InformationCircleIcon, PrinterIcon, TagIcon, ClipboardDocumentListIcon, SparklesIcon, TrashIcon } from './icons/Icons';

interface SettingsProps {
    settings: CompanySettings;
    onSave: (settings: CompanySettings) => void;
}

type SettingsTab = 'textos' | 'promos' | 'contrato';

const Settings: React.FC<SettingsProps> = ({ settings, onSave }) => {
    const [formData, setFormData] = useState<CompanySettings>(settings);
    const [activeTab, setActiveTab] = useState<SettingsTab>('textos');
    const [newPromo, setNewPromo] = useState({ code: '', description: '', discountPercentage: 10 });
    const [newClause, setNewClause] = useState("");
    const [isAiLoading, setIsAiLoading] = useState(false);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleLogoChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            try {
                const processedLogo = await processLogoImage(file, 200, 100);
                setFormData(prev => ({ ...prev, logo: processedLogo }));
            } catch (error) {
                console.error("Error processing logo:", error);
                alert("Hubo un error al procesar el logo. Por favor, intente con otra imagen.");
            }
        }
    };

    const handleAddPromo = () => {
        if (!newPromo.code || !newPromo.description) return;
        const promoToAdd: Promotion = { ...newPromo, id: `promo-${Date.now()}` };
        setFormData(prev => ({...prev, promotions: [...prev.promotions, promoToAdd]}));
        setNewPromo({ code: '', description: '', discountPercentage: 10 });
    };

    const handleDeletePromo = (promoId: string) => {
        setFormData(prev => ({...prev, promotions: prev.promotions.filter(p => p.id !== promoId)}));
    };

    const handleClauseChange = (index: number, value: string) => {
        const updatedClauses = [...formData.contractClauses];
        updatedClauses[index] = value;
        setFormData(prev => ({ ...prev, contractClauses: updatedClauses }));
    };

    const handleAddClause = () => {
        if (!newClause.trim()) return;
        setFormData(prev => ({ ...prev, contractClauses: [...prev.contractClauses, newClause] }));
        setNewClause("");
    };

    const handleDeleteClause = (index: number) => {
        setFormData(prev => ({ ...prev, contractClauses: prev.contractClauses.filter((_, i) => i !== index) }));
    };
    
    const handleGenerateInstructions = async () => {
        setIsAiLoading(true);
        const prompt = `Basado en la configuración de un Hotspot de MikroTik, genera un texto corto y amigable para las "Instrucciones de Conexión" de un ticket de venta de internet por tiempo. El nombre de la red (SSID) es "${formData.name} WiFi". El texto debe guiar al usuario a conectarse a la red WiFi y luego ingresar el usuario y contraseña que se le proporcionó en la ficha.`;
        try {
            const instructions = await getAiAnalysis(prompt);
            const cleanInstructions = instructions.replace(/[*_`#]/g, '').trim();
            setFormData(prev => ({ ...prev, hourlyInstructions: cleanInstructions }));
        } catch (error) {
            console.error("AI generation failed:", error);
            alert("No se pudieron generar las instrucciones.");
        } finally {
            setIsAiLoading(false);
        }
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        onSave(formData);
    };

    const tabItems: { id: SettingsTab; label: string; icon: React.ReactNode }[] = [
        { id: 'textos', label: 'Textos y Tickets', icon: <PrinterIcon className="h-5 w-5 mr-2" /> },
        { id: 'promos', label: 'Promociones', icon: <TagIcon className="h-5 w-5 mr-2" /> },
        { id: 'contrato', label: 'Contrato', icon: <ClipboardDocumentListIcon className="h-5 w-5 mr-2" /> },
    ];

    const renderTabContent = () => {
        switch (activeTab) {
            case 'textos':
                 return (
                    <div className="space-y-4 animate-fade-in">
                        <h2 className="text-xl font-semibold text-cyan-300 border-b border-slate-700 pb-2">Textos para Tickets y Recibos</h2>
                        <div>
                            <label className="block text-sm font-medium text-slate-300">Instrucciones para Pago Mensual</label>
                            <textarea name="monthlyInstructions" value={formData.monthlyInstructions} onChange={handleChange} rows={3} className="mt-1 w-full bg-slate-900 p-2 rounded border border-slate-700" placeholder="Ej: Pague en OXXO con la referencia..." />
                        </div>
                        <div>
                            <div className="flex justify-between items-center">
                                <label htmlFor="hourlyInstructions" className="block text-sm font-medium text-slate-300">Instrucciones para Conexión por Ficha</label>
                                <button type="button" onClick={handleGenerateInstructions} disabled={isAiLoading} className="bg-sky-600 hover:bg-sky-500 text-white text-xs font-semibold py-1 px-2 rounded-lg disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-1">
                                    <SparklesIcon className="h-4 w-4" /> {isAiLoading ? 'Generando...' : 'Generar con IA'}
                                </button>
                            </div>
                            <textarea name="hourlyInstructions" value={formData.hourlyInstructions} onChange={handleChange} rows={3} className="mt-1 w-full bg-slate-900 p-2 rounded border border-slate-700" placeholder="Ej: Conéctese a la red 'MiWifi' e ingrese..." />
                        </div>
                    </div>
                );
            case 'promos':
                return (
                     <div className="space-y-4 animate-fade-in">
                        <h2 className="text-xl font-semibold text-cyan-300 border-b border-slate-700 pb-2">Gestión de Promociones</h2>
                        <div className="space-y-2 mt-2 max-h-60 overflow-y-auto pr-2">
                            {formData.promotions.map(promo => (
                                <div key={promo.id} className="flex justify-between items-center bg-slate-900/50 p-2 rounded">
                                    <p className="text-sm font-mono">"{promo.code}" <span className="font-sans text-slate-400">- {promo.description} ({promo.discountPercentage}%)</span></p>
                                    <button type="button" onClick={() => handleDeletePromo(promo.id)} className="text-red-500 hover:text-red-400"><TrashIcon className="h-4 w-4" /></button>
                                </div>
                            ))}
                            {formData.promotions.length === 0 && <p className="text-sm text-slate-500 text-center py-4">No hay promociones activas.</p>}
                        </div>
                        <div className="p-3 bg-slate-700/50 rounded-lg flex flex-col sm:flex-row gap-2 mt-2 border border-slate-600">
                            <input value={newPromo.code} onChange={e => setNewPromo({...newPromo, code: e.target.value})} placeholder="Código" className="sm:w-1/3 bg-slate-900 p-1 rounded h-9" />
                            <input value={newPromo.description} onChange={e => setNewPromo({...newPromo, description: e.target.value})} placeholder="Descripción" className="flex-grow bg-slate-900 p-1 rounded h-9" />
                            <input type="number" value={newPromo.discountPercentage} onChange={e => setNewPromo({...newPromo, discountPercentage: Number(e.target.value)})} placeholder="%" className="w-20 bg-slate-900 p-1 rounded h-9" />
                            <button type="button" onClick={handleAddPromo} className="bg-sky-600 hover:bg-sky-500 text-white font-bold px-3 rounded h-9">Añadir</button>
                        </div>
                    </div>
                );
            case 'contrato':
                return (
                    <div className="space-y-4 animate-fade-in">
                        <h2 className="text-xl font-semibold text-cyan-300 border-b border-slate-700 pb-2">Cláusulas del Contrato</h2>
                         <div className="space-y-2 mt-4 max-h-96 overflow-y-auto pr-2">
                            {formData.contractClauses.map((clause, index) => (
                                <div key={index} className="flex items-start gap-2">
                                    <textarea value={clause} onChange={e => handleClauseChange(index, e.target.value)} rows={3} className="flex-grow bg-slate-900 p-2 rounded border border-slate-700 text-sm" />
                                    <button type="button" onClick={() => handleDeleteClause(index)} className="bg-red-600 hover:bg-red-500 text-white font-bold h-9 w-9 rounded-lg flex-shrink-0"><TrashIcon className="h-4 w-4 mx-auto" /></button>
                                </div>
                            ))}
                        </div>
                        <div className="flex items-center gap-2 mt-4 p-3 bg-slate-700/50 rounded-lg border border-slate-600">
                            <textarea value={newClause} onChange={e => setNewClause(e.target.value)} placeholder="Escribir nueva cláusula..." rows={2} className="flex-grow bg-slate-900 p-2 rounded border border-slate-700" />
                            <button type="button" onClick={handleAddClause} className="bg-green-600 hover:bg-green-500 text-white font-bold h-9 px-3 rounded-lg self-end">Añadir</button>
                        </div>
                    </div>
                );
            default:
                return null;
        }
    };

    return (
        <div className="animate-fade-in">
            <h1 className="text-3xl font-bold text-slate-100 mb-6">Configuración</h1>
            <form onSubmit={handleSubmit} className="bg-slate-800/50 rounded-xl shadow-lg max-w-4xl mx-auto">
                {/* Fixed, always-visible company data section */}
                <div className="p-4 sm:p-6 space-y-4">
                    <h2 className="text-xl font-semibold text-cyan-300 border-b border-slate-700 pb-2 flex items-center gap-2">
                        <InformationCircleIcon className="h-6 w-6" /> Empresa / Datos del Negocio
                    </h2>
                    <div>
                        <label htmlFor="logo" className="block text-sm font-medium text-slate-300">Logo de la Empresa</label>
                        <div className="mt-2 flex items-center space-x-4">
                            {formData.logo && <img src={formData.logo} alt="Logo Preview" className="h-16 w-auto object-contain rounded-md bg-white p-1" />}
                            <input id="logo" name="logo" type="file" onChange={handleLogoChange} accept="image/*" className="block w-full text-sm text-slate-400 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-cyan-500/20 file:text-cyan-300 hover:file:bg-cyan-500/30" />
                        </div>
                    </div>
                    <input type="text" name="name" value={formData.name} onChange={handleChange} required placeholder="Nombre de la Empresa" className="w-full bg-slate-900 p-2 rounded border border-slate-700 h-11" />
                    <textarea name="slogan" value={formData.slogan} onChange={handleChange} rows={2} placeholder="Slogan (Aparece en pie de página de tickets)" className="w-full bg-slate-900 p-2 rounded border border-slate-700" />
                    <input type="text" name="address" value={formData.address} onChange={handleChange} required placeholder="Dirección" className="w-full bg-slate-900 p-2 rounded border border-slate-700 h-11" />
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <input type="tel" name="phone" value={formData.phone} onChange={handleChange} required placeholder="Teléfono" className="w-full bg-slate-900 p-2 rounded border border-slate-700 h-11" />
                        <input type="email" name="email" value={formData.email} onChange={handleChange} required placeholder="Email de Contacto" className="w-full bg-slate-900 p-2 rounded border border-slate-700 h-11" />
                    </div>
                </div>

                {/* Tabbed interface for other settings */}
                <div className="border-t border-slate-700">
                    <nav className="flex flex-wrap -mb-px px-4">
                        {tabItems.map(tab => (
                            <button
                                key={tab.id}
                                type="button"
                                onClick={() => setActiveTab(tab.id)}
                                className={`inline-flex items-center justify-center whitespace-nowrap px-4 py-3 border-b-2 font-medium text-sm transition-colors ${
                                    activeTab === tab.id
                                        ? 'border-cyan-400 text-cyan-300'
                                        : 'border-transparent text-slate-400 hover:text-white hover:border-slate-500'
                                }`}
                            >
                                {tab.icon} {tab.label}
                            </button>
                        ))}
                    </nav>
                </div>

                <div className="p-4 sm:p-6">
                    {renderTabContent()}
                </div>

                <div className="mt-4 p-4 bg-slate-900/40 border-t border-slate-700 flex justify-end rounded-b-xl">
                    <button type="submit" className="bg-cyan-600 hover:bg-cyan-500 text-white font-bold h-11 px-6 rounded-lg transition-transform transform hover:scale-105">
                        Guardar Cambios
                    </button>
                </div>
            </form>
        </div>
    );
};

export default Settings;
