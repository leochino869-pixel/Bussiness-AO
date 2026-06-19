import React from "react";
import { Product } from "../types";
import { formatCurrency } from "../utils";
import { Heart, Trash2, ShoppingCart, ArrowLeft, HeartOff, Sparkles, Star } from "lucide-react";

interface WishlistPanelProps {
  wishlist: string[];
  products: Product[];
  currency: string;
  onToggleWishlist: (id: string) => void;
  onAddToCart: (p: Product) => void;
  setView: (view: any) => void;
  onSelectProduct: (p: Product) => void;
}

export default function WishlistPanel({
  wishlist,
  products,
  currency,
  onToggleWishlist,
  onAddToCart,
  setView,
  onSelectProduct
}: WishlistPanelProps) {
  // Filter products that are in the wishlist
  const wishlistItems = products.filter((p) => wishlist.includes(p.id));

  return (
    <div className="bg-[#050505] text-white py-8 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto space-y-8 animate-fade-in">
      
      {/* Header Block */}
      <div className="flex flex-col md:flex-row md:items-center justify-between border-b border-white/10 pb-6 gap-4">
        <div>
          <button
            onClick={() => setView("home")}
            className="group flex items-center gap-1.5 text-xs text-gray-400 hover:text-brand-gold transition-colors font-mono font-bold mb-3 uppercase tracking-wider cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4 group-hover:-translate-x-0.5 transition-transform" />
            Voltar ao Mercado
          </button>
          
          <span className="text-[10px] text-[#C5A028] font-display font-semibold tracking-widest uppercase">Os Meus Desejos Premium</span>
          <h2 className="text-3xl font-display font-bold text-white tracking-tight mt-1">
            Lista de Desejos <span className="text-brand-gold italic">Wishlist</span>
          </h2>
          <p className="text-xs text-gray-400 mt-1">
            Artigos reservados por si no marketplace. Salvos automaticamente no seu navegador para referência futura.
          </p>
        </div>

        <div className="flex items-center gap-2 text-[10px] font-mono text-gray-400 bg-white/5 border border-brand-gold/10 px-4 py-2.5 rounded-xl">
          <Heart className="w-3.5 h-3.5 text-red-500 fill-red-500 animate-pulse" />
          <span>{wishlistItems.length} {wishlistItems.length === 1 ? "artigo guardado" : "artigos guardados"}</span>
        </div>
      </div>

      {wishlistItems.length === 0 ? (
        <div className="text-center py-20 bg-[#0A0A0A] border border-dashed border-white/10 rounded-2xl flex flex-col items-center justify-center space-y-4 max-w-2xl mx-auto">
          <div className="p-4 rounded-full bg-red-950/20 border border-red-500/20 text-red-400">
            <HeartOff className="w-10 h-10 stroke-[1.5]" />
          </div>
          <div className="space-y-1">
            <h3 className="font-display font-bold text-lg text-white">A sua lista está vazia</h3>
            <p className="text-xs text-gray-400 leading-relaxed max-w-md mx-auto">
              Nenhum artigo premium foi guardado ainda. Navegue pela nossa seleção exclusiva e toque no ícone de coração para guardar aqui as suas marcas favoritas.
            </p>
          </div>
          <button
            onClick={() => setView("shop")}
            className="px-6 py-2.5 bg-[#C5A028] hover:bg-[#A3821C] text-black font-semibold uppercase tracking-wider text-[11px] rounded-lg transition-colors cursor-pointer font-sans"
          >
            Explorar Catálogo de Luxo
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 text-xs font-sans">
          {wishlistItems.map((p) => (
            <div
              key={p.id}
              className="bg-[#0A0A0A] border border-white/5 hover:border-brand-gold/30 rounded-2xl p-4 flex flex-col justify-between space-y-4 group transition-all duration-300 relative"
            >
              <div className="space-y-3">
                {/* Image and categories badge */}
                <div 
                  onClick={() => {
                    onSelectProduct(p);
                    setView("product-detail");
                  }}
                  className="aspect-square w-full rounded-xl overflow-hidden relative bg-[#151515] border border-white/5 cursor-pointer"
                >
                  <img
                    src={p.image}
                    alt={p.name}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover group-hover:scale-102 transition-transform duration-500"
                  />
                  <div className="absolute top-2 left-2 bg-black/70 text-[8px] font-bold px-2 py-0.5 text-brand-gold tracking-widest uppercase border border-white/10 rounded">
                    {p.type === "traditional" ? "BUSINESS AO" : p.type === "dropship" ? "Dropshipping" : "Marketplace"}
                  </div>

                  {/* Absolute remove heart button */}
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      onToggleWishlist(p.id);
                    }}
                    className="absolute top-2 right-2 p-2 rounded-lg bg-black/60 hover:bg-black/80 text-red-500 fill-red-500 hover:text-gray-400 hover:fill-none transition-all cursor-pointer border border-white/5"
                    title="Remover da Lista de Desejos"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>

                {/* Metadata */}
                <div 
                  onClick={() => {
                    onSelectProduct(p);
                    setView("product-detail");
                  }}
                  className="space-y-1.5 cursor-pointer"
                >
                  <div className="flex items-center justify-between text-[9px] uppercase tracking-widest font-mono text-gray-500">
                    <span>{p.category}</span>
                    <span className="text-gray-400 font-semibold">{p.brand}</span>
                  </div>
                  <h4 className="font-display font-bold text-xs text-white truncate block group-hover:text-brand-gold transition-colors">
                    {p.name}
                  </h4>
                  <p className="text-[11px] text-gray-400 line-clamp-2 leading-relaxed">
                    {p.description}
                  </p>
                </div>
              </div>

              {/* Lower details and instant action buttons */}
              <div className="pt-3.5 border-t border-white/5 space-y-3">
                {/* Price and Rating row */}
                <div className="flex items-center justify-between font-mono">
                  <div>
                    <span className="text-[9px] text-gray-500 block">Preço</span>
                    <span className="text-[13px] font-bold text-white">
                      {formatCurrency(p.priceAOA, currency)}
                    </span>
                  </div>
                  <div className="flex items-center gap-1 text-brand-gold font-bold text-[11px]">
                    <Star className="w-3 h-3 text-brand-gold fill-brand-gold" />
                    <span>{p.rating.toFixed(1)}</span>
                  </div>
                </div>

                {/* Dynamic Direct Add To Cart of desire */}
                <div className="flex gap-2 font-mono text-[10px]">
                  <button
                    onClick={() => {
                      onAddToCart(p);
                    }}
                    className="flex-1 py-2 bg-gradient-to-r from-brand-blue to-[#002366] hover:from-[#002366] hover:to-brand-blue text-white font-bold rounded-lg border border-brand-blue/30 cursor-pointer transition-all uppercase tracking-widest flex items-center justify-center gap-1.5"
                  >
                    <ShoppingCart className="w-3.5 h-3.5 text-brand-gold" />
                    Comprar
                  </button>

                  <button
                    onClick={() => {
                      onSelectProduct(p);
                      setView("product-detail");
                    }}
                    className="py-2 px-3 bg-white/5 hover:bg-white/10 text-gray-300 rounded-lg border border-white/5 cursor-pointer transition-colors"
                    title="Ver Especificações"
                  >
                    Especificações
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
