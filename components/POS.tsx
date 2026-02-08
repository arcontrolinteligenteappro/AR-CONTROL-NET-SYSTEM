
import React, { useState } from 'react';
import { Client, TimeBasedPlan, CompanySettings, FinancialTransaction, VoucherCredentials } from '../types';
import { getClientStatusFromDueDate, generateRandomString, formatCurrency, generateFolio } from '../utils';

interface POSProps {
    clients: Client[];
    timeBasedPlans: TimeBasedPlan[];
    onPayment: (client: Client) => void;
    onFichaSold: (transactionData: Omit<FinancialTransaction, 'id'>, plan: TimeBasedPlan, credentials: VoucherCredentials) => void;
    settings: CompanySettings;
    transactions: FinancialTransaction[];
}

type PosTab = 'clients' | 'time_plans';

const POS: React.FC<POSProps> = ({ clients, timeBasedPlans, onPayment, onFichaSold, settings, transactions }) => {
    const [activeTab, setActiveTab] = useState<PosTab>('clients');
    const [searchTerm, setSearchTerm] = useState('');

    const filteredClients = searchTerm && activeTab === 'clients'
        ? clients.filter(client =>
            client.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
            client.folio.toLowerCase().includes(searchTerm.toLowerCase())
          )
        : clients;

    const getStatusIndicator = (client: Client) => {
        const { status } = getClientStatusFromDueDate(client.status, client.dueDate);
        const colors = {
            active: 'bg-green-500',
            due: 'bg-yellow-500',
            overdue: 'bg-red-500',
            suspended: 'bg-slate-500',
            cancelled: 'bg-gray-500',
        };
        return <div className={`w-3 h-3 rounded-full ${colors[status]}`}></div>;
    };

    const handleSellTimePlan = (plan: TimeBasedPlan) => {
        const user = generateRandomString(6);
        const pass = generateRandomString(6);
        // FIX: The generateFolio function only expects one argument.
        const folio = generateFolio('FIC');
        
        const transactionData: Omit<FinancialTransaction, 'id'> = {
            date: new Date().toISOString(),
            type: 'income',
            category: 'Venta Ficha',
            description: `Venta de ficha "${plan.name}"`,
            amount: plan.price,
            relatedId: null,
            method: 'cash',
            folio: folio,
        };
        
        onFichaSold(transactionData, plan, { user, pass });
    };

    return (
        <div className="animate-fade-in">
            <div className="flex flex-col md:flex-row justify-between items-center mb-6">
                <h1 className="text-3xl font-bold text-slate-100 mb-4 md:mb-0">Punto de Venta</h1>
                {activeTab === 'clients' && (
                    <input
                        type="text"
                        placeholder="Buscar cliente por nombre o folio..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="bg-slate-800 border border-slate-700 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-cyan-500 w-full md:max-w-md"
                    />
                )}
            </div>

             <div className="mb-6 border-b border-slate-700">
                <nav className="flex space-x-4">
                    <button onClick={() => setActiveTab('clients')} className={`px-4 py-2 text-sm font-medium ${activeTab === 'clients' ? 'border-b-2 border-cyan-400 text-cyan-300' : 'text-slate-400 hover:text-white'}`}>Pagos de Clientes</button>
                    <button onClick={() => setActiveTab('time_plans')} className={`px-4 py-2 text-sm font-medium ${activeTab === 'time_plans' ? 'border-b-2 border-cyan-400 text-cyan-300' : 'text-slate-400 hover:text-white'}`}>Vender Fichas</button>
                </nav>
            </div>

            {activeTab === 'clients' && (
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
                    {filteredClients.map(client => (
                        <div key={client.folio} className="bg-slate-800/50 rounded-xl shadow-lg p-4 flex flex-col justify-between hover:bg-slate-800/80 transition-transform transform hover:-translate-y-1">
                            <div>
                                <div className="flex justify-between items-start">
                                    <h3 className="font-bold text-lg">{client.name}</h3>
                                    {getStatusIndicator(client)}
                                </div>
                                <p className="text-sm text-slate-400">{client.folio}</p>
                                <p className="text-xs text-slate-500 mt-1">{client.address}</p>
                            </div>
                            <button
                                onClick={() => onPayment(client)}
                                disabled={client.status === 'suspended' || client.status === 'cancelled'}
                                className="mt-4 w-full bg-cyan-600 hover:bg-cyan-500 text-white font-bold py-2 px-4 rounded-lg transition duration-200 disabled:bg-slate-600 disabled:cursor-not-allowed"
                            >
                                Registrar Pago
                            </button>
                        </div>
                    ))}
                </div>
            )}
            
            {activeTab === 'time_plans' && (
                 <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4">
                     {timeBasedPlans.map(plan => (
                        <div key={plan.id} className="bg-slate-800/50 rounded-xl shadow-lg p-4 flex flex-col justify-between text-center hover:bg-slate-800/80 transition-transform transform hover:-translate-y-1">
                            <div>
                                <h3 className="font-bold text-xl text-cyan-300">{plan.name}</h3>
                                <p className="text-lg font-bold my-2">{formatCurrency(plan.price)}</p>
                                <p className="text-xs text-slate-400">{plan.speedLimit} de Velocidad</p>
                            </div>
                            <button
                                onClick={() => handleSellTimePlan(plan)}
                                className="mt-4 w-full bg-green-600 hover:bg-green-500 text-white font-bold py-2 px-4 rounded-lg transition duration-200"
                            >
                                Vender
                            </button>
                        </div>
                    ))}
                 </div>
            )}
        </div>
    );
};

export default POS;
