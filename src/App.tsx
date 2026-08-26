import React, { useState } from 'react';
import { AppProvider, useApp } from './context/AppContext';
import { Navbar } from './components/layout/Navbar';
import { Sidebar } from './components/layout/Sidebar';
import { MobileNav } from './components/layout/MobileNav';
import { ToastContainer } from './components/common/ToastContainer';
import { FarmerDashboard } from './components/farmer/FarmerDashboard';
import { AnimalList } from './components/farmer/AnimalList';
import { MarketplaceView } from './components/marketplace/MarketplaceView';
import { OrderManagement } from './components/orders/OrderManagement';
import { PaymentsLedgerView } from './components/payment/PaymentsLedgerView';
import { AdminDashboard } from './components/admin/AdminDashboard';
import { FeedManagement } from './components/farmer/FeedManagement';
import { SellerDashboard } from './components/seller/SellerDashboard';
import { MoaReportsView } from './components/admin/MoaReportsView';
import { TelebirrPaymentModal } from './components/payment/TelebirrPaymentModal';
import { CreateListingModal } from './components/marketplace/CreateListingModal';
import { GeminiChatbot } from './components/common/GeminiChatbot';
import { Bot, Sparkles } from 'lucide-react';
import { Animal, ProductListing, Order } from './types';

const MainContent: React.FC = () => {
  const {
    activeTab,
    setActiveTab,
    currentRole,
    createOrder,
    isChatbotOpen,
    setIsChatbotOpen,
    activeChatbotPersona,
    activeChatbotAnimal,
    openChatbotWithPersona,
    language,
  } = useApp();

  const [selectedAnimalForSale, setSelectedAnimalForSale] = useState<Animal | null>(null);
  const [isSellModalOpen, setIsSellModalOpen] = useState(false);

  const [activePaymentOrder, setActivePaymentOrder] = useState<Order | null>(null);

  const handleListAnimalForSale = (animal: Animal) => {
    setSelectedAnimalForSale(animal);
    setIsSellModalOpen(true);
  };

  const handleDirectBuy = async (listing: ProductListing) => {
    try {
      const newOrder = await createOrder(
        listing.id,
        'Direct marketplace purchase with instant TeleBirr settlement.'
      );
      setActivePaymentOrder(newOrder);
      setActiveTab('orders');
    } catch (err: any) {
      alert('Order creation failed: ' + err.message);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-stone-100/60 dark:bg-stone-950 text-stone-900 dark:text-stone-100 transition-colors duration-200">
      <Navbar />

      <div className="flex-1 max-w-7xl w-full mx-auto flex flex-col lg:flex-row">
        <Sidebar />

        <main className="flex-1 p-3.5 sm:p-6 lg:p-8 pb-24 lg:pb-8 overflow-y-auto w-full max-w-full">
          {/* Dynamic Tab Views */}
          {activeTab === 'dashboard' && (
            <>
              {currentRole === 'farmer' && (
                <FarmerDashboard
                  onNavigate={setActiveTab}
                  onListForSale={handleListAnimalForSale}
                />
              )}
              {currentRole === 'seller' && (
                <SellerDashboard
                  onNavigate={setActiveTab}
                  onOpenCreateListing={() => setIsSellModalOpen(true)}
                />
              )}
              {currentRole === 'buyer' && (
                <MarketplaceView onDirectBuy={handleDirectBuy} />
              )}
              {currentRole === 'admin' && <AdminDashboard />}
            </>
          )}

          {activeTab === 'livestock' && (
            <AnimalList onListForSale={handleListAnimalForSale} />
          )}

          {activeTab === 'feed' && <FeedManagement />}

          {activeTab === 'marketplace' && (
            <MarketplaceView onDirectBuy={handleDirectBuy} />
          )}

          {activeTab === 'orders' && <OrderManagement />}

          {activeTab === 'payments' && <PaymentsLedgerView />}

          {activeTab === 'admin_users' && <AdminDashboard />}

          {activeTab === 'admin_reports' && <MoaReportsView />}

          {activeTab === 'admin_config' && <AdminDashboard />}
        </main>
      </div>

      {/* Floating Gemini Chatbot Quick Trigger (Bottom Right) */}
      <button
        id="floating-gemini-chatbot-btn"
        onClick={() => openChatbotWithPersona('general')}
        className="fixed bottom-20 lg:bottom-6 right-5 z-40 flex items-center gap-2.5 px-4 py-3 rounded-full bg-linear-to-r from-amber-500 via-amber-600 to-emerald-600 text-stone-950 font-extrabold text-sm shadow-xl shadow-amber-950/40 hover:scale-105 active:scale-95 transition-all cursor-pointer group border border-amber-300/40"
        title="Open Gemini AI Livestock Assistant"
      >
        <div className="relative">
          <Bot className="w-5 h-5 group-hover:rotate-12 transition-transform text-stone-950" />
          <Sparkles className="w-3 h-3 text-white absolute -top-1.5 -right-1.5 animate-pulse" />
        </div>
        <span className="font-display tracking-tight hidden sm:inline">
          {language === 'am' ? 'ጀሚኒ AI እርዳታ' : 'Gemini AI Assistant'}
        </span>
      </button>

      {/* Floating Bottom Navigation Bar for Mobile & Tablet */}
      <MobileNav />

      {/* Global Modals */}
      {isSellModalOpen && (
        <CreateListingModal
          preselectedAnimal={selectedAnimalForSale}
          isOpen={isSellModalOpen}
          onClose={() => {
            setIsSellModalOpen(false);
            setSelectedAnimalForSale(null);
          }}
        />
      )}

      {activePaymentOrder && (
        <TelebirrPaymentModal
          order={activePaymentOrder}
          isOpen={!!activePaymentOrder}
          onClose={() => setActivePaymentOrder(null)}
        />
      )}

      {/* Gemini Multi-turn Chatbot Modal */}
      <GeminiChatbot
        isOpen={isChatbotOpen}
        onClose={() => setIsChatbotOpen(false)}
        initialPersona={activeChatbotPersona}
        initialAnimalContext={activeChatbotAnimal}
      />

      <ToastContainer />
    </div>
  );
};

export default function App() {
  return (
    <AppProvider>
      <MainContent />
    </AppProvider>
  );
}
