import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";
import dotenv from "dotenv";
import Stripe from "stripe";

dotenv.config();

let stripeClient: Stripe | null = null;
function getStripeClient() {
  const key = process.env.STRIPE_SECRET_KEY;
  if (!key) return null;
  if (!stripeClient) {
    stripeClient = new Stripe(key, { apiVersion: "2023-10-16" as any });
  }
  return stripeClient;
}

const app = express();
const PORT = 3000;

app.use(express.json());

// In-Memory Database for local state
let products = [
  {
    id: "prod-1",
    name: "iPhone 15 Pro Max (Titanium)",
    category: "Tecnologia",
    priceAOA: 1250000,
    image: "https://images.unsplash.com/photo-1695048133142-1a20484d2569?auto=format&fit=crop&w=600&q=80",
    description: "O mais avançado smartphone da Apple com acabamento em Titanium de grau aeroespacial e o chip A17 Pro.",
    specification: "Marca: Apple | Ecrã: 6.7'' Super Retina XDR | Armazenamento: 256GB | Câmera: 48MP Trípla",
    rating: 4.9,
    reviewsCount: 128,
    videoUrl: "https://assets.mixkit.co/videos/preview/mixkit-playing-with-a-smartphone-at-night-40228-large.mp4",
    sellerId: "admin",
    sellerName: "BUSINESS AO Oficial",
    type: "traditional", // traditional, dropship, marketplace
    origin: "Stock Luanda",
    stock: 14,
    location: "Luanda, Talatona",
    brand: "Apple"
  },
  {
    id: "prod-2",
    name: "Relógio Executivo Rolex Cosmograph Daytona",
    category: "Relojoaria & Luxo",
    priceAOA: 18500000,
    image: "https://images.unsplash.com/photo-1547996160-81dfa63595aa?auto=format&fit=crop&w=600&q=80",
    description: "O Rolex Daytona é o ícone absoluto do automobilismo e luxo internacional. Uma peça de investimento e elegância.",
    specification: "Mecanismo: Automático Suíço calibre 4130 | Material: Ouro Amarelo 18ct | Resistência: 100m",
    rating: 5.0,
    reviewsCount: 42,
    videoUrl: "",
    sellerId: "vendedor-luxo-ao",
    sellerName: "Angola Luxury Boutique",
    type: "marketplace",
    origin: "Parceiro Certificado",
    stock: 2,
    location: "Luanda, Miramar",
    brand: "Rolex"
  },
  {
    id: "prod-3",
    name: "Mala de Viagem Rimowa Classic Cabin",
    category: "Viagem & Estilo",
    priceAOA: 1150000,
    image: "https://images.unsplash.com/photo-1565026057447-bc90a3dca487?auto=format&fit=crop&w=600&q=80",
    description: "Construída para os viajantes mais exigentes. Fusão inigualável de luxo, durabilidade e alumínio anodizado.",
    specification: "Dimensões: 55 x 40 x 23 CM | Volume: 36L | Rodas: Dual Multiwheel® | Peso: 4.3 KG",
    rating: 4.8,
    reviewsCount: 19,
    videoUrl: "",
    sellerId: "vendedor-dropship-1",
    sellerName: "Zendrop Global Supplier",
    type: "dropship",
    origin: "Dropshipping Zendrop",
    stock: 99,
    location: "Fornecedor Internacional",
    brand: "Rimowa"
  },
  {
    id: "prod-4",
    name: "Auriculares Bang & Olufsen Beoplay H95",
    category: "Áudio Premium",
    priceAOA: 680000,
    image: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=600&q=80",
    description: "Os auscultadores circum-aurais de luxo definitivos. Som soberbo ajustado pelos engenheiros da B&O.",
    specification: "Bateria: Até 38 horas com ANC ativo | Conectividade: Bluetooth 5.1, aptX Adaptive",
    rating: 4.9,
    reviewsCount: 37,
    videoUrl: "",
    sellerId: "admin",
    sellerName: "BUSINESS AO Oficial",
    type: "traditional",
    origin: "Stock Luanda",
    stock: 8,
    location: "Luanda, Kilamba",
    brand: "Bang & Olufsen"
  },
  {
    id: "prod-5",
    name: "Cafeteira Alessi Pulcina Luxury",
    category: "Casa & Design",
    priceAOA: 165000,
    image: "https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?auto=format&fit=crop&w=600&q=80",
    description: "Uma revolucionária cafeteira moka de design italiano de ponta que otimiza a infusão do café.",
    specification: "Capacidade: 3 Chávenas | Designer: Michele De Lucchi | Corpo: Alumínio Fundido",
    rating: 4.7,
    reviewsCount: 56,
    videoUrl: "",
    sellerId: "vendedor-dropship-2",
    sellerName: "CJ Dropshipping",
    type: "dropship",
    origin: "CJ Dropshipping",
    stock: 400,
    location: "Fornecedor Internacional",
    brand: "Alessi"
  },
  {
    id: "prod-6",
    name: "Sapatilhas Golden Goose Super-Star",
    category: "Moda & Calçado",
    priceAOA: 480000,
    image: "https://images.unsplash.com/photo-1595950653106-6c9ebd614d3a?auto=format&fit=crop&w=600&q=80",
    description: "Sapatilhas italianas feitas à mão com o seu icónico efeito desgastado ('distressed') e estrela de camurça.",
    specification: "Material: Couro Genuíno de Bezerro | Fabricação: Feito à Mão em Itália | Estilo: Urbano Premium",
    rating: 4.6,
    reviewsCount: 22,
    videoUrl: "",
    sellerId: "vendedor-moda",
    sellerName: "Vera Chic Luanda",
    type: "marketplace",
    origin: "Parceiro Angola",
    stock: 5,
    location: "Benguela, Lobito",
    brand: "Golden Goose"
  }
];

let sellers = [
  {
    id: "vendedor-luxo-ao",
    name: "Angola Luxury Boutique",
    nif: "AO509438291",
    email: "luxo@business.co.ao",
    phone: "+244 923 456 789",
    plan: "Premium",
    status: "Aproved",
    balance: 4500000,
    joinedDate: "15 Fev 2026"
  },
  {
    id: "vendedor-moda",
    name: "Vera Chic Luanda",
    nif: "AO501229482",
    email: "vera.fashion@gmail.com",
    phone: "+244 931 111 222",
    plan: "Pro",
    status: "Aproved",
    balance: 960000,
    joinedDate: "10 Mar 2026"
  },
  {
    id: "vendedor-dropship-1",
    name: "Zendrop Global Supplier",
    nif: "INT-ZD948293",
    email: "partner@zendrop.com",
    phone: "+1 800 555 0199",
    plan: "Premium",
    status: "Aproved",
    balance: 12000000,
    joinedDate: "01 Jan 2026"
  }
];

let orders = [
  {
    id: "ORD-9284-AO",
    customerName: "Manuel Gonçalves",
    customerEmail: "manuel.g@ao.com",
    customerPhone: "+244 924 888 777",
    address: {
      province: "Luanda",
      municipality: "Talatona",
      street: "Rua do Patriota, Bloco B, Apt 3"
    },
    items: [
      {
        productId: "prod-1",
        name: "iPhone 15 Pro Max (Titanium)",
        priceAOA: 1250000,
        qty: 1
      }
    ],
    totalAOA: 1250000 + 15000, // Product + shipping
    deliveryCostAOA: 15000,
    paymentMethod: "Multicaixa Express",
    paymentStatus: "Pago",
    status: "Enviado", // Pendente, Pago, Enviado, Entregue
    trackingCode: "DHL-AO-9284",
    date: "18 Jun 2026"
  }
];

// Comission configurations by plan
const commissionRates: Record<string, number> = {
  "Starter": 0.05, // 5%
  "Pro": 0.03, // 3%
  "Premium": 0.02 // 2%
};

// Static conversion rates against AOA (Kwanza)
const exchangeRates: Record<string, number> = {
  "AOA": 1.0,
  "USD": 0.0012,  // 1 AOA = 0.0012 USD (~ 830 AOA por USD)
  "EUR": 0.0011,  // 1 AOA = 0.0011 EUR (~ 910 AOA por EUR)
  "GBP": 0.00094  // 1 AOA = 0.00094 GBP (~ 1060 AOA por GBP)
};

// Delivery cost by Angolan province
const deliveryCostsByProvince: Record<string, number> = {
  "Luanda": 15000,
  "Benguela": 25000,
  "Huambo": 30000,
  "Lubango": 35000,
  "Cabinda": 45000,
  "Moxico": 40000,
  "Uíge": 30000
};

// API Endpoints

// 1. Products
app.get("/api/products", (req, res) => {
  res.json({ success: true, products });
});

app.post("/api/products", (req, res) => {
  const { name, category, priceAOA, image, description, specification, sellerId, sellerName, type, location, brand, origin } = req.body;
  
  if (!name || !priceAOA || !category) {
    return res.status(400).json({ success: false, error: "Nome, Categoria e Preço são obrigatórios." });
  }

  const newProduct = {
    id: `prod-${Date.now()}`,
    name,
    category,
    priceAOA: Number(priceAOA),
    image: image || "https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=600&q=80",
    description: description || "Este excelente produto gourmet ou de luxo foi importado pelas melhores cadeias de abastecimento.",
    specification: specification || "Padrão de Qualidade BUSINESS AO Garantido.",
    rating: 5.0,
    reviewsCount: 0,
    videoUrl: "",
    sellerId: sellerId || "vendedor-anonimo",
    sellerName: sellerName || "Parceiro Registado",
    type: type || "marketplace",
    origin: origin || "Vendedor Local",
    stock: 10,
    location: location || "Luanda, Angola",
    brand: brand || "Generico"
  };

  products.unshift(newProduct);
  res.json({ success: true, product: newProduct });
});

app.delete("/api/products/:id", (req, res) => {
  const { id } = req.params;
  products = products.filter(p => p.id !== id);
  res.json({ success: true, message: "Produto removido com sucesso." });
});

// 2. Sellers
app.get("/api/sellers", (req, res) => {
  res.json({ success: true, sellers });
});

app.post("/api/sellers", (req, res) => {
  const { name, nif, email, phone, plan } = req.body;
  if (!name || !nif || !email) {
    return res.status(400).json({ success: false, error: "Nome, NIF e Email são obrigatórios para registar." });
  }

  const newSeller = {
    id: `seller-${Date.now()}`,
    name,
    nif,
    email,
    phone: phone || "+244 900 000 000",
    plan: plan || "Starter",
    status: "Pending", // Pending admin approval
    balance: 0,
    joinedDate: "Hoje"
  };

  sellers.push(newSeller);
  res.json({ success: true, seller: newSeller });
});

app.post("/api/sellers/approve/:id", (req, res) => {
  const { id } = req.params;
  const seller = sellers.find(s => s.id === id);
  if (seller) {
    seller.status = "Aproved";
    res.json({ success: true, seller });
  } else {
    res.status(404).json({ success: false, error: "Vendedor não encontrado." });
  }
});

// 3. Orders
app.get("/api/orders", (req, res) => {
  res.json({ success: true, orders });
});

app.post("/api/orders", async (req, res) => {
  const { customerName, customerEmail, customerPhone, address, items, paymentMethod } = req.body;
  
  if (!customerName || !items || items.length === 0) {
    return res.status(400).json({ success: false, error: "Faltam dados do cliente ou itens de compra." });
  }

  const province = address?.province || "Luanda";
  const deliveryCost = deliveryCostsByProvince[province] || 15000;
  
  let subtotal = 0;
  items.forEach((item: any) => {
    subtotal += Number(item.priceAOA) * Number(item.qty || 1);
  });

  const totalAOA = subtotal + deliveryCost;

  // Stripe payments are initialised as Pendente
  const initialPaymentStatus = (paymentMethod === "Pagamento na Entrega" || paymentMethod === "Stripe") ? "Pendente" : "Pago";

  const newOrder = {
    id: `ORD-${Math.floor(1000 + Math.random() * 9000)}-AO`,
    customerName,
    customerEmail,
    customerPhone: customerPhone || "+244 923 000 000",
    address: {
      province,
      municipality: address?.municipality || "Sede",
      street: address?.street || "Zona Residencial"
    },
    items,
    totalAOA,
    deliveryCostAOA: deliveryCost,
    paymentMethod: paymentMethod || "Pagamento na Entrega",
    paymentStatus: initialPaymentStatus,
    status: "Pendente",
    trackingCode: `BAO-TRACK-${Math.floor(10000 + Math.random() * 90000)}`,
    date: "Hoje"
  };

  // Add commission or update balance for sellers of the products
  items.forEach((item: any) => {
    const prodObj = products.find(p => p.id === item.productId);
    if (prodObj && prodObj.sellerId !== "admin") {
      const sObj = sellers.find(s => s.id === prodObj.sellerId);
      if (sObj) {
        const rate = commissionRates[sObj.plan] || 0.05;
        const itemRevenue = Number(item.priceAOA) * Number(item.qty || 1);
        const fee = itemRevenue * rate;
        const netValue = itemRevenue - fee;
        sObj.balance += netValue;
      }
    }
  });

  orders.unshift(newOrder);

  // Generate checkout URL if payment method is Stripe
  let checkoutUrl = "";
  if (paymentMethod === "Stripe") {
    const stripe = getStripeClient();
    const appUrl = process.env.APP_URL || `http://localhost:3000`;
    
    if (stripe) {
      try {
        // Convert Kwanza (AOA) to USD cents. Approx 1 USD = 850 AOA.
        const amountUSD = Math.round((totalAOA / 850) * 100);
        const finalUSDAmount = amountUSD > 50 ? amountUSD : 50;

        const session = await stripe.checkout.sessions.create({
          payment_method_types: ["card"],
          line_items: [
            {
              price_data: {
                currency: "usd",
                product_data: {
                  name: `Encomenda BUSINESS AO #${newOrder.id}`,
                  description: `Pagamento de Artigos de Luxo - Valor original: ${totalAOA.toLocaleString()} AOA (Referência)`,
                },
                unit_amount: finalUSDAmount,
              },
              quantity: 1,
            },
          ],
          mode: "payment",
          success_url: `${appUrl}/api/stripe-callback?order_id=${newOrder.id}&action=success`,
          cancel_url: `${appUrl}/api/stripe-callback?order_id=${newOrder.id}&action=cancel`,
          customer_email: customerEmail || undefined,
        });

        checkoutUrl = session.url || "";
      } catch (stripeErr) {
        console.error("Erro ao criar sessão Stripe de checkout real:", stripeErr);
        checkoutUrl = `${appUrl}/?view=stripe-sandbox&orderId=${newOrder.id}&totalAOA=${totalAOA}`;
      }
    } else {
      checkoutUrl = `${appUrl}/?view=stripe-sandbox&orderId=${newOrder.id}&totalAOA=${totalAOA}`;
    }
  }

  res.json({ success: true, order: newOrder, checkoutUrl });
});

app.post("/api/orders/update-status", (req, res) => {
  const { orderId, status } = req.body;
  const order = orders.find(o => o.id === orderId);
  if (order) {
    order.status = status;
    res.json({ success: true, order });
  } else {
    res.status(404).json({ success: false, error: "Encomenda não encontrada." });
  }
});

// Callback from real Stripe Checkout
app.get("/api/stripe-callback", (req, res) => {
  const { order_id, action } = req.query;
  const orderId = order_id as string;

  if (action === "success") {
    const order = orders.find(o => o.id === orderId);
    if (order) {
      order.paymentStatus = "Pago";
    }
    res.redirect(`/?view=checkout&stripe=success&orderId=${orderId}`);
  } else {
    res.redirect(`/?view=checkout&stripe=cancel&orderId=${orderId}`);
  }
});

// Callback from sandbox Stripe Checkout Simulator
app.post("/api/simulated-stripe-pay", (req, res) => {
  const { orderId } = req.body;
  const order = orders.find(o => o.id === orderId);
  if (order) {
    order.paymentStatus = "Pago";
    res.json({ success: true, order });
  } else {
    res.status(404).json({ success: false, error: "Encomenda não encontrada." });
  }
});

// Live Streaming and Real-Time Chat Room Data Store & API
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

let liveStreams: LiveStream[] = [
  {
    id: "live-1",
    title: "Apresentação Exclusiva Rolex Daytona Ouro Amarelo 18k",
    sellerId: "vendedor-luxo-ao",
    sellerName: "Angola Luxury Boutique",
    viewerCount: 148,
    status: "live",
    featuredProductId: "prod-2",
    featuredProductName: "Relógio Executivo Rolex Cosmograph Daytona",
    featuredProductPrice: 18500000,
    featuredProductImage: "https://images.unsplash.com/photo-1547996160-81dfa63595aa?auto=format&fit=crop&w=600&q=80",
    streamUrl: "https://images.unsplash.com/photo-1511512578047-dfb367046420?auto=format&fit=crop&w=1200&q=80",
    startedAt: "Há 25 min",
    likes: 524,
    promotionalOffer: {
      discountPercentage: 5,
      expiresInSeconds: 300,
      code: "LIVEGOLD5"
    }
  },
  {
    id: "live-2",
    title: "Coleção Sapatilhas Golden Goose de Milão para Angola",
    sellerId: "vendedor-moda",
    sellerName: "Vera Chic Luanda",
    viewerCount: 84,
    status: "live",
    featuredProductId: "prod-6",
    featuredProductName: "Sapatilhas Golden Goose Super-Star",
    featuredProductPrice: 480000,
    featuredProductImage: "https://images.unsplash.com/photo-1595950653106-6c9ebd614d3a?auto=format&fit=crop&w=600&q=80",
    streamUrl: "https://images.unsplash.com/photo-1492691527719-9d1e07e534b4?auto=format&fit=crop&w=1200&q=80",
    startedAt: "Há 10 min",
    likes: 219
  }
];

let liveChats: LiveChatMessage[] = [
  {
    id: "c-1",
    streamId: "live-1",
    senderName: "Afonso Lourenço",
    senderRole: "buyer",
    text: "Esse Rolex é maravilhoso, há facilidade de entrega no Talatona?",
    timestamp: "14:35"
  },
  {
    id: "c-2",
    streamId: "live-1",
    senderName: "Angola Luxury Boutique",
    senderRole: "seller",
    text: "Sim Afonso! Fazemos entrega com escolta privada e faturamento completo hoje mesmo.",
    timestamp: "14:36"
  },
  {
    id: "c-3",
    streamId: "live-1",
    senderName: "Kassandra Neto",
    senderRole: "buyer",
    text: "O cupão LIVEGOLD5 dá desconto imediato?",
    timestamp: "14:38"
  },
  {
    id: "c-4",
    streamId: "live-2",
    senderName: "Cláudio Silva",
    senderRole: "buyer",
    text: "O tamanho 41 das sapatilhas Golden Goose está disponível?",
    timestamp: "14:41"
  }
];

// LIVE STREAM API ENDPOINTS
app.get("/api/live-streams", (req, res) => {
  res.json({ success: true, liveStreams });
});

app.post("/api/live-streams", (req, res) => {
  const { title, sellerId, sellerName, featuredProductId, featuredProductName, featuredProductPrice, featuredProductImage } = req.body;
  if (!title || !sellerId) {
    return res.status(400).json({ success: false, error: "Título e ID do Vendedor são obrigatórios." });
  }

  const newStream: LiveStream = {
    id: `live-${Date.now()}`,
    title,
    sellerId,
    sellerName: sellerName || "Vendedor Certificado",
    viewerCount: 1,
    status: 'live',
    featuredProductId,
    featuredProductName,
    featuredProductPrice: featuredProductPrice ? Number(featuredProductPrice) : undefined,
    featuredProductImage,
    streamUrl: "https://images.unsplash.com/photo-1516280440614-37939bbacd6a?auto=format&fit=crop&w=1200&q=80",
    startedAt: "Agora mesmo",
    likes: 0
  };

  liveStreams.unshift(newStream);
  res.json({ success: true, stream: newStream });
});

app.post("/api/live-streams/end/:id", (req, res) => {
  const { id } = req.params;
  const stream = liveStreams.find(s => s.id === id);
  if (stream) {
    stream.status = "ended";
    liveStreams = liveStreams.filter(s => s.id !== id);
    res.json({ success: true, message: "Live finalizada com sucesso." });
  } else {
    res.status(404).json({ success: false, error: "Transmissão não encontrada." });
  }
});

app.get("/api/live-streams/:id/chats", (req, res) => {
  const { id } = req.params;
  const chats = liveChats.filter(c => c.streamId === id);
  res.json({ success: true, chats });
});

app.post("/api/live-streams/:id/chats", (req, res) => {
  const { id } = req.params;
  const { senderName, senderRole, text } = req.body;
  if (!text || !senderName) {
    return res.status(400).json({ success: false, error: "Mensagem e nome do remetente são obrigatórios." });
  }

  const newChat: LiveChatMessage = {
    id: `c-${Date.now()}`,
    streamId: id,
    senderName,
    senderRole: (senderRole || "buyer") as 'buyer' | 'seller' | 'admin' | 'moderator',
    text,
    timestamp: new Date().toLocaleTimeString("pt-PT", { hour: "2-digit", minute: "2-digit" })
  };

  liveChats.push(newChat);

  // Auto simulate viewer feedback to enrich live interaction
  if (Math.random() > 0.4 && senderRole !== 'seller') {
    const names = ["Dinis", "Filomena", "Edmilson", "Bruna", "Yuri", "Teresa", "Valter", "Margarida", "Aldair"];
    const textOptions = [
      "Que excelente oportunidade!",
      "A BUSINESS AO sempre a inovar com as lives",
      "Consegui usar o cupão, obrigado!",
      "Onde fica a loja para levantar?",
      "Este preço de promoção é só para a live?",
      "O produto é maravilhoso!",
      "Vou comprar agora mesmo!",
      "Envia para o Huambo?",
      "Como funciona a garantia do Rolex?",
      "A caneta Alessi moka também entra em promoção?"
    ];
    setTimeout(() => {
      liveChats.push({
        id: `c-${Date.now() + 1}`,
        streamId: id,
        senderName: names[Math.floor(Math.random() * names.length)],
        senderRole: "buyer",
        text: textOptions[Math.floor(Math.random() * textOptions.length)],
        timestamp: new Date().toLocaleTimeString("pt-PT", { hour: "2-digit", minute: "2-digit" })
      });
    }, 1200);
  }

  res.json({ success: true, chat: newChat });
});

app.post("/api/live-streams/:id/like", (req, res) => {
  const { id } = req.params;
  const stream = liveStreams.find(s => s.id === id);
  if (stream) {
    stream.likes += 1;
    if (Math.random() > 0.7) {
      stream.viewerCount += Math.floor(Math.random() * 3) + 1;
    }
    res.json({ success: true, likes: stream.likes, viewerCount: stream.viewerCount });
  } else {
    res.status(404).json({ success: false, error: "Transmissão não encontrada." });
  }
});

app.post("/api/live-streams/:id/promotion", (req, res) => {
  const { id } = req.params;
  const { discountPercentage, code, expiresInSeconds } = req.body;
  const stream = liveStreams.find(s => s.id === id);
  if (stream) {
    stream.promotionalOffer = {
      discountPercentage: Number(discountPercentage) || 10,
      code: code || "LIVEDECOS",
      expiresInSeconds: Number(expiresInSeconds) || 600
    };
    res.json({ success: true, stream });
  } else {
    res.status(404).json({ success: false, error: "Transmissão não encontrada." });
  }
});

// Deploy Pre-configuration status checker
app.get("/api/deploy-status", (req, res) => {
  res.json({
    success: true,
    geminiKeyConfigured: !!process.env.GEMINI_API_KEY,
    nodeEnv: process.env.NODE_ENV || "development",
    port: 3000,
    metadataName: "BUSINESS AO",
    isReady: true,
  });
});

// Configure server-side Gemini AI Client with lazy-load safety.
let geminiClient: GoogleGenAI | null = null;
function getGeminiClient() {
  const key = process.env.GEMINI_API_KEY;
  if (!key) {
    console.warn("MENSAGEM: Chave GEMINI_API_KEY não foi configurada. Utilizando respostas simuladas premium para o bot.");
    return null;
  }
  if (!geminiClient) {
    geminiClient = new GoogleGenAI({
      apiKey: key,
      httpOptions: {
        headers: {
          'User-Agent': "aistudio-build",
        }
      }
    });
  }
  return geminiClient;
}

// AI Assistant endpoint
app.post("/api/gemini/chat", async (req, res) => {
  const { messages, currentCart, localeCurrency, browsingHistory, purchaseHistory } = req.body;
  if (!messages || messages.length === 0) {
    return res.status(400).json({ error: "Faltam mensagens para processar." });
  }

  const latestUserMessage = messages[messages.length - 1].content;
  
  // Format the existing products list to give contextual awareness to Gemini!
  const stockContext = products.map(p => 
    `- ID: ${p.id}, Nome: ${p.name}, Preço: ${p.priceAOA} AOA, Categoria: ${p.category}, Vendedor: ${p.sellerName}, Tipo: ${p.type}, Local: ${p.location}, EnvioProvíncia: Luanda (15.000 AOA), Benguela (25.000 AOA), Huambo (30.000 AOA), Lubango (35.000 AOA), Cabinda (45.000 AOA).`
  ).join("\n");

  const cartContext = currentCart && currentCart.length > 0
    ? currentCart.map((c: any) => `- ${c.name} x${c.qty} (${c.priceAOA} AOA)`).join("\n")
    : "Vazio";

  const browsingContext = browsingHistory && browsingHistory.length > 0
    ? browsingHistory.map((p: any) => `- ${p.name} (Categoria: ${p.category})`).join("\n")
    : "Nenhum histórico de visualização recente.";

  const purchaseContext = purchaseHistory && purchaseHistory.length > 0
    ? purchaseHistory.map((p: any) => `- ${p.name} (Categoria: ${p.category})`).join("\n")
    : "Nenhum histórico de compras efetuadas.";

  const systemPrompt = `Você é o "BUSINESS AO Intelligent Assistant", o especialista em inteligência artificial e consultor de compras de luxo oficial da maior plataforma de e-commerce de Angola.
  Seu papel é ajudar clientes e vendedores com extremo profissionalismo, energia e sofisticação.
  Você pode criar propostas de venda, fazer recomendações personalizadas altamente contextualizadas com base no inventário listado abaixo, simular custos de entrega, oferecer upselling e cross-selling, e explicar os planos de vendedores.
  
  SEU CONTEXTO DO INVENTÁRIO ATUAL (Use estritamente estes produtos do catálogo):
  ${stockContext}

  CARRINHO ATUAL DO UTILIZADOR:
  ${cartContext}

  HISTÓRICO DE NAVEGAÇÃO / PRODUTOS VISTOS RECENTEMENTE PELO CLIENTE:
  ${browsingContext}

  HISTÓRICO DE COMPRAS EFETUADAS COM SUCESSO PELO CLIENTE:
  ${purchaseContext}
  
  REGRAS DE COMUNICAÇÃO PARA RECOMENDAÇÕES PERSONALIZADAS:
  1. Se o utilizador possui histórico de navegação ou compra, faça uma análise ativa e sugira correlações impecáveis.
     Por exemplo: se ele comprou ou visualizou o "iPhone 15 Pro Max", sugira os auscultadores "Bang & Olufsen Beoplay H95" para a melhor experiência acústica ou a mala de viagem "Rimowa Classic Cabin" para os seus voos internacionais.
     Se ele viu ou comprou artigos de moda como as sapatilhas "Golden Goose", sugira outros acessórios de alta-costura ou o requintado "Rolex Cosmograph Daytona".
  2. Use sempre um tom profissional, acolhedor e requintado, típico de atendentes de luxo em Luanda (use expressões respeitosas do português de Angola como "Caríssimo/a", "Ilustre cliente", "Estou inteiramente às suas ordens", "Temos toda a disponibilidade", etc. quando apropriado).
  3. A moeda do cliente padrão é Kwanza (AOA), mas converta para USD, EUR ou GBP se solicitado, sabendo das taxas:
     - 1 USD = 830 AOA (ou multiplicar por 0.0012)
     - 1 EUR = 910 AOA (ou multiplicar por 0.0011)
  4. Explique que para envios em Luanda a taxa é 15.000 AOA, Lubango é 35.000 AOA, Cabinda é 45.000 AOA, etc. por conta da logística premium corporativa.
  5. Se o utilizador pedir explicitamente recomendações personalizadas baseadas no perfil dele, faça um resumo estilizado do que ele andou a ver/comprar ultimamente, elogiar o bom gosto estético dele, e propor 2 ou 3 produtos adicionais que combinem com ele.
  6. Responda em formato markdown limpo e de leitura agradável.`;

  try {
    const client = getGeminiClient();
    if (!client) {
      // Elegant, custom structured response if key is missing (ensures 100% solid graceful UX)
      const mockReply = mockIntelligentResponse(latestUserMessage, products, currentCart, browsingHistory, purchaseHistory);
      return res.json({ response: mockReply });
    }

    // Call actual Gemini model
    const response = await client.models.generateContent({
      model: "gemini-3.5-flash",
      contents: latestUserMessage,
      config: {
        systemInstruction: systemPrompt,
        temperature: 0.7,
      }
    });

    const botText = response.text || "Peço imensa desculpa, ocorreu um pequeno desajuste ao processar a resposta. Como lhe posso guiar na BUSINESS AO?";
    return res.json({ response: botText });

  } catch (error: any) {
    console.error("Erro na API do Gemini:", error);
    // Secure failover check to ensure continuous running preview
    const fallbackResponse = mockIntelligentResponse(latestUserMessage, products, currentCart, browsingHistory, purchaseHistory) + 
      "\n\n*(Nota técnica: Resposta gerada via Inteligência de Contingência local da plataforma).*";
    res.json({ response: fallbackResponse });
  }
});

// Mock Intelligence Response utility mapping logic
function mockIntelligentResponse(userMsg: string, pList: any[], cart: any[], browsingHistory?: any[], purchaseHistory?: any[]): string {
  const msg = userMsg.toLowerCase();
  
  let response = `Estimado cliente, seja muito bem-vindo à **BUSINESS AO**! Sou o seu Consultor Particular de Inteligência Artificial.\n\n`;

  // Check if they want custom recommendations
  const wantsRecommendation = msg.includes("recomenda") || msg.includes("sugere") || msg.includes("sugest") || msg.includes("perfil") || msg.includes("histórico") || msg.includes("historico");

  if (wantsRecommendation) {
    response += `### 🎯 Recomendações Exclusivas & Personalizadas para Si\n\n`;
    
    let hasBrowsed = browsingHistory && browsingHistory.length > 0;
    let hasPurchased = purchaseHistory && purchaseHistory.length > 0;

    if (!hasBrowsed && !hasPurchased) {
      response += `Ainda não registamos visualizações ou compras anteriores na sua sessão atual, o que significa que tem diante de si um mundo a descobrir! Com base na nossa curadoria de altíssimo requinte em Angola, escolhi estas três joias para começar:\n\n` +
        `👑 **Rolex Cosmograph Daytona** (18.500.000 AOA) - O símbolo de prestígio absoluto.\n` +
        `📱 **iPhone 15 Pro Max** (1.250.000 AOA) - Para estar sempre conectado com a máxima velocidade.\n` +
        `🎧 **Bang & Olufsen Beoplay H95** (680.000 AOA) - Fidelidade acústica incomparável.\n\n` +
        `*Dica: Navegue pelo nosso catálogo e clique em qualquer produto para atualizar instantaneamente as suas recomendações personalizadas!*`;
    } else {
      response += `Analisámos o seu perfil de consumo premium com extrema precisão:\n\n`;
      
      if (hasBrowsed) {
        response += `👀 **Do seu Histórico de Navegação recente** (vimos o seu interesse por excelência):\n`;
        browsingHistory.slice(0, 3).forEach((p: any) => {
          response += `- *${p.name}* (da categoria *${p.category}*)\n`;
        });
        response += `\n`;
      }

      if (hasPurchased) {
        response += `🛍️ **Das suas Aquisições de Luxo anteriores** (testemunhando o seu gosto requintado):\n`;
        purchaseHistory.slice(0, 3).forEach((p: any) => {
          response += `- *${p.name}* (Valorizado em *${p.priceAOA?.toLocaleString()} AOA*)\n`;
        });
        response += `\n`;
      }

      response += `💡 **A Minha Recomendação sob Medida:**\n\n`;

      // Smart Recommendation logic mapping
      const browsedIds = new Set<string>((browsingHistory || []).map((p: any) => p.id));
      const purchasedIds = new Set<string>((purchaseHistory || []).map((p: any) => p.id));

      if (purchasedIds.has("prod-1") || browsedIds.has("prod-1")) {
        // Recommend tech combo
        response += `Como apreciador da inovação móvel de ponta da Apple, recomendo vivamente:\n` +
          `• **Bang & Olufsen Beoplay H95** *(680.000 AOA)*: O emparelhamento acústico perfeito para o seu iPhone, oferecendo cancelamento de ruído ativo premium adaptado a viagens de negócios e lazer.\n` +
          `• **Mala de Viagem Rimowa Classic Cabin** *(1.150.000 AOA)*: Para transportar os seus dispositivos de luxo com total segurança e o lendário design de alumínio anodizado vindo de Colónia.\n`;
      } else if (purchasedIds.has("prod-2") || browsedIds.has("prod-2")) {
        // Luxury watch lover combo
        response += `Para acompanhar a nobreza e a herança do seu Rolex Daytona, as nossas boutiques propõem:\n` +
          `• **Mala de Viagem Rimowa Classic Cabin** *(1.150.000 AOA)*: O complemento ideal para viagens corporativas, oferecendo a mesma herança alemã de elegância mecânica e durabilidade.\n` +
          `• **Sapatilhas Golden Goose Super-Star** *(480.000 AOA)*: Para manter um estilo casual elegante e cosmopolita sem abdicar do luxo artesanal italiano.\n`;
      } else {
        // Standard high luxury suggestion
        response += `Parabéns pelo excelente gosto pelo prestígio. Para elevar a sua coleção, sugiro explorar:\n` +
          `• **Cafeteira Alessi Pulcina Luxury** *(165.000 AOA)*: O expoente máximo do design e aroma matinal italiano para a sua residência.\n` +
          `• **Sapatilhas Golden Goose Super-Star** *(480.000 AOA)*: Sapatilhas feitas à mão em Veneza, o expoente máximo da moda urbana de luxo.\n`;
      }

      response += `\nCaso deseje adicionar qualquer um destes artigos ao seu carrinho ou agendar uma visualização presencial em Luanda, por favor, avise-me!`;
    }
  } else if (msg.includes("olá") || msg.includes("bom dia") || msg.includes("boa tarde") || msg.includes("ola") || msg.includes("oi")) {
    response += `É um prazer imenso tê-lo connosco hoje. Estou totalmente disponível para o guiar pelas nossas coleções premium e marcas prestigiadas como **Rolex, Apple, Rimowa, Bang & Olufsen**.\n\nDeseja realizar uma compra em Kwanzas (AOA) ou gostaria de conhecer as nossas **Recomendações Personalizadas** com base no que esteve a navegar recentemente?`;
  } else if (msg.includes("iphone") || msg.includes("tecnologia") || msg.includes("celular") || msg.includes("telefone")) {
    const iphone = pList.find(p => p.id === "prod-1") || pList[0];
    response += `Sobre a categoria de **Tecnologia**, destaco o nosso topo de gama:\n\n` +
      `📱 **${iphone.name}**\n` +
      `* Preço: **${iphone.priceAOA.toLocaleString()} AOA**\n` +
      `* Características: ${iphone.description}\n` +
      `* Localização de Stock: ${iphone.location}\n\n` +
      `Para maximizar esta experiência tecnológica requintada, recomendo adicionar também os auscultadores **Bang & Olufsen Beoplay H95** por **680.000 AOA**. Deseja que eu adicione isto ao seu carrinho?`;
  } else if (msg.includes("rolex") || msg.includes("relogio") || msg.includes("luxo")) {
    const rolex = pList.find(p => p.id === "prod-2") || pList[1];
    response += `Para os gostos mais exigentes em relojoaria de prestígio, oferecemos:\n\n` +
      `👑 **${rolex.name}**\n` +
      `* Categoria: ${rolex.category}\n` +
      `* Preço de Investimento: **${rolex.priceAOA.toLocaleString()} AOA** (${(rolex.priceAOA * 0.0012).toLocaleString(undefined, {maximumFractionDigits: 2})} USD)\n` +
      `* Estado: Stock de luxo verificado em Miramar.\n\n` +
      `Adicionalmente, fornecemos certificado de autenticidade completo e envio com escolta privada de alta segurança. Podemos agendar uma apresentação exclusiva?`;
  } else if (msg.includes("envio") || msg.includes("entrega") || msg.includes("frete") || msg.includes("lubango") || msg.includes("cabinda") || msg.includes("luanda")) {
    response += `A nossa divisão de logística premium da **BUSINESS AO** despacha com total segurança para todas as províncias de Angola:\n\n` +
      `• **Luanda**: 15.000 AOA (Entrega em 24 horas no Talatona, Kilamba, etc.)\n` +
      `• **Benguela / Lobito**: 25.000 AOA (48h)\n` +
      `• **Huambo**: 30.000 AOA\n` +
      `• **Lubango**: 35.000 AOA\n` +
      `• **Cabinda**: 45.000 AOA (Envio aéreo com tracking integral)\n\n` +
      `Utilizamos parceiros líderes internacionais como **DHL, FedEx e UPS** para assegurar que os seus produtos de prestígio cheguem intactos. Qual é o seu endereço de entrega?`;
  } else if (msg.includes("vendedor") || msg.includes("plano") || msg.includes("dropshipping") || msg.includes("comissão") || msg.includes("comissao")) {
    response += `Seja o parceiro estratégico da maior rede comercial integrada de Angola! Oferecemos três planos modernos para vendedores, adaptados ao seu nível de ambição:\n\n` +
      `1. **Starter** (Grátis): Envie até 20 produtos, com comissão de **5%** por venda.\n` +
      `2. **Pro** (29 USD/mês): Envie até 500 produtos, com comissão de apenas **3%**.\n` +
      `3. **Premium** (99 USD/mês): Exposição ilimitada de produtos, comissão super reduzida de **2%** e destaque de topo em todas as secções da homepage!\n\n` +
      `Também possuímos sincronização automática para **Dropshipping** direto de fornecedores internacionais do AliExpress e Zendrop para Angola em 1 clique! Gostaria de se registar na nossa Área do Vendedor agora?`;
  } else {
    response += `Compreendo perfeitamente a sua solicitação. Temos um compromisso inabalável com a excelência do cliente.\n\n` +
      `Atualmente oferecemos uma seleção refinada de **Tecnologia, Relojoaria de Luxo, Malas de Viagem de Alta Resistência e Áudio Audiófilo** adaptada ao mercado de Angola.\n\n` +
      `Gostaria que eu fizesse uma **recomendação personalizada de presentes luxuosos** para si baseada no seu histórico recente de navegação nesta sessão?`;
  }

  return response;
}


// Vite & Static server middleware handlers
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
    console.log("Vite middleware mounted in Development mode.");
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
    console.log("Static production assets mounted.");
  }

  // Bind to 0.0.0.0 and port 3000 as strictly mandated
  app.listen(PORT, "0.0.0.0", () => {
    console.log(`[BUSINESS AO SERVER] a funcionar com sucesso na porta ${PORT}`);
  });
}

startServer();
