import React, { useState, useEffect } from "react";
import { ViewType, Product, Seller, Order, CartItem, Address } from "./types";
import { formatCurrency, shippingProvinces } from "./utils";
import Navbar from "./components/Navbar";
import AIAssistant from "./components/AIAssistant";
import ClientDashboard from "./components/ClientDashboard";
import SellerDashboard from "./components/SellerDashboard";
import AdminPanel from "./components/AdminPanel";
import BestSellersCarousel from "./components/BestSellersCarousel";
import WishlistPanel from "./components/WishlistPanel";
import DeployAssistant from "./components/DeployAssistant";
import StripeSandbox from "./components/StripeSandbox";
import AccountVerification from "./components/AccountVerification";
import LiveStreamRoom from "./components/LiveStreamRoom";
import BiometricAuthenticator from "./components/BiometricAuthenticator";

import { 
  Store, ShoppingCart, Tag, Star, ChevronRight, Play, Eye, Flame, Shield, Award, Clock, ArrowLeft, Landmark, Send, Check, Sparkles, FileText, CheckCircle, Heart, CloudLightning, Tv
} from "lucide-react";

export default function App() {
  // Global View States
  const [view, setView] = useState<ViewType>("home");
  const [currency, setCurrency] = useState<string>("AOA");
  const [products, setProducts] = useState<Product[]>([]);
  const [sellers, setSellers] = useState<Seller[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);

  // Filters & Search Catalog States
  const [searchText, setSearchText] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string>("all");
  const [priceRange, setPriceRange] = useState<number>(20000000);
  const [selectedType, setSelectedType] = useState<string>("all");
  const [sortOrder, setSortOrder] = useState<string>("relevancia");

  // Selection & Details Page States
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [activeMedia, setActiveMedia] = useState<"image" | "video">("image");
  const [reviewAuthor, setReviewAuthor] = useState("");
  const [reviewText, setReviewText] = useState("");
  const [reviewStars, setReviewStars] = useState(5);
  const [tempReviews, setTempReviews] = useState<any[]>([
    { author: "Kelson Lourenço", stars: 5, text: "Excelente qualidade! Entregue em Luanda no meu escritório em tempo recorde de 4 horas.", date: "Ontem" },
    { author: "Vera Chic Fashions", stars: 5, text: "Artigo genuíno premium com todos os certificados. Recomendo vivamente a plataforma para compras corporativas.", date: "Há 3 dias" }
  ]);

  // Cart & Voucher Discount state
  const [cart, setCart] = useState<CartItem[]>([]);
  const [voucherCode, setVoucherCode] = useState("");
  const [appliedDiscount, setAppliedDiscount] = useState(0); // in percentual (e.g. 0.1 for 10%)
  const [voucherFeedback, setVoucherFeedback] = useState("");

  // Cashback & Loyalty status
  const [customVouchers, setCustomVouchers] = useState<{ code: string; discountRate: number; used: boolean }[]>(() => {
    try {
      const saved = localStorage.getItem("business_ao_custom_vouchers");
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const [spentPoints, setSpentPoints] = useState<number>(() => {
    try {
      const saved = localStorage.getItem("business_ao_spent_points");
      return saved ? parseInt(saved, 10) || 0 : 0;
    } catch {
      return 0;
    }
  });

  useEffect(() => {
    localStorage.setItem("business_ao_custom_vouchers", JSON.stringify(customVouchers));
  }, [customVouchers]);

  useEffect(() => {
    localStorage.setItem("business_ao_spent_points", String(spentPoints));
  }, [spentPoints]);

  const handleGenerateVoucher = (discountRate: number, costPoints: number) => {
    const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
    let rand = "";
    for (let i = 0; i < 5; i++) {
      rand += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    const code = `CB-${Math.round(discountRate * 100)}PCT-${rand}`;
    setCustomVouchers(prev => [...prev, { code, discountRate, used: false }]);
    setSpentPoints(prev => prev + costPoints);
    return code;
  };

  // Wishlist state
  const [wishlist, setWishlist] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem("business_ao_wishlist");
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    localStorage.setItem("business_ao_wishlist", JSON.stringify(wishlist));
  }, [wishlist]);

  const handleToggleWishlist = (productId: string) => {
    setWishlist(prev => {
      if (prev.includes(productId)) {
        return prev.filter(id => id !== productId);
      } else {
        return [...prev, productId];
      }
    });
  };

  // Browsing history state (registered when clicking or viewing a product Card)
  const [browsingHistory, setBrowsingHistory] = useState<Product[]>(() => {
    try {
      const saved = localStorage.getItem("business_ao_browsing_history");
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    localStorage.setItem("business_ao_browsing_history", JSON.stringify(browsingHistory));
  }, [browsingHistory]);

  // Keep track of whenever selectedProduct changes to add it to browsing history
  useEffect(() => {
    if (selectedProduct) {
      setBrowsingHistory(prev => {
        const filtered = prev.filter(p => p.id !== selectedProduct.id);
        const updated = [selectedProduct, ...filtered].slice(0, 10); // Keep last 10
        return updated;
      });
    }
  }, [selectedProduct]);

  // Purchase history state derived dynamically from completed sync orders
  const purchaseHistory = React.useMemo(() => {
    const items: Product[] = [];
    const seen = new Set<string>();
    orders.forEach(order => {
      order.items.forEach(item => {
        if (!seen.has(item.productId)) {
          seen.add(item.productId);
          const matched = products.find(p => p.id === item.productId);
          if (matched) {
            items.push(matched);
          }
        }
      });
    });
    return items;
  }, [orders, products]);

  // Provincial Address checkout state
  const [clientProvince, setClientProvince] = useState("Luanda");
  const [clientMunicipality, setClientMunicipality] = useState("");
  const [clientStreet, setClientStreet] = useState("");
  const [clientName, setClientName] = useState("");
  const [clientEmail, setClientEmail] = useState("");
  const [clientPhone, setClientPhone] = useState("");
  const [paymentMethod, setPaymentMethod] = useState("Multicaixa Express");

  // Checkout Biometric Authentication State
  const [checkoutBioOpen, setCheckoutBioOpen] = useState(false);

  // Live Notifications State
  const [notifications, setNotifications] = useState<Notification[]>(() => {
    try {
      const saved = localStorage.getItem("business_ao_notifications");
      if (saved) return JSON.parse(saved);
    } catch {}
    return [
      {
        id: "notif-1",
        title: "Confirmação de Pagamento via Multicaixa",
        description: "O pagamento do lote #B-AO-9482 foi validado com sucesso pela Caixa Geral.",
        timestamp: "Há 10 min",
        status: "unread",
        type: "payment"
      },
      {
        id: "notif-2",
        title: "Nova Encomenda Disponível",
        description: "A sua compra de Coleção Luxo Ouro foi submetida e aguarda o envio.",
        timestamp: "Há 1 hora",
        status: "unread",
        type: "order"
      }
    ];
  });

  useEffect(() => {
    localStorage.setItem("business_ao_notifications", JSON.stringify(notifications));
  }, [notifications]);

  // Offline and Local Database Caching states
  const [isOfflineConnection, setIsOfflineConnection] = useState(!navigator.onLine);

  useEffect(() => {
    const handleOnline = () => setIsOfflineConnection(false);
    const handleOffline = () => setIsOfflineConnection(true);
    window.addEventListener("online", handleOnline);
    window.addEventListener("offline", handleOffline);
    return () => {
      window.removeEventListener("online", handleOnline);
      window.removeEventListener("offline", handleOffline);
    };
  }, []);

  // Receipt confirmed purchase code generator 
  const [latestConfirmedOrder, setLatestConfirmedOrder] = useState<Order | null>(null);

  // Lightning offers simulated live timeline countdown countdown state
  const [timeLeft, setTimeLeft] = useState({ h: 3, m: 45, s: 28 });

  const [sandboxOrderId, setSandboxOrderId] = useState("");
  const [sandboxTotalAOA, setSandboxTotalAOA] = useState(0);

  // Parse Stripe redirect signals
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const viewParam = params.get("view");
    const stripeParam = params.get("stripe");
    const orderIdParam = params.get("orderId");
    const totalAOAParam = params.get("totalAOA");

    if (viewParam === "stripe-sandbox" && orderIdParam) {
      setSandboxOrderId(orderIdParam);
      setSandboxTotalAOA(Number(totalAOAParam || 0));
      setView("stripe-sandbox");
      window.history.replaceState({}, document.title, window.location.pathname);
    } else if (stripeParam === "success" && orderIdParam) {
      fetch("/api/orders")
        .then(r => r.json())
        .then(data => {
          if (data.success) {
            setOrders(data.orders);
            const found = data.orders.find((o: any) => o.id === orderIdParam);
            if (found) {
              setLatestConfirmedOrder(found);
              setView("checkout");
            }
          }
        });
      window.history.replaceState({}, document.title, window.location.pathname);
    } else if (stripeParam === "cancel" && orderIdParam) {
      alert("O pagamento via Stripe foi cancelado. Sinta-se à vontade para escolher outro meio.");
      setView("checkout");
      window.history.replaceState({}, document.title, window.location.pathname);
    }
  }, []);

  // Initial DB loading with Advanced Offline Caching Fallbacks
  useEffect(() => {
    async function fetchDatabase() {
      try {
        setLoading(true);
        const [prodRes, sellRes, ordRes] = await Promise.all([
          fetch("/api/products").then(r => r.json()),
          fetch("/api/sellers").then(r => r.json()),
          fetch("/api/orders").then(r => r.json())
        ]);
        
        if (prodRes.success) {
          setProducts(prodRes.products);
          localStorage.setItem("business_ao_prod_cache", JSON.stringify(prodRes.products));
        }
        if (sellRes.success) {
          setSellers(sellRes.sellers);
          localStorage.setItem("business_ao_sell_cache", JSON.stringify(sellRes.sellers));
        }
        if (ordRes.success) {
          setOrders(ordRes.orders);
          localStorage.setItem("business_ao_ord_cache", JSON.stringify(ordRes.orders));
        }
      } catch (err) {
        console.error("Erro ao sincronizar com servidor Node. Ativando cache local offline:", err);
        setIsOfflineConnection(true);

        const cachedProd = localStorage.getItem("business_ao_prod_cache");
        const cachedSell = localStorage.getItem("business_ao_sell_cache");
        const cachedOrd = localStorage.getItem("business_ao_ord_cache");

        if (cachedProd) setProducts(JSON.parse(cachedProd));
        if (cachedSell) setSellers(JSON.parse(cachedSell));
        if (cachedOrd) setOrders(JSON.parse(cachedOrd));
      } finally {
        setLoading(false);
      }
    }
    fetchDatabase();
  }, []);

  // Countdown timer effect
  useEffect(() => {
    const timer = setInterval(() => {
      setTimeLeft(prev => {
        if (prev.s > 0) return { ...prev, s: prev.s - 1 };
        if (prev.m > 0) return { ...prev, m: prev.m - 1, s: 59 };
        if (prev.h > 0) return { h: prev.h - 1, m: 59, s: 59 };
        return { h: 3, m: 45, s: 28 }; // Reset
      });
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  // Sync API Actions
  const handleAddNewProductDB = async (payload: Partial<Product>) => {
    try {
      const res = await fetch("/api/products", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });
      const data = await res.json();
      if (data.success) {
        setProducts(prev => [data.product, ...prev]);
        return data;
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleDeleteProductDB = async (id: string) => {
    try {
      const res = await fetch(`/api/products/${id}`, { method: "DELETE" });
      const data = await res.json();
      if (data.success) {
        setProducts(prev => prev.filter(p => p.id !== id));
        if (selectedProduct?.id === id) {
          setSelectedProduct(null);
          setView("home");
        }
        return data;
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleRegisterNewSellerDB = async (payload: Partial<Seller>) => {
    try {
      const res = await fetch("/api/sellers", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });
      const data = await res.json();
      if (data.success) {
        setSellers(prev => [...prev, data.seller]);
        return data;
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleApproveSellerDB = async (id: string) => {
    try {
      const res = await fetch(`/api/sellers/approve/${id}`, { method: "POST" });
      const data = await res.json();
      if (data.success) {
        setSellers(prev => prev.map(s => s.id === id ? { ...s, status: "Aproved" } : s));
        return data;
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleUpdateOrderStatusDB = async (orderId: string, status: string) => {
    try {
      const res = await fetch("/api/orders/update-status", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ orderId, status })
      });
      const data = await res.json();
      if (data.success) {
        setOrders(prev => prev.map(o => o.id === orderId ? { ...o, status: status as any } : o));
        return data;
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Automated Mock Imports for Dropshipping
  const handleDropshipImportDB = async (platform: string) => {
    // Generate beautiful dropship items based on selection
    const mockItems: Partial<Product>[] = [
      {
        name: `Sapatilhas Nike Air Jordan x Fragment Custom (${platform})`,
        category: "Moda & Calçado",
        priceAOA: 280000,
        image: "https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=600&q=80",
        description: "Colaboração icónica importada de canais premium. Conforto inabalável e estilo de rua supremo.",
        specification: `Plataforma: ${platform} | Tamanho: 40-44 | Edição: Especial`,
        sellerId: "vendedor-dropship-1",
        sellerName: "Zendrop Global Supplier",
        type: "dropship",
        origin: `Dropshipping ${platform}`,
        stock: 50,
        location: "Fornecedor Internacional",
        brand: "Nike"
      },
      {
        name: `Auscultadores Noise-Cancelling Sony WH-1000XM5 Premium`,
        category: "Áudio Premium",
        priceAOA: 560000,
        image: "https://images.unsplash.com/photo-1546435770-a3e426bf472b?auto=format&fit=crop&w=600&q=80",
        description: "A melhor tecnologia de silenciamento acústico do mercado internacional.",
        specification: `Plataforma: ${platform} | Cor: Preto | Bateria: 30 horas`,
        sellerId: "vendedor-dropship-1",
        sellerName: "Zendrop Global Supplier",
        type: "dropship",
        origin: `Dropshipping ${platform}`,
        stock: 120,
        location: "Fornecedor Internacional",
        brand: "Sony"
      }
    ];

    // Post to backend database
    for (const item of mockItems) {
      await handleAddNewProductDB(item);
    }
  };

  // Cart actions
  const onAddProductToCart = (prod: Product) => {
    setCart(prev => {
      const exists = prev.find(item => item.id === prod.id);
      if (exists) {
        return prev.map(item => item.id === prod.id ? { ...item, qty: item.qty + 1 } : item);
      }
      return [...prev, { ...prod, qty: 1 }];
    });
    // Visual alert feedback
    const btn = document.getElementById("btn-ai-assistant");
    if (btn) {
      btn.classList.add("scale-110", "bg-emerald-700");
      setTimeout(() => btn.classList.remove("scale-110", "bg-emerald-700"), 500);
    }
  };

  const removeCartItem = (id: string) => {
    setCart(prev => prev.filter(item => item.id !== id));
  };

  const updateCartQty = (id: string, newQty: number) => {
    if (newQty <= 0) {
      removeCartItem(id);
      return;
    }
    setCart(prev => prev.map(item => item.id === id ? { ...item, qty: newQty } : item));
  };

  const clearCart = () => {
    const clean = voucherCode.trim().toUpperCase();
    if (clean) {
      setCustomVouchers(prev => prev.map(v => v.code === clean ? { ...v, used: true } : v));
    }
    setCart([]);
    setAppliedDiscount(0);
    setVoucherCode("");
    setVoucherFeedback("");
  };

  // Apply Coupon Handler
  const handleApplyVoucher = (e: React.FormEvent) => {
    e.preventDefault();
    const clean = voucherCode.trim().toUpperCase();
    if (clean === "BESSAO10" || clean === "ANGOLA10") {
      setAppliedDiscount(0.1);
      setVoucherFeedback("Cupão Verificado! 10% de desconto premium aplicado.");
      return;
    }
    if (clean === "LUXURY20") {
      setAppliedDiscount(0.2);
      setVoucherFeedback("Código Exclusivo Fundadores Ativo! 20% de desconto aplicado.");
      return;
    }
    if (clean.startsWith("LIVE")) {
      let rate = 0.1;
      if (clean.includes("5") && !clean.includes("15")) rate = 0.05;
      else if (clean.includes("15")) rate = 0.15;
      else if (clean.includes("20")) rate = 0.2;
      setAppliedDiscount(rate);
      setVoucherFeedback(`Cupão Especial de Transmissão Live Ativo! ${Math.round(rate * 100)}% de desconto premium de live aplicado.`);
      return;
    }

    // Check custom dynamic cashback vouchers
    const foundCustom = customVouchers.find(v => v.code === clean);
    if (foundCustom) {
      if (foundCustom.used) {
        setAppliedDiscount(0);
        setVoucherFeedback("Este cupão de cashback já foi utilizado.");
      } else {
        setAppliedDiscount(foundCustom.discountRate);
        setVoucherFeedback(`Cupão de Cashback Verificado! ${Math.round(foundCustom.discountRate * 100)}% de desconto aplicado.`);
      }
    } else {
      setAppliedDiscount(0);
      setVoucherFeedback("Código inválido ou expirado.");
    }
  };

  // Province rates resolution
  const selectedProvinceMeta = shippingProvinces.find(p => p.name === clientProvince) || shippingProvinces[0];
  const deliveryCost = selectedProvinceMeta.priceAOA;

  // Compute Cart Financial Sums
  const cartSubtotal = cart.reduce((sum, item) => sum + item.priceAOA * item.qty, 0);
  const discountVal = cartSubtotal * appliedDiscount;
  const cartPlusDiscount = cartSubtotal - discountVal;
  const finalCartTotal = cartPlusDiscount > 0 ? cartPlusDiscount + deliveryCost : 0;

  // Submit Order Form Action - Intercept with Biometric Authentication
  const handleProceedCheckoutSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!clientName || !clientEmail || !clientPhone) {
      alert("Por favor insira os dados do destinatário.");
      return;
    }
    // Open Biometric Dialog
    setCheckoutBioOpen(true);
  };

  const executeCheckoutAfterBiometrics = async () => {
    const payload = {
      customerName: clientName,
      customerEmail: clientEmail,
      customerPhone: clientPhone,
      address: {
        province: clientProvince,
        municipality: clientMunicipality || "Sede",
        street: clientStreet || "Endereço Principal"
      },
      paymentMethod,
      items: cart.map(c => ({
        productId: c.id,
        name: c.name,
        priceAOA: c.priceAOA,
        qty: c.qty
      }))
    };

    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });
      const data = await res.json();
      if (data.success && data.order) {
        setOrders(prev => [data.order, ...prev]);
        clearCart();
        // Reset inputs
        setClientName("");
        setClientEmail("");
        setClientPhone("");
        setClientStreet("");
        setClientMunicipality("");

        // Create order notification instantly
        const orderNotifId = `notif-order-${data.order.id}`;
        const newOrderNotif: Notification = {
          id: orderNotifId,
          title: "Nova Encomenda Submetida",
          description: `A sua encomenda #${data.order.id} foi submetida com sucesso e aguarda validação de comprovativo.`,
          timestamp: "Agora",
          status: "unread",
          type: "order"
        };
        setNotifications(prev => [newOrderNotif, ...prev]);

        // After 6 seconds, simulate Multicaixa express payment verification confirmation
        setTimeout(() => {
          const paymentNotifId = `notif-payment-${data.order.id}`;
          const newPaymentNotif: Notification = {
            id: paymentNotifId,
            title: "Confirmação Multicaixa Express",
            description: `Pagamento de faturamento para #${data.order.id} liquidado via Caixa Automática. Licença ativa.`,
            timestamp: "Há instantes",
            status: "unread",
            type: "payment"
          };
          setNotifications(prev => [newPaymentNotif, ...prev]);

          // Transition order state to Pago dynamically
          setOrders(currentOrders => {
            return currentOrders.map(ord => {
              if (ord.id === data.order.id) {
                return {
                  ...ord,
                  status: "Pago",
                  paymentStatus: "Pago via Multicaixa"
                } as Order;
              }
              return ord;
            });
          });
        }, 6000);

        // If checkoutUrl is provided by server (Stripe integration active), redirect there
        if (data.checkoutUrl) {
          window.location.href = data.checkoutUrl;
        } else {
          setLatestConfirmedOrder(data.order);
        }
      }
    } catch (err) {
      console.error(err);
      alert("Erro ao validar encomenda.");
    }
  };

  const handleCreateReview = (e: React.FormEvent) => {
    e.preventDefault();
    if (!reviewAuthor || !reviewText) return;
    setTempReviews(prev => [
      {
        author: reviewAuthor,
        stars: reviewStars,
        text: reviewText,
        date: "Agora"
      },
      ...prev
    ]);
    setReviewAuthor("");
    setReviewText("");
  };

  // Filter products catalog
  const filteredProducts = products.filter(p => {
    const matchSearch = p.name.toLowerCase().includes(searchText.toLowerCase()) || 
                        p.description.toLowerCase().includes(searchText.toLowerCase()) ||
                        p.category.toLowerCase().includes(searchText.toLowerCase());
    const matchCategory = selectedCategory === "all" || p.category === selectedCategory;
    const matchPrice = p.priceAOA <= priceRange;
    const matchType = selectedType === "all" || p.type === selectedType;

    return matchSearch && matchCategory && matchPrice && matchType;
  });

  // Sort products catalog
  const sortedProducts = [...filteredProducts].sort((a, b) => {
    if (sortOrder === "barato") return a.priceAOA - b.priceAOA;
    if (sortOrder === "caro") return b.priceAOA - a.priceAOA;
    if (sortOrder === "avaliacao") return b.rating - a.rating;
    return 0; // Relevance / standard
  });

  return (
    <div className="bg-[#050505] text-[#F5F5F5] font-sans min-h-screen flex flex-col selection:bg-brand-gold selection:text-black">
      
      {/* Dynamic Header Navbar widget */}
      <Navbar 
        currentView={view} 
        setView={(newView) => {
          setView(newView);
          // Auto-scrolling up
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
        currency={currency} 
        setCurrency={setCurrency}
        cartCount={cart.reduce((s, i) => s + i.qty, 0)}
        wishlistCount={wishlist.length}
        notifications={notifications}
        setNotifications={setNotifications}
      />

      {/* Main Container Core */}
      <main className="flex-grow">
        
        {loading ? (
          <div className="py-24 text-center space-y-3 font-sans">
            <span className="inline-block w-8 h-8 rounded-full border-4 border-brand-gold border-t-transparent animate-spin"></span>
            <p className="text-gray-400 text-xs tracking-widest uppercase">A estabelecer sincronização com BUSINESS AO Base de dados...</p>
          </div>
        ) : (
          <>
            {/* VIEW 1: HOME PORTAL */}
            {view === "home" && (
              <div className="space-y-12">
                
                {/* Hero Banner Grid Block with Sophisticated styling */}
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8">
                  <div className="relative h-[480px] w-full rounded-3xl overflow-hidden bg-black border border-white/10 shadow-2xl group animate-fade-in">
                    
                    {/* Shadow masking Layer */}
                    <div className="absolute inset-0 bg-gradient-to-r from-[#030303] via-black/50 to-transparent z-10"></div>
                    
                    {/* Visual high-quality watch / clothing background asset */}
                    <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1547996160-81dfa63595aa?auto=format&fit=crop&w=1600&q=80')] bg-cover bg-center brightness-75 group-hover:scale-105 transition-transform duration-700"></div>

                    {/* Left overlay heading content */}
                    <div className="relative z-20 h-full flex flex-col justify-center px-8 md:px-16 max-w-2xl space-y-4">
                      <span className="inline-flex items-center gap-1.5 self-start bg-brand-gold text-black text-[9px] font-black tracking-widest px-3 py-1 rounded-full uppercase italic">
                        <Flame className="w-3.5 h-3.5 animate-bounce" />
                        EDIÇÃO DE PRESTÍGIO 2026
                      </span>
                      
                      <h1 className="text-4xl md:text-5xl font-display font-black tracking-tight text-white leading-tight">
                        INTEGRIDADE, <br/>
                        <span className="text-brand-gold">LUXO & EFICÁCIA</span>
                      </h1>
                      
                      <p className="text-gray-300 text-xs md:text-sm leading-relaxed max-w-md">
                        Descubra a nova era do e-commerce em Angola. Uma plataforma premium conectando as melhores marcas globais a preços reais em Kwanzas (AOA), com entrega expresso de Luanda.
                      </p>

                      <div className="flex gap-4 pt-4 text-xs font-mono font-bold uppercase tracking-widest">
                        <button 
                          onClick={() => {
                            setSelectedCategory("all");
                            setView("shop");
                          }}
                          className="px-8 py-3 bg-[#002366] hover:bg-brand-blue-dark text-white rounded-xl border border-brand-gold/40 transition-all flex items-center gap-1.5 cursor-pointer hover:shadow-lg"
                        >
                          Explorar Catálogo <ChevronRight className="w-4 h-4" />
                        </button>
                        
                        <button 
                          onClick={() => setView("seller-dashboard")}
                          className="px-6 py-3 border border-white/20 hover:border-brand-gold hover:text-brand-gold rounded-xl text-white transition-all cursor-pointer"
                        >
                          Criar Conta Loja
                        </button>
                      </div>
                    </div>
                    
                  </div>
                </div>

                {/* LIVE SHOPPING ACTIVE RADAR BAR */}
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                  <div className="bg-gradient-to-r from-[#e0115f]/15 via-black to-[#D4AF37]/5 border border-white/5 rounded-2xl p-4 md:p-6 flex flex-col md:flex-row items-center justify-between gap-4 shadow-xl">
                    <div className="flex flex-col md:flex-row items-center gap-4 text-center md:text-left">
                      <div className="w-12 h-12 rounded-full bg-[#e0115f]/15 border border-[#e0115f]/30 flex items-center justify-center text-[#e0115f] shrink-0">
                        <Tv className="w-6 h-6 animate-pulse" />
                      </div>
                      <div>
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[9px] font-black tracking-widest bg-[#e0115f]/20 text-[#e0115f] uppercase font-mono animate-pulse">
                          🔴 EM DIRECTO (LIVE ACTIVA)
                        </span>
                        <h4 className="text-white font-bold text-sm mt-1 font-display">
                           As LIVES do Marketplace BUSINESS AO já começaram!
                        </h4>
                        <p className="text-[11px] text-gray-400 font-mono uppercase mt-0.5">
                          Assiste às apresentações de luxo, conversa com lojistas em Luanda e obtém cupões promocionais na hora.
                        </p>
                      </div>
                    </div>

                    <button
                      onClick={() => setView("live-stream")}
                      className="px-5 py-2.5 bg-[#e0115f] hover:bg-[#b00c45] text-white text-[10px] font-bold uppercase tracking-widest rounded-xl transition-all shadow-[0_0_15px_rgba(224,17,95,0.3)] hover:scale-102 flex items-center gap-2 cursor-pointer shrink-0"
                    >
                      Entrar no Direto <ChevronRight className="w-4 h-4 text-white" />
                    </button>
                  </div>
                </div>

                {/* Best Sellers of the Week Carousel Section */}
                <BestSellersCarousel 
                  products={products}
                  orders={orders}
                  currency={currency}
                  wishlist={wishlist}
                  onToggleWishlist={handleToggleWishlist}
                  onSelectProduct={setSelectedProduct}
                  setView={setView}
                />

                {/* Sub-bar Quick Categories Navigation Row */}
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                  <div className="bg-[#0A0A0A] border border-white/10 p-5 rounded-2xl shadow-xl flex flex-wrap items-center justify-between gap-4">
                    <div>
                      <h3 className="text-xs uppercase font-display font-semibold tracking-widest text-brand-gold">Categorias Curadas</h3>
                      <p className="text-[10px] text-gray-500 mt-0.5">Filtre o Marketplace em um clique</p>
                    </div>

                    <div className="flex flex-wrap gap-2 text-xs">
                      {[
                        { id: "all", label: "Tudo", icon: "💎" },
                        { id: "Tecnologia", label: "Tecnologia", icon: "📱" },
                        { id: "Relojoaria & Luxo", label: "Relojoaria", icon: "👑" },
                        { id: "Viagem & Estilo", label: "Viagem", icon: "✈️" },
                        { id: "Áudio Premium", label: "Aúdio", icon: "🎧" },
                        { id: "Casa & Design", label: "Casa", icon: "🛋️" },
                        { id: "Moda & Calçado", label: "Moda", icon: "👔" }
                      ].map((cat) => (
                        <button
                          key={cat.id}
                          onClick={() => {
                            setSelectedCategory(cat.id);
                            setView("shop");
                          }}
                          className={`px-4 py-2 bg-white/5 hover:bg-white/10 hover:text-white rounded-xl border transition-all flex items-center gap-1.5 cursor-pointer ${
                            selectedCategory === cat.id ? 'border-brand-gold text-brand-gold font-semibold' : 'border-white/5 text-gray-400'
                          }`}
                        >
                          <span>{cat.icon}</span>
                          <span>{cat.label}</span>
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Flash Deal Section Promo Area and Interactive products */}
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-4 gap-8">
                  
                  {/* Lightning Countdown widget (1 columns width) */}
                  <div className="bg-gradient-to-b from-[#0A0A0A] to-[#030303] border border-brand-gold/30 p-6 rounded-3xl shadow-xl flex flex-col justify-between space-y-6">
                    <div className="space-y-2">
                      <span className="text-red-500 font-bold uppercase text-[9px] tracking-widest flex items-center gap-1">
                        <Flame className="w-3.5 h-3.5 text-red-500 animate-pulse" />
                        Ofertas Relâmpago 24h
                      </span>
                      <h3 className="font-display font-bold text-xl text-white">Preços Reservados de Investimento</h3>
                      <p className="text-xs text-gray-400 leading-relaxed">Taxas de conversão fixadas temporariamente. Garanta já a sua peça com desconto em Kwanzas antes do fecho diário de stock mundial.</p>
                    </div>

                    <div className="bg-black/40 p-4 rounded-xl border border-white/5 text-center space-y-2">
                      <span className="text-[10px] text-gray-500 uppercase tracking-widest font-mono block">Tempo Restante de Oferta</span>
                      <div className="flex justify-center items-center gap-3 font-mono text-xl font-bold text-brand-gold">
                        <span className="bg-[#151515] px-2.5 py-1.5 rounded-lg border border-white/5">{String(timeLeft.h).padStart(2, "0")}h</span>
                        <span className="animate-pulse">:</span>
                        <span className="bg-[#151515] px-2.5 py-1.5 rounded-lg border border-white/5">{String(timeLeft.m).padStart(2, "0")}m</span>
                        <span className="animate-pulse">:</span>
                        <span className="bg-[#151515] px-2.5 py-1.5 rounded-lg border border-white/5">{String(timeLeft.s).padStart(2, "0")}s</span>
                      </div>
                    </div>

                    <div className="text-center">
                      <span className="text-[10px] text-emerald-400 font-mono block">● Parceiros internacionais de Angola online</span>
                    </div>
                  </div>

                  {/* Featured Catalogue list (3 columns width) */}
                  <div className="lg:col-span-3 space-y-6">
                    <div className="flex items-center justify-between">
                      <h3 className="font-display font-medium text-lg tracking-tight text-white">
                        Destaques em <span className="text-brand-gold italic">Kwanza (AOA)</span>
                      </h3>
                      
                      <button
                        onClick={() => {
                          setSelectedCategory("all");
                          setView("shop");
                        }}
                        className="text-xs text-[#C5A028] hover:text-white font-mono flex items-center gap-1 uppercase tracking-wider"
                      >
                        Ver Catálogo Completo <ChevronRight className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    {/* Standard Grid of items */}
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
                      {products.slice(0, 3).map((p) => (
                        <div 
                          key={p.id}
                          onClick={() => {
                            setSelectedProduct(p);
                            setView("product-detail");
                          }}
                          className="bg-[#0A0A0A] border border-white/5 hover:border-brand-gold/40 rounded-2xl overflow-hidden p-4 group cursor-pointer transition-all duration-300 flex flex-col justify-between space-y-4 relative"
                        >
                          {/* Heart Wishlist Toggle Button */}
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              handleToggleWishlist(p.id);
                            }}
                            className="absolute top-3 right-3 z-30 p-2 rounded-xl bg-[#09090b]/80 hover:bg-[#002366] text-red-500 hover:scale-105 border border-white/10 hover:border-brand-gold/50 cursor-pointer transition-all"
                            title={wishlist.includes(p.id) ? "Remover dos favoritos" : "Adicionar aos favoritos"}
                          >
                            <Heart className={`w-4 h-4 ${wishlist.includes(p.id) ? "fill-red-500 text-red-500 animate-pulse" : "text-gray-400 hover:text-red-400"}`} />
                          </button>

                          <div className="space-y-3">
                            {/* Graphic wrap */}
                            <div className="aspect-square w-full rounded-xl overflow-hidden relative bg-[#151515] border border-white/5">
                              <img 
                                src={p.image} 
                                alt={p.name}
                                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                              />
                              <div className="absolute top-2 left-2 bg-black/70 text-[8px] font-bold px-2 py-1 text-brand-gold tracking-widest uppercase border border-white/10 rounded">
                                {p.type === "traditional" ? "BUSINESS AO" : p.type === "dropship" ? "Dropshipping" : "Marketplace"}
                              </div>
                            </div>

                            {/* Info */}
                            <div>
                              <span className="text-[9px] uppercase tracking-widest font-mono text-gray-500">{p.category}</span>
                              <h4 className="font-display font-medium text-xs text-white truncate block group-hover:text-brand-gold transition-colors mt-0.5">{p.name}</h4>
                            </div>
                          </div>

                          <div className="flex items-center justify-between border-t border-white/5 pt-3">
                            <div className="font-mono">
                              <span className="text-[10px] text-gray-400 block -mb-0.5">Preço Global</span>
                              <span className="text-sm font-bold text-white font-mono">{formatCurrency(p.priceAOA, currency)}</span>
                            </div>
                            <span className="text-[10px] text-brand-gold font-bold">★ {p.rating}</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                </div>

                {/* Promotional banner and mobile app presentation */}
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
                  <div className="bg-gradient-to-r from-brand-blue-dark via-luxury-black to-brand-blue-dark rounded-3xl p-8 border border-white/10 grid grid-cols-1 md:grid-cols-3 gap-6 items-center">
                    <div className="md:col-span-2 space-y-3">
                      <span className="bg-[#C5A028] text-black text-[9px] font-bold px-3 py-1 rounded-full uppercase italic font-mono inline-block">APLICAÇÃO MÓVEL INTEGRADA</span>
                      <h3 className="text-2xl font-display font-black text-white leading-tight">BUSINESS AO NO SEU SMARTPHONE</h3>
                      <p className="text-xs text-gray-300 max-w-xl">
                        Aceda a notificações em tempo útil, transações biometrias Multicaixa de alta segurança e rastreio de bagagens pelo seu telemóvel Android ou iOS. Faça download na App Store ou Google Play Angola.
                      </p>
                    </div>
                    <div className="flex flex-col sm:flex-row gap-3 justify-end text-xs font-mono font-bold uppercase tracking-widest text-center">
                      <div className="bg-[#151515] hover:bg-black text-white p-3.5 rounded-xl border border-white/5 cursor-pointer">Android App</div>
                      <div className="bg-[#151515] hover:bg-black text-white p-3.5 rounded-xl border border-white/5 cursor-pointer">Apple iOS App</div>
                    </div>
                  </div>
                </div>

                {/* Brands carousel logos grid */}
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-4">
                  <div className="text-center">
                    <span className="text-xs tracking-widest uppercase text-gray-500 font-mono">MARCAS CURADAS E PARCEIROS ESTRATÉGICOS</span>
                  </div>
                  <div className="grid grid-cols-2 md:grid-cols-6 gap-4 font-display font-medium text-xs text-gray-400 text-center uppercase tracking-widest">
                    {["Rolex", "Apple Inc.", "Rimowa Travel", "Bang & Olufsen", "Nike Custom", "Golden Goose"].map((b, idx) => (
                      <div key={idx} className="bg-[#0A0A0A] border border-white/5 py-4 rounded-xl hover:border-brand-gold/30 transition-all font-semibold text-[11px] text-gray-300">
                        {b}
                      </div>
                    ))}
                  </div>
                </div>

                {/* Testimonies / Blog posts blocks */}
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 md:grid-cols-3 gap-8 pb-12">
                  <div className="bg-[#0A0A0A] p-5 border border-white/5 rounded-2xl space-y-3 text-xs leading-relaxed">
                    <span className="text-brand-gold">★★★★★</span>
                    <p className="text-gray-300 italic">"Consegui sincronizar produtos do AliExpress usando o dropship da BUSINESS AO e faturar mais de 4.000.000 Kz em escassas 2 semanas! A integração financeira e levantamentos para o Banco BFA funcionaram na hora."</p>
                    <span className="text-gray-550 block font-mono text-[9px] uppercase tracking-wider">Eduardo de Sousa — Empreendedor Luanda</span>
                  </div>

                  <div className="bg-[#0A0A0A] p-5 border border-white/5 rounded-2xl space-y-3 text-xs leading-relaxed">
                    <span className="text-brand-gold">★★★★★</span>
                    <p className="text-gray-300 italic">"Adquiri a Mala Rimowa Classic Cabin pelo portal e recebi em Huambo no terceiro dia perfeitamente selada e com escolta de transporte de alta segurança corporativa. Atendimento cinco estrelas do robô!"</p>
                    <span className="text-gray-550 block font-mono text-[9px] uppercase tracking-wider">Dr. Fernando Costa — Cliente Corporativo</span>
                  </div>

                  {/* Newsletter registration */}
                  <div className="bg-[#0A0A0A] p-5 border border-brand-gold/15 rounded-2xl flex flex-col justify-between space-y-4">
                    <div>
                      <h4 className="font-display font-bold text-xs text-white uppercase tracking-wider">A subscrição VIP de Angola</h4>
                      <p className="text-[11px] text-gray-400 mt-1 leading-normal">Oferecemos sementes quinzenais de descontos e o boletim de faturamento das novas coleções diretamente no seu email de prestígio.</p>
                    </div>

                    <form onSubmit={(e) => { e.preventDefault(); alert("Email subscrito com sucesso no clube privado Business AO!"); }} className="flex gap-2">
                      <input 
                        type="email" 
                        required 
                        placeholder="vip@angola.com" 
                        className="bg-white/5 border border-white/10 rounded-lg p-2.5 text-white text-xs flex-1 focus:outline-none placeholder-gray-500"
                      />
                      <button type="submit" className="bg-[#C5A028] hover:bg-[#A3821C] text-black font-bold uppercase tracking-widest text-[10px] p-2.5 rounded-lg">Aderir</button>
                    </form>
                  </div>
                </div>

              </div>
            )}

            {/* VIEW 2: SHOP PORTAL */}
            {view === "shop" && (
              <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
                
                {/* Search Text and main catalog header */}
                <div className="flex flex-col md:flex-row md:items-center justify-between border-b border-white/10 pb-6 gap-4">
                  <div>
                    <span className="text-xs text-brand-gold font-mono uppercase tracking-widest">Navegação Integral</span>
                    <h2 className="text-3xl font-display font-bold text-white tracking-tight mt-1">Explore as Coleções Mundiais</h2>
                    <p className="text-xs text-gray-400 mt-1">Navegue pelas melhores peças de requinte e aproveite os preços fixos em Kwanza (AOA).</p>
                  </div>

                  {/* Search query inputs */}
                  <div className="flex flex-col sm:flex-row gap-3">
                    <input
                      type="text"
                      placeholder="Pesquisar sapatilhas, relógios, telefones..."
                      value={searchText}
                      onChange={(e) => setSearchText(e.target.value)}
                      className="bg-white/5 border border-white/10 rounded-xl px-4 py-2 text-xs text-white focus:outline-none focus:border-brand-gold/50 w-full sm:w-64"
                    />

                    {/* Sorting criteria */}
                    <select
                      value={sortOrder}
                      onChange={(e) => setSortOrder(e.target.value)}
                      className="bg-zinc-900 border border-white/10 rounded-xl px-4 py-2 text-xs text-white cursor-pointer focus:outline-none"
                    >
                      <option value="relevancia">⭐ Relevância</option>
                      <option value="barato">📈 Menor preço</option>
                      <option value="caro">📉 Maior preço</option>
                      <option value="avaliacao">★ Melhor Avaliação</option>
                    </select>
                  </div>
                </div>

                {/* Filter and Products Grid Layout */}
                <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
                  
                  {/* Left Filters Rail Box */}
                  <aside className="space-y-6 bg-[#0A0A0A] p-5 rounded-2xl border border-white/10 shadow-lg h-fit text-xs leading-normal">
                    
                    {/* Filter Section: Categories */}
                    <div className="space-y-3">
                      <h4 className="font-display font-medium uppercase tracking-widest text-brand-gold text-[10px]">Filtrar por Categoria</h4>
                      <div className="space-y-1">
                        {[
                          { id: "all", label: "Todas" },
                          { id: "Tecnologia", label: "Tecnologia" },
                          { id: "Relojoaria & Luxo", label: "Relojoaria & Luxo" },
                          { id: "Viagem & Estilo", label: "Viagem & Estilo" },
                          { id: "Áudio Premium", label: "Áudio Premium" },
                          { id: "Casa & Design", label: "Casa & Design" },
                          { id: "Moda & Calçado", label: "Moda & Calçado" }
                        ].map((cat) => (
                          <button
                            key={cat.id}
                            onClick={() => setSelectedCategory(cat.id)}
                            className={`w-full text-left py-1.5 px-2.5 rounded hover:bg-white/5 transition-all flex items-center justify-between ${
                              selectedCategory === cat.id ? "text-brand-gold bg-white/5 font-semibold" : "text-gray-400"
                            }`}
                          >
                            <span>{cat.label}</span>
                            {selectedCategory === cat.id && <span className="w-1.5 h-1.5 bg-brand-gold rounded-full"></span>}
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Filter Section: Business Supply Type */}
                    <div className="space-y-3 pt-4 border-t border-white/5">
                      <h4 className="font-display font-medium uppercase tracking-widest text-brand-gold text-[10px]">Modelo de Abastecimento</h4>
                      <div className="space-y-1">
                        {[
                          { id: "all", label: "Todos os Modelos" },
                          { id: "traditional", label: "BUSINESS AO Direto" },
                          { id: "dropship", label: "Dropshipping Verificado" },
                          { id: "marketplace", label: "Marketplace Angola" }
                        ].map((smm) => (
                          <button
                            key={smm.id}
                            onClick={() => setSelectedType(smm.id)}
                            className={`w-full text-left py-1.5 px-2.5 rounded hover:bg-white/5 transition-all flex items-center justify-between ${
                              selectedType === smm.id ? "text-brand-gold bg-white/5 font-semibold" : "text-gray-400"
                            }`}
                          >
                            <span>{smm.label}</span>
                            {selectedType === smm.id && <span className="w-1.5 h-1.5 bg-brand-gold rounded-full"></span>}
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Filter Section: Price ranges */}
                    <div className="space-y-3 pt-4 border-t border-white/5">
                      <h4 className="font-display font-medium uppercase tracking-widest text-brand-gold text-[10px]">Tecto de Preço Máximo</h4>
                      <input
                        type="range"
                        min={100000}
                        max={20000000}
                        step={100000}
                        value={priceRange}
                        onChange={(e) => setPriceRange(Number(e.target.value))}
                        className="w-full accent-brand-gold cursor-pointer bg-white/10 rounded"
                      />
                      <div className="flex justify-between font-mono text-[10px] text-gray-400">
                        <span>100k Kz</span>
                        <span className="font-bold text-white">{formatCurrency(priceRange, currency)}</span>
                      </div>
                    </div>

                    {/* Quick reset button */}
                    <button
                      onClick={() => {
                        setSelectedCategory("all");
                        setSearchText("");
                        setSelectedType("all");
                        setPriceRange(20000000);
                        setSortOrder("relevancia");
                      }}
                      className="w-full py-2 border border-white/10 rounded-xl hover:bg-white/5 text-gray-300 transition-colors uppercase font-mono tracking-widest text-[9px] cursor-pointer block"
                    >
                      Limpar Filtros
                    </button>
                  </aside>

                  {/* Right Products Catalog Box Grid */}
                  <div className="lg:col-span-3">
                    
                    {sortedProducts.length === 0 ? (
                      <div className="text-center py-20 bg-[#0A0A0A] border border-dashed border-white/10 rounded-2xl flex flex-col items-center justify-center space-y-3">
                        <span className="text-4xl">🔍</span>
                        <p className="font-display font-semibold text-gray-400 text-sm">Nenhum artigo localizado com as definições indicadas.</p>
                        <p className="text-gray-550 text-xs">Altere as restrições no menu lateral ou reponha a pesquisa para continuar.</p>
                      </div>
                    ) : (
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
                        {sortedProducts.map((p) => (
                          <div 
                            key={p.id}
                            onClick={() => {
                              setSelectedProduct(p);
                              setView("product-detail");
                            }}
                            className="bg-[#0A0A0A] border border-white/5 hover:border-brand-gold/40 rounded-2xl overflow-hidden p-4 group cursor-pointer transition-all duration-300 flex flex-col justify-between space-y-3 relative"
                          >
                            {/* Heart Wishlist Toggle Button */}
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                handleToggleWishlist(p.id);
                              }}
                              className="absolute top-3 right-3 z-30 p-2 rounded-xl bg-[#09090b]/80 hover:bg-[#002366] text-red-500 hover:scale-105 border border-white/10 hover:border-brand-gold/50 cursor-pointer transition-all"
                              title={wishlist.includes(p.id) ? "Remover dos favoritos" : "Adicionar aos favoritos"}
                            >
                              <Heart className={`w-4 h-4 ${wishlist.includes(p.id) ? "fill-red-500 text-red-500 animate-pulse" : "text-gray-400 hover:text-red-400"}`} />
                            </button>

                            <div className="space-y-2.5">
                              {/* Visual */}
                              <div className="aspect-square w-full rounded-xl overflow-hidden relative bg-[#151515] border border-white/5">
                                <img 
                                  src={p.image} 
                                  alt={p.name}
                                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                                />
                                <div className="absolute top-2 left-2 bg-black/70 text-[8px] font-bold px-2 py-0.5 text-brand-gold tracking-widest uppercase border border-white/10 rounded">
                                  {p.type === "traditional" ? "BUSINESS AO" : p.type === "dropship" ? "Dropshipping" : "Marketplace"}
                                </div>
                              </div>

                              {/* Text */}
                              <div>
                                <span className="text-[9px] uppercase tracking-widest font-mono text-gray-500">{p.category}</span>
                                <h4 className="font-display font-medium text-xs text-white truncate block group-hover:text-brand-gold transition-colors mt-0.5">{p.name}</h4>
                              </div>
                            </div>

                            <div className="flex items-center justify-between border-t border-white/5 pt-3">
                              <div className="font-mono">
                                <span className="text-[9px] text-gray-400 block -mb-0.5">Preço Global</span>
                                <span className="text-xs font-bold text-white font-mono">{formatCurrency(p.priceAOA, currency)}</span>
                              </div>
                              <span className="text-[10px] text-brand-gold font-bold">★ {p.rating}</span>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}

                  </div>

                </div>

              </div>
            )}

            {/* VIEW 3: PRODUCT DETAIL PORTAL */}
            {view === "product-detail" && selectedProduct && (
              <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-12">
                
                {/* Back tracking element */}
                <button
                  onClick={() => setView("shop")}
                  className="inline-flex items-center gap-1 text-xs text-[#C5A028] hover:text-white uppercase font-mono tracking-wider cursor-pointer"
                >
                  <ArrowLeft className="w-4 h-4" /> Voltar ao Catálogo Geral
                </button>

                {/* Grid Split Content: Media and Purchase Specs */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
                  
                  {/* Left Column media preview system (Photos, Video player tab) */}
                  <div className="space-y-4">
                    <div className="aspect-square w-full rounded-3xl overflow-hidden bg-[#0A0A0A] border border-white/10 relative shadow-2xl">
                      {activeMedia === "image" ? (
                        <img 
                          src={selectedProduct.image} 
                          alt={selectedProduct.name} 
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <div className="w-full h-full flex flex-col items-center justify-center bg-zinc-950">
                          {selectedProduct.videoUrl ? (
                            <video 
                              src={selectedProduct.videoUrl} 
                              controls 
                              autoPlay 
                              loop 
                              className="w-full h-full object-cover"
                            />
                          ) : (
                            <div className="text-center p-6 space-y-2">
                              <span className="text-4xl">📻</span>
                              <p className="text-xs text-gray-400 font-mono">Vídeo promocional em renderização 3D pelo fornecedor global ({selectedProduct.brand}).</p>
                            </div>
                          )}
                        </div>
                      )}

                      <span className="absolute top-4 left-4 bg-black/80 font-mono text-[9px] tracking-widest uppercase font-bold text-brand-gold border border-white/10 px-3 py-1 rounded">
                        Origem: {selectedProduct.origin}
                      </span>
                    </div>

                    {/* Media togglers */}
                    <div className="flex gap-2">
                      <button
                        onClick={() => setActiveMedia("image")}
                        className={`flex-1 py-2.5 rounded-xl border text-xs font-semibold tracking-wider uppercase transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
                          activeMedia === "image" ? "bg-[#002366]/40 border-brand-gold text-brand-gold" : "bg-white/5 border-white/5 text-gray-400 hover:bg-white/10"
                        }`}
                      >
                        <Eye className="w-4 h-4" /> Imagem Fiel
                      </button>

                      <button
                        onClick={() => setActiveMedia("video")}
                        className={`flex-1 py-2.5 rounded-xl border text-xs font-semibold tracking-wider uppercase transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
                          activeMedia === "video" ? "bg-[#002366]/40 border-brand-gold text-brand-gold" : "bg-white/5 border-white/5 text-gray-400 hover:bg-white/10"
                        }`}
                      >
                        <Play className="w-4 h-4 animate-pulse text-brand-gold" /> Vídeo Promocional
                      </button>
                    </div>
                  </div>

                  {/* Right Column details metadata and Buy Actions */}
                  <div className="space-y-6">
                    <div className="space-y-2">
                      <span className="text-xs text-brand-gold font-mono uppercase tracking-widest">{selectedProduct.category}</span>
                      <h2 className="text-3xl font-display font-bold text-white tracking-tight leading-tight">{selectedProduct.name}</h2>
                      <div className="flex items-center gap-2 text-xs text-gray-400">
                        <span className="text-brand-gold font-bold">★ {selectedProduct.rating}</span>
                        <span>|</span>
                        <span>{selectedProduct.reviewsCount} Avaliações de Angola</span>
                        <span>|</span>
                        <span>Marca: <strong className="text-white">{selectedProduct.brand}</strong></span>
                      </div>
                    </div>

                    {/* Price and logistics cost projection */}
                    <div className="bg-[#0A0A0A] p-5 rounded-2xl border border-white/10 space-y-2">
                      <span className="text-[10px] text-gray-500 uppercase tracking-widest font-mono">Preço Unitário de Aquisição</span>
                      <div className="flex items-baseline gap-3">
                        <span className="text-3xl font-mono font-bold text-white">{formatCurrency(selectedProduct.priceAOA, currency)}</span>
                        {currency !== "AOA" && (
                          <span className="text-xs text-gray-400 font-mono">({formatCurrency(selectedProduct.priceAOA, "AOA")})</span>
                        )}
                      </div>

                      <div className="text-[11px] text-gray-400 pt-2 border-t border-white/5 space-y-1">
                        <p>🚚 Frete com tracking aéreo: <strong>Luanda (1-2 dias) - 15.000 Kz</strong> | Outras províncias - ver cart.</p>
                        <p>🛡️ Garantia de originalidade ou devolução do valor faturado em 10 dias.</p>
                      </div>
                    </div>

                    {/* Stock status indicator */}
                    <div className="text-xs space-y-2 leading-relaxed">
                      <div className="flex justify-between text-gray-400">
                        <span>Estado do Abastecimento:</span>
                        <span className="text-green-400 font-bold font-mono">STOCK DISPONÍVEL ({selectedProduct.stock} Unidades)</span>
                      </div>
                      <div className="flex justify-between text-gray-400">
                        <span>Vendedor Responsável:</span>
                        <span className="text-white underline font-medium">{selectedProduct.sellerName}</span>
                      </div>
                      <div className="flex justify-between text-gray-400">
                        <span>Localização do Armazém:</span>
                        <span className="text-gray-200">{selectedProduct.location}</span>
                      </div>
                    </div>

                    {/* Buyer Toggles Actions */}
                    <div className="flex flex-col sm:flex-row gap-3 pt-3">
                      <button
                        onClick={() => onAddProductToCart(selectedProduct)}
                        className="flex-1 bg-brand-blue hover:bg-brand-blue-dark text-white font-bold uppercase tracking-wider text-xs py-4 rounded-xl transition-all cursor-pointer flex items-center justify-center gap-2"
                      >
                        <ShoppingCart className="w-4 h-4 text-brand-gold" /> Adicionar ao Carrinho
                      </button>

                      <button
                        onClick={() => {
                          onAddProductToCart(selectedProduct);
                          setView("cart");
                        }}
                        className="flex-1 bg-[#C5A028] hover:bg-[#A3821C] text-black font-bold uppercase tracking-widest text-xs py-4 rounded-xl transition-all cursor-pointer block text-center"
                      >
                        Adquirir Imediatamente
                      </button>

                      <button
                        onClick={() => handleToggleWishlist(selectedProduct.id)}
                        className={`px-4 py-4 rounded-xl border transition-all cursor-pointer flex items-center justify-center gap-2 ${
                          wishlist.includes(selectedProduct.id)
                            ? "bg-red-950/20 border-red-500/50 text-red-500 fill-red-500"
                            : "bg-white/5 border-white/10 text-gray-400 hover:text-white hover:bg-white/10"
                        }`}
                        title={wishlist.includes(selectedProduct.id) ? "Remover da lista de desejos" : "Adicionar à lista de desejos"}
                      >
                        <Heart className={`w-4 h-4 ${wishlist.includes(selectedProduct.id) ? "fill-red-500 text-red-500" : ""}`} />
                        <span className="text-[10px] uppercase font-mono font-bold sm:hidden lg:inline">
                          {wishlist.includes(selectedProduct.id) ? "Guardado" : "Favorito"}
                        </span>
                      </button>
                    </div>

                    {/* Specifications detail paragraph block */}
                    <div className="space-y-2 border-t border-white/5 pt-4">
                      <span className="text-xs uppercase font-mono text-gray-500 block">Resumo do Curador</span>
                      <p className="text-xs text-gray-300 leading-relaxed font-sans">{selectedProduct.description}</p>
                    </div>

                    {/* Specs Metadata Sheet representation */}
                    <div className="bg-black/40 p-4 rounded-xl border border-white/5 text-xs font-mono space-y-1 text-gray-300">
                      <span className="text-[10px] text-gray-500 uppercase block tracking-wider mb-1">Ficha Técnica e Dimensões</span>
                      {selectedProduct.specification.split("|").map((spec, i) => (
                        <div key={i} className="flex justify-between hover:bg-white/5 p-1 rounded">
                          <span>• {spec.trim()}</span>
                        </div>
                      ))}
                    </div>

                  </div>

                </div>

                {/* Related and Cross selling products */}
                <div className="border-t border-white/10 pt-8 space-y-4">
                  <h3 className="font-display font-medium text-base text-white">Também poderá interessar-lhe (Upselling Sugerido)</h3>
                  
                  <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                    {products.filter(p => p.id !== selectedProduct.id).slice(0, 4).map((rp) => (
                      <div 
                        key={rp.id}
                        onClick={() => {
                          setSelectedProduct(rp);
                          window.scrollTo({ top: 0, behavior: 'smooth' });
                        }}
                        className="bg-[#0A0A0A] border border-white/5 rounded-xl p-3 text-xs flex items-center gap-3 cursor-pointer hover:border-brand-gold/40 transition-all font-sans"
                      >
                        <img src={rp.image} alt={rp.name} className="w-12 h-12 object-cover rounded-lg bg-zinc-900 border border-white/10 shrink-0" />
                        <div className="min-w-0 flex-1">
                          <h4 className="font-semibold text-white truncate block">{rp.name}</h4>
                          <span className="text-[11px] text-brand-gold font-mono font-bold mt-0.5 block">{formatCurrency(rp.priceAOA, currency)}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Rating review input fields */}
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 border-t border-white/10 pt-8">
                  
                  {/* Reviews lists */}
                  <div className="lg:col-span-2 space-y-4">
                    <h4 className="font-display font-medium text-base text-white">Testemunhos no Mercado ({tempReviews.length})</h4>
                    
                    <div className="space-y-3 text-xs font-sans leading-relaxed">
                      {tempReviews.map((rev, idx) => (
                        <div key={idx} className="p-4 bg-[#0A0A0A] border border-white/5 rounded-xl space-y-2">
                          <div className="flex justify-between items-center text-gray-400">
                            <span className="font-semibold text-white">{rev.author}</span>
                            <span>{rev.date}</span>
                          </div>
                          <div className="text-yellow-400 font-mono">{"★".repeat(rev.stars)}{"☆".repeat(5 - rev.stars)}</div>
                          <p className="text-gray-300 italic">"{rev.text}"</p>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Submission box */}
                  <div className="bg-[#0A0A0A] p-5 rounded-2xl border border-white/10 shadow-lg h-fit space-y-4 text-xs font-sans">
                    <div>
                      <h4 className="font-display font-medium text-sm text-white">Submeter Ficha de Avaliação</h4>
                      <p className="text-[11px] text-gray-400 mt-1">Partilhe a sua experiência real de compra na BUSINESS AO.</p>
                    </div>

                    <form onSubmit={handleCreateReview} className="space-y-3">
                      <div className="space-y-1">
                        <label className="text-gray-400 block">Seu Nome / Empresa</label>
                        <input
                          type="text"
                          required
                          placeholder="Ex: Manuel Gonçalves"
                          value={reviewAuthor}
                          onChange={(e) => setReviewAuthor(e.target.value)}
                          className="w-full bg-white/5 border border-white/10 rounded-lg p-2.5 text-white focus:outline-none focus:border-brand-gold"
                        />
                      </div>

                      <div className="grid grid-cols-1 gap-1">
                        <label className="text-gray-400 block">Classiticação</label>
                        <select
                          value={reviewStars}
                          onChange={(e) => setReviewStars(Number(e.target.value))}
                          className="w-full bg-[#151515] border border-white/10 rounded-lg p-2.5 text-white focus:outline-none cursor-pointer"
                        >
                          <option value="5">★★★★★ Excelente</option>
                          <option value="4">★★★★☆ Bom</option>
                          <option value="3">★★★☆☆ Satisfatório</option>
                        </select>
                      </div>

                      <div className="space-y-1">
                        <label className="text-gray-400 block">Sua opinião sincera</label>
                        <textarea
                          required
                          placeholder="Fale sobre a precisão da peça, qualidade de embalagem..."
                          value={reviewText}
                          rows={2}
                          onChange={(e) => setReviewText(e.target.value)}
                          className="w-full bg-white/5 border border-white/10 rounded-lg p-2.5 text-white focus:outline-none"
                        ></textarea>
                      </div>

                      <button
                        type="submit"
                        className="w-full bg-white/5 hover:bg-white/10 text-white font-mono uppercase tracking-widest text-[9px] py-2.5 border border-white/10 rounded-lg cursor-pointer transition-colors"
                      >
                        Publicar Comentário
                      </button>
                    </form>
                  </div>

                </div>

              </div>
            )}

            {/* VIEW 4: CART PORTAL */}
            {view === "cart" && (
              <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
                
                <div>
                  <span className="text-xs text-brand-gold font-mono uppercase tracking-widest">Carrinho Virtual</span>
                  <h2 className="text-3xl font-display font-bold text-white tracking-tight mt-1">Saco de Compras Premium</h2>
                  <p className="text-xs text-gray-400 mt-1 font-sans">Verifique o faturamento consolidado das suas peças e prossiga para a liquidação.</p>
                </div>

                {cart.length === 0 ? (
                  <div className="bg-[#0A0A0A] p-20 rounded-3xl border border-dashed border-white/10 text-center flex flex-col items-center justify-center space-y-4">
                    <span className="text-5xl animate-bounce">🛍️</span>
                    <p className="font-display font-semibold text-gray-400 text-sm">O seu saco de compras encontra-se vazio de momento.</p>
                    <button
                      onClick={() => setView("shop")}
                      className="bg-[#002366] hover:bg-brand-blue-dark text-white font-bold text-xs uppercase tracking-widest px-8 py-3 rounded-xl border border-brand-gold/40 cursor-pointer"
                    >
                      Ir para o Catálogo e Comprar
                    </button>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 text-xs font-sans leading-relaxed">
                    
                    {/* Items Lists (8 Cols width) */}
                    <div className="lg:col-span-8 space-y-4">
                      {cart.map((item) => (
                        <div 
                          key={item.id} 
                          className="bg-[#0A0A0A] p-4 rounded-2xl border border-white/5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4"
                        >
                          <div className="flex items-center gap-4 min-w-0">
                            <img src={item.image} alt={item.name} className="w-16 h-16 object-cover rounded-xl border border-white/10 bg-zinc-900 shrink-0" />
                            <div className="min-w-0">
                              <h4 className="font-display font-semibold text-white text-sm truncate block">{item.name}</h4>
                              <p className="text-[10px] text-gray-400 font-mono mt-0.5">Vendedor: {item.sellerName} | Stock: Luanda</p>
                            </div>
                          </div>

                          <div className="flex items-center justify-between sm:justify-end gap-6 w-full sm:w-auto shrink-0 font-mono">
                            {/* Qty incrementors */}
                            <div className="flex items-center bg-black/60 border border-white/10 rounded-lg p-1">
                              <button 
                                onClick={() => updateCartQty(item.id, item.qty - 1)}
                                className="px-2 py-1 hover:text-white text-gray-500 font-bold cursor-pointer"
                              >
                                -
                              </button>
                              <span className="px-3 py-1 font-semibold text-white">{item.qty}</span>
                              <button 
                                onClick={() => updateCartQty(item.id, item.qty + 1)}
                                className="px-2 py-1 hover:text-white text-gray-500 font-bold cursor-pointer"
                              >
                                +
                              </button>
                            </div>

                            <div className="text-right">
                              <span className="text-gray-550 block text-[9px] uppercase font-mono">Subtotal</span>
                              <span className="text-sm font-bold text-white font-mono">{formatCurrency(item.priceAOA * item.qty, currency)}</span>
                            </div>

                            <button
                              onClick={() => removeCartItem(item.id)}
                              className="text-red-500 hover:text-red-400 font-mono text-[10px] uppercase font-bold tracking-widest cursor-pointer underline hover:bg-red-950/20 p-2 rounded"
                            >
                              Remover
                            </button>
                          </div>
                        </div>
                      ))}

                      {/* Bulk clean cart */}
                      <div className="flex justify-between items-center text-xs pt-1">
                        <button
                          onClick={() => setView("shop")}
                          className="text-[#C5A028] hover:text-white uppercase font-mono tracking-widest cursor-pointer hover:underline"
                        >
                          ← Adicionar mais produtos
                        </button>

                        <button
                          onClick={clearCart}
                          className="text-gray-500 hover:text-red-400 cursor-pointer"
                        >
                          Esvaziar Saco Integralmente
                        </button>
                      </div>
                    </div>

                    {/* Financial Summary & Logistics calculator (4 Cols width) */}
                    <div className="lg:col-span-4 space-y-6">
                      
                      {/* Sub-block Voucher Cupões */}
                      <div className="bg-[#0A0A0A] p-5 rounded-2xl border border-white/10 space-y-3 shadow-lg">
                        <span className="text-[10px] text-gray-500 uppercase tracking-widest font-mono block">Cupão Corporativo de Desconto</span>
                        
                        {voucherFeedback && (
                          <p className={`text-[11px] p-2 rounded-lg ${appliedDiscount > 0 ? "bg-green-950/30 text-green-400 border border-green-500/20" : "bg-red-950/30 text-red-500 border border-red-500/20"}`}>
                            {voucherFeedback}
                          </p>
                        )}

                        <form onSubmit={handleApplyVoucher} className="flex gap-2">
                          <input
                            type="text"
                            placeholder="Ex: BESSAO10..."
                            value={voucherCode}
                            onChange={(e) => setVoucherCode(e.target.value)}
                            className="bg-white/5 border border-white/10 rounded-lg p-2.5 text-white font-mono text-xs flex-1 focus:outline-none focus:border-brand-gold/50"
                          />
                          <button
                            type="submit"
                            className="bg-[#002366] text-[#C5A028] font-bold py-2.5 px-4 rounded-lg uppercase font-mono text-[10px] border border-[#C5A028]/40 hover:bg-black transition-colors"
                          >
                            Validar
                          </button>
                        </form>
                      </div>

                      {/* Consolidated invoice */}
                      <div className="bg-[#0A0A0A] p-5 rounded-2xl border border-[#C5A028]/10 space-y-4 shadow-lg">
                        <h4 className="font-display font-bold text-xs text-white uppercase tracking-wider">Simulador do Faturamento</h4>
                        
                        <div className="space-y-2.5 text-xs font-mono text-gray-300">
                          <div className="flex justify-between">
                            <span>Sumário dos Artigos:</span>
                            <span>{formatCurrency(cartSubtotal, currency)}</span>
                          </div>

                          {appliedDiscount > 0 && (
                            <div className="flex justify-between text-green-400 font-bold">
                              <span>Desconto de Cupão ({(appliedDiscount * 100)}%):</span>
                              <span>-{formatCurrency(discountVal, currency)}</span>
                            </div>
                          )}

                          <div className="flex justify-between">
                            <span>Expedição ({clientProvince}):</span>
                            <span>{formatCurrency(deliveryCost, currency)}</span>
                          </div>

                          <div className="border-t border-white/10 pt-3 flex justify-between text-white text-base font-bold">
                            <span>TOTAL INTEGRAL:</span>
                            <span className="text-brand-gold">{formatCurrency(finalCartTotal, currency)}</span>
                          </div>
                        </div>

                        {/* Provincial shipping cost estimate guide */}
                        <div className="text-[11px] bg-black/40 p-3 rounded-lg border border-white/5 space-y-1.5 text-gray-400">
                          <label className="text-gray-500 block uppercase font-mono text-[9px] tracking-wider">Selecione província de entrega:</label>
                          <select
                            value={clientProvince}
                            onChange={(e) => setClientProvince(e.target.value)}
                            className="w-full bg-[#151515] border border-white/10 rounded p-1.5 text-xs text-white cursor-pointer"
                          >
                            {shippingProvinces.map(p => (
                              <option key={p.name} value={p.name}>{p.name} (+{formatCurrency(p.priceAOA, currency)})</option>
                            ))}
                          </select>
                        </div>

                        {/* Trigger checkout */}
                        <button
                          onClick={() => setView("checkout")}
                          className="w-full bg-[#C5A028] hover:bg-[#A3821C] text-black font-bold uppercase tracking-widest text-[11px] py-4 rounded-xl cursor-pointer transition-colors block text-center shadow-lg"
                        >
                          Ir para Validação e Pagamento
                        </button>
                      </div>

                    </div>

                  </div>
                )}

              </div>
            )}

            {/* VIEW 5: CHECKOUT PORTAL */}
            {view === "checkout" && (
              <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6 select-none font-sans text-xs">
                
                <div>
                  <button
                    onClick={() => setView("cart")}
                    className="inline-flex items-center gap-1 text-[#C5A028] uppercase font-mono tracking-wider cursor-pointer font-bold mb-3"
                  >
                    ← Voltar ao Carrinho
                  </button>
                  <h2 className="text-3xl font-display font-bold text-white tracking-tight">Ecrã de Liquidação Segura</h2>
                  <p className="text-xs text-gray-400 mt-1">Insira os dados finais para despacho de encomendas pela via aérea DHL de alta segurança.</p>
                </div>

                {latestConfirmedOrder ? (
                  /* Confirmed Invoice Receipt layout */
                  <div className="bg-[#0A0A0A] rounded-3xl p-8 border border-brand-gold/30 shadow-2xl max-w-2xl mx-auto text-center space-y-6 animate-fade-in text-xs font-sans">
                    <div className="w-16 h-16 rounded-full bg-emerald-950/30 border border-emerald-500/20 text-emerald-400 flex items-center justify-center mx-auto text-3xl">
                      <Check className="w-8 h-8 text-emerald-400" />
                    </div>

                    <div className="space-y-2">
                      <span className="text-xs text-green-400 font-bold uppercase tracking-wider block">Fatura Consolidada Criada com Êxito!</span>
                      <h3 className="font-display font-bold text-xl text-white">Pronto para Expedição Premium</h3>
                      <p className="text-gray-400 text-xs">A sua encomenda deu entrada no armazém da BUSINESS AO Talatona sob o código de faturamento seguinte:</p>
                    </div>

                    {/* Receipt visual card */}
                    <div className="bg-black/40 border border-white/5 p-5 rounded-2xl text-left font-mono space-y-4">
                      
                      <div className="flex justify-between items-center text-[10px] text-gray-500 border-b border-white/5 pb-2">
                        <span>OPERADOR: BUSINESS AO CO.LTDA</span>
                        <span>SESSÃO: SECURE-MCX-93821</span>
                      </div>

                      <div className="grid grid-cols-2 gap-4 text-xs font-mono">
                        <div>
                          <span className="text-gray-500 uppercase block text-[9px]">Código da Encomenda</span>
                          <strong className="text-brand-gold block text-sm">{latestConfirmedOrder.id}</strong>
                        </div>
                        <div>
                          <span className="text-gray-500 uppercase block text-[9px]">Código Rastreio DHL</span>
                          <strong className="text-white block truncate">{latestConfirmedOrder.trackingCode}</strong>
                        </div>
                      </div>

                      <div className="border-t border-white/5 pt-3 space-y-1.5 text-xs">
                        <span className="text-gray-500 block uppercase text-[9px] mb-1">Resumo Financeiro Recebido</span>
                        <div className="flex justify-between">
                          <span>Destinatário:</span>
                          <span className="text-white">{latestConfirmedOrder.customerName} ({latestConfirmedOrder.customerPhone})</span>
                        </div>
                        <div className="flex justify-between">
                          <span>Morada de Despacho:</span>
                          <span className="text-white text-right">{latestConfirmedOrder.address.street}, {latestConfirmedOrder.address.municipality}, {latestConfirmedOrder.address.province}</span>
                        </div>
                        <div className="flex justify-between">
                          <span>Método Escolhido:</span>
                          <span className="text-white">{latestConfirmedOrder.paymentMethod}</span>
                        </div>
                        <div className="flex justify-between border-t border-white/5 pt-2 text-sm font-bold">
                          <span className="text-brand-gold">VALOR INTEGRAL LIQUIDADO:</span>
                          <span className="text-emerald-400 font-mono">{formatCurrency(latestConfirmedOrder.totalAOA, currency)}</span>
                        </div>
                      </div>

                    </div>

                    {/* Guide next instructions */}
                    <div className="space-y-4">
                      <p className="text-xs text-gray-400">
                        Por favor, se selecionou <strong>Multicaixa Express</strong> ou <strong>Transferência Bancária</strong>, execute o pagamento correspondente enviando o comprovativo para o e-mail corporativo. O rastreador ativo na sua Área do Cliente passará a <strong>"Pago"</strong> assim que verificado pela administração geral.
                      </p>

                      <div className="flex gap-3 justify-center text-xs font-mono font-bold uppercase tracking-widest">
                        <button
                          onClick={() => {
                            setLatestConfirmedOrder(null);
                            setView("client-dashboard");
                          }}
                          className="bg-[#002366] hover:bg-brand-blue-dark text-white px-6 py-3 border border-brand-gold/40 rounded-xl transition-colors cursor-pointer"
                        >
                          Ir para as minhas encomendas
                        </button>
                        
                        <button
                          onClick={() => {
                            setLatestConfirmedOrder(null);
                            setView("home");
                          }}
                          className="bg-white/5 hover:bg-white/10 text-white px-6 py-3 border border-white/10 rounded-xl transition-colors cursor-pointer"
                        >
                          Voltar à Página Principal
                        </button>
                      </div>
                    </div>

                  </div>
                ) : (
                  /* Form */
                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 font-sans text-xs">
                    
                    {/* Left details fields (7 columns width) */}
                    <div className="lg:col-span-7 bg-[#0A0A0A] p-6 rounded-2xl border border-white/10 shadow-xl space-y-6">
                      
                      <div className="border-b border-white/5 pb-3">
                        <h3 className="font-display font-bold text-sm text-brand-gold flex items-center gap-1.5">
                          <CheckCircle className="w-4 h-4" />
                          Etapa 1: Dados do Cliente e Coordenadas de Envio
                        </h3>
                        <p className="text-[11px] text-gray-400 mt-1">Assegure-se de preencher informações válidas residenciais em Angola.</p>
                      </div>

                      <form onSubmit={handleProceedCheckoutSubmit} className="space-y-4 font-sans text-xs">
                        
                        {/* Destinatary Info */}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          <div>
                            <label className="text-gray-400 block mb-1">Nome Completo do Destinatário *</label>
                            <input
                              type="text"
                              required
                              placeholder="Ex: Manuel Gonçalves"
                              value={clientName}
                              onChange={(e) => setClientName(e.target.value)}
                              className="w-full bg-white/5 border border-white/10 rounded-lg p-3 text-white focus:outline-none focus:border-brand-gold"
                            />
                          </div>
                          <div>
                            <label className="text-gray-400 block mb-1">Correio Eletrónico *</label>
                            <input
                              type="email"
                              required
                              placeholder="manuel@gmail.com"
                              value={clientEmail}
                              onChange={(e) => setClientEmail(e.target.value)}
                              className="w-full bg-white/5 border border-white/10 rounded-lg p-3 text-white focus:outline-none focus:border-brand-gold"
                            />
                          </div>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          <div>
                            <label className="text-gray-400 block mb-1">Telemóvel de Enlace *</label>
                            <input
                              type="text"
                              required
                              placeholder="+244 924 888 777"
                              value={clientPhone}
                              onChange={(e) => setClientPhone(e.target.value)}
                              className="w-full bg-white/5 border border-white/10 rounded-lg p-3 text-white font-mono focus:outline-none focus:border-brand-gold"
                            />
                          </div>
                          <div>
                            <label className="text-gray-400 block mb-1">Província de Destino *</label>
                            <select
                              value={clientProvince}
                              onChange={(e) => setClientProvince(e.target.value)}
                              className="w-full bg-[#151515] border border-white/10 rounded-lg p-3 text-white focus:outline-none cursor-pointer"
                            >
                              {shippingProvinces.map(p => (
                                <option key={p.name} value={p.name}>{p.name} ({formatCurrency(p.priceAOA, currency)})</option>
                              ))}
                            </select>
                          </div>
                        </div>

                        {/* Municipality and street info */}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          <div>
                            <label className="text-gray-400 block mb-1">Município Angola *</label>
                            <input
                              type="text"
                              required
                              placeholder="Ex: Talatona / Kilamba / Lobito"
                              value={clientMunicipality}
                              onChange={(e) => setClientMunicipality(e.target.value)}
                              className="w-full bg-white/5 border border-white/10 rounded-lg p-3 text-white focus:outline-none"
                            />
                          </div>
                          <div>
                            <label className="text-gray-400 block mb-1">Rua, Bloco e Número Residencial *</label>
                            <input
                              type="text"
                              required
                              placeholder="Rua do Patriota, Bloco B, Apt 3"
                              value={clientStreet}
                              onChange={(e) => setClientStreet(e.target.value)}
                              className="w-full bg-white/5 border border-white/10 rounded-lg p-3 text-white focus:outline-none"
                            />
                          </div>
                        </div>

                        {/* Step 2 payment selection */}
                        <div className="space-y-3 pt-3 border-t border-white/5">
                          <h4 className="font-display font-bold text-xs text-brand-gold flex items-center gap-1.5 uppercase tracking-wider">
                            <Landmark className="w-4 h-4 text-brand-gold" />
                            Etapa 2: Métodos de Pagamento Angola & Global
                          </h4>
                          
                          <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
                            {[
                              { id: "Multicaixa Express", label: "MCX Express", logo: "💳" },
                              { id: "Transferência Bancária", label: "IBAN Transfer", logo: "🏦" },
                              { id: "Referência Bancária", label: "Ref Pagamento", logo: "🧾" },
                              { id: "Pagamento na Entrega", label: "Reembolso", logo: "🚚" },
                              { id: "Stripe", label: "Stripe / Cartão", logo: "🌍" }
                            ].map((pmet) => (
                              <div
                                key={pmet.id}
                                onClick={() => setPaymentMethod(pmet.id)}
                                className={`p-4 rounded-xl border cursor-pointer transition-all text-center flex flex-col items-center justify-center space-y-1.5 ${
                                  paymentMethod === pmet.id ? "bg-[#002366]/40 border-brand-gold text-brand-gold" : "bg-black/40 border-white/5 opacity-70 hover:opacity-100"
                                }`}
                              >
                                <span className="text-lg">{pmet.logo}</span>
                                <span className="font-bold text-[10px] break-words">{pmet.label}</span>
                              </div>
                            ))}
                          </div>
                        </div>

                        <button
                          type="submit"
                          className="w-full bg-[#C5A028] hover:bg-[#A3821C] text-black font-bold uppercase tracking-widest text-xs py-4 rounded-xl cursor-pointer transition-colors shadow-lg mt-4 block text-center"
                        >
                          Concluir Faturamento e Emitir Recibo de Encomenda
                        </button>

                      </form>

                    </div>

                    {/* Right Invoice specs (5 columns width) */}
                    <div className="lg:col-span-5 bg-[#0A0A0A] p-5 rounded-2xl border border-white/10 h-fit space-y-5 shadow-2xl">
                      <div className="border-b border-white/5 pb-2">
                        <h3 className="font-display font-semibold text-xs text-white uppercase tracking-wider">Detalhes Finais do Faturamento</h3>
                      </div>

                      {/* Item lists summaries */}
                      <div className="space-y-3">
                        {cart.map((item, idx) => (
                          <div key={idx} className="flex justify-between items-center text-xs bg-white/5 px-4 py-2.5 rounded-lg border border-white/5 font-mono text-gray-300">
                            <div>
                              <span className="text-white block font-sans font-medium">{item.name}</span>
                              <span className="text-[10px] text-gray-500">Unidades: x{item.qty}</span>
                            </div>
                            <span>{formatCurrency(item.priceAOA * item.qty, currency)}</span>
                          </div>
                        ))}
                      </div>

                      {/* Recalcs */}
                      <div className="border-t border-white/5 pt-4 space-y-2.5 font-mono text-xs text-gray-400">
                        <div className="flex justify-between">
                          <span>Subtotal de Artigos:</span>
                          <span className="text-white">{formatCurrency(cartSubtotal, currency)}</span>
                        </div>

                        {appliedDiscount > 0 && (
                          <div className="flex justify-between text-green-400 font-bold">
                            <span>Desconto de Cupão:</span>
                            <span>-{formatCurrency(discountVal, currency)}</span>
                          </div>
                        )}

                        <div className="flex justify-between">
                          <span>Província ({clientProvince}):</span>
                          <span className="text-white">{formatCurrency(deliveryCost, currency)}</span>
                        </div>

                        <div className="flex justify-between border-t border-white/10 pt-3 text-white font-bold text-sm">
                          <span>TOTAL INTEGRAL:</span>
                          <span className="text-brand-gold">{formatCurrency(finalCartTotal, currency)}</span>
                        </div>
                      </div>

                      <div className="p-3 bg-white/5 border border-white/5 rounded-xl text-[10px] text-gray-400">
                        🕒 <strong>Entrega estimada para {clientProvince}:</strong> {selectedProvinceMeta.days} {selectedProvinceMeta.days === 1 ? "dia útil" : "dias úteis"} via DHL Express.
                      </div>
                    </div>

                  </div>
                )}

              </div>
            )}

            {/* VIEW 6: CLIENT DUAL DASHBOARD */}
            {view === "client-dashboard" && (
              <ClientDashboard 
                orders={orders} 
                currency={currency} 
                customVouchers={customVouchers}
                spentPoints={spentPoints}
                onGenerateVoucher={handleGenerateVoucher}
                setView={setView}
              />
            )}

            {/* VIEW 12: KYC ACCOUNT VERIFICATION */}
            {view === "account-verification" && (
              <AccountVerification
                setView={setView}
              />
            )}

            {/* VIEW 7: SELLER DASHBOARD */}
            {view === "seller-dashboard" && (
              <SellerDashboard 
                sellers={sellers}
                products={products}
                currency={currency}
                onAddProduct={handleAddNewProductDB}
                onDeleteProduct={handleDeleteProductDB}
                onRegisterSeller={handleRegisterNewSellerDB}
                onTriggerDropshipImport={handleDropshipImportDB}
              />
            )}

            {/* VIEW 8: ADMIN CONTROL PANEL PANEL */}
            {view === "admin-panel" && (
              <AdminPanel 
                sellers={sellers}
                orders={orders}
                products={products}
                currency={currency}
                onApproveSeller={handleApproveSellerDB}
                onUpdateOrderStatus={handleUpdateOrderStatusDB}
              />
            )}

            {/* VIEW 9: WISHLIST VIEW */}
            {view === "wishlist" && (
              <WishlistPanel
                wishlist={wishlist}
                products={products}
                currency={currency}
                onToggleWishlist={handleToggleWishlist}
                onAddToCart={onAddProductToCart}
                setView={setView}
                onSelectProduct={setSelectedProduct}
              />
            )}

            {/* VIEW 10: DEPLOY PRE-CONFIGURATION ASSISTANT */}
            {view === "deploy-assistant" && (
              <DeployAssistant 
                setView={setView}
              />
            )}

            {/* VIEW 11: STRIPE SANDBOX SIMULATOR */}
            {view === "stripe-sandbox" && (
              <StripeSandbox
                orderId={sandboxOrderId}
                totalAOA={sandboxTotalAOA}
                currency={currency}
                setView={setView}
              />
            )}

            {/* VIEW 13: LIVE STREAM SHOPPING HUB */}
            {view === "live-stream" && (
              <LiveStreamRoom
                setView={setView}
                products={products}
                onAddProductToCart={onAddProductToCart}
                currency={currency}
                setVoucherCode={setVoucherCode}
                setVoucherFeedback={setVoucherFeedback}
              />
            )}

          </>
        )}

      </main>

      {/* Persistent conversational AI Client assistant drawer overlay */}
      <AIAssistant 
        products={products} 
        currentCart={cart} 
        currency={currency}
        onAddProductToCart={onAddProductToCart}
        onViewProduct={(p) => {
          setSelectedProduct(p);
          setView("product-detail");
        }}
        browsingHistory={browsingHistory}
        purchaseHistory={purchaseHistory}
      />

      {/* Sophisticated Dark Footer bar block */}
      <footer className="bg-black border-t border-white/10 text-[10px] uppercase tracking-widest text-gray-500 py-6">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex flex-wrap gap-6 justify-center md:justify-start">
            <div className="flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
              <span>Segurança Garantida SSL</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-brand-gold"></span>
              <span>Suporte Local Angola 24/7</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-[#002366]"></span>
              <span>Distribuição Global Corporativa</span>
            </div>
          </div>

          <div className="flex items-center gap-6 justify-center md:justify-end text-[10px] font-mono font-medium text-gray-500">
            <span>Privacidade & Termos</span>
            <span className="text-gray-400">© 2026 BUSINESS AO — Todos os direitos reservados</span>
          </div>
        </div>
      </footer>

      {/* Checkout Biometric Validation Overlay */}
      <BiometricAuthenticator
        isOpen={checkoutBioOpen}
        onSuccess={() => {
          setCheckoutBioOpen(false);
          executeCheckoutAfterBiometrics();
        }}
        onClose={() => {
          setCheckoutBioOpen(false);
        }}
        title="Validação de Checkout Biométrico"
        subtitle="Verifique a sua impressão digital ou digitalização de rosto para emitir instantaneamente a fatura certificada ADCE-AO."
      />

    </div>
  );
}
