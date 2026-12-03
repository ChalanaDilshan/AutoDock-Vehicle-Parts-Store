import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import {
  Wrench,
  Search,
  ShoppingCart,
  Heart,
  LogOut,
  Menu,
  X,
  Car,
  Package,
  Store,
  ShieldCheck,
  User as UserIcon,
} from 'lucide-react';
import { useAuth } from '../../modules/identity/context/AuthContext.js';
import { NotificationBell } from '../../modules/admin-platform/components/NotificationBell.js';
import { StorefrontCategoryBar } from '../../modules/customer-experience/components/StorefrontCategoryBar.js';
import {
  taxonomyApi,
  cartApi,
  CategoryItem,
} from '../../modules/customer-experience/api/customerExperienceApi.js';
import { Button } from './Button.js';

export const Header: React.FC = () => {
  const { user, isAuthenticated, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchCategory, setSearchCategory] = useState('');
  const [categories, setCategories] = useState<CategoryItem[]>([]);
  const [cartCount, setCartCount] = useState<number>(0);

  useEffect(() => {
    setMobileMenuOpen(false);
  }, [location.pathname, location.search]);

  useEffect(() => {
    let mounted = true;
    if (typeof taxonomyApi?.getCategories === 'function') {
      taxonomyApi
        .getCategories()
        .then((res) => {
          if (mounted && res?.success && Array.isArray(res.data)) {
            setCategories(res.data);
          }
        })
        .catch(() => {});
    }
    return () => {
      mounted = false;
    };
  }, []);

  useEffect(() => {
    let mounted = true;
    if (isAuthenticated && typeof cartApi?.get === 'function') {
      cartApi
        .get()
        .then((res) => {
          if (!mounted) return;
          if (res?.success && Array.isArray(res.data?.items)) {
            const totalQty = res.data.items.reduce(
              (sum, item) => sum + Number(item.quantity || 0),
              0
            );
            setCartCount(totalQty);
          }
        })
        .catch(() => {});
    } else {
      setCartCount(0);
    }
    return () => {
      mounted = false;
    };
  }, [isAuthenticated, location.pathname]);

  const handleLogout = () => {
    logout();
    setMobileMenuOpen(false);
    navigate('/login');
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = searchQuery.trim();
    const params = new URLSearchParams();
    if (trimmed) params.set('q', trimmed);
    if (searchCategory) params.set('category', searchCategory);
    const qs = params.toString();
    navigate(qs ? `/products?${qs}` : '/products');
    setMobileMenuOpen(false);
  };

  const role = user?.role;
  const isSeller = isAuthenticated && role === 'SELLER';
  const isAdmin = isAuthenticated && role === 'ADMIN';
  const isCustomer = isAuthenticated && role === 'CUSTOMER';

  const navLinkClass = (active: boolean) =>
    `text-sm font-medium whitespace-nowrap transition-colors ${
      active ? 'text-[#BE123C]' : 'text-slate-700 hover:text-[#BE123C]'
    }`;

  return (
    <header className="sticky top-0 z-40 bg-white border-b border-slate-200 shadow-xs">
      {/* Racing Crimson Announcement Strip */}
      <div className="hidden sm:block bg-[#BE123C] text-white text-xs">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-8 flex items-center justify-between gap-4">
          <div className="flex items-center gap-2.5 truncate">
            <span className="inline-block px-1.5 py-0.5 rounded bg-amber-300 text-slate-950 font-bold text-[10px] tracking-wide shrink-0">
              LKR CHECKOUT
            </span>
            <p className="truncate text-rose-50 font-medium">
              Island-wide spare parts delivery across Sri Lanka from verified local dealers
            </p>
          </div>
          <div className="flex items-center gap-4 shrink-0">
            <span className="text-amber-200 font-medium">Support: +94 11 234 5678</span>
            {isAdmin && (
              <Link
                to="/admin/dashboard"
                className="text-white font-semibold hover:text-amber-200 transition-colors"
              >
                Admin Console &rarr;
              </Link>
            )}
          </div>
        </div>
      </div>

      {/* Main Navigation Row */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-3 lg:gap-5">
        {/* Brand */}
        <Link
          to="/"
          className="inline-flex items-center gap-2.5 shrink-0 focus-visible:outline-none"
        >
          <span className="w-9 h-9 rounded-lg bg-[#E11D30] text-white flex items-center justify-center shrink-0">
            <Wrench className="w-4 h-4" aria-hidden="true" />
          </span>
          <span className="text-lg font-bold tracking-tight leading-none">
            <span className="text-slate-900">AUTO</span>
            <span className="text-[#E11D30]">DOCK</span>
          </span>
        </Link>

        {/* Desktop Unified Category + Keyword Search Bar */}
        <form
          onSubmit={handleSearchSubmit}
          className="hidden md:flex flex-1 max-w-2xl items-center"
        >
          <div className="flex items-center w-full h-11 rounded-lg border border-slate-300 bg-slate-50 focus-within:bg-white focus-within:border-[#E11D30] focus-within:ring-2 focus-within:ring-[#E11D30]/15 transition-colors overflow-hidden">
            {categories.length > 0 && (
              <select
                id="header-search-category"
                name="category"
                aria-label="Search category"
                value={searchCategory}
                onChange={(e) => setSearchCategory(e.target.value)}
                className="hidden xl:block h-full pl-3 pr-2 bg-transparent border-r border-slate-300 text-xs font-medium text-slate-800 focus:outline-none max-w-[132px] truncate"
              >
                <option value="">All Categories</option>
                {categories.map((cat) => (
                  <option key={cat._id || cat.slug} value={cat.slug}>
                    {cat.name}
                  </option>
                ))}
              </select>
            )}

            <div className="relative flex-1 h-full flex items-center min-w-0">
              <Search
                className="w-4 h-4 text-slate-500 absolute left-3 pointer-events-none"
                aria-hidden="true"
              />
              <input
                id="header-search-query"
                name="q"
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search parts or OEM..."
                aria-label="Search parts"
                className="w-full h-full pl-9 pr-3 bg-transparent text-sm text-slate-900 placeholder:text-slate-500 focus:outline-none"
              />
            </div>

            <button
              type="submit"
              className="h-full px-4 bg-[#E11D30] hover:bg-[#BE123C] active:bg-[#9F1239] text-white text-xs font-semibold transition-colors shrink-0"
            >
              Search
            </button>
          </div>
        </form>

        {/* Desktop Primary Navigation */}
        <nav
          aria-label="Primary navigation"
          className="hidden lg:flex items-center gap-5 shrink-0"
        >
          <Link
            to="/products"
            className={navLinkClass(location.pathname.startsWith('/products'))}
          >
            Parts Catalog
          </Link>
          <Link
            to="/garage"
            className={navLinkClass(location.pathname.startsWith('/garage'))}
          >
            My Garage
          </Link>
          {isCustomer && (
            <Link
              to="/orders"
              className={navLinkClass(location.pathname.startsWith('/orders'))}
            >
              My Orders
            </Link>
          )}
          {isSeller && (
            <Link
              to="/seller/dashboard"
              className={navLinkClass(location.pathname.startsWith('/seller'))}
            >
              Seller Portal
            </Link>
          )}
          {!isSeller && !isAdmin && (
            <Link
              to="/seller/register"
              className={navLinkClass(location.pathname.startsWith('/seller'))}
            >
              Sell on AutoDock
            </Link>
          )}
          {isAdmin && (
            <Link
              to="/admin/dashboard"
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-[#0B121F] hover:bg-slate-800 text-white text-xs font-medium whitespace-nowrap transition-colors"
            >
              <ShieldCheck className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Admin Console</span>
            </Link>
          )}
        </nav>

        {/* Right Actions */}
        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          <NotificationBell />

          <Link
            to="/wishlist"
            aria-label="Wishlist"
            title="Saved Wishlist"
            className="hidden sm:inline-flex items-center justify-center w-11 h-11 rounded-lg text-slate-700 hover:text-[#BE123C] hover:bg-slate-100 transition-colors"
          >
            <Heart className="w-4 h-4" aria-hidden="true" />
          </Link>

          <Link
            to="/cart"
            aria-label="Shopping Cart"
            title="Shopping Cart"
            className="relative inline-flex items-center justify-center w-11 h-11 rounded-lg text-slate-700 hover:text-[#BE123C] hover:bg-slate-100 transition-colors"
          >
            <ShoppingCart className="w-4 h-4" aria-hidden="true" />
            {cartCount > 0 && (
              <span className="absolute top-1.5 right-1.5 min-w-[18px] h-[18px] px-1 rounded-full bg-[#E11D30] text-white text-[10px] font-bold flex items-center justify-center tabular-nums">
                {cartCount > 99 ? '99+' : cartCount}
              </span>
            )}
          </Link>

          {isAuthenticated ? (
            <>
              <Link
                to="/account/profile"
                className="hidden sm:inline-flex items-center gap-2 px-2.5 min-h-[44px] rounded-lg border border-slate-200 hover:bg-slate-50 text-xs font-medium text-slate-700 transition-colors max-w-[190px]"
              >
                <span className="w-6 h-6 rounded-full bg-rose-50 text-[#BE123C] flex items-center justify-center font-semibold shrink-0">
                  {(user?.firstName?.[0] || 'U').toUpperCase()}
                </span>
                <span className="truncate">{user?.firstName || 'Account'}</span>
                <span className="text-[10px] font-semibold uppercase text-slate-600 shrink-0">
                  {user?.role}
                </span>
              </Link>
              <button
                type="button"
                onClick={handleLogout}
                aria-label="Sign Out"
                title="Sign Out"
                className="hidden sm:inline-flex items-center justify-center w-11 h-11 rounded-lg text-slate-600 hover:text-rose-700 hover:bg-rose-50 transition-colors"
              >
                <LogOut className="w-4 h-4" aria-hidden="true" />
              </button>
            </>
          ) : (
            <div className="hidden sm:flex items-center gap-2">
              <Link to="/login">
                <Button variant="ghost" size="sm">
                  Sign In
                </Button>
              </Link>
              <Link to="/register">
                <Button variant="primary" size="sm">
                  Register
                </Button>
              </Link>
            </div>
          )}

          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-label="Toggle Navigation Menu"
            aria-expanded={mobileMenuOpen}
            className="lg:hidden inline-flex items-center justify-center w-11 h-11 rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-100 transition-colors"
          >
            {mobileMenuOpen ? (
              <X className="w-4 h-4" aria-hidden="true" />
            ) : (
              <Menu className="w-4 h-4" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      {/* Storefront Category & Mega-Menu Bar (Home & Storefront Pages) */}
      <StorefrontCategoryBar />

      {/* Seller Workspace Quick Bar (Desktop) */}
      {isSeller && (
        <div className="hidden lg:block bg-slate-50 border-t border-slate-200">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-10 flex items-center gap-6 text-xs font-medium text-slate-700 overflow-x-auto">
            <span className="text-slate-600 uppercase tracking-wider font-semibold shrink-0">
              Merchant Tools
            </span>
            <Link to="/seller/products" className="hover:text-[#BE123C] whitespace-nowrap">
              Inventory
            </Link>
            <Link to="/seller/orders" className="hover:text-[#BE123C] whitespace-nowrap">
              Orders
            </Link>
            <Link to="/seller/promotions" className="hover:text-[#BE123C] whitespace-nowrap">
              Promos
            </Link>
            <Link to="/seller/delivery-rates" className="hover:text-[#BE123C] whitespace-nowrap">
              Delivery Rates
            </Link>
            <Link to="/seller/finance" className="hover:text-[#BE123C] whitespace-nowrap">
              Finance &amp; Invoices
            </Link>
            <Link to="/seller/reviews" className="hover:text-[#BE123C] whitespace-nowrap">
              Reviews
            </Link>
          </div>
        </div>
      )}

      {/* Mobile Navigation & Search Drawer */}
      {mobileMenuOpen && (
        <div className="lg:hidden border-t border-slate-200 bg-white px-4 py-4 space-y-4 shadow-md">
          <form onSubmit={handleSearchSubmit} className="flex items-center gap-2 md:hidden">
            <div className="relative flex-1 flex items-center">
              <Search
                className="w-4 h-4 text-slate-500 absolute left-3 pointer-events-none"
                aria-hidden="true"
              />
              <input
                id="mobile-search-query"
                name="q"
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search spare parts, SKU, OEM..."
                aria-label="Mobile search parts"
                className="w-full h-11 pl-9 pr-3 rounded-lg border border-slate-300 bg-white text-sm text-slate-900 placeholder:text-slate-500 focus:border-[#E11D30] focus:ring-2 focus:ring-[#E11D30]/20 focus:outline-none"
              />
            </div>
            <button
              type="submit"
              className="h-11 min-w-[52px] px-4 rounded-lg bg-[#E11D30] hover:bg-[#BE123C] active:bg-[#9F1239] text-white text-xs font-semibold transition-colors shrink-0"
            >
              Go
            </button>
          </form>

          <nav className="grid grid-cols-1 gap-1" aria-label="Mobile navigation">
            <Link
              to="/products"
              className="min-h-[44px] flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm font-medium text-slate-800 hover:bg-slate-100"
            >
              <Package className="w-4 h-4 text-slate-600" aria-hidden="true" />
              <span>Parts Catalog</span>
            </Link>
            <Link
              to="/products?sortBy=NEWEST"
              className="min-h-[44px] flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm font-medium text-slate-800 hover:bg-slate-100"
            >
              <Package className="w-4 h-4 text-[#BE123C]" aria-hidden="true" />
              <span>New Arrivals</span>
            </Link>
            <Link
              to="/garage"
              className="min-h-[44px] flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm font-medium text-slate-800 hover:bg-slate-100"
            >
              <Car className="w-4 h-4 text-slate-600" aria-hidden="true" />
              <span>My Garage</span>
            </Link>
            {isAuthenticated && (
              <Link
                to="/wishlist"
                className="min-h-[44px] flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm font-medium text-slate-800 hover:bg-slate-100"
              >
                <Heart className="w-4 h-4 text-slate-600" aria-hidden="true" />
                <span>Saved Wishlist</span>
              </Link>
            )}
            {isCustomer && (
              <Link
                to="/orders"
                className="min-h-[44px] flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm font-medium text-slate-800 hover:bg-slate-100"
              >
                <Package className="w-4 h-4 text-slate-600" aria-hidden="true" />
                <span>My Orders</span>
              </Link>
            )}
            {isSeller && (
              <>
                <Link
                  to="/seller/dashboard"
                  className="min-h-[44px] flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm font-medium text-[#BE123C] bg-rose-50"
                >
                  <Store className="w-4 h-4" aria-hidden="true" />
                  <span>Seller Portal</span>
                </Link>
                <div className="pl-9 grid grid-cols-2 gap-1 py-1 text-xs font-medium text-slate-700">
                  <Link to="/seller/products" className="min-h-[44px] flex items-center hover:text-slate-900">
                    Inventory
                  </Link>
                  <Link to="/seller/orders" className="min-h-[44px] flex items-center hover:text-slate-900">
                    Orders
                  </Link>
                  <Link to="/seller/promotions" className="min-h-[44px] flex items-center hover:text-slate-900">
                    Promos
                  </Link>
                  <Link to="/seller/finance" className="min-h-[44px] flex items-center hover:text-slate-900">
                    Finance
                  </Link>
                </div>
              </>
            )}
            {!isSeller && !isAdmin && (
              <Link
                to="/seller/register"
                className="min-h-[44px] flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm font-medium text-slate-800 hover:bg-slate-100"
              >
                <Store className="w-4 h-4 text-slate-600" aria-hidden="true" />
                <span>Sell on AutoDock</span>
              </Link>
            )}
            {isAdmin && (
              <Link
                to="/admin/dashboard"
                className="min-h-[44px] flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm font-medium text-white bg-[#0B121F]"
              >
                <ShieldCheck className="w-4 h-4" aria-hidden="true" />
                <span>Admin Console</span>
              </Link>
            )}
          </nav>

          <div className="border-t border-slate-200 pt-3">
            {isAuthenticated ? (
              <div className="flex items-center justify-between gap-3">
                <Link
                  to="/account/profile"
                  className="min-h-[44px] flex items-center gap-2.5 text-sm font-medium text-slate-800"
                >
                  <UserIcon className="w-4 h-4 text-slate-600" aria-hidden="true" />
                  <span>
                    {user?.firstName} {user?.lastName}
                  </span>
                </Link>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="min-h-[44px] inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-rose-200 bg-rose-50 text-rose-700 text-xs font-medium"
                >
                  <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Sign Out</span>
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-2">
                <Link to="/login">
                  <Button variant="outline" size="md" fullWidth>
                    Sign In
                  </Button>
                </Link>
                <Link to="/register">
                  <Button variant="primary" size="md" fullWidth>
                    Register
                  </Button>
                </Link>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  );
};
