import React from 'react';

interface ExitBackupModalProps {
    onClose: () => void;
    onBackupLocal: () => void;
    onExit: () => void;
}

const ExitBackupModal: React.FC<ExitBackupModalProps> = ({ onClose, onBackupLocal, onExit }) => {
    
    const handleBackupAndClose = () => {
        onBackupLocal();
        onClose();
        // The browser will still show its native "are you sure you want to leave" prompt after this,
        // which is standard behavior and cannot be fully overridden for security reasons.
        // The user just needs to click "Stay" on that native prompt.
        alert("Respaldo generado. Ahora puede cerrar la pestaña de forma segura si lo desea.");
    };

    return (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50 animate-fade-in p-4">
            <div className="bg-slate-800 rounded-xl shadow-2xl w-full max-w-lg p-6 text-center">
                <h2 className="text-2xl font-bold text-yellow-300">⚠️ Respaldo de Seguridad Recomendado</h2>
                <p className="text-slate-300 mt-4">
                    No has realizado un respaldo en las últimas 24 horas. Para proteger tus datos, te recomendamos crear uno antes de salir.
                </p>

                <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <button 
                        onClick={handleBackupAndClose} 
                        className="w-full bg-cyan-600 hover:bg-cyan-500 text-white font-bold h-11 px-4 rounded-lg transition"
                    >
                        Respaldar ahora (Local)
                    </button>
                    <button 
                        onClick={() => alert('Función de respaldo en Google Drive (Simulado) ejecutada.')} 
                        className="w-full bg-sky-600 hover:bg-sky-500 text-white font-bold h-11 px-4 rounded-lg transition"
                    >
                        Respaldar en Google Drive
                    </button>
                     <button 
                        onClick={onExit} 
                        className="w-full bg-red-700 hover:bg-red-600 text-white font-bold h-11 px-4 rounded-lg transition sm:col-span-2"
                    >
                        Salir sin respaldar
                    </button>
                </div>
                
                 <button 
                    onClick={onClose} 
                    className="mt-4 text-slate-400 hover:text-white transition text-sm"
                >
                    Cancelar y seguir trabajando
                </button>
            </div>
        </div>
    );
};

export default ExitBackupModal;