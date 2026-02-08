import React from 'react';

interface SystemDataProps {
    onClearMockData: () => void;
}

const SystemData: React.FC<SystemDataProps> = ({ onClearMockData }) => {
    return (
        <div className="animate-fade-in">
            <div className="bg-slate-900/50 p-6 rounded-xl max-w-2xl mx-auto">
                <h2 className="text-xl font-semibold text-cyan-300">Gestión de Datos de Sistema</h2>
                <div className="mt-4 p-4 border border-red-500/50 bg-red-900/20 rounded-lg">
                    <h3 className="font-bold text-red-300">Zona de Peligro</h3>
                    <p className="text-sm text-red-300/90 mt-1">
                        La siguiente acción es destructiva y no se puede deshacer.
                    </p>
                    <button 
                        onClick={onClearMockData}
                        className="mt-4 bg-red-600 hover:bg-red-500 text-white font-bold h-11 px-4 rounded-lg"
                    >
                        Eliminar Datos de Ejemplo
                    </button>
                </div>
            </div>
        </div>
    );
};

export default SystemData;