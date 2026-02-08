import React, { useState, useEffect } from 'react';
import { useNetwork } from '../context/MikroTikContext';
import { ConnectionStatus } from '../types';

interface StartControlWizardProps {
    onClose: () => void;
}

const tests = [
    { id: 'provider_starlink', name: 'Conexión con Gateway Starlink', component: 'starlink' },
    { id: 'provider_fiber', name: 'Conexión con Proveedor de Fibra', component: 'starlink' },
    { id: 'core_mikrotik_handshake', name: 'Handshake con Router Core (MikroTik)', component: 'mikrotik' },
    { id: 'core_mikrotik_pppoe', name: 'Verificación de Secretos PPPoE (MikroTik)', component: 'mikrotik' },
    { id: 'dist_ubiquiti', name: 'Enlace con UniFi Controller (Ubiquiti)', component: 'ubiquiti' },
    { id: 'dist_cisco', name: 'Respuesta de Switch Core (Cisco)', component: 'ubiquiti' },
    { id: 'dist_meraki', name: 'Sincronización con Meraki Cloud', component: 'ubiquiti' },
] as const;


type TestStatus = 'pending' | 'running' | 'success' | 'fail';

const StartControlWizard: React.FC<StartControlWizardProps> = ({ onClose }) => {
    const { updateComponentStatus, resetNetworkStatus } = useNetwork();
    const [testResults, setTestResults] = useState<Record<string, { status: TestStatus, log: string }>>(
        Object.fromEntries(tests.map(t => [t.id, { status: 'pending', log: '' }]))
    );
    const [isRunning, setIsRunning] = useState(false);
    
    useEffect(() => {
        resetNetworkStatus();
    }, [resetNetworkStatus]);

    const runTest = async (testId: (typeof tests)[number]['id'], component: 'starlink' | 'mikrotik' | 'ubiquiti') => {
        // TODO: IMPLEMENTACIÓN REAL: Reemplazar Math.random() con llamadas reales
        // (e.g., 'fetch' a un endpoint de backend que ejecute ping, o una librería de cliente para las APIs de red).
        // Cada test debe ejecutar una acción específica:
        // - 'provider_starlink': Ping a 8.8.8.8 o a un host conocido de Starlink.
        // - 'core_mikrotik_handshake': Intentar conectar a la API de MikroTik.
        // - 'dist_ubiquiti': Intentar conectar a la API de UISP/UniFi.
        // Los demás tests simularían verificaciones de configuración interna sobre esas conexiones.
        setTestResults(prev => ({ ...prev, [testId]: { status: 'running', log: 'Ejecutando...' } }));
        updateComponentStatus(component, ConnectionStatus.CONNECTING);
        await new Promise(resolve => setTimeout(resolve, 600 + Math.random() * 400));
        
        const success = Math.random() > 0.15;
        
        if (success) {
            setTestResults(prev => ({ ...prev, [testId]: { status: 'success', log: 'Éxito' } }));
            // Only set final component status to CONNECTED if it's one of the main components
            if (['provider_starlink', 'core_mikrotik_handshake', 'dist_ubiquiti'].includes(testId)) {
                updateComponentStatus(component, ConnectionStatus.CONNECTED);
            }
            return true;
        } else {
            setTestResults(prev => ({ ...prev, [testId]: { status: 'fail', log: 'Error: No Responde' } }));
            updateComponentStatus(component, ConnectionStatus.ERROR);
            return false;
        }
    };

    const handleRunTests = async () => {
        setIsRunning(true);
        resetNetworkStatus();
        
        let allTestsPassed = true;
        for (const testInfo of tests) {
            const passed = await runTest(testInfo.id, testInfo.component);
            if (!passed) {
                // If a primary component fails, stop tests for that component group
                 if (['provider_starlink', 'core_mikrotik_handshake', 'dist_ubiquiti'].includes(testInfo.id)) {
                    allTestsPassed = false;
                    break;
                 }
            }
        }
        
        if (allTestsPassed) {
             setTimeout(onClose, 1500);
        }
        setIsRunning(false);
    };

    const getStatusIndicator = (status: TestStatus) => {
        switch (status) {
            case 'running': return <div className="w-4 h-4 rounded-full bg-yellow-500 animate-pulse"></div>;
            case 'success': return <div className="w-4 h-4 text-green-400 font-bold">✓</div>;
            case 'fail': return <div className="w-4 h-4 text-red-400 font-bold">✗</div>;
            default: return <div className="w-4 h-4 rounded-full bg-slate-600"></div>;
        }
    };

    return (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50 animate-fade-in p-4">
            <div className="bg-slate-800 rounded-xl shadow-2xl w-full max-w-2xl max-h-[95vh] overflow-y-auto p-8">
                <h1 className="text-2xl font-bold text-cyan-300 mb-2">Wizard de Diagnóstico de Red</h1>
                <p className="text-slate-400 mb-6">Ejecutando pruebas de conexión y configuración con la infraestructura de red.</p>
                
                <div className="p-4 mb-6 bg-sky-900/50 border border-sky-700 rounded-lg">
                    <h3 className="font-bold text-sky-300">💡 Consejo de Integración Real</h3>
                    <p className="text-sm text-sky-300/90 mt-1">Para un control 100% real de las fichas por tiempo, integra este sistema con el **Hotspot de MikroTik**. AR Control puede generar usuarios y contraseñas que se aplican a perfiles de velocidad y tiempo en tu router, permitiendo cortes automáticos y monitoreo de sesión real.</p>
                </div>

                <div className="space-y-3 bg-slate-900/50 p-4 rounded-lg font-mono text-sm">
                    {tests.map(test => (
                        <div key={test.id} className="flex items-center justify-between">
                            <div className="flex items-center space-x-3">
                                {getStatusIndicator(testResults[test.id].status)}
                                <span className={testResults[test.id].status === 'fail' ? 'text-red-400' : ''}>{test.name}</span>
                            </div>
                            <span className="text-slate-500">{testResults[test.id].log}</span>
                        </div>
                    ))}
                </div>

                <div className="mt-6 flex justify-end space-x-3">
                    <button onClick={onClose} disabled={isRunning} className="bg-slate-600 hover:bg-slate-500 text-white font-bold h-11 px-4 rounded-lg disabled:opacity-50">Cerrar</button>
                    <button onClick={handleRunTests} disabled={isRunning} className="bg-cyan-600 hover:bg-cyan-500 text-white font-bold h-11 px-4 rounded-lg disabled:opacity-50">
                        {isRunning ? 'Ejecutando...' : 'Iniciar Pruebas'}
                    </button>
                </div>
            </div>
        </div>
    );
};

export default StartControlWizard;