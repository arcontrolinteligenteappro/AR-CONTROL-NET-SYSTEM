import React, { createContext, useState, useContext, ReactNode } from 'react';
import { ConnectionStatus, NetworkStatus } from '../types';

interface NetworkContextType {
    networkStatus: NetworkStatus;
    updateComponentStatus: (component: keyof NetworkStatus, status: ConnectionStatus) => void;
    resetNetworkStatus: () => void;
    degradedMode: boolean;
}

const NetworkContext = createContext<NetworkContextType | undefined>(undefined);

const initialStatus: NetworkStatus = {
    starlink: ConnectionStatus.DISCONNECTED,
    mikrotik: ConnectionStatus.DISCONNECTED,
    ubiquiti: ConnectionStatus.DISCONNECTED,
    server: ConnectionStatus.DISCONNECTED,
    database: ConnectionStatus.DISCONNECTED,
};

export const NetworkProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
    const [networkStatus, setNetworkStatus] = useState<NetworkStatus>(initialStatus);

    const updateComponentStatus = (component: keyof NetworkStatus, status: ConnectionStatus) => {
        setNetworkStatus(prev => ({ ...prev, [component]: status }));
    };
    
    const resetNetworkStatus = () => {
        setNetworkStatus(initialStatus);
    };

    const degradedMode = networkStatus.mikrotik !== ConnectionStatus.CONNECTED || networkStatus.ubiquiti !== ConnectionStatus.CONNECTED;

    return (
        <NetworkContext.Provider value={{ networkStatus, updateComponentStatus, resetNetworkStatus, degradedMode }}>
            {children}
        </NetworkContext.Provider>
    );
};

export const useNetwork = (): NetworkContextType => {
    const context = useContext(NetworkContext);
    if (context === undefined) {
        throw new Error('useNetwork must be used within a NetworkProvider');
    }
    return context;
};