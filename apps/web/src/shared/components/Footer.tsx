import React from 'react';
import { Link } from 'react-router-dom';
import { Wrench } from 'lucide-react';

export const Footer: React.FC = () => {
  return (
    <footer className="bg-[#0B121F] text-slate-300 mt-auto">
      {/* Racing Crimson Merchant CTA Strip */}
      <div className="bg-[#BE123C] text-white border-b border-[#9F1239]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start sm:items-center gap-3.5">
            <span className="w-10 h-10 rounded-lg bg-[#9F1239] border border-[#E11D30] text-amber-300 flex items-center justify-center shrink-0">
              <Wrench className="w-5 h-5" aria-hidden="true" />
            </span>
            <div>
              <h2 className="text-base font-bold tracking-tight">
                Supply Auto Parts Across Sri Lanka
              </h2>
              <p className="text-xs sm:text-sm text-rose-100 mt-0.5">
                Register your physical shop or online store and manage inventory and district delivery rates.
              </p>
            </div>
          </div>
          <Link
            to="/seller/register"
            className="min-h-[44px] inline-flex items-center justify-center px-5 py-2.5 rounded-lg bg-[#0B121F] hover:bg-slate-900 text-white text-sm font-semibold transition-colors shrink-0 border border-slate-700"
          >
            Start Selling on AutoDock
          </Link>
        </div>
      </div>

      {/* Main Dark Architectural Footer */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
          {/* Brand Summary */}
          <div className="space-y-3">
            <Link to="/" className="inline-flex items-center gap-2 text-white">
              <span className="w-8 h-8 rounded-md bg-[#E11D30] text-white flex items-center justify-center shrink-0">
                <Wrench className="w-4 h-4" aria-hidden="true" />
              </span>
              <span className="text-lg font-bold tracking-tight">AutoDock</span>
            </Link>
            <p className="text-sm text-slate-300 leading-relaxed max-w-xs">
              Sri Lanka&apos;s multi-vendor vehicle spare-parts marketplace connecting drivers with verified garages and parts dealers.
            </p>
            <p className="text-xs text-amber-300 font-medium">
              All transactions settled in LKR
            </p>
          </div>

          {/* Categories */}
          <div className="space-y-3">
            <h3 className="text-sm font-semibold text-white">Popular Categories</h3>
            <ul className="space-y-0.5 text-sm">
              <li>
                <Link
                  to="/products?category=engine-parts"
                  className="inline-flex items-center min-h-[44px] text-slate-300 hover:text-red-300 transition-colors"
                >
                  Engine Parts
                </Link>
              </li>
              <li>
                <Link
                  to="/products?category=brake-system"
                  className="inline-flex items-center min-h-[44px] text-slate-300 hover:text-red-300 transition-colors"
                >
                  Brake System
                </Link>
              </li>
              <li>
                <Link
                  to="/products?category=suspension-steering"
                  className="inline-flex items-center min-h-[44px] text-slate-300 hover:text-red-300 transition-colors"
                >
                  Suspension &amp; Steering
                </Link>
              </li>
              <li>
                <Link
                  to="/products?category=filters-fluids"
                  className="inline-flex items-center min-h-[44px] text-slate-300 hover:text-red-300 transition-colors"
                >
                  Filters &amp; Fluids
                </Link>
              </li>
              <li>
                <Link
                  to="/products?category=electrical-ignition"
                  className="inline-flex items-center min-h-[44px] text-slate-300 hover:text-red-300 transition-colors"
                >
                  Electrical &amp; Ignition
                </Link>
              </li>
            </ul>
          </div>

          {/* Customer Support */}
          <div className="space-y-3">
            <h3 className="text-sm font-semibold text-white">Customer Service</h3>
            <ul className="space-y-0.5 text-sm">
              <li>
                <Link
                  to="/orders"
                  className="inline-flex items-center min-h-[44px] text-slate-300 hover:text-red-300 transition-colors"
                >
                  Track Orders
                </Link>
              </li>
              <li>
                <Link
                  to="/garage"
                  className="inline-flex items-center min-h-[44px] text-slate-300 hover:text-red-300 transition-colors"
                >
                  My Garage
                </Link>
              </li>
              <li>
                <Link
                  to="/wishlist"
                  className="inline-flex items-center min-h-[44px] text-slate-300 hover:text-red-300 transition-colors"
                >
                  Saved Wishlist
                </Link>
              </li>
              <li>
                <Link
                  to="/privacy-policy"
                  className="inline-flex items-center min-h-[44px] text-slate-300 hover:text-red-300 transition-colors"
                >
                  Privacy Policy
                </Link>
              </li>
            </ul>
          </div>

          {/* Sellers & Payments */}
          <div className="space-y-3">
            <h3 className="text-sm font-semibold text-white">Sellers &amp; Payments</h3>
            <ul className="space-y-0.5 text-sm">
              <li>
                <Link
                  to="/seller/register"
                  className="inline-flex items-center min-h-[44px] text-slate-300 hover:text-red-300 transition-colors"
                >
                  Sell on AutoDock
                </Link>
              </li>
              <li>
                <Link
                  to="/seller/dashboard"
                  className="inline-flex items-center min-h-[44px] text-slate-300 hover:text-red-300 transition-colors"
                >
                  Merchant Center
                </Link>
              </li>
            </ul>
            <div className="pt-2">
              <p className="text-xs font-medium text-slate-300 mb-2">Accepted Payment Methods</p>
              <div className="flex flex-wrap gap-1.5">
                <span className="px-2.5 py-1 text-xs font-medium bg-[#1C2433] text-slate-200 border border-slate-700 rounded">
                  Cash on Delivery
                </span>
                <span className="px-2.5 py-1 text-xs font-medium bg-[#1C2433] text-slate-200 border border-slate-700 rounded">
                  Bank Deposit
                </span>
                <span className="px-2.5 py-1 text-xs font-medium bg-[#1C2433] text-slate-200 border border-slate-700 rounded">
                  Cards
                </span>
              </div>
            </div>
          </div>
        </div>

        <div className="border-t border-slate-800 mt-10 pt-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-300">
          <p>&copy; {new Date().getFullYear()} AutoDock Marketplace. All rights reserved.</p>
          <p>Island-wide courier delivery across Sri Lanka</p>
        </div>
      </div>
    </footer>
  );
};
