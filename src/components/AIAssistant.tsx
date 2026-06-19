import { useState, useRef, useEffect, useMemo } from "react";
import { Message, Product, CartItem } from "../types";
import { Sparkles, Send, X, Bot, User, HelpCircle } from "lucide-react";

interface AIAssistantProps {
  products: Product[];
  currentCart: CartItem[];
  currency: string;
  onAddProductToCart?: (p: Product) => void;
  onViewProduct?: (p: Product) => void;
  browsingHistory: Product[];
  purchaseHistory: Product[];
}

export default function AIAssistant({ 
  products, 
  currentCart, 
  currency, 
  onAddProductToCart, 
  onViewProduct,
  browsingHistory = [],
  purchaseHistory = []
}: AIAssistantProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([
    {
      id: "init",
      sender: "bot",
      content: "Olá! Seja muito bem-vindo à **BUSINESS AO** — o Marketplace Global de Angola. Como seu consultor pessoal de luxo, posso ajudar-lhe com recomendações de alta gama, calcular taxas de envio por província ou explicar como faturar alto no nosso plano de vendedores. Como posso guiar as suas escolhas hoje?",
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    }
  ]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const chatEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isOpen]);

  // Compute dynamic personalized product recommendations based on browsing or purchasing
  const recommendedProducts = useMemo(() => {
    const recs: { product: Product; reason: string }[] = [];
    const seenIds = new Set<string>();

    const browsedIds = new Set<string>(browsingHistory.map(p => p.id));
    const purchasedIds = new Set<string>(purchaseHistory.map(p => p.id));

    // Recommend based on iPhone (prod-1)
    if (browsedIds.has("prod-1") || purchasedIds.has("prod-1")) {
      const bno = products.find(p => p.id === "prod-4");
      const rimowa = products.find(p => p.id === "prod-3");
      if (bno) { recs.push({ product: bno, reason: "Combinação Tech de Luxo" }); seenIds.add(bno.id); }
      if (rimowa) { recs.push({ product: rimowa, reason: "Para Viagens de Negócios" }); seenIds.add(rimowa.id); }
    }

    // Recommend based on Rolex (prod-2)
    if (browsedIds.has("prod-2") || purchasedIds.has("prod-2")) {
      const rimowa = products.find(p => p.id === "prod-3");
      const goose = products.find(p => p.id === "prod-6");
      if (rimowa && !seenIds.has(rimowa.id)) { recs.push({ product: rimowa, reason: "Estilo & Herança de Viagem" }); seenIds.add(rimowa.id); }
      if (goose && !seenIds.has(goose.id)) { recs.push({ product: goose, reason: "Estilo Casual Executivo" }); seenIds.add(goose.id); }
    }

    // Default fill with unviewed premium items structure
    products.forEach(p => {
      if (recs.length < 3 && !browsedIds.has(p.id) && !purchasedIds.has(p.id) && !seenIds.has(p.id)) {
        recs.push({ product: p, reason: "Curadoria Recomendada" });
        seenIds.add(p.id);
      }
    });

    return recs;
  }, [browsingHistory, purchaseHistory, products]);

  const handleSendMessage = async (textToSend: string) => {
    if (!textToSend.trim()) return;

    const userMsg: Message = {
      id: `m-${Date.now()}`,
      sender: "user",
      content: textToSend,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    setMessages(prev => [...prev, userMsg]);
    setInput("");
    setIsLoading(true);

    try {
      const response = await fetch("/api/gemini/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: [...messages, userMsg].map(m => ({
            role: m.sender === "user" ? "user" : "model",
            content: m.content
          })),
          currentCart,
          localeCurrency: currency,
          browsingHistory,
          purchaseHistory
        })
      });

      const data = await response.json();
      
      const botMsg: Message = {
        id: `bot-${Date.now()}`,
        sender: "bot",
        content: data.response || "Peço imensa desculpa, tive uma pequena oscilação na rede. Deseja repetir?",
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };

      setMessages(prev => [...prev, botMsg]);
    } catch (error) {
      console.error("Erro ao falar com assistente:", error);
      const botMsgErr: Message = {
        id: `bot-err-${Date.now()}`,
        sender: "bot",
        content: "Estimado cliente, de momento registamos uma interrupção de enlace com os servidores de inteligência. No entanto, lembro que dispomos de stock real de iPhones, relógios Rolex e malas Rimowa prontos em Luanda. Gostaria de simular a nossa entrega regional para Cabinda, Benguela ou Lubango?",
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };
      setMessages(prev => [...prev, botMsgErr]);
    } finally {
      setIsLoading(false);
    }
  };

  const suggestions = [
    { text: "Recomenda-me produtos com base no meu histórico de navegação e compras.", label: "🎯 Recomendações Personalizadas" },
    { text: "Recomendar um iPhone", label: "📱 Destaque Apple" },
    { text: "Explicar preços de envio por província", label: "🚚 Custos Logísticos" },
    { text: "Quais são as comissões de Vendedor?", label: "📈 Plano de Negócios" },
    { text: "Quero ver itens de Luxo", label: "👑 Peças de Prestígio" }
  ];

  return (
    <>
      {/* Floating Chat Button */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="fixed bottom-6 right-6 z-50 bg-[#002366] hover:bg-brand-blue-dark text-white p-4 rounded-full shadow-2xl border border-brand-gold flex items-center gap-2 cursor-pointer transition-all duration-300 hover:scale-105 group"
        id="btn-ai-assistant"
      >
        <Sparkles className="w-5 h-5 text-brand-gold animate-pulse font-semibold" />
        <span className="text-xs font-display font-semibold tracking-wider pr-1">Consultor IA</span>
        <span className="absolute -top-1 -left-1 bg-brand-gold text-black rounded-full text-[9px] px-1.5 font-bold animate-bounce">Live</span>
      </button>

      {/* Slide-out Drawer Panel */}
      {isOpen && (
        <div 
          className="fixed inset-y-0 right-0 w-full sm:w-[450px] bg-[#0A0A0A] border-l border-white/10 shadow-2xl z-50 flex flex-col animate-fade-in"
          id="panel-ai-assistant"
        >
          {/* Header */}
          <div className="p-5 border-b border-white/10 bg-[#050505] flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-[#002366] rounded-lg border border-brand-gold/40">
                <Bot className="w-5 h-5 text-brand-gold animate-pulse" />
              </div>
              <div>
                <h3 className="font-display font-bold text-sm text-white tracking-wide">BUSINESS AO Intelligent</h3>
                <p className="text-[10px] text-green-400 font-mono flex items-center gap-1">
                  <span className="w-1.5 h-1.5 bg-green-500 rounded-full inline-block animate-ping"></span>
                  Especialista de Vendas e Negócios
                </p>
              </div>
            </div>
            <button 
              onClick={() => setIsOpen(false)}
              className="p-1 rounded-full hover:bg-white/10 text-gray-400 hover:text-white transition-all cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Connected Inventory Strip */}
          <div className="bg-[#111] px-4 py-2 border-b border-white/5 text-[10px] text-gray-400 flex items-center justify-between">
            <span>Catálogo Ativo: <strong className="text-brand-gold">{products.length} Peças Premium</strong></span>
            <span>Moeda: <strong className="text-white">Kwanza (AOA)</strong></span>
          </div>

          {/* Messages Body */}
          <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-[#050505]/40">
            {messages.map((m) => (
              <div 
                key={m.id} 
                className={`flex gap-2.5 ${m.sender === "user" ? "justify-end" : "justify-start"}`}
              >
                {m.sender !== "user" && (
                  <div className="w-7 h-7 rounded-lg bg-[#002366] border border-brand-gold/30 flex items-center justify-center shrink-0">
                    <Bot className="w-4 h-4 text-brand-gold" />
                  </div>
                )}
                
                <div className={`max-w-[80%] rounded-2xl px-4 py-3 text-xs leading-relaxed ${
                  m.sender === "user" 
                    ? "bg-[#002366] text-white rounded-tr-none border border-brand-blue-dark" 
                    : "bg-[#151515] text-gray-200 rounded-tl-none border border-white/5"
                }`}>
                  {/* Basic markdown parser for bolding **text** */}
                  <div className="prose prose-invert">
                    {m.content.split("\n").map((paragraph, index) => {
                      // Simple regex replacing **word** with bold markup
                      const formatted = paragraph.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>');
                      return (
                        <p 
                          key={index} 
                          className="mb-1 last:mb-0"
                          dangerouslySetInnerHTML={{ __html: formatted }}
                        />
                      );
                    })}
                  </div>

                  <span className="text-[9px] text-gray-500 block text-right mt-1.5 font-mono">{m.timestamp}</span>

                  {/* UI Actions triggered directly by Assistant if offering a simulated setup */}
                  {m.sender === "bot" && m.content.includes("iPhone 15 Pro Max") && (
                    <div className="mt-2.5 flex gap-2 border-t border-white/10 pt-2 shrink-0">
                      <button 
                        onClick={() => {
                          const ip = products.find(p => p.id === "prod-1");
                          if (ip && onViewProduct) onViewProduct(ip);
                        }} 
                        className="bg-brand-blue hover:bg-brand-blue-dark text-white px-2.5 py-1 rounded text-[10px] font-sans transition-all"
                      >
                        Visualizar iPhone
                      </button>
                      <button 
                        onClick={() => {
                          const ip = products.find(p => p.id === "prod-1");
                          if (ip && onAddProductToCart) onAddProductToCart(ip);
                        }} 
                        className="border border-[#C5A028]/40 hover:bg-[#C5A028]/10 text-[#C5A028] px-2.5 py-1 rounded text-[10px] font-sans transition-all"
                      >
                        Adicionar ao Carrinho
                      </button>
                    </div>
                  )}

                  {m.sender === "bot" && m.content.includes("Rolex Cosmograph Daytona") && (
                    <div className="mt-2.5 flex gap-2 border-t border-white/10 pt-2 shrink-0">
                      <button 
                        onClick={() => {
                          const r = products.find(p => p.id === "prod-2");
                          if (r && onViewProduct) onViewProduct(r);
                        }} 
                        className="bg-[#002366] text-white px-2.5 py-1 rounded text-[10px] border border-[#C5A028]/40 transition-all"
                      >
                        Ver Ficha Técnica Rolex
                      </button>
                    </div>
                  )}
                </div>

                {m.sender === "user" && (
                  <div className="w-7 h-7 rounded-lg bg-gray-800 border border-gray-700 flex items-center justify-center shrink-0">
                    <User className="w-4 h-4 text-gray-400" />
                  </div>
                )}
              </div>
            ))}

            {isLoading && (
              <div className="flex gap-2">
                <div className="w-7 h-7 rounded-lg bg-[#002366] border border-brand-gold/30 flex items-center justify-center">
                  <Bot className="w-4 h-4 text-brand-gold animate-bounce" />
                </div>
                <div className="bg-[#151515] border border-white/5 rounded-2xl rounded-tl-none px-4 py-3 text-xs text-gray-400 italic flex items-center gap-2">
                  <span className="flex space-x-1">
                    <span className="w-1.5 h-1.5 bg-[#C5A028] rounded-full animate-bounce"></span>
                    <span className="w-1.5 h-1.5 bg-[#C5A028] rounded-full animate-bounce [animation-delay:0.2s]"></span>
                    <span className="w-1.5 h-1.5 bg-[#C5A028] rounded-full animate-bounce [animation-delay:0.4s]"></span>
                  </span>
                  <span>O Consultor Global está a analisar o stock premium...</span>
                </div>
              </div>
            )}
            <div ref={chatEndRef} />
          </div>

          {/* Visual Dynamic Suggestions Deck based on browsing actions */}
          {recommendedProducts.length > 0 && (
            <div className="bg-[#0c0c0c] border-t border-white/10 py-3 px-4">
              <div className="flex items-center gap-1.5 justify-between mb-2">
                <span className="text-[10px] uppercase tracking-wider text-brand-gold font-bold flex items-center gap-1">
                  <Sparkles className="w-3 h-3 text-brand-gold" /> Sugestões de Luxo para Si
                </span>
                <span className="text-[8px] font-mono text-gray-500">
                  {browsingHistory.length > 0 ? "Com base no histórico" : "Coleção Exclusiva"}
                </span>
              </div>
              <div className="flex gap-3 overflow-x-auto pb-1.5 scrollbar-thin">
                {recommendedProducts.map(({ product, reason }) => (
                  <div 
                    key={product.id} 
                    className="flex-shrink-0 w-40 bg-[#141414] hover:bg-[#1a1a1a] border border-white/5 rounded-xl p-2.5 flex flex-col justify-between transition-all"
                  >
                    <div>
                      <span className="text-[8px] bg-[#002366] text-brand-gold px-1.5 py-0.5 rounded-full font-sans leading-none block text-ellipsis overflow-hidden whitespace-nowrap mb-1">
                        {reason}
                      </span>
                      <img 
                        src={product.image} 
                        alt={product.name} 
                        className="w-full h-16 object-cover rounded-lg my-1 border border-white/5" 
                        referrerPolicy="no-referrer"
                      />
                      <h4 className="text-[10px] text-white font-medium truncate">{product.name}</h4>
                      <p className="text-[9px] text-brand-gold font-mono tracking-wide mt-0.5 mt-auto">
                        {product.priceAOA.toLocaleString()} AOA
                      </p>
                    </div>
                    <div className="flex gap-1.5 mt-2">
                      <button
                        onClick={() => onViewProduct?.(product)}
                        className="flex-1 bg-white/5 hover:bg-white/10 text-white rounded text-[9px] py-1 transition-colors cursor-pointer"
                      >
                        Ver
                      </button>
                      <button
                        onClick={() => onAddProductToCart?.(product)}
                        className="flex-1 bg-brand-gold hover:bg-[#A3821C] text-black font-semibold rounded text-[9px] py-1 transition-colors cursor-pointer"
                      >
                        Adicionar
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Quick Suggestions Strip */}
          <div className="p-3 bg-[#0A0A0A] border-t border-white/5 overflow-x-auto whitespace-nowrap scrollbar-thin flex gap-2">
            {suggestions.map((s, idx) => (
              <button
                key={idx}
                onClick={() => handleSendMessage(s.text)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-white/5 hover:bg-[#002366]/40 hover:text-white rounded-full text-[10px] text-gray-400 border border-white/10 transition-all cursor-pointer shrink-0"
              >
                <HelpCircle className="w-3 h-3 text-brand-gold" />
                <span>{s.label}</span>
              </button>
            ))}
          </div>

          {/* Input Footer Form */}
          <form 
            onSubmit={(e) => {
              e.preventDefault();
              handleSendMessage(input);
            }}
            className="p-4 bg-[#050505] border-t border-white/10 flex gap-2"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Pergunte sobre stock de iPhones, Rolex ou recomendações..."
              className="flex-1 bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-xs text-white focus:outline-none focus:border-brand-gold/60 placeholder-gray-500"
              disabled={isLoading}
            />
            <button
              type="submit"
              disabled={isLoading || !input.trim()}
              className="px-4 py-2.5 bg-[#C5A028] hover:bg-[#A3821C] text-black font-bold uppercase tracking-wider text-[10px] rounded-xl flex items-center justify-center cursor-pointer transition-all disabled:opacity-40"
            >
              <Send className="w-3.5 h-3.5" />
            </button>
          </form>
        </div>
      )}
    </>
  );
}
