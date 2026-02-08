
import React, { useState, useEffect } from 'react';
import Logo from './Logo';

interface SplashScreenProps {
    progress: number;
    loadingError: boolean;
    onRetry: () => void;
}

const TEXT_LINES = [
    { text: 'AR Control Net System', speed: 80 },
    { text: 'Elaborado por ChrisRey91', speed: 60 },
    { text: 'www.arcontrolinteligente.com', speed: 50 },
];

const useStaggeredTyping = (lines: { text: string; speed: number }[]) => {
    const [typedLines, setTypedLines] = useState<string[]>(Array(lines.length).fill(''));
    const [currentLineIndex, setCurrentLineIndex] = useState(0);
    const [isDone, setIsDone] = useState(false);

    useEffect(() => {
        if (currentLineIndex >= lines.length) {
            const finalPause = setTimeout(() => setIsDone(true), 2000); // Wait 2s before glow
            return () => clearTimeout(finalPause);
        }

        const line = lines[currentLineIndex];
        const currentTypedText = typedLines[currentLineIndex];

        if (currentTypedText.length < line.text.length) {
            const timeout = setTimeout(() => {
                setTypedLines(prev => {
                    const newLines = [...prev];
                    newLines[currentLineIndex] = line.text.slice(0, newLines[currentLineIndex].length + 1);
                    return newLines;
                });
            }, line.speed);
            return () => clearTimeout(timeout);
        } else {
            const pauseBetweenLines = setTimeout(() => {
                setCurrentLineIndex(prev => prev + 1);
            }, 300);
            return () => clearTimeout(pauseBetweenLines);
        }
    }, [typedLines, currentLineIndex, lines]);

    return { typedLines, isDone, currentLineIndex };
};

const SplashScreen: React.FC<SplashScreenProps> = ({ progress, loadingError, onRetry }) => {
    const { typedLines, isDone, currentLineIndex } = useStaggeredTyping(TEXT_LINES);

    if (loadingError) {
        return (
            <div className="fixed inset-0 bg-slate-900 flex flex-col items-center justify-center z-50 p-4 text-center animate-fade-in">
                <Logo className="w-32 h-32 sm:w-40 sm:h-40 mb-8 opacity-50" />
                <h2 className="text-2xl font-bold text-red-400">Error de Carga</h2>
                <p className="text-slate-400 mt-2 max-w-sm">No se pudieron cargar los recursos necesarios para iniciar la aplicación. Por favor, verifique su conexión a internet.</p>
                <button 
                    onClick={onRetry} 
                    className="mt-8 bg-cyan-600 hover:bg-cyan-500 text-white font-bold h-11 px-6 rounded-lg"
                >
                    Reintentar
                </button>
            </div>
        );
    }

    return (
        <div className="fixed inset-0 bg-slate-900 flex flex-col items-center justify-center z-50 animate-fade-in p-4">
            <div className="flex flex-col items-center justify-center w-full max-w-md text-center">
                <Logo 
                    className="w-32 h-32 sm:w-40 sm:h-40"
                    style={{ animation: 'icon-breathe 8s ease-in-out infinite, icon-pulse-glow 4s ease-in-out infinite' }}
                />

                <p className="mt-8 text-sm text-slate-400" style={{ animation: 'soft-pulse 2s ease-in-out infinite' }}>
                    Cargando módulos…
                </p>
                
                <div className="w-full px-4 mt-2">
                    <div className="h-2 bg-slate-800 rounded-full overflow-hidden">
                        <div
                            className="h-full bg-gradient-to-r from-purple-500 to-cyan-400 rounded-full transition-all duration-300 ease-linear"
                            style={{
                                width: `${progress}%`,
                                boxShadow: '0 0 10px rgba(103, 232, 249, 0.7), 0 0 5px rgba(167, 139, 250, 0.5)'
                            }}
                        ></div>
                    </div>
                </div>

                <div className="flex flex-col items-center gap-3 h-24 mt-4">
                    {TEXT_LINES.map((line, index) => (
                        <p
                            key={index}
                            className={`font-mono transition-opacity duration-300
                                ${index === 0 ? 'text-xl sm:text-2xl text-cyan-300' : ''}
                                ${index === 1 ? 'text-sm sm:text-base text-slate-300' : ''}
                                ${index === 2 ? 'text-xs sm:text-sm text-purple-300' : ''}
                                ${isDone ? 'final-glow' : ''}
                            `}
                            style={{ animation: isDone ? 'text-glow-animation 3s ease-in-out infinite' : 'none' }}
                        >
                            {typedLines[index]}
                            {currentLineIndex === index && !isDone && (
                                <span
                                    className="border-r-2 ml-1"
                                    style={{ animation: 'typing-cursor 1.1s step-end infinite' }}
                                ></span>
                            )}
                        </p>
                    ))}
                </div>
            </div>
        </div>
    );
};

export default SplashScreen;
