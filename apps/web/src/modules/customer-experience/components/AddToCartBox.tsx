import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ShoppingCart,
  Heart,
  Minus,
  Plus,
  Copy,
  Check,
  Share2,
  Mail,
  CheckCircle2,
  AlertCircle,
} from 'lucide-react';
import { ProductItem } from '../api/customerExperienceApi.js';
import { formatLKR } from '../utils/formatters.js';
import { Button } from '../../../shared/components/index.js';

interface AddToCartBoxProps {
  product: ProductItem;
  onAddToCart: (quantity: number) => Promise<void>;
  onToggleWishlist: () => void;
  isWishlisted: boolean;
  isLoading?: boolean;
}

export const AddToCartBox: React.FC<AddToCartBoxProps> = ({
  product,
  onAddToCart,
  onToggleWishlist,
  isWishlisted,
  isLoading = false,
}) => {
  const [quantity, setQuantity] = useState(1);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [errorFeedback, setErrorFeedback] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const isOutOfStock = product.stock <= 0 || product.status === 'OUT_OF_STOCK';
  const maxQty = Math.max(1, product.stock);

  const handleSubmit = async () => {
    if (isOutOfStock) return;
    setIsSubmitting(true);
    setFeedback(null);
    setErrorFeedback(null);
    try {
      await onAddToCart(quantity);
      setFeedback('Added to your shopping cart.');
      setTimeout(() => setFeedback(null), 4000);
    } catch {
      setErrorFeedback('Could not add this part to your cart. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      setCopied(false);
    }
  };

  const shareUrl = typeof window !== 'undefined' ? window.location.href : '';
  const shareText = `${product.name} (${formatLKR(product.priceInCents)}) on AutoDock`;

  return (
    <div className="space-y-4">
      {/* Price Block */}
      <div className="space-y-1">
        <div className="text-3xl font-bold text-slate-900 tabular-nums tracking-tight">
          {formatLKR(product.priceInCents)}
        </div>
        <p className="text-xs text-slate-600">
          All prices in LKR. District delivery rate calculated per seller at checkout.
        </p>
      </div>

      {/* Inline Quantity Stepper + Primary Add to Cart CTA */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 pt-1">
        {!isOutOfStock && (
          <div
            className="inline-flex items-center justify-between border border-slate-300 rounded-md bg-white shrink-0 h-11"
            role="group"
            aria-label="Quantity selector"
          >
            <button
              type="button"
              onClick={() => setQuantity((q) => Math.max(1, q - 1))}
              disabled={quantity <= 1}
              aria-label="Decrease quantity"
              className="w-11 h-11 flex items-center justify-center text-slate-700 hover:bg-slate-50 disabled:opacity-40 rounded-l-md transition-colors"
            >
              <Minus className="w-4 h-4" aria-hidden="true" />
            </button>
            <span
              className="w-10 text-center text-sm font-semibold text-slate-900 tabular-nums"
              aria-live="polite"
            >
              {quantity}
            </span>
            <button
              type="button"
              onClick={() => setQuantity((q) => Math.min(maxQty, q + 1))}
              disabled={quantity >= maxQty}
              aria-label="Increase quantity"
              className="w-11 h-11 flex items-center justify-center text-slate-700 hover:bg-slate-50 disabled:opacity-40 rounded-r-md transition-colors"
            >
              <Plus className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>
        )}

        <Button
          variant="primary"
          size="lg"
          fullWidth
          disabled={isOutOfStock || isLoading}
          isLoading={isSubmitting}
          leftIcon={<ShoppingCart className="w-4 h-4" />}
          onClick={handleSubmit}
          className="rounded-full min-h-[44px] font-semibold tracking-wide"
        >
          {isOutOfStock ? 'Currently Unavailable' : 'Add to Shopping Cart'}
        </Button>
      </div>

      {/* Inline Feedback Messages */}
      {feedback && (
        <div
          role="status"
          className="flex flex-wrap items-center justify-between gap-2 text-xs font-medium text-emerald-900 bg-emerald-50 border border-emerald-200 rounded-md px-3.5 py-2.5"
        >
          <span className="inline-flex items-center gap-1.5">
            <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0" aria-hidden="true" />
            <span>{feedback}</span>
          </span>
          <Link
            to="/cart"
            className="font-semibold text-emerald-800 underline underline-offset-2 hover:text-emerald-950"
          >
            View Cart
          </Link>
        </div>
      )}

      {errorFeedback && (
        <div
          role="alert"
          className="flex items-center gap-2 text-xs font-medium text-rose-900 bg-rose-50 border border-rose-200 rounded-md px-3.5 py-2.5"
        >
          <AlertCircle className="w-4 h-4 text-rose-700 shrink-0" aria-hidden="true" />
          <span>{errorFeedback}</span>
        </div>
      )}

      {/* Wishlist + Copy Link Actions */}
      <div className="flex flex-wrap items-center gap-4 pt-0.5 text-sm">
        <button
          type="button"
          onClick={onToggleWishlist}
          className="min-h-[44px] inline-flex items-center gap-2 font-medium text-slate-700 hover:text-[#BE123C] transition-colors"
        >
          <Heart
            className={`w-4 h-4 ${isWishlisted ? 'fill-[#E11D30] text-[#E11D30]' : ''}`}
            aria-hidden="true"
          />
          <span>{isWishlisted ? 'Saved in Wishlist' : 'Save to Wishlist'}</span>
        </button>

        <button
          type="button"
          onClick={handleCopyLink}
          className="min-h-[44px] inline-flex items-center gap-2 font-medium text-slate-700 hover:text-[#BE123C] transition-colors"
        >
          {copied ? (
            <>
              <Check className="w-4 h-4 text-emerald-700" aria-hidden="true" />
              <span className="text-emerald-700">Link Copied</span>
            </>
          ) : (
            <>
              <Copy className="w-4 h-4" aria-hidden="true" />
              <span>Copy Part Link</span>
            </>
          )}
        </button>
      </div>

      {/* Stock Badge */}
      <div className="pt-1">
        <span
          className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded text-xs font-semibold border ${
            isOutOfStock
              ? 'bg-rose-50 text-rose-800 border-rose-200'
              : 'bg-emerald-50 text-emerald-800 border-emerald-200'
          }`}
        >
          {isOutOfStock ? (
            <>
              <AlertCircle className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Out of stock</span>
            </>
          ) : (
            <>
              <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
              <span>In stock ({product.stock} available)</span>
            </>
          )}
        </span>
      </div>

      {/* Share Buttons */}
      <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-slate-200">
        <span className="text-xs font-medium text-slate-600 mr-1">Share:</span>
        <a
          href={`https://wa.me/?text=${encodeURIComponent(`${shareText} ${shareUrl}`)}`}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Share on WhatsApp"
          className="min-h-[44px] px-3 inline-flex items-center gap-1.5 rounded border border-slate-200 bg-white hover:border-[#E11D30] hover:text-[#BE123C] text-xs font-medium text-slate-700 transition-colors"
        >
          <Share2 className="w-3.5 h-3.5" aria-hidden="true" />
          <span>WhatsApp</span>
        </a>
        <a
          href={`mailto:?subject=${encodeURIComponent(product.name)}&body=${encodeURIComponent(`${shareText}\n${shareUrl}`)}`}
          aria-label="Share via Email"
          className="min-h-[44px] px-3 inline-flex items-center gap-1.5 rounded border border-slate-200 bg-white hover:border-[#E11D30] hover:text-[#BE123C] text-xs font-medium text-slate-700 transition-colors"
        >
          <Mail className="w-3.5 h-3.5" aria-hidden="true" />
          <span>Email</span>
        </a>
      </div>
    </div>
  );
};
