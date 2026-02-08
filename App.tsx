import React, { useState, useEffect } from 'react';
import { Client, Report, Plan, Provider, Note, SystemLog, HistoryEvent, PaymentDetails, View, CompanySettings, TimeBasedPlan, Document, FinancialTransaction, LogEventType, VoucherData, VoucherCredentials, ValidationData, ActiveTicket, AppStateBackup } from './types';
import { generateMockClients, generateMockPlans, generateMockReports, generateMockProviders, generateMockNotes, generateMockTimeBasedPlans, generateMockActiveTickets } from './mockData';
import { createHistoryEvent, formatCurrency, generateFolio, getBackupFilename } from './utils';
import { NetworkProvider, useNetwork } from './context/MikroTikContext';
import Dashboard from './components/Dashboard';
import ClientList from './components/ClientList';
import ClientDetail from './components/ClientDetail';
import POS from './components/POS';
import Reports from './components/Reports';
import OperationsManager from './components/OperationsManager';
import SystemManager from './components/SystemManager';
import RegistrosSistema from './components/RegistrosSistema';
import Settings from './components/Settings';
import Finances from './components/Finances';
import StartControlWizard from './components/StartControlWizard';
import PaymentModal from './components/PaymentModal';
import ClientModal from './components/ClientModal';
import ProviderModal from './components/ProviderModal';
import CancellationModal from './components/CancellationModal';
import GlobalTrafficMonitor from './components/GlobalTrafficMonitor';
import Navigation from './components/Navigation';
import SplashScreen from './components/SplashScreen';
import VoucherModal from './components/VoucherModal';
import { MenuIcon } from './components/icons/Icons';
import Logo from './components/Logo';
import Footer from './components/Footer';
import ExitBackupModal from './components/ExitBackupModal';


const App: React.FC = () => {
    return (
        <NetworkProvider>
            <MainContent />
        </NetworkProvider>
    );
};

const MainContent: React.FC = () => {
    // ... (existing state declarations)
    const [clients, setClients] = useState<Client[]>([]);
    const [reports, setReports] = useState<Report[]>([]);
    const [plans, setPlans] = useState<Plan[]>([]);
    const [timeBasedPlans, setTimeBasedPlans] = useState<TimeBasedPlan[]>([]);
    const [providers, setProviders] = useState<Provider[]>([]);
    const [notes, setNotes] = useState<Note[]>([]);
    const [systemLogs, setSystemLogs] = useState<SystemLog[]>([]);
    const [transactions, setTransactions] = useState<FinancialTransaction[]>([]);
    const [activeTickets, setActiveTickets] = useState<ActiveTicket[]>([]);
    const [companySettings, setCompanySettings] = useState<CompanySettings>({
        name: 'AR Control Net System',
        logo: null,
        address: 'Av. México #123, Centro, Palmar de Cuautla, Nayarit',
        phone: '311-555-0101',
        email: 'prueba@arcontrolinteligente.com',
        slogan: 'Conectando tu mundo.',
        monthlyInstructions: 'Realice su pago en OXXO con su número de referencia o folio.',
        hourlyInstructions: 'Conéctese a la red "AR Control WiFi" e ingrese su usuario y contraseña.',
        promotions: [],
        contractClauses: [
            "El cliente se compromete a no compartir la clave de su red WiFi con terceros no autorizados.",
            "La empresa no se hace responsable por fallas en el servicio debidas a cortes de energía eléctrica en la zona.",
            "Cualquier modificación en la instalación realizada por el cliente sin autorización anulará la garantía del servicio.",
            "El pago de la mensualidad deberá realizarse dentro de los primeros 5 días de cada mes."
        ],
    });
    
    const [currentView, setCurrentView] = useState<View>('dashboard');
    const [selectedClientFolio, setSelectedClientFolio] = useState<string | null>(null);
    
    const [isWizardOpen, setWizardOpen] = useState(false);
    const [isPaymentModalOpen, setPaymentModalOpen] = useState(false);
    const [clientForPayment, setClientForPayment] = useState<Client | null>(null);
    const [isClientModalOpen, setClientModalOpen] = useState(false);
    const [editingClient, setEditingClient] = useState<Client | null>(null);
    const [isProviderModalOpen, setProviderModalOpen] = useState(false);
    const [editingProvider, setEditingProvider] = useState<Provider | null>(null);
    const [isCancellationModalOpen, setCancellationModalOpen] = useState(false);
    const [clientForCancellation, setClientForCancellation] = useState<Client | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [loadingProgress, setLoadingProgress] = useState(0);
    const [loadingError, setLoadingError] = useState(false);
    const [processingClients, setProcessingClients] = useState<Set<string>>(new Set());
    const [isNavExpanded, setIsNavExpanded] = useState(true);
    const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
    const [voucherToShow, setVoucherToShow] = useState<VoucherData | null>(null);
    const [showExitBackupModal, setShowExitBackupModal] = useState(false);
    const [allowAppExit, setAllowAppExit] = useState(false);


    const { networkStatus } = useNetwork();
    
    const handleClearMockData = () => {
        if (window.confirm("¿Está seguro de que desea eliminar todos los datos de ejemplo? Esta acción es irreversible.")) {
            setClients([]);
            setReports([]);
            setProviders([]);
            setNotes([]);
            setTransactions([]);
            setActiveTickets([]);
            logSystemEvent('system_access', 'Datos de ejemplo eliminados por el usuario.');
            alert("Los datos de ejemplo han sido eliminados.");
        }
    };


    // --- NEW BACKUP SYSTEM LOGIC ---
    useEffect(() => {
        const handleBeforeUnload = (event: BeforeUnloadEvent) => {
            if (allowAppExit) return;

            const isReminderEnabled = localStorage.getItem('exitBackupReminder') !== 'false';
            const lastBackupTimestamp = localStorage.getItem('lastBackupTimestamp');
            const oneDay = 24 * 60 * 60 * 1000;
            const isBackupRecent = lastBackupTimestamp && (Date.now() - parseInt(lastBackupTimestamp, 10)) < oneDay;

            if (isReminderEnabled && !isBackupRecent) {
                event.preventDefault();
                event.returnValue = ''; // Required for some browsers
                setShowExitBackupModal(true);
            }
        };

        window.addEventListener('beforeunload', handleBeforeUnload);
        return () => window.removeEventListener('beforeunload', handleBeforeUnload);
    }, [allowAppExit]);

    const handleForceExit = () => {
        setAllowAppExit(true);
        // We need a short delay for the state to update before we can trigger the close/reload
        setTimeout(() => window.location.reload(), 100);
    };


    const handleExportState = () => {
        const backupState: AppStateBackup = {
            clients, reports, plans, timeBasedPlans, providers, notes, systemLogs, transactions, activeTickets, companySettings, version: '1.0'
        };
        const jsonString = JSON.stringify(backupState, null, 2);
        const blob = new Blob([jsonString], { type: "application/json" });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = getBackupFilename();
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(url);
        
        localStorage.setItem('lastBackupTimestamp', String(Date.now()));
        logSystemEvent('backup_create', 'Respaldo local del sistema exportado.');
    };

    const handleImportState = (data: AppStateBackup) => {
        // Simple validation
        // FIX: Property 'settings' does not exist on type 'AppStateBackup'. Correct property is 'companySettings'.
        if (data.version !== '1.0' || !data.clients || !data.companySettings) {
            alert("El archivo de respaldo es inválido o de una versión incompatible.");
            return;
        }
        setClients(data.clients);
        setReports(data.reports);
        setPlans(data.plans);
        setTimeBasedPlans(data.timeBasedPlans);
        setProviders(data.providers);
        setNotes(data.notes);
        setSystemLogs(data.systemLogs);
        setTransactions(data.transactions);
        setActiveTickets(data.activeTickets);
        setCompanySettings(data.companySettings);
        alert("Sistema restaurado con éxito desde el respaldo.");
    };
    // --- END BACKUP SYSTEM LOGIC ---

    const handleRetry = () => {
        window.location.reload();
    };

    const logSystemEvent = (eventType: LogEventType, description: string, details?: SystemLog['details']) => {
        const newLog: SystemLog = {
            id: `log-${Date.now()}`,
            timestamp: new Date().toISOString(),
            user: 'admin', // Placeholder for a real user system
            eventType,
            description,
            details
        };
        setSystemLogs(prevLogs => [newLog, ...prevLogs]);
    };

    useEffect(() => {
        const progressInterval = setInterval(() => {
            setLoadingProgress(prev => {
                if (prev >= 100) {
                    clearInterval(progressInterval);
                    setTimeout(() => setIsLoading(false), 2500); // Increased delay for splash screen visibility
                    return 100;
                }
                return prev + 2;
            });
        }, 140); 

        logSystemEvent('system_access', 'Sistema iniciado y cargado.');

        const savedSettings = localStorage.getItem('companySettings');
        if (savedSettings) {
            const parsedSettings = JSON.parse(savedSettings);
            if (!parsedSettings.promotions) parsedSettings.promotions = [];
            if (!parsedSettings.contractClauses) parsedSettings.contractClauses = [
                "El cliente se compromete a no compartir la clave de su red WiFi con terceros no autorizados.",
                "La empresa no se hace responsable por fallas en el servicio debidas a cortes de energía eléctrica en la zona.",
                "Cualquier modificación en la instalación realizada por el cliente sin autorización anulará la garantía del servicio.",
                "El pago de la mensualidad deberá realizarse dentro de los primeros 5 días de cada mes."
            ];
            setCompanySettings(parsedSettings);
        }
        
        // Reduced mock data as per instructions
        const mockClients = generateMockClients(2);
        const mockPlans = generateMockPlans();
        const mockTimePlans = generateMockTimeBasedPlans();
        const mockReports = generateMockReports(mockClients);
        const mockProviders = generateMockProviders(1);
        const mockNotes = generateMockNotes(2);
        
        setClients(mockClients);
        setPlans(mockPlans);
        setTimeBasedPlans(mockTimePlans);
        setReports(mockReports);
        setProviders(mockProviders);
        setNotes(mockNotes);

        const initialTransactions: FinancialTransaction[] = mockClients.length > 0 ? [
            {
                id: 'trans-init-1',
                date: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(),
                type: 'income',
                category: 'Pago Mensualidad',
                description: `Pago de ${mockClients[0].name} (${mockClients[0].folio})`,
                amount: 250,
                relatedId: mockClients[0].folio,
                method: 'cash',
                folio: 'MEN-2024-07-0001'
            },
             {
                id: 'trans-init-3',
                date: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(),
                type: 'expense',
                category: 'Gasto Operativo',
                description: 'Gasolina: Viaje a instalación',
                amount: 350,
                relatedId: null,
                folio: 'GAS-2024-07-0001'
            }
        ] : [];
        setTransactions(initialTransactions);
        
        const mockActiveTickets = generateMockActiveTickets(4, initialTransactions, mockTimePlans);
        setActiveTickets(mockActiveTickets);

        return () => clearInterval(progressInterval);
    }, []);

    const addTransaction = (transaction: Omit<FinancialTransaction, 'id'>): FinancialTransaction => {
        const newTransaction: FinancialTransaction = {
            id: `trans-${Date.now()}`,
            ...transaction
        };
        setTransactions(prev => [newTransaction, ...prev]);
        
        const logType = transaction.type === 'income' ? (transaction.category === 'Venta Ficha' ? 'ficha_sale' : 'payment_register') : 'expense_add';
        logSystemEvent(
            logType,
            `${transaction.type === 'income' ? 'Ingreso' : 'Gasto'} registrado: ${transaction.description} (${newTransaction.folio})`,
            { targetId: transaction.relatedId, after: JSON.stringify(newTransaction) }
        );
        return newTransaction;
    };

    const handleSaveSettings = (settings: CompanySettings) => {
        logSystemEvent('settings_update', 'Configuración de la empresa actualizada.', {
            before: JSON.stringify(companySettings),
            after: JSON.stringify(settings),
        });
        setCompanySettings(settings);
        localStorage.setItem('companySettings', JSON.stringify(settings));
        alert('Configuración guardada exitosamente.');
    };

    // ... (rest of the existing handlers)
    const handleUpdateLogo = (logo: string | null) => {
        const updatedSettings = { ...companySettings, logo };
        setCompanySettings(updatedSettings);
        localStorage.setItem('companySettings', JSON.stringify(updatedSettings));
    };

    const handleNavigate = (view: View, folio: string | null = null) => {
        setCurrentView(view);
        setSelectedClientFolio(folio);
    };

    const handleToggleSuspend = async (folio: string) => {
        setProcessingClients(prev => new Set(prev).add(folio));
        
        await new Promise(resolve => setTimeout(resolve, 1500));
        
        const client = clients.find(c => c.folio === folio);
        if (!client || client.status === 'cancelled') {
            setProcessingClients(prev => { const next = new Set(prev); next.delete(folio); return next; });
            return;
        }

        const isSuspending = client.status !== 'suspended';
        const newStatus = isSuspending ? 'suspended' : 'active';
        
        logSystemEvent(
            isSuspending ? 'client_suspend' : 'client_reactivate',
            `Cliente ${isSuspending ? 'suspendido' : 'reactivado'}: ${client.name}`,
            { targetId: folio }
        );
        
        setClients(clients.map(c => c.folio === folio ? { ...c, status: newStatus } : c));
        
        handleAddHistoryEventForClient(folio, `Cliente ${isSuspending ? 'suspendido' : 'reactivado'} exitosamente vía MikroTik.`, ['system', 'billing', 'mikrotik'], 'suspension');

        alert(`Cliente ${client.name} ha sido ${isSuspending ? 'suspendido' : 'reactivado'} exitosamente.`);

        setProcessingClients(prev => { const next = new Set(prev); next.delete(folio); return next; });
    };
    
    const handleProcessOverdueClients = () => {
        const today = new Date();
        let suspendedCount = 0;
        const updatedClients = clients.map(client => {
            const dueDate = new Date(client.dueDate);
            if (client.status === 'active' && dueDate < today) {
                suspendedCount++;
                 logSystemEvent('client_suspend', `Cliente suspendido por vencimiento: ${client.name}`, { targetId: client.folio });
                const newHistoryEvent = createHistoryEvent('suspension', 'Servicio suspendido automáticamente por falta de pago.', 'Sistema', ['system', 'billing']);
                return { ...client, status: 'suspended', history: [newHistoryEvent, ...client.history] };
            }
            return client;
        });

        if (suspendedCount > 0) {
            setClients(updatedClients);
            alert(`${suspendedCount} cliente(s) han sido suspendido(s) por falta de pago.`);
        } else {
            alert('No hay clientes vencidos para suspender.');
        }
    };

    const handleRegisterPayment = (folio: string, paymentDetails: PaymentDetails, monthsPaid: number) => {
        const client = clients.find(c => c.folio === folio);
        if (!client) return;

        const newDueDate = new Date(client.dueDate);
        newDueDate.setMonth(newDueDate.getMonth() + monthsPaid);

        setClients(clients.map(c =>
            c.folio === folio ? { ...c, dueDate: newDueDate.toISOString(), status: 'active' } : c
        ));
        
        const plan = plans.find(p => p.id === client.planId);
        const transactionFolio = generateFolio('PAY');

        const newTransaction = addTransaction({
            date: new Date().toISOString(),
            type: 'income',
            category: 'Pago Mensualidad',
            description: `Pago de ${monthsPaid} mes(es) de ${client.name} (${client.folio})`,
            amount: paymentDetails.amount,
            relatedId: folio,
            method: paymentDetails.method,
            folio: transactionFolio,
        });

        handleAddHistoryEventForClient(folio, `Pago de ${formatCurrency(paymentDetails.amount)} (${monthsPaid} mes/es) registrado con folio ${transactionFolio}. Nueva fecha de corte: ${newDueDate.toLocaleDateString()}`, ['payment', 'billing'], 'payment');
        
        setVoucherToShow({
            transaction: newTransaction,
            format: 'document',
            client: client,
            monthlyPlan: plan,
            cashierName: 'Admin',
            monthsPaid: monthsPaid,
        });
    };

    const handleFichaSale = (transactionData: Omit<FinancialTransaction, 'id'>, plan: TimeBasedPlan, credentials: VoucherCredentials) => {
        const newTransaction = addTransaction(transactionData);
        setVoucherToShow({
            transaction: newTransaction,
            format: 'ticket',
            timeBasedPlan: plan,
            credentials,
            cashierName: 'Admin'
        });
    };
    
    const handleUpdateTicketNote = (folio: string, note: string) => {
        setActiveTickets(prev => prev.map(t => t.folio === folio ? { ...t, note } : t));
    };


    const handleAddHistoryEventForClient = (folio: string, description: string, tags: string[], type: HistoryEvent['type'] = 'manual', status?: HistoryEvent['status'], details?: string | ValidationData) => {
        const newEvent = createHistoryEvent(type, description, 'admin', tags, status, details);
        setClients(clients.map(client => 
            client.folio === folio ? { ...client, history: [newEvent, ...client.history] } : client
        ));
    };

    const handleOpenCancellationModal = (client: Client) => {
        setClientForCancellation(client);
        setCancellationModalOpen(true);
    };

    const handleCancelClient = (folio: string, reason: string, penalty: number) => {
        const client = clients.find(c => c.folio === folio);
        if (!client) return;

        logSystemEvent('client_cancel', `Cliente cancelado: ${client.name}. Motivo: ${reason}`, {
            targetId: folio,
            after: JSON.stringify({ reason, penalty })
        });
        
        if (penalty > 0) {
            const transactionFolio = generateFolio('ING');
            addTransaction({
                date: new Date().toISOString(),
                type: 'income',
                category: 'Penalización',
                description: `Penalización por cancelación - ${client.name} (${transactionFolio})`,
                amount: penalty,
                relatedId: folio,
                folio: transactionFolio
            });
        }

        setClients(clients.map(c => c.folio === folio ? { ...c, status: 'cancelled', cancellationDate: new Date().toISOString() } : c));
        handleAddHistoryEventForClient(folio, `Servicio cancelado. Motivo: ${reason}. Penalización: ${formatCurrency(penalty)}.`, ['cancellation', 'billing'], 'cancellation');
        
        setCancellationModalOpen(false);
        setClientForCancellation(null);
    };

    const handleAddDocument = (folio: string, document: Document) => {
        setClients(clients.map(client => {
            if (client.folio === folio) {
                const updatedClient = { ...client, documents: [...client.documents, document] };
                handleAddHistoryEventForClient(folio, `Nuevo documento añadido: ${document.name}`, ['system', 'document']);
                return updatedClient;
            }
            return client;
        }));
    };

    const handleOpenPaymentModal = (client: Client) => {
        setClientForPayment(client);
        setPaymentModalOpen(true);
    };
    
    const handleOpenClientModal = (client: Client | null) => {
        setEditingClient(client);
        setClientModalOpen(true);
    };
    
    const handleUpdateClient = (clientData: Partial<Client>) => {
        if (!clientData.folio) return;
        setClients(clients.map(c => c.folio === clientData.folio ? { ...c, ...clientData } as Client : c));
    };

    const handleSaveClient = (clientData: Partial<Client>) => {
        if (clientData.folio) { // Editing existing client
            const oldClient = clients.find(c => c.folio === clientData.folio);
            logSystemEvent('client_update', `Cliente actualizado: ${clientData.name}`, {
                targetId: clientData.folio,
                before: JSON.stringify(oldClient),
                after: JSON.stringify({ ...oldClient, ...clientData }),
            });
            setClients(clients.map(c => c.folio === clientData.folio ? { ...c, ...clientData } as Client : c));
            handleAddHistoryEventForClient(clientData.folio, 'Datos del cliente actualizados.', ['system']);
        } else { // Creating new client
            const plan = plans.find(p => p.id === clientData.planId);
            const newFolio = generateFolio('CLI');
            const newClient: Client = {
                folio: newFolio,
                name: clientData.name || '',
                address: clientData.address || '',
                phone: clientData.phone || '',
                email: clientData.email || '',
                planId: clientData.planId || '',
                ipAddress: clientData.ipAddress || '',
                joinDate: new Date().toISOString(),
                dueDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(),
                status: 'active',
                history: [createHistoryEvent('system', 'Cliente creado en el sistema.', 'admin', ['creation'])],
                documents: clientData.documents || [],
                equipment: clientData.equipment || [],
                 monitoringData: {
                    status: 'online', signal: -55, ccq: 98, throughputUp: 5, throughputDown: 20,
                    latency: 25, uptime: '1d', lastSeen: new Date().toISOString(), alerts: [],
                    noise: -96,
                },
                speedLimitUp: plan?.uploadSpeed ?? 0,
                speedLimitDown: plan?.downloadSpeed ?? 0,
                dataLimit: 0, 
                dataUsage: 0,
            };
            logSystemEvent('client_create', `Nuevo cliente creado: ${newClient.name}`, {
                targetId: newFolio,
                after: JSON.stringify(newClient),
            });
            setClients([newClient, ...clients]);
        }
        setClientModalOpen(false);
        setEditingClient(null);
    };
    
    const handleDeleteClient = (folio: string) => {
        const clientToDelete = clients.find(c => c.folio === folio);
        if (!clientToDelete) return;

        if(window.confirm(`¿Estás seguro de que quieres eliminar al cliente ${clientToDelete.name} (${folio})?\n\n⚠️ ¡ATENCIÓN! Esta acción es irreversible y también eliminará todos los reportes y transacciones financieras asociados a este cliente.`)) {
            logSystemEvent('client_delete', `Cliente eliminado: ${clientToDelete.name}`, {
                targetId: folio,
                before: JSON.stringify(clientToDelete),
            });
            setClients(prev => prev.filter(c => c.folio !== folio));
            setReports(prev => prev.filter(r => r.clientFolio !== folio));
            setTransactions(prev => prev.filter(t => t.relatedId !== folio));
    
            if (currentView === 'clientDetail' && selectedClientFolio === folio) {
                handleNavigate('clients');
            }
        }
    };

    const handleSaveReport = (report: Partial<Report>) => {
        const isNew = !report.id;
        const folio = report.folio || generateFolio('TCK');
        
        let reportToSave: Report;

        if (isNew) {
            reportToSave = {
                ...report,
                id: `rep-${Date.now()}`,
                folio: folio,
                creationDate: new Date().toISOString(),
                updates: [{ id: `upd-${Date.now()}`, timestamp: new Date().toISOString(), update: 'Ticket creado.', user: 'Admin' }]
            } as Report;
            setReports(prev => [reportToSave, ...prev]);
             if (reportToSave.clientFolio) {
                handleAddHistoryEventForClient(reportToSave.clientFolio, `Nuevo ticket: "${reportToSave.title}"`, ['support', 'ticket'], 'report', 'warning');
            }
        } else {
            const oldReport = reports.find(r => r.id === report.id);
            reportToSave = { ...oldReport, ...report } as Report;
            setReports(reports.map(r => r.id === report.id ? reportToSave : r));
            if(reportToSave.clientFolio && oldReport?.status !== reportToSave.status){
                handleAddHistoryEventForClient(reportToSave.clientFolio, `Estado del ticket ${folio} cambiado a: ${reportToSave.status}`, ['support', 'ticket'], 'report');
            }
        }
    };
    
    const handleSavePlan = (plan: Plan) => {
        const existingPlanIndex = plans.findIndex(p => p.id === plan.id);
        if (existingPlanIndex > -1) {
            setPlans(plans.map((p, index) => index === existingPlanIndex ? plan : p));
        } else {
            setPlans([{ ...plan, id: `PLAN-${Date.now()}` }, ...plans]);
        }
    };
    
    const handleDeletePlan = (planId: string) => {
        setPlans(plans.filter(p => p.id !== planId));
    };

    const handleSaveTimeBasedPlan = (plan: TimeBasedPlan) => {
        const existingPlanIndex = timeBasedPlans.findIndex(p => p.id === plan.id);
        if (existingPlanIndex > -1) {
            setTimeBasedPlans(timeBasedPlans.map((p, index) => index === existingPlanIndex ? plan : p));
        } else {
            setTimeBasedPlans([{ ...plan, id: `TB-${Date.now()}` }, ...timeBasedPlans]);
        }
    };
    
    const handleDeleteTimeBasedPlan = (planId: string) => {
        setTimeBasedPlans(timeBasedPlans.filter(p => p.id !== planId));
    };

    const handleSaveNote = (note: Note) => {
        const existingNoteIndex = notes.findIndex(n => n.id === note.id);
        if (existingNoteIndex > -1) {
            setNotes(notes.map((n, index) => index === existingNoteIndex ? note : n));
        } else {
            setNotes([{ ...note, id: `NOTE-${Date.now()}` }, ...notes]);
        }
    };

    const handleDeleteNote = (noteId: string) => {
        setNotes(notes.filter(note => note.id !== noteId));
    };
    
    const handleToggleNoteComplete = (noteId: string) => {
        setNotes(notes.map(note => note.id === noteId ? { ...note, isCompleted: !note.isCompleted } : note));
    };

    const handleOpenProviderModal = (provider: Provider | null) => {
        setEditingProvider(provider);
        setProviderModalOpen(true);
    };

    const handleSaveProvider = (providerData: Provider) => {
        if(providerData.id && providers.some(p => p.id === providerData.id)) { // Editing
             setProviders(providers.map(p => p.id === providerData.id ? providerData : p));
        } else { // Creating
            const newProvider = { ...providerData, id: `PROV-${Date.now()}`};
            setProviders([newProvider, ...providers]);
        }
        setProviderModalOpen(false);
        setEditingProvider(null);
    };

    const handleDeleteProvider = (providerId: string) => {
        if(window.confirm('¿Estás seguro de que quieres eliminar este proveedor?')) {
            setProviders(providers.filter(p => p.id !== providerId));
        }
    };

    const renderView = () => {
        const selectedClient = clients.find(c => c.folio === selectedClientFolio);
        const clientPlan = selectedClient ? plans.find(p => p.id === selectedClient.planId) : undefined;

        switch(currentView) {
            case 'dashboard':
                return <Dashboard clients={clients} providers={providers} networkStatus={networkStatus} tickets={reports} onNavigate={handleNavigate} onOpenWizard={() => setWizardOpen(true)} onProcessOverdue={handleProcessOverdueClients} />;
            case 'clients':
                return <ClientList clients={clients} plans={plans} onSelect={(folio) => handleNavigate('clientDetail', folio)} onSuspend={handleToggleSuspend} onPayment={handleOpenPaymentModal} onOpenModal={handleOpenClientModal} onDelete={handleDeleteClient} processingClients={processingClients} />;
            case 'clientDetail':
                return selectedClient ? <ClientDetail client={selectedClient} plan={clientPlan} companySettings={companySettings} onBack={() => handleNavigate('clients')} onSuspend={handleToggleSuspend} onPayment={handleOpenPaymentModal} onAddHistoryEvent={handleAddHistoryEventForClient as any} onAddDocument={handleAddDocument} onEdit={handleOpenClientModal} onDelete={handleDeleteClient} processingClients={processingClients} onOpenCancellationModal={handleOpenCancellationModal} onSaveReport={handleSaveReport} onUpdateClient={handleUpdateClient} /> : <div>Cliente no encontrado</div>;
            case 'pos':
                return <POS clients={clients} onPayment={handleOpenPaymentModal} timeBasedPlans={timeBasedPlans} onFichaSold={handleFichaSale} settings={companySettings} transactions={transactions} />;
            case 'reportes':
                return <Reports reports={reports} clients={clients} onSaveReport={handleSaveReport as any} settings={companySettings} />;
            case 'operations':
                return <OperationsManager clients={clients} tickets={reports} providers={providers} companySettings={companySettings} onOpenProviderModal={handleOpenProviderModal} onDeleteProvider={handleDeleteProvider} activeTickets={activeTickets} onUpdateTicketNote={handleUpdateTicketNote} />;
            case 'system':
                return <SystemManager plans={plans} onSavePlan={handleSavePlan} onDeletePlan={handleDeletePlan} timeBasedPlans={timeBasedPlans} onSaveTimeBasedPlan={handleSaveTimeBasedPlan} onDeleteTimeBasedPlan={handleDeleteTimeBasedPlan} notes={notes} onSaveNote={handleSaveNote} onDeleteNote={handleDeleteNote} onToggleNoteComplete={handleToggleNoteComplete} systemLogs={systemLogs} onExport={handleExportState} onImport={handleImportState} logSystemEvent={logSystemEvent} onOpenWizard={() => setWizardOpen(true)} onClearMockData={handleClearMockData} />;
            case 'vault':
                return <RegistrosSistema logs={systemLogs} />;
            case 'finanzas':
                return <Finances transactions={transactions} onAddTransaction={addTransaction} companySettings={companySettings} />;
            case 'settings':
                return <Settings settings={companySettings} onSave={handleSaveSettings} />;
            default:
                return <Dashboard clients={clients} providers={providers} networkStatus={networkStatus} tickets={reports} onNavigate={handleNavigate} onOpenWizard={() => setWizardOpen(true)} onProcessOverdue={handleProcessOverdueClients} />;
        }
    };

    if (isLoading) {
        return <SplashScreen progress={loadingProgress} loadingError={loadingError} onRetry={handleRetry} />;
    }

    return (
        <div className="min-h-screen flex flex-col bg-slate-900">
            {showExitBackupModal && (
                <ExitBackupModal 
                    onClose={() => setShowExitBackupModal(false)} 
                    onBackupLocal={() => { handleExportState(); setShowExitBackupModal(false); }}
                    onExit={handleForceExit}
                />
            )}
            {isWizardOpen && <StartControlWizard onClose={() => setWizardOpen(false)} />}
            {voucherToShow && (
                <VoucherModal
                    voucher={voucherToShow}
                    settings={companySettings}
                    onClose={() => setVoucherToShow(null)}
                />
            )}
            {isPaymentModalOpen && clientForPayment && (
                <PaymentModal 
                    client={clientForPayment}
                    plan={plans.find(p => p.id === clientForPayment.planId)!}
                    cashierName="Admin"
                    onClose={() => {
                        setPaymentModalOpen(false);
                        setClientForPayment(null);
                    }}
                    onSavePayment={(folio, details, monthsPaid) => {
                        handleRegisterPayment(folio, details, monthsPaid);
                        setPaymentModalOpen(false);
                        setClientForPayment(null);
                    }}
                    settings={companySettings}
                />
            )}
            {isClientModalOpen && (
                <ClientModal
                    client={editingClient}
                    plans={plans}
                    onSave={handleSaveClient}
                    onClose={() => { setClientModalOpen(false); setEditingClient(null); }}
                />
            )}
            {isProviderModalOpen && (
                <ProviderModal
                    provider={editingProvider}
                    onSave={handleSaveProvider}
                    onClose={() => { setProviderModalOpen(false); setEditingProvider(null); }}
                />
            )}
            {isCancellationModalOpen && clientForCancellation && (
                <CancellationModal
                    client={clientForCancellation}
                    plan={plans.find(p => p.id === clientForCancellation.planId)}
                    onClose={() => setCancellationModalOpen(false)}
                    onConfirm={handleCancelClient}
                />
            )}

            <div className="flex flex-1">
                <Navigation
                    currentView={currentView}
                    handleNavigate={handleNavigate}
                    isExpanded={isNavExpanded}
                    setIsExpanded={setIsNavExpanded}
                    isMobileMenuOpen={isMobileMenuOpen}
                    setIsMobileMenuOpen={setIsMobileMenuOpen}
                />
                
                <div className={`flex-1 flex flex-col transition-all duration-300 ${isNavExpanded ? 'md:pl-64' : 'md:pl-20'}`}>
                     <header className="md:hidden sticky top-0 z-10 flex items-center justify-between bg-slate-900/80 backdrop-blur-sm p-3 h-[81px] border-b border-slate-800">
                        <div className="flex items-center gap-2">
                             <Logo className="h-8 w-8" />
                             <span className="font-bold text-lg text-cyan-400">AR Control Net</span>
                        </div>
                        <button onClick={() => setIsMobileMenuOpen(true)} className="text-slate-300 hover:text-white p-2">
                           <MenuIcon />
                        </button>
                    </header>

                    <GlobalTrafficMonitor />
                    <main className="flex-1 p-4 sm:p-6 lg:p-8 overflow-y-auto pb-20">
                        {renderView()}
                    </main>
                </div>
            </div>
            <Footer />
        </div>
    );
};

export default App;