import { Client, Plan, Report, Provider, Note, HistoryEvent, Document, TimeBasedPlan, ReportUpdate, ContractDetails, Equipment, MonitoringData, ActiveTicket, FinancialTransaction, ActiveTicketStatus, DeviceInfo, LiveTraffic } from './types';
import { generateRandomString, createHistoryEvent, generateFolio } from './utils';

const firstNames = ['Juan', 'Maria', 'Jose', 'Ana', 'Luis', 'Laura', 'Carlos', 'Sofia'];
const lastNames = ['Garcia', 'Rodriguez', 'Martinez', 'Hernandez', 'Lopez', 'Gonzalez', 'Perez', 'Sanchez'];
const streets = ['Emiliano Zapata', 'Benito Juárez', 'Privada El Palmar', 'Hidalgo', 'Morelos', 'Av. México'];

const getRandomElement = <T,>(arr: T[]): T => arr[Math.floor(Math.random() * arr.length)];

export const generateMockPlans = (): Plan[] => [
    { id: 'plan-01', name: 'Básico', downloadSpeed: 10, uploadSpeed: 2, price: 250, description: 'Ideal para navegación y redes sociales.' },
    { id: 'plan-02', name: 'Familiar', downloadSpeed: 30, uploadSpeed: 5, price: 400, description: 'Perfecto para streaming y múltiples dispositivos.' },
    { id: 'plan-03', name: 'Pro', downloadSpeed: 100, uploadSpeed: 20, price: 650, description: 'Alta velocidad para gaming y trabajo remoto.' },
];

export const generateMockTimeBasedPlans = (): TimeBasedPlan[] => [
    { id: 'tb-01', name: '1 Hora', duration: 60, price: 10, speedLimit: '5M/1M' },
    { id: 'tb-02', name: '1 Día', duration: 1440, price: 50, speedLimit: '10M/2M' },
    { id: 'tb-03', name: '1 Semana', duration: 10080, price: 150, speedLimit: '10M/2M' },
];

export const generateMockClients = (count: number): Client[] => {
    const clients: Client[] = [];
    const plans = generateMockPlans();

    for (let i = 0; i < count; i++) {
        const name = `${getRandomElement(firstNames)} ${getRandomElement(lastNames)}`;
        const joinDate = new Date(Date.now() - Math.random() * 365 * 2 * 24 * 60 * 60 * 1000);
        const dueDate = new Date();
        
        const history: HistoryEvent[] = [
            createHistoryEvent('system', 'Cliente creado en el sistema.', 'system', ['creation'])
        ];

        const documents: Document[] = [];
        const equipment: Equipment[] = [
            { id: `eq-${i}-1`, type: 'Antenna', model: 'LiteBeam 5AC', serialNumber: `SN-LB-${i}`, macAddress: `00:1A:2B:${i.toString(16).padStart(2,'0')}:4D:5E`, ownership: 'company'},
            { id: `eq-${i}-2`, type: 'Router', model: 'TP-Link Archer C6', serialNumber: `SN-TP-${i}`, macAddress: `F8:C3:9E:${i.toString(16).padStart(2,'0')}:B2:A1`, ownership: 'client'}
        ];
        
        let status: Client['status'] = 'active';
        
        if (i === 0) { 
             dueDate.setDate(dueDate.getDate() - 5); // Overdue
        } else if (i === 1) {
            status = 'suspended';
            history.push(createHistoryEvent('suspension', 'Suspendido por falta de pago.', 'system', ['suspension']));
            dueDate.setDate(dueDate.getDate() - 10);
        } else {
            dueDate.setDate(dueDate.getDate() + Math.floor(Math.random() * 25));
        }

        const isOnline = Math.random() > 0.15 && status === 'active';
        const monitoringData: MonitoringData = {
            status: isOnline ? 'online' : 'offline',
            signal: -Math.floor(Math.random() * 30 + 45),
            ccq: Math.floor(Math.random() * 15 + 85),
            throughputDown: isOnline ? Math.random() * 25 + 5 : 0,
            throughputUp: isOnline ? Math.random() * 8 + 2 : 0,
            latency: isOnline ? Math.floor(Math.random() * 40 + 8) : 0,
            uptime: `${Math.floor(Math.random()*30)}d ${Math.floor(Math.random()*23)}h`,
            lastSeen: new Date(Date.now() - (isOnline ? Math.random() * 60000 : 3600000 * 24)).toISOString(),
            alerts: Math.random() > 0.9 && isOnline ? ['High latency detected'] : [],
            noise: -Math.floor(Math.random() * 10 + 90),
        };
        
        const plan = getRandomElement(plans);

        clients.push({
            folio: `C2024-${String(1001 + i).padStart(4, '0')}`,
            name,
            address: `${getRandomElement(streets)} #${Math.floor(Math.random() * 500) + 1}, Palmar de Cuautla, Nayarit`,
            phone: `311-555-100${i}`,
            email: `prueba+${i}@arcontrolinteligente.com`,
            planId: plan.id,
            ipAddress: `192.168.1.${10 + i}`,
            joinDate: joinDate.toISOString(),
            dueDate: dueDate.toISOString(),
            status,
            history,
            documents,
            equipment,
            monitoringData,
            speedLimitUp: plan.uploadSpeed,
            speedLimitDown: plan.downloadSpeed,
            dataLimit: 0,
            dataUsage: parseFloat((Math.random() * 50).toFixed(2)),
        });
    }
    return clients;
};

export const generateMockReports = (clients: Client[]): Report[] => {
    if (clients.length === 0) return [];
    const reports: Report[] = [];
    const statuses: Report['status'][] = ['open', 'in_progress', 'closed'];
    const priorities: Report['priority'][] = ['low', 'medium', 'high'];
    const titles = ['Sin conexión', 'Velocidad lenta'];

    for (let i = 0; i < titles.length; i++) {
        const creationDate = new Date(Date.now() - Math.random() * 30 * 24 * 60 * 60 * 1000);
        const status = statuses[i % statuses.length];
        const updates: ReportUpdate[] = [{
            id: `upd-${i}-1`,
            timestamp: creationDate.toISOString(),
            update: 'Se crea el reporte basado en la llamada del cliente.',
            user: 'Sistema'
        }];

        reports.push({
            id: `REP-${100 + i}`,
            folio: generateFolio('TCK'),
            clientFolio: clients[i % clients.length].folio,
            title: titles[i],
            description: 'El cliente reporta problemas con su servicio. Favor de verificar la conexión.',
            status,
            priority: priorities[i % priorities.length],
            creationDate: creationDate.toISOString(),
            assignedTo: 'Equipo de Campo',
            updates,
            laborCost: 0,
            materialCost: 0,
        });
    }
    return reports;
};

export const generateMockProviders = (count: number): Provider[] => {
    const providers: Provider[] = [];
    
    for(let i=0; i<count; i++){
        const startDate = new Date(Date.now() - (365 * 24 * 60 * 60 * 1000));
        const endDate = new Date();
        endDate.setFullYear(endDate.getFullYear() + 1);
        
        const contract: ContractDetails = {
            planName: `Plan Empresarial 500MB`,
            contractedDownloadSpeed: 500,
            contractedUploadSpeed: 250,
            monthlyCost: 8000,
            startDate: startDate.toISOString(),
            endDate: endDate.toISOString()
        };

        providers.push({
            id: `PROV-${i+1}`,
            name: `Starlink Business`,
            alias: `Enlace Principal`,
            serviceType: 'Internet Satelital',
            contactPerson: 'Soporte Starlink',
            contactPhone: '800-123-4567',
            contract: contract
        });
    }
    return providers;
};

export const generateMockNotes = (count: number): Note[] => {
    const notes: Note[] = [];
    const contents = [
        'Revisar configuración de firewall en nodo 3',
        'Llamar a cliente C2024-1002 para seguimiento',
    ];
    for(let i=0; i<count; i++){
        notes.push({
            id: `NOTE-${i+1}`,
            content: contents[i % contents.length],
            creationDate: new Date().toISOString(),
            isCompleted: i % 2 === 0
        });
    }
    return notes;
};

export const generateMockActiveTickets = (count: number, transactions: FinancialTransaction[], timeBasedPlans: TimeBasedPlan[]): ActiveTicket[] => {
    if (timeBasedPlans.length === 0) return [];
    const activeTickets: ActiveTicket[] = [];
    
    for (let i = 0; i < count; i++) {
        const plan = timeBasedPlans[i % timeBasedPlans.length];
        const saleDate = new Date(Date.now() - Math.random() * 48 * 60 * 60 * 1000);
        const folio = generateFolio('FIC');
        
        const statusOptions: ActiveTicketStatus[] = ['connected', 'sold_unused', 'expired', 'disconnected'];
        const status = statusOptions[i % statusOptions.length];
        
        let startTime: Date | null = null;
        let endTime: Date | null = null;
        let deviceInfo: DeviceInfo | null = null;
        let liveTraffic: LiveTraffic = { rx: 0, tx: 0 };

        if (status !== 'sold_unused') {
            startTime = new Date(saleDate.getTime() + Math.random() * 10 * 60 * 1000);
            endTime = new Date(startTime.getTime() + plan.duration * 60 * 1000);
        }

        if (status === 'connected' && endTime && new Date() < endTime) {
            deviceInfo = {
                mac: `DE:AD:BE:EF:${Math.floor(Math.random()*255).toString(16).padStart(2,'0')}:${Math.floor(Math.random()*255).toString(16).padStart(2,'0')}`,
                ip: `192.168.88.${100 + i}`,
                firstSeen: startTime!.toISOString(),
                lastActivity: new Date().toISOString(),
            };
            liveTraffic = { rx: parseFloat((Math.random() * 5).toFixed(1)), tx: parseFloat((Math.random() * 1).toFixed(1)) };
        }

        activeTickets.push({
            folio: folio,
            transactionId: `trans-mock-${i}`,
            planName: plan.name,
            duration: plan.duration,
            saleDate: saleDate.toISOString(),
            startTime: startTime ? startTime.toISOString() : null,
            endTime: endTime ? endTime.toISOString() : null,
            status,
            deviceInfo,
            liveTraffic,
            totalUsage: parseFloat((Math.random() * 200).toFixed(2)),
            note: '',
        });
    }
    return activeTickets;
};