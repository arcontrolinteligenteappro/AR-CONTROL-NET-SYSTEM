import React, { useState, useRef, useEffect } from 'react';
import { AppStateBackup } from '../types';

interface SystemBackupProps {
    onExport: () => void;
    onImport: (data: AppStateBackup) => void;
    logSystemEvent: (eventType: 'backup_create' | 'backup_restore', description: string, details?: any) => void;
}

const SystemBackup: React.FC<SystemBackupProps> = ({ onExport, onImport, logSystemEvent }) => {
    const [isGoogleConnected, setGoogleConnected] = useState(false);
    const [isAutoBackupEnabled, setAutoBackupEnabled] = useState(false);
    const [backupFrequency, setBackupFrequency] = useState<'daily' | 'weekly'>('weekly');
    const [isCloudBackupEnabled, setCloudBackupEnabled] = useState(false);
    const [lastBackupDate, setLastBackupDate] = useState<string | null>(null);
    const [isReminderEnabled, setIsReminderEnabled] = useState(true);
    
    const fileInputRef = useRef<HTMLInputElement>(null);

    useEffect(() => {
        const storedTimestamp = localStorage.getItem('lastBackupTimestamp');
        if (storedTimestamp) {
            setLastBackupDate(new Date(parseInt(storedTimestamp, 10)).toLocaleString('es-MX'));
        }
        const reminderSetting = localStorage.getItem('exitBackupReminder');
        if (reminderSetting === 'false') {
            setIsReminderEnabled(false);
        }
    }, []);

    const handleReminderToggle = (enabled: boolean) => {
        setIsReminderEnabled(enabled);
        localStorage.setItem('exitBackupReminder', String(enabled));
    };

    const handleFileImport = (event: React.ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];
        if (file) {
            const reader = new FileReader();
            reader.onload = (e) => {
                try {
                    const content = e.target?.result;
                    if (typeof content !== 'string') throw new Error("Invalid file content");
                    
                    const data = JSON.parse(content);
                    // Pre-restore backup offer
                    if (window.confirm("¿Desea crear un respaldo del estado actual del sistema ANTES de restaurar? Se recomienda encarecidamente.")) {
                        onExport();
                    }

                    if (window.confirm("¿Está seguro de que quiere restaurar el sistema desde este respaldo? Esta acción es irreversible y sobreescribirá todos los datos actuales.")) {
                        onImport(data);
                        logSystemEvent('backup_restore', `Sistema restaurado desde el archivo: ${file.name}`);
                    }
                } catch (error) {
                    alert("Error al leer el archivo de respaldo. Asegúrese de que es un archivo .json válido generado por el sistema.");
                    console.error("Import error:", error);
                }
            };
            reader.readAsText(file);
             // Reset file input to allow re-uploading the same file
            if(fileInputRef.current) fileInputRef.current.value = "";
        }
    };
    
    const handleGoogleLogin = () => {
        alert("Redirigiendo a Google para iniciar sesión... (Simulación)");
        setTimeout(() => {
            setGoogleConnected(true);
            alert("¡Conexión con Google Drive exitosa!");
        }, 1500);
    };

    const handleLocalExport = () => {
        onExport();
        setLastBackupDate(new Date().toLocaleString('es-MX'));
    };

    return (
        <div className="animate-fade-in grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="bg-slate-900/50 p-6 rounded-xl space-y-4">
                <h2 className="text-xl font-semibold text-cyan-300">Respaldos y Configuración</h2>
                <div className="p-3 bg-slate-700/50 rounded-lg">
                    <p className="text-sm font-semibold">Último Respaldo Local:</p>
                    <p className="text-cyan-300">{lastBackupDate || 'Nunca'}</p>
                </div>
                 <div className="flex items-center justify-between p-3 bg-slate-700/50 rounded-lg">
                    <label htmlFor="reminder-toggle" className="text-sm font-semibold">Recordatorio al salir</label>
                    <label className="relative inline-flex items-center cursor-pointer">
                        <input id="reminder-toggle" type="checkbox" checked={isReminderEnabled} onChange={(e) => handleReminderToggle(e.target.checked)} className="sr-only peer" />
                        <div className="w-11 h-6 bg-slate-600 rounded-full peer peer-checked:after:translate-x-full after:content-[''] after:absolute after:top-0.5 after:left-[2px] after:bg-white after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-cyan-600"></div>
                    </label>
                 </div>
            </div>

            <div className="bg-slate-900/50 p-6 rounded-xl space-y-4">
                <h2 className="text-xl font-semibold text-cyan-300">Respaldo Local</h2>
                <div>
                    <h3 className="font-semibold">Exportar Respaldo</h3>
                    <p className="text-sm text-slate-400 mb-2">Genera un archivo .json con todos los datos del sistema (clientes, tickets, finanzas, etc.).</p>
                    <button onClick={handleLocalExport} className="bg-blue-600 hover:bg-blue-500 text-white font-bold h-11 px-4 rounded-lg">
                        Exportar a .json
                    </button>
                </div>
                <div>
                    <h3 className="font-semibold">Restaurar desde Respaldo</h3>
                    <p className="text-sm text-slate-400 mb-2">Importa un archivo .json para restaurar el sistema. <strong className="text-red-400">¡Acción irreversible!</strong></p>
                    <input type="file" ref={fileInputRef} onChange={handleFileImport} accept=".json" className="hidden" />
                    <button onClick={() => fileInputRef.current?.click()} className="bg-red-600 hover:bg-red-500 text-white font-bold h-11 px-4 rounded-lg">
                        Importar archivo .json
                    </button>
                </div>
            </div>

            <div className="lg:col-span-2 bg-slate-900/50 p-6 rounded-xl space-y-4">
                 <h2 className="text-xl font-semibold text-cyan-300">Respaldo en la Nube (Google Drive - Simulado)</h2>
                 <div>
                     {!isGoogleConnected ? (
                        <>
                             <p className="text-sm text-slate-400 mb-2">Conecta tu cuenta para guardar y restaurar respaldos desde Google Drive.</p>
                             <button onClick={handleGoogleLogin} className="bg-white hover:bg-gray-200 text-black font-bold h-11 px-4 rounded-lg flex items-center gap-2">
                                <svg className="w-5 h-5" viewBox="0 0 48 48"><path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"></path><path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"></path><path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"></path><path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"></path><path fill="none" d="M0 0h48v48H0z"></path></svg>
                                Iniciar sesión con Google
                            </button>
                        </>
                    ) : (
                        <div className="space-y-4">
                             <p className="text-sm text-green-400 font-bold">✓ Conectado a Google Drive.</p>
                             <div className="flex flex-wrap gap-2">
                                <button onClick={() => alert('Respaldo guardado en Google Drive (Simulado)')} className="bg-sky-600 hover:bg-sky-500 text-white font-semibold h-11 px-3 rounded text-sm">Guardar Respaldo en Drive</button>
                                <button onClick={() => alert('Mostrando respaldos de Drive (Simulado)')} className="bg-slate-600 hover:bg-slate-500 text-white font-semibold h-11 px-3 rounded text-sm">Restaurar desde Drive</button>
                             </div>
                              <div className="pt-4 border-t border-slate-700">
                                <h3 className="font-semibold">Automatización</h3>
                                <div className="flex items-center justify-between mt-2">
                                    <label className="text-sm text-slate-300">Activar respaldos automáticos en Drive</label>
                                    <label className="relative inline-flex items-center cursor-pointer">
                                        <input type="checkbox" checked={isAutoBackupEnabled} onChange={() => setAutoBackupEnabled(p => !p)} className="sr-only peer" />
                                        <div className="w-11 h-6 bg-slate-700 rounded-full peer peer-checked:after:translate-x-full after:content-[''] after:absolute after:top-0.5 after:left-[2px] after:bg-white after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-cyan-600"></div>
                                    </label>
                                </div>
                              </div>
                        </div>
                    )}
                 </div>
            </div>
        </div>
    );
};

export default SystemBackup;