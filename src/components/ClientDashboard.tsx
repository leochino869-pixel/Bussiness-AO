import React, { useState } from "react";
import { Order } from "../types";
import { formatCurrency } from "../utils";
import { 
  User, ShieldCheck, MapPin, Truck, CheckCircle, Package, ExternalLink, Calendar, 
  Receipt, Search, Coins, Gift, Copy, Check, Sparkles, Award, ShieldAlert, Clock, Loader2, FileText
} from "lucide-react";

interface ClientDashboardProps {
  orders: Order[];
  currency: string;
  customVouchers: { code: string; discountRate: number; used: boolean }[];
  spentPoints: number;
  onGenerateVoucher: (discountRate: number, costPoints: number) => string;
  setView: (view: any) => void;
}

export default function ClientDashboard({ 
  orders, 
  currency, 
  customVouchers, 
  spentPoints, 
  onGenerateVoucher,
  setView
}: ClientDashboardProps) {
  const [searchTrackingId, setSearchTrackingId] = useState("");
  const [selectedTrackedOrder, setSelectedTrackedOrder] = useState<Order | null>(orders[0] || null);
  const [simulatedStatuses, setSimulatedStatuses] = useState<Record<string, 'Pendente' | 'Pago' | 'Enviado' | 'Entregue'>>({});

  const mockUser = {
    name: "Manuel Gonçalves",
    email: "manuel.g@ao.com",
    phone: "+244 924 888 777",
    accountType: "Membro Premium Elite",
    joined: "janeiro de 2026",
    creditLimit: 5000000,
    ordersCount: orders.length,
    avatarName: "MG"
  };

  const handleSearchTracking = (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchTrackingId.trim()) return;
    const found = orders.find(
      o => o.id.toLowerCase() === searchTrackingId.trim().toLowerCase() || 
           o.trackingCode.toLowerCase() === searchTrackingId.trim().toLowerCase()
    );
    if (found) {
      setSelectedTrackedOrder(found);
    } else {
      alert("Encomenda não encontrada na base de dados BUSINESS AO.");
    }
  };

  // Helper to resolve status timeline index
  const getStatusIndex = (status: string) => {
    switch (status) {
      case "Pendente": return 0;
      case "Pago": return 1;
      case "Enviado": return 2;
      case "Entregue": return 3;
      default: return 0;
    }
  };

  const getDisplayStatusLabel = (status: 'Pendente' | 'Pago' | 'Enviado' | 'Entregue') => {
    switch (status) {
      case 'Pendente':
        return 'Em processamento (Aguardando Confirmação)';
      case 'Pago':
        return 'Em processamento (Preparado para Envio)';
      case 'Enviado':
        return 'Em trânsito';
      case 'Entregue':
        return 'Entregue';
      default:
        return 'Em processamento';
    }
  };

  const getTimelineEvents = (order: Order, status: 'Pendente' | 'Pago' | 'Enviado' | 'Entregue') => {
    const purchaseDate = order.date;
    
    return [
      {
        title: "Pedido Recebido na Central",
        time: `${purchaseDate} - 09:30`,
        loc: "Escritório de Controlo Central BUSINESS AO (Luanda)",
        desc: "O pedido foi registado eletronicamente e aguarda reconciliação de depósito bancário/crédito.",
        status: "completed",
        type: "file-text"
      },
      {
        title: "Pagamento Verificado & Faturado",
        time: `${purchaseDate} - 11:45`,
        loc: "Telemática Corporativa BUSINESS AO",
        desc: "Transação faturada sob o NIF do cliente. Certificação fiscal ativa.",
        status: status === "Pendente" ? "pending" : "completed",
        type: "receipt"
      },
      {
        title: "Processamento e Selagem",
        time: `${purchaseDate} - 15:30`,
        loc: "Armazém Premium de Luanda",
        desc: "Artigo verificado, higienizado e embalado de forma segura com selos físicos invioláveis.",
        status: status === "Pendente" ? "pending" : status === "Pago" ? "active" : "completed",
        type: "package"
      },
      {
        title: "Despacho DHL Express (Em Trânsito)",
        time: `${purchaseDate} - 17:15`,
        loc: "Terminal Aeroportuário Internacional (Sorteio Cargo)",
        desc: `Guia de transporte DHL emitida e despachada para entrega sob escolta especializada. Código: ${order.trackingCode}.`,
        status: (status === "Pendente" || status === "Pago") ? "pending" : status === "Enviado" ? "active" : "completed",
        type: "truck"
      },
      {
        title: "Entrega Final ao Destinatário",
        time: status === "Entregue" ? `${purchaseDate} - 18:00 (Concluído)` : "Planeado nas próximas 48h",
        loc: `${order.address.street}, ${order.address.municipality}, ${order.address.province}`,
        desc: "Roteiro logístico finalizado. Assinatura recolhida e comprovativo premium enviado por e-mail.",
        status: status === "Entregue" ? "completed" : "pending",
        type: "check-circle"
      }
    ];
  };

  const statusSteps = [
    { label: "Pendente", desc: "Aguardando confirmação e verificação de fundos" },
    { label: "Em processamento", desc: "Pagamento aprovado. Embalando artigo sob selo premium" },
    { label: "Em trânsito", desc: "Despachado com segurança via DHL Express" },
    { label: "Entregue", desc: "Chegou ao local de destino. Assinatura colhida" }
  ];

  // Loyalty and Cashback Points calculation
  const totalSpent = orders.reduce((sum, o) => sum + o.totalAOA, 0);
  const baselinePoints = 350; // Give a nice starting baseline so they have high fidelity points to convert immediately
  const pointsEarnedFromPurchases = Math.floor(totalSpent / 10000); // 1 point per 10,000 Kz spent
  const totalPointsAcumulated = baselinePoints + pointsEarnedFromPurchases;
  const availablePoints = Math.max(0, totalPointsAcumulated - spentPoints);
  
  // Point values in Kwanza conversion: say, 1 point corresponds to 50 KzAOA estimated cashback equivalence!
  const equivalentCashbackVal = availablePoints * 50;

  // Determine Tier and labels
  let tierLabel = "Elite Bronze";
  let tierClass = "from-amber-700/80 to-amber-950 text-amber-200 border-amber-600/30";
  let tierBadge = "👑 Bronze";
  if (totalPointsAcumulated >= 1200) {
    tierLabel = "Absolute Diamond";
    tierClass = "from-cyan-700/80 to-cyan-950 text-cyan-200 border-cyan-500/30";
    tierBadge = "💎 Diamante Absoluto";
  } else if (totalPointsAcumulated >= 700) {
    tierLabel = "Patrono de Prestige Ouro";
    tierClass = "from-[#C5A028]/80 to-amber-950 text-yellow-105 border-[#C5A028]/40";
    tierBadge = "🏆 Ouro Prestígio";
  } else if (totalPointsAcumulated >= 400) {
    tierLabel = "Membro Prata Premium";
    tierClass = "from-slate-500 to-slate-800 text-slate-100 border-slate-500/30";
    tierBadge = "⭐️ Prata Premium";
  }

  // Redeem vouchers available
  const rewardVouchersCatalog = [
    { title: "Cupão de Cashback Bronze", rate: 0.10, pointsCost: 300, desc: "Aplica 10% de desconto integral no checkout" },
    { title: "Cupão de Cashback Prata", rate: 0.15, pointsCost: 500, desc: "Aplica 15% de desconto integral no checkout" },
    { title: "Cupão de Cashback Ouro", rate: 0.25, pointsCost: 800, desc: "Aplica 25% de desconto integral no checkout" },
    { title: "Cupão de Cashback Diamante", rate: 0.35, pointsCost: 1100, desc: "Aplica 35% de desconto de prestígio no checkout" },
  ];

  const [copiedCode, setCopiedCode] = useState<string | null>(null);
  const [redeemSuccess, setRedeemSuccess] = useState<string | null>(null);

  const handleCopyCode = (code: string) => {
    navigator.clipboard.writeText(code);
    setCopiedCode(code);
    setTimeout(() => setCopiedCode(null), 2000);
  };

  const handleRedeemVoucher = (rate: number, cost: number) => {
    if (availablePoints < cost) return;
    const generatedCode = onGenerateVoucher(rate, cost);
    setRedeemSuccess(`Sucesso! Criou o cupão "${generatedCode}". Copie-o no painel abaixo para usar no carrinho.`);
    setTimeout(() => setRedeemSuccess(null), 6000);
  };

  return (
    <div className="bg-[#050505] text-white py-8 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto space-y-8 animate-fade-in">
      
      {/* Upper Brand Badge */}
      <div className="flex flex-col md:flex-row md:items-center justify-between border-b border-white/10 pb-6 gap-4">
        <div>
          <span className="text-xs text-brand-gold font-display font-semibold tracking-widest uppercase">ÁREA DO CLIENTE</span>
          <h2 className="text-3xl font-display font-bold text-white tracking-tight mt-1">
            Minha Conta de <span className="text-brand-gold">Prestígio</span>
          </h2>
          <p className="text-xs text-gray-400 mt-1">Gestão de encomendas, faturas e rastreios de alta segurança DHL para Angola e Exterior.</p>
        </div>
        <div className="flex items-center gap-2 text-[10px] font-mono text-gray-400 bg-white/5 border border-white/10 px-4 py-2 rounded-lg">
          <span className="w-1.5 h-1.5 rounded-full bg-green-500 animate-ping"></span>
          <span>Nível de Enlace de Criptografia Integrado SSL</span>
        </div>
      </div>

      {/* Grid of Profile Metadata and Tracking Tool */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Left Column Profile Summary Card */}
        <div className="bg-[#0A0A0A] rounded-2xl p-6 border border-white/10 shadow-xl space-y-6 flex flex-col justify-between">
          <div className="space-y-6">
            <div className="flex items-center gap-4">
              <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-brand-blue to-black border border-[#C5A028]/40 flex items-center justify-center">
                <span className="text-2xl font-display font-bold text-brand-gold">{mockUser.avatarName}</span>
              </div>
              <div>
                <h3 className="font-display font-medium text-lg text-white">{mockUser.name}</h3>
                <span className="inline-block bg-[#002366] text-[#C5A028] text-[9px] font-bold tracking-widest px-2.5 py-0.5 rounded-full uppercase border border-[#C5A028]/20">
                  {mockUser.accountType}
                </span>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4 bg-white/5 p-4 rounded-xl border border-white/5 font-mono">
              <div>
                <span className="text-[10px] text-gray-500 block uppercase">Limiares de Crédito</span>
                <span className="text-xs text-green-400 font-bold">{formatCurrency(mockUser.creditLimit, currency)}</span>
              </div>
              <div>
                <span className="text-[10px] text-gray-500 block uppercase">Registos Gerais</span>
                <span className="text-xs text-white font-bold">{mockUser.ordersCount} Encomendas</span>
              </div>
            </div>

            <div className="space-y-3.5 text-xs">
              <div className="flex items-center gap-2.5 text-gray-300">
                <User className="w-4 h-4 text-brand-gold shrink-0" />
                <span>ID: <code className="text-white font-mono bg-white/5 px-1.5 py-0.5 text-[10px] rounded">AO-USR-930491</code></span>
              </div>
              <div className="flex items-center gap-2.5 text-gray-300">
                <ShieldCheck className="w-4 h-4 text-brand-gold shrink-0" />
                <span>NIF de Faturação: <strong className="text-white">AO-29384910</strong></span>
              </div>
              <div className="flex items-center gap-2.5 text-gray-300">
                <MapPin className="w-4 h-4 text-brand-gold shrink-0" />
                <span>Luanda, Talatona (Residência Principal)</span>
              </div>
            </div>
          </div>

          {/* KYC Identity Verification Status Card */}
          <div className="p-4 rounded-xl bg-amber-950/15 border border-amber-500/20 text-amber-200 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-[10px] text-amber-400 font-bold uppercase tracking-widest flex items-center gap-1">
                <ShieldAlert className="w-3.5 h-3.5" /> Estágio de Identidade
              </span>
              <span className="px-2 py-0.5 text-[8px] bg-amber-500/10 text-amber-400 font-mono tracking-widest rounded-full uppercase border border-amber-550/20">
                Pendente
              </span>
            </div>
            <p className="text-[11px] text-gray-400 leading-normal">
              A sua conta requer certificação para desbloquear limites superiores a 5.000.000 Kz e pagamentos imediatos.
            </p>
            <button
              onClick={() => setView("account-verification")}
              className="w-full text-center py-2 bg-gradient-to-r from-amber-500 to-yellow-600 hover:from-amber-600 hover:to-yellow-700 text-black font-bold text-[10px] uppercase tracking-wider rounded-lg transition-all cursor-pointer shadow-md"
            >
              Completar KYC (Passaporte/BI & Vídeo)
            </button>
          </div>

          <div className="p-4 rounded-xl bg-gradient-to-tr from-brand-blue/30 to-black border border-brand-blue/40">
            <span className="text-[9px] text-[#C5A028] font-bold block uppercase tracking-widest mb-1">Garantia BUSINESS AO</span>
            <p className="text-[11px] text-gray-300 leading-normal">
              Todas as expedições contam com seguro contra danos e furtos. No envio interprovincial, a mercadoria viaja selada.
            </p>
          </div>
        </div>

        {/* Middle/Right: Interactive Timeline Tracker */}
        <div className="lg:col-span-2 bg-[#0A0A0A] rounded-2xl p-6 border border-white/10 shadow-xl space-y-6 flex flex-col">
          
          {/* Tracking Search code */}
          <div className="flex flex-col md:flex-row md:items-center justify-between border-b border-white/5 pb-4 gap-4">
            <div>
              <h3 className="font-display font-medium text-base text-white">Rastreador de Encomendas em Tempo Real</h3>
              <p className="text-[11px] text-gray-400">Insira o código da encomenda (ex: ORD-9284-AO) para ver a viagem.</p>
            </div>
            
            <form onSubmit={handleSearchTracking} className="flex gap-2 shrink-0">
              <div className="relative">
                <Search className="absolute left-3 top-2.5 w-3.5 h-3.5 text-gray-500" />
                <input
                  type="text"
                  placeholder="Código da Encomenda..."
                  value={searchTrackingId}
                  onChange={(e) => setSearchTrackingId(e.target.value)}
                  className="bg-white/5 border border-white/10 rounded-lg pl-9 pr-4 py-2 text-xs focus:outline-none focus:border-brand-gold/60 w-44 font-mono text-white"
                />
              </div>
              <button 
                type="submit" 
                className="bg-[#C5A028] hover:bg-[#A3821C] text-black font-semibold text-xs px-4 py-2 rounded-lg transition-all uppercase tracking-widest cursor-pointer"
              >
                Rastrear
              </button>
            </form>
          </div>

          {selectedTrackedOrder ? (
            <div className="space-y-6">
              
              {/* Active Header */}
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4 bg-[#111] p-4 rounded-xl border border-white/5 text-xs">
                <div>
                  <span className="text-gray-500 block uppercase text-[10px]">Identificador do Pedido</span>
                  <span className="font-mono font-bold text-white block mt-0.5">{selectedTrackedOrder.id}</span>
                </div>
                <div>
                  <span className="text-gray-500 block uppercase text-[10px]">Código Logístico DHL</span>
                  <span className="font-mono font-bold text-brand-gold block mt-0.5">{selectedTrackedOrder.trackingCode}</span>
                </div>
                <div>
                  <span className="text-gray-500 block uppercase text-[10px]">Data de Compra</span>
                  <span className="text-white block mt-0.5 font-mono">{selectedTrackedOrder.date}</span>
                </div>
                <div>
                  <span className="text-gray-500 block uppercase text-[10px] flex items-center gap-1">
                    <span className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse"></span> Estado Atualizado
                  </span>
                  <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-brand-blue/30 text-[#C5A028] mt-0.5 border border-[#C5A028]/20">
                    {getDisplayStatusLabel(simulatedStatuses[selectedTrackedOrder.id] || selectedTrackedOrder.status)}
                  </span>
                </div>
              </div>

              {/* Real-Time Status Simulation Tool */}
              <div className="bg-white/5 border border-white/10 rounded-xl p-4 flex flex-col md:flex-row items-center justify-between gap-4">
                <div className="space-y-1">
                  <span className="text-[10px] text-brand-gold uppercase font-mono tracking-widest font-bold flex items-center gap-1.5">
                    <Sparkles className="w-3.5 h-3.5 text-brand-gold animate-spin" /> Simulador de Fluxo Logístico (Real-Time Demo)
                  </span>
                  <p className="text-[11px] text-gray-300">
                    Clique nos botões para simular uma atualização de satélite ou status logístico em tempo real.
                  </p>
                </div>
                
                <div className="flex flex-wrap gap-2 shrink-0">
                  {(['Pendente', 'Pago', 'Enviado', 'Entregue'] as const).map((st) => {
                    const active = (simulatedStatuses[selectedTrackedOrder.id] || selectedTrackedOrder.status) === st;
                    const getPtLabel = (s: string) => {
                      if (s === 'Pendente') return '1. Recebido';
                      if (s === 'Pago') return '2. Processamento';
                      if (s === 'Enviado') return '3. Em Trânsito';
                      return '4. Entregue';
                    };
                    return (
                      <button
                        key={st}
                        onClick={() => {
                          setSimulatedStatuses(prev => ({
                            ...prev,
                            [selectedTrackedOrder.id]: st
                          }));
                        }}
                        className={`px-3 py-1.5 text-[10px] font-mono font-bold tracking-wider rounded-lg transition-all border cursor-pointer ${
                          active 
                            ? "bg-brand-gold text-black border-brand-gold shadow-md scale-105" 
                            : "bg-white/5 border-white/10 text-gray-400 hover:bg-white/10 hover:text-white"
                        }`}
                      >
                        {getPtLabel(st)}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Custom High-Fidelity Progress Bar */}
              <div className="bg-[#111] p-6 rounded-xl border border-white/5 space-y-8">
                <div className="flex justify-between items-center">
                  <h4 className="text-xs text-gray-400 font-bold uppercase tracking-wider">Barra de Progresso do Rastreio</h4>
                  <div className="text-[10px] font-mono text-gray-500 uppercase flex items-center gap-2">
                    <Loader2 className="w-3 h-3 text-brand-gold animate-spin" /> GPS Integrado Ativo
                  </div>
                </div>

                <div className="relative pt-2 pb-6">
                  {/* Background progress track */}
                  <div className="absolute top-5 left-0 w-full h-1.5 bg-white/5 rounded-full overflow-hidden">
                    <div 
                      className="h-full bg-gradient-to-r from-brand-blue via-brand-gold to-green-500 transition-all duration-700 ease-in-out" 
                      style={{ 
                        width: `${
                          (() => {
                            const currentSt = simulatedStatuses[selectedTrackedOrder.id] || selectedTrackedOrder.status;
                            const idx = getStatusIndex(currentSt);
                            if (idx === 0) return 12;
                            if (idx === 1) return 42;
                            if (idx === 2) return 72;
                            return 100;
                          })()
                        }%` 
                      }}
                    ></div>
                  </div>

                  {/* Checkpoints */}
                  <div className="relative flex justify-between">
                    {[
                      { l: "Recebido", d: "Criado", ic: FileText, st: "Pendente" },
                      { l: "Em Processamento", d: "Preparando", ic: Package, st: "Pago" },
                      { l: "Em Trânsito", d: "Via DHL", ic: Truck, st: "Enviado" },
                      { l: "Entregue", d: "Finalizado", ic: CheckCircle, st: "Entregue" }
                    ].map((pt, idx) => {
                      const currentSt = simulatedStatuses[selectedTrackedOrder.id] || selectedTrackedOrder.status;
                      const activeIdx = getStatusIndex(currentSt);
                      const isCompleted = idx <= activeIdx;
                      const isActive = idx === activeIdx;
                      const IconComponent = pt.ic;

                      return (
                        <div key={idx} className="flex flex-col items-center z-10">
                          <div 
                            className={`w-10 h-10 rounded-full border flex items-center justify-center transition-all duration-500 ${
                              isActive 
                                ? "bg-[#050505] border-[#C5A028] text-[#C5A028] shadow-[0_0_15px_rgba(197,160,40,0.4)] scale-110" 
                                : isCompleted 
                                  ? "bg-brand-blue border-brand-gold text-brand-gold shadow-[0_0_10px_rgba(0,35,102,0.3)]" 
                                  : "bg-[#050505] border-white/10 text-gray-600"
                            }`}
                          >
                            <IconComponent className={`w-4 h-4 ${isActive ? "animate-pulse" : ""}`} />
                          </div>
                          
                          <span className={`text-[10px] font-bold mt-2 tracking-wide ${
                            isActive ? "text-[#C5A028]" : isCompleted ? "text-gray-300" : "text-gray-600"
                          }`}>
                            {pt.l}
                          </span>
                          <span className="text-[8px] text-gray-500 font-mono tracking-wider uppercase mt-0.5">
                            {pt.d}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* Historical Timeline */}
              <div className="bg-[#111] p-6 rounded-xl border border-white/5 space-y-6">
                <div className="flex items-center justify-between border-b border-white/5 pb-3">
                  <h4 className="text-xs text-gray-400 font-bold uppercase tracking-wider flex items-center gap-1.5">
                    <Clock className="w-3.5 h-3.5 text-brand-gold" /> Historial de Registo Cronológico
                  </h4>
                  <span className="text-[9px] font-mono text-gray-500">Última atualização: Hoje às 14:32</span>
                </div>

                <div className="relative pl-6 border-l-2 border-white/5 space-y-6">
                  {getTimelineEvents(
                    selectedTrackedOrder, 
                    simulatedStatuses[selectedTrackedOrder.id] || selectedTrackedOrder.status
                  ).map((ev, idx) => {
                    const isActive = ev.status === "active";
                    const isCompleted = ev.status === "completed";

                    // Determine icon to render
                    let EvIcon = FileText;
                    if (ev.type === "receipt") EvIcon = Receipt;
                    if (ev.type === "package") EvIcon = Package;
                    if (ev.type === "truck") EvIcon = Truck;
                    if (ev.type === "check-circle") EvIcon = CheckCircle;

                    return (
                      <div key={idx} className="relative group">
                        {/* Timeline dot / bubble indicator */}
                        <div 
                          className={`absolute -left-[31px] top-0 w-4.5 h-4.5 rounded-full border flex items-center justify-center transition-all ${
                            isActive 
                              ? "bg-[#050505] border-[#C5A028] text-[#C5A028] scale-110 shadow-md animate-pulse" 
                              : isCompleted 
                                ? "bg-blend-color border-emerald-500 bg-emerald-950/80 text-emerald-400" 
                                : "bg-[#050505] border-white/5 text-gray-700"
                          }`}
                        >
                          <EvIcon className="w-2.5 h-2.5" />
                        </div>

                        {/* Event details block */}
                        <div className={`p-4 rounded-lg border transition-all ${
                          isActive 
                            ? "bg-[#002366]/20 border-[#C5A028]/40 shadow-sm" 
                            : isCompleted 
                              ? "bg-white/5 border-white/5 hover:border-white/10" 
                              : "bg-black/10 border-white/5 opacity-40 hover:opacity-50"
                        }`}>
                          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-1.5">
                            <span className={`text-[11px] font-bold uppercase tracking-wide flex items-center gap-1.5 ${
                              isActive ? "text-[#C5A028]" : isCompleted ? "text-white" : "text-gray-500"
                            }`}>
                              {ev.title}
                              {isActive && (
                                <span className="inline-block w-2 h-2 rounded-full bg-brand-gold animate-ping"></span>
                              )}
                            </span>
                            <span className="text-[10px] font-mono text-gray-500 flex items-center gap-1">
                              <Calendar className="w-3 h-3 text-brand-gold" /> {ev.time}
                            </span>
                          </div>
                          
                          <span className="text-[9px] text-gray-400 block font-sans mt-1">
                            Localização: <strong className="text-gray-300 font-mono">{ev.loc}</strong>
                          </span>
                          <p className="text-[11px] text-gray-400 mt-2 leading-relaxed">
                            {ev.desc}
                          </p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Items in that tracked order */}
              <div className="border-t border-white/5 pt-4 space-y-3">
                <span className="text-xs text-gray-400 font-bold uppercase tracking-wider">Produtos Adquiridos</span>
                <div className="space-y-2">
                  {selectedTrackedOrder.items.map((item, id) => (
                    <div key={id} className="flex justify-between items-center text-xs bg-white/5 px-4 py-2.5 rounded-lg border border-white/5">
                      <div className="flex items-center gap-2">
                        <span className="bg-brand-blue text-[#C5A028] text-[9px] font-mono px-1.5 py-0.5 rounded">x{item.qty}</span>
                        <span className="font-medium text-white">{item.name}</span>
                      </div>
                      <span className="font-mono text-gray-300">{formatCurrency(item.priceAOA, currency)}</span>
                    </div>
                  ))}
                </div>

                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center bg-[#111] p-4 rounded-xl border border-white/5 text-xs gap-3">
                  <div>
                    <span className="text-gray-500">Destinatário:</span>
                    <p className="font-medium text-white">{selectedTrackedOrder.customerName} ({selectedTrackedOrder.customerPhone})</p>
                    <span className="text-[11px] text-gray-400">{selectedTrackedOrder.address.street}, {selectedTrackedOrder.address.municipality}, {selectedTrackedOrder.address.province}</span>
                  </div>
                  <div className="text-right shrink-0">
                    <span className="text-gray-500">Valor Total Pago:</span>
                    <p className="text-base font-bold text-brand-gold font-mono">{formatCurrency(selectedTrackedOrder.totalAOA, currency)}</p>
                    <p className="text-[10px] text-gray-400 italic">Despesas de envio: {formatCurrency(selectedTrackedOrder.deliveryCostAOA, currency)}</p>
                  </div>
                </div>
              </div>

            </div>
          ) : (
            <div className="flex-1 flex flex-col items-center justify-center py-12 text-center">
              <Truck className="w-12 h-12 text-gray-600 mb-3 animate-pulse" />
              <p className="text-sm font-display text-gray-400">Nenhuma encomenda ativa selecionada para rastreamento.</p>
              <p className="text-xs text-gray-550 mt-1">Insira uma referência no formulário acima ou selecione na listagem abaixo.</p>
            </div>
          )}

        </div>

      </div>

      {/* SECTION: Cashback e Pontos de Fidelidade */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Left column: Cashback Overview card */}
        <div className="bg-[#0A0A0A] rounded-2xl p-6 border border-white/10 shadow-xl flex flex-col justify-between space-y-6 relative overflow-hidden">
          {/* Subtle background glow */}
          <div className="absolute top-0 right-0 w-32 h-32 bg-[#C5A028]/5 rounded-full blur-3xl pointer-events-none"></div>
          
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <div className="p-2.5 rounded-xl bg-gradient-to-br from-[#C5A028]/25 to-black border border-[#C5A028]/35 text-[#C5A028]">
                <Coins className="w-5 h-5 animate-pulse" />
              </div>
              <div>
                <span className="text-[10px] text-[#C5A028] font-mono tracking-widest block uppercase">Prestige Club AO</span>
                <h3 className="text-lg font-display font-bold text-white">Cashback & Pontos</h3>
              </div>
            </div>

            <p className="text-xs text-gray-400 leading-relaxed">
              Como membro premium da <strong className="text-white">BUSINESS AO</strong>, acumula pontos de prestígio em cada compra direta ou de parceiros. Converta-os instantaneamente em cupões e compre marcas icónicas com grandes descontos.
            </p>

            {/* Metrics */}
            <div className="grid grid-cols-2 gap-3 pt-2">
              <div className="bg-white/5 p-3.5 rounded-xl border border-white/5 space-y-1">
                <span className="text-[9px] text-gray-500 uppercase tracking-wider block font-mono">Disponíveis</span>
                <span className="text-xl font-bold font-mono text-[#C5A028] block">{availablePoints} Pt</span>
                <span className="text-[10px] text-gray-400 block font-sans">Para resgatar</span>
              </div>
              <div className="bg-white/5 p-3.5 rounded-xl border border-white/5 space-y-1">
                <span className="text-[9px] text-gray-500 uppercase tracking-wider block font-mono">Total Acumulado</span>
                <span className="text-xl font-bold font-mono text-white block">{totalPointsAcumulated} Pt</span>
                <span className="text-[10px] text-gray-400 block font-sans">Histórico geral</span>
              </div>
            </div>

            {/* Loyalty tier bar */}
            <div className={`p-4 rounded-xl bg-gradient-to-br ${tierClass} border space-y-2`}>
              <div className="flex justify-between items-center">
                <span className="text-[10px] uppercase font-mono tracking-wider font-bold text-white">Nível de Conta:</span>
                <span className="text-xs font-bold font-display px-2 py-0.5 rounded-full bg-black/40 border border-white/10">{tierBadge}</span>
              </div>
              <p className="text-[11px] leading-relaxed opacity-90 text-white">
                Está classificado como <strong className="underline">{tierLabel}</strong>. Acumula 1 ponto de fidelidade por cada 10,000 Kz faturados no marketplace.
              </p>
            </div>
          </div>

          <div className="pt-2 border-t border-white/5 space-y-1">
            <span className="text-[9px] text-gray-400 uppercase font-mono block">Cashback Estimado Equivalente</span>
            <div className="flex justify-between items-center">
              <span className="text-xs text-gray-300 font-sans">Vantagem de resgate estimado:</span>
              <span className="text-sm font-semibold text-green-400 font-mono">~ {formatCurrency(equivalentCashbackVal, "AOA")}</span>
            </div>
          </div>
        </div>

        {/* Middle/Right: Catalog and Converted logs */}
        <div className="lg:col-span-2 space-y-6">
          
          <div className="bg-[#0A0A0A] rounded-2xl p-6 border border-white/10 shadow-xl space-y-4">
            <div>
              <h4 className="font-display font-medium text-sm text-white flex items-center gap-1.5">
                <Gift className="w-4 h-4 text-[#C5A028]" />
                Deseja converter pontos em Vouchers?
              </h4>
              <p className="text-[11px] text-gray-400">Escolha o seu nível de benefício e resgate o cupão de desconto premium.</p>
            </div>

            {redeemSuccess && (
              <div className="p-3 bg-emerald-950/40 border border-emerald-500/30 text-emerald-300 rounded-xl text-xs flex items-center gap-2 animate-bounce">
                <Sparkles className="w-4 h-4 text-[#C5A028] flex-shrink-0 animate-spin" />
                <span>{redeemSuccess}</span>
              </div>
            )}

            {/* Grid of Redeem cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs font-sans">
              {rewardVouchersCatalog.map((v, i) => {
                const canRedeem = availablePoints >= v.pointsCost;
                const progressPercent = Math.min(100, (availablePoints / v.pointsCost) * 100);

                return (
                  <div key={i} className="bg-white/5 border border-white/5 p-4 rounded-xl flex flex-col justify-between space-y-3 relative hover:border-white/15 transition-all">
                    <div className="space-y-1">
                      <div className="flex justify-between items-start">
                        <span className="font-bold text-white text-xs">{v.title}</span>
                        <span className="text-[10px] text-[#C5A028] bg-[#C5A028]/10 px-2 py-0.5 rounded border border-[#C5A028]/20 font-mono font-bold">
                          {v.rate * 100}% Desconto
                        </span>
                      </div>
                      <p className="text-[11px] text-gray-400 leading-normal">{v.desc}</p>
                    </div>

                    <div className="space-y-2">
                      <div className="flex justify-between text-[10px] text-gray-400 font-mono">
                        <span>Progresso de Pontos</span>
                        <span>{availablePoints} / {v.pointsCost} Pt</span>
                      </div>
                      
                      {/* Visual progress bar */}
                      <div className="w-full bg-black h-2.5 rounded-full overflow-hidden border border-white/5 p-0.5">
                        <div 
                          className={`h-full rounded-full transition-all duration-500 ${canRedeem ? "bg-gradient-to-r from-green-500 to-emerald-400" : "bg-gradient-to-r from-[#C5A028]/80 to-[#A3821C]"}`}
                          style={{ width: `${progressPercent}%` }}
                        ></div>
                      </div>

                      {canRedeem ? (
                        <button
                          onClick={() => handleRedeemVoucher(v.rate, v.pointsCost)}
                          className="w-full py-2 bg-[#C5A028] hover:bg-[#A3821C] text-black font-semibold uppercase tracking-wider text-[10px] rounded-lg transition-all cursor-pointer flex items-center justify-center gap-1.5"
                        >
                          <Gift className="w-3.5 h-3.5 text-black" />
                          Resgatar por {v.pointsCost} Pts
                        </button>
                      ) : (
                        <div className="w-full py-2 bg-white/5 text-gray-500 font-semibold uppercase tracking-wider text-[10px] rounded-lg text-center cursor-not-allowed border border-white/5">
                          Faltam {v.pointsCost - availablePoints} pontos
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Active vouchers generated list */}
          <div className="bg-[#0A0A0A] rounded-2xl p-6 border border-white/10 shadow-xl space-y-4">
            <div>
              <h4 className="font-display font-medium text-xs text-white uppercase tracking-widest text-[#C5A028]">Os Meus Cupões de Cashback</h4>
              <p className="text-[11px] text-gray-400 mt-1">Copie os códigos gerados e insira no formulário de cupões do carrinho para deduzir o valor da compra.</p>
            </div>

            {customVouchers.length === 0 ? (
              <div className="text-center py-6 border border-dashed border-white/5 rounded-xl text-gray-500 text-xs font-mono">
                Ainda não resgatou nenhum cupão de cashback nesta conta. Use os seus Pontos acumulados acima.
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                {customVouchers.map((v, i) => (
                  <div key={i} className={`p-3 rounded-xl border flex justify-between items-center transition-all ${
                    v.used 
                      ? "bg-black/40 border-white/5 opacity-50" 
                      : "bg-[#002366]/10 border-[#C5A028]/30 hover:border-[#C5A028]/50"
                  }`}>
                    <div className="space-y-1">
                      <div className="flex items-center gap-1.5">
                        <span className="font-mono font-bold text-white text-sm tracking-wider">{v.code}</span>
                        {v.used ? (
                          <span className="bg-red-950/40 text-red-400 text-[8px] font-bold uppercase tracking-wider px-1.5 py-0.5 rounded border border-red-500/20 font-mono">
                            Usado
                          </span>
                        ) : (
                          <span className="bg-emerald-950/45 text-emerald-400 text-[8px] font-bold uppercase tracking-wider px-1.5 py-0.5 rounded border border-emerald-500/20 font-mono">
                            Disponível
                          </span>
                        )}
                      </div>
                      <p className="text-[10px] text-gray-400 font-mono font-semibold text-[#C5A028]">Aplica {v.discountRate * 100}% Desconto</p>
                      <p className="text-[9px] text-gray-500 font-sans">{v.used ? "Desconto já aplicado em compra" : "Disponível para qualquer carrinho"}</p>
                    </div>

                    {!v.used && (
                      <button
                        onClick={() => handleCopyCode(v.code)}
                        className={`py-1.5 px-3 rounded-lg border transition-all cursor-pointer flex items-center justify-center gap-1 ${
                          copiedCode === v.code 
                            ? "bg-green-600/20 border-green-500 text-green-400" 
                            : "bg-white/5 border-white/10 text-gray-300 hover:bg-white/10"
                        }`}
                        title="Copiar Código"
                      >
                        {copiedCode === v.code ? (
                          <Check className="w-3.5 h-3.5 text-green-400" />
                        ) : (
                          <Copy className="w-3.5 h-3.5 text-[#C5A028]" />
                        )}
                        <span className="text-[10px] font-bold tracking-wider font-mono">{copiedCode === v.code ? "Copiado" : "Copiar"}</span>
                      </button>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>

        </div>

      </div>

      {/* Orders List Section */}
      <div className="bg-[#0A0A0A] rounded-2xl p-6 border border-white/10 shadow-xl space-y-4">
        <div>
          <h3 className="font-display font-medium text-base text-white">Histórico Geral de Compras</h3>
          <p className="text-xs text-gray-400">Consulte ou reative encomendas de luxo efetuadas na plataforma.</p>
        </div>

        {orders.length === 0 ? (
          <div className="text-center py-8 border border-dashed border-white/10 rounded-xl text-gray-500 text-xs">
            Nenhum registo de compra verificado na sua sessão corporativa.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="border-b border-white/10 text-gray-400 font-mono">
                  <th className="py-3 px-4 font-normal uppercase">ID Pedido</th>
                  <th className="py-3 px-4 font-normal uppercase">Data</th>
                  <th className="py-3 px-4 font-normal uppercase">Morada</th>
                  <th className="py-3 px-4 font-normal uppercase">Método Pago</th>
                  <th className="py-3 px-4 font-normal uppercase">Total</th>
                  <th className="py-3 px-4 font-normal uppercase">Logística</th>
                  <th className="py-3 px-4 font-normal uppercase text-center">Ações</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5 font-sans">
                {orders.map((o) => (
                  <tr key={o.id} className="hover:bg-white/5 transition-colors">
                    <td className="py-4 px-4 font-mono font-bold text-white">{o.id}</td>
                    <td className="py-4 px-4 text-gray-400 font-mono">{o.date}</td>
                    <td className="py-4 px-4 text-gray-300">
                      <strong>{o.address.province}</strong>, {o.address.municipality}
                    </td>
                    <td className="py-4 px-4 text-gray-300">
                      <span className="px-2 py-1 bg-[#111] rounded border border-white/5">{o.paymentMethod}</span>
                    </td>
                    <td className="py-4 px-4 font-mono font-semibold text-brand-gold">{formatCurrency(o.totalAOA, currency)}</td>
                    <td className="py-4 px-4">
                      <span className={`inline-block text-[10px] font-bold px-2 py-0.5 rounded-full ${
                        o.status === "Pago" 
                          ? "bg-blue-900/40 text-blue-300 border border-blue-500/30" 
                          : o.status === "Enviado"
                            ? "bg-amber-900/40 text-amber-300 border border-amber-500/30 animate-pulse"
                            : o.status === "Entregue"
                              ? "bg-green-900/40 text-green-300 border border-green-500/30"
                              : "bg-gray-900 text-gray-400 border border-gray-800"
                      }`}>
                        {o.status}
                      </span>
                    </td>
                    <td className="py-4 px-4 text-center">
                      <button
                        onClick={() => setSelectedTrackedOrder(o)}
                        className="text-[#C5A028] hover:text-white text-[10px] font-bold uppercase tracking-wider underline cursor-pointer"
                      >
                        Visualizar Viagem
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

    </div>
  );
}
