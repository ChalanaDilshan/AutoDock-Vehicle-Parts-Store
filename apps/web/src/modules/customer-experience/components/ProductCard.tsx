import React from 'react';
import { Link } from 'react-router-dom';
import { ShoppingCart, Heart, Star, CheckCircle2, AlertCircle, Package } from 'lucide-react';
import { ProductItem } from '../api/customerExperienceApi.js';
import { formatLKR } from '../utils/formatters.js';

interface ProductCardProps {
  product: ProductItem;
  fitmentBadge?: {
    status: 'EXACT_FIT' | 'DOES_NOT_FIT' | 'UNIVERSAL_FIT' | 'UNCERTAIN';
    label?: string;
  };
  badge?: string;
  variant?: 'grid' | 'compact' | 'cell' | 'compact-cell';
  onAddToCart?: (product: ProductItem) => void;
  onToggleWishlist?: (product: ProductItem) => void;
  isWishlisted?: boolean;
}

export const ProductCard: React.FC<ProductCardProps> = ({
  product,
  fitmentBadge,
  badge,
  variant = 'grid',
  onAddToCart,
  onToggleWishlist,
  isWishlisted = false,
}) => {
  const productId = product._id || (product as any).id || '';
  const productName = product.name || (product as any).title || 'Auto Part';
  const primaryImage =
    product.images?.find((img) => img.isPrimary)?.url ||
    product.images?.[0]?.url ||
    (product as any).primaryImageUrl;

  const rawBrand = product.brandId ?? (product as any).brand;
  const brandName =
    typeof rawBrand === 'object' && rawBrand !== null ? rawBrand.name : undefined;

  const conditionLabel =
    product.condition === 'NEW' || (product.condition as string) === 'BRAND_NEW'
      ? 'New'
      : product.condition === 'RECONDITIONED'
        ? 'Reconditioned'
        : 'Used';

  const outOfStock = product.stock <= 0;

  if (variant === 'compact' || variant === 'compact-cell') {
    const isMatrixCell = variant === 'compact-cell';
    return (
      <article
        className={
          isMatrixCell
            ? 'bg-white border-r border-b border-slate-200 p-4 flex items-center gap-3.5 hover:bg-slate-50/70 transition-colors'
            : 'bg-white border border-slate-200 rounded-lg p-3.5 flex items-center gap-3.5 hover:border-red-300 hover:shadow-sm transition-[border-color,box-shadow] duration-150'
        }
      >
        <Link
          to={`/products/${productId}`}
          className="relative w-24 h-24 shrink-0 rounded-md bg-slate-50 border border-slate-100 overflow-hidden flex items-center justify-center"
        >
          {primaryImage ? (
            <img
              src={primaryImage}
              alt={productName}
              width={400}
              height={300}
              loading="lazy"
              className="w-full h-full object-contain p-1.5"
            />
          ) : (
            <Package className="w-8 h-8 text-slate-500 stroke-[1.5]" aria-hidden="true" />
          )}
          {badge && (
            <span className="absolute top-1.5 left-1.5 px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide rounded bg-[#E11D30] text-white">
              {badge}
            </span>
          )}
        </Link>

        <div className="min-w-0 flex-1 flex flex-col gap-1">
          <div className="flex items-center justify-between gap-2 text-xs text-slate-600">
            <span className="truncate font-medium text-slate-700">
              {brandName || 'OEM / Aftermarket'}
            </span>
            <span className="inline-flex items-center gap-1 shrink-0">
              <Star className="w-3.5 h-3.5 text-amber-500 fill-amber-500" aria-hidden="true" />
              <span className="font-medium text-slate-800">
                {product.averageRating ? product.averageRating.toFixed(1) : 'New'}
              </span>
            </span>
          </div>

          <Link
            to={`/products/${productId}`}
            className="text-sm font-semibold text-slate-900 hover:text-[#E11D30] transition-colors line-clamp-2 leading-snug"
          >
            {productName}
          </Link>

          <div className="flex items-center justify-between gap-2 pt-1 mt-auto">
            <span className="text-sm font-bold text-slate-900 tabular-nums">
              {formatLKR(product.priceInCents)}
            </span>

            {onAddToCart && (
              <button
                type="button"
                disabled={outOfStock}
                onClick={() => onAddToCart(product)}
                aria-label={`Add to Cart: ${productName}`}
                className="min-h-[44px] px-2 inline-flex items-center text-xs font-semibold text-[#BE123C] hover:text-[#9F1239] underline underline-offset-2 disabled:text-slate-500 disabled:no-underline shrink-0"
              >
                {outOfStock ? 'Out of stock' : 'Add to Cart'}
              </button>
            )}
          </div>
        </div>
      </article>
    );
  }

  const isCell = variant === 'cell';

  return (
    <article
      className={
        isCell
          ? 'group bg-white border-r border-b border-slate-200 overflow-hidden flex flex-col hover:bg-slate-50/60 transition-colors'
          : 'group bg-white border border-slate-200 rounded-lg overflow-hidden flex flex-col hover:border-red-300 hover:shadow-md transition-[border-color,box-shadow] duration-150'
      }
    >
      {/* Image */}
      <Link
        to={`/products/${productId}`}
        className={`relative block aspect-[4/3] overflow-hidden ${
          isCell ? 'bg-white' : 'bg-slate-50 border-b border-slate-100'
        }`}
      >
        {primaryImage ? (
          <img
            src={primaryImage}
            alt={productName}
            width={400}
            height={300}
            className="w-full h-full object-contain p-3 transition-transform duration-200 group-hover:scale-[1.03]"
            loading="lazy"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-slate-500">
            <Package className="w-10 h-10 stroke-[1.5]" aria-hidden="true" />
          </div>
        )}

        <div className="absolute top-2.5 left-2.5 flex flex-wrap gap-1.5">
          {badge && (
            <span className="px-2 py-0.5 text-xs font-semibold rounded bg-emerald-700 text-white">
              {badge}
            </span>
          )}
          <span className="px-2 py-0.5 text-xs font-medium rounded bg-white/95 text-slate-800 border border-slate-200">
            {conditionLabel}
          </span>
          {product.isUniversalFit && !fitmentBadge && (
            <span className="px-2 py-0.5 text-xs font-medium rounded bg-rose-50 text-[#BE123C] border border-rose-200">
              Universal Fit
            </span>
          )}
        </div>

        {onToggleWishlist && (
          <button
            type="button"
            onClick={(e) => {
              e.preventDefault();
              onToggleWishlist(product);
            }}
            aria-label={isWishlisted ? 'Remove from Wishlist' : 'Save to Wishlist'}
            className={`absolute top-2 right-2 w-11 h-11 rounded-md border flex items-center justify-center transition-colors ${
              isWishlisted
                ? 'bg-rose-50 border-rose-200 text-rose-700'
                : 'bg-white/95 border-slate-200 text-slate-600 hover:text-rose-700'
            }`}
          >
            <Heart
              className={`w-4 h-4 ${isWishlisted ? 'fill-current' : ''}`}
              aria-hidden="true"
            />
          </button>
        )}
      </Link>

      {/* Body */}
      <div className="p-4 flex-1 flex flex-col gap-2">
        <div className="flex items-center justify-between gap-2 text-xs text-slate-600">
          <span className="truncate font-semibold text-[#BE123C]">
            {brandName || 'OEM / Aftermarket'}
          </span>
          <span className="font-mono shrink-0">{product.sku}</span>
        </div>

        <Link
          to={`/products/${productId}`}
          className="text-sm font-semibold text-slate-900 hover:text-[#BE123C] transition-colors line-clamp-2 min-h-[2.5rem] leading-snug"
        >
          {productName}
        </Link>

        {/* Fitment indicator */}
        {fitmentBadge && (
          <div className="pt-0.5">
            {fitmentBadge.status === 'EXACT_FIT' && (
              <span className="inline-flex items-center gap-1 text-xs font-medium text-emerald-700">
                <CheckCircle2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span>{fitmentBadge.label || 'Fits your vehicle'}</span>
              </span>
            )}
            {fitmentBadge.status === 'DOES_NOT_FIT' && (
              <span className="inline-flex items-center gap-1 text-xs font-medium text-rose-700">
                <AlertCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span>{fitmentBadge.label || 'Does not fit'}</span>
              </span>
            )}
          </div>
        )}

        {/* Rating & Stock */}
        <div className="flex items-center justify-between text-xs text-slate-600 mt-auto pt-2">
          <span className="inline-flex items-center gap-1">
            <Star className="w-3.5 h-3.5 text-amber-500 fill-amber-500" aria-hidden="true" />
            <span className="font-medium text-slate-800">
              {product.averageRating ? product.averageRating.toFixed(1) : 'New'}
            </span>
            {product.reviewCount > 0 && <span>({product.reviewCount})</span>}
          </span>
          <span className={outOfStock ? 'text-rose-700 font-medium' : 'text-emerald-700 font-medium'}>
            {outOfStock ? 'Out of stock' : `${product.stock} in stock`}
          </span>
        </div>

        {/* Price & Cart Button */}
        {isCell ? (
          <div className="pt-3 mt-1 border-t border-slate-100 flex flex-col gap-2.5">
            <div className="text-base font-bold text-slate-900 tabular-nums">
              {formatLKR(product.priceInCents)}
            </div>

            {onAddToCart && (
              <button
                type="button"
                disabled={outOfStock}
                onClick={() => onAddToCart(product)}
                aria-label="Add to Shopping Cart"
                title="Add to Shopping Cart"
                className="w-full inline-flex items-center justify-center gap-1.5 min-h-[44px] px-3 py-2 rounded-full border border-slate-300 bg-white hover:bg-[#E11D30] hover:border-[#E11D30] hover:text-white active:bg-[#BE123C] disabled:bg-slate-100 disabled:text-slate-500 disabled:border-slate-200 text-slate-800 text-xs font-semibold uppercase tracking-wide transition-colors"
              >
                <ShoppingCart className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{outOfStock ? 'Out of stock' : 'Add to Cart'}</span>
              </button>
            )}
          </div>
        ) : (
          <div className="pt-3 mt-1 border-t border-slate-100 flex items-center justify-between gap-2">
            <div className="text-base font-bold text-slate-900 tabular-nums">
              {formatLKR(product.priceInCents)}
            </div>

            {onAddToCart && (
              <button
                type="button"
                disabled={outOfStock}
                onClick={() => onAddToCart(product)}
                aria-label="Add to Shopping Cart"
                title="Add to Shopping Cart"
                className="inline-flex items-center justify-center gap-1.5 min-h-[44px] px-3.5 py-2 rounded-lg bg-[#E11D30] hover:bg-[#BE123C] active:bg-[#9F1239] disabled:bg-slate-200 disabled:text-slate-600 text-white text-xs font-medium transition-colors shrink-0"
              >
                <ShoppingCart className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Add</span>
              </button>
            )}
          </div>
        )}
      </div>
    </article>
  );
};
