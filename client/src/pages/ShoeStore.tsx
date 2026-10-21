// ============================================================
// ShoeStore — Athletic Footwear Store
// Design: Dark sports command center with emerald accents
// Features:
//   • Hero banner with featured products
//   • Product grid with real-time filters (category, brand, price, size, sort)
//   • Product detail modal (images, colorways, size selector, tech features)
//   • Slide-in cart drawer with quantity controls
//   • Stripe checkout integration
//   • Order history for authenticated users
// ============================================================

import { useState, useMemo, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  ShoppingBag, X, Plus, Minus, Star, Search, SlidersHorizontal,
  ChevronRight, ChevronLeft, Zap, Shield, Package, CheckCircle,
  LogIn, Trash2, CreditCard, Tag, Filter, ArrowUpDown
} from "lucide-react";
import { trpc } from "@/lib/trpc";
import { useAuth } from "@/_core/hooks/useAuth";
import { getLoginUrl } from "@/const";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Slider } from "@/components/ui/slider";

// ─── Types ────────────────────────────────────────────────────────────────────
type Category = "all" | "football_cleats" | "basketball" | "jordan" | "nike_battle" | "soccer_cleats" | "training";
type SortOption = "featured" | "price_asc" | "price_desc" | "newest" | "rating";

const CATEGORY_LABELS: Record<Category, string> = {
  all: "All Shoes",
  football_cleats: "Football Cleats",
  basketball: "Basketball",
  jordan: "Jordan Cleats",
  nike_battle: "Nike Battle",
  soccer_cleats: "Soccer Cleats",
  training: "Training",
};

const CATEGORY_COLORS: Record<Category, string> = {
  all: "bg-emerald-500",
  football_cleats: "bg-orange-500",
  basketball: "bg-red-500",
  jordan: "bg-purple-500",
  nike_battle: "bg-blue-500",
  soccer_cleats: "bg-green-500",
  training: "bg-yellow-500",
};

const BRANDS = ["Nike", "Jordan", "Adidas", "Under Armour", "New Balance", "Puma"];
const SIZES = [7, 7.5, 8, 8.5, 9, 9.5, 10, 10.5, 11, 11.5, 12, 13, 14, 15];

function formatPrice(cents: number) {
  return `$${(cents / 100).toFixed(2)}`;
}

function renderStars(ratingTen: number) {
  const rating = ratingTen / 10;
  return (
    <div className="flex items-center gap-0.5">
      {[1, 2, 3, 4, 5].map(i => (
        <Star
          key={i}
          size={11}
          className={i <= Math.round(rating) ? "fill-yellow-400 text-yellow-400" : "text-gray-600"}
        />
      ))}
      <span className="text-xs text-gray-400 ml-1">{rating.toFixed(1)}</span>
    </div>
  );
}

// ─── Product Card ─────────────────────────────────────────────────────────────
function ProductCard({
  product,
  onSelect,
  onQuickAdd,
}: {
  product: any;
  onSelect: (p: any) => void;
  onQuickAdd: (p: any) => void;
}) {
  const [hovered, setHovered] = useState(false);
  const discount = product.originalPriceCents
    ? Math.round((1 - product.priceCents / product.originalPriceCents) * 100)
    : 0;

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.95 }}
      className="group relative bg-gray-900 border border-gray-800 rounded-xl overflow-hidden cursor-pointer hover:border-emerald-500/50 transition-all duration-300"
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onClick={() => onSelect(product)}
    >
      {/* Image */}
      <div className="relative aspect-square bg-gray-800 overflow-hidden">
        <img
          src={product.imageUrl}
          alt={product.name}
          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
          onError={e => {
            (e.target as HTMLImageElement).src = `https://placehold.co/400x400/1f2937/6b7280?text=${encodeURIComponent(product.brand)}`;
          }}
        />
        {/* Badges */}
        <div className="absolute top-2 left-2 flex flex-col gap-1">
          {product.featured === "yes" && (
            <Badge className="bg-emerald-500 text-black text-[10px] font-bold px-1.5 py-0.5">FEATURED</Badge>
          )}
          {discount > 0 && (
            <Badge className="bg-red-500 text-white text-[10px] font-bold px-1.5 py-0.5">-{discount}%</Badge>
          )}
        </div>
        {/* Category pill */}
        <div className="absolute top-2 right-2">
          <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full text-white ${CATEGORY_COLORS[product.category as Category] ?? "bg-gray-600"}`}>
            {CATEGORY_LABELS[product.category as Category] ?? product.category}
          </span>
        </div>
        {/* Quick add overlay */}
        <AnimatePresence>
          {hovered && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 10 }}
              className="absolute inset-x-0 bottom-0 p-3"
              onClick={e => { e.stopPropagation(); onQuickAdd(product); }}
            >
              <Button size="sm" className="w-full bg-emerald-500 hover:bg-emerald-400 text-black font-bold text-xs">
                <ShoppingBag size={12} className="mr-1" /> Quick Add
              </Button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Info */}
      <div className="p-3">
        <p className="text-xs text-emerald-400 font-semibold uppercase tracking-wide mb-0.5">{product.brand}</p>
        <h3 className="text-sm font-bold text-white leading-tight mb-1 line-clamp-2">{product.name}</h3>
        <p className="text-xs text-gray-400 mb-2 line-clamp-1">{product.tagline}</p>
        {renderStars(product.ratingTen ?? 45)}
        <p className="text-xs text-gray-500 mb-2">{(product.reviewCount ?? 0).toLocaleString()} reviews</p>
        <div className="flex items-center gap-2">
          <span className="text-base font-bold text-white">{formatPrice(product.priceCents)}</span>
          {product.originalPriceCents && (
            <span className="text-xs text-gray-500 line-through">{formatPrice(product.originalPriceCents)}</span>
          )}
        </div>
      </div>
    </motion.div>
  );
}

// ─── Product Detail Modal ─────────────────────────────────────────────────────
function ProductModal({
  product,
  onClose,
  onAddToCart,
}: {
  product: any;
  onClose: () => void;
  onAddToCart: (productId: number, size: string, colorway?: string) => void;
}) {
  const [selectedSize, setSelectedSize] = useState<string | null>(null);
  const [selectedColorway, setSelectedColorway] = useState<string | null>(null);
  const [imgIdx, setImgIdx] = useState(0);

  const images: string[] = (() => {
    try { return JSON.parse(product.imageUrls ?? "[]"); } catch { return [product.imageUrl]; }
  })();
  const colorways: string[] = (() => {
    try { return JSON.parse(product.colorways ?? "[]"); } catch { return []; }
  })();
  const availableSizes: number[] = (() => {
    try { return JSON.parse(product.availableSizes ?? "[]"); } catch { return SIZES; }
  })();
  const techFeatures: string[] = (() => {
    try { return JSON.parse(product.techFeatures ?? "[]"); } catch { return []; }
  })();

  const discount = product.originalPriceCents
    ? Math.round((1 - product.priceCents / product.originalPriceCents) * 100)
    : 0;

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div className="absolute inset-0 bg-black/80 backdrop-blur-sm" />
      <motion.div
        initial={{ scale: 0.95, y: 20 }}
        animate={{ scale: 1, y: 0 }}
        exit={{ scale: 0.95, y: 20 }}
        className="relative bg-gray-900 border border-gray-700 rounded-2xl max-w-3xl w-full max-h-[90vh] overflow-y-auto"
        onClick={e => e.stopPropagation()}
      >
        {/* Close */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 z-10 p-2 rounded-full bg-gray-800 hover:bg-gray-700 text-gray-400 hover:text-white transition-colors"
        >
          <X size={18} />
        </button>

        <div className="grid md:grid-cols-2 gap-0">
          {/* Images */}
          <div className="relative aspect-square bg-gray-800 rounded-tl-2xl rounded-bl-2xl overflow-hidden">
            <img
              src={images[imgIdx] ?? product.imageUrl}
              alt={product.name}
              className="w-full h-full object-cover"
              onError={e => {
                (e.target as HTMLImageElement).src = `https://placehold.co/600x600/1f2937/6b7280?text=${encodeURIComponent(product.brand)}`;
              }}
            />
            {images.length > 1 && (
              <>
                <button onClick={() => setImgIdx(i => (i - 1 + images.length) % images.length)}
                  className="absolute left-2 top-1/2 -translate-y-1/2 p-1.5 bg-black/50 rounded-full hover:bg-black/80 text-white">
                  <ChevronLeft size={16} />
                </button>
                <button onClick={() => setImgIdx(i => (i + 1) % images.length)}
                  className="absolute right-2 top-1/2 -translate-y-1/2 p-1.5 bg-black/50 rounded-full hover:bg-black/80 text-white">
                  <ChevronRight size={16} />
                </button>
                <div className="absolute bottom-3 left-1/2 -translate-x-1/2 flex gap-1.5">
                  {images.map((_, i) => (
                    <button key={i} onClick={() => setImgIdx(i)}
                      className={`w-1.5 h-1.5 rounded-full transition-colors ${i === imgIdx ? "bg-emerald-400" : "bg-gray-600"}`} />
                  ))}
                </div>
              </>
            )}
            {/* Badges */}
            <div className="absolute top-3 left-3 flex flex-col gap-1">
              {product.featured === "yes" && <Badge className="bg-emerald-500 text-black font-bold text-xs">FEATURED</Badge>}
              {discount > 0 && <Badge className="bg-red-500 text-white font-bold text-xs">-{discount}% OFF</Badge>}
            </div>
          </div>

          {/* Details */}
          <div className="p-6 flex flex-col gap-4">
            <div>
              <p className="text-emerald-400 text-sm font-bold uppercase tracking-widest">{product.brand}</p>
              <h2 className="text-xl font-black text-white mt-1">{product.name}</h2>
              <p className="text-gray-400 text-sm mt-1">{product.tagline}</p>
              <div className="flex items-center gap-3 mt-2">
                {renderStars(product.ratingTen ?? 45)}
                <span className="text-xs text-gray-500">({(product.reviewCount ?? 0).toLocaleString()} reviews)</span>
              </div>
            </div>

            {/* Price */}
            <div className="flex items-baseline gap-3">
              <span className="text-2xl font-black text-white">{formatPrice(product.priceCents)}</span>
              {product.originalPriceCents && (
                <span className="text-sm text-gray-500 line-through">{formatPrice(product.originalPriceCents)}</span>
              )}
              {discount > 0 && <span className="text-sm text-red-400 font-bold">Save {discount}%</span>}
            </div>

            {/* Description */}
            <p className="text-gray-300 text-sm leading-relaxed">{product.description}</p>

            {/* Colorway */}
            {colorways.length > 0 && (
              <div>
                <p className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">Colorway</p>
                <div className="flex flex-wrap gap-2">
                  {colorways.map(c => (
                    <button
                      key={c}
                      onClick={() => setSelectedColorway(c === selectedColorway ? null : c)}
                      className={`px-2.5 py-1 rounded-lg text-xs font-medium border transition-all ${
                        selectedColorway === c
                          ? "border-emerald-400 bg-emerald-400/10 text-emerald-400"
                          : "border-gray-700 text-gray-400 hover:border-gray-500"
                      }`}
                    >
                      {c}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Size */}
            <div>
              <p className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">Size (US)</p>
              <div className="grid grid-cols-7 gap-1.5">
                {availableSizes.map(s => (
                  <button
                    key={s}
                    onClick={() => setSelectedSize(String(s) === selectedSize ? null : String(s))}
                    className={`py-1.5 rounded-lg text-xs font-bold border transition-all ${
                      String(s) === selectedSize
                        ? "border-emerald-400 bg-emerald-400/20 text-emerald-400"
                        : "border-gray-700 text-gray-400 hover:border-gray-500 hover:text-white"
                    }`}
                  >
                    {s}
                  </button>
                ))}
              </div>
            </div>

            {/* Tech Features */}
            {techFeatures.length > 0 && (
              <div>
                <p className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">Tech Features</p>
                <div className="flex flex-wrap gap-1.5">
                  {techFeatures.map(f => (
                    <span key={f} className="flex items-center gap-1 px-2 py-1 bg-gray-800 rounded-lg text-xs text-gray-300">
                      <Zap size={10} className="text-emerald-400" /> {f}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {/* Add to cart */}
            <Button
              onClick={() => {
                if (!selectedSize) { toast.error("Please select a size"); return; }
                onAddToCart(product.id, selectedSize, selectedColorway ?? undefined);
                onClose();
              }}
              className="w-full bg-emerald-500 hover:bg-emerald-400 text-black font-black py-3 rounded-xl mt-auto"
            >
              <ShoppingBag size={16} className="mr-2" />
              {selectedSize ? `Add to Cart — ${formatPrice(product.priceCents)}` : "Select a Size"}
            </Button>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
}

// ─── Cart Drawer ──────────────────────────────────────────────────────────────
function CartDrawer({
  open,
  onClose,
  isAuthenticated,
}: {
  open: boolean;
  onClose: () => void;
  isAuthenticated: boolean;
}) {
  const utils = trpc.useUtils();
  const { data: cartItems = [], isLoading } = trpc.shoeStore.getCart.useQuery(undefined, { enabled: isAuthenticated && open });
  const updateMutation = trpc.shoeStore.updateCartItem.useMutation({ onSuccess: () => utils.shoeStore.getCart.invalidate() });
  const removeMutation = trpc.shoeStore.removeFromCart.useMutation({ onSuccess: () => utils.shoeStore.getCart.invalidate() });
  const clearMutation = trpc.shoeStore.clearCart.useMutation({ onSuccess: () => utils.shoeStore.getCart.invalidate() });
  const checkoutMutation = trpc.shoeStore.checkout.useMutation({
    onSuccess: (data) => {
      if (data.checkoutUrl) {
        toast.success("Redirecting to checkout...");
        window.open(data.checkoutUrl, "_blank");
      }
    },
    onError: (err) => toast.error(err.message),
  });

  const subtotal = cartItems.reduce((sum: number, item: any) => sum + (item.product?.priceCents ?? 0) * item.quantity, 0);
  const itemCount = cartItems.reduce((sum: number, item: any) => sum + item.quantity, 0);

  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.div
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 z-40 bg-black/60 backdrop-blur-sm"
            onClick={onClose}
          />
          <motion.div
            initial={{ x: "100%" }} animate={{ x: 0 }} exit={{ x: "100%" }}
            transition={{ type: "spring", damping: 25, stiffness: 200 }}
            className="fixed right-0 top-0 bottom-0 z-50 w-full max-w-sm bg-gray-950 border-l border-gray-800 flex flex-col"
          >
            {/* Header */}
            <div className="flex items-center justify-between p-4 border-b border-gray-800">
              <div className="flex items-center gap-2">
                <ShoppingBag size={20} className="text-emerald-400" />
                <h2 className="font-bold text-white">Cart</h2>
                {itemCount > 0 && (
                  <span className="bg-emerald-500 text-black text-xs font-bold px-1.5 py-0.5 rounded-full">{itemCount}</span>
                )}
              </div>
              <div className="flex items-center gap-2">
                {cartItems.length > 0 && (
                  <button onClick={() => clearMutation.mutate()} className="text-xs text-gray-500 hover:text-red-400 transition-colors">
                    Clear all
                  </button>
                )}
                <button onClick={onClose} className="p-1.5 rounded-lg hover:bg-gray-800 text-gray-400 hover:text-white transition-colors">
                  <X size={18} />
                </button>
              </div>
            </div>

            {/* Items */}
            <div className="flex-1 overflow-y-auto p-4 space-y-3">
              {!isAuthenticated ? (
                <div className="flex flex-col items-center justify-center h-full gap-4 text-center">
                  <ShoppingBag size={48} className="text-gray-700" />
                  <p className="text-gray-400 text-sm">Sign in to save your cart and checkout</p>
                  <a
                    href={getLoginUrl("/shoe-store")}
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-emerald-600 text-white font-semibold text-sm hover:bg-emerald-500 transition-colors"
                  >
                    Sign In to Continue
                  </a>
                </div>
              ) : isLoading ? (
                <div className="space-y-3">
                  {[1, 2, 3].map(i => (
                    <div key={i} className="h-20 bg-gray-800 rounded-xl animate-pulse" />
                  ))}
                </div>
              ) : cartItems.length === 0 ? (
                <div className="flex flex-col items-center justify-center h-full gap-4 text-center">
                  <ShoppingBag size={48} className="text-gray-700" />
                  <p className="text-gray-400 text-sm">Your cart is empty</p>
                  <p className="text-gray-600 text-xs">Add some cleats to get started!</p>
                </div>
              ) : (
                cartItems.map((item: any) => (
                  <div key={item.id} className="flex gap-3 bg-gray-900 rounded-xl p-3 border border-gray-800">
                    <img
                      src={item.product?.imageUrl}
                      alt={item.product?.name}
                      className="w-16 h-16 object-cover rounded-lg bg-gray-800 flex-shrink-0"
                      onError={e => { (e.target as HTMLImageElement).src = "https://placehold.co/64x64/1f2937/6b7280?text=?"; }}
                    />
                    <div className="flex-1 min-w-0">
                      <p className="text-xs text-emerald-400 font-semibold">{item.product?.brand}</p>
                      <p className="text-sm font-bold text-white leading-tight truncate">{item.product?.name}</p>
                      <p className="text-xs text-gray-500">Size {item.size}{item.colorway ? ` · ${item.colorway}` : ""}</p>
                      <div className="flex items-center justify-between mt-2">
                        <div className="flex items-center gap-1.5">
                          <button
                            onClick={() => updateMutation.mutate({ cartItemId: item.id, quantity: item.quantity - 1 })}
                            className="w-6 h-6 rounded-md bg-gray-800 hover:bg-gray-700 flex items-center justify-center text-gray-400 hover:text-white"
                          >
                            <Minus size={10} />
                          </button>
                          <span className="text-sm font-bold text-white w-5 text-center">{item.quantity}</span>
                          <button
                            onClick={() => updateMutation.mutate({ cartItemId: item.id, quantity: item.quantity + 1 })}
                            className="w-6 h-6 rounded-md bg-gray-800 hover:bg-gray-700 flex items-center justify-center text-gray-400 hover:text-white"
                          >
                            <Plus size={10} />
                          </button>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="text-sm font-bold text-white">{formatPrice((item.product?.priceCents ?? 0) * item.quantity)}</span>
                          <button
                            onClick={() => removeMutation.mutate({ cartItemId: item.id })}
                            className="text-gray-600 hover:text-red-400 transition-colors"
                          >
                            <Trash2 size={13} />
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>

            {/* Footer */}
            {isAuthenticated && cartItems.length > 0 && (
              <div className="p-4 border-t border-gray-800 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-gray-400 text-sm">Subtotal ({itemCount} items)</span>
                  <span className="text-lg font-black text-white">{formatPrice(subtotal)}</span>
                </div>
                <p className="text-xs text-gray-600 text-center">Shipping & taxes calculated at checkout</p>
                <Button
                  onClick={() => checkoutMutation.mutate({ origin: window.location.origin })}
                  disabled={checkoutMutation.isPending}
                  className="w-full bg-emerald-500 hover:bg-emerald-400 text-black font-black py-3 rounded-xl"
                >
                  {checkoutMutation.isPending ? (
                    <span className="flex items-center gap-2"><span className="w-4 h-4 border-2 border-black/30 border-t-black rounded-full animate-spin" /> Processing...</span>
                  ) : (
                    <span className="flex items-center gap-2"><CreditCard size={16} /> Checkout — {formatPrice(subtotal)}</span>
                  )}
                </Button>
                <p className="text-[10px] text-gray-600 text-center flex items-center justify-center gap-1">
                  <Shield size={10} /> Secured by Stripe · Test card: 4242 4242 4242 4242
                </p>
              </div>
            )}
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}

// ─── Main Page ────────────────────────────────────────────────────────────────
export default function ShoeStore() {
  const { isAuthenticated } = useAuth();
  const utils = trpc.useUtils();

  // Filters
  const [category, setCategory] = useState<Category>("all");
  const [brand, setBrand] = useState<string>("all");
  const [sort, setSort] = useState<SortOption>("featured");
  const [search, setSearch] = useState("");
  const [priceRange, setPriceRange] = useState<[number, number]>([0, 30000]);
  const [showFilters, setShowFilters] = useState(false);

  // UI state
  const [cartOpen, setCartOpen] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState<any>(null);
  const [activeTab, setActiveTab] = useState<"store" | "orders">("store");

  // Queries
  const { data: productsData, isLoading } = trpc.shoeStore.listProducts.useQuery({
    category,
    brand: brand !== "all" ? brand : undefined,
    sort,
    search: search || undefined,
    minPriceCents: priceRange[0] > 0 ? priceRange[0] : undefined,
    maxPriceCents: priceRange[1] < 30000 ? priceRange[1] : undefined,
    limit: 40,
  });

  const { data: featuredProducts = [] } = trpc.shoeStore.getFeatured.useQuery();
  const { data: cartItems = [] } = trpc.shoeStore.getCart.useQuery(undefined, { enabled: isAuthenticated });
  const { data: orders = [] } = trpc.shoeStore.getOrders.useQuery({ limit: 20 }, { enabled: isAuthenticated && activeTab === "orders" });

  const cartCount = (cartItems as any[]).reduce((sum: number, item: any) => sum + item.quantity, 0);

  const addToCartMutation = trpc.shoeStore.addToCart.useMutation({
    onSuccess: (data) => {
      toast.success(data.action === "added" ? "Added to cart!" : "Cart updated!");
      utils.shoeStore.getCart.invalidate();
    },
    onError: (err) => toast.error(err.message),
  });

  const handleAddToCart = useCallback((productId: number, size: string, colorway?: string) => {
    if (!isAuthenticated) {
      toast.error("Please sign in to add items to your cart");
      window.location.href = getLoginUrl();
      return;
    }
    addToCartMutation.mutate({ productId, size, colorway, quantity: 1 });
  }, [isAuthenticated, addToCartMutation]);

  const handleQuickAdd = useCallback((product: any) => {
    const sizes: number[] = (() => { try { return JSON.parse(product.availableSizes ?? "[]"); } catch { return [10]; } })();
    const defaultSize = sizes.includes(10) ? "10" : String(sizes[0] ?? "10");
    handleAddToCart(product.id, defaultSize);
  }, [handleAddToCart]);

  const products = productsData?.products ?? [];

  // Check for order success/cancel in URL
  const urlParams = new URLSearchParams(window.location.search);
  const orderStatus = urlParams.get("order");

  return (
    <div className="min-h-screen bg-gray-950 text-white">
      {/* Order success banner */}
      <AnimatePresence>
        {orderStatus === "success" && (
          <motion.div
            initial={{ y: -60 }} animate={{ y: 0 }} exit={{ y: -60 }}
            className="fixed top-0 inset-x-0 z-50 bg-emerald-500 text-black text-center py-3 font-bold text-sm flex items-center justify-center gap-2"
          >
            <CheckCircle size={16} /> Order placed! Check your email for confirmation.
          </motion.div>
        )}
      </AnimatePresence>

      {/* ── Header ── */}
      <header className="sticky top-0 z-30 bg-gray-950/95 backdrop-blur-md border-b border-gray-800">
        <div className="max-w-7xl mx-auto px-4 py-3 flex items-center gap-4">
          <div className="flex items-center gap-2 flex-1">
            <ShoppingBag size={22} className="text-emerald-400" />
            <div>
              <h1 className="text-lg font-black text-white leading-none">Cleat Lab</h1>
              <p className="text-[10px] text-emerald-400 font-semibold uppercase tracking-widest">Athletic Footwear Store</p>
            </div>
          </div>

          {/* Search */}
          <div className="relative hidden md:flex items-center flex-1 max-w-xs">
            <Search size={14} className="absolute left-3 text-gray-500" />
            <Input
              value={search}
              onChange={e => setSearch(e.target.value)}
              placeholder="Search cleats, brands..."
              className="pl-9 bg-gray-900 border-gray-700 text-sm text-white placeholder:text-gray-600 focus:border-emerald-500"
            />
          </div>

          {/* Tabs */}
          <div className="flex items-center gap-1 bg-gray-900 rounded-lg p-1">
            <button
              onClick={() => setActiveTab("store")}
              className={`px-3 py-1.5 rounded-md text-xs font-bold transition-all ${activeTab === "store" ? "bg-emerald-500 text-black" : "text-gray-400 hover:text-white"}`}
            >
              Store
            </button>
            {isAuthenticated && (
              <button
                onClick={() => setActiveTab("orders")}
                className={`px-3 py-1.5 rounded-md text-xs font-bold transition-all ${activeTab === "orders" ? "bg-emerald-500 text-black" : "text-gray-400 hover:text-white"}`}
              >
                Orders
              </button>
            )}
          </div>

          {/* Cart button */}
          <button
            onClick={() => setCartOpen(true)}
            className="relative p-2.5 rounded-xl bg-gray-900 border border-gray-700 hover:border-emerald-500/50 transition-all"
          >
            <ShoppingBag size={18} className="text-gray-300" />
            {cartCount > 0 && (
              <span className="absolute -top-1.5 -right-1.5 bg-emerald-500 text-black text-[10px] font-black w-4.5 h-4.5 rounded-full flex items-center justify-center min-w-[18px] px-1">
                {cartCount}
              </span>
            )}
          </button>
        </div>
      </header>

      {/* ── Main content ── */}
      {activeTab === "orders" ? (
        // Orders tab
        <div className="max-w-4xl mx-auto px-4 py-8">
          <h2 className="text-2xl font-black text-white mb-6">Order History</h2>
          {(orders as any[]).length === 0 ? (
            <div className="text-center py-20">
              <Package size={48} className="text-gray-700 mx-auto mb-4" />
              <p className="text-gray-400">No orders yet. Start shopping!</p>
              <Button onClick={() => setActiveTab("store")} className="mt-4 bg-emerald-500 hover:bg-emerald-400 text-black font-bold">
                Browse Store
              </Button>
            </div>
          ) : (
            <div className="space-y-4">
              {(orders as any[]).map((order: any) => (
                <div key={order.id} className="bg-gray-900 border border-gray-800 rounded-xl p-4">
                  <div className="flex items-center justify-between mb-3">
                    <div>
                      <p className="text-sm font-bold text-white">Order #{order.id}</p>
                      <p className="text-xs text-gray-500">{new Date(order.createdAt).toLocaleDateString()}</p>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className={`px-2 py-0.5 rounded-full text-xs font-bold ${
                        order.status === "paid" ? "bg-emerald-500/20 text-emerald-400" :
                        order.status === "pending" ? "bg-yellow-500/20 text-yellow-400" :
                        "bg-gray-700 text-gray-400"
                      }`}>
                        {order.status.toUpperCase()}
                      </span>
                      <span className="text-base font-black text-white">{formatPrice(order.totalCents)}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      ) : (
        // Store tab
        <div className="max-w-7xl mx-auto px-4 py-6">
          {/* Hero banner */}
          {featuredProducts.length > 0 && (
            <div className="mb-8 relative overflow-hidden rounded-2xl bg-gradient-to-br from-gray-900 via-gray-900 to-emerald-950 border border-emerald-900/50 p-8">
              <div className="absolute inset-0 opacity-5">
                <div className="absolute top-0 right-0 w-96 h-96 bg-emerald-400 rounded-full blur-3xl" />
                <div className="absolute bottom-0 left-0 w-64 h-64 bg-blue-400 rounded-full blur-3xl" />
              </div>
              <div className="relative z-10 flex flex-col md:flex-row items-center gap-8">
                <div className="flex-1">
                  <Badge className="bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 mb-3">NEW ARRIVALS 2025</Badge>
                  <h2 className="text-3xl md:text-4xl font-black text-white leading-tight mb-3">
                    Game-Changing<br />
                    <span className="text-emerald-400">Footwear</span> for Athletes
                  </h2>
                  <p className="text-gray-400 text-sm mb-6 max-w-md">
                    Shop the latest football cleats, basketball shoes, Jordan cleats, and Nike Battle cleats. 
                    Built for performance. Designed for champions.
                  </p>
                  <div className="flex flex-wrap gap-3">
                    {(["football_cleats", "basketball", "jordan", "nike_battle"] as Category[]).map(cat => (
                      <button
                        key={cat}
                        onClick={() => setCategory(cat)}
                        className={`px-4 py-2 rounded-xl text-sm font-bold border transition-all ${
                          category === cat
                            ? "bg-emerald-500 text-black border-emerald-500"
                            : "border-gray-700 text-gray-400 hover:border-emerald-500/50 hover:text-white"
                        }`}
                      >
                        {CATEGORY_LABELS[cat]}
                      </button>
                    ))}
                  </div>
                </div>
                {/* Featured product preview */}
                <div className="flex gap-3">
                  {featuredProducts.slice(0, 3).map((p: any) => (
                    <div
                      key={p.id}
                      onClick={() => setSelectedProduct(p)}
                      className="w-24 h-24 rounded-xl overflow-hidden border border-gray-700 hover:border-emerald-400 cursor-pointer transition-all hover:scale-105"
                    >
                      <img
                        src={p.imageUrl}
                        alt={p.name}
                        className="w-full h-full object-cover"
                        onError={e => { (e.target as HTMLImageElement).src = `https://placehold.co/96x96/1f2937/6b7280?text=${encodeURIComponent(p.brand[0])}`; }}
                      />
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Category tabs */}
          <div className="flex items-center gap-2 overflow-x-auto pb-2 mb-6 scrollbar-hide">
            {(Object.entries(CATEGORY_LABELS) as [Category, string][]).map(([cat, label]) => (
              <button
                key={cat}
                onClick={() => setCategory(cat)}
                className={`flex-shrink-0 px-4 py-2 rounded-xl text-sm font-bold border transition-all ${
                  category === cat
                    ? `${CATEGORY_COLORS[cat]} text-white border-transparent`
                    : "border-gray-700 text-gray-400 hover:border-gray-600 hover:text-white bg-gray-900"
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          {/* Toolbar */}
          <div className="flex items-center gap-3 mb-6">
            <div className="relative flex-1 md:hidden">
              <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" />
              <Input
                value={search}
                onChange={e => setSearch(e.target.value)}
                placeholder="Search..."
                className="pl-9 bg-gray-900 border-gray-700 text-sm text-white placeholder:text-gray-600"
              />
            </div>

            <button
              onClick={() => setShowFilters(!showFilters)}
              className={`flex items-center gap-2 px-3 py-2 rounded-xl border text-sm font-medium transition-all ${
                showFilters ? "border-emerald-500 bg-emerald-500/10 text-emerald-400" : "border-gray-700 text-gray-400 hover:border-gray-600 bg-gray-900"
              }`}
            >
              <SlidersHorizontal size={14} /> Filters
            </button>

            <Select value={brand} onValueChange={setBrand}>
              <SelectTrigger className="w-36 bg-gray-900 border-gray-700 text-sm text-gray-300">
                <SelectValue placeholder="Brand" />
              </SelectTrigger>
              <SelectContent className="bg-gray-900 border-gray-700">
                <SelectItem value="all">All Brands</SelectItem>
                {BRANDS.map(b => <SelectItem key={b} value={b}>{b}</SelectItem>)}
              </SelectContent>
            </Select>

            <Select value={sort} onValueChange={v => setSort(v as SortOption)}>
              <SelectTrigger className="w-44 bg-gray-900 border-gray-700 text-sm text-gray-300">
                <ArrowUpDown size={12} className="mr-1" />
                <SelectValue />
              </SelectTrigger>
              <SelectContent className="bg-gray-900 border-gray-700">
                <SelectItem value="featured">Featured</SelectItem>
                <SelectItem value="price_asc">Price: Low to High</SelectItem>
                <SelectItem value="price_desc">Price: High to Low</SelectItem>
                <SelectItem value="rating">Top Rated</SelectItem>
                <SelectItem value="newest">Newest</SelectItem>
              </SelectContent>
            </Select>

            <span className="text-xs text-gray-500 ml-auto hidden md:block">
              {products.length} product{products.length !== 1 ? "s" : ""}
            </span>
          </div>

          {/* Expanded filters */}
          <AnimatePresence>
            {showFilters && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: "auto", opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                className="overflow-hidden mb-6"
              >
                <div className="bg-gray-900 border border-gray-800 rounded-xl p-4">
                  <div className="flex flex-wrap gap-6">
                    <div className="flex-1 min-w-48">
                      <p className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-3">
                        Price Range: {formatPrice(priceRange[0])} — {formatPrice(priceRange[1])}
                      </p>
                      <Slider
                        value={priceRange}
                        onValueChange={(v) => setPriceRange(v as [number, number])}
                        min={0}
                        max={30000}
                        step={500}
                        className="w-full"
                      />
                    </div>
                    <div>
                      <p className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-3">Brand</p>
                      <div className="flex flex-wrap gap-2">
                        {["all", ...BRANDS].map(b => (
                          <button
                            key={b}
                            onClick={() => setBrand(b)}
                            className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-all ${
                              brand === b ? "border-emerald-400 bg-emerald-400/10 text-emerald-400" : "border-gray-700 text-gray-400 hover:border-gray-600"
                            }`}
                          >
                            {b === "all" ? "All" : b}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Product grid */}
          {isLoading ? (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
              {Array.from({ length: 10 }).map((_, i) => (
                <div key={i} className="bg-gray-900 rounded-xl overflow-hidden animate-pulse">
                  <div className="aspect-square bg-gray-800" />
                  <div className="p-3 space-y-2">
                    <div className="h-3 bg-gray-800 rounded w-1/2" />
                    <div className="h-4 bg-gray-800 rounded w-3/4" />
                    <div className="h-3 bg-gray-800 rounded w-full" />
                    <div className="h-5 bg-gray-800 rounded w-1/3" />
                  </div>
                </div>
              ))}
            </div>
          ) : products.length === 0 ? (
            <div className="text-center py-20">
              <Search size={48} className="text-gray-700 mx-auto mb-4" />
              <p className="text-gray-400 text-lg font-bold">No products found</p>
              <p className="text-gray-600 text-sm mt-1">Try adjusting your filters</p>
              <Button onClick={() => { setCategory("all"); setBrand("all"); setSearch(""); setPriceRange([0, 30000]); }}
                className="mt-4 bg-gray-800 hover:bg-gray-700 text-white">
                Clear Filters
              </Button>
            </div>
          ) : (
            <motion.div layout className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
              <AnimatePresence mode="popLayout">
                {products.map((product: any) => (
                  <ProductCard
                    key={product.id}
                    product={product}
                    onSelect={setSelectedProduct}
                    onQuickAdd={handleQuickAdd}
                  />
                ))}
              </AnimatePresence>
            </motion.div>
          )}

          {/* Info strip */}
          <div className="mt-12 grid grid-cols-2 md:grid-cols-4 gap-4">
            {[
              { icon: <Zap size={20} />, title: "Free Shipping", desc: "On orders over $75" },
              { icon: <Shield size={20} />, title: "Secure Checkout", desc: "Powered by Stripe" },
              { icon: <Package size={20} />, title: "Easy Returns", desc: "30-day return policy" },
              { icon: <Tag size={20} />, title: "Promo Codes", desc: "Accepted at checkout" },
            ].map(item => (
              <div key={item.title} className="flex items-center gap-3 bg-gray-900 border border-gray-800 rounded-xl p-4">
                <span className="text-emerald-400">{item.icon}</span>
                <div>
                  <p className="text-sm font-bold text-white">{item.title}</p>
                  <p className="text-xs text-gray-500">{item.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Product Detail Modal */}
      <AnimatePresence>
        {selectedProduct && (
          <ProductModal
            product={selectedProduct}
            onClose={() => setSelectedProduct(null)}
            onAddToCart={handleAddToCart}
          />
        )}
      </AnimatePresence>

      {/* Cart Drawer */}
      <CartDrawer open={cartOpen} onClose={() => setCartOpen(false)} isAuthenticated={isAuthenticated} />
    </div>
  );
}
