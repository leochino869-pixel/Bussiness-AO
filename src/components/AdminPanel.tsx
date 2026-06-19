import React, { useState } from "react";
import { Seller, Order, Product } from "../types";
import { formatCurrency } from "../utils";
import { 
  Users, ShoppingCart, Landmark, TrendingUp, ShieldAlert, Award, CheckCircle, Clock, Truck, FileText, Send, Mail
} from "lucide-react";

interface AdminPanelProps {
  sellers: Seller[];
  orders: Order[];
  products: Product[];
  currency: string;
  onApproveSeller: (id: string) => Promise<any>;
  onUpdateOrderStatus: (orderId: string, status: string) => Promise<any>;
}

export default function AdminPanel({
  sellers,
  orders,
  products,
  currency,
  onApproveSeller,
  onUpdateOrderStatus
}: AdminPanelProps) {
  
  // Custom Campaign Simulation
  const [promoSubject, setPromoSubject] = useState("");
  const [promoMessage, setPromoMessage] = useState("");
  const [campaignSuccess, setCampaignSuccess] = useState(false);

  // Compute Platform Totals
  const totalSalesAOA = orders.reduce((sum, o) => sum + o.totalAOA, 0);
  const totalRegisteredSellers = sellers.length;
  const totalApprovedSellers = sellers.filter(s => s.status === "Aproved").length;
  const totalPendingSellers = sellers.filter(s => s.status === "Pending").length;
  const totalCatalogQuantity = products.length;

  // Compute Simulated Commissions Gained (Starter=5%, Pro=3%, Premium=2%)
  let totalCommissionsCollectedAOA = 0;
  orders.forEach(o => {
    o.items.forEach(item => {
      // Find seller plan to apply fee
      const prod = products.find(p => p.id === item.productId);
      if (prod && prod.sellerId !== "admin") {
        const sel = sellers.find(s => s.id === prod.sellerId);
        const rate = sel ? (sel.plan === "Starter" ? 0.05 : sel.plan === "Pro" ? 0.03 : 0.02) : 0.05;
        totalCommissionsCollectedAOA += (item.priceAOA * item.qty) * rate;
      }
    });
  });

  const handleTriggerCampaign = (e: React.FormEvent) => {
    e.preventDefault();
    if (!promoSubject || !promoMessage) return;
    setCampaignSuccess(true);
    setPromoSubject("");
    setPromoMessage("");
    setTimeout(() => setCampaignSuccess(false), 5000);
  };

  return (
    <div className="bg-[#050505] text-white py-8 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto space-y-8 animate-fade-in">
      
      {/* Title block */}
      <div className="flex flex-col md:flex-row md:items-center justify-between border-b border-white/10 pb-6 gap-4">
        <div>
          <span className="text-xs text-[#C5A028] font-display font-semibold tracking-widest uppercase">CONSOLA CENTRAL DA CORPORAÇÃO</span>
          <h2 className="text-3xl font-display font-bold text-white tracking-tight mt-1">
            Gestão Administrativa <span className="text-brand-gold">BUSINESS AO</span>
          </h2>
          <p className="text-xs text-gray-400 mt-1">Inspeção de lucros corporativos, verificação de parcerias de Angola e governança de comissões ativas.</p>
        </div>
        <div className="flex items-center gap-2 text-[10px] font-mono text-gray-400 bg-[#1e2229]/60 border border-brand-gold/20 px-4 py-2 rounded-lg">
          <ShieldAlert className="w-3.5 h-3.5 text-brand-gold" />
          <span>Acesso Elite Administrator</span>
        </div>
      </div>

      {/* Primary Analytics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 text-xs font-sans">
        
        {/* Total Sales Volume */}
        <div className="bg-[#0A0A0A] p-5 rounded-2xl border border-white/10 space-y-2">
          <span className="text-gray-500 uppercase font-mono text-[10px] tracking-wider block">Faturamento Global das Vendas</span>
          <p className="text-2xl font-bold font-mono text-white">{formatCurrency(totalSalesAOA, currency)}</p>
          <div className="flex items-center justify-between text-gray-400 text-[10px] pt-1">
            <span>Inclui frete interprovincial</span>
            <TrendingUp className="w-3.5 h-3.5 text-green-400" />
          </div>
        </div>

        {/* Total Commissions Collected */}
        <div className="bg-[#0A0A0A] p-5 rounded-2xl border border-[#C5A028]/20 space-y-2">
          <span className="text-gray-500 uppercase font-mono text-[10px] tracking-wider block text-brand-gold">Comissões Coletadas (AOA)</span>
          <p className="text-2xl font-bold font-mono text-brand-gold">{formatCurrency(totalCommissionsCollectedAOA, currency)}</p>
          <div className="flex items-center justify-between text-gray-400 text-[10px] pt-1">
            <span>Lucro líquido do operador</span>
            <Award className="w-3.5 h-3.5 text-brand-gold" />
          </div>
        </div>

        {/* Partners count */}
        <div className="bg-[#0A0A0A] p-5 rounded-2xl border border-white/10 space-y-2">
          <span className="text-gray-500 uppercase font-mono text-[10px] tracking-wider block">Parceiros Registados</span>
          <p className="text-2xl font-bold font-mono text-white">{totalRegisteredSellers} Lojas</p>
          <div className="flex items-center justify-between text-gray-400 text-[10px] pt-1">
            <span className="text-green-400 font-bold">{totalApprovedSellers} Ativos</span>
            <span className="text-yellow-400 font-bold">{totalPendingSellers} Pendentes</span>
          </div>
        </div>

        {/* Inventory quantity */}
        <div className="bg-[#0A0A0A] p-5 rounded-2xl border border-white/10 space-y-2">
          <span className="text-gray-500 uppercase font-mono text-[10px] tracking-wider block">Catálogo Coletivo</span>
          <p className="text-2xl font-bold font-mono text-white">{totalCatalogQuantity} Referências</p>
          <div className="flex items-center justify-between text-gray-400 text-[10px] pt-1">
            <span>Sincronização global ativa</span>
            <CheckCircle className="w-3.5 h-3.5 text-[#C5A028]" />
          </div>
        </div>

      </div>

      {/* Goverance Matrix: Approving sellers, tracking orders, marketing push campaigns */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Grid Column Left (2 columns size) */}
        <div className="lg:col-span-2 space-y-8">
          
          {/* Orders Database with state status toggling */}
          <div className="bg-[#0A0A0A] p-6 rounded-2xl border border-white/10 shadow-xl space-y-4">
            <div>
              <h3 className="font-display font-medium text-base text-white">Registo Geral de Encomendas</h3>
              <p className="text-xs text-gray-400">Monitorize e altere o estado de entregas DHL pela província de Angola.</p>
            </div>

            {orders.length === 0 ? (
              <div className="text-center py-8 border border-dashed border-white/10 rounded-xl text-gray-500 text-xs font-sans">
                Nenhuma venda registada até ao momento.
              </div>
            ) : (
              <div className="space-y-4 text-xs font-sans">
                {orders.map((o) => (
                  <div key={o.id} className="p-4 bg-white/5 border border-white/5 rounded-xl space-y-3">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-white/5 pb-2">
                      <div className="font-mono">
                        <strong className="text-white text-sm">{o.id}</strong> 
                        <span className="text-gray-500 ml-2">({o.date})</span>
                      </div>

                      {/* Status select update trigger */}
                      <div className="flex items-center gap-2">
                        <span className="text-gray-400 font-mono text-[10px]">Logística:</span>
                        <select
                          value={o.status}
                          onChange={(e) => onUpdateOrderStatus(o.id, e.target.value)}
                          className="bg-black border border-white/10 text-white rounded px-2.5 py-1 text-xs cursor-pointer focus:outline-none focus:border-brand-gold"
                        >
                          <option value="Pendente">🕒 Pendente</option>
                          <option value="Pago">💰 Pago</option>
                          <option value="Enviado">🚚 Enviado</option>
                          <option value="Entregue">✅ Entregue</option>
                        </select>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-2 text-xs">
                      <div>
                        <span className="text-gray-500 uppercase text-[9px] block font-mono">Destinatário</span>
                        <p className="text-white font-medium">{o.customerName}</p>
                        <p className="text-gray-400 font-mono text-[10px]">{o.customerPhone}</p>
                      </div>
                      <div>
                        <span className="text-gray-500 uppercase text-[9px] block font-mono">Endereço Provincial</span>
                        <p className="text-white">{o.address.province}, {o.address.municipality}</p>
                        <p className="text-gray-400 truncate text-[11px]">{o.address.street}</p>
                      </div>
                      <div className="md:text-right">
                        <span className="text-gray-500 uppercase text-[9px] block font-mono">Valor Total</span>
                        <p className="text-brand-gold font-mono font-bold text-sm">{formatCurrency(o.totalAOA, currency)}</p>
                        <p className="text-gray-400 text-[10px]">Frete: {formatCurrency(o.deliveryCostAOA, currency)}</p>
                      </div>
                    </div>

                    {/* Detailed order item rows */}
                    <div className="bg-black/40 p-2.5 rounded border border-white/5 space-y-1">
                      {o.items.map((item, id) => (
                        <div key={id} className="flex justify-between text-[11px] text-gray-300">
                          <span>• {item.name} <strong className="font-mono text-gray-500">x{item.qty}</strong></span>
                          <span className="font-mono">{formatCurrency(item.priceAOA, currency)}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

        </div>

        {/* Right side block (1 Column width) - Approve Lojas pending & Send general premium pushes */}
        <div className="space-y-8 text-xs font-sans">
          
          {/* Pending / Registered Lojas lists */}
          <div className="bg-[#0A0A0A] p-5 rounded-2xl border border-white/10 shadow-xl space-y-4">
            <div>
              <h3 className="font-display font-medium text-sm text-white flex items-center gap-1.5">
                <Users className="w-4 h-4 text-brand-gold" />
                Vendedores & Candidaturas
              </h3>
              <p className="text-[11px] text-gray-400 mt-1">Aprove ou verifique o plano comercial dos parceiros.</p>
            </div>

            <div className="space-y-3">
              {sellers.map((s) => (
                <div key={s.id} className="p-3 bg-white/5 border border-white/5 rounded-xl space-y-2">
                  <div className="flex justify-between items-start">
                    <div>
                      <h4 className="font-bold text-white block">{s.name}</h4>
                      <p className="text-[10px] text-gray-400 font-mono">NIF: {s.nif}</p>
                      <p className="text-[10px] text-gray-500 block">{s.email}</p>
                    </div>

                    <span className={`text-[9px] font-bold px-2 py-0.5 rounded-full ${
                      s.status === "Aproved" ? "bg-green-900/30 text-green-300 border border-green-500/20" : "bg-yellow-900/30 text-yellow-300 border border-yellow-500/20 animate-pulse"
                    }`}>
                      {s.status === "Aproved" ? "Ativo" : "Pendente"}
                    </span>
                  </div>

                  <div className="flex justify-between items-center text-[10px] border-t border-white/5 pt-2">
                    <span className="text-brand-gold font-mono uppercase font-bold">Plano {s.plan}</span>
                    <span className="text-gray-400">Saldo: {formatCurrency(s.balance, currency)}</span>
                  </div>

                  {s.status === "Pending" && (
                    <button
                      onClick={() => onApproveSeller(s.id)}
                      className="w-full mt-2.5 bg-green-600 hover:bg-green-700 text-white font-bold tracking-widest uppercase text-[9px] py-1.5 rounded-lg cursor-pointer transition-colors"
                    >
                      Aprovar Vendedor
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Marketing Broadcast Notification tool */}
          <div className="bg-[#0A0A0A] p-5 rounded-2xl border border-[#C5A028]/10 shadow-xl space-y-4">
            <div>
              <h3 className="font-display font-medium text-sm text-white flex items-center gap-1.5">
                <Mail className="w-4 h-4 text-brand-gold animate-bounce" />
                Broadcast de Marketing Digital
              </h3>
              <p className="text-[11px] text-gray-400 mt-1 font-sans">Dispare notificações por email e SMS para os subscritores e potenciais leads premium de Angola.</p>
            </div>

            {campaignSuccess && (
              <div className="p-3 bg-green-950/30 border border-green-500/20 text-green-400 rounded-lg text-[11px]">
                Preclara campanha enviada com êxito! 4,500 contactos em Luanda, Benguela e Huambo foram notificados.
              </div>
            )}

            <form onSubmit={handleTriggerCampaign} className="space-y-2.5">
              <div>
                <input
                  type="text"
                  required
                  placeholder="Assunto (Ex: Grande Venda Luanda)..."
                  value={promoSubject}
                  onChange={(e) => setPromoSubject(e.target.value)}
                  className="w-full bg-white/5 border border-white/10 rounded-lg p-2.5 focus:outline-none focus:border-brand-gold text-white text-xs"
                />
              </div>
              <div>
                <textarea
                  required
                  placeholder="Escreva a oferta digital..."
                  value={promoMessage}
                  rows={2}
                  onChange={(e) => setPromoMessage(e.target.value)}
                  className="w-full bg-white/5 border border-white/10 rounded-lg p-2.5 focus:outline-none focus:border-brand-gold text-white text-xs"
                ></textarea>
              </div>

              <button
                type="submit"
                className="w-full bg-[#C5A028] hover:bg-[#A3821C] text-black font-bold uppercase tracking-widest text-[9px] py-2.5 rounded-lg flex items-center justify-center gap-1.5 cursor-pointer transition-colors"
              >
                <Send className="w-3.5 h-3.5" />
                Disparar Campanha Premium
              </button>
            </form>
          </div>

        </div>

      </div>

    </div>
  );
}
