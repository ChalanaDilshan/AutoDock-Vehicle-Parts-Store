import React, { useEffect, useState } from 'react';
import { Package, X, ZoomIn } from 'lucide-react';

interface ProductImageGalleryProps {
  images: Array<{ url: string; isPrimary?: boolean; altText?: string }>;
  productName: string;
}

export const ProductImageGallery: React.FC<ProductImageGalleryProps> = ({
  images,
  productName,
}) => {
  const initialIndex = Math.max(
    0,
    images.findIndex((img) => img.isPrimary)
  );
  const [selectedIndex, setSelectedIndex] = useState(initialIndex);
  const [zoomOpen, setZoomOpen] = useState(false);

  useEffect(() => {
    setSelectedIndex(initialIndex);
  }, [initialIndex, productName]);

  useEffect(() => {
    if (!zoomOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setZoomOpen(false);
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [zoomOpen]);

  const activeImage = images[selectedIndex] || images[0];

  return (
    <div className="space-y-3">
      <div className="flex flex-col-reverse sm:flex-row gap-3 items-start">
        {images.length > 1 && (
          <div
            className="flex sm:flex-col gap-2.5 overflow-x-auto sm:overflow-visible w-full sm:w-20 lg:w-24 shrink-0"
            role="listbox"
            aria-label={`${productName} image thumbnails`}
          >
            {images.map((img, idx) => {
              const isSelected = selectedIndex === idx;
              return (
                <button
                  key={`${img.url}-${idx}`}
                  type="button"
                  role="option"
                  aria-selected={isSelected}
                  aria-label={`View image ${idx + 1} of ${productName}`}
                  onClick={() => setSelectedIndex(idx)}
                  className={`w-16 h-16 sm:w-full sm:h-20 lg:h-24 shrink-0 rounded-md border overflow-hidden bg-white p-1 transition-colors ${
                    isSelected
                      ? 'border-[#E11D30] ring-2 ring-[#E11D30]/20'
                      : 'border-slate-200 hover:border-slate-400'
                  }`}
                >
                  <img
                    src={img.url}
                    alt={img.altText || `${productName} view ${idx + 1}`}
                    width={96}
                    height={96}
                    className="w-full h-full object-contain"
                  />
                </button>
              );
            })}
          </div>
        )}

        <div className="relative flex-1 w-full aspect-square sm:aspect-[4/3] lg:aspect-square bg-white border border-slate-200 rounded-lg overflow-hidden flex items-center justify-center group">
          {activeImage?.url ? (
            <>
              <img
                src={activeImage.url}
                alt={activeImage.altText || productName}
                width={640}
                height={640}
                {...({ fetchpriority: 'high' } as Record<string, string>)}
                className="w-full h-full object-contain p-4 sm:p-6 transition-transform duration-200 group-hover:scale-[1.02]"
              />
              <button
                type="button"
                onClick={() => setZoomOpen(true)}
                aria-label={`Zoom image of ${productName}`}
                className="absolute bottom-3 right-3 w-11 h-11 rounded-md bg-white/95 border border-slate-200 text-slate-700 hover:text-[#BE123C] hover:border-red-200 flex items-center justify-center shadow-xs transition-colors"
              >
                <ZoomIn className="w-4 h-4" aria-hidden="true" />
              </button>
            </>
          ) : (
            <div className="flex flex-col items-center gap-2 text-slate-500">
              <Package className="w-12 h-12 stroke-[1.5]" aria-hidden="true" />
              <span className="text-xs font-medium">No image available</span>
            </div>
          )}
        </div>
      </div>

      {activeImage?.altText && (
        <p className="text-xs text-slate-600 text-center sm:pl-24">
          {activeImage.altText}
        </p>
      )}

      {zoomOpen && activeImage?.url && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`Zoomed view of ${productName}`}
          className="fixed inset-0 z-50 bg-[#0B121F]/90 flex items-center justify-center p-4"
          onClick={() => setZoomOpen(false)}
        >
          <div
            className="relative max-w-3xl w-full bg-white rounded-xl p-4 sm:p-6 shadow-md"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setZoomOpen(false)}
              aria-label="Close zoomed image"
              className="absolute top-3 right-3 w-11 h-11 rounded-lg border border-slate-200 bg-white text-slate-700 hover:text-[#BE123C] hover:bg-slate-50 flex items-center justify-center transition-colors"
            >
              <X className="w-5 h-5" aria-hidden="true" />
            </button>
            <img
              src={activeImage.url}
              alt={activeImage.altText || productName}
              width={900}
              height={900}
              className="w-full max-h-[75vh] object-contain mx-auto"
            />
          </div>
        </div>
      )}
    </div>
  );
};
