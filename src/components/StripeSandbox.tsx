import React, { useState } from "react";
import { ShieldCheck, CreditCard, Lock, ArrowLeft, Terminal, AlertCircle } from "lucide-react";
import { formatCurrency } from "../utils";

interface StripeSandboxProps {
  orderId: string;
  totalAOA: number;
  currency: "AOA" | "USD" | "EUR";
  setView: (view: any) => void;
}

export default function StripeSandbox({ orderId, totalAOA, currency, setView }: StripeSandboxProps) {
  const [cardNumber, setCardNumber] = useState("");
  const [cardName, setCardName] = useState("");
  const [expiry, setExpiry] = useState("");
  const [cvc, setCvc] = useState("");
  const [processing, setProcessing] = useState(false);
  const [completed, setCompleted] = useState(false);

  // Conversion rate: 1 USD = 850 AOA
  const totalUSD = totalAOA / 850;

  const handleSimulatePayment = async (e: React.FormEvent) => {
    e.preventDefault();
    setProcessing(true);

    // Simulate network delay
    setTimeout(async () => {
      try {
        const res = await fetch("/api/simulated-stripe-pay", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ orderId }),
        });
        const data = await res.json();
        if (data.success) {
          setCompleted(true);
          setTimeout(() => {
            // Redirect to success view
            window.location.href = `/?stripe=success&orderId=${orderId}`;
          }, 1500);
        } else {
          alert("Erro ao simular faturamento no servidor.");
        }
      } catch (err) {
        console.error(err);
        alert("Erro de conexão com o servidor de simulação.");
      } finally {
        setProcessing(false);
      }
    }, 2000);
  };

  return (
    <div id="stripe_sandbox_panel" className="bg-[#050505] text-white py-12 px-4 sm:px-6 lg:px-8 max-w-xl mx-auto space-y-8 animate-fade-in font-sans text-xs">
      
      {/* Alert Banner explaining Sandbox */}
      <div className="bg-amber-950/20 border border-amber-500/30 p-4 rounded-xl text-amber-300 flex gap-3 leading-relaxed">
        <AlertCircle className="w-5 h-5 text-amber-400 flex-shrink-0 mt-0.5" />
        <div>
          <strong className="text-white block uppercase tracking-wider font-mono text-[10px] mb-0.5">MODO DE SIMULAÇÃO (STRIPE SANDBOX)</strong>
          A sua chave <code className="bg-black/40 text-amber-200 px-1 rounded font-mono">STRIPE_SECRET_KEY</code> ainda não foi configurada nos Secrets da aplicação. Foi redirecionado automaticamente para este simulador seguro para testar o checkout da <strong>BUSINESS AO</strong> de forma realista.
        </div>
      </div>

      <div className="bg-[#0A0A0A] border border-white/10 rounded-2xl overflow-hidden shadow-2xl">
        
        {/* Stripe Header Theme */}
        <div className="bg-gradient-to-r from-indigo-600 to-violet-600 px-6 py-6 text-center space-y-1">
          <div className="flex items-center justify-center gap-1.5 text-[10px] uppercase font-mono tracking-widest text-indigo-200 font-bold">
            <Lock className="w-3.5 h-3.5 text-indigo-300" />
            STRICT SECURITY (SSL 256-BIT)
          </div>
          <h3 className="text-2xl font-display font-bold text-white tracking-tight">Checkout Stripe</h3>
          <p className="text-indigo-200 text-xs">A processar pagamento internacional de artigos luxuosos</p>
        </div>

        <form onSubmit={handleSimulatePayment} className="p-6 space-y-5 font-sans text-xs">
          
          {/* Order Details list */}
          <div className="bg-[#050505] p-4 rounded-xl border border-white/5 space-y-2 font-mono text-[11px]">
            <div className="flex justify-between text-gray-500 border-b border-white/5 pb-1.5 mb-1.5">
              <span>FORNECEDOR: BUSINESS AO SECURE</span>
              <span>ORÇAMENTO: #A-{orderId.split("-")[1] || "391"}</span>
            </div>
            
            <div className="flex justify-between">
              <span className="text-gray-400">Referência Única:</span>
              <strong className="text-white font-sans">{orderId}</strong>
            </div>

            <div className="flex justify-between">
              <span className="text-gray-400">Total em Kwanzas:</span>
              <strong className="text-[#C5A028] font-sans">{formatCurrency(totalAOA, currency)}</strong>
            </div>

            <div className="flex justify-between border-t border-white/5 pt-2 text-xs">
              <span className="text-gray-400">Cobrança Stripe (Conversão USD):</span>
              <strong className="text-green-400 font-sans">${totalUSD.toFixed(2)} USD</strong>
            </div>
          </div>

          {/* Billing Form fields */}
          <div className="space-y-3">
            <span className="text-[10px] text-indigo-400 uppercase tracking-widest font-mono block">Dados do Cartão de Crédito</span>
            
            <div className="space-y-1">
              <label className="text-gray-400 block">Número do Cartão *</label>
              <div className="relative">
                <input
                  type="text"
                  required
                  placeholder="4242 4242 4242 4242 (Cartão de Teste)"
                  value={cardNumber}
                  onChange={(e) => setCardNumber(e.target.value)}
                  className="w-full bg-white/5 border border-white/10 rounded-lg p-3 pl-10 text-white font-mono placeholder-gray-600 focus:outline-none focus:border-indigo-500"
                />
                <CreditCard className="w-4 h-4 text-gray-500 absolute left-3 top-3.5" />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1">
                <label className="text-gray-400 block">Expiração *</label>
                <input
                  type="text"
                  required
                  placeholder="MM / YY"
                  value={expiry}
                  onChange={(e) => setExpiry(e.target.value)}
                  className="w-full bg-white/5 border border-white/10 rounded-lg p-3 text-white font-mono placeholder-gray-600 focus:outline-none focus:border-indigo-500 text-center"
                />
              </div>

              <div className="space-y-1">
                <label className="text-gray-400 block">CVC *</label>
                <input
                  type="text"
                  required
                  maxLength={4}
                  placeholder="123"
                  value={cvc}
                  onChange={(e) => setCvc(e.target.value)}
                  className="w-full bg-white/5 border border-white/10 rounded-lg p-3 text-white font-mono placeholder-gray-600 focus:outline-none focus:border-indigo-500 text-center"
                />
              </div>
            </div>

            <div className="space-y-1">
              <label className="text-gray-400 block">Nome do Titular *</label>
              <input
                type="text"
                required
                placeholder="Ex Nome Impresso no Cartão"
                value={cardName}
                onChange={(e) => setCardName(e.target.value)}
                className="w-full bg-white/5 border border-white/10 rounded-lg p-3 text-white placeholder-gray-600 focus:outline-none focus:border-indigo-500"
              />
            </div>
          </div>

          {/* Action Pay button */}
          <button
            type="submit"
            disabled={processing || completed}
            className={`w-full py-4 rounded-xl font-bold uppercase tracking-widest text-[#050505] transition-all cursor-pointer shadow-lg flex items-center justify-center gap-2 ${
              completed
                ? "bg-emerald-500 hover:bg-emerald-600 text-white"
                : processing
                ? "bg-indigo-850/40 text-indigo-400 border border-indigo-500/30 font-mono animate-pulse"
                : "bg-indigo-500 hover:bg-indigo-600 hover:-translate-y-0.5"
            }`}
          >
            {completed ? (
              <>
                <ShieldCheck className="w-5 h-5 text-white" />
                Pagamento Autorizado Com Sucesso!
              </>
            ) : processing ? (
              "A autorizar transação na rede Stripe..."
            ) : (
              `Pagar $${totalUSD.toFixed(1)} USD (${formatCurrency(totalAOA, currency)})`
            )}
          </button>

          <button
            type="button"
            onClick={() => {
              window.location.href = `/?stripe=cancel&orderId=${orderId}`;
            }}
            className="w-full text-center text-gray-500 hover:text-white transition-colors cursor-pointer block font-mono text-[10px] uppercase tracking-wider py-1"
          >
            Cancelar transação internacional e voltar
          </button>

        </form>

      </div>

    </div>
  );
}
