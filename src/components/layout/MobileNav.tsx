import React from 'react';
import { useApp } from '../../context/AppContext';
import {
  LayoutDashboard,
  Tag,
  ShoppingBag,
  Truck,
  CreditCard,
  Sun,
  Moon,
  Sparkles,
  Users,
  Utensils,
  FileSpreadsheet,
} from 'lucide-react';

interface MobileNavProps {
  onOpenAiModal?: () => void;
}

export const MobileNav: React.FC<MobileNavProps> = ({ onOpenAiModal }) => {
  const { currentRole, activeTab, setActiveTab, orders, listings, payments, theme, toggleTheme, t, language } = useApp();

  const pendingOrdersCount = orders.filter((o) => o.status === 'pending').length;
  const activeListingsCount = listings.filter((l) => l.status === 'active').length;

  // Primary items tailored for thumb navigation on mobile
  const navItems = [
    {
      id: 'dashboard',
      label: language === 'am' ? 'ዳሽቦርድ' : 'Home',
      icon: <LayoutDashboard className="w-5 h-5" />,
      showFor: ['farmer', 'seller', 'buyer', 'admin'],
    },
    {
      id: 'livestock',
      label: language === 'am' ? 'እንስሳት' : 'Livestock',
      icon: <Tag className="w-5 h-5" />,
      showFor: ['farmer', 'admin'],
    },
    {
      id: 'feed',
      label: language === 'am' ? 'መኖ' : 'Feed',
      icon: <Utensils className="w-5 h-5" />,
      showFor: ['farmer'],
    },
    {
      id: 'marketplace',
      label: language === 'am' ? 'ገበያ' : 'Market',
      icon: <ShoppingBag className="w-5 h-5" />,
      badge: activeListingsCount > 0 ? activeListingsCount : undefined,
      showFor: ['farmer', 'seller', 'buyer', 'admin'],
    },
    {
      id: 'orders',
      label: language === 'am' ? 'ትዕዛዞች' : 'Orders',
      icon: <Truck className="w-5 h-5" />,
      badge: pendingOrdersCount > 0 ? pendingOrdersCount : undefined,
      badgeColor: 'bg-amber-500 text-stone-950 font-black',
      showFor: ['farmer', 'seller', 'buyer', 'admin'],
    },
    {
      id: 'payments',
      label: language === 'am' ? 'ክፍያዎች' : 'Payments',
      icon: <CreditCard className="w-5 h-5" />,
      showFor: ['farmer', 'seller', 'buyer', 'admin'],
    },
    {
      id: 'admin_reports',
      label: language === 'am' ? 'ሪፖርቶች' : 'MoA',
      icon: <FileSpreadsheet className="w-5 h-5" />,
      showFor: ['admin'],
    },
  ];

  const visibleItems = navItems.filter((item) => item.showFor.includes(currentRole)).slice(0, 5);

  return (
    <nav className="lg:hidden fixed bottom-0 left-0 right-0 z-50 bg-white/95 dark:bg-stone-900/95 backdrop-blur-md border-t border-stone-200 dark:border-stone-800 shadow-2xl pb-safe">
      <div className="flex items-center justify-around px-2 py-1.5 max-w-lg mx-auto">
        {visibleItems.map((item) => {
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={`relative flex flex-col items-center justify-center py-1.5 px-2 rounded-2xl min-w-[56px] transition-all cursor-pointer ${
                isActive
                  ? 'text-amber-500 font-bold scale-105'
                  : 'text-stone-500 dark:text-stone-400 hover:text-stone-800 dark:hover:text-stone-200'
              }`}
            >
              <div className="relative">
                {item.icon}
                {item.badge !== undefined && (
                  <span
                    className={`absolute -top-1.5 -right-2.5 text-[9px] px-1.5 py-0.2 rounded-full font-mono ${
                      item.badgeColor || 'bg-emerald-600 text-white font-bold'
                    }`}
                  >
                    {item.badge}
                  </span>
                )}
              </div>
              <span className="text-[10px] tracking-tight mt-0.5 whitespace-nowrap">
                {item.label}
              </span>
              {isActive && (
                <span className="w-1 h-1 rounded-full bg-amber-500 mt-0.5"></span>
              )}
            </button>
          );
        })}

        {/* Quick Theme Toggle in Mobile Bar */}
        <button
          onClick={toggleTheme}
          aria-label="Toggle dark and day mode"
          className="flex flex-col items-center justify-center py-1.5 px-2 rounded-2xl min-w-[48px] text-stone-500 dark:text-stone-400 hover:text-amber-500 dark:hover:text-amber-400 transition-all cursor-pointer"
          title={theme === 'dark' ? 'Switch to Day Mode' : 'Switch to Dark Mode'}
        >
          {theme === 'dark' ? (
            <Sun className="w-5 h-5 text-amber-400 animate-spin-slow" />
          ) : (
            <Moon className="w-5 h-5 text-stone-600" />
          )}
          <span className="text-[10px] tracking-tight mt-0.5">
            {theme === 'dark' ? (language === 'am' ? 'ቀን' : 'Day') : (language === 'am' ? 'ጨለማ' : 'Night')}
          </span>
        </button>
      </div>
    </nav>
  );
};
