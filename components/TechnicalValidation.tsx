
import React, { useState } from 'react';
import { ValidationData } from '../types';

interface TechnicalValidationProps {
    clientIp: string;
    onComplete: (data: ValidationData) => void;
}

type TestStatus = 'pending' | 'running' | 'success' | 'fail';
type Step = 'ping' | 'latency' | 'packetLoss' | 'signal' | 'throughput';

const steps: { id: Step, name: string }[] = [
    { id: 'ping', name: 'Ejecutando Ping ICMP' },
    { id: 'latency', name: 'Midiendo Latencia' },
    { id: 'packetLoss', name: 'Verificando Pérdida de Paquetes' },
    { id: 'signal', name: 'Consultando Señal de Antena (dBi)' },
    { id: 'throughput', name: 'Midiendo Throughput (TX/RX)' },
];

const TechnicalValidation: React.FC<TechnicalValidationProps> = ({ clientIp, onComplete }) => {
    const [isRunning, setIsRunning] = useState(false);
    const [results, setResults] = useState<Partial<Record<Step, { status: TestStatus, value: string }>>>({});
    const [finalData, setFinalData] = useState<ValidationData | null>(null);

    const runTest = async () => {
        setIsRunning(true);
        setResults({});
        setFinalData(null);
        
        const data: Partial<ValidationData> = {};

        // 1. Ping
        setResults(prev => ({ ...prev, ping: { status: 'running', value: '...' } }));
        await new Promise(r => setTimeout(r, 700));
        const pingSuccess = Math.random() > 0.1;
        data.pingStatus = pingSuccess ? 'success' : 'fail';
        setResults(prev => ({ ...prev, ping: { status: pingSuccess ? 'success' : 'fail', value: pingSuccess ? 'OK' : 'Fallido' } }));
        
        if (!pingSuccess) {
            const final: ValidationData = {
                pingStatus: 'fail', latency: 0, packetLoss: 100, signal: 0, txRate: 0, rxRate: 0,
                finalState: 'critical', summary: 'Cliente sin respuesta. Posible caída de enlace o equipo apagado.'
            };
            setFinalData(final);
            onComplete(final);
            setIsRunning(false);
            return;
        }

        // 2. Latency
        setResults(prev => ({ ...prev, latency: { status: 'running', value: '...' } }));
        await new Promise(r => setTimeout(r, 500));
        data.latency = Math.floor(Math.random() * 80) + 10; // 10-90ms
        setResults(prev => ({ ...prev, latency: { status: 'success', value: `${data.latency} ms` } }));

        // 3. Packet Loss
        setResults(prev => ({ ...prev, packetLoss: { status: 'running', value: '...' } }));
        await new Promise(r => setTimeout(r, 600));
        data.packetLoss = Math.random() > 0.9 ? Math.floor(Math.random() * 5) + 1 : 0; // 0% loss most of the time
        setResults(prev => ({ ...prev, packetLoss: { status: data.packetLoss! > 5 ? 'fail' : 'success', value: `${data.packetLoss}%` } }));

        // 4. Signal
        setResults(prev => ({ ...prev, signal: { status: 'running', value: '...' } }));
        await new Promise(r => setTimeout(r, 800));
        data.signal = -Math.floor(Math.random() * 40 + 45); // -45 to -85
        setResults(prev => ({ ...prev, signal: { status: data.signal! < -75 ? 'fail' : 'success', value: `${data.signal} dBi` } }));

        // 5. Throughput
        setResults(prev => ({ ...prev, throughput: { status: 'running', value: '...' } }));
        await new Promise(r => setTimeout(r, 900));
        data.txRate = parseFloat((Math.random() * 10 + 1).toFixed(1));
        data.rxRate = parseFloat((Math.random() * 30 + 5).toFixed(1));
        setResults(prev => ({ ...prev, throughput: { status: 'success', value: `D:${data.rxRate}/U:${data.txRate} Mbps` } }));
        
        // Final Summary
        let finalState: ValidationData['finalState'] = 'ok';
        let summary = 'La conexión del cliente opera dentro de los parámetros normales.';
        if (data.signal! < -70 || data.latency! > 60 || data.packetLoss! > 2) {
            finalState = 'warning';
            summary = 'Se detectaron valores fuera de lo óptimo (señal/latencia). Se recomienda monitoreo.';
        }
        if (data.signal! < -80 || data.packetLoss! > 10) {
            finalState = 'critical';
            summary = 'Valores críticos detectados. La conexión del cliente es inestable. Requiere revisión física.';
        }
        
        const final: ValidationData = { ...data, finalState, summary } as ValidationData;
        setFinalData(final);
        onComplete(final);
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
        <div className="bg-slate-900/50 p-4 rounded-lg">
            <button
                onClick={runTest}
                disabled={isRunning}
                className="w-full bg-cyan-600 hover:bg-cyan-500 text-white font-bold h-11 px-4 rounded-lg transition disabled:bg-slate-600 disabled:cursor-wait"
            >
                {isRunning ? 'Ejecutando Diagnóstico...' : `Iniciar Validación a ${clientIp}`}
            </button>

            {Object.keys(results).length > 0 && (
                <div className="mt-4 space-y-2 font-mono text-sm">
                    {steps.map(step => results[step.id] && (
                        <div key={step.id} className="flex items-center justify-between">
                             <div className="flex items-center gap-3">
                                {getStatusIndicator(results[step.id]!.status)}
                                <span>{step.name}</span>
                             </div>
                             <span>{results[step.id]!.value}</span>
                        </div>
                    ))}
                </div>
            )}
            
            {finalData && (
                <div className={`mt-4 p-3 rounded-lg border ${finalData.finalState === 'critical' ? 'bg-red-500/10 border-red-500/30 text-red-300' : finalData.finalState === 'warning' ? 'bg-yellow-500/10 border-yellow-500/30 text-yellow-300' : 'bg-green-500/10 border-green-500/30 text-green-300'}`}>
                    <h4 className="font-bold">Diagnóstico Final:</h4>
                    <p className="text-sm">{finalData.summary}</p>
                </div>
            )}
        </div>
    );
};

export default TechnicalValidation;