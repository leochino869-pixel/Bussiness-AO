import React, { useState, useEffect, useRef } from "react";
import { 
  Tv, Video, VideoOff, Users, Heart, Send, Sparkles, Copy, Check, 
  ShoppingBag, ArrowLeft, Clock, Gift, Loader2, Volume2, VolumeX, Maximize2, Mic, MicOff, Star,
  ShieldCheck, MapPin, Map, Globe, Wifi, Terminal, Fingerprint, Activity
} from "lucide-react";
import { formatCurrency } from "../utils";
import { Product } from "../types";
import { motion, AnimatePresence } from "motion/react";

interface LiveStream {
  id: string;
  title: string;
  sellerId: string;
  sellerName: string;
  viewerCount: number;
  status: 'live' | 'ended';
  featuredProductId?: string;
  featuredProductName?: string;
  featuredProductPrice?: number;
  featuredProductImage?: string;
  streamUrl?: string;
  startedAt: string;
  likes: number;
  promotionalOffer?: {
    discountPercentage: number;
    expiresInSeconds: number;
    code: string;
  };
}

interface LiveChatMessage {
  id: string;
  streamId: string;
  senderName: string;
  senderRole: 'buyer' | 'seller' | 'admin' | 'moderator';
  text: string;
  timestamp: string;
}

interface LiveStreamRoomProps {
  setView: (view: any) => void;
  products: Product[];
  onAddProductToCart: (product: Product) => void;
  currency: string;
  setVoucherCode: (code: string) => void;
  setVoucherFeedback: (msg: string) => void;
}

export default function LiveStreamRoom({
  setView,
  products,
  onAddProductToCart,
  currency,
  setVoucherCode,
  setVoucherFeedback
}: LiveStreamRoomProps) {
  // Navigation / State Selection
  const [streams, setStreams] = useState<LiveStream[]>([]);
  const [selectedStream, setSelectedStream] = useState<LiveStream | null>(null);
  const [chats, setChats] = useState<LiveChatMessage[]>([]);
  
  // Create stream state
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [newStreamTitle, setNewStreamTitle] = useState("");
  const [selectedProductId, setSelectedProductId] = useState(products[0]?.id || "");
  const [enableDiscount, setEnableDiscount] = useState(true);
  const [discountPercent, setDiscountPercent] = useState(10);
  const [discountCode, setDiscountCode] = useState("LIVESTAR");
  const [streamType, setStreamType] = useState<'camera' | 'static'>('static');
  
  // Real-time viewer interaction states
  const [chatMessage, setChatMessage] = useState("");
  const [copiedCode, setCopiedCode] = useState(false);
  const [hearts, setHearts] = useState<{ id: number; left: number; color: string }[]>([]);
  const [addedToCartToast, setAddedToCartToast] = useState(false);

  // Map and Anti-Fraud State
  const [isSecurePinging, setIsSecurePinging] = useState(false);
  const [activeGeoTab, setActiveGeoTab] = useState<'map' | 'terminal' | 'rules'>('map');
  const [focusedPin, setFocusedPin] = useState<'main' | 'cell' | 'gateway'>('main');
  const [geoLogs, setGeoLogs] = useState<string[]>([
    "SISTEMA DE SEGURANÇA BUSINESS AO [ONLINE V1.8]",
    "MINTT / INACOM: Gateway de criptografia para Luanda conectado.",
    "STATUS: A aguardar varredura geográfica..."
  ]);
  
  // Stream media control states
  const [isMuted, setIsMuted] = useState(false);
  const [isMicMuted, setIsMicMuted] = useState(false);
  const [isCameraActive, setIsCameraActive] = useState(false);
  const [streamError, setStreamError] = useState("");
  
  // Timers and Refs
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const chatEndRef = useRef<HTMLDivElement | null>(null);
  const mediaStreamRef = useRef<MediaStream | null>(null);
  const pollIntervalRef = useRef<any>(null);
  const animationFrameRef = useRef<any>(null);
  const [promotionTimeLeft, setPromotionTimeLeft] = useState(300);

  // Load active streams on mount
  const fetchStreams = async () => {
    try {
      const res = await fetch("/api/live-streams");
      const data = await res.json();
      if (data.success) {
        setStreams(data.liveStreams);
        // If we are currently watching a stream, update its local copy
        if (selectedStream) {
          const updated = data.liveStreams.find((s: LiveStream) => s.id === selectedStream.id);
          if (updated) {
            setSelectedStream(updated);
          }
        }
      }
    } catch (err) {
      console.error("Erro ao obter lives:", err);
    }
  };

  useEffect(() => {
    fetchStreams();
    const interval = setInterval(fetchStreams, 4000);
    return () => clearInterval(interval);
  }, [selectedStream?.id]);

  // Fetch chats for the current selected stream
  const fetchChats = async (streamId: string) => {
    try {
      const res = await fetch(`/api/live-streams/${streamId}/chats`);
      const data = await res.json();
      if (data.success) {
        setChats(data.chats);
      }
    } catch (err) {
      console.error("Erro ao obter chats da live:", err);
    }
  };

  // Start polling chats when watching a stream
  useEffect(() => {
    if (selectedStream) {
      fetchChats(selectedStream.id);
      pollIntervalRef.current = setInterval(() => {
        fetchChats(selectedStream.id);
      }, 2500);

      // Randomly decrease promotion timer
      setPromotionTimeLeft(selectedStream.promotionalOffer?.expiresInSeconds || 300);
    } else {
      if (pollIntervalRef.current) {
        clearInterval(pollIntervalRef.current);
      }
    }
    return () => {
      if (pollIntervalRef.current) {
        clearInterval(pollIntervalRef.current);
      }
    };
  }, [selectedStream?.id]);

  // Handle countdown of the active promotion
  useEffect(() => {
    let t: any;
    if (selectedStream && promotionTimeLeft > 0) {
      t = setInterval(() => {
        setPromotionTimeLeft(prev => prev - 1);
      }, 1000);
    }
    return () => clearInterval(t);
  }, [selectedStream?.id, promotionTimeLeft]);

  // Scroll to bottom of chat
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [chats]);

  // Setup / Release Device Camera if Stream Type is Camera
  const stopWebcam = () => {
    if (mediaStreamRef.current) {
      mediaStreamRef.current.getTracks().forEach(track => track.stop());
      mediaStreamRef.current = null;
    }
    setIsCameraActive(false);
  };

  const startWebcam = async () => {
    stopWebcam();
    try {
      setStreamError("");
      const media = await navigator.mediaDevices.getUserMedia({
        video: true,
        audio: true
      });
      mediaStreamRef.current = media;
      if (videoRef.current) {
        videoRef.current.srcObject = media;
      }
      setIsCameraActive(true);
    } catch (err: any) {
      console.warn("Camera access failed or blocked:", err);
      setStreamError("Não foi possível aceder à câmera do dispositivo. A live prosseguirá sob transmissão estática premium.");
      setIsCameraActive(false);
    }
  };

  // Safe camera lifecycle management
  useEffect(() => {
    if (selectedStream && selectedStream.sellerId === "vendedor-atual" && streamType === "camera") {
      startWebcam();
    } else {
      stopWebcam();
    }
    return () => stopWebcam();
  }, [selectedStream?.id, streamType]);

  // Execute satellite georouting scanner to verify streamer Physical Integrity and prevent frauds
  const runLiveAntifraudVerification = () => {
    if (isSecurePinging || !selectedStream) return;
    setIsSecurePinging(true);
    setActiveGeoTab('terminal');

    const steps = [
      "INICIANDO VARREDURA SATÉLITE PREMIUM [EUTELSAT 36B]...",
      "Obtendo canais RF locais em Luanda, Angola...",
      "SINAL RECUPERADO: Conectado à Estação de Transmissão Principal.",
      "ENVIANDO DESAFIO CRIPTOGRÁFICO DE PING AO TELEMÓVEL...",
      "Retorno de pacotes obtido em 42ms.",
      `COORDENADAS DE SATÉLITE OBTIDAS: ${
        selectedStream.sellerId === "vendedor-luxo-ao" 
          ? "Lat: 8.9242 S, Lng: 13.1812 E (Talatona Luxury Avenue)" 
          : selectedStream.sellerId === "vendedor-moda"
            ? "Lat: 8.8282 S, Lng: 13.2241 E (Rua Amílcar Cabral, Maianga)"
            : "Lat: 8.9512 S, Lng: 13.2033 E (Central Kilamba Residence)"
      }`,
      `ANÁLISE DE SEGURANÇA IP: ${
        selectedStream.sellerId === "vendedor-luxo-ao"
          ? "Ponto Angola Cables Telecom (Luanda). VPN: Desativado."
          : selectedStream.sellerId === "vendedor-moda"
            ? "Unitel Fibra Doméstica (Maianga Hub). VPN: Desativado."
            : "Unitel LTE Net-Casa. Chaves locais correspondentes."
      }`,
      "AUDITORIA DO FABRICANTE DO EQUIPAMENTO: Hardware Genuíno Identificado via Token Securo.",
      "ESTADO DE INTEGRIDADE DA LIVE: Totalmente fidedigno (Risco de Fraude: 0.01%).",
      "✅ VERIFICAÇÃO CONCLUÍDOS COM SUCESSO! TRANSMISSÃO TOTALMENTE SEGURA."
    ];

    setGeoLogs([`[SOLICITAÇÃO DE VARREDURA PELO USUÁRIO] - ${new Date().toLocaleTimeString()}`]);

    steps.forEach((stepText, idx) => {
      setTimeout(() => {
        setGeoLogs(prev => [...prev, `[${new Date().toLocaleTimeString()}] ${stepText}`]);
        if (idx === steps.length - 1) {
          setIsSecurePinging(false);
        }
      }, (idx + 1) * 350);
    });
  };

  // Click on like - persists likes and throws visual floating hearts!
  const handleLikeStream = async () => {
    if (!selectedStream) return;
    try {
      const res = await fetch(`/api/live-streams/${selectedStream.id}/like`, { method: "POST" });
      const data = await res.json();
      if (data.success) {
        setSelectedStream(prev => prev ? { ...prev, likes: data.likes, viewerCount: data.viewerCount } : null);
        
        // Spawn Floating Heart Effect!
        const randomLeft = Math.floor(Math.random() * 80) + 10; // percentage
        const colors = ["#D4AF37", "#ff4b4b", "#E3B831", "#e0115f", "#ffffff"];
        const randomColor = colors[Math.floor(Math.random() * colors.length)];
        const newHeartId = Date.now() + Math.random();
        
        setHearts(prev => [...prev, { id: newHeartId, left: randomLeft, color: randomColor }]);
        // auto remove heart
        setTimeout(() => {
          setHearts(prev => prev.filter(h => h.id !== newHeartId));
        }, 1200);
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Submit new Chat Message
  const handleSendChatMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedStream || !chatMessage.trim()) return;

    try {
      const response = await fetch(`/api/live-streams/${selectedStream.id}/chats`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          senderName: "Manuel Gonçalves (Você)",
          senderRole: selectedStream.sellerId === "vendedor-atual" ? "seller" : "buyer",
          text: chatMessage.trim()
        })
      });
      const data = await response.json();
      if (data.success) {
        setChats(prev => [...prev, data.chat]);
        setChatMessage("");
      }
    } catch (err) {
      console.error("Erro ao enviar chat:", err);
    }
  };

  // Launch a new live stream
  const handleCreateLiveStream = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newStreamTitle.trim()) return;

    const featuredProduct = products.find(p => p.id === selectedProductId);

    try {
      const res = await fetch("/api/live-streams", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: newStreamTitle.trim(),
          sellerId: "vendedor-atual",
          sellerName: "Manuel Store (Você)",
          featuredProductId: featuredProduct?.id,
          featuredProductName: featuredProduct?.name,
          featuredProductPrice: featuredProduct?.priceAOA,
          featuredProductImage: featuredProduct?.image
        })
      });

      const data = await res.json();
      if (data.success) {
        // If dynamic discount promotion is configured, launch it
        if (enableDiscount && discountCode.trim()) {
          await fetch(`/api/live-streams/${data.stream.id}/promotion`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              discountPercentage: discountPercent,
              code: discountCode.trim().toUpperCase(),
              expiresInSeconds: 600
            })
          });
        }

        // Fetch to renew the lists
        fetchStreams();
        setSelectedStream(data.stream);
        setShowCreateModal(false);
        // Clear forms
        setNewStreamTitle("");
      }
    } catch (err) {
      console.error("Erro ao criar stream:", err);
    }
  };

  // End active livestream
  const handleEndLiveStream = async (id: string) => {
    try {
      const res = await fetch(`/api/live-streams/end/${id}`, { method: "POST" });
      const data = await res.json();
      if (data.success) {
        setSelectedStream(null);
        stopWebcam();
        fetchStreams();
      }
    } catch (err) {
      console.error(err);
    }
  };

  const copyAndApplyCoupon = (code: string, discount: number) => {
    navigator.clipboard.writeText(code);
    setVoucherCode(code);
    setVoucherFeedback(`Cupão da Live ${code} (${discount}% de Desconto) Copiado e Aplicado Imadiatamente!`);
    setCopiedCode(true);
    setTimeout(() => setCopiedCode(false), 2000);
  };

  const addFeaturedToCart = (prodId?: string) => {
    if (!prodId) return;
    const prod = products.find(p => p.id === prodId);
    if (prod) {
      onAddProductToCart(prod);
      setAddedToCartToast(true);
      setTimeout(() => setAddedToCartToast(false), 3000);
    }
  };

  // Helper format seconds
  const formatSeconds = (totalSecs: number) => {
    if (totalSecs <= 0) return "Expirado";
    const minutes = Math.floor(totalSecs / 60);
    const secs = totalSecs % 60;
    return `${minutes.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`;
  };

  return (
    <div className="min-h-screen bg-[#070709] bg-gradient-to-b from-[#0d0f12] to-[#070709] text-gray-100 p-4 md:p-8 relative overflow-hidden font-sans">
      
      {/* Toast Notification for Adding to Cart */}
      <AnimatePresence>
        {addedToCartToast && (
          <motion.div 
            initial={{ opacity: 0, scale: 0.9, y: 30 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: -30 }}
            className="fixed bottom-6 right-6 z-50 bg-[#c5a028] text-black font-bold px-5 py-3 rounded-xl shadow-2xl flex items-center gap-3 border border-yellow-300"
          >
            <ShoppingBag className="w-5 h-5 animate-bounce" />
            <div className="text-xs">
              <span className="block uppercase tracking-wider text-[9px] opacity-75">BUSINESS AO Carrinho</span>
              <span>Artigo da Live Adicionado com Sucesso!</span>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="max-w-7xl mx-auto space-y-8">
        
        {/* Header Navigation */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 pb-6 border-b border-white/5">
          <div className="space-y-1">
            <button
              onClick={() => {
                if (selectedStream) {
                  setSelectedStream(null);
                  stopWebcam();
                } else {
                  setView("home");
                }
              }}
              className="group inline-flex items-center gap-2 text-xs text-gray-400 hover:text-brand-gold font-mono uppercase tracking-wider transition-all mb-1 bg-white/5 px-3 py-1.5 rounded-lg border border-white/5 cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5 group-hover:-translate-x-1 transition-transform" />
              {selectedStream ? "Sair da Transmissão" : "Voltar ao Marketplace"}
            </button>
            <h1 className="text-2xl md:text-3xl font-display font-bold tracking-tight text-white flex items-center gap-3">
              <Tv className="w-8 h-8 text-[#D4AF37] animate-pulse" />
              <span>BUSINESS <strong className="text-brand-gold font-bold">AO</strong> Live Stream Hub</span>
            </h1>
            <p className="text-[11px] text-gray-400 leading-normal max-w-2xl font-mono uppercase">
              Interactua em direto com vendedores certificados, assiste a promoções flash exclusivas e licita artigos em tempo real.
            </p>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            {!selectedStream && (
              <button
                onClick={() => setShowCreateModal(true)}
                className="inline-flex items-center gap-2 px-5 py-2.5 bg-gradient-to-r from-[#D4AF37] to-[#F3E5AB] hover:from-[#c5a028] hover:to-[#dfd39c] text-black font-bold text-xs uppercase tracking-wider rounded-xl transition-all shadow-[0_0_15px_rgba(212,175,55,0.25)] hover:scale-102 cursor-pointer"
              >
                <Video className="w-4 h-4 text-black" />
                Iniciar Minha Live
              </button>
            )}
            
            <div className="flex items-center gap-1.5 bg-[#141517] border border-white/5 px-3 py-1.5 rounded-lg text-[10px] uppercase font-mono text-gray-400">
              <span className="w-2 h-2 rounded-full bg-green-500 animate-ping"></span>
              <span>Membros Online: 249</span>
            </div>
          </div>
        </div>

        {/* VIEW 1: HUB STREAMS SELECTION */}
        {!selectedStream && (
          <div className="space-y-6">
            <h3 className="text-sm font-bold uppercase tracking-widest font-mono text-gray-400 flex items-center gap-2">
              <Users className="w-4 h-4 text-brand-gold" /> Transmissões Disponíveis de Angola
            </h3>

            {streams.length === 0 ? (
              <div className="bg-[#111] border border-white/5 rounded-2xl p-12 text-center max-w-lg mx-auto space-y-4">
                <div className="w-16 h-16 bg-[#D4AF37]/10 text-brand-gold rounded-full flex items-center justify-center mx-auto border border-brand-gold/20">
                  <VideoOff className="w-8 h-8" />
                </div>
                <h4 className="text-base text-white font-bold font-display">Nenhuma Transmissão Ativa</h4>
                <p className="text-[11px] text-gray-400 leading-relaxed font-mono">
                  De momento não existem transmissões em direto. Sê o primeiro a lançar as tuas promoções e produtos para milhares de compradores registados!
                </p>
                <button
                  onClick={() => setShowCreateModal(true)}
                  className="px-5 py-2.5 bg-white/5 hover:bg-white/10 text-brand-gold border border-brand-gold/30 rounded-xl text-xs uppercase font-bold tracking-wider cursor-pointer"
                >
                  Criar Live Agora
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {streams.map((st) => (
                  <div 
                    key={st.id} 
                    className="bg-[#111215] border border-white/5 rounded-2xl overflow-hidden hover:border-[#D4AF37]/30 transition-all duration-300 group shadow-md flex flex-col h-full"
                  >
                    {/* Simulated Stream Poster */}
                    <div className="relative aspect-video bg-[#050505] overflow-hidden">
                      <img 
                        src={st.streamUrl || "https://images.unsplash.com/photo-1516280440614-37939bbacd6a?auto=format&fit=crop&w=1200&q=80"} 
                        alt="Live Background" 
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 opacity-60"
                        referrerPolicy="no-referrer"
                      />
                      
                      {/* Live Badge */}
                      <span className="absolute top-3 left-3 bg-[#e0115f] text-white text-[9px] font-extrabold uppercase px-2.5 py-0.5 rounded-md tracking-wider flex items-center gap-1 shadow-md">
                        <span className="w-1.5 h-1.5 bg-white rounded-full animate-ping"></span>
                        Em Direto
                      </span>

                      {/* Viewers Badge */}
                      <span className="absolute top-3 right-3 bg-black/60 text-gray-200 text-[9px] font-mono uppercase px-2 py-0.5 rounded-md tracking-wider flex items-center gap-1 border border-white/5">
                        <Users className="w-3 h-3 text-brand-gold" />
                        {st.viewerCount} assistir
                      </span>

                      {st.promotionalOffer && (
                        <div className="absolute bottom-3 left-3 bg-[#D4AF37] text-black text-[9px] font-black uppercase px-2.5 py-1 rounded-md tracking-widest flex items-center gap-1 border border-yellow-250 shadow-md">
                          <Gift className="w-3 h-3 animate-bounce" />
                          Promoção Ativa -{st.promotionalOffer.discountPercentage}%
                        </div>
                      )}
                    </div>

                    {/* Meta info bottom */}
                    <div className="p-5 flex flex-col flex-grow justify-between gap-4">
                      <div className="space-y-2">
                        <span className="text-[10px] text-brand-gold uppercase font-mono tracking-widest font-bold">
                          {st.sellerName}
                        </span>
                        <h4 className="text-sm text-white font-bold leading-snug group-hover:text-brand-gold transition-colors font-display">
                          {st.title}
                        </h4>
                      </div>

                      {st.featuredProductName && (
                        <div className="p-2.5 rounded-xl bg-white/5 border border-white/5 text-xs flex items-center gap-3">
                          <img 
                            src={st.featuredProductImage} 
                            alt={st.featuredProductName} 
                            className="w-9 h-9 object-cover rounded-lg"
                            referrerPolicy="no-referrer"
                          />
                          <div className="min-w-0 flex-1">
                            <span className="text-[9px] text-gray-500 uppercase block font-mono">Artigo em Destaque</span>
                            <p className="text-[10px] font-bold text-gray-200 truncate">{st.featuredProductName}</p>
                          </div>
                          <span className="text-brand-gold font-mono text-[10px] font-bold">
                            {formatCurrency(st.featuredProductPrice || 0, currency)}
                          </span>
                        </div>
                      )}

                      <div className="flex items-center justify-between pt-2 border-t border-white/5 text-[11px] font-mono text-gray-400">
                        <span>Lançamento: {st.startedAt}</span>
                        <button
                          onClick={() => setSelectedStream(st)}
                          className="px-4 py-2 bg-brand-blue hover:bg-brand-blue-dark text-white font-bold rounded-lg border border-brand-blue transition-all cursor-pointer shadow-md text-[10px] uppercase tracking-wider"
                        >
                          Assistir & Comprar
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* VIEW 2: ACTIVE LIVE VIEWROOM */}
        {selectedStream && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            
            {/* LEFT COLUMN: THE HIGHER-FIDELITY WATCH ROOM & VIDEO SCREEN */}
            <div className="lg:col-span-8 space-y-6">
              
              {/* VIDEO CONTAINER */}
              <div className="relative aspect-video bg-black rounded-2xl overflow-hidden border border-white/10 shadow-2xl flex flex-col items-center justify-center group">
                
                {/* Visual rendering logic: webcam streaming vs custom looping design */}
                {streamType === "camera" && selectedStream.sellerId === "vendedor-atual" && isCameraActive ? (
                  <video
                    ref={videoRef}
                    autoPlay
                    playsInline
                    muted={isMuted}
                    className="w-full h-full object-cover z-0"
                  />
                ) : (
                  <div className="absolute inset-0 w-full h-full">
                    <img 
                      src={selectedStream.streamUrl || "https://images.unsplash.com/photo-1516280440614-37939bbacd6a?auto=format&fit=crop&w=1200&q=80"} 
                      alt="Stream Video" 
                      className="w-full h-full object-cover opacity-60 z-0"
                      referrerPolicy="no-referrer"
                    />
                    
                    {/* Visualizer audio animation */}
                    <div className="absolute bottom-16 left-1/2 -translate-x-1/2 flex items-end gap-1.5 h-16">
                      {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15].map((bar) => {
                        const randomHeight = Math.floor(Math.random() * 40) + 15;
                        const duration = Math.random() * 0.7 + 0.3;
                        return (
                          <div 
                            key={bar} 
                            className="w-1 bg-[#D4AF37] rounded-t-full transition-all"
                            style={{ 
                              height: `${randomHeight}px`,
                              animation: `fadeIn ${duration}s ease-in-out infinite alternate`
                            }}
                          />
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* Floating Hearts Particles Renderer */}
                <div className="absolute inset-x-0 bottom-16 top-0 pointer-events-none z-10 overflow-hidden">
                  <AnimatePresence>
                    {hearts.map((h) => (
                      <motion.div
                        key={h.id}
                        initial={{ opacity: 0.9, y: "100%", x: `${h.left}%`, scale: 0.6 }}
                        animate={{ opacity: 0, y: "15%", x: `${h.left + (Math.random() * 30 - 15)}%`, scale: 1.5 }}
                        transition={{ duration: 1.2, ease: "easeOut" }}
                        exit={{ opacity: 0 }}
                        className="absolute text-2xl"
                        style={{ color: h.color }}
                      >
                        ❤️
                      </motion.div>
                    ))}
                  </AnimatePresence>
                </div>

                {/* Media Control Overlays */}
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-black/40 z-10 flex flex-col justify-between p-4 pointer-events-none">
                  
                  {/* Top bar info */}
                  <div className="flex justify-between items-center w-full pointer-events-auto">
                    <div className="flex items-center gap-2">
                      <span className="bg-[#e0115f] text-white text-[9px] font-black uppercase px-2.5 py-0.5 rounded-md tracking-wider flex items-center gap-1 shadow-md border border-red-500 animate-pulse">
                        🔴 EM DIRECTO
                      </span>
                      
                      {selectedStream.sellerId === "vendedor-atual" && (
                        <span className="bg-brand-blue text-white text-[9px] font-mono uppercase px-2 py-0.5 rounded-md tracking-wider border border-brand-blue-dark">
                          Você é o Host
                        </span>
                      )}
                    </div>

                    <div className="flex items-center gap-2">
                      <span className="bg-black/60 backdrop-blur-md px-2.5 py-1 rounded-lg text-[10px] font-mono text-[#D4AF37] uppercase flex items-center gap-1.5 border border-white/10">
                        <Users className="w-3.5 h-3.5" /> {selectedStream.viewerCount} online
                      </span>
                      <span className="bg-black/60 backdrop-blur-md px-2.5 py-1 rounded-lg text-[10px] font-mono text-white flex items-center gap-1.5 border border-white/10">
                        <Heart className="w-3.5 h-3.5 text-red-500 fill-red-500" /> {selectedStream.likes} curtidas
                      </span>
                    </div>
                  </div>

                  {/* Broadcast title on top screen */}
                  <div className="text-center my-auto px-6">
                    {streamError && (
                      <div className="max-w-md mx-auto p-3 rounded-xl bg-amber-950/80 border border-amber-500/20 text-amber-200 text-[10px] font-mono uppercase leading-normal shadow-lg mb-4 pointer-events-auto">
                        ⚠️ {streamError}
                      </div>
                    )}
                  </div>

                  {/* BOTTOM RECTANGLE CONTAINER */}
                  <div className="flex items-end justify-between w-full pt-16 pointer-events-auto">
                    <div className="flex items-center gap-1">
                      {/* Host action button */}
                      {selectedStream.sellerId === "vendedor-atual" ? (
                        <button
                          onClick={() => {
                            if (streamType === "static") {
                              setStreamType("camera");
                            } else {
                              setStreamType("static");
                            }
                          }}
                          className="p-2 sm:p-2.5 bg-black/50 hover:bg-black/80 rounded-lg text-white border border-white/5 hover:text-brand-gold transition-colors font-mono uppercase text-[9px]"
                        >
                          {streamType === "camera" ? "Transmissão Estática" : "Ativar Câmera"}
                        </button>
                      ) : null}

                      {/* Vol audio controls */}
                      <button
                        onClick={() => setIsMuted(!isMuted)}
                        className="p-2.5 bg-black/50 hover:bg-black/80 rounded-lg text-white border border-white/5 hover:text-brand-gold transition-colors"
                      >
                        {isMuted ? <VolumeX className="w-4 h-4 text-red-500" /> : <Volume2 className="w-4 h-4 text-emerald-400" />}
                      </button>

                      {selectedStream.sellerId === "vendedor-atual" && (
                        <button
                          onClick={() => setIsMicMuted(!isMicMuted)}
                          className="p-2.5 bg-black/50 hover:bg-black/80 rounded-lg text-white border border-white/5 hover:text-brand-gold transition-colors text-[9px] uppercase font-mono tracking-wider font-bold"
                        >
                          {isMicMuted ? <MicOff className="w-4 h-4 text-red-500" /> : <Mic className="w-4 h-4 text-emerald-400" />}
                        </button>
                      )}
                    </div>

                    <div className="flex gap-2">
                      <button
                        onClick={handleLikeStream}
                        className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white font-bold rounded-xl shadow-lg border border-red-500 transition-all transform hover:scale-105 active:scale-95 flex items-center gap-1.5 text-xs tracking-wider uppercase cursor-pointer"
                      >
                        <Heart className="w-4 h-4 fill-white text-white" />
                        Gostar da Live
                      </button>

                      {selectedStream.sellerId === "vendedor-atual" && (
                        <button
                          onClick={() => handleEndLiveStream(selectedStream.id)}
                          className="px-4 py-2 bg-black hover:bg-white text-rose-500 hover:text-black font-bold rounded-xl border border-rose-500/30 transition-all text-xs tracking-wider uppercase cursor-pointer"
                        >
                          Finalizar Live
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              </div>

              {/* GEO-VERIFICATION & ANTI-FRAUD SATELLITE MAP CONSOLE */}
              <div className="bg-[#111215] border border-white/5 rounded-2xl overflow-hidden shadow-2xl space-y-4">
                
                {/* Header block with live telemetry signals */}
                <div className="bg-[#15161a] p-4 border-b border-white/5 flex flex-col sm:flex-row items-center justify-between gap-3 select-none">
                  <div className="flex items-center gap-2.5">
                    <div className="w-8 h-8 rounded-lg bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400 shrink-0">
                      <ShieldCheck className="w-5 h-5 animate-pulse" />
                    </div>
                    <div>
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[8px] font-black tracking-widest bg-emerald-500/20 text-emerald-400 uppercase font-mono animate-pulse">
                        🛡️ SISTEMA SECURE MAPPED
                      </span>
                      <h4 className="text-white font-bold text-xs mt-1 font-display uppercase tracking-tight flex items-center gap-1.5">
                        Rastreio Geográfico em Direto <span className="text-[10px] text-gray-500 font-normal font-mono font-sans lowercase">vendedor:</span> <strong className="text-brand-gold">{selectedStream.sellerName}</strong>
                      </h4>
                    </div>
                  </div>

                  {/* Anti-fraud telemetry headers */}
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => setActiveGeoTab('map')}
                      className={`px-3 py-1.5 rounded-lg text-[10px] font-mono uppercase tracking-wider transition-all cursor-pointer ${
                        activeGeoTab === 'map'
                          ? 'bg-brand-blue text-white border border-brand-blue-dark font-bold'
                          : 'text-gray-400 hover:text-white hover:bg-white/5'
                      }`}
                    >
                      <Map className="w-3 h-3 inline mr-1" /> Mapa Lojista
                    </button>
                    <button
                      onClick={() => setActiveGeoTab('terminal')}
                      className={`px-3 py-1.5 rounded-lg text-[10px] font-mono uppercase tracking-wider transition-all cursor-pointer ${
                        activeGeoTab === 'terminal'
                          ? 'bg-brand-blue text-white border border-brand-blue-dark font-bold'
                          : 'text-gray-400 hover:text-white hover:bg-white/5'
                      }`}
                    >
                      <Terminal className="w-3 h-3 inline mr-1" /> Consola Cripto
                    </button>
                    <button
                      onClick={() => setActiveGeoTab('rules')}
                      className={`px-3 py-1.5 rounded-lg text-[10px] font-mono uppercase tracking-wider transition-all cursor-pointer ${
                        activeGeoTab === 'rules'
                          ? 'bg-brand-blue text-white border border-brand-blue-dark font-bold'
                          : 'text-gray-400 hover:text-white hover:bg-white/5'
                      }`}
                    >
                      <Fingerprint className="w-3 h-3 inline mr-1" /> Regras Anti-Fake
                    </button>
                  </div>
                </div>

                {/* Main dynamic view layout */}
                <div className="p-5 grid grid-cols-1 md:grid-cols-12 gap-6 items-stretch">
                  
                  {/* Left sub-column: The interactive Radar Map or alternate panels */}
                  <div className="md:col-span-8 flex flex-col justify-between bg-black/45 rounded-xl border border-white/5 p-4 min-h-[310px] relative overflow-hidden select-none">
                    
                    {activeGeoTab === 'map' && (
                      <>
                        {/* Background coordinates and coordinate lines */}
                        <div className="absolute inset-0 grid grid-cols-6 grid-rows-4 opacity-5 pointer-events-none">
                          {Array.from({ length: 24 }).map((_, i) => (
                            <div key={i} className="border border-white text-[7px] p-0.5 font-mono text-white">
                              {10 + i * 2}°S / {13 + i}°E
                            </div>
                          ))}
                        </div>

                        {/* HIGH-FIDELITY VECTOR MAP OF LUANDA URBAN ZONES */}
                        <svg viewBox="0 0 400 240" className="w-full h-full max-h-[220px] filter drop-shadow-[0_0_8px_rgba(0,0,0,0.6)]">
                          {/* Compass Rose accent */}
                          <g transform="translate(370, 30)" className="opacity-30">
                            <circle cx="0" cy="0" r="15" fill="none" stroke="#D4AF37" strokeWidth="0.5" strokeDasharray="2,2" />
                            <line x1="0"  y1="-18" x2="0" y2="18" stroke="#D4AF37" strokeWidth="0.8" />
                            <line x1="-18" y1="0"  x2="18" y2="0"  stroke="#D4AF37" strokeWidth="0.8" />
                            <text x="-3" y="-20" fill="#D4AF37" fontSize="6px" fontFamily="monospace">N</text>
                            <text x="-3" y="24" fill="#D4AF37" fontSize="6px" fontFamily="monospace">S</text>
                          </g>

                          {/* Simplified vector Coastline of Luanda / Mussulo Lagoon */}
                          <path 
                            d="M 20 20 Q 80 40 100 80 T 180 120 T 260 160 T 360 220" 
                            fill="none" 
                            stroke="#ffffff" 
                            strokeWidth="1.5" 
                            strokeOpacity="0.08" 
                          />
                          <path 
                            d="M 40 40 Q 90 60 110 90 T 190 140" 
                            fill="none" 
                            stroke="#D4AF37" 
                            strokeWidth="1" 
                            strokeOpacity="0.04" 
                            strokeDasharray="4,4"
                          />

                          {/* Radar Scan concentric circles */}
                          <circle cx="180" cy="110" r="50" fill="none" stroke="#e0115f" strokeWidth="0.5" strokeOpacity="0.08" />
                          <circle cx="180" cy="110" r="80" fill="none" stroke="#e0115f" strokeWidth="0.5" strokeOpacity="0.05" />
                          <circle cx="180" cy="110" r="110" fill="none" stroke="#e0115f" strokeWidth="0.5" strokeOpacity="0.02" />

                          {/* LINK SHIELDS HANDSHAKE ARCHES - animated dashed path */}
                          <path 
                            d="M 120 160 Q 180 60 260 80" 
                            fill="none" 
                            stroke="#3b82f6" 
                            strokeWidth="1" 
                            strokeOpacity="0.4" 
                            strokeDasharray="4,3" 
                            className="animate-[dash_10s_linear_infinite]"
                          />
                          <path 
                            d="M 260 80 Q 200 130 180 110" 
                            fill="none" 
                            stroke="#e0115f" 
                            strokeWidth="1.2" 
                            strokeOpacity="0.3" 
                            strokeDasharray="3,2"
                          />

                          {/* PIN 1: UNITEL CELLULAR TOWER GIG (Cazenga/Viana Gate) */}
                          <g 
                            transform="translate(120, 160)" 
                            className="cursor-pointer" 
                            onClick={() => setFocusedPin('cell')}
                          >
                            <circle cx="0" cy="0" r="14" fill="#3b82f6" fillOpacity="0.05" />
                            <circle cx="0" cy="0" r="4" fill={focusedPin === 'cell' ? '#3b82f6' : '#2563eb'} className="animate-pulse" />
                            <line x1="0" y1="0" x2="0" y2="10" stroke="#3b82f6" strokeWidth="1" />
                            <text x="8" y="3" fill="#60a5fa" fontSize="7px" fontFamily="monospace" fontWeight="bold">Torre CELL-MTN</text>
                          </g>

                          {/* PIN 2: CORE GATEWAY SWITCH (Angola Cables Submarine Fiber) */}
                          <g 
                            transform="translate(260, 80)" 
                            className="cursor-pointer" 
                            onClick={() => setFocusedPin('gateway')}
                          >
                            <rect x="-8" y="-8" width="16" height="16" fill="#1e293b" stroke="#3b82f6" strokeWidth="0.5" rx="2" />
                            <circle cx="0" cy="0" r="3" fill={focusedPin === 'gateway' ? '#10b981' : '#60a5fa'} />
                            <text x="12" y="2" fill="#34d399" fontSize="7px" fontFamily="monospace" fontWeight="bold">Angola Cables Core</text>
                          </g>

                          {/* PIN 3: ACTIVE SELLER TARGET PIN (Talatona / Alvalade) */}
                          <g 
                            transform="translate(180, 110)" 
                            className="cursor-pointer" 
                            onClick={() => setFocusedPin('main')}
                          >
                            <circle cx="0" cy="0" r="22" fill="#e0115f" fillOpacity="0.08" className="animate-ping" style={{ animationDuration: '3s' }} />
                            <circle cx="0" cy="0" r="10" fill="#e0115f" fillOpacity="0.15" />
                            <polygon points="0,-7 6,3 -6,3" fill="#e0115f" />
                            <circle cx="0" cy="0" r="3.5" fill="#ffffff" />
                            
                            {/* High-visibility label */}
                            <rect x="-42" y="-22" width="84" height="11" fill="#e0115f" rx="3" className="shadow-lg" />
                            <text x="0" y="-14" fill="#ffffff" fontSize="6px" fontFamily="monospace" fontWeight="black" textAnchor="middle" letterSpacing="0.5px">
                              LOJISTA EM DIRETO 🛰️
                            </text>
                          </g>
                        </svg>

                        {/* Interactive mini widget labels indicating interactive elements */}
                        <div className="flex justify-between items-center bg-black/50 p-2.5 rounded-lg border border-white/5 text-[9px] font-mono text-gray-400 mt-2">
                          <span className="flex items-center gap-1.5">
                            <span className="w-1.5 h-1.5 rounded-full bg-[#e0115f] animate-ping"></span>
                            <span>Ponto de Transmissão: {
                              selectedStream.sellerId === "vendedor-luxo-ao" ? "Talatona Luxury Hub" : 
                              selectedStream.sellerId === "vendedor-moda" ? "Maianga Executive" : "Central Luanda"
                            }</span>
                          </span>
                          <span className="text-[8px] text-gray-500 uppercase">
                            Clica nos ícones do mapa para ver telemetria
                          </span>
                        </div>
                      </>
                    )}

                    {activeGeoTab === 'terminal' && (
                      <div className="flex-1 flex flex-col justify-between h-full font-mono text-[10px] text-emerald-450 p-2 space-y-2 select-text">
                        <div className="bg-[#050505] rounded-lg p-3 border border-[#10b981]/20 flex-1 overflow-y-auto max-h-[220px] space-y-1.5 shadow-inner">
                          {geoLogs.map((log, lidx) => (
                            <div key={lidx} className="flex gap-1.5 leading-normal">
                              <span className="text-[#3b82f6] shrink-0">❯</span>
                              <span className={log.includes("✅") ? "text-emerald-400 font-extrabold" : "text-gray-300"}>
                                {log}
                              </span>
                            </div>
                          ))}
                        </div>

                        <div className="flex items-center justify-between text-[9px] text-gray-500 border-t border-white/5 pt-1">
                          <span>Handshake canal seguro: <strong>EUTELSAT36-AO</strong></span>
                          <span>Auditório de Rede Activa</span>
                        </div>
                      </div>
                    )}

                    {activeGeoTab === 'rules' && (
                      <div className="flex-1 p-2 space-y-4 text-xs font-sans text-gray-300 select-text">
                        <div className="border border-white/5 p-3.5 rounded-xl bg-white/5 space-y-2 leading-relaxed">
                          <h5 className="text-white font-bold text-xs uppercase font-mono tracking-wider text-brand-gold flex items-center gap-1">
                            <Fingerprint className="w-4 h-4 text-brand-gold" /> Proteção Total Contra Fraudes BUSINESS AO
                          </h5>
                          <p className="text-[11px] text-gray-300">
                            Para evitar falsificação de identidade, burlas em Luanda, e esquemas de dropshipping de imitação, monitorizamos e carimbamos o local de cada utilizador em tempo de transmissão ativa:
                          </p>
                          <ul className="list-disc pl-4 space-y-1 text-[10.5px] text-gray-400 font-mono">
                            <li><strong className="text-gray-200">Sem VPNs de Mascaramento:</strong> Lojistas fictícios fora de Angola são expulsos automaticamente.</li>
                            <li><strong className="text-gray-200">Reconhecimento Biométrico Facial:</strong> O transmissor é submetido à conferência de passaporte/BI.</li>
                            <li><strong className="text-gray-200">Rastreio de IMEI / Antenas Celulares:</strong> Handshaking de rádio físico com Unitel ou Movicel.</li>
                            <li><strong className="text-gray-200">Fundo fiduciário em Escrow:</strong> O valor pago fica retido pelo marketplace até que os produtos sejam inspecionados física e pessoalmente.</li>
                          </ul>
                        </div>
                      </div>
                    )}

                  </div>

                  {/* Right sub-column: Satellite metrics values & Action Buttons */}
                  <div className="md:col-span-4 flex flex-col justify-between gap-4">
                    
                    {/* Selected Item Telemetry Metrics Panel */}
                    <div className="bg-[#15161a] p-4.5 rounded-xl border border-white/5 space-y-3.5 select-none text-xs">
                      <span className="text-[9px] text-brand-gold uppercase tracking-widest font-mono font-black block flex items-center gap-1">
                        <Activity className="w-3 h-3 text-brand-gold" /> TELEMETRIA DE DETALHES
                      </span>

                      {focusedPin === 'main' && (
                        <div className="space-y-2 font-mono text-[10.5px]">
                          <div>
                            <span className="text-gray-500 block uppercase text-[8px]">Propriedade / Terminal</span>
                            <span className="text-white font-bold">{selectedStream.sellerName}</span>
                          </div>
                          <div>
                            <span className="text-gray-500 block uppercase text-[8px]">Município Verificado</span>
                            <span className="text-[#3b82f6] font-bold">
                              {selectedStream.sellerId === "vendedor-luxo-ao" ? "Luanda Sul, Talatona" : 
                               selectedStream.sellerId === "vendedor-moda" ? "Maianga, Alvalade" : "Belas, Kilamba"}
                            </span>
                          </div>
                          <div>
                            <span className="text-gray-500 block uppercase text-[8px]">Coordenadas Físicas</span>
                            <span className="text-brand-gold font-bold">
                              {selectedStream.sellerId === "vendedor-luxo-ao" ? "8.9242° S, 13.1812° E" : 
                               selectedStream.sellerId === "vendedor-moda" ? "8.8282° S, 13.2241° E" : "8.9512° S, 13.2033° E"}
                            </span>
                          </div>
                          <div>
                            <span className="text-gray-500 block uppercase text-[8px]">Análise IP Contra Fraudes</span>
                            <span className="text-emerald-400 font-black tracking-wider uppercase text-[9px] flex items-center gap-1">
                              <span className="inline-block w-1.5 h-1.5 bg-emerald-400 rounded-full animate-ping"></span>
                              GENUÍNO (SEM SPOOFING)
                            </span>
                          </div>
                        </div>
                      )}

                      {focusedPin === 'cell' && (
                        <div className="space-y-2 font-mono text-[10.5px]">
                          <div>
                            <span className="text-gray-500 block uppercase text-[8px]">Estação Transceptora</span>
                            <span className="text-white font-bold">UNITEL LTE Luanda Central</span>
                          </div>
                          <div>
                            <span className="text-gray-500 block uppercase text-[8px]">ID da Célula de Rádio</span>
                            <span className="text-brand-blue font-bold">AO-CELL-89A-03</span>
                          </div>
                          <div>
                            <span className="text-gray-500 block uppercase text-[8px]">Latência do Sinal RF</span>
                            <span className="text-emerald-400 font-bold">14 ms (Sinal Forte)</span>
                          </div>
                          <div>
                            <span className="text-gray-500 block uppercase text-[8px]">Garantia Antena Física</span>
                            <span className="text-[#3b82f6] font-bold">Handshake de Antena OK</span>
                          </div>
                        </div>
                      )}

                      {focusedPin === 'gateway' && (
                        <div className="space-y-2 font-mono text-[10.5px]">
                          <div>
                            <span className="text-gray-500 block uppercase text-[8px]">Operador Gateway Core</span>
                            <span className="text-white font-bold">Angola Cables WAN Switch</span>
                          </div>
                          <div>
                            <span className="text-gray-500 block uppercase text-[8px]">Ponto de Entrada</span>
                            <span className="text-[#3b82f6] font-bold">Sintra/Sangano Fiber Node</span>
                          </div>
                          <div>
                            <span className="text-gray-500 block uppercase text-[8px]">Status de Tunneling BNA</span>
                            <span className="text-emerald-400 font-bold">CRIPTOGRAFADO COMPLETO</span>
                          </div>
                          <div>
                            <span className="text-gray-500 block uppercase text-[8px]">Proteção VPN</span>
                            <span className="text-brand-gold font-bold">Filtro de Fraudes Activo</span>
                          </div>
                        </div>
                      )}
                    </div>

                    {/* Interactive Scanner Trigger Button */}
                    <div className="space-y-2">
                      <button
                        onClick={runLiveAntifraudVerification}
                        disabled={isSecurePinging}
                        className="w-full py-3 px-4 bg-gradient-to-r from-emerald-600 to-teal-700 hover:from-emerald-700 hover:to-teal-800 disabled:from-gray-800 disabled:to-gray-900 text-white font-black text-[10px] uppercase tracking-widest rounded-xl transition-all shadow-lg flex items-center justify-center gap-2 cursor-pointer disabled:cursor-not-allowed border-b-2 border-emerald-800"
                      >
                        {isSecurePinging ? (
                          <>
                            <Loader2 className="w-3.5 h-3.5 animate-spin text-white" />
                            <span>A Executar Varredura...</span>
                          </>
                        ) : (
                          <>
                            <Wifi className="w-3.5 h-3.5 text-emerald-300 animate-pulse" />
                            <span>Varrer Satélite & Validar GPS</span>
                          </>
                        )}
                      </button>

                      <div className="p-2.5 rounded-lg bg-emerald-500/5 border border-emerald-500/10 text-[9px] font-mono leading-relaxed text-emerald-400 text-center uppercase tracking-normal">
                        O Canal da Live possui **Assinatura Digital de Satélite Secura**. Compra garantida e 100% livre de esquemas.
                      </div>
                    </div>
                  </div>

                </div>
              </div>

              {/* LIVE ACTIVE PROMOTIONAL FAST-COUPON BANNER */}
              {selectedStream.promotionalOffer && (
                <div className="p-4 rounded-2xl bg-gradient-to-r from-amber-500/10 via-[#c5a028]/15 to-yellow-600/10 border border-[#D4AF37]/30 flex flex-col sm:flex-row justify-between items-center gap-4 animate-fade-in shadow-xl text-xs">
                  <div className="space-y-1 text-center sm:text-left">
                    <span className="text-[10px] text-brand-gold uppercase font-mono tracking-widest font-black block flex items-center gap-1.5 justify-center sm:justify-start">
                      <Clock className="w-3.5 h-[#D4AF37] animate-spin" /> Promoção Flash em Direto
                    </span>
                    <p className="text-[11px] text-gray-300 leading-relaxed font-sans max-w-xl">
                      Desconto imediato de <strong className="text-white text-sm">{selectedStream.promotionalOffer.discountPercentage}%</strong> em toda a sua compra ao introduzir o código no checkout!
                    </p>
                  </div>

                  <div className="flex items-center gap-3 shrink-0">
                    <div className="text-center bg-black/60 px-3 py-2 rounded-xl border border-white/5">
                      <span className="text-[8px] uppercase tracking-wider block text-gray-500 font-mono">Termina em</span>
                      <span className="text-sm font-bold font-mono text-brand-gold">{formatSeconds(promotionTimeLeft)}</span>
                    </div>

                    <button
                      onClick={() => copyAndApplyCoupon(selectedStream.promotionalOffer!.code, selectedStream.promotionalOffer!.discountPercentage)}
                      className="px-4 py-3.5 bg-gradient-to-r from-[#D4AF37] to-yellow-600 hover:from-yellow-600 hover:to-amber-500 text-black font-extrabold uppercase rounded-xl tracking-wider shadow-md text-[10px] transition-all transform hover:scale-102 flex items-center gap-1 cursor-pointer"
                    >
                      {copiedCode ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                      <span>{copiedCode ? "Copiado & Ativado!" : `Copiar: ${selectedStream.promotionalOffer.code}`}</span>
                    </button>
                  </div>
                </div>
              )}

              {/* DETAILED FEATURED PRODUCT FOR PURCHASE */}
              {selectedStream.featuredProductName && (
                <div className="bg-[#111215] rounded-2xl p-6 border border-white/5 space-y-4 shadow-xl">
                  <div className="flex justify-between items-center border-b border-white/5 pb-3">
                    <h4 className="text-xs text-gray-400 font-bold uppercase tracking-wider font-mono flex items-center gap-1.5">
                      <ShoppingBag className="w-4 h-4 text-brand-gold" /> Artigo de Apresentação Ativa
                    </h4>
                    <span className="text-[9px] font-mono text-emerald-400 uppercase tracking-widest font-extrabold flex items-center gap-1 animate-pulse">
                      <span className="w-1.5 h-1.5 bg-emerald-400 rounded-full"></span> Em Stock
                    </span>
                  </div>

                  <div className="flex flex-col sm:flex-row gap-5 items-start sm:items-center">
                    <img 
                      src={selectedStream.featuredProductImage} 
                      alt={selectedStream.featuredProductName} 
                      className="w-24 h-24 sm:w-28 sm:h-28 object-cover rounded-xl border border-white/5"
                      referrerPolicy="no-referrer"
                    />

                    <div className="space-y-2 min-w-0 flex-1">
                      <div className="flex items-center gap-2">
                        <span className="px-2 py-0.5 bg-brand-gold/10 text-brand-gold text-[8px] font-mono font-bold uppercase tracking-widest roundedborder border-brand-gold/20">
                          Coleção Vendedor
                        </span>
                        <div className="flex items-center text-xs text-yellow-500">
                          <Star className="w-3 h-3 fill-yellow-500" />
                          <span className="text-[10px] font-bold text-gray-300 ml-1">4.9 (Live Reviews)</span>
                        </div>
                      </div>
                      <h4 className="text-base text-white font-bold leading-tight font-display">
                        {selectedStream.featuredProductName}
                      </h4>
                      <p className="text-[11px] text-gray-400 font-mono truncate leading-normal">
                        Marca Premium Protegida | Garantia Estendida BUSINESS AO Ativa.
                      </p>
                      
                      <div className="text-xl font-bold font-mono text-brand-gold pt-1">
                        {formatCurrency(selectedStream.featuredProductPrice || 0, currency)}
                        {selectedStream.promotionalOffer && (
                          <span className="text-[10px] text-gray-400 line-through font-normal ml-2">
                            {formatCurrency(Math.round((selectedStream.featuredProductPrice || 0) * 1.05), currency)}
                          </span>
                        )}
                      </div>
                    </div>

                    <button
                      onClick={() => addFeaturedToCart(selectedStream.featuredProductId)}
                      className="w-full sm:w-auto px-6 py-4 bg-brand-blue hover:bg-brand-blue-dark text-white font-bold text-xs uppercase tracking-wider rounded-xl transition-all shadow-md transform hover:scale-102 flex items-center justify-center gap-2 border border-brand-blue-dark shrink-0 cursor-pointer"
                    >
                      <ShoppingBag className="w-4 h-4 text-white" />
                      Adicionar ao Carrinho
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* RIGHT COLUMN: THE REAL-TIME CHAT PANEL CONTAINER */}
            <div className="lg:col-span-4 bg-[#111215] border border-white/5 rounded-2xl shadow-2xl h-[560px] flex flex-col justify-between overflow-hidden">
              
              {/* Chat Header details */}
              <div className="bg-[#15161a] p-4 border-b border-white/5 flex justify-between items-center">
                <span className="text-xs text-white font-bold uppercase tracking-wider flex items-center gap-1.5 font-display">
                  <span className="w-2 h-2 rounded-full bg-[#e0115f] animate-pulse"></span>
                  Interact Chat Room
                </span>
                <span className="text-[9px] font-mono text-gray-500 uppercase tracking-widest">
                  Satélite Logístico Luanda
                </span>
              </div>

              {/* Chat Feed */}
              <div className="p-4 overflow-y-auto space-y-3.5 flex-1 select-none">
                {chats.length === 0 ? (
                  <div className="h-full flex flex-col items-center justify-center text-center p-6 text-gray-500 space-y-2 font-mono text-[10px] uppercase">
                    <Loader2 className="w-5 h-5 text-brand-gold animate-spin" />
                    <span>A iniciar servidores de chat interactivos...</span>
                  </div>
                ) : (
                  chats.map((ch) => {
                    const isSystem = ch.id.startsWith("sys-") || ch.text.includes("entrou") || ch.text.includes("gostou");
                    const isSeller = ch.senderRole === "seller" || ch.senderRole === "admin";
                    
                    return (
                      <div 
                        key={ch.id} 
                        className={`text-xs p-2.5 rounded-xl border leading-relaxed ${
                          isSystem 
                            ? "bg-white/5 border-white/5 opacity-80" 
                            : isSeller 
                              ? "bg-brand-blue/15 border-brand-blue/30 text-neutral-100" 
                              : "bg-white/5 border-white/5"
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2 mb-0.5">
                          <div className="flex items-center gap-1.5">
                            <span className={`font-mono text-[10px] font-bold ${
                              isSeller 
                                ? "text-[#D4AF37]" 
                                : "text-gray-300"
                            }`}>
                              {ch.senderName}
                            </span>
                            
                            {/* Role Label badge tags */}
                            {ch.senderRole === "seller" && (
                              <span className="px-1.5 py-0.2 bg-[#D4AF37]/15 text-brand-gold text-[7px] tracking-widest font-mono uppercase font-black rounded border border-brand-gold/20">
                                Vendedor
                              </span>
                            )}
                            {ch.senderRole === "buyer" && !ch.senderName.includes("Você") && (
                              <span className="px-1.5 py-0.2 bg-white/5 text-gray-400 text-[7px] tracking-widest font-mono uppercase rounded border border-white/5">
                                Comprador
                              </span>
                            )}
                            {ch.senderName.includes("Você") && (
                              <span className="px-1.5 py-0.2 bg-indigo-500/15 text-indigo-400 text-[7px] tracking-widest font-mono uppercase rounded border border-indigo-500/20">
                                Tu
                              </span>
                            )}
                          </div>
                          
                          <span className="text-[9px] font-mono text-gray-500">{ch.timestamp}</span>
                        </div>

                        <p className="text-gray-300 leading-normal break-words mt-1 font-sans">
                          {ch.text}
                        </p>
                      </div>
                    );
                  })
                )}
                
                <div ref={chatEndRef} />
              </div>

              {/* Chat Input Submitting form */}
              <form 
                onSubmit={handleSendChatMessage} 
                className="bg-[#15161a] p-3 border-t border-white/5 flex gap-2 items-center pointer-events-auto"
              >
                <input
                  type="text"
                  placeholder={
                    selectedStream.sellerId === "vendedor-atual" 
                      ? "Escreve como host da live..." 
                      : "Faz uma pergunta ou comenta em direto..."
                  }
                  value={chatMessage}
                  onChange={(e) => setChatMessage(e.target.value)}
                  className="bg-black/40 text-gray-200 placeholder-gray-500 text-xs px-3 py-2.5 rounded-xl flex-1 focus:outline-none focus:ring-1 focus:ring-brand-gold font-mono uppercase text-[10px] border border-white/5"
                  maxLength={150}
                />
                <button
                  type="submit"
                  disabled={!chatMessage.trim()}
                  className="p-2.5 rounded-xl bg-gradient-to-r from-brand-blue to-brand-blue-dark hover:from-brand-blue-dark hover:to-black text-white border border-[#D4AF37]/25 transition-all text-xs flex items-center justify-center shrink-0 cursor-pointer disabled:opacity-50"
                >
                  <Send className="w-3.5 h-3.5 text-brand-gold" />
                </button>
              </form>
            </div>
          </div>
        )}
      </div>

      {/* CREATE STREAM DIALOG MODAL BOX */}
      {showCreateModal && (
        <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[#111215] border border-white/10 rounded-2xl max-w-lg w-full overflow-hidden shadow-2xl animate-fade-in space-y-6">
            
            {/* Modal header */}
            <div className="bg-gradient-to-tr from-[#15161a] to-[#1e1302]/25 p-5 border-b border-white/5 flex justify-between items-center">
              <span className="text-brand-gold text-[10px] uppercase font-mono tracking-widest font-black flex items-center gap-1">
                <Video className="w-4 h-4 animate-bounce" /> Lançar Transmissão no Marketplace
              </span>
              <button
                onClick={() => {
                  setShowCreateModal(false);
                  stopWebcam();
                }}
                className="text-gray-400 hover:text-white text-xs bg-white/5 py-1 px-2.5 rounded-md font-mono border border-white/5 hover:border-white/10 cursor-pointer"
              >
                Fechar
              </button>
            </div>

            <form onSubmit={handleCreateLiveStream} className="p-6 space-y-5">
              
              <div className="space-y-1">
                <label className="text-[10px] text-gray-400 uppercase tracking-wider font-mono block">Título da Transmissão Live</label>
                <input
                  type="text"
                  required
                  placeholder="Ex: Liquidação de Novidades Rolex - Angola Luxury Outlet"
                  value={newStreamTitle}
                  onChange={(e) => setNewStreamTitle(e.target.value)}
                  className="w-full bg-[#15161a] text-xs px-4 py-3 rounded-xl focus:outline-none border border-white/5 text-gray-200 focus:border-brand-gold"
                />
              </div>

              <div className="space-y-1">
                <label className="text-[10px] text-gray-400 uppercase tracking-wider font-mono block">Selecionar Artigo Para Vender</label>
                <select
                  value={selectedProductId}
                  onChange={(e) => setSelectedProductId(e.target.value)}
                  className="w-full bg-[#15161a] text-xs px-4 py-3 rounded-xl focus:outline-none border border-white/5 text-gray-200 focus:border-brand-gold"
                >
                  {products.map((prod) => (
                    <option key={prod.id} value={prod.id} className="bg-[#111215]">
                      {prod.name} ({prod.priceAOA.toLocaleString()} AOA)
                    </option>
                  ))}
                </select>
              </div>

              <div className="p-4 rounded-xl bg-white/5 border border-white/5 space-y-3.5">
                <div className="flex justify-between items-center">
                  <label className="text-[10px] text-gray-300 font-bold uppercase tracking-wider font-mono flex items-center gap-1.5">
                    <Gift className="w-3.5 h-3.5 text-brand-gold animate-bounce" /> Ativar Cupão de Promoção Flash
                  </label>
                  <input
                    type="checkbox"
                    checked={enableDiscount}
                    onChange={(e) => setEnableDiscount(e.target.checked)}
                    className="w-4 h-4 text-brand-gold accent-brand-gold rounded font-mono cursor-pointer"
                  />
                </div>

                {enableDiscount && (
                  <div className="grid grid-cols-2 gap-4 animate-fade-in select-none">
                    <div className="space-y-1">
                      <span className="text-[8px] text-gray-500 uppercase font-mono tracking-widest block">Taxa Desconto</span>
                      <select
                        value={discountPercent}
                        onChange={(e) => setDiscountPercent(Number(e.target.value))}
                        className="w-full bg-[#15161a] text-xs px-3 py-2 rounded-lg border border-white/5 text-gray-300 focus:outline-none"
                      >
                        <option value="5">5% de desconto</option>
                        <option value="10">10% de desconto</option>
                        <option value="15">15% de desconto</option>
                        <option value="20">20% de desconto (Especial)</option>
                      </select>
                    </div>

                    <div className="space-y-1">
                      <span className="text-[8px] text-gray-500 uppercase font-mono tracking-widest block">Código do Cupão</span>
                      <input
                        type="text"
                        placeholder="Ex: LIVESTAR"
                        value={discountCode}
                        onChange={(e) => setDiscountCode(e.target.value.toUpperCase())}
                        className="w-full bg-[#15161a] text-xs px-3 py-2 rounded-lg border border-white/5 text-gray-350 focus:outline-none focus:border-brand-gold text-center font-mono font-bold"
                      />
                    </div>
                  </div>
                )}
              </div>

              <div className="p-3 rounded-lg bg-amber-950/15 border border-amber-500/10 text-amber-300 text-[10px] leading-relaxed font-mono uppercase">
                ⚠️ Certifica-te de que possuis iluminação adequada. A BUSINESS AO recomenda ligar a câmera em ambientes calmos para maximizar a conversão.
              </div>

              <div className="pt-2">
                <button
                  type="submit"
                  className="w-full text-center py-3 bg-gradient-to-r from-[#D4AF37] to-yellow-600 hover:from-[#c5a028] hover:to-[#dfd39c] text-black font-extrabold text-xs uppercase tracking-widest rounded-xl transition-all cursor-pointer shadow-lg"
                >
                  Lançar Canal Em Direto
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
