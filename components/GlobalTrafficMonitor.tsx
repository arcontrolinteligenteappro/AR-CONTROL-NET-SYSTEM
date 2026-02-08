
import React, { useState, useEffect } from 'react';

const GlobalTrafficMonitor: React.FC = () => {
    const [upload, setUpload] = useState(0);
    const [download, setDownload] = useState(0);

    useEffect(() => {
        const interval = setInterval(() => {
            // Simulate fluctuating traffic data
            setUpload(prev => Math.max(0, prev + (Math.random() - 0.5) * 10));
            setDownload(prev => Math.max(0, prev + (Math.random() - 0.4) * 20));
        }, 1500);

        return () => clearInterval(interval);
    }, []);

    const total = upload + download;
    const uploadPercentage = total > 0 ? (upload / total) * 100 : 50;
    const downloadPercentage = total > 0 ? (download / total) * 100 : 50;

    return (
        <div className="w-full bg-slate-950/50 p-2 sm:p-3 border-b border-slate-800">
            <div className="max-w-7xl mx-auto flex items-center justify-between text-xs sm:text-sm">
                <div className="flex items-center gap-2 sm:gap-3">
                    <span className="font-bold text-sky-400 hidden sm:inline">Bajada Total:</span>
                     <span className="font-bold text-sky-400 sm:hidden">↓</span>
                    <span className="font-mono text-base">{download.toFixed(1)} <span className="hidden sm:inline">Mbps</span></span>
                </div>
                <div className="flex-1 mx-3 sm:mx-6">
                    <div className="w-full bg-slate-700 rounded-full h-3 sm:h-4 flex overflow-hidden">
                        <div
                            className="bg-sky-500 h-full transition-all duration-500"
                            style={{ width: `${downloadPercentage}%` }}
                        ></div>
                        <div
                            className="bg-cyan-500 h-full transition-all duration-500"
                            style={{ width: `${uploadPercentage}%` }}
                        ></div>
                    </div>
                </div>
                <div className="flex items-center gap-2 sm:gap-3 text-right">
                    <span className="font-bold text-cyan-400 hidden sm:inline">Subida Total:</span>
                    <span className="font-bold text-cyan-400 sm:hidden">↑</span>
                    <span className="font-mono text-base">{upload.toFixed(1)} <span className="hidden sm:inline">Mbps</span></span>
                </div>
            </div>
        </div>
    );
};

export default GlobalTrafficMonitor;