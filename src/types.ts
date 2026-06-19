export interface Product {
  id: string;
  name: string;
  category: string;
  priceAOA: number;
  image: string;
  description: string;
  specification: string;
  rating: number;
  reviewsCount: number;
  videoUrl: string;
  sellerId: string;
  sellerName: string;
  type: 'traditional' | 'dropship' | 'marketplace';
  origin: string;
  stock: number;
  location: string;
  brand: string;
}

export interface CartItem extends Product {
  qty: number;
}

export interface Seller {
  id: string;
  name: string;
  nif: string;
  email: string;
  phone: string;
  plan: 'Starter' | 'Pro' | 'Premium';
  status: 'Pending' | 'Aproved';
  balance: number;
  joinedDate: string;
}

export interface Address {
  province: string;
  municipality: string;
  street: string;
}

export interface Order {
  id: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  address: Address;
  items: {
    productId: string;
    name: string;
    priceAOA: number;
    qty: number;
  }[];
  totalAOA: number;
  deliveryCostAOA: number;
  paymentMethod: string;
  paymentStatus: string;
  status: 'Pendente' | 'Pago' | 'Enviado' | 'Entregue';
  trackingCode: string;
  date: string;
}

export interface Message {
  id: string;
  sender: 'user' | 'bot';
  content: string;
  timestamp: string;
}

export type ViewType = 'home' | 'shop' | 'product-detail' | 'cart' | 'checkout' | 'client-dashboard' | 'seller-dashboard' | 'admin-panel' | 'wishlist' | 'deploy-assistant' | 'stripe-sandbox' | 'account-verification' | 'live-stream';

export interface LiveStream {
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

export interface LiveChatMessage {
  id: string;
  streamId: string;
  senderName: string;
  senderRole: 'buyer' | 'seller' | 'admin' | 'moderator';
  text: string;
  timestamp: string;
}

export interface Notification {
  id: string;
  title: string;
  description: string;
  timestamp: string;
  status: 'unread' | 'read';
  type: 'info' | 'order' | 'payment';
}

