import React from 'react';
import { useApp } from '../../context/AppContext';
import { DireFarmsLogo } from '../common/DireFarmsLogo';
import {
  LayoutDashboard,
  Tag,
  Utensils,
  ShoppingBag,
  Truck,
  CreditCard,
  Users,
  FileSpreadsheet,
  Settings,
  ShieldCheck,
  Activity,
  Award,
} from 'lucide-react';

export const Sidebar: React.FC = () => {
  const { currentRole, activeTab, setActiveTab, t, orders, listings, payments } = useApp();

  const pendingOrdersCount = orders.filter((o) => o.status === 'pending').length;
  const activeListingsCount = listings.filter((l) => l.status === 'active').length;
  const unreconciledPaymentsCount = payments.filter((p) => !p.isReconciled).length;

  const navItems = [
    {
      id: 'dashboard',
      label: t('navDashboard'),
      icon: <LayoutDashboard className="w-4 h-4" />,
      showFor: ['farmer', 'seller', 'buyer', 'admin'],
    },
    {
      id: 'livestock',
      label: t('navLivestock'),
      icon: <Tag className="w-4 h-4" />,
      showFor: ['farmer', 'admin'],
    },
    {
      id: 'feed',
      label: t('navFeedManagement'),
      icon: <Utensils className="w-4 h-4" />,
      showFor: ['farmer', 'admin'],
    },
    {
      id: 'marketplace',
      label: t('navMarketplace'),
      icon: <ShoppingBag className="w-4 h-4" />,
      badge: activeListingsCount > 0 ? activeListingsCount : undefined,
      showFor: ['farmer', 'seller', 'buyer', 'admin'],
    },
    {
      id: 'orders',
      label: t('navOrders'),
      icon: <Truck className="w-4 h-4" />,
      badge: pendingOrdersCount > 0 ? pendingOrdersCount : undefined,
      badgeColor: 'bg-amber-500 text-stone-950 font-black',
      showFor: ['farmer', 'seller', 'buyer', 'admin'],
    },
    {
      id: 'payments',
      label: t('navPayments'),
      icon: <CreditCard className="w-4 h-4" />,
      badge: unreconciledPaymentsCount > 0 ? unreconciledPaymentsCount : undefined,
      showFor: ['farmer', 'seller', 'buyer', 'admin'],
    },
    // Admin specific tabs
    {
      id: 'admin_users',
      label: t('navAdminUsers'),
      icon: <Users className="w-4 h-4" />,
      showFor: ['admin'],
    },
    {
      id: 'admin_reports',
      label: t('navAdminReports'),
      icon: <FileSpreadsheet className="w-4 h-4" />,
      showFor: ['admin', 'farmer', 'seller'],
    },
    {
      id: 'admin_config',
      label: t('navSystemConfig'),
      icon: <Settings className="w-4 h-4" />,
      showFor: ['admin'],
    },
  ];

  const visibleItems = navItems.filter((item) => item.showFor.includes(currentRole));

  return (
    <aside className="w-full lg:w-64 shrink-0 bg-white dark:bg-stone-900 border-b lg:border-b-0 lg:border-r border-stone-200 dark:border-stone-800 p-3 sm:p-4 flex flex-col justify-between transition-colors duration-200">
      
      {/* Mobile Horizontal Tabs or Desktop Vertical Menu */}
      <div className="flex lg:flex-col gap-1 overflow-x-auto lg:overflow-x-visible pb-2 lg:pb-0 scrollbar-none">
        
        <div className="hidden lg:flex items-center justify-between px-3 py-2 text-[11px] font-bold uppercase tracking-wider text-stone-400 dark:text-stone-500 font-subheading">
          <span>{currentRole.toUpperCase()} PORTAL</span>
          <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
        </div>

        {visibleItems.map((item) => {
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={`flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs sm:text-sm font-semibold transition-all whitespace-nowrap lg:whitespace-normal shrink-0 cursor-pointer ${
                isActive
                  ? 'bg-[#451A03] dark:bg-amber-950/60 dark:border dark:border-amber-500/40 text-white shadow-md shadow-stone-900/10'
                  : 'text-stone-700 dark:text-stone-300 hover:bg-amber-50/60 dark:hover:bg-stone-800 hover:text-amber-950 dark:hover:text-amber-300'
              }`}
            >
              <span className={isActive ? 'text-amber-400' : 'text-stone-500 dark:text-stone-400'}>
                {item.icon}
              </span>
              <span className="flex-1 text-left font-display text-xs sm:text-sm">{item.label}</span>

              {item.badge !== undefined && (
                <span
                  className={`text-[10px] font-extrabold px-2 py-0.5 rounded-full ${
                    item.badgeColor || (isActive ? 'bg-amber-500 text-stone-950 font-black' : 'bg-stone-200 dark:bg-stone-700 text-stone-700 dark:text-stone-200')
                  }`}
                >
                  {item.badge}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* Brand Badge & MoA Stamp in Sidebar Footer */}
      <div className="hidden lg:block mt-8 space-y-3">
        <div className="p-3 rounded-2xl bg-gradient-to-br from-amber-50 to-stone-50 dark:from-stone-800/80 dark:to-stone-850 border border-amber-200/70 dark:border-stone-700 text-xs">
          <div className="flex items-center gap-2 mb-1.5">
            <DireFarmsLogo variant="heritage" size="xs" />
            <div>
              <p className="font-extrabold text-[11px] text-stone-900 dark:text-white font-display">DIRE FARMS PLC</p>
              <p className="text-[9px] text-amber-800 dark:text-amber-400 font-bold uppercase tracking-wider font-subheading">
                Heritage & Tech
              </p>
            </div>
          </div>
          <p className="text-[10px] text-stone-600 dark:text-stone-400 leading-tight">
            Empowering sustainable Ethiopian livestock solutions.
          </p>
        </div>

        <div className="p-3 rounded-xl bg-stone-50 dark:bg-stone-800/60 border border-stone-200 dark:border-stone-700 text-xs">
          <div className="flex items-center gap-2 text-stone-800 dark:text-stone-200 font-bold mb-1">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
            <span className="text-[11px]">MoA Proclamation 1321</span>
          </div>
          <p className="text-[10px] text-stone-500 dark:text-stone-400 leading-relaxed">
            National Livestock Identification & Traceability System (LITS).
          </p>
        </div>
      </div>
    </aside>
  );
};
