import { useState } from "react";
import { ViewType, Notification } from "../types";
import { ShoppingBag, Landmark, ShieldAlert, BadgeHelp, Globe, ChevronDown, Sparkles, User, Store, Heart, CloudLightning, Tv, Bell, BellRing, Trash2, CheckCircle } from "lucide-react";
import { formatCurrency } from "../utils";

interface NavbarProps {
  currentView: ViewType;
  setView: (view: ViewType) => void;
  currency: string;
  setCurrency: (curr: string) => void;
  cartCount: number;
  wishlistCount: number;
  notifications: Notification[];
  setNotifications: React.Dispatch<React.SetStateAction<Notification[]>>;
}

export default function Navbar({ currentView, setView, currency, setCurrency, cartCount, wishlistCount, notifications, setNotifications }: NavbarProps) {
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [notifDropdownOpen, setNotifDropdownOpen] = useState(false);

  const getPortalLabel = () => {
    if (currentView === "seller-dashboard") return "Portal do Vendedor";
    if (currentView === "admin-panel") return "Painel de Administração";
    return "Marketplace Angola";
  };

  return (
    <header className="bg-luxury-black text-white sticky top-0 z-40 border-b border-brand-gold/20 shadow-lg">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-20">
          
          {/* Logo Brand Brand */}
          <div className="flex items-center space-x-3 cursor-pointer" onClick={() => setView("home")}>
            <div className="bg-gradient-to-br from-brand-blue to-luxury-black p-2.5 rounded-xl border border-brand-gold/40 shadow-inner flex items-center justify-center">
              <span className="font-display font-bold text-xl text-brand-gold tracking-widest">B</span>
              <span className="font-display font-medium text-lg text-white -ml-0.5">AO</span>
            </div>
            <div>
              <h1 className="font-display font-bold text-lg leading-tight tracking-wider text-white">
                BUSINESS <span className="text-brand-gold">AO</span>
              </h1>
              <p className="text-[10px] text-gray-400 font-sans tracking-widest uppercase">Global Premium</p>
            </div>
          </div>

          {/* Quick Info & Portal Switch indicator */}
          <div className="hidden md:flex items-center space-x-2 bg-luxury-gray/80 px-4 py-2 rounded-full border border-gray-800 text-xs">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
            <span className="text-gray-300 font-mono">Status: Principal Kwanza (AOA)</span>
            <span className="text-gray-500">|</span>
            <span className="text-brand-gold font-medium font-display">{getPortalLabel()}</span>
          </div>

          {/* Navigation Toggles */}
          <div className="flex items-center space-x-3">
            
            {/* Currency Selector Dropdown */}
            <div className="relative">
              <button 
                onClick={() => setDropdownOpen(!dropdownOpen)}
                className="flex items-center space-x-1.5 bg-luxury-gray hover:bg-gray-800 text-xs text-white px-3 py-2 rounded-lg border border-gray-800 transition-all font-mono"
              >
                <Globe className="w-3.5 h-3.5 text-brand-gold" />
                <span>{currency}</span>
                <ChevronDown className="w-3 h-3 text-gray-400" />
              </button>

              {dropdownOpen && (
                <div className="absolute right-0 mt-2 w-32 bg-luxury-gray border border-gray-800 rounded-lg shadow-xl z-50 py-1 overflow-hidden animate-fade-in text-xs font-mono">
                  {["AOA", "USD", "EUR", "GBP"].map((curr) => (
                    <button
                      key={curr}
                      onClick={() => {
                        setCurrency(curr);
                        setDropdownOpen(false);
                      }}
                      className={`w-full text-left px-4 py-2 hover:bg-brand-blue/30 transition-all ${currency === curr ? 'text-brand-gold font-bold' : 'text-gray-300'}`}
                    >
                      {curr} {curr === "AOA" ? "(Kz)" : curr === "USD" ? "($)" : curr === "EUR" ? "(€)" : "(£)"}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Main Tabs */}
            <nav className="flex items-center bg-luxury-gray/70 p-1 rounded-xl border border-gray-800">
              <button
                onClick={() => setView("home")}
                className={`flex items-center space-x-1 px-3 py-1.5 rounded-lg text-xs md:text-xs font-medium transition-all ${
                  ["home", "shop", "product-detail", "cart", "checkout", "client-dashboard"].includes(currentView)
                    ? "bg-brand-blue text-white shadow font-semibold"
                    : "text-gray-400 hover:text-white"
                }`}
              >
                <Store className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Mercado</span>
              </button>

              <button
                onClick={() => setView("live-stream")}
                className={`flex items-center space-x-1 px-3 py-1.5 rounded-lg text-xs md:text-xs font-medium transition-all ${
                  currentView === "live-stream"
                    ? "bg-[#e0115f] text-white shadow font-semibold"
                    : "text-gray-400 hover:text-[#e0115f]"
                }`}
              >
                <Tv className="w-3.5 h-3.5 text-brand-gold" />
                <span className="hidden sm:inline">Lives</span>
              </button>

              <button
                onClick={() => setView("seller-dashboard")}
                className={`flex items-center space-x-1 px-3 py-1.5 rounded-lg text-xs md:text-xs font-medium transition-all ${
                  currentView === "seller-dashboard"
                    ? "bg-brand-blue text-white shadow font-semibold border-b border-brand-gold/30"
                    : "text-gray-400 hover:text-white"
                }`}
              >
                <Landmark className="w-3.5 h-3.5 text-brand-gold" />
                <span className="hidden sm:inline">Vender</span>
              </button>

              <button
                onClick={() => setView("admin-panel")}
                className={`flex items-center space-x-1 px-3 py-1.5 rounded-lg text-xs md:text-xs font-medium transition-all ${
                  currentView === "admin-panel"
                    ? "bg-amber-700 text-white shadow font-semibold"
                    : "text-gray-400 hover:text-white"
                }`}
              >
                <ShieldAlert className="w-3.5 h-3.5 text-amber-500" />
                <span className="hidden sm:inline">Admin</span>
              </button>

              <button
                onClick={() => setView("deploy-assistant")}
                className={`flex items-center space-x-1 px-3 py-1.5 rounded-lg text-xs md:text-xs font-medium transition-all ${
                  currentView === "deploy-assistant"
                    ? "bg-amber-950 text-amber-400 border border-amber-800 shadow font-semibold"
                    : "text-gray-400 hover:text-amber-400"
                }`}
                title="Pré-configuração de Deploy e Produção"
              >
                <CloudLightning className="w-3.5 h-3.5 text-amber-500 animate-pulse" />
                <span className="hidden sm:inline">Deploy</span>
              </button>
            </nav>

            {/* Real-time Notifications Bell Dropdown */}
            <div className="relative">
              <button
                onClick={() => setNotifDropdownOpen(!notifDropdownOpen)}
                className={`p-2 rounded-lg text-gray-300 hover:text-brand-gold hover:bg-[#151515] hover:border-gray-800 transition-colors cursor-pointer relative ${
                  notifDropdownOpen ? "text-[#C5A028] bg-[#151515] border border-gray-800 animate-none" : ""
                }`}
                title="Alertas & Confirmações Multicaixa"
              >
                {notifications.some(n => n.status === "unread") ? (
                  <BellRing className="w-4 h-4 text-[#C5A028] animate-pulse" />
                ) : (
                  <Bell className="w-4 h-4 text-gray-400" />
                )}
                {notifications.filter(n => n.status === "unread").length > 0 && (
                  <span className="absolute -top-1 -right-1 bg-[#C5A028] text-[8px] font-bold text-black w-3.5 h-3.5 rounded-full flex items-center justify-center">
                    {notifications.filter(n => n.status === "unread").length}
                  </span>
                )}
              </button>

              {notifDropdownOpen && (
                <div className="absolute right-0 mt-2.5 w-80 bg-[#0d0e14] border border-brand-gold/30 rounded-2xl shadow-2xl z-50 overflow-hidden animate-fade-in font-sans text-xs">
                  {/* Dropdown Header */}
                  <div className="px-4 py-3 border-b border-white/5 bg-black/40 flex items-center justify-between">
                    <div className="flex items-center gap-1.5 font-bold font-display text-white text-[11px] uppercase tracking-wider">
                      <span>Notificações Seguras</span>
                      <span className="bg-[#C5A028]/10 text-[#C5A028] text-[8px] px-1.5 py-0.5 rounded font-mono">Real-time</span>
                    </div>
                    
                    <button
                      onClick={() => {
                        setNotifications(prev => prev.map(n => ({ ...n, status: "read" })));
                      }}
                      className="text-[9px] font-mono text-[#C5A028] hover:underline cursor-pointer"
                    >
                      Ler todas
                    </button>
                  </div>

                  {/* Notification List Panel */}
                  <div className="max-h-64 overflow-y-auto divide-y divide-white/5">
                    {notifications.length === 0 ? (
                      <div className="p-6 text-center text-gray-500 font-mono text-[10px]">
                        Sem notificações de momento.
                      </div>
                    ) : (
                      notifications.map((notif) => (
                        <div 
                          key={notif.id}
                          onClick={() => {
                            // Mark as read on click
                            setNotifications(prev => prev.map(n => n.id === notif.id ? { ...n, status: "read" as const } : n));
                          }}
                          className={`p-3.5 transition-colors cursor-pointer space-y-1 block hover:bg-white/[0.02] ${
                            notif.status === "unread" ? "bg-white/[0.015] border-l-2 border-brand-gold" : ""
                          }`}
                        >
                          <div className="flex justify-between items-start gap-2">
                            <span className={`font-semibold text-[10.5px] ${notif.status === "unread" ? "text-white" : "text-gray-400"}`}>
                              {notif.type === "payment" ? "💳 " : "📦 "} 
                              {notif.title}
                            </span>
                            <span className="text-[8px] font-mono text-gray-500 shrink-0">{notif.timestamp}</span>
                          </div>
                          
                          <p className={`text-[10px] leading-relaxed ${notif.status === "unread" ? "text-gray-300" : "text-gray-500"}`}>
                            {notif.description}
                          </p>

                          {/* Quick single-item actions */}
                          <div className="flex justify-end gap-2.5 pt-1 text-[8px] font-mono text-gray-500">
                            {notif.status === "unread" && (
                              <button
                                onClick={(e) => {
                                  e.stopPropagation();
                                  setNotifications(prev => prev.map(n => n.id === notif.id ? { ...n, status: "read" as const } : n));
                                }}
                                className="text-gray-400 hover:text-white cursor-pointer"
                              >
                                Marcar como lido
                              </button>
                            )}
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                setNotifications(prev => prev.filter(n => n.id !== notif.id));
                              }}
                              className="text-red-400/70 hover:text-red-400 cursor-pointer"
                            >
                              Eliminar
                            </button>
                          </div>
                        </div>
                      ))
                    )}
                  </div>

                  {/* Clear all footer action */}
                  {notifications.length > 0 && (
                    <button
                      onClick={() => {
                        setNotifications([]);
                      }}
                      className="w-full text-center bg-black/50 py-2.5 text-[9px] font-mono text-gray-500 hover:text-white border-t border-white/5 transition-all cursor-pointer font-bold uppercase tracking-wider"
                    >
                      Limpar Histórico
                    </button>
                  )}
                </div>
              )}
            </div>

            {/* Client Tracker Panel Shortcurt */}
            <button
              onClick={() => setView("client-dashboard")}
              className={`p-2 rounded-lg text-gray-300 hover:text-brand-gold hover:bg-luxury-gray transition-colors cursor-pointer relative ${
                currentView === "client-dashboard" ? "text-brand-gold bg-luxury-gray border border-gray-800" : ""
              }`}
              title="A minha Área de Encomendas"
            >
              <User className="w-4 h-4" />
            </button>

            {/* Wishlist Shortcut */}
            <button
              onClick={() => setView("wishlist")}
              className={`p-2 rounded-lg text-gray-300 hover:text-red-500 hover:bg-luxury-gray transition-colors cursor-pointer relative ${
                currentView === "wishlist" ? "text-red-500 bg-luxury-gray border border-gray-800" : ""
              }`}
              title="A minha Lista de Desejos (Wishlist)"
            >
              <Heart className={`w-4 h-4 ${wishlistCount > 0 ? "fill-red-500 text-red-500 animate-pulse" : "text-gray-300"}`} />
              {wishlistCount > 0 && (
                <span className="absolute -top-1 -right-1 bg-red-600 text-[8px] font-bold text-white w-3.5 h-3.5 rounded-full flex items-center justify-center">
                  {wishlistCount}
                </span>
              )}
            </button>

            {/* Shopping Bag Icon with alert badge */}
            <button
              onClick={() => setView("cart")}
              className={`p-2.5 rounded-xl cursor-pointer flex items-center bg-brand-blue/30 text-white hover:bg-brand-blue/50 transition-all border border-brand-blue/40 relative ${
                currentView === "cart" ? "ring-2 ring-brand-gold" : ""
              }`}
            >
              <ShoppingBag className="w-4 h-4 text-brand-gold" />
              {cartCount > 0 && (
                <span className="absolute -top-1.5 -right-1.5 bg-red-600 outline-none text-[10px] font-bold text-white w-5 h-5 rounded-full flex items-center justify-center animate-pulse">
                  {cartCount}
                </span>
              )}
            </button>

          </div>

        </div>
      </div>
    </header>
  );
}
