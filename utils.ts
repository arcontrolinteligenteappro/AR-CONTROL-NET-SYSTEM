

import { HistoryEvent, ClientAnalytics, Client, Plan, FinancialTransaction } from './types';

export const getClientStatusFromDueDate = (status: Client['status'], dueDate: string): { status: 'active' | 'due' | 'overdue' | 'suspended' | 'cancelled'; label: string, days: number } => {
    if (status === 'cancelled') {
        return { status: 'cancelled', label: 'Cancelado', days: 0 };
    }
    if (status === 'suspended') {
        return { status: 'suspended', label: 'Suspendido', days: 0 };
    }
    const now = new Date();
    const due = new Date(dueDate);
    const diffTime = due.getTime() - now.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

    if (diffDays < 0) {
        return { status: 'overdue', label: `Vencido (${Math.abs(diffDays)}d)`, days: diffDays };
    }
    if (diffDays <= 5) {
        return { status: 'due', label: `Vence en ${diffDays}d`, days: diffDays };
    }
    return { status: 'active', label: 'Activo', days: diffDays };
};

export const getContractStatusFromDate = (endDate: string): { status: 'active' | 'expiring_soon' | 'expired'; label: string, days: number } => {
    const now = new Date();
    const end = new Date(endDate);
    const diffTime = end.getTime() - now.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

    if (diffDays < 0) {
        return { status: 'expired', label: `Vencido (hace ${Math.abs(diffDays)}d)`, days: diffDays };
    }
    if (diffDays <= 30) {
        return { status: 'expiring_soon', label: `Vence en ${diffDays}d`, days: diffDays };
    }
    return { status: 'active', label: 'Activo', days: diffDays };
};


export const createHistoryEvent = (
    type: HistoryEvent['type'],
    description: string,
    user: string,
    tags: string[] = [],
    status: HistoryEvent['status'] = 'ok',
    details?: HistoryEvent['details']
): HistoryEvent => {
    const folioTypeMap: Record<HistoryEvent['type'], string> = {
        payment: 'PAY',
        suspension: 'CUT',
        cancellation: 'CAN',
        report: 'TCK',
        note: 'NTC',
        system: 'EVT',
        manual: 'EVT',
        usage_summary: 'EVT',
        plan_change: 'CHG',
        validation: 'REP'
    };
    const folioPrefix = folioTypeMap[type] || 'EVT';
    
    return {
        id: `hist-${Date.now()}`,
        folio: generateFolio(folioPrefix as any),
        timestamp: new Date().toISOString(),
        type,
        description,
        user,
        tags,
        status,
        details
    };
};

export const generateRandomString = (length: number): string => {
    const characters = 'abcdefghijklmnopqrstuvwxyz0123456789';
    let result = '';
    for (let i = 0; i < length; i++) {
        result += characters.charAt(Math.floor(Math.random() * characters.length));
    }
    return result;
};

export const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('es-MX', { style: 'currency', currency: 'MXN' }).format(amount);
};

export const formatDate = (dateString: string) => {
    if(!dateString) return 'N/A';
    return new Date(dateString).toLocaleDateString('es-MX', { year: 'numeric', month: 'long', day: 'numeric' });
};

export const calculateCancellationPenalty = (client: Client, plan?: Plan): number => {
    if (!plan) return 0;
    
    const joinDate = new Date(client.joinDate);
    const now = new Date();
    const diffTime = now.getTime() - joinDate.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

    // Policy: Penalty applies if cancelled within 90 days of joining
    if (diffDays < 90) {
        return plan.price; // Penalty is one month's fee
    }

    return 0;
};

export const calculateClientAnalytics = (history: HistoryEvent[], joinDate: string, dueDate: string): ClientAnalytics => {
    const paymentEvents = history.filter(e => e.type === 'payment');
    // This is a simplified calculation. A real one would be more complex.
    // For this mock, we assume payments are "on time" if they happen before the current due date.
    // This logic needs to be more robust in a production app.
    let onTimePayments = 0;
    paymentEvents.forEach(p => {
        if (new Date(p.timestamp) <= new Date(dueDate)) {
            onTimePayments++;
        }
    });

    const totalPayments = paymentEvents.length;
    const totalTickets = history.filter(e => e.type === 'report').length;

    return {
        onTimePayments,
        totalPayments,
        avgDelayDays: totalPayments > 0 && totalPayments > onTimePayments ? 5 : 0, // Mocked value
        totalTickets,
        paymentPercentage: totalPayments > 0 ? (onTimePayments / totalPayments) * 100 : 100,
    };
};

export const processLogoImage = (file: File, maxWidth: number, maxHeight: number): Promise<string> => {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = (event) => {
            const img = new Image();
            img.onload = () => {
                const canvas = document.createElement('canvas');
                let { width, height } = img;

                if (width > height) {
                    if (width > maxWidth) {
                        height = Math.round((height * maxWidth) / width);
                        width = maxWidth;
                    }
                } else {
                    if (height > maxHeight) {
                        width = Math.round((width * maxHeight) / height);
                        height = maxHeight;
                    }
                }

                canvas.width = width;
                canvas.height = height;
                const ctx = canvas.getContext('2d');
                if (!ctx) {
                    return reject(new Error('Could not get canvas context'));
                }
                
                ctx.imageSmoothingEnabled = false; // For a sharper, more pixelated look on resize

                ctx.drawImage(img, 0, 0, width, height);
                resolve(canvas.toDataURL('image/png'));
            };
            img.onerror = reject;
            if (event.target?.result) {
                img.src = event.target.result as string;
            } else {
                reject(new Error('Could not read file'));
            }
        };
        reader.onerror = reject;
        reader.readAsDataURL(file);
    });
};

export type FolioType = 'FIC' | 'PAY' | 'ING' | 'GAS' | 'CLI' | 'EVT' | 'TCK' | 'NTC' | 'REP' | 'CHG' | 'CUT' | 'CAN' | 'MEN';

export const generateFolio = (type: FolioType): string => {
    const now = new Date();
    const year = now.getFullYear();
    const month = (now.getMonth() + 1).toString().padStart(2, '0');
    const day = now.getDate().toString().padStart(2, '0');
    const uniquePart = Date.now().toString().slice(-6);
    
    return `${type}-${year}${month}${day}-${uniquePart}`;
};

export const getBackupFilename = (): string => {
    const now = new Date();
    const year = now.getFullYear();
    const month = (now.getMonth() + 1).toString().padStart(2, '0');
    const day = now.getDate().toString().padStart(2, '0');
    const hours = now.getHours().toString().padStart(2, '0');
    const minutes = now.getMinutes().toString().padStart(2, '0');

    // Using .json as a stand-in for .sql for browser compatibility
    return `ARControlInternet_backup_${year}-${month}-${day}_${hours}-${minutes}.json`;
};