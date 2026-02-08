import React, { useState } from 'react';
import { View } from '../types';
import { 
    DashboardIcon, UsersIcon, TicketIcon, CogIcon, ShieldCheckIcon, 
    ShoppingCartIcon, BeakerIcon, ListBulletIcon, CurrencyDollarIcon, 
    ChevronLeftIcon, CloseIcon, ChevronDownIcon, InformationCircleIcon
} from './icons/Icons';
import Logo from './Logo';

interface NavigationProps {
    currentView: View;
    handleNavigate: (view: View) => void;
    isExpanded: boolean;
    setIsExpanded: React.Dispatch<React.SetStateAction<boolean>>;
    isMobileMenuOpen: boolean;
    setIsMobileMenuOpen: React.Dispatch<React.SetStateAction<boolean>>;
}

type NavItem = {
    readonly main: { readonly view: View; readonly label: string; readonly icon: React.ReactNode };
    readonly subItems?: ReadonlyArray<{ readonly view: View; readonly label: string; readonly icon: React.ReactNode }>;
};

// --- NEW COMPACT MENU STRUCTURE ---
const navItems: readonly NavItem[] = [
    { 
        main: { view: 'dashboard', label: 'Dashboard', icon: <DashboardIcon /> },
        subItems: [
            { view: 'reportes', label: 'Reportes', icon: <TicketIcon /> },
        ]
    },
    { 
        main: { view: 'clients', label: 'Clientes', icon: <UsersIcon /> }
    },
    { 
        main: { view: 'pos', label: 'Ventas', icon: <ShoppingCartIcon /> }
    },
    { 
        main: { view: 'operations', label: 'Operaciones', icon: <BeakerIcon /> }
    },
    { 
        main: { view: 'finanzas', label: 'Finanzas', icon: <CurrencyDollarIcon /> }
    },
    { 
        main: { view: 'settings', label: 'Ajustes', icon: <CogIcon /> },
        subItems: [
            { view: 'settings', label: 'Empresa / Negocio', icon: <InformationCircleIcon /> },
            { view: 'system', label: 'Sistema', icon: <ListBulletIcon /> },
            { view: 'vault', label: 'Registros de Sistema', icon: <ShieldCheckIcon /> }
        ]
    }
];

const Navigation: React.FC<NavigationProps> = ({ currentView, handleNavigate, isExpanded, setIsExpanded, isMobileMenuOpen, setIsMobileMenuOpen }) => {
    // Determine the initially open accordion based on the active sub-item
    const getActiveParent = (view: View): View | null => {
        for (const item of navItems) {
            if (item.subItems?.some(sub => sub.view === view)) {
                return item.main.view;
            }
        }
        return view;
    };
    
    const [openAccordion, setOpenAccordion] = useState<View | null>(getActiveParent(currentView));

    const handleNavItemClick = (view: View, hasSubItems: boolean) => {
        if (hasSubItems) {
            setOpenAccordion(prev => prev === view ? null : view);
        } else {
            handleNavigate(view);
            if (isMobileMenuOpen) setIsMobileMenuOpen(false);
        }
    };
    
    // When a direct sub-item is clicked, update the open accordion
    const handleSubItemClick = (view: View, parentView: View) => {
        handleNavigate(view);
        setOpenAccordion(parentView);
        if (isMobileMenuOpen) setIsMobileMenuOpen(false);
    }

    const isViewActive = (item: NavItem) => {
        if (item.main.view === currentView) return true;
        return item.subItems?.some(sub => sub.view === currentView) || false;
    }
    
    return (
        <>
            <div 
                className={`fixed inset-0 bg-black/60 z-30 md:hidden transition-opacity ${isMobileMenuOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'}`} 
                onClick={() => setIsMobileMenuOpen(false)}
                aria-hidden="true"
            ></div>

            <aside className={`fixed inset-y-0 left-0 bg-slate-900 border-r border-slate-800 z-40 flex flex-col transition-all duration-300
                ${isExpanded ? 'w-64' : 'md:w-20'}
                ${isMobileMenuOpen ? 'translate-x-0 w-64' : '-translate-x-full'}
                md:translate-x-0`}
            >
                <div className="flex items-center justify-between p-4 border-b border-slate-800 h-[81px] flex-shrink-0">
                    <div className="flex items-center space-x-2 overflow-hidden">
                        <Logo className="h-10 w-10 shrink-0" />
                        <span className={`font-bold text-xl text-cyan-400 whitespace-nowrap transition-opacity duration-200 ${isExpanded || isMobileMenuOpen ? 'opacity-100' : 'md:opacity-0'}`}>AR Control</span>
                    </div>
                    <button onClick={() => setIsMobileMenuOpen(false)} className="p-2 md:hidden text-slate-400 hover:text-white" aria-label="Cerrar menú">
                        <CloseIcon />
                    </button>
                </div>

                <nav className="flex-grow p-2 space-y-1 overflow-y-auto">
                    {navItems.map(item => {
                        const hasSubItems = !!item.subItems;
                        const isActive = isViewActive(item);
                        const isAccordionOpen = openAccordion === item.main.view && hasSubItems;

                        return (
                            <div key={item.main.view} className="relative group">
                                <button 
                                    onClick={() => handleNavItemClick(item.main.view, hasSubItems)} 
                                    className={`group flex items-center w-full min-h-[48px] px-4 rounded-lg transition-colors duration-200 justify-center md:justify-start ${isActive ? 'bg-slate-800/90 text-cyan-300 drop-shadow-[0_0_5px_rgba(34,211,238,0.5)]' : 'text-slate-400 hover:bg-slate-800/50 hover:text-slate-200'}`} 
                                    title={!isExpanded ? item.main.label : ''}
                                >
                                    <div className="w-6 h-6 shrink-0">{item.main.icon}</div>
                                    <span className={`ml-4 font-semibold whitespace-nowrap transition-opacity duration-200 flex-grow text-left ${(isExpanded || isMobileMenuOpen) ? 'opacity-100' : 'md:opacity-0'}`}>{item.main.label}</span>
                                    {hasSubItems && (isExpanded || isMobileMenuOpen) && <ChevronDownIcon className={`w-5 h-5 shrink-0 transition-transform duration-300 ${isAccordionOpen ? 'rotate-180' : ''}`} />}
                                </button>
                                
                                {hasSubItems && (
                                    <>
                                        {/* Accordion for Expanded/Mobile View */}
                                        <div className={`overflow-hidden transition-all duration-300 ease-in-out ${(isExpanded || isMobileMenuOpen) ? '' : 'md:hidden'} ${isAccordionOpen ? 'max-h-40' : 'max-h-0'}`}>
                                            <div className="pl-8 py-1 space-y-1">
                                                {item.subItems?.map(subItem => (
                                                    <button key={subItem.view} onClick={() => handleSubItemClick(subItem.view, item.main.view)} className={`flex items-center w-full min-h-[44px] px-4 rounded-lg text-left ${currentView === subItem.view ? 'text-cyan-300' : 'text-slate-500 hover:text-slate-300'}`}>
                                                        <div className="w-5 h-5 shrink-0 mr-3">{subItem.icon}</div>
                                                        <span className="font-medium text-sm">{subItem.label}</span>
                                                    </button>
                                                ))}
                                            </div>
                                        </div>
                                        {/* Flyout for Compact View */}
                                        <div className={`hidden md:group-hover:block absolute left-full top-0 ml-2 bg-slate-800 rounded-lg shadow-xl p-2 z-50 ${(isExpanded || isMobileMenuOpen) ? '!hidden' : ''}`}>
                                            <div className="space-y-1 w-48">
                                                 {item.subItems?.map(subItem => (
                                                    <button key={subItem.view} onClick={() => handleNavigate(subItem.view)} className={`flex items-center w-full h-11 px-3 rounded-md text-left ${currentView === subItem.view ? 'bg-cyan-500/20 text-cyan-300' : 'text-slate-400 hover:bg-slate-700'}`}>
                                                        <div className="w-5 h-5 shrink-0 mr-3">{subItem.icon}</div>
                                                        <span className="font-semibold text-sm">{subItem.label}</span>
                                                    </button>
                                                ))}
                                            </div>
                                        </div>
                                    </>
                                )}
                            </div>
                        )
                    })}
                </nav>

                <div className="p-2 border-t border-slate-800 flex-shrink-0 hidden md:block">
                    <button 
                        onClick={() => setIsExpanded(!isExpanded)} 
                        className="group flex items-center w-full min-h-[48px] px-4 rounded-lg text-slate-400 hover:bg-slate-800/50 hover:text-slate-200 justify-center md:justify-start"
                        title={isExpanded ? 'Compactar Menú' : 'Expandir Menú'}
                    >
                        <div className={`w-6 h-6 shrink-0 transform transition-transform duration-300 ${isExpanded ? '' : 'rotate-180'}`}><ChevronLeftIcon /></div>
                        <span className={`ml-4 font-semibold whitespace-nowrap transition-opacity duration-200 ${isExpanded ? 'opacity-100' : 'md:opacity-0'}`}>Compactar</span>
                    </button>
                </div>
            </aside>
        </>
    );
};

export default Navigation;