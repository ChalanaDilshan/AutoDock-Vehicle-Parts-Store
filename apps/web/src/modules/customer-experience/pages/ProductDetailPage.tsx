import React, { useState, useEffect, useRef } from 'react';
import { useParams, Link, useLocation, useNavigate } from 'react-router-dom';
import {
  ChevronRight,
  Star,
  CheckCircle2,
  MessageSquare,
  Truck,
  ShieldCheck,
  RotateCcw,
  Car,
} from 'lucide-react';
import {
  productsApi,
  garageApi,
  cartApi,
  wishlistApi,
  ProductItem,
  ProductReview,
  GarageVehicle,
  CompatibilityCheckResult,
} from '../api/customerExperienceApi.js';
import { ProductImageGallery } from '../components/ProductImageGallery.js';
import { FitmentAlertBanner } from '../components/FitmentAlertBanner.js';
import { SpecsTable } from '../components/SpecsTable.js';
import { AddToCartBox } from '../components/AddToCartBox.js';
import { WriteReviewModal } from '../components/WriteReviewModal.js';
import { ProductCard } from '../components/ProductCard.js';
import { useAuth } from '../../identity/context/AuthContext.js';
import { buildAuthPathWithNext } from '../../identity/utils/navigation.js';
import { Alert, Button, Select } from '../../../shared/components/index.js';

type DetailTabKey = 'description' | 'details' | 'shipping' | 'fitment';

const DETAIL_TABS: Array<{ key: DetailTabKey; label: string }> = [
  { key: 'description', label: 'Description' },
  { key: 'details', label: 'Product Details' },
  { key: 'shipping', label: 'Delivery & Payment' },
  { key: 'fitment', label: 'Vehicle Fitment' },
];

export const ProductDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const location = useLocation();
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([]);

  const [product, setProduct] = useState<ProductItem | null>(null);
  const [reviews, setReviews] = useState<ProductReview[]>([]);
  const [recommendations, setRecommendations] = useState<ProductItem[]>([]);
  const [garageVehicles, setGarageVehicles] = useState<GarageVehicle[]>([]);
  const [selectedVehicleId, setSelectedVehicleId] = useState<string>('');
  const [fitmentResult, setFitmentResult] = useState<CompatibilityCheckResult | null>(null);

  const [activeTab, setActiveTab] = useState<DetailTabKey>('description');
  const [isWishlisted, setIsWishlisted] = useState(false);
  const [relatedWishlistIds, setRelatedWishlistIds] = useState<Set<string>>(new Set());
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [isReviewModalOpen, setIsReviewModalOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3500);
  };

  const loadProductData = async () => {
    if (!id) return;
    setIsLoading(true);
    setErrorMessage(null);
    try {
      const [prodRes, revRes, recRes] = await Promise.all([
        productsApi.getById(id),
        productsApi.getReviews(id, { limit: 10 }),
        productsApi.getRecommendations({ productId: id, limit: 5 }),
      ]);

      if (prodRes.success && prodRes.data) setProduct(prodRes.data);
      if (revRes.success && revRes.data) setReviews(revRes.data.items || []);
      if (recRes.success && Array.isArray(recRes.data)) setRecommendations(recRes.data);
    } catch (err: any) {
      setErrorMessage(err?.message || 'Unable to load product details.');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    setActiveTab('description');
    loadProductData();
  }, [id]);

  useEffect(() => {
    if (!isAuthenticated) return;
    garageApi
      .getVehicles()
      .then((res) => {
        if (res.success && res.data?.vehicles?.length) {
          setGarageVehicles(res.data.vehicles);
          const def = res.data.vehicles.find((v) => v.isDefault) || res.data.vehicles[0];
          setSelectedVehicleId(def._id);
        }
      })
      .catch(() => {});
  }, [isAuthenticated]);

  const activeVehicle = garageVehicles.find((v) => v._id === selectedVehicleId);

  useEffect(() => {
    if (!id || !activeVehicle || product?.isUniversalFit) {
      setFitmentResult(null);
      return;
    }
    productsApi
      .checkFitment(id, {
        make: activeVehicle.make,
        model: activeVehicle.model,
        year: activeVehicle.year,
      })
      .then((res) => {
        if (res.success && res.data) setFitmentResult(res.data);
      })
      .catch(() => setFitmentResult(null));
  }, [id, activeVehicle, product?.isUniversalFit]);

  const redirectGuestToLogin = () => {
    navigate(buildAuthPathWithNext('/login', `${location.pathname}${location.search}`));
  };

  const handleAddToCart = async (quantity: number) => {
    if (!product) return;
    if (!isAuthenticated) {
      redirectGuestToLogin();
      return;
    }
    await cartApi.addItem({ productId: product._id, quantity });
  };

  const handleToggleWishlist = async () => {
    if (!product) return;
    if (!isAuthenticated) {
      redirectGuestToLogin();
      return;
    }
    if (isWishlisted) {
      await wishlistApi.removeItem(product._id);
      setIsWishlisted(false);
      showToast('Removed from your wishlist.');
    } else {
      await wishlistApi.addItem(product._id);
      setIsWishlisted(true);
      showToast('Saved to your wishlist.');
    }
  };

  const handleRelatedAddToCart = async (item: ProductItem) => {
    if (!isAuthenticated) {
      redirectGuestToLogin();
      return;
    }
    try {
      await cartApi.addItem({ productId: item._id, quantity: 1 });
      showToast(`Added "${item.name}" to your cart.`);
    } catch {
      showToast('Failed to add item to cart.');
    }
  };

  const handleRelatedToggleWishlist = async (item: ProductItem) => {
    if (!isAuthenticated) {
      redirectGuestToLogin();
      return;
    }
    try {
      if (relatedWishlistIds.has(item._id)) {
        await wishlistApi.removeItem(item._id);
        setRelatedWishlistIds((prev) => {
          const next = new Set(prev);
          next.delete(item._id);
          return next;
        });
        showToast(`Removed "${item.name}" from wishlist.`);
      } else {
        await wishlistApi.addItem(item._id);
        setRelatedWishlistIds((prev) => new Set(prev).add(item._id));
        showToast(`Saved "${item.name}" to wishlist.`);
      }
    } catch {
      showToast('Unable to update wishlist.');
    }
  };

  const handleTabKeyDown = (event: React.KeyboardEvent, idx: number) => {
    if (event.key === 'ArrowRight') {
      event.preventDefault();
      const next = (idx + 1) % DETAIL_TABS.length;
      setActiveTab(DETAIL_TABS[next].key);
      tabRefs.current[next]?.focus();
    } else if (event.key === 'ArrowLeft') {
      event.preventDefault();
      const prev = (idx - 1 + DETAIL_TABS.length) % DETAIL_TABS.length;
      setActiveTab(DETAIL_TABS[prev].key);
      tabRefs.current[prev]?.focus();
    }
  };

  if (isLoading) {
    return (
      <div className="bg-white min-h-[70vh]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            <div className="lg:col-span-6 h-96 bg-slate-100 border border-slate-200 rounded-lg" />
            <div className="lg:col-span-6 h-96 bg-slate-100 border border-slate-200 rounded-lg" />
          </div>
        </div>
      </div>
    );
  }

  if (errorMessage || !product) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-12 space-y-4">
        <Alert variant="danger" title="Part not found">
          {errorMessage || 'The requested product is no longer available.'}
        </Alert>
        <Link to="/products">
          <Button variant="outline">Back to Parts Catalog</Button>
        </Link>
      </div>
    );
  }

  const brandObj =
    typeof product.brandId === 'object' && product.brandId !== null
      ? product.brandId
      : null;
  const brandName = brandObj?.name || 'OEM / Generic';

  const categoryObj =
    typeof product.categoryId === 'object' && product.categoryId !== null
      ? product.categoryId
      : null;
  const categoryName = categoryObj?.name || 'Spare Parts';
  const categorySlug = categoryObj?.slug;

  const conditionDisplay =
    product.condition === 'NEW'
      ? 'New'
      : product.condition === 'RECONDITIONED'
        ? 'Reconditioned'
        : 'Used';

  const ratingValue = product.averageRating || 0;
  const filledStars = Math.round(ratingValue);

  return (
    <div className="bg-white min-h-screen pb-16">
      {/* Live Status Toast for Related Actions */}
      {toastMessage && (
        <div
          role="status"
          className="fixed bottom-5 right-5 z-50 bg-[#0B121F] text-white px-4 py-3 rounded-lg shadow-md text-sm font-medium flex items-center gap-2.5 max-w-sm border border-slate-700"
        >
          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" aria-hidden="true" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Breadcrumb Bar */}
      <div className="bg-slate-50 border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3">
          <nav
            aria-label="Breadcrumb"
            className="flex flex-wrap items-center gap-1.5 text-xs sm:text-sm text-slate-600"
          >
            <Link to="/" className="hover:text-[#BE123C] transition-colors">
              Home
            </Link>
            <ChevronRight className="w-3.5 h-3.5 text-slate-400 shrink-0" aria-hidden="true" />
            <Link to="/products" className="hover:text-[#BE123C] transition-colors">
              Parts Catalog
            </Link>
            <ChevronRight className="w-3.5 h-3.5 text-slate-400 shrink-0" aria-hidden="true" />
            {categorySlug ? (
              <Link
                to={`/products?category=${encodeURIComponent(categorySlug)}`}
                className="hover:text-[#BE123C] transition-colors"
              >
                {categoryName}
              </Link>
            ) : (
              <span>{categoryName}</span>
            )}
            <ChevronRight className="w-3.5 h-3.5 text-slate-400 shrink-0" aria-hidden="true" />
            <span className="text-slate-900 font-medium truncate max-w-[260px] sm:max-w-md">
              {product.name}
            </span>
          </nav>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 space-y-12">
        {/* Main 2-Column Product Showcase */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
          {/* Left: Vertical Thumbnail Rail + Main Image Stage */}
          <div className="lg:col-span-6 lg:sticky lg:top-28">
            <ProductImageGallery
              images={product.images || []}
              productName={product.name}
            />
          </div>

          {/* Right: Title, Meta + Brand Emblem, Purchase Actions, Payments, Policy Stack */}
          <div className="lg:col-span-6 space-y-5">
            {/* Rating Strip */}
            <div className="flex flex-wrap items-center gap-3 text-sm">
              <div className="inline-flex items-center gap-0.5" aria-label={`Rated ${ratingValue ? ratingValue.toFixed(1) : '0'} out of 5`}>
                {[1, 2, 3, 4, 5].map((starNum) => (
                  <Star
                    key={starNum}
                    className={`w-4 h-4 ${
                      starNum <= filledStars
                        ? 'text-amber-500 fill-amber-500'
                        : 'text-slate-300'
                    }`}
                    aria-hidden="true"
                  />
                ))}
              </div>
              <span className="font-semibold text-slate-900">
                {ratingValue ? ratingValue.toFixed(1) : 'New'}
              </span>
              <a
                href="#reviews"
                className="text-slate-600 hover:text-[#BE123C] transition-colors underline underline-offset-2"
              >
                {product.reviewCount} {product.reviewCount === 1 ? 'review' : 'reviews'}
              </a>
            </div>

            {/* Product Title */}
            <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight leading-tight">
              {product.name}
            </h1>

            {/* Meta Summary + Brand Emblem Box */}
            <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 py-4 border-y border-slate-200">
              <dl className="space-y-1.5 text-sm">
                <div className="flex items-center gap-2">
                  <dt className="text-slate-600 font-medium">Reference:</dt>
                  <dd className="font-mono text-xs sm:text-sm font-semibold text-slate-900">
                    {`SKU: ${product.sku}`}
                  </dd>
                </div>
                <div className="flex items-center gap-2">
                  <dt className="text-slate-600 font-medium">Condition:</dt>
                  <dd className="font-semibold text-slate-900">{conditionDisplay}</dd>
                </div>
                <div className="flex items-center gap-2">
                  <dt className="text-slate-600 font-medium">Category:</dt>
                  <dd className="font-medium text-slate-900">{categoryName}</dd>
                </div>
                {product.partNumber && (
                  <div className="flex items-center gap-2">
                    <dt className="text-slate-600 font-medium">Part No.:</dt>
                    <dd className="font-mono text-xs sm:text-sm font-semibold text-slate-900">
                      {`PN: ${product.partNumber}`}
                    </dd>
                  </div>
                )}
                {product.storeName && (
                  <div className="flex items-center gap-2">
                    <dt className="text-slate-600 font-medium">Seller:</dt>
                    <dd className="font-semibold text-slate-900">{product.storeName}</dd>
                  </div>
                )}
              </dl>

              {/* Boxed Brand Emblem */}
              <div className="shrink-0 self-start rounded-lg border border-slate-200 bg-white px-4 py-3 text-center min-w-[116px]">
                {brandObj?.logoUrl ? (
                  <img
                    src={brandObj.logoUrl}
                    alt={brandName}
                    width={96}
                    height={40}
                    className="h-8 w-auto mx-auto object-contain"
                  />
                ) : (
                  <span className="block text-sm font-bold text-slate-900 tracking-tight">
                    {brandName}
                  </span>
                )}
                <span className="block text-[11px] font-medium text-slate-600 mt-1">
                  {brandObj?.countryOfOrigin || 'Verified Brand'}
                </span>
              </div>
            </div>

            {/* Price, Quantity, Add to Cart, Wishlist, Share */}
            <AddToCartBox
              product={product}
              onAddToCart={handleAddToCart}
              onToggleWishlist={handleToggleWishlist}
              isWishlisted={isWishlisted}
            />

            {/* Accepted Checkout Methods */}
            <div className="pt-4 border-t border-slate-200 text-center space-y-2.5">
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-700">
                Checkout Payment Methods
              </p>
              <div className="flex flex-wrap items-center justify-center gap-2">
                <span className="px-3 py-1.5 rounded border border-slate-300 bg-slate-50 text-xs font-semibold text-slate-800">
                  Cash on Delivery
                </span>
                <span className="px-3 py-1.5 rounded border border-slate-300 bg-slate-50 text-xs font-semibold text-slate-800">
                  Direct Bank Transfer
                </span>
                <span className="px-3 py-1.5 rounded border border-slate-300 bg-slate-50 text-xs font-semibold text-slate-800">
                  Cards (Sandbox)
                </span>
              </div>
            </div>

            {/* Stacked Marketplace Policy Rows */}
            <div className="rounded-lg border border-slate-200 bg-rose-50/40 divide-y divide-slate-200 overflow-hidden">
              <div className="p-4 flex items-start gap-3.5">
                <span className="w-10 h-10 rounded-md bg-white border border-rose-200 text-[#BE123C] flex items-center justify-center shrink-0">
                  <Truck className="w-5 h-5" aria-hidden="true" />
                </span>
                <div>
                  <h2 className="text-sm font-semibold text-slate-900">
                    Direct Seller Dispatch
                  </h2>
                  <p className="text-xs text-slate-600 mt-0.5 leading-relaxed">
                    Dispatched from the verified seller storefront. Approved district delivery charges appear at checkout.
                  </p>
                </div>
              </div>

              <div className="p-4 flex items-start gap-3.5">
                <span className="w-10 h-10 rounded-md bg-white border border-rose-200 text-[#BE123C] flex items-center justify-center shrink-0">
                  <ShieldCheck className="w-5 h-5" aria-hidden="true" />
                </span>
                <div>
                  <h2 className="text-sm font-semibold text-slate-900">
                    Verified Seller Accounts
                  </h2>
                  <p className="text-xs text-slate-600 mt-0.5 leading-relaxed">
                    Seller business documents and bank details are verified before direct bank-transfer instructions are shown.
                  </p>
                </div>
              </div>

              <div className="p-4 flex items-start gap-3.5">
                <span className="w-10 h-10 rounded-md bg-white border border-rose-200 text-[#BE123C] flex items-center justify-center shrink-0">
                  <RotateCcw className="w-5 h-5" aria-hidden="true" />
                </span>
                <div>
                  <h2 className="text-sm font-semibold text-slate-900">
                    Fitment &amp; Warranty Info
                  </h2>
                  <p className="text-xs text-slate-600 mt-0.5 leading-relaxed">
                    {product.warrantyMonths
                      ? `${product.warrantyMonths}-month warranty stated by seller. Verify OEM number and vehicle fitment before ordering.`
                      : 'Check the OEM number and your saved garage vehicle compatibility before ordering.'}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Centered Underline Product Tabs Section */}
        <section id="product-details-tabs" className="scroll-mt-28 space-y-6">
          <div
            role="tablist"
            aria-label="Product information sections"
            className="border-b border-slate-200 flex items-center sm:justify-center gap-4 sm:gap-10 overflow-x-auto"
          >
            {DETAIL_TABS.map((tab, idx) => {
              const isSelected = activeTab === tab.key;
              return (
                <button
                  key={tab.key}
                  ref={(el) => {
                    tabRefs.current[idx] = el;
                  }}
                  type="button"
                  role="tab"
                  id={`tab-${tab.key}`}
                  aria-selected={isSelected}
                  aria-controls={`panel-${tab.key}`}
                  tabIndex={isSelected ? 0 : -1}
                  onClick={() => setActiveTab(tab.key)}
                  onKeyDown={(e) => handleTabKeyDown(e, idx)}
                  className={`min-h-[44px] pb-3 px-1 text-sm font-semibold whitespace-nowrap border-b-2 transition-colors ${
                    isSelected
                      ? 'border-[#E11D30] text-[#BE123C]'
                      : 'border-transparent text-slate-600 hover:text-slate-900 hover:border-slate-300'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

          <div
            role="tabpanel"
            id={`panel-${activeTab}`}
            aria-labelledby={`tab-${activeTab}`}
            className="max-w-5xl mx-auto"
          >
            {activeTab === 'description' && (
              <div className="space-y-6">
                <div className="text-sm text-slate-700 leading-relaxed whitespace-pre-line">
                  {product.description}
                </div>

                {(product.oemNumber || product.partNumber) && (
                  <div className="rounded-lg border border-slate-200 bg-slate-50 p-4 sm:p-5 space-y-2">
                    <h3 className="text-sm font-semibold text-slate-900">
                      OEM &amp; Reference Numbers
                    </h3>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
                      {product.oemNumber && (
                        <div>
                          <span className="text-slate-600">OEM Number: </span>
                          <span className="font-mono font-semibold text-slate-900">
                            {product.oemNumber}
                          </span>
                        </div>
                      )}
                      {product.partNumber && (
                        <div>
                          <span className="text-slate-600">Part Number: </span>
                          <span className="font-mono font-semibold text-slate-900">
                            {product.partNumber}
                          </span>
                        </div>
                      )}
                    </div>
                  </div>
                )}

                <SpecsTable product={product} />
              </div>
            )}

            {activeTab === 'details' && (
              <div className="space-y-4">
                <p className="text-sm text-slate-600">
                  Full reference specifications recorded for this spare part listing.
                </p>
                <SpecsTable product={product} />
              </div>
            )}

            {activeTab === 'shipping' && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div className="rounded-lg border border-slate-200 bg-slate-50 p-5 space-y-2">
                  <h3 className="text-sm font-semibold text-slate-900">
                    Multi-Seller Orders &amp; Delivery Fees
                  </h3>
                  <p className="text-sm text-slate-700 leading-relaxed">
                    Items from multiple sellers are split into seller-specific suborders at checkout. Approved delivery charges per seller and district are displayed and locked into your order snapshot before confirmation.
                  </p>
                </div>
                <div className="rounded-lg border border-slate-200 bg-slate-50 p-5 space-y-2">
                  <h3 className="text-sm font-semibold text-slate-900">
                    COD &amp; Direct Bank Transfer
                  </h3>
                  <p className="text-sm text-slate-700 leading-relaxed">
                    Pay with Cash on Delivery where supported, or transfer directly to the seller&apos;s verified bank account and upload your transfer receipt inside your order page for seller review.
                  </p>
                </div>
              </div>
            )}

            {activeTab === 'fitment' && (
              <div className="space-y-4">
                {garageVehicles.length > 0 && !product.isUniversalFit && (
                  <div className="max-w-sm">
                    <Select
                      label="Check fitment for saved vehicle"
                      value={selectedVehicleId}
                      onChange={(e) => setSelectedVehicleId(e.target.value)}
                      options={garageVehicles.map((v) => ({
                        value: v._id,
                        label: `${v.year} ${v.make} ${v.model}`,
                      }))}
                    />
                  </div>
                )}

                <FitmentAlertBanner
                  status={fitmentResult?.status}
                  vehicleName={
                    activeVehicle
                      ? `${activeVehicle.year} ${activeVehicle.make} ${activeVehicle.model}`
                      : undefined
                  }
                  notes={fitmentResult?.notes}
                  isUniversalFit={product.isUniversalFit}
                />

                <div className="pt-1">
                  <Link
                    to="/garage"
                    className="min-h-[44px] inline-flex items-center gap-2 text-sm font-semibold text-[#BE123C] hover:text-[#9F1239]"
                  >
                    <Car className="w-4 h-4" aria-hidden="true" />
                    <span>Manage vehicles in My Garage</span>
                  </Link>
                </div>
              </div>
            )}
          </div>
        </section>

        {/* Other Products In The Same Category (5-Column Hairline Grid) */}
        {recommendations.length > 0 && (
          <section
            aria-labelledby="related-products-heading"
            className="space-y-6 pt-4 border-t border-slate-200"
          >
            <div className="text-center space-y-1">
              <h2
                id="related-products-heading"
                className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight"
              >
                Other Products In The Same Category
              </h2>
              <p className="text-sm text-slate-600">
                Compare alternative and related spare parts across AutoDock sellers
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 border-t border-l border-slate-200 bg-white">
              {recommendations.map((item) => (
                <ProductCard
                  key={item._id}
                  product={item}
                  variant="cell"
                  onAddToCart={handleRelatedAddToCart}
                  onToggleWishlist={handleRelatedToggleWishlist}
                  isWishlisted={relatedWishlistIds.has(item._id)}
                />
              ))}
            </div>
          </section>
        )}

        {/* Centered Customer Reviews Section */}
        <section
          id="reviews"
          aria-labelledby="reviews-heading"
          className="scroll-mt-28 space-y-6 pt-4 border-t border-slate-200"
        >
          <div className="text-center space-y-2">
            <h2
              id="reviews-heading"
              className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight"
            >
              Reviews ({reviews.length})
            </h2>
            <p className="text-sm text-slate-600">
              Verified buyer feedback on fitment and quality
            </p>
            {isAuthenticated && (
              <div className="pt-1">
                <Button
                  variant="outline"
                  size="sm"
                  leftIcon={<MessageSquare className="w-3.5 h-3.5" />}
                  onClick={() => setIsReviewModalOpen(true)}
                  className="min-h-[44px]"
                >
                  Write a Review
                </Button>
              </div>
            )}
          </div>

          <div className="max-w-4xl mx-auto rounded-lg border border-slate-200 bg-white overflow-hidden">
            {reviews.length === 0 ? (
              <div className="p-8 text-center text-sm text-slate-600">
                No customer reviews yet for this part.
              </div>
            ) : (
              <div className="divide-y divide-slate-200">
                {reviews.map((rev) => {
                  const reviewer =
                    typeof rev.userId === 'object' && rev.userId
                      ? `${rev.userId.firstName} ${rev.userId.lastName}`
                      : 'Verified Customer';
                  return (
                    <article key={rev._id} className="p-5 sm:p-6 space-y-2">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-2.5">
                          <span className="text-sm font-semibold text-slate-900">
                            {reviewer}
                          </span>
                          {rev.isVerifiedPurchase && (
                            <span className="inline-flex items-center gap-1 text-xs font-medium text-emerald-800 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded">
                              <CheckCircle2 className="w-3 h-3" aria-hidden="true" />
                              <span>Verified Purchase</span>
                            </span>
                          )}
                        </div>
                        <div className="flex items-center gap-1 text-xs text-slate-600">
                          {[1, 2, 3, 4, 5].map((s) => (
                            <Star
                              key={s}
                              className={`w-3.5 h-3.5 ${
                                s <= rev.rating
                                  ? 'text-amber-500 fill-amber-500'
                                  : 'text-slate-200'
                              }`}
                              aria-hidden="true"
                            />
                          ))}
                          <span className="ml-2">
                            {new Date(rev.createdAt).toLocaleDateString()}
                          </span>
                        </div>
                      </div>
                      <p className="text-sm text-slate-700 leading-relaxed">
                        {rev.comment}
                      </p>
                    </article>
                  );
                })}
              </div>
            )}
          </div>
        </section>
      </div>

      <WriteReviewModal
        productId={product._id}
        productName={product.name}
        isOpen={isReviewModalOpen}
        onClose={() => setIsReviewModalOpen(false)}
        onSuccess={loadProductData}
      />
    </div>
  );
};
