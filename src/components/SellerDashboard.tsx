import React, { useState } from "react";
import { Seller, Product } from "../types";
import { formatCurrency } from "../utils";
import { 
  PlusCircle, Store, Cpu, Check, Trash2, ArrowUpRight, DollarSign, ListFilter, CreditCard, Sparkles, ShoppingBag, Globe2, Layers, RefreshCw, TrendingUp, Calendar, FileText, Printer
} from "lucide-react";
import { 
  ResponsiveContainer, AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, Legend 
} from "recharts";
import BiometricAuthenticator from "./BiometricAuthenticator";

interface SellerDashboardProps {
  sellers: Seller[];
  products: Product[];
  currency: string;
  onAddProduct: (newProd: Partial<Product>) => Promise<any>;
  onDeleteProduct: (id: string) => Promise<any>;
  onRegisterSeller: (newSeller: Partial<Seller>) => Promise<any>;
  onTriggerDropshipImport: (platform: string) => Promise<any>;
}

export default function SellerDashboard({
  sellers,
  products,
  currency,
  onAddProduct,
  onDeleteProduct,
  onRegisterSeller,
  onTriggerDropshipImport
}: SellerDashboardProps) {
  
  // Dashboard Modes
  const [activeSellerId, setActiveSellerId] = useState<string>("vendedor-luxo-ao");
  const [showRegisterForm, setShowRegisterForm] = useState(false);
  const [isImporting, setIsImporting] = useState<string | null>(null);
  const [chartPeriod, setChartPeriod] = useState<"daily" | "monthly">("daily");

  // Biometric Authentication Simulation States
  const [bioOpen, setBioOpen] = useState(false);
  const [bioPurpose, setBioPurpose] = useState<"login" | "checkout">("login");
  const [pendingSellerId, setPendingSellerId] = useState<string | null>(null);

  const handleExportPDF = () => {
    // Generate beautiful printable window / PDF target
    const printWindow = window.open("", "_blank", "width=900,height=800");
    if (!printWindow) {
      alert("Por favor autorize popups para descarregar o relatório PDF!");
      return;
    }

    const reportDate = new Date().toLocaleDateString("pt-AO", {
      year: "numeric",
      month: "long",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit"
    });

    const isLuxo = activeSellerId === "vendedor-luxo-ao";
    const commissionRate = activeSeller?.plan === "Starter" ? 0.05 : activeSeller?.plan === "Pro" ? 0.03 : 0.02;
    const commissionValue = totalVolumeSum * commissionRate;
    const netPayout = totalVolumeSum - commissionValue;

    // Build invoice listings
    let itemsHTML = "";
    salesData.forEach((row) => {
      const rowVolume = row.volume;
      const rowCommission = rowVolume * commissionRate;
      const rowNet = rowVolume - rowCommission;
      itemsHTML += `
        <tr style="border-bottom: 1px solid #eee; font-family: monospace;">
          <td style="padding: 10px; text-align: left;">${row.name}</td>
          <td style="padding: 10px; text-align: right;">${row.transacoes}</td>
          <td style="padding: 10px; text-align: right;">${rowVolume.toLocaleString("pt-AO")} AOA</td>
          <td style="padding: 10px; text-align: right;">${rowCommission.toLocaleString("pt-AO")} AOA</td>
          <td style="padding: 10px; text-align: right; font-weight: bold; color: #10b981;">${rowNet.toLocaleString("pt-AO")} AOA</td>
        </tr>
      `;
    });

    const bodyContent = `
      <html>
        <head>
          <title>BUSINESS AO - Relatorio de Faturamento - ${activeSeller?.name}</title>
          <style>
            body { font-family: 'Helvetica Neue', Helvetica, Arial, sans-serif; color: #333; margin: 0; padding: 40px; }
            .header { display: flex; justify-content: space-between; border-bottom: 2px solid #002366; padding-bottom: 20px; margin-bottom: 30px; }
            .logo { font-size: 24px; font-weight: bold; color: #002366; }
            .logo span { color: #C5A028; }
            .meta-title { text-align: right; }
            .title { font-size: 20px; font-weight: bold; text-transform: uppercase; margin: 0; color: #002366; }
            .date { font-size: 11px; color: #666; margin-top: 5px; }
            .seller-info { margin-bottom: 30px; background: #f9f9f9; padding: 20px; border-radius: 8px; border: 1px solid #eee; }
            .grid { display: grid; grid-template-cols: 1fr 1fr; gap: 20px; font-size: 12px; }
            .grid strong { color: #111; }
            .stats-grid { display: grid; grid-template-cols: 1fr 1fr 1fr; gap: 20px; margin-bottom: 30px; }
            .stat-card { border: 1px solid #ddd; border-top: 4px solid #C5A028; padding: 15px; border-radius: 6px; text-align: center; }
            .stat-card h4 { margin: 0; font-size: 11px; color: #666; text-transform: uppercase; }
            .stat-card p { margin: 5px 0 0 0; font-size: 18px; font-weight: bold; color: #111; }
            .transactions { width: 100%; border-collapse: collapse; font-size: 11px; margin-bottom: 40px; }
            .transactions th { background: #002366; color: white; padding: 10px; font-weight: bold; text-transform: uppercase; }
            .footer { border-top: 1px solid #ddd; padding-top: 20px; display: flex; justify-content: space-between; font-size: 10px; color: #777; }
            .stamp { border: 2px dashed #C5A028; padding: 10px; border-radius: 6px; color: #C5A028; font-weight: bold; text-transform: uppercase; display: inline-block; transform: rotate(-3deg); }
          </style>
        </head>
        <body onload="window.print();">
          <div class="header">
            <div class="logo">BUSINESS <span>AO</span></div>
            <div class="meta-title">
              <div class="title">Demonstracao Contabilistica Oficial</div>
              <div class="date">Processado em: ${reportDate}</div>
            </div>
          </div>

          <div class="seller-info">
            <h3 style="margin-top: 0; color: #002366; font-size: 14px; text-transform: uppercase; border-bottom: 1px solid #eee; padding-bottom: 8px;">DADOS CADASTRAIS DO VENDEDOR</h3>
            <div class="grid">
              <div>
                <strong>Denominacao:</strong> ${activeSeller?.name}<br/>
                <strong>NIF Regulador:</strong> ${activeSeller?.nif}<br/>
                <strong>Correio Eletronico:</strong> ${activeSeller?.email || 'geral@parceiro.co.ao'}<br/>
              </div>
              <div style="text-align: right;">
                <strong>Plano de Subscricao:</strong> Partner (${activeSeller?.plan})<br/>
                <strong>Comissao de Plataforma:</strong> ${(commissionRate * 100).toFixed(0)}% fixo<br/>
                <strong>Estado de Licenca:</strong> ${activeSeller?.status} - Homologado B-AO<br/>
              </div>
            </div>
          </div>

          <div class="stats-grid">
            <div class="stat-card" style="border-top-color: #002366;">
              <h4>Faturamento Bruto (AOA)</h4>
              <p>${totalVolumeSum.toLocaleString("pt-AO")} AOA</p>
            </div>
            <div class="stat-card" style="border-top-color: #ef4444;">
              <h4>Comissoes de Mediacao</h4>
              <p>${commissionValue.toLocaleString("pt-AO")} AOA</p>
            </div>
            <div class="stat-card" style="border-top-color: #10b981;">
              <h4>Ganhos Liquidos p/ Contabilidade</h4>
              <p>${netPayout.toLocaleString("pt-AO")} AOA</p>
            </div>
          </div>

          <h3 style="color: #002366; font-size: 14px; text-transform: uppercase;">Detalhamento de Transacoes por Periodo (${chartPeriod === "daily" ? "Semanal/Diario" : "Mensal"})</h3>
          <table class="transactions">
            <thead>
              <tr>
                <th style="text-align: left;">Segmento / Periodo</th>
                <th style="text-align: right;">Transacoes Concluidas</th>
                <th style="text-align: right;">Receita Bruta</th>
                <th style="text-align: right;">Deducao (${(commissionRate * 100).toFixed(0)}%)</th>
                <th style="text-align: right;">Ganhos Liquidos</th>
              </tr>
            </thead>
            <tbody>
              ${itemsHTML}
            </tbody>
          </table>

          <div style="margin-top: 50px; text-align: center;">
            <div class="stamp">CONFORMIDADE ADCE-AO</div>
            <p style="font-size: 10px; color: #888; max-width: 500px; margin: 15px auto 0 auto;">Este extrato serve de justificativo para relatorios internos e declaracao de contas da cooperativa integrada de revenda de produtos BUSINESS AO sob o regulamento fiscal de Angola.</p>
          </div>

          <div class="footer" style="margin-top: 60px;">
            <div>BUSINESS AO Marketplace Global de Angola - Luanda, Talatona</div>
            <div>Pagina 1 de 1</div>
          </div>
        </body>
      </html>
    `;

    printWindow.document.write(bodyContent);
    printWindow.document.close();
  };

  // Sign Up Form States
  const [regName, setRegName] = useState("");
  const [regNIF, setRegNIF] = useState("");
  const [regEmail, setRegEmail] = useState("");
  const [regPhone, setRegPhone] = useState("");
  const [regPlan, setRegPlan] = useState<"Starter" | "Pro" | "Premium">("Starter");

  // Create Product Form States
  const [pName, setPName] = useState("");
  const [pCategory, setPCategory] = useState("Tecnologia");
  const [pPrice, setPPrice] = useState("");
  const [pImage, setPImage] = useState("");
  const [pDesc, setPDesc] = useState("");
  const [pSpec, setPSpec] = useState("");
  const [pType, setPType] = useState<"traditional" | "dropship" | "marketplace">("marketplace");
  const [pOrigin, setPOrigin] = useState("Parceiro Angola");
  const [pStock, setPStock] = useState("10");
  const [pLocation, setPLocation] = useState("Luanda");
  const [pBrand, setPBrand] = useState("");

  // Withdrawal Simulation State
  const [isWithdrawing, setIsWithdrawing] = useState(false);
  const [withdrawalAmount, setWithdrawalAmount] = useState("");
  const [withdrawalAcount, setWithdrawalAccount] = useState("");
  const [withdrawnSuccess, setWithdrawnSuccess] = useState(false);

  const activeSeller = sellers.find(s => s.id === activeSellerId) || sellers[0];

  const handleCreateProductSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!pName || !pPrice) {
      alert("Por favor preencha o Nome e o Preço em Kwanzas.");
      return;
    }

    const payload: Partial<Product> = {
      name: pName,
      category: pCategory,
      priceAOA: Number(pPrice),
      image: pImage || "https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=600&q=80",
      description: pDesc || "Este magnífico produto premium está listado por parceiros corporativos autorizados.",
      specification: pSpec || `Marca: ${pBrand || "Premium"} | Local: ${pLocation}`,
      sellerId: activeSeller ? activeSeller.id : "admin",
      sellerName: activeSeller ? activeSeller.name : "Parceiro Oficial",
      type: pType,
      origin: pOrigin,
      stock: Number(pStock) || 10,
      location: `${pLocation}, Angola`,
      brand: pBrand || "BUSINESS AO"
    };

    try {
      await onAddProduct(payload);
      alert("Produto lançado com sucesso no Marketplace Global de Angola!");
      // Reset
      setPName("");
      setPPrice("");
      setPImage("");
      setPDesc("");
      setPSpec("");
      setPBrand("");
    } catch (err) {
      console.error(err);
    }
  };

  const handleRegisterSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!regName || !regNIF || !regEmail) {
      alert("Nome, NIF e Email corporativo são obrigatórios.");
      return;
    }

    try {
      const data = await onRegisterSeller({
        name: regName,
        nif: regNIF,
        email: regEmail,
        phone: regPhone,
        plan: regPlan
      });
      alert(`Parabéns! O seu registo como parceiro "${regName}" foi enviado para aprovação do administrador.`);
      setShowRegisterForm(false);
      
      // Auto-switch to newly submitted seller (even if pending) for mock preview flow
      if (data && data.seller) {
        setActiveSellerId(data.seller.id);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleWithdrawalSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const amt = Number(withdrawalAmount);
    if (!amt || amt <= 0) {
      alert("Por favor insira um montante válido.");
      return;
    }
    if (activeSeller && amt > activeSeller.balance) {
      alert("O montante selecionado excede o seu saldo de faturamento disponível.");
      return;
    }

    setIsWithdrawing(true);
    setTimeout(() => {
      if (activeSeller) {
        activeSeller.balance -= amt;
      }
      setIsWithdrawing(false);
      setWithdrawnSuccess(true);
      setWithdrawalAmount("");
      setTimeout(() => setWithdrawnSuccess(false), 5000);
    }, 2000);
  };

  const handleDropshipImportClick = async (platform: string) => {
    setIsImporting(platform);
    try {
      await onTriggerDropshipImport(platform);
      alert(`Sincronização concluída com sucesso! Os produtos de luxo do catálogo global ${platform} foram importados e estão listados em Kwanzas (AOA) com stock em tempo real.`);
    } catch (err) {
      console.error(err);
    } finally {
      setIsImporting(null);
    }
  };

  // Filter products belonging to current active seller
  const sellerProducts = products.filter(p => p.sellerId === (activeSeller ? activeSeller.id : "vendedor-luxo-ao"));

  // Dynamic high-fidelity mock sales data based on active seller to make dashboard look stellar
  const getSalesData = () => {
    const isLuxo = activeSellerId === "vendedor-luxo-ao";
    const isModa = activeSellerId === "vendedor-moda";
    
    if (chartPeriod === "daily") {
      const base = isLuxo ? 1200000 : isModa ? 650000 : 350000;
      return [
        { name: "Seg", volume: Math.round(base * 0.85), transacoes: 4 },
        { name: "Ter", volume: Math.round(base * 1.15), transacoes: 7 },
        { name: "Qua", volume: Math.round(base * 0.90), transacoes: 5 },
        { name: "Qui", volume: Math.round(base * 1.45), transacoes: 10 },
        { name: "Sex", volume: Math.round(base * 1.85), transacoes: 14 },
        { name: "Sáb", volume: Math.round(base * 2.45), transacoes: 21 },
        { name: "Dom", volume: Math.round(base * 1.55), transacoes: 11 }
      ];
    } else {
      const base = isLuxo ? 28000000 : isModa ? 15000000 : 8000000;
      return [
        { name: "Jan", volume: Math.round(base * 0.90), transacoes: 115 },
        { name: "Fev", volume: Math.round(base * 1.10), transacoes: 138 },
        { name: "Mar", volume: Math.round(base * 1.30), transacoes: 165 },
        { name: "Abr", volume: Math.round(base * 0.95), transacoes: 122 },
        { name: "Mai", volume: Math.round(base * 1.55), transacoes: 198 },
        { name: "Jun", volume: Math.round(base * 2.15), transacoes: 254 }
      ];
    }
  };

  const salesData = getSalesData();
  const totalVolumeSum = salesData.reduce((acc, curr) => acc + curr.volume, 0);
  const totalTransactionsCount = salesData.reduce((acc, curr) => acc + curr.transacoes, 0);

  // Accumulated sales and percentage growth indicator per active seller
  const getSellerAccumulatedSales = () => {
    const isLuxo = activeSellerId === "vendedor-luxo-ao";
    const isModa = activeSellerId === "vendedor-moda";
    if (isLuxo) {
      return { total: 142800000, growth: "+14.2%" };
    } else if (isModa) {
      return { total: 78500000, growth: "+18.7%" };
    } else {
      return { total: 15600000, growth: "+11.3%" };
    }
  };

  const accumulatedSales = getSellerAccumulatedSales();

  // Custom tooltips inside the chart display overlay
  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-[#12131a] border border-white/10 p-3 rounded-lg shadow-2xl font-sans text-xs">
          <p className="font-bold text-white mb-1">{label}</p>
          <p className="text-emerald-400 font-mono font-medium">
            Volume: <span className="font-bold">{formatCurrency(payload[0].value, currency)}</span>
          </p>
          <p className="text-gray-400 text-[10.5px] mt-0.5">
            Transações: <span className="text-white font-mono font-bold">{payload[0].payload.transacoes}</span>
          </p>
        </div>
      );
    }
    return null;
  };

  return (
    <div className="bg-[#050505] text-white py-8 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto space-y-8 animate-fade-in">
      
      {/* Header section with brand colors */}
      <div className="flex flex-col md:flex-row md:items-center justify-between border-b border-white/10 pb-6 gap-4">
        <div>
          <span className="text-xs text-brand-gold font-display font-semibold tracking-widest uppercase">MÓDULO DE EXPANSÃO</span>
          <h2 className="text-3xl font-display font-bold text-white tracking-tight mt-1">
            Portal de Vendedores de <span className="text-brand-gold">Alta Performance</span>
          </h2>
          <p className="text-xs text-gray-400 mt-1">Sincronize Dropshipping internacional, controle encomendas de Angola em tempo útil e levante ganhos imediatos.</p>
        </div>
        
        <div className="flex gap-2">
          {!showRegisterForm ? (
            <button
              onClick={() => setShowRegisterForm(true)}
              className="px-5 py-2.5 bg-[#002366] hover:bg-brand-blue-dark border border-brand-gold/30 rounded-xl text-xs font-semibold tracking-wider uppercase transition-all flex items-center gap-2 cursor-pointer"
            >
              <Cpu className="w-4 h-4 text-brand-gold" />
              Registar Nova Loja
            </button>
          ) : (
            <button
              onClick={() => setShowRegisterForm(false)}
              className="px-5 py-2.5 bg-[#151515] hover:bg-gray-800 rounded-xl text-xs font-semibold transition-all border border-white/10 cursor-pointer"
            >
              Voltar ao Painel
            </button>
          )}
        </div>
      </div>

      {/* Register Form Panel */}
      {showRegisterForm ? (
        <div className="bg-[#0A0A0A] rounded-2xl p-6 border border-white/10 shadow-xl max-w-2xl mx-auto space-y-6">
          <div className="text-center">
            <h3 className="text-lg font-display font-bold text-brand-gold">Torne-se Parceiro de Prestígio</h3>
            <p className="text-xs text-gray-400 mt-1">Venda para milhares de consumidores premium em Angola e Luanda</p>
          </div>

          <form onSubmit={handleRegisterSubmit} className="space-y-4 text-xs font-sans">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="text-gray-400 block mb-1">Nome Comercial / Empresa *</label>
                <input
                  type="text"
                  required
                  placeholder="Ex: Luanda Importações Ltda"
                  value={regName}
                  onChange={(e) => setRegName(e.target.value)}
                  className="w-full bg-white/5 border border-white/10 rounded-lg p-3 text-white focus:outline-none focus:border-brand-gold"
                />
              </div>
              <div>
                <label className="text-gray-400 block mb-1">NIF de Contribuinte Regulador *</label>
                <input
                  type="text"
                  required
                  placeholder="Ex: AO504938291"
                  value={regNIF}
                  onChange={(e) => setRegNIF(e.target.value)}
                  className="w-full bg-white/5 border border-white/10 rounded-lg p-3 text-white focus:outline-none focus:border-brand-gold font-mono"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="text-gray-400 block mb-1">Correio Eletrónico *</label>
                <input
                  type="email"
                  required
                  placeholder="parceiro@empresa.co.ao"
                  value={regEmail}
                  onChange={(e) => setRegEmail(e.target.value)}
                  className="w-full bg-white/5 border border-white/10 rounded-lg p-3 text-white focus:outline-none focus:border-brand-gold"
                />
              </div>
              <div>
                <label className="text-gray-400 block mb-1">Telemóvel Corporativo</label>
                <input
                  type="text"
                  placeholder="+244 923 000 000"
                  value={regPhone}
                  onChange={(e) => setRegPhone(e.target.value)}
                  className="w-full bg-white/5 border border-white/10 rounded-lg p-3 text-white focus:outline-none focus:border-brand-gold font-mono"
                />
              </div>
            </div>

            {/* Select Tier Plan */}
            <div>
              <label className="text-gray-400 block mb-2 font-bold uppercase tracking-wider text-[10px]">Escolha o seu Plano de Comércio</label>
              
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {/* Starter */}
                <div 
                  onClick={() => setRegPlan("Starter")}
                  className={`p-4 rounded-xl border cursor-pointer transition-all flex flex-col justify-between ${
                    regPlan === "Starter" ? "bg-white/5 border-brand-gold" : "bg-black/30 border-white/5 opacity-70 hover:opacity-100"
                  }`}
                >
                  <div>
                    <span className="font-display font-bold text-sm block">Starter</span>
                    <p className="text-[10px] text-gray-400 mt-1">Até 20 produtos em stock. Ideal para arrancar.</p>
                  </div>
                  <div className="mt-4 pt-2 border-t border-white/5 flex items-center justify-between">
                    <span className="text-green-400 font-bold uppercase text-[10px]">GRATUITO</span>
                    <span className="text-brand-gold font-semibold font-mono">5% comissão</span>
                  </div>
                </div>

                {/* Pro */}
                <div 
                  onClick={() => setRegPlan("Pro")}
                  className={`p-4 rounded-xl border cursor-pointer transition-all flex flex-col justify-between ${
                    regPlan === "Pro" ? "bg-white/5 border-brand-gold" : "bg-black/30 border-white/5 opacity-70 hover:opacity-100"
                  }`}
                >
                  <div>
                    <span className="font-display font-bold text-sm block text-blue-400">Pro</span>
                    <p className="text-[10px] text-gray-400 mt-1">Até 500 produtos. Sincronização rápida.</p>
                  </div>
                  <div className="mt-4 pt-2 border-t border-white/5 flex items-center justify-between">
                    <span className="text-white font-bold font-mono">29 USD <span className="text-gray-500 font-sans font-normal text-[9px]">/mês</span></span>
                    <span className="text-brand-gold font-semibold font-mono">3% comissão</span>
                  </div>
                </div>

                {/* Premium */}
                <div 
                  onClick={() => setRegPlan("Premium")}
                  className={`p-4 rounded-xl border cursor-pointer transition-all flex flex-col justify-between ${
                    regPlan === "Premium" ? "bg-[#002366]/40 border-brand-gold shadow-lg" : "bg-black/30 border-white/5 opacity-70 hover:opacity-100"
                  }`}
                >
                  <div>
                    <span className="font-display font-bold text-sm block text-brand-gold flex items-center gap-1">
                      Premium <Sparkles className="w-3.5 h-3.5" />
                    </span>
                    <p className="text-[10px] text-gray-400 mt-1">Produtos ilimitados + Destaque vitalício na homepage.</p>
                  </div>
                  <div className="mt-4 pt-2 border-t border-white/5 flex items-center justify-between">
                    <span className="text-white font-bold font-mono">99 USD <span className="text-gray-500 font-sans font-normal text-[9px]">/mês</span></span>
                    <span className="text-brand-gold font-semibold font-mono">2% comissão</span>
                  </div>
                </div>
              </div>
            </div>

            <button
              type="submit"
              className="w-full bg-[#C5A028] hover:bg-[#A3821C] text-black font-bold uppercase tracking-widest text-[11px] py-3.5 rounded-xl cursor-pointer transition-colors"
            >
              Submeter Candidatura Premium
            </button>
          </form>
        </div>
      ) : (
        <>
          {/* Quick Account selector simulating multiple seller dashboard */}
          <div className="bg-[#0A0A0A] p-4 rounded-xl border border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-xs font-sans">
            <span className="text-gray-400">Simulador Sandbox: Ligue-se como parceiro correspondente:</span>
            <div className="flex gap-2">
              {sellers.map((s) => (
                <button
                  key={s.id}
                  onClick={() => {
                    if (activeSellerId !== s.id) {
                      setPendingSellerId(s.id);
                      setBioPurpose("login");
                      setBioOpen(true);
                    }
                  }}
                  className={`px-3 py-1.5 rounded-lg border text-xs cursor-pointer font-medium transition-all ${
                    activeSellerId === s.id 
                      ? "bg-brand-blue border-brand-gold text-white" 
                      : "bg-[#151515] hover:bg-black text-gray-400 border-white/5"
                  }`}
                >
                  🏢 {s.name} ({s.plan}) {s.status === "Pending" && "(Pendente)"}
                </button>
              ))}
            </div>
          </div>

          {/* Active Seller Overview Stats */}
          {activeSeller && (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-6">
              
              {/* Stat 1: Accumulated Sales Volume */}
              <div className="bg-[#0A0A0A] p-5 rounded-2xl border border-white/10 flex items-center justify-between shadow-lg">
                <div className="space-y-1">
                  <span className="text-[11px] text-gray-500 uppercase tracking-wider block font-mono">Total de Vendas Acumulado</span>
                  <p className="text-2xl font-bold font-mono text-brand-gold">{formatCurrency(accumulatedSales.total, currency)}</p>
                  <p className="text-[10px] text-gray-400 flex items-center gap-1">
                    <span className="text-emerald-400 font-bold font-mono flex items-center gap-0.5">
                      <TrendingUp className="w-3 h-3" />
                      {accumulatedSales.growth}
                    </span>
                    <span>este mês</span>
                  </p>
                </div>
                <div className="w-12 h-12 rounded-xl bg-yellow-950/20 border border-brand-gold/20 flex items-center justify-center text-brand-gold shadow-inner">
                  <TrendingUp className="w-6 h-6" />
                </div>
              </div>

              {/* Stat 2: Revenue Balance */}
              <div className="bg-[#0A0A0A] p-5 rounded-2xl border border-white/10 flex items-center justify-between">
                <div className="space-y-1">
                  <span className="text-[11px] text-gray-500 uppercase tracking-wider block font-mono">Faturamento Disponível</span>
                  <p className="text-2xl font-bold font-mono text-emerald-400">{formatCurrency(activeSeller.balance, currency)}</p>
                  <p className="text-[10px] text-gray-400">Líquido após deduções de comissões</p>
                </div>
                <div className="w-12 h-12 rounded-xl bg-emerald-900/30 border border-emerald-500/20 flex items-center justify-center text-emerald-400 shadow-inner">
                  <DollarSign className="w-6 h-6" />
                </div>
              </div>

              {/* Stat 3: Active Products Listed */}
              <div className="bg-[#0A0A0A] p-5 rounded-2xl border border-white/10 flex items-center justify-between">
                <div className="space-y-1">
                  <span className="text-[11px] text-gray-500 uppercase tracking-wider block font-mono">Meus Produtos Online</span>
                  <p className="text-2xl font-bold font-mono text-white">{sellerProducts.length} Peças</p>
                  <p className="text-[10px] text-gray-400">Total listado no Marketplace</p>
                </div>
                <div className="w-12 h-12 rounded-xl bg-[#002366]/30 border border-brand-blue/20 flex items-center justify-center text-brand-gold">
                  <Store className="w-6 h-6" />
                </div>
              </div>

              {/* Stat 4: Plan & Comissions info */}
              <div className="bg-[#0A0A0A] p-5 rounded-2xl border border-white/10 flex items-center justify-between">
                <div className="space-y-1">
                  <span className="text-[11px] text-gray-500 uppercase tracking-wider block font-mono">Plano de Subscrição</span>
                  <p className="text-2xl font-bold font-display text-brand-gold uppercase tracking-wider">{activeSeller.plan}</p>
                  <p className="text-[10px] text-gray-400 font-mono">Comissão: {activeSeller.plan === "Starter" ? "5%" : activeSeller.plan === "Pro" ? "3%" : "2%"}</p>
                </div>
                <div className="w-12 h-12 rounded-xl bg-yellow-900/30 border border-[#C5A028]/20 flex items-center justify-center text-brand-gold">
                  <Sparkles className="w-6 h-6" />
                </div>
              </div>

              {/* Stat 5: Legal Registration state */}
              <div className="bg-[#0A0A0A] p-5 rounded-2xl border border-white/10 flex items-center justify-between">
                <div className="space-y-1">
                  <span className="text-[11px] text-gray-500 uppercase tracking-wider block font-mono">NIF & Estado Legal</span>
                  <p className="text-sm font-bold font-mono text-white block truncate">{activeSeller.nif}</p>
                  <p className="text-[10px] text-gray-400">Licença: <strong className="text-green-400">{activeSeller.status}</strong></p>
                </div>
                <div className="w-12 h-12 rounded-xl bg-gray-900 border border-white/5 flex items-center justify-center text-gray-400">
                  <Layers className="w-6 h-6" />
                </div>
              </div>

            </div>
          )}

          {/* INTERACTIVE FINANCIAL ANALYSIS RECHARTS GRAPH */}
          {activeSeller && (
            <div className="bg-[#0A0A0A] border border-white/10 rounded-2xl p-6 shadow-2xl space-y-6">
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 select-none">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-[#002366]/20 border border-brand-blue/20 flex items-center justify-center text-brand-gold shrink-0">
                    <TrendingUp className="w-5 h-5 text-brand-gold" />
                  </div>
                  <div>
                    <h3 className="text-white font-display font-medium text-sm">Análise de Desempenho Financeiro (Kwanzas - AOA)</h3>
                    <p className="text-[11px] text-gray-400 mt-0.5">Acompanhe a evolução do volume de vendas acumulado no mercado nacional.</p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-3">
                  {/* Period Select Toggle */}
                  <div className="flex items-center gap-1.5 bg-white/5 p-1 rounded-xl border border-white/5 text-xs font-mono">
                    <button
                      onClick={() => setChartPeriod("daily")}
                      className={`px-3 py-1.5 rounded-lg transition-all flex items-center gap-1.5 cursor-pointer text-[10.5px] ${
                        chartPeriod === "daily"
                          ? "bg-[#002366] text-white font-bold border border-brand-gold/30"
                          : "text-gray-400 hover:text-white"
                      }`}
                    >
                      <Calendar className="w-3.5 h-3.5" />
                      Vista Diária
                    </button>
                    <button
                      onClick={() => setChartPeriod("monthly")}
                      className={`px-3 py-1.5 rounded-lg transition-all flex items-center gap-1.5 cursor-pointer text-[10.5px] ${
                        chartPeriod === "monthly"
                          ? "bg-[#002366] text-white font-bold border border-brand-gold/30"
                          : "text-gray-400 hover:text-white"
                      }`}
                    >
                      <Calendar className="w-3.5 h-3.5" />
                      Vista Mensal
                    </button>
                  </div>

                  {/* Export PDF Accounting Report Button */}
                  <button
                    onClick={handleExportPDF}
                    className="px-4 py-2 bg-emerald-800 hover:bg-emerald-700 text-white rounded-xl text-xs font-semibold select-none flex items-center gap-1.5 border border-emerald-500/30 transition-all cursor-pointer shadow-lg"
                    title="Exportar demonstrativo contábil diário para contabilidade"
                  >
                    <Printer className="w-3.5 h-3.5 text-emerald-300" />
                    <span>Exportar PDF</span>
                  </button>
                </div>
              </div>

              {/* Dynamic counters */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 bg-white/[0.02] border border-white/5 rounded-xl p-4">
                <div className="space-y-0.5">
                  <span className="text-[10px] text-gray-500 uppercase font-mono tracking-wider font-bold">Volume Faturado</span>
                  <p className="text-lg font-bold font-mono text-emerald-400">{formatCurrency(totalVolumeSum, currency)}</p>
                </div>
                <div className="space-y-0.5">
                  <span className="text-[10px] text-gray-500 uppercase font-mono tracking-wider font-bold">Média por Período</span>
                  <p className="text-lg font-bold font-mono text-white">
                    {formatCurrency(Math.round(totalVolumeSum / salesData.length), currency)}
                  </p>
                </div>
                <div className="space-y-0.5">
                  <span className="text-[10px] text-gray-500 uppercase font-mono tracking-wider font-bold">Transações Próprias</span>
                  <p className="text-lg font-bold font-mono text-brand-gold">{totalTransactionsCount} Vendas</p>
                </div>
              </div>

              {/* Recharts responsive wrapper */}
              <div className="h-72 w-full pt-1">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={salesData} margin={{ top: 10, right: 10, left: 15, bottom: 0 }}>
                    <defs>
                      <linearGradient id="colorVolume" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#C5A028" stopOpacity={0.25}/>
                        <stop offset="95%" stopColor="#C5A028" stopOpacity={0}/>
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="#222" vertical={false} />
                    <XAxis 
                      dataKey="name" 
                      stroke="#666" 
                      fontSize={10} 
                      tickLine={false} 
                      axisLine={{ stroke: '#333' }}
                      dy={10}
                    />
                    <YAxis 
                      stroke="#666" 
                      fontSize={9} 
                      tickLine={false} 
                      axisLine={{ stroke: '#333' }}
                      tickFormatter={(value) => `${(value / 1000).toFixed(0)}k`}
                    />
                    <Tooltip content={<CustomTooltip />} cursor={{ stroke: '#C5A028', strokeWidth: 1, strokeDasharray: '4 4' }} />
                    <Area 
                      type="monotone" 
                      dataKey="volume" 
                      stroke="#C5A028" 
                      strokeWidth={2.5} 
                      fillOpacity={1} 
                      fill="url(#colorVolume)" 
                      name="Volume de Vendas"
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>
          )}

          {/* Core Sandbox Working Grid: 
              Column 1: Upload a New Item / Dropship integration imports 
              Column 2: Manage Current items listed / Solicitar levantamento
          */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            
            {/* Left Box (5 Columns width) - Product Add Form & Dropshipping sync tool */}
            <div className="lg:col-span-5 space-y-8">
              
              {/* Dropshipping bulk sync tool */}
              <div className="bg-[#0A0A0A] rounded-2xl p-5 border border-white/10 shadow-xl space-y-4">
                <div>
                  <h3 className="font-display font-medium text-sm text-white flex items-center gap-1.5">
                    <Globe2 className="w-4 h-4 text-brand-gold" />
                    Canalizador Dropshipping Automático
                  </h3>
                  <p className="text-[11px] text-gray-400 mt-1">Conecte-se com bases de fornecimento mundiais de forma digital.</p>
                </div>

                <div className="grid grid-cols-2 gap-3 text-xs">
                  {/* Zendrop */}
                  <button
                    disabled={isImporting !== null}
                    onClick={() => handleDropshipImportClick("Zendrop")}
                    className="p-3 bg-white/5 hover:bg-[#002366]/40 text-gray-200 border border-white/5 rounded-xl text-left transition-all relative flex flex-col justify-between cursor-pointer disabled:opacity-40"
                  >
                    <div>
                      <span className="font-bold text-white block">Zendrop</span>
                      <span className="text-[9px] text-gray-500">Premium Luxury EU</span>
                    </div>
                    {isImporting === "Zendrop" ? (
                      <RefreshCw className="w-4 h-4 text-brand-gold animate-spin mt-3" />
                    ) : (
                      <ArrowUpRight className="w-4 h-4 text-brand-gold mt-3 text-right" />
                    )}
                  </button>

                  {/* CJ Dropshipping */}
                  <button
                    disabled={isImporting !== null}
                    onClick={() => handleDropshipImportClick("CJ Dropshipping")}
                    className="p-3 bg-white/5 hover:bg-[#002366]/40 text-gray-200 border border-white/5 rounded-xl text-left transition-all relative flex flex-col justify-between cursor-pointer disabled:opacity-40"
                  >
                    <div>
                      <span className="font-bold text-white block">CJ Dropship</span>
                      <span className="text-[9px] text-gray-500">Sincronização Angola</span>
                    </div>
                    {isImporting === "CJ Dropshipping" ? (
                      <RefreshCw className="w-4 h-4 text-brand-gold animate-spin mt-3" />
                    ) : (
                      <ArrowUpRight className="w-4 h-4 text-brand-gold mt-3 text-right" />
                    )}
                  </button>
                </div>
              </div>

              {/* Manual Product Draft Creation */}
              <div className="bg-[#0A0A0A] rounded-2xl p-5 border border-white/10 shadow-xl space-y-4">
                <div>
                  <h3 className="font-display font-medium text-sm text-white flex items-center gap-1.5">
                    <PlusCircle className="w-4 h-4 text-brand-gold" />
                    Escrever Novos Artigos
                  </h3>
                  <p className="text-[11px] text-gray-400 mt-1">Insira produtos tradicionais para operar no nosso mercado.</p>
                </div>

                <form onSubmit={handleCreateProductSubmit} className="space-y-3.5 text-xs font-sans">
                  <div className="space-y-1">
                    <label className="text-gray-400 block">Nome Fiel do Produto *</label>
                    <input
                      type="text"
                      required
                      placeholder="Ex: Auriculares Master Dynamic"
                      value={pName}
                      onChange={(e) => setPName(e.target.value)}
                      className="w-full bg-white/5 border border-white/10 rounded-lg p-2.5 text-white focus:outline-none focus:border-brand-gold/50"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div className="space-y-1">
                      <label className="text-gray-400 block">Categoria</label>
                      <select
                        value={pCategory}
                        onChange={(e) => setPCategory(e.target.value)}
                        className="w-full bg-[#151515] border border-white/10 rounded-lg p-2.5 text-white cursor-pointer focus:outline-none"
                      >
                        <option value="Tecnologia">Tecnologia</option>
                        <option value="Relojoaria & Luxo">Relojoaria & Luxo</option>
                        <option value="Viagem & Estilo">Viagem & Estilo</option>
                        <option value="Áudio Premium">Áudio Premium</option>
                        <option value="Casa & Design">Casa & Design</option>
                        <option value="Moda & Calçado">Moda & Calçado</option>
                      </select>
                    </div>

                    <div className="space-y-1">
                      <label className="text-gray-400 block">Preço de Venda (AOA) *</label>
                      <input
                        type="number"
                        required
                        placeholder="Ex: 85000"
                        value={pPrice}
                        onChange={(e) => setPPrice(e.target.value)}
                        className="w-full bg-white/5 border border-white/10 rounded-lg p-2.5 text-white focus:outline-none focus:border-brand-gold/50 font-mono"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div className="space-y-1">
                      <label className="text-gray-400 block">Tipo de Negócio</label>
                      <select
                        value={pType}
                        onChange={(e) => setPType(e.target.value as any)}
                        className="w-full bg-[#151515] border border-white/10 rounded-lg p-2.5 text-white cursor-pointer focus:outline-none"
                      >
                        <option value="traditional">E-commerce Tradicional</option>
                        <option value="marketplace">Marketplace Vendedores</option>
                        <option value="dropship">Dropshipping Internacional</option>
                      </select>
                    </div>

                    <div className="space-y-1">
                      <label className="text-gray-400 block">Origem de Envio</label>
                      <input
                        type="text"
                        placeholder="Ex: Stock Luanda / CJ"
                        value={pOrigin}
                        onChange={(e) => setPOrigin(e.target.value)}
                        className="w-full bg-white/5 border border-white/10 rounded-lg p-2.5 text-white focus:outline-none"
                      />
                    </div>
                  </div>

                  <div className="space-y-1">
                    <label className="text-gray-400 block">URL de Imagem Premium</label>
                    <input
                      type="text"
                      placeholder="Ex: https://images.unsplash.com/..."
                      value={pImage}
                      onChange={(e) => setPImage(e.target.value)}
                      className="w-full bg-white/5 border border-white/10 rounded-lg p-2.5 text-white focus:outline-none"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-gray-400 block">Breve Descrição Curada</label>
                    <textarea
                      placeholder="Apresente as qualidades luxuosas do artigo de forma sedutora..."
                      value={pDesc}
                      onChange={(e) => setPDesc(e.target.value)}
                      rows={2}
                      className="w-full bg-white/5 border border-white/10 rounded-lg p-2.5 text-white focus:outline-none"
                    ></textarea>
                  </div>

                  <button
                    type="submit"
                    className="w-full bg-[#002366] hover:bg-brand-blue border border-[#C5A028]/40 hover:text-white text-brand-gold font-bold uppercase tracking-wider py-3 rounded-lg cursor-pointer transition-colors"
                  >
                    Lançar no Catálogo Global
                  </button>
                </form>

              </div>

            </div>

            {/* Right Box (7 Columns width) - Manage items list & Withdrawal slip tool */}
            <div className="lg:col-span-7 space-y-8">
              
              {/* Financial Withdrawal tool */}
              {activeSeller && (
                <div className="bg-[#0A0A0A] rounded-2xl p-5 border border-white/10 shadow-xl space-y-4">
                  <div>
                    <h3 className="font-display font-medium text-sm text-white flex items-center gap-1.5">
                      <CreditCard className="w-4 h-4 text-brand-gold" />
                      Solicitar Levantamento Instantâneo de Ganhos
                    </h3>
                    <p className="text-[11px] text-gray-400 mt-1">Transfira faturamento acumulado diretamente para contas nacionais de Angola em Minutos.</p>
                  </div>

                  {withdrawnSuccess && (
                     <div className="p-3 bg-emerald-900/30 border border-emerald-500/20 text-emerald-400 rounded-xl text-xs">
                       Levantamento enviado com sucesso! O dinheiro deverá dar entrada na sua conta bancária nacional associada em um prazo de até 4 horas úteis.
                     </div>
                  )}

                  <form onSubmit={handleWithdrawalSubmit} className="flex flex-col sm:flex-row gap-3 text-xs font-sans">
                    <div className="flex-1">
                      <input
                        type="number"
                        required
                        placeholder="Montante a levantar em Kwanzas (Kz)..."
                        value={withdrawalAmount}
                        onChange={(e) => setWithdrawalAmount(e.target.value)}
                        className="w-full bg-white/5 border border-white/10 rounded-lg p-2.5 text-white focus:outline-none focus:border-brand-gold/50 font-mono"
                      />
                    </div>
                    <div className="flex-1">
                      <input
                        type="text"
                        required
                        placeholder="Insira o seu IBAN Banco Nacional / Express..."
                        value={withdrawalAcount}
                        onChange={(e) => setWithdrawalAccount(e.target.value)}
                        className="w-full bg-white/5 border border-white/10 rounded-lg p-2.5 text-white focus:outline-none focus:border-brand-gold/50 font-mono"
                      />
                    </div>
                    <button
                      type="submit"
                      disabled={isWithdrawing}
                      className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold uppercase tracking-wider px-5 py-2.5 rounded-lg shrink-0 transition-all cursor-pointer disabled:opacity-40"
                    >
                      {isWithdrawing ? "A Consultar..." : "Transferir"}
                    </button>
                  </form>
                </div>
              )}

              {/* Listed Products Dashboard List */}
              <div className="bg-[#0A0A0A] rounded-2xl p-5 border border-white/10 shadow-xl space-y-4">
                <div>
                  <h3 className="font-display font-medium text-sm text-white">Meus Artigos Elegantes Listados ({sellerProducts.length})</h3>
                  <p className="text-[11px] text-gray-400 mt-1">Gira o stock, apague artigos expirados e veja estatísticas individuais por peça.</p>
                </div>

                {sellerProducts.length === 0 ? (
                  <div className="text-center py-12 border border-dashed border-white/10 rounded-xl text-gray-500 text-xs font-sans">
                    Ainda não tem produtos ativos registados na plataforma BUSINESS AO.
                  </div>
                ) : (
                  <div className="space-y-3">
                    {sellerProducts.map((p) => (
                      <div 
                        key={p.id} 
                        className="p-3 bg-white/5 border border-white/5 rounded-xl hover:border-white/10 transition-colors flex items-center justify-between gap-4 font-sans text-xs"
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <img 
                            src={p.image} 
                            alt={p.name} 
                            className="w-11 h-11 object-cover rounded-lg border border-white/10 shrink-0 bg-gray-900"
                          />
                          <div className="min-w-0">
                            <h4 className="font-medium text-white truncate block">{p.name}</h4>
                            <div className="flex items-center gap-2 mt-0.5 text-[10px] text-gray-400 font-mono">
                              <span className="text-brand-gold font-bold">{p.category}</span>
                              <span>|</span>
                              <span>Stock: {p.stock}</span>
                              <span>|</span>
                              <span className="uppercase text-[9px] bg-white/5 px-1.5 py-0.2 rounded">{p.type}</span>
                            </div>
                          </div>
                        </div>

                        <div className="flex items-center gap-3.5 shrink-0 font-mono">
                          <span className="text-white font-bold font-mono">{formatCurrency(p.priceAOA, currency)}</span>
                          <button
                            onClick={() => {
                              if (confirm(`Pretende mesmo apagar o produto "${p.name}" do catálogo oficial?`)) {
                                onDeleteProduct(p.id);
                              }
                            }}
                            className="p-1.5 text-gray-500 hover:text-red-500 hover:bg-red-950/30 rounded-lg transition-all cursor-pointer"
                            title="Eliminar Artigo"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

            </div>

          </div>
        </>
      )}

      {/* Biometric Scan Overlay Layer */}
      <BiometricAuthenticator
        isOpen={bioOpen}
        onSuccess={() => {
          if (bioPurpose === "login" && pendingSellerId) {
            setActiveSellerId(pendingSellerId);
          }
          setBioOpen(false);
          setPendingSellerId(null);
        }}
        onClose={() => {
          setBioOpen(false);
          setPendingSellerId(null);
        }}
        title={bioPurpose === "login" ? "Identificação de Acesso ao Portal" : "Autorização de Faturamento"}
        subtitle={bioPurpose === "login" ? "Aceda de forma segura aos dados financeiros com TouchID ou FaceID." : "Aprove o débito e liquidação segura de taxas fiscais."}
      />

    </div>
  );
}
