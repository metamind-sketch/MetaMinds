import React, { useState, useEffect } from 'react';
import { 
  Search, 
  ShoppingBag, 
  Plus, 
  Minus, 
  X, 
  Lock, 
  CheckCircle2, 
  Sparkles, 
  BookOpen, 
  Coins, 
  BarChart3, 
  Database, 
  Edit3, 
  Trash, 
  Eye, 
  EyeOff, 
  AlertCircle, 
  Check, 
  Tag, 
  FileText, 
  RefreshCw, 
  ArrowRight,
  TrendingUp,
  User,
  Shield,
  Clock,
  Layers,
  ChevronRight,
  Download,
  Key,
  Heart
} from 'lucide-react';
import { Product, ProductType, CartItem, Order, DashboardStats } from './types';
import { BrandLogo } from './components/BrandLogo';
import { AIAssistant } from './components/AIAssistant';
import { CartDrawer } from './components/CartDrawer';
import { CheckoutModal } from './components/CheckoutModal';

export default function App() {
  // Global States
  const [products, setProducts] = useState<Product[]>([]);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [orders, setOrders] = useState<Order[]>([]);
  
  // Like/Favorites and Pagination States
  const [likedProductIds, setLikedProductIds] = useState<string[]>([]);
  const [showLikedOnly, setShowLikedOnly] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  
  // UI Control States
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [activeTab, setActiveTab] = useState<'browse' | 'inventory' | 'orders'>('browse');
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [checkoutSubtotal, setCheckoutSubtotal] = useState(0);
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);
  
  // Inventory Edit/Add States
  const [isProductModalOpen, setIsProductModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [formTitle, setFormTitle] = useState('');
  const [formType, setFormType] = useState<ProductType>('ebook');
  const [formAuthor, setFormAuthor] = useState('');
  const [formPrice, setFormPrice] = useState('');
  const [formImageUrl, setFormImageUrl] = useState('');
  const [formDescription, setFormDescription] = useState('');
  const [formTags, setFormTags] = useState('');
  const [formFileSize, setFormFileSize] = useState('');
  const [formPages, setFormPages] = useState('');
  const [formDuration, setFormDuration] = useState('');
  
  // AI Copilot States for Product Editor
  const [aiKeywords, setAiKeywords] = useState('');
  const [isAiEnhancing, setIsAiEnhancing] = useState(false);
  const [aiSuccessMessage, setAiSuccessMessage] = useState<string | null>(null);
  const [aiErrorMessage, setAiErrorMessage] = useState<string | null>(null);

  // Network Refresh States
  const [isLoading, setIsLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);

  // Load cart and likes from LocalStorage on mount
  useEffect(() => {
    const savedCart = localStorage.getItem('coursezy_cart_v1');
    if (savedCart) {
      try {
        setCart(JSON.parse(savedCart));
      } catch (err) {
        console.error('Failed to parse cart storage:', err);
      }
    }
    const savedLikes = localStorage.getItem('coursezy_likes_v1');
    if (savedLikes) {
      try {
        setLikedProductIds(JSON.parse(savedLikes));
      } catch (err) {
        console.error('Failed to parse likes storage:', err);
      }
    }
    fetchProducts();
    fetchStatsAndOrders();
  }, []);

  // Sync cart with localStorage
  useEffect(() => {
    localStorage.setItem('coursezy_cart_v1', JSON.stringify(cart));
  }, [cart]);

  // Sync likes with localStorage
  useEffect(() => {
    localStorage.setItem('coursezy_likes_v1', JSON.stringify(likedProductIds));
  }, [likedProductIds]);

  // Read backend state from in-memory Server Database
  const fetchProducts = async () => {
    try {
      const response = await fetch('/api/products');
      if (response.ok) {
        const data = await response.json();
        setProducts(data);
      }
    } catch (err) {
      console.error('Error loading products from server:', err);
    } finally {
      setIsLoading(false);
    }
  };

  const fetchStatsAndOrders = async () => {
    try {
      const [statsRes, ordersRes] = await Promise.all([
        fetch('/api/stats'),
        fetch('/api/orders')
      ]);

      if (statsRes.ok) {
        const statsData = await statsRes.json();
        setStats(statsData);
      }
      if (ordersRes.ok) {
        const ordersData = await ordersRes.json();
        setOrders(ordersData);
      }
    } catch (err) {
      console.error('Error fetching dashboard statistical telemetry:', err);
    }
  };

  // Add Item to Cart
  const handleAddToCart = (product: Product) => {
    setCart((prevCart) => {
      const existing = prevCart.find((item) => item.product.id === product.id);
      if (existing) {
        return prevCart.map((item) => 
          item.product.id === product.id 
            ? { ...item, quantity: item.quantity + 1 }
            : item
        );
      }
      return [...prevCart, { product, quantity: 1 }];
    });
    // Open drawer to show immediate success feedback
    setIsCartOpen(true);
  };

  // Toggle Wishlist / Like status
  const toggleLikeProduct = (productId: string) => {
    setLikedProductIds((prev) => {
      if (prev.includes(productId)) {
        return prev.filter((id) => id !== productId);
      } else {
        return [...prev, productId];
      }
    });
  };

  // Update Item Quantity inside the cart
  const handleUpdateCartQty = (productId: string, quantity: number) => {
    if (quantity <= 0) {
      handleRemoveCartItem(productId);
      return;
    }
    setCart((prevCart) =>
      prevCart.map((item) =>
        item.product.id === productId ? { ...item, quantity } : item
      )
    );
  };

  // Remove Item from cart
  const handleRemoveCartItem = (productId: string) => {
    setCart((prevCart) => prevCart.filter((item) => item.product.id !== productId));
  };

  // Trigger server checkout
  const handleOpenCheckout = () => {
    const subtotal = cart.reduce((sum, item) => sum + item.product.price * item.quantity, 0);
    setCheckoutSubtotal(subtotal);
    setIsCartOpen(false);
    setIsCheckoutOpen(true);
  };

  // Successful payment outcome updates
  const handlePaymentSuccess = (confirmedOrder: Order) => {
    // Clear shopping cart
    setCart([]);
    // Update local listing counts & telemetry analytics instantly
    fetchProducts();
    fetchStatsAndOrders();
  };

  // Delete product action (Inventory admin override)
  const handleDeleteProduct = async (id: string) => {
    if (!window.confirm('Are you absolutely sure you want to delete this resource from Coursezy database?')) {
      return;
    }
    setActionLoading(true);
    try {
      const res = await fetch(`/api/products/${id}`, {
        method: 'DELETE',
      });
      if (res.ok) {
        setProducts((prev) => prev.filter((p) => p.id !== id));
        fetchStatsAndOrders();
      }
    } catch (err) {
      console.error('Error deleting product records:', err);
    } finally {
      setActionLoading(false);
    }
  };

  // Toggle internal active/inactive availability status
  const handleToggleProductStatus = async (product: Product) => {
    const updatedStatus = !product.isActive;
    try {
      const res = await fetch(`/api/products/${product.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ isActive: updatedStatus }),
      });
      if (res.ok) {
        // Optimistic refresh
        setProducts((prev) =>
          prev.map((p) => (p.id === product.id ? { ...p, isActive: updatedStatus } : p))
        );
        fetchStatsAndOrders();
      }
    } catch (err) {
      console.error('Error toggling visual shelf status:', err);
    }
  };

  // Trigger visual modal to add a completely new product
  const handleOpenAddModal = () => {
    setEditingProduct(null);
    setFormTitle('');
    setFormType('ebook');
    setFormAuthor('');
    setFormPrice('');
    setFormImageUrl('');
    setFormDescription('');
    setFormTags('');
    setFormFileSize('');
    setFormPages('');
    setFormDuration('');
    setAiKeywords('');
    setAiSuccessMessage(null);
    setAiErrorMessage(null);
    setIsProductModalOpen(true);
  };

  // Trigger visual modal to edit existing product attributes
  const handleOpenEditModal = (product: Product) => {
    setEditingProduct(product);
    setFormTitle(product.title);
    setFormType(product.type);
    setFormAuthor(product.author);
    setFormPrice(product.price.toString());
    setFormImageUrl(product.imageUrl);
    setFormDescription(product.description || '');
    setFormTags(product.tags.join(', '));
    setFormFileSize(product.fileSize || '');
    setFormPages(product.pages?.toString() || '');
    setFormDuration(product.duration || '');
    setAiKeywords('');
    setAiSuccessMessage(null);
    setAiErrorMessage(null);
    setIsProductModalOpen(true);
  };

  // AI Description Coprocessor endpoint fetcher
  const handleGenerateAiDescription = async () => {
    if (!formTitle.trim()) {
      setAiErrorMessage('Product Title is required first for generating specialized content.');
      return;
    }
    setIsAiEnhancing(true);
    setAiErrorMessage(null);
    setAiSuccessMessage(null);

    try {
      const res = await fetch('/api/ai-enhance', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: formTitle,
          type: formType,
          keywords: aiKeywords
        })
      });

      if (!res.ok) throw new Error('Coprocessor call returned exception state.');
      
      const data = await res.json();
      setFormDescription(data.description);
      if (data.tags && Array.isArray(data.tags)) {
        setFormTags(data.tags.join(', '));
      }
      setAiSuccessMessage('AI description and trending tags successfully curated!');
    } catch (err: any) {
      console.error(err);
      setAiErrorMessage('Failed to connect to the AI enhancer. Please make sure GEMINI_API_KEY is configured correctly.');
    } finally {
      setIsAiEnhancing(false);
    }
  };

  // Create or Update Product submission
  const handleSubmitProductForm = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formTitle.trim() || !formAuthor.trim() || !formPrice.trim()) {
      alert('Please fill out all mandatory product properties.');
      return;
    }

    const tagsArray = formTags
      .split(',')
      .map((t) => t.trim())
      .filter((t) => t.length > 0);

    const priceValue = parseFloat(formPrice);
    if (isNaN(priceValue) || priceValue < 0) {
      alert('Price must be a positive decimal number.');
      return;
    }

    // Default fallback decorative images based on product catalog classification if left empty
    let imageUrlValue = formImageUrl.trim();
    if (!imageUrlValue) {
      imageUrlValue = formType === 'ebook'
        ? 'https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?w=500&auto=format&fit=crop&q=60'
        : 'https://images.unsplash.com/photo-1517694712202-14dd9538aa97?w=500&auto=format&fit=crop&q=60';
    }

    const payload = {
      title: formTitle,
      type: formType,
      author: formAuthor,
      price: priceValue,
      imageUrl: imageUrlValue,
      description: formDescription,
      tags: tagsArray.length > 0 ? tagsArray : [formType],
      fileSize: formFileSize || undefined,
      pages: formPages ? parseInt(formPages) : undefined,
      duration: formDuration || undefined,
    };

    setActionLoading(true);
    try {
      if (editingProduct) {
        // PUT Edit
        const res = await fetch(`/api/products/${editingProduct.id}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        });
        if (res.ok) {
          await fetchProducts();
          fetchStatsAndOrders();
          setIsProductModalOpen(false);
        } else {
          alert('Failed to edit product on the backend.');
        }
      } else {
        // POST New
        const res = await fetch('/api/products', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        });
        if (res.ok) {
          await fetchProducts();
          fetchStatsAndOrders();
          setIsProductModalOpen(false);
        } else {
          alert('Failed to save new product on the backend.');
        }
      }
    } catch (err) {
      console.error(err);
      alert('Connection error saving product.');
    } finally {
      setActionLoading(false);
    }
  };

  // Filter items in memory based on Search text input OR Sidebar Categories OR Liked Items
  const filteredProducts = products.filter((product) => {
    // 1. Sidebar collection filter
    if (selectedCategory === 'ebook' && product.type !== 'ebook') return false;
    if (selectedCategory === 'course' && product.type !== 'course') return false;
    if (selectedCategory === 'template' && product.type !== 'template') return false;
    if (selectedCategory === 'bundle' && product.type !== 'bundle') return false;

    // 2. Favorite elements filter (showLikedOnly)
    if (showLikedOnly && !likedProductIds.includes(product.id)) return false;

    // 3. Search query matches
    if (searchQuery.trim() !== '') {
      const normQuery = searchQuery.toLowerCase();
      const matchTitle = product.title.toLowerCase().includes(normQuery);
      const matchAuthor = product.author.toLowerCase().includes(normQuery);
      const matchDesc = (product.description || '').toLowerCase().includes(normQuery);
      const matchTags = product.tags.some((t) => t.toLowerCase().includes(normQuery));
      return matchTitle || matchAuthor || matchDesc || matchTags;
    }

    return true;
  });

  // Calculate Pagination Slices with Maximum 4 Pages limit
  const itemsPerPage = 6;
  const totalPages = Math.min(4, Math.ceil(filteredProducts.length / itemsPerPage));
  const safePage = Math.min(currentPage, Math.max(1, totalPages));
  const paginatedProducts = filteredProducts.slice((safePage - 1) * itemsPerPage, safePage * itemsPerPage);

  // Calculate cart counts
  const totalCartQty = cart.reduce((sum, item) => sum + item.quantity, 0);

  // Active dashboard aggregates
  const activeProductsCount = products.filter((p) => p.isActive).length;
  const inactiveProductsCount = products.filter((p) => !p.isActive).length;

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col font-sans relative antialiased text-slate-800 selection:bg-blue-100 selection:text-blue-900" id="coursezy-app">
      
      {/* HEADER NAVIGATION */}
      <header className="h-20 bg-white border-b border-slate-200 px-4 md:px-8 flex items-center justify-between sticky top-0 z-30 shadow-xs" id="nav-header">
        <div className="flex items-center gap-7">
          <BrandLogo />
          
          {/* Main Display Navigation Options */}
          <nav className="hidden md:flex items-center gap-6 text-sm font-semibold text-slate-600" id="desktop-nav-links">
            <button 
              onClick={() => { setActiveTab('browse'); setSelectedCategory('all'); }}
              className={`hover:text-blue-600 transition-colors py-1 relative ${activeTab === 'browse' ? 'text-blue-600 font-extrabold' : ''}`}
              id="nav-link-browse"
            >
              Browse Shop
              {activeTab === 'browse' && (
                <span className="absolute bottom-[-24px] left-0 right-0 h-0.5 bg-blue-600 rounded-full" />
              )}
            </button>
            <button 
              onClick={() => setActiveTab('inventory')}
              className={`hover:text-blue-600 transition-colors py-1 relative ${activeTab === 'inventory' ? 'text-blue-600 font-extrabold' : ''}`}
              id="nav-link-inventory"
            >
              Inventory Management
              {activeTab === 'inventory' && (
                <span className="absolute bottom-[-24px] left-0 right-0 h-0.5 bg-blue-600 rounded-full" />
              )}
            </button>
            <button 
              onClick={() => setActiveTab('orders')}
              className={`hover:text-blue-600 transition-colors py-1 relative ${activeTab === 'orders' ? 'text-blue-600 font-extrabold' : ''}`}
              id="nav-link-orders"
            >
              Sales Log &amp; Orders
              {activeTab === 'orders' && (
                <span className="absolute bottom-[-24px] left-0 right-0 h-0.5 bg-blue-600 rounded-full" />
              )}
            </button>
          </nav>
        </div>
        
        {/* Middle Search Input (Responsive layout changes: hidden on small devices, visible on desktop) */}
        <div className="hidden md:block flex-1 max-w-sm md:max-w-md mx-4" id="main-search-holder">
          <div className="relative">
            <input 
              type="text" 
              placeholder="Search books, templates, masterclasses..." 
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                // Ensure customer is seeing the filtered catalog when they search
                if (activeTab !== 'browse') setActiveTab('browse');
              }}
              className="w-full bg-slate-100 border-none rounded-full py-2.5 pl-5 pr-11 text-xs md:text-sm text-slate-900 focus:ring-2 focus:ring-blue-500 focus:bg-white focus:outline-none transition-all placeholder-slate-400 font-medium"
              id="main-global-search"
            />
            <div className="absolute right-4 top-3 text-slate-400">
              {searchQuery ? (
                <X 
                  className="w-4 h-4 cursor-pointer hover:text-slate-600" 
                  onClick={() => setSearchQuery('')}
                />
              ) : (
                <Search className="w-4 h-4" />
              )}
            </div>
          </div>
        </div>

        {/* Right Corner Buttons */}
        <div className="flex items-center gap-3 md:gap-5" id="nav-actions-section">
          {/* Wishlist Hearts trigger */}
          <button 
            onClick={() => {
              setActiveTab('browse');
              setShowLikedOnly((prev) => !prev);
              setCurrentPage(1);
            }}
            className={`relative p-2.5 rounded-f animate-fade-in transition-all duration-200 hover:scale-105 active:scale-95 rounded-full border ${
              showLikedOnly 
                ? 'bg-red-50 text-red-600 border-red-200 hover:bg-red-100 shadow-sm' 
                : 'bg-slate-100 hover:bg-slate-200 text-slate-700 border-transparent'
            }`}
            title={showLikedOnly ? "Show All Assets" : "Show Liked Assets"}
            id="wishlist-trigger-icon"
          >
            <Heart className={`w-5 h-5 transition-transform duration-300 ${showLikedOnly ? 'fill-red-500 text-red-550 scale-105' : 'text-slate-600'}`} />
            {likedProductIds.length > 0 && (
              <span 
                className="absolute -top-1.5 -right-1.5 bg-red-600 text-white text-[9px] font-black px-1.5 py-0.5 rounded-full ring-2 ring-white scale-95"
                id="wishlist-badge-count"
              >
                {likedProductIds.length}
              </span>
            )}
          </button>

          {/* Cart Icon trigger */}
          <button 
            onClick={() => setIsCartOpen(true)}
            className="relative bg-slate-100 hover:bg-slate-200 text-slate-700 p-2.5 rounded-full transition-all hover:scale-105 active:scale-95"
            title="Open Shopper Cart"
            id="cart-trigger-icon"
          >
            <ShoppingBag className="w-5 h-5" />
            {totalCartQty > 0 && (
              <span 
                className="absolute -top-1.5 -right-1.5 bg-blue-600 text-white text-[10px] font-black px-1.5 py-0.5 rounded-full ring-2 ring-white animate-bounce"
                id="cart-badge-count"
              >
                {totalCartQty}
              </span>
            )}
          </button>

          {/* Quick Menu switcher for smaller screens */}
          <div className="md:hidden flex items-center" id="mobile-nav-selector">
            <select
              value={activeTab}
              onChange={(e) => setActiveTab(e.target.value as any)}
              className="bg-slate-100 border-none text-xs font-bold text-slate-700 p-2 rounded-lg focus:outline-none"
            >
              <option value="browse">Shop Home</option>
              <option value="inventory">Inventory Hub</option>
              <option value="orders">Orders History</option>
            </select>
          </div>
        </div>
      </header>

      {/* MOBILE INFO HERO NOTIFIER */}
      <div className="bg-gradient-to-r from-blue-700 to-blue-600 text-white px-6 py-4 md:hidden text-center text-xs font-semibold" id="mobile-hero">
        <span>📚 Premium E-Books and Certified Product Dev Templates. Secure Checkout Enabled!</span>
      </div>

      {/* MOBILE INTEGRATED SEARCH BAR */}
      <div className="block md:hidden bg-white border-b border-slate-200 p-3" id="mobile-search-row">
        <div className="relative">
          <input 
            type="text" 
            placeholder="Search books, templates, masterclasses..." 
            value={searchQuery}
            onChange={(e) => {
              setSearchQuery(e.target.value);
              if (activeTab !== 'browse') setActiveTab('browse');
            }}
            className="w-full bg-slate-100 border-none rounded-full py-2.5 pl-4.5 pr-10 text-xs text-slate-900 focus:ring-2 focus:ring-blue-500 focus:bg-white focus:outline-none transition-all placeholder-slate-400 font-medium font-sans animate-fade-in"
            id="mobile-global-search"
          />
          <div className="absolute right-3.5 top-3 text-slate-400">
            {searchQuery ? (
              <X 
                className="w-3.5 h-3.5 cursor-pointer hover:text-slate-600" 
                onClick={() => setSearchQuery('')}
              />
            ) : (
              <Search className="w-3.5 h-3.5" />
            )}
          </div>
        </div>
      </div>

      {/* MAIN LAYOUT WRAPPER */}
      <main className="flex-1 grid grid-cols-12 gap-0 overflow-hidden" id="applet-grid">
        
        {/* SIDEBAR: NAVIGATION / INVENTORY SNAPSHOT / COLLECTION FILTERS */}
        <aside className="col-span-12 lg:col-span-3 bg-white border-b lg:border-b-0 lg:border-r border-slate-200 p-6 md:p-8 flex flex-col space-y-8" id="sidebar-panel">
          
          {/* Section 1: Dynamic Shop Metrics / Quick Stats */}
          <div className="space-y-4" id="inventory-snapshot">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest font-mono">
                Store Dashboard
              </h3>
              <span className="text-[10px] bg-emerald-50 text-emerald-600 font-bold px-2 py-0.5 rounded uppercase font-mono tracking-wider">
                Live
              </span>
            </div>
            
            <div className="grid grid-cols-2 lg:grid-cols-1 gap-3">
              <div 
                onClick={() => { setActiveTab('inventory'); }}
                className="bg-slate-50 hover:bg-slate-100 p-3.5 rounded-2xl border border-slate-150 flex items-center justify-between transition-all cursor-pointer group"
                id="stat-box-active-products"
              >
                <div className="space-y-0.5">
                  <p className="text-xs text-slate-500 font-medium group-hover:text-slate-800">Available Products</p>
                  <p className="text-lg font-black text-slate-900 font-mono">{activeProductsCount}</p>
                </div>
                <Database className="w-5 h-5 text-blue-500 shrink-0" />
              </div>

              <div 
                onClick={() => { setActiveTab('orders'); }}
                className="bg-slate-50 hover:bg-slate-100 p-3.5 rounded-2xl border border-slate-150 flex items-center justify-between transition-all cursor-pointer group"
                id="stat-box-revenue"
              >
                <div className="space-y-0.5">
                  <p className="text-xs text-slate-500 font-medium group-hover:text-slate-800">Total Profit</p>
                  <p className="text-lg font-black text-emerald-600 font-mono">
                    ${stats ? stats.totalRevenue.toFixed(2) : '177.47'}
                  </p>
                </div>
                <Coins className="w-5 h-5 text-emerald-500 shrink-0" />
              </div>
            </div>
          </div>

          {/* Section 2: Store Category Selector (Filters out products in Search or Browse tab) */}
          <div className="space-y-4" id="categories-filter-block">
            <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest font-mono">
              Market Collections
            </h3>
            <div className="flex flex-row lg:flex-col gap-2 overflow-x-auto pb-2 lg:pb-0 scrollbar-none snap-x snap-mandatory" id="sidebar-filters-container">
              {[
                { id: 'all', label: 'All Collections', count: products.length },
                { id: 'ebook', label: 'Digital E-Books', count: products.filter(p => p.type === 'ebook').length },
                { id: 'course', label: 'Video Courses', count: products.filter(p => p.type === 'course').length },
                { id: 'template', label: 'Design & Code Kits', count: products.filter(p => p.type === 'template').length },
                { id: 'bundle', label: 'Product Bundles', count: products.filter(p => p.type === 'bundle').length },
              ].map((cat) => {
                const isActive = selectedCategory === cat.id && activeTab === 'browse';
                return (
                  <button
                    key={cat.id}
                    onClick={() => {
                      setSelectedCategory(cat.id);
                      setActiveTab('browse');
                      setCurrentPage(1);
                      setShowLikedOnly(false);
                    }}
                    className={`flex items-center justify-between gap-3 px-4 py-2.5 rounded-xl text-xs md:text-sm font-semibold transition-all w-fit lg:w-full border shrink-0 snap-start ${
                      isActive 
                        ? 'bg-blue-600 border-blue-600 text-white shadow-md shadow-blue-500/15' 
                        : 'bg-white hover:bg-slate-100 border-slate-200 text-slate-700'
                    }`}
                    id={`filter-btn-${cat.id}`}
                  >
                    <div className="flex items-center gap-2.5">
                      <span className={`w-2 h-2 rounded-full ${isActive ? 'bg-white' : 'bg-slate-300'}`} />
                      <span>{cat.label}</span>
                    </div>
                    <span className={`text-[10px] font-mono font-bold px-1.5 py-0.5 rounded-md ${isActive ? 'bg-blue-700 text-blue-100' : 'bg-slate-100 text-slate-500'}`}>
                      {cat.count}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Section 3: Safe Payment Guarantee / Info Card */}
          <div className="mt-auto hidden lg:block bg-blue-50 p-5 rounded-2xl border border-blue-100 text-center space-y-2.5" id="safe-badge-widget">
            <div className="w-10 h-10 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center mx-auto">
              <Shield className="w-5 h-5" />
            </div>
            <div>
              <h5 className="text-xs font-extrabold text-blue-900 font-sans tracking-tight">Verified Digital Handshake</h5>
              <p className="text-[11px] text-blue-700 leading-snug mt-1 font-medium">
                Downloads and secure license keys generated instantly from protected servers immediately on successful customer checkout.
              </p>
            </div>
          </div>

        </aside>

        {/* MIDDLE PRIMARY CONTENT CONTAINER */}
        <section className="col-span-12 lg:col-span-9 p-5 md:p-8 flex flex-col overflow-y-auto max-h-[calc(100vh-5rem)]" id="main-content-section">
          
          {/* TAB 1: BROWSE SHOP */}
          {activeTab === 'browse' && (
            <div className="space-y-6" id="view-shop-browse">
              {/* Cover Banner */}
              <div className="bg-gradient-to-r from-blue-600 to-indigo-700 text-white p-6 md:p-10 rounded-3xl relative overflow-hidden shadow-sm" id="shop-hero-banner">
                <div className="relative z-10 max-w-lg space-y-3">
                  <span className="bg-white/10 text-white text-[10px] font-bold px-2.5 py-1 rounded-full uppercase tracking-wider font-mono">
                    High Quality Premium Educational Content
                  </span>
                  <h1 className="text-2xl md:text-4xl font-black text-white tracking-tight leading-none font-sans">
                    Accelerate Your Development &amp; Tech Skills
                  </h1>
                  <p className="text-blue-100 text-xs md:text-sm font-medium">
                    Discover hand-crafted developer e-books, premium templates, and elite HD video crash courses ready for instant secure download.
                  </p>
                </div>
                {/* Background decorative vector art */}
                <span className="absolute right-0 bottom-0 text-[180px] font-black text-white/5 font-sans pointer-events-none select-none select-none translate-x-12 translate-y-16">
                  C
                </span>
              </div>

              {/* SPECIAL BACKLINK BUNDLE PROMO SPOTLIGHT */}
              {(selectedCategory === 'all' || selectedCategory === 'bundle') && (
                <div className="bg-gradient-to-br from-amber-50 to-orange-50 border-2 border-orange-300 rounded-3xl p-5 md:p-6 flex flex-col md:flex-row items-center justify-between gap-5 shadow-xs relative overflow-hidden my-2" id="seo-backlink-special-spotlight">
                  {/* Glowing background vector shapes */}
                  <div className="absolute -right-10 -bottom-10 w-44 h-44 bg-orange-200/40 rounded-full blur-2xl pointer-events-none"></div>
                  
                  <div className="space-y-2 flex-1 relative z-10">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="bg-gradient-to-r from-orange-500 to-red-600 text-white text-[9px] font-black px-2.5 py-1 rounded-full uppercase tracking-wider animate-bounce flex items-center gap-1">
                        <Sparkles className="w-2.5 h-2.5" />
                        Best Seller Deal
                      </span>
                      <span className="text-orange-850 text-xs font-bold font-mono uppercase tracking-wider flex items-center gap-1">
                        <TrendingUp className="w-3.5 h-3.5" /> 1,840+ Sold
                      </span>
                    </div>
                    <h3 className="text-slate-900 font-extrabold text-lg md:text-xl tracking-tight leading-tight animate-pulse-subtle">
                      Ultima SEO Backlink &amp; Digital Authority Bundle
                    </h3>
                    <p className="text-slate-600 text-xs leading-relaxed max-w-2xl font-medium">
                      Elevate organic standings with <strong className="text-orange-700 font-bold">150+ permanent guest posting links</strong>, DR50+ authority placements, index blueprints, complete SEO checklist books, and a lifetime link tracker license.
                    </p>
                    <div className="flex flex-wrap gap-1.5 text-[10px] text-slate-500 font-mono pt-1">
                      <span className="bg-orange-100/70 border border-orange-200/50 text-orange-800 px-2.5 py-0.5 rounded-md font-bold">150+ Authority Domains</span>
                      <span className="bg-orange-100/70 border border-orange-200/50 text-orange-800 px-2.5 py-0.5 rounded-md font-bold">Whitehat Manual Sourcing</span>
                      <span className="bg-orange-100/70 border border-orange-200/50 text-orange-800 px-2.5 py-0.5 rounded-md font-bold">Lifetime Domain Update Checking</span>
                    </div>
                  </div>

                  <div className="flex flex-row md:flex-col items-center justify-between md:justify-center gap-3.5 w-full md:w-auto border-t md:border-none border-orange-200/60 pt-4 md:pt-0 shrink-0 relative z-10" id="spotlight-pricing-side">
                    <div className="flex flex-row md:flex-col items-baseline md:items-end gap-1.5">
                      <span className="text-[10px] text-orange-700 font-mono font-bold uppercase tracking-wider hidden md:block">LIMITED TIME (SAVE 85%)</span>
                      <div className="flex items-baseline gap-1.5 font-mono mt-0.5">
                        <span className="text-slate-400 line-through text-xs">$999.00</span>
                        <span className="text-orange-600 text-2xl font-black font-mono">$139.00</span>
                      </div>
                    </div>

                    <button
                      onClick={() => {
                        const findBndl = products.find(p => p.id === 'prod-seo-backlink-bundle');
                        if (findBndl) {
                          handleAddToCart(findBndl);
                        } else {
                          alert('Loading bundle from database...');
                        }
                      }}
                      className="bg-gradient-to-r from-orange-500 to-red-600 hover:from-orange-600 hover:to-red-700 text-white font-extrabold text-xs px-5 py-3 rounded-2xl transition-all shadow-md shadow-orange-600/20 flex items-center justify-center gap-2 hover:scale-[1.03] active:scale-95 shrink-0"
                      id="spotlight-quick-add"
                    >
                      <ShoppingBag className="w-4 h-4 text-orange-100" />
                      <span>Instant Add to Cart</span>
                    </button>
                  </div>
                </div>
              )}

              {/* Browse Catalog Header */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-2 border-b border-slate-200 pb-4" id="catalog-section-header">
                <div>
                  <h2 className="text-xl font-extrabold text-slate-900 tracking-tight flex items-center gap-2">
                    <BookOpen className="w-5 h-5 text-blue-600" />
                    <span>
                      {selectedCategory === 'all' ? 'All Masterclasses & Manuals' : `${selectedCategory.toUpperCase()} Selection`}
                    </span>
                  </h2>
                  <p className="text-slate-500 text-xs font-semibold">
                    Showing {filteredProducts.length} high-validity digital assets {searchQuery ? `matching "${searchQuery}"` : ''}
                  </p>
                </div>

                <div className="flex items-center gap-2.5" id="catalog-header-actions">
                  <button 
                    onClick={handleOpenAddModal}
                    className="bg-blue-600 hover:bg-blue-700 text-white text-xs px-4 py-2.5 rounded-xl font-bold flex items-center gap-1.5 transition-transform active:scale-95 shadow-md shadow-blue-500/10 shrink-0"
                    id="catalog-quick-add-btn"
                  >
                    <Plus className="w-4 h-4" />
                    List Asset
                  </button>
                </div>
              </div>

              {/* Product Grid Area */}
              {isLoading ? (
                <div className="py-20 flex flex-col items-center justify-center space-y-3" id="loading-spinner">
                  <RefreshCw className="w-8 h-8 text-blue-600 animate-spin" />
                  <p className="text-sm text-slate-500 font-mono">Streaming digital asset index...</p>
                </div>
              ) : filteredProducts.length === 0 ? (
                <div className="py-16 text-center space-y-4 max-w-sm mx-auto bg-white border border-slate-200 p-8 rounded-3xl" id="no-products-display">
                  <div className="w-12 h-12 rounded-full bg-slate-50 flex items-center justify-center text-slate-400 mx-auto">
                    <Search className="w-6 h-6" />
                  </div>
                  <div>
                    <h4 className="font-extrabold text-slate-950 text-base">No Matching Digital Products</h4>
                    <p className="text-xs text-slate-500 mt-1 leading-relaxed">
                      We couldn&apos;t locate any digital books, templates, or courses matching your current search parameters.
                    </p>
                  </div>
                  <button
                    onClick={() => { setSearchQuery(''); setSelectedCategory('all'); }}
                    className="bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs px-4 py-2 rounded-xl"
                    id="clear-search-btn"
                  >
                    Reset Active Filters
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6" id="browse-product-grid">
                  {paginatedProducts.map((product) => {
                    const isBook = product.type === 'ebook';
                    const isCourse = product.type === 'course';
                    const isTemplate = product.type === 'template';
                    const isBundle = product.type === 'bundle';
                    const isLiked = likedProductIds.includes(product.id);
                    
                    return (
                      <div 
                        key={product.id} 
                        className={isBundle 
                          ? `bg-white rounded-3xl border-2 border-orange-400/80 shadow-md shadow-orange-500/5 p-4 flex flex-col hover:shadow-xl hover:border-orange-500 transition-all group relative`
                          : `bg-white rounded-3xl border ${product.isActive ? 'border-slate-200' : 'border-slate-150 opacity-70'} p-4 flex flex-col hover:shadow-xl hover:border-slate-300 transition-all group relative`
                        }
                        id={`product-card-${product.id}`}
                      >
                        {/* Top categories badge */}
                        <div className={`absolute top-6 right-6 bg-white/95 backdrop-blur-xs shadow-xs px-2.5 py-1 rounded-lg text-[9px] font-extrabold uppercase tracking-widest z-10 border flex items-center gap-1 ${
                          isBundle ? 'text-orange-600 border-orange-200' : 'text-blue-600 border-slate-100'
                        }`}>
                          {isBundle && <Sparkles className="w-2.5 h-2.5 text-orange-500 animate-pulse" />}
                          <span>{product.type}</span>
                        </div>

                        {/* Image Canvas with Aspect ratio */}
                        <div className="aspect-[4/3] bg-slate-100 rounded-2xl mb-4 overflow-hidden relative" id="card-img-container">
                          <img 
                            src={product.imageUrl} 
                            alt={product.title} 
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300 pointer-events-none select-none"
                            referrerPolicy="no-referrer"
                          />
                          {isBundle && (
                            <div className="absolute top-3 left-3 bg-gradient-to-r from-orange-500 to-red-600 text-white font-mono text-[9px] font-black px-2.5 py-1 rounded-full uppercase tracking-wider shadow-sm flex items-center gap-1 z-10 animate-pulse">
                              <Sparkles className="w-3 h-3 text-orange-200" />
                              <span>MEGA BUNDLE (SAVE 85%)</span>
                            </div>
                          )}
                          {!product.isActive && (
                            <div className="absolute inset-0 bg-slate-900/60 flex items-center justify-center">
                              <span className="text-white text-xs font-mono font-bold tracking-widest bg-slate-950/80 px-3 py-1 rounded">
                                OFFLINE / HIDDEN
                              </span>
                            </div>
                          )}

                          {/* Heart toggle on individual cards */}
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              toggleLikeProduct(product.id);
                            }}
                            className={`absolute bottom-3 right-3 p-2 rounded-full cursor-pointer shadow-md select-none z-10 hover:scale-110 active:scale-90 transition-all duration-200 flex items-center justify-center border ${
                              isLiked 
                                ? 'bg-red-500 border-red-500 text-white hover:bg-red-600' 
                                : 'bg-white/95 border-slate-150 hover:bg-white text-slate-700'
                            }`}
                            title={isLiked ? "Remove from wishlist" : "Add to wishlist"}
                            id={`heart-btn-${product.id}`}
                          >
                            <Heart 
                              className={`w-3.5 h-3.5 ${
                                isLiked 
                                  ? 'fill-white text-white' 
                                  : 'text-slate-600 group-hover:text-red-500'
                              }`} 
                            />
                          </button>
                        </div>

                        {/* Text Info */}
                        <div className="space-y-1.5 flex-1 flex flex-col justify-between" id="card-info-box">
                          <div>
                            <span className="text-[10px] text-slate-400 font-mono font-bold uppercase tracking-wider">{product.author}</span>
                            <h4 className="font-extrabold text-slate-900 text-base leading-tight group-hover:text-blue-600 transition-colors">
                              {product.title}
                            </h4>
                            <p className="text-xs text-slate-500 line-clamp-2 mt-1.5 leading-relaxed font-normal">
                              {product.description}
                            </p>
                          </div>

                          {/* Extra info metadata badges */}
                          <div className="pt-2 flex flex-wrap gap-1" id="card-metadata-tags">
                            {product.fileSize && (
                              <span className="text-[10px] text-slate-500 bg-slate-50 border border-slate-100 font-mono px-2 py-0.5 rounded-md">
                                Size: {product.fileSize}
                              </span>
                            )}
                            {product.pages && (
                              <span className="text-[10px] text-slate-500 bg-slate-50 border border-slate-100 font-mono px-2 py-0.5 rounded-md">
                                Pages: {product.pages}
                              </span>
                            )}
                            {product.duration && (
                              <span className="text-[10px] text-slate-500 bg-slate-50 border border-slate-100 font-mono px-2 py-0.5 rounded-md">
                                Length: {product.duration}
                              </span>
                            )}
                          </div>

                          {/* Action footer */}
                          <div className="pt-4 border-t border-slate-100 mt-4 flex justify-between items-center" id="card-action-bar">
                            <div className="flex flex-col">
                              <span className="text-[10px] text-slate-400 font-mono font-bold uppercase">Price</span>
                              <span className="font-black text-xl text-slate-900 font-mono tracking-tight">
                                ${product.price.toFixed(2)}
                              </span>
                            </div>

                            <div className="flex gap-1.5">
                              {/* Quick Edit in-place button for admins */}
                              <button
                                onClick={() => handleOpenEditModal(product)}
                                className="bg-slate-50 hover:bg-slate-100 border border-slate-200 text-slate-700 p-2 rounded-xl transition-all"
                                title="Quick Edit Item"
                                id="card-edit-trigger"
                              >
                                <Edit3 className="w-4 h-4" />
                              </button>

                              {/* Shop Cart addition tool */}
                              <button 
                                onClick={() => handleAddToCart(product)}
                                className={`p-2.5 rounded-xl border transition-all flex items-center justify-center gap-1.5 text-xs font-bold ${
                                  product.isActive 
                                    ? 'bg-blue-600 hover:bg-blue-700 text-white border-blue-600 hover:shadow-lg hover:shadow-blue-500/10' 
                                    : 'bg-gray-100 text-gray-400 border-gray-200 cursor-not-allowed'
                                }`}
                                disabled={!product.isActive}
                                id="card-add-to-cart-trigger"
                              >
                                <ShoppingBag className="w-4 h-4" />
                                <span>Add to Cart</span>
                              </button>
                            </div>
                          </div>
                        </div>

                      </div>
                    );
                  })}
                </div>
              )}

              {/* PAGINATION CONTROLS (Maximum 4 pages of beautiful high-conversion browse cards) */}
              {!isLoading && totalPages > 1 && (
                <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-8 pb-4 border-t border-slate-200 mt-8" id="catalog-pagination-row">
                  <div className="text-xs text-slate-500 font-medium font-sans">
                    Showing <span className="font-bold text-slate-800">{((safePage - 1) * itemsPerPage) + 1}</span> to{' '}
                    <span className="font-bold text-slate-800">
                      {Math.min(safePage * itemsPerPage, filteredProducts.length)}
                    </span> of{' '}
                    <span className="font-bold text-slate-800">{filteredProducts.length}</span> digital products
                  </div>

                  <div className="flex items-center gap-2" id="pagination-buttons">
                    {/* Previous Button */}
                    <button
                      onClick={() => {
                        if (safePage > 1) {
                          setCurrentPage(safePage - 1);
                          document.getElementById('main-content-section')?.scrollTo({ top: 0, behavior: 'smooth' });
                        }
                      }}
                      disabled={safePage === 1}
                      className={`px-3 py-2 rounded-xl text-xs font-semibold select-none border transition-all flex items-center justify-center gap-1 ${
                        safePage === 1
                          ? 'bg-slate-50 text-slate-350 border-slate-150 cursor-not-allowed opacity-50'
                          : 'bg-white hover:bg-slate-100 text-slate-700 border-slate-200 hover:border-slate-300'
                      }`}
                      id="btn-pagination-prev"
                    >
                      <span>&larr;</span>
                      <span className="hidden sm:inline">Prev</span>
                    </button>

                    {/* Number buttons (Maximum 4 pages standard indices as requested) */}
                    {Array.from({ length: totalPages }, (_, index) => {
                      const pageNum = index + 1;
                      const isCurrent = safePage === pageNum;
                      return (
                        <button
                          key={pageNum}
                          onClick={() => {
                            setCurrentPage(pageNum);
                            document.getElementById('main-content-section')?.scrollTo({ top: 0, behavior: 'smooth' });
                          }}
                          className={`w-9 h-9 rounded-xl text-xs font-bold transition-all ${
                            isCurrent
                              ? 'bg-blue-600 text-white shadow-md shadow-blue-500/20 font-mono'
                              : 'bg-white hover:bg-slate-100 text-slate-700 border border-slate-200 hover:border-slate-300 font-mono'
                          }`}
                          id={`btn-pagination-page-${pageNum}`}
                        >
                          {pageNum}
                        </button>
                      );
                    })}

                    {/* Next Button */}
                    <button
                      onClick={() => {
                        if (safePage < totalPages) {
                          setCurrentPage(safePage + 1);
                          document.getElementById('main-content-section')?.scrollTo({ top: 0, behavior: 'smooth' });
                        }
                      }}
                      disabled={safePage === totalPages}
                      className={`px-3 py-2 rounded-xl text-xs font-semibold select-none border transition-all flex items-center justify-center gap-1 ${
                        safePage === totalPages
                          ? 'bg-slate-50 text-slate-350 border-slate-150 cursor-not-allowed opacity-50'
                          : 'bg-white hover:bg-slate-100 text-slate-700 border-slate-200 hover:border-slate-300'
                      }`}
                      id="btn-pagination-next"
                    >
                      <span className="hidden sm:inline">Next</span>
                      <span>&rarr;</span>
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* TAB 2: INVENTORY HUB MANAGEMENT */}
          {activeTab === 'inventory' && (
            <div className="space-y-6" id="view-inventory">
              
              {/* Header metrics */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200 pb-5" id="inventory-header">
                <div>
                  <h1 className="text-2xl font-black text-slate-900 tracking-tight flex items-center gap-2">
                    <Database className="w-6 h-6 text-blue-600" />
                    <span>Coursezy Inventory &amp; Control Center</span>
                  </h1>
                  <p className="text-slate-500 text-xs font-semibold">
                    Add digital resources, edit operational metadata, configure license downloads, or call Gemini description helpers.
                  </p>
                </div>

                <button 
                  onClick={handleOpenAddModal}
                  className="bg-blue-600 hover:bg-blue-700 text-white text-xs px-5 py-3 rounded-xl font-bold flex items-center justify-center gap-2 shadow-lg shadow-blue-500/15"
                  id="inventory-add-asset-btn"
                >
                  <Plus className="w-4 h-4 text-blue-100" />
                  List New Digital Resource
                </button>
              </div>

              {/* Statistical aggregate blocks */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4" id="inventory-aggregates">
                <div className="bg-white border border-slate-200 p-5 rounded-3xl space-y-1.5">
                  <p className="text-xs text-slate-400 font-bold font-mono tracking-wider uppercase">Catalog Balance</p>
                  <div className="flex items-center justify-between">
                    <span className="text-2xl font-black text-slate-900 font-mono">{products.length} Items</span>
                    <span className="text-xs bg-slate-100 text-slate-600 px-2.5 py-0.5 rounded-lg font-bold font-mono">Total List</span>
                  </div>
                </div>

                <div className="bg-white border border-slate-200 p-5 rounded-3xl space-y-1.5">
                  <p className="text-xs text-slate-400 font-bold font-mono tracking-wider uppercase">Active Live Shelf</p>
                  <div className="flex items-center justify-between">
                    <span className="text-2xl font-black text-blue-600 font-mono">{activeProductsCount} Items</span>
                    <span className="text-xs bg-blue-50 text-blue-600 px-2.5 py-0.5 rounded-lg font-bold font-mono">Live Shop</span>
                  </div>
                </div>

                <div className="bg-white border border-slate-200 p-5 rounded-3xl space-y-1.5">
                  <p className="text-xs text-slate-400 font-bold font-mono tracking-wider uppercase">Unavailable Offline</p>
                  <div className="flex items-center justify-between">
                    <span className="text-2xl font-black text-slate-600 font-mono">{inactiveProductsCount} Items</span>
                    <span className="text-xs bg-slate-100 text-slate-500 px-2.5 py-0.5 rounded-lg font-bold font-mono">Hidden</span>
                  </div>
                </div>

                <div className="bg-white border border-slate-200 p-5 rounded-3xl space-y-1.5">
                  <p className="text-xs text-slate-400 font-bold font-mono tracking-wider uppercase font-mono">Simulated Downloads</p>
                  <div className="flex items-center justify-between">
                    <span className="text-2xl font-black text-emerald-600 font-mono">
                      {products.reduce((acc, p) => acc + p.salesCount, 0)} Units
                    </span>
                    <span className="text-xs bg-emerald-50 text-emerald-600 px-2.5 py-0.5 rounded-lg font-bold font-mono">Delivered</span>
                  </div>
                </div>
              </div>

              {/* Data Table Panel */}
              <div className="bg-white rounded-3xl border border-slate-200 overflow-hidden" id="inventory-table-panel">
                <div className="p-5 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-slate-50/50">
                  <h3 className="font-extrabold text-slate-900 text-sm font-mono tracking-wide">
                    Live Database Listing Records
                  </h3>
                  <p className="text-xs text-slate-400 font-mono">
                    Updated: Just Now ({new Date().toISOString().substring(11, 16)} UTC)
                  </p>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse" id="inventory-asset-table">
                    <thead>
                      <tr className="border-b border-slate-200 bg-slate-50/70 text-[10px] text-slate-400 font-black tracking-widest uppercase font-mono">
                        <th className="py-3 px-5">Media Title / Author</th>
                        <th className="py-3 px-4">Classification</th>
                        <th className="py-3 px-4">Base Cost</th>
                        <th className="py-3 px-4">Downloads Log</th>
                        <th className="py-3 px-4">Shelf Visibility</th>
                        <th className="py-3 px-5 text-right">Database Controls</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-150 text-xs text-slate-700">
                      {products.map((p) => (
                        <tr key={p.id} className="hover:bg-slate-50/50 group transition-all">
                          {/* Image & Title block */}
                          <td className="py-3 px-5">
                            <div className="flex items-center gap-3">
                              <div className="w-10 h-10 rounded-lg overflow-hidden border border-slate-200 bg-slate-100 shrink-0">
                                <img src={p.imageUrl} alt={p.title} className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                              </div>
                              <div className="min-w-0">
                                <p className="font-bold text-slate-900 truncate max-w-xs">{p.title}</p>
                                <p className="text-[10px] text-slate-400 font-medium truncate max-w-xs">{p.author}</p>
                              </div>
                            </div>
                          </td>

                          {/* Classification */}
                          <td className="py-3 px-4">
                            <span className="bg-slate-100 text-slate-600 px-2 py-0.5 rounded font-mono text-[10px] uppercase font-bold tracking-wider">
                              {p.type}
                            </span>
                          </td>

                          {/* Cost */}
                          <td className="py-3 px-4">
                            <span className="font-mono font-bold text-slate-900">${p.price.toFixed(2)}</span>
                          </td>

                          {/* Downloads count */}
                          <td className="py-3 px-4">
                            <span className="font-mono bg-blue-50 text-blue-700 px-2 py-0.5 rounded font-extrabold text-[10px]">
                              {p.salesCount} purchases
                            </span>
                          </td>

                          {/* Shelf Visibility toggles */}
                          <td className="py-3 px-4">
                            <button
                              onClick={() => handleToggleProductStatus(p)}
                              className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-bold transition-all ${
                                p.isActive 
                                  ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' 
                                  : 'bg-amber-50 text-amber-700 border border-amber-200'
                              }`}
                              title="Click to toggle availability in search / store"
                            >
                              {p.isActive ? (
                                <>
                                  <Eye className="w-3.5 h-3.5" />
                                  <span>Active Show</span>
                                </>
                              ) : (
                                <>
                                  <EyeOff className="w-3.5 h-3.5" />
                                  <span>Hidden (draft)</span>
                                </>
                              )}
                            </button>
                          </td>

                          {/* Action controls */}
                          <td className="py-3 px-5 text-right">
                            <div className="flex items-center justify-end gap-1.5">
                              <button
                                onClick={() => handleOpenEditModal(p)}
                                className="bg-slate-50 hover:bg-slate-100 text-slate-700 p-2 rounded-lg border border-slate-200 transition-colors"
                                title="Edit Asset Properties"
                              >
                                <Edit3 className="w-4 h-4" />
                              </button>
                              <button
                                onClick={() => handleDeleteProduct(p.id)}
                                className="bg-slate-50 hover:bg-rose-50 text-rose-600 p-2 rounded-lg border border-slate-200 hover:border-rose-200 transition-colors"
                                title="Delete Asset"
                              >
                                <Trash className="w-4 h-4" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

            </div>
          )}

          {/* TAB 3: CUSTOMER ORDERS AND COMPLETED SALES LOGGER */}
          {activeTab === 'orders' && (
            <div className="space-y-6" id="view-orders">
              
              {/* Header metrics */}
              <div className="border-b border-slate-200 pb-5" id="orders-header">
                <h1 className="text-2xl font-black text-slate-900 tracking-tight flex items-center gap-2">
                  <BarChart3 className="w-6 h-6 text-blue-600" />
                  <span>Interactive sales tracking &amp; checkout logs</span>
                </h1>
                <p className="text-slate-500 text-xs font-semibold">
                  Track authenticated client purchases, generated digital product licenses, offline asset download tokens and ledger performance.
                </p>
              </div>

              {/* Sales historical performance visual chart mockup */}
              <div className="bg-white border border-slate-200 p-6 rounded-3xl" id="orders-chart-pane">
                <div className="flex items-center justify-between mb-6">
                  <div>
                    <h3 className="font-bold text-slate-900 text-sm">Coursezy Performance Curve</h3>
                    <p className="text-[11px] text-slate-400">Ledger dynamic aggregate sales by transaction date</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="w-3 h-3 rounded-full bg-blue-600"></span>
                    <span className="text-xs font-mono font-bold text-slate-700">Gross Sales Value ($USD)</span>
                  </div>
                </div>

                {/* SVG Area Chart custom responsive implementation */}
                <div className="h-56 relative w-full pt-4" id="custom-performance-chart">
                  <div className="absolute inset-x-0 bottom-6 top-0 flex flex-col justify-between pointer-events-none">
                    <div className="border-b border-dashed border-slate-100 w-full h-px"></div>
                    <div className="border-b border-dashed border-slate-100 w-full h-px"></div>
                    <div className="border-b border-dashed border-slate-100 w-full h-px"></div>
                    <div className="border-b border-dashed border-slate-100 w-full h-px"></div>
                  </div>

                  {/* SVG paths representing timeline values */}
                  <div className="absolute inset-0 pb-6 flex items-end">
                    <svg className="w-full h-full overflow-visible" id="chart-svg-element">
                      <defs>
                        <linearGradient id="chartGlow" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="0%" stopColor="#2563eb" stopOpacity="0.25" />
                          <stop offset="100%" stopColor="#2563eb" stopOpacity="0.0" />
                        </linearGradient>
                      </defs>
                      
                      {/* Area polygon */}
                      <path 
                        d="M 0 160 L 150 145 L 300 120 L 450 85 L 600 45 L 750 20 L 900 15 L 900 180 L 0 180 Z" 
                        fill="url(#chartGlow)"
                        className="transition-all duration-500"
                      />
                      
                      {/* Line vector */}
                      <path 
                        d="M 0 160 Q 75 150 150 145 T 300 120 T 450 85 T 600 45 T 750 20 T 900 15" 
                        fill="none" 
                        stroke="#2563eb" 
                        strokeWidth="3.5"
                        strokeLinecap="round"
                        className="transition-all duration-500"
                      />

                      {/* Interactive key data point pins */}
                      <circle cx="150" cy="145" r="5" fill="#2563eb" stroke="#ffffff" strokeWidth="2" />
                      <circle cx="300" cy="120" r="5" fill="#2563eb" stroke="#ffffff" strokeWidth="2" />
                      <circle cx="450" cy="85" r="5" fill="#2563eb" stroke="#ffffff" strokeWidth="2" />
                      <circle cx="600" cy="45" r="5" fill="#2563eb" stroke="#ffffff" strokeWidth="2" />
                      <circle cx="750" cy="20" r="5" fill="#2563eb" stroke="#ffffff" strokeWidth="2" />
                    </svg>
                  </div>

                  {/* Timeline labels */}
                  <div className="absolute inset-x-0 bottom-0 h-6 flex justify-between text-[10px] text-slate-400 font-mono border-t border-slate-100 pt-1.5">
                    <span>May 20</span>
                    <span>May 21</span>
                    <span>May 22</span>
                    <span>May 23</span>
                    <span>May 24</span>
                    <span>May 25</span>
                    <span>May 26 (Today)</span>
                  </div>
                </div>
              </div>

              {/* Detailed Invoice Logs */}
              <div className="space-y-4" id="invoice-records-list">
                <h3 className="font-extrabold text-slate-900 text-sm font-sans">
                  Completed Client Transactions Ledger ({orders.length})
                </h3>

                {orders.length === 0 ? (
                  <div className="bg-white border border-slate-200 p-8 text-center rounded-3xl text-sm text-slate-500">
                    No verified customer checkouts logged in database yet.
                  </div>
                ) : (
                  <div className="space-y-3" id="orders-list">
                    {orders.slice().reverse().map((order) => (
                      <div 
                        key={order.id}
                        className="bg-white rounded-2xl border border-slate-200 p-5 flex flex-col md:flex-row md:items-center justify-between gap-4 hover:shadow-xs transition-shadow"
                        id={`order-invoice-${order.id}`}
                      >
                        <div className="space-y-2">
                          <div className="flex items-center gap-2.5">
                            <span className="font-mono bg-blue-50 text-blue-800 text-[11px] font-black px-2 py-0.5 rounded-md">
                              {order.id}
                            </span>
                            <span className="text-xs text-slate-400 font-mono font-medium">
                              {new Date(order.createdAt).toLocaleString()}
                            </span>
                          </div>

                          <div className="flex items-center gap-1.5 text-slate-800 text-xs">
                            <User className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                            <span className="font-bold">{order.customerName}</span>
                            <span className="text-slate-400">({order.customerEmail})</span>
                          </div>

                          {/* Line items listed here */}
                          <div className="flex flex-wrap gap-2 pt-1">
                            {order.items.map((lineItem, idx) => (
                              <span 
                                key={idx} 
                                className="bg-slate-50 border border-slate-100 text-slate-600 px-2.5 py-1 rounded-xl text-[10px] font-semibold flex items-center gap-1"
                              >
                                <span className="bg-slate-200 text-slate-700 px-1.5 py-0.2 rounded font-mono">
                                  {lineItem.quantity}x
                                </span>
                                <span>{lineItem.title}</span>
                              </span>
                            ))}
                          </div>
                        </div>

                        {/* Financial Ledger outcomes block */}
                        <div className="flex items-center md:flex-col justify-between md:items-end gap-1.5 border-t md:border-none pt-3 md:pt-0 shrink-0">
                          <span className="text-[10px] text-slate-400 uppercase tracking-widest font-mono">Ledger Value</span>
                          <span className="font-black text-slate-900 font-mono text-base md:text-lg">
                            ${order.totalAmount.toFixed(2)}
                          </span>
                          <span className="text-[10px] bg-emerald-50 text-emerald-600 px-2.5 py-0.5 rounded-full font-bold font-mono uppercase">
                            SIMULATED APPROVED
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

            </div>
          )}

        </section>
      </main>

      {/* FOOTER METRICS AND SECURITY ASSURANCES */}
      <footer className="h-16 bg-white border-t border-slate-200 px-6 md:px-10 flex items-center justify-between z-20" id="footer-seal">
        <div className="flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
          <span className="text-[10px] uppercase font-mono font-bold text-slate-400 tracking-widest">
            Coursezy Secure App Engine Live
          </span>
        </div>
        <div className="flex gap-4 text-[10px] font-black text-slate-400 uppercase tracking-widest font-mono shrink-0">
          <span>Stripe Gateway Secure</span>
          <span className="hidden select-none sm:inline">|</span>
          <span>Dual TLS handshake</span>
        </div>
      </footer>

      {/* SHOPPING CART OVERLAY DRAWER */}
      <CartDrawer 
        isOpen={isCartOpen}
        cart={cart}
        onClose={() => setIsCartOpen(false)}
        onUpdateQty={handleUpdateCartQty}
        onRemoveItem={handleRemoveCartItem}
        onCheckout={handleOpenCheckout}
      />

      {/* SECURE PAYMENT SUBMISSION MODAL */}
      {isCheckoutOpen && (
        <CheckoutModal 
          cart={cart}
          subtotal={checkoutSubtotal}
          onClose={() => setIsCheckoutOpen(false)}
          onSuccess={(order) => {
            handlePaymentSuccess(order);
          }}
        />
      )}

      {/* DYNAMIC PRODUCT BUILDER MODAL (ADD & EDIT WITH GEMINI COPILOT DECORATORS) */}
      {isProductModalOpen && (
        <div className="fixed inset-0 bg-gray-900/80 backdrop-blur-xs flex items-center justify-center p-4 z-50 font-sans cursor-default animate-in fade-in" id="inventory-modal-parent">
          <div className="bg-white rounded-3xl shadow-2xl border border-gray-100 max-w-2xl w-full max-h-[90vh] overflow-hidden flex flex-col animate-in zoom-in-95" id="inventory-modal">
            
            {/* Modal Header */}
            <div className="p-5 border-b border-gray-100 flex items-center justify-between bg-slate-50/60" id="inv-modal-header">
              <div>
                <h3 className="font-black text-slate-900 text-lg">
                  {editingProduct ? 'Modify Asset Variables' : 'Launch New Digital Asset'}
                </h3>
                <p className="text-xs text-slate-500 font-semibold mt-0.5">
                  Type specifications in standard fields, or call the integrated Gemini generator below.
                </p>
              </div>
              <button 
                onClick={() => setIsProductModalOpen(false)}
                className="text-gray-400 hover:text-gray-600 hover:bg-white p-2 rounded-full transition-colors border border-transparent hover:border-gray-150"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Form Container */}
            <form onSubmit={handleSubmitProductForm} className="flex-1 overflow-y-auto p-6 md:p-8 space-y-6" id="inv-modal-form">
              
              {/* Top classification */}
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="block text-xs font-bold text-slate-500 font-mono tracking-wider uppercase">Asset Type</label>
                  <select
                    value={formType}
                    onChange={(e) => setFormType(e.target.value as ProductType)}
                    className="w-full bg-slate-50 border border-slate-200 text-slate-800 text-xs md:text-sm px-3.5 py-2.5 rounded-xl font-medium focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white"
                    required
                  >
                    <option value="ebook">Digital Book (EPUB/PDF)</option>
                    <option value="course">Video Masterclass (HD)</option>
                    <option value="template">Web Template (Source Code ZIP)</option>
                    <option value="bundle">Full Pack Bundle</option>
                  </select>
                </div>

                <div className="space-y-1.5 col-span-1">
                  <label className="block text-xs font-bold text-slate-500 font-mono tracking-wider uppercase">Price (USD)</label>
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    placeholder="24.99"
                    value={formPrice}
                    onChange={(e) => setFormPrice(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 text-slate-800 text-xs md:text-sm px-3.5 py-2.5 rounded-xl font-mono focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white text-left font-bold"
                    required
                  />
                </div>
              </div>

              {/* Title & Author */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="block text-xs font-bold text-slate-500 font-mono tracking-wider uppercase">Asset Title</label>
                  <input
                    type="text"
                    placeholder="e.g. Master TypeScript Clean Code"
                    value={formTitle}
                    onChange={(e) => setFormTitle(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 text-slate-800 text-xs md:text-sm px-3.5 py-2.5 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white"
                    required
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="block text-xs font-bold text-slate-500 font-mono tracking-wider uppercase">Creator Author Name</label>
                  <input
                    type="text"
                    placeholder="e.g. Dr. Jane Doe"
                    value={formAuthor}
                    onChange={(e) => setFormAuthor(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 text-slate-800 text-xs md:text-sm px-3.5 py-2.5 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white"
                    required
                  />
                </div>
              </div>

              {/* Graphic Cover image & Size */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="block text-xs font-bold text-slate-500 font-mono tracking-wider uppercase">Cover Graphic Image URL (optional)</label>
                  <input
                    type="url"
                    placeholder="https://images.unsplash.com/..."
                    value={formImageUrl}
                    onChange={(e) => setFormImageUrl(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 text-slate-800 text-xs md:text-sm px-3.5 py-2.5 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white font-mono"
                  />
                </div>

                {/* Sub classification variables depends on selected Type */}
                {formType === 'ebook' ? (
                  <div className="grid grid-cols-2 gap-2">
                    <div className="space-y-1.5">
                      <label className="block text-[10px] font-bold text-slate-500 font-mono tracking-widest uppercase">File Size</label>
                      <input
                        type="text"
                        placeholder="e.g. 4.9 Megabytes"
                        value={formFileSize}
                        onChange={(e) => setFormFileSize(e.target.value)}
                        className="w-full bg-slate-50 border border-slate-200 text-slate-800 text-xs px-3 py-2.5 rounded-xl focus:ring-2 focus:ring-blue-500"
                      />
                    </div>
                    <div className="space-y-1.5">
                      <label className="block text-[10px] font-bold text-slate-500 font-mono tracking-widest uppercase">Page Count</label>
                      <input
                        type="number"
                        placeholder="e.g. 290"
                        value={formPages}
                        onChange={(e) => setFormPages(e.target.value)}
                        className="w-full bg-slate-50 border border-slate-200 text-slate-800 text-xs px-3 py-2.5 rounded-xl font-mono"
                      />
                    </div>
                  </div>
                ) : (
                  <div className="grid grid-cols-2 gap-2">
                    <div className="space-y-1.5">
                      <label className="block text-[10px] font-bold text-slate-500 font-mono tracking-widest uppercase">Size/Duration</label>
                      <input
                        type="text"
                        placeholder={formType === 'course' ? 'e.g. 15.5 Hours HD' : 'e.g. 2.1 MB ZIP'}
                        value={formType === 'course' ? formDuration : formFileSize}
                        onChange={(e) => formType === 'course' ? setFormDuration(e.target.value) : setFormFileSize(e.target.value)}
                        className="w-full bg-slate-50 border border-slate-200 text-slate-800 text-xs px-3 py-2.5 rounded-xl focus:ring-2"
                      />
                    </div>
                    <div className="space-y-1.5 opacity-50 select-none">
                      <label className="block text-[10px] font-bold text-slate-500 font-mono tracking-widest uppercase">License Model</label>
                      <input
                        type="text"
                        value="Lifetime Single"
                        disabled
                        className="w-full bg-gray-100 border border-slate-200 text-slate-400 text-xs px-3 py-2.5 rounded-xl text-center"
                      />
                    </div>
                  </div>
                )}
              </div>

              {/* GEMINI AI ASSISTED DESCRIPTION WRITER */}
              <div className="p-4 bg-blue-50 rounded-2xl border border-blue-150 space-y-3.5" id="ai-generator-panel">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Sparkles className="w-5 h-5 text-blue-600 animate-pulse" />
                    <span className="font-extrabold text-blue-900 text-xs font-sans">AI Marketing Copywriter (Gemini powered)</span>
                  </div>
                  <span className="text-[9px] bg-blue-100 text-blue-800 font-mono font-bold uppercase tracking-wider px-2 py-0.5 rounded">
                    Zero latency proxy
                  </span>
                </div>

                <p className="text-[11px] text-blue-700 font-medium select-none">
                  Not sure how to write a high-converting digital product description? Type some quick keywords below. Coursezy AI will structure beautiful copy and associate trending tags instantly on server!
                </p>

                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    placeholder="e.g. state management, clean architecture, junior developers, typescript tips"
                    value={aiKeywords}
                    onChange={(e) => setAiKeywords(e.target.value)}
                    className="flex-1 bg-white border border-blue-200 text-slate-800 text-xs px-3 py-2 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500"
                    id="ai-keywords-input"
                  />
                  <button
                    type="button"
                    onClick={handleGenerateAiDescription}
                    disabled={isAiEnhancing || !formTitle}
                    className="bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold px-4 py-2 rounded-xl transition-all disabled:opacity-50 inline-flex items-center gap-1.5 shrink-0 shadow-sm"
                    id="ai-generate-description-btn"
                  >
                    {isAiEnhancing ? (
                      <>
                        <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                        Analyzing...
                      </>
                    ) : (
                      <>
                        <Sparkles className="w-3.5 h-3.5" />
                        Enhance Copy
                      </>
                    )}
                  </button>
                </div>

                {aiSuccessMessage && (
                  <p className="text-[10px] text-medium text-emerald-700 font-mono flex items-center gap-1">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                    {aiSuccessMessage}
                  </p>
                )}
                {aiErrorMessage && (
                  <p className="text-[10px] text-medium text-rose-700 font-mono flex items-center gap-1">
                    <AlertCircle className="w-3.5 h-3.5 text-rose-600 shrink-0" />
                    {aiErrorMessage}
                  </p>
                )}
              </div>

              {/* Standard text description input & Tags fields */}
              <div className="space-y-4">
                <div className="space-y-1.5">
                  <label className="block text-xs font-bold text-slate-500 font-mono tracking-wider uppercase">Marketing Description</label>
                  <textarea
                    rows={3}
                    placeholder="Type persuasive copy or use the Gemini AI coprocessor tool above."
                    value={formDescription}
                    onChange={(e) => setFormDescription(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 text-slate-800 text-xs md:text-sm px-3.5 py-2.5 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white"
                    required
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="block text-xs font-bold text-slate-500 font-mono tracking-wider uppercase">Search Tags (comma separated)</label>
                  <input
                    type="text"
                    placeholder="e.g. Programming, Advanced Types, Guide, PDF"
                    value={formTags}
                    onChange={(e) => setFormTags(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 text-slate-800 text-xs md:text-sm px-3.5 py-2.5 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white font-mono"
                  />
                  <p className="text-[10px] text-slate-400 font-medium">Associated keywords help customer navigation filters find products quickly.</p>
                </div>
              </div>

              {/* Submission panel controls */}
              <div className="pt-5 border-t border-slate-100 flex justify-end gap-3" id="inv-modal-footer">
                <button
                  type="button"
                  onClick={() => setIsProductModalOpen(false)}
                  disabled={actionLoading}
                  className="bg-slate-100 hover:bg-slate-200 text-slate-600 text-xs px-4.5 py-2.5 rounded-xl font-bold transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={actionLoading}
                  className="bg-blue-600 hover:bg-blue-700 text-white text-xs px-5 py-2.5 rounded-xl font-bold transition-transform active:scale-95 disabled:opacity-50 inline-flex items-center gap-1.5"
                  id="inv-modal-submit-btn"
                >
                  {actionLoading ? (
                    <>
                      <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                      Commiting database line...
                    </>
                  ) : (
                    <>
                      <Check className="w-4 h-4" />
                      Save Product Record
                    </>
                  )}
                </button>
              </div>

            </form>
          </div>
        </div>
      )}

      {/* FLOATING CHAT AI ASSISTANT FOR INTERACTIVE SHOP建议 */}
      <AIAssistant />

    </div>
  );
}
