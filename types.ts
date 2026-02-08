export interface MonitoringData {
    status: 'online' | 'offline';
    signal: number; // in dBm, e.g., -55
    ccq: number; // in %, e.g., 98
    throughputUp: number; // in Mbps
    throughputDown: number; // in Mbps
    latency: number; // in ms
    uptime: string;
    lastSeen: string; // ISO date string
    alerts: string[];
    noise: number; // in dBm, e.g., -96
}

export interface Client {
    folio: string;
    name: string;
    address: string;
    phone: string;
    email: string;
    planId: string;
    ipAddress: string;
    joinDate: string;
    dueDate: string;
    status: 'active' | 'suspended' | 'cancelled';
    cancellationDate?: string;
    history: HistoryEvent[];
    documents: Document[];
    equipment: Equipment[];
    monitoringData: MonitoringData;
    // --- Data Control Fields ---
    speedLimitUp: number; // in Mbps
    speedLimitDown: number; // in Mbps
    dataLimit: number; // in GB
    dataUsage: number; // in GB
}

export interface ValidationData {
    pingStatus: 'success' | 'fail';
    latency: number; // ms
    packetLoss: number; // percentage
    signal: number; // dBi
    txRate: number; // Mbps
    rxRate: number; // Mbps
    finalState: 'ok' | 'warning' | 'critical';
    summary: string;
}

export interface HistoryEvent {
    id: string;
    folio: string;
    timestamp: string;
    type: 'payment' | 'suspension' | 'report' | 'note' | 'system' | 'manual' | 'cancellation' | 'usage_summary' | 'plan_change' | 'validation';
    description: string;
    user: string;
    tags: string[];
    status?: 'ok' | 'warning' | 'critical';
    details?: string | ValidationData; // Simple string or complex validation data
}

export interface Equipment {
    id: string;
    type: string; // e.g., 'Antenna', 'Router'
    model: string;
    serialNumber: string;
    macAddress: string;
    ownership: 'company' | 'client';
}

export interface Document {
    id: string;
    name: string;
    type: 'INE' | 'ProofOfAddress' | 'SignedContract' | 'Other';
    url: string; // Base64 data URI
    uploadDate: string;
}

export interface Plan {
    id: string;
    name: string;
    downloadSpeed: number; // in Mbps
    uploadSpeed: number; // in Mbps
    price: number; // in MXN
    description: string;
}

export interface TimeBasedPlan {
    id: string;
    name: string;
    duration: number; // in minutes
    price: number;
    speedLimit: string; // e.g., "10M/1M"
}

export interface ReportUpdate {
    id: string;
    timestamp: string;
    update: string;
    user: string;
}

export interface Report {
    id: string;
    folio: string; // TCK-YYYYMMDD-XXXXXX
    clientFolio: string | null;
    title: string;
    description: string;
    status: 'open' | 'in_progress' | 'closed';
    priority: 'low' | 'medium' | 'high';
    creationDate: string;
    resolutionDate?: string;
    assignedTo: string;
    updates: ReportUpdate[];
    laborCost: number;
    materialCost: number;
    attachments?: File[];
}

export interface ContractDetails {
    planName: string;
    contractedDownloadSpeed: number; // in Mbps
    contractedUploadSpeed: number; // in Mbps
    monthlyCost: number;
    startDate: string;
    endDate: string;
}

export interface Provider {
    id: string;
    name: string;
    alias: string;
    serviceType: string;
    contactPerson: string;
    contactPhone: string;
    contract: ContractDetails;
    currentUsage?: {
        download: number;
        upload: number;
    }
}


export interface Note {
    id: string;
    content: string;
    creationDate: string;
    isCompleted: boolean;
}

export type LogEventType = 
    'system_access' | 
    'client_create' | 
    'client_update' | 
    'client_delete' | 
    'client_suspend' | 
    'client_reactivate' |
    'client_cancel' |
    'payment_register' |
    'ficha_sale' |
    'expense_add' |
    'provider_update' |
    'plan_update' |
    'settings_update' |
    'backup_create' |
    'backup_restore' |
    'connectivity_error';

export interface SystemLog {
    id: string;
    timestamp: string;
    user: string;
    ipAddress?: string;
    eventType: LogEventType;
    description: string;
    details?: {
        targetId?: string | null;
        before?: string; 
        after?: string;
    };
}


export interface NetworkIssue {
    id: string;
    node: string;
    description: string;
    startDate: string;
    endDate?: string;
    status: 'active' | 'resolved';
}

export interface ProviderPayment {
    id: string;
    providerId: string;
    amount: number;
    paymentDate: string;
    notes: string;
}

export interface PaymentDetails {
    amount: number;
    method: 'cash' | 'card' | 'transfer' | 'other';
    reference?: string;
    cashReceived?: number;
    discountApplied?: {
        code: string;
        percentage: number;
    };
}

export interface FinancialTransaction {
    id: string;
    date: string;
    type: 'income' | 'expense';
    category: 'Pago Mensualidad' | 'Venta Ficha' | 'Costo Soporte' | 'Gasto Operativo' | 'Penalización' | 'Ingreso Manual';
    description: string;
    amount: number;
    relatedId: string | null; // Folio del cliente, ID del reporte, etc.
    method?: PaymentDetails['method'];
    folio?: string; // For ficha sales
}


export enum ConnectionStatus {
    CONNECTED = 'CONNECTED',
    CONNECTING = 'CONNECTING',
    DISCONNECTED = 'DISCONNECTED',
    ERROR = 'ERROR'
}

export interface NetworkStatus {
    starlink: ConnectionStatus;
    mikrotik: ConnectionStatus;
    ubiquiti: ConnectionStatus;
    server: ConnectionStatus;
    database: ConnectionStatus;
}

export interface Promotion {
    id: string;
    code: string;
    description: string;
    discountPercentage: number;
}

export interface CompanySettings {
    name: string;
    logo: string | null; // Base64 encoded image
    address: string;
    phone: string;
    email: string;
    slogan: string;
    monthlyInstructions: string;
    hourlyInstructions: string;
    promotions: Promotion[];
    contractClauses: string[];
}

export interface ClientAnalytics {
    onTimePayments: number;
    totalPayments: number;
    avgDelayDays: number;
    totalTickets: number;
    paymentPercentage: number;
}

export type View = 'dashboard' | 'clients' | 'clientDetail' | 'pos' | 'reportes' | 'operations' | 'system' | 'vault' | 'settings' | 'finanzas';

// --- VOUCHER SYSTEM ---
export interface VoucherCredentials {
  user: string;
  pass: string;
}

export interface VoucherData {
  transaction: FinancialTransaction;
  format: 'document' | 'ticket';
  credentials?: VoucherCredentials;
  timeBasedPlan?: TimeBasedPlan;
  client?: Client;
  monthlyPlan?: Plan;
  cashierName?: string;
  monthsPaid?: number;
}

// --- ACTIVE TICKETS (MIKROTIK HOTSPOT) ---
export type ActiveTicketStatus = 'connected' | 'sold_unused' | 'expired' | 'disconnected';

export interface DeviceInfo {
    mac: string;
    ip: string;
    deviceName?: string;
    firstSeen: string;
    lastActivity: string;
}

export interface LiveTraffic {
    rx: number; // Mbps
    tx: number; // Mbps
}

export interface ActiveTicket {
    folio: string;
    transactionId: string;
    planName: string;
    duration: number; // in minutes
    saleDate: string;
    startTime: string | null;
    endTime: string | null;
    status: ActiveTicketStatus;
    deviceInfo: DeviceInfo | null;
    liveTraffic: LiveTraffic;
    totalUsage: number; // in MB
    note: string;
}

// --- BACKUP SYSTEM ---
export interface AppStateBackup {
    version: string;
    clients: Client[];
    reports: Report[];
    plans: Plan[];
    timeBasedPlans: TimeBasedPlan[];
    providers: Provider[];
    notes: Note[];
    systemLogs: SystemLog[];
    transactions: FinancialTransaction[];
    activeTickets: ActiveTicket[];
    companySettings: CompanySettings;
}