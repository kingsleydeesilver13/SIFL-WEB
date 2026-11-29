import React, { useEffect, useState } from 'react';
import { Building2, Laptop, Search, ShoppingBag } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { SEED_HOSTELS, SEED_PRODUCTS, SIFL_ASSETS } from '../data/seedData';
import { PRIMARY_PHONE, SECONDARY_PHONE } from '../lib/firebase';
import { fetchPublicCatalog } from '../lib/siflService';
import type { HostelItem, ProductItem } from '../types/sifl';

export const StoreHostelsPage: React.FC = () => {
  const { addToCart, cart, setIsCartOpen } = useAuth();
  const [tab, setTab] = useState<'all' | 'gadgets' | 'hostels'>('all');
  const [search, setSearch] = useState('');
  const [products, setProducts] = useState<ProductItem[]>(SEED_PRODUCTS);
  const [hostels, setHostels] = useState<HostelItem[]>(SEED_HOSTELS);

  useEffect(() => {
    fetchPublicCatalog().then((res) => {
      setProducts(res.products);
      setHostels(res.hostels);
    });
  }, []);

  const q = search.trim().toLowerCase();
  const filteredProducts = products.filter(
    (p) => !q || `${p.name} ${p.category} ${p.specs}`.toLowerCase().includes(q)
  );
  const filteredHostels = hostels.filter(
    (h) => !q || `${h.name} ${h.campus} ${h.roomType} ${h.amenities}`.toLowerCase().includes(q)
  );

  return (
    <div className="sifl-hero-glow min-h-screen py-12 text-white">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-4 border-b border-white/10 pb-6 md:flex-row md:items-end">
          <div>
            <p className="text-xs font-medium text-[#F59E0B]">SIFL Marketplace & Housing</p>
            <h1 className="mt-1 font-display text-3xl font-bold text-white">
              Laptops, Smartphones & Verified Campus Hostels
            </h1>
            <p className="mt-2 text-sm text-zinc-400">
              Add items to your cart for direct WhatsApp checkout with SIFL Desk ({PRIMARY_PHONE} / {SECONDARY_PHONE}).
            </p>
          </div>
          <button
            type="button"
            onClick={() => setIsCartOpen(true)}
            className="inline-flex items-center gap-2 rounded-lg bg-[#F59E0B] px-4 py-2.5 text-sm font-semibold text-[#0E0F13] hover:bg-[#FFB020] whitespace-nowrap shrink-0 cursor-pointer"
          >
            <ShoppingBag className="h-4 w-4" />
            <span>Open Cart ({cart.reduce((s, i) => s + i.quantity, 0)})</span>
          </button>
        </div>

        <div className="mt-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="inline-flex rounded-lg border border-white/10 bg-[#16181F] p-1">
            {[
              { id: 'all', label: 'All Listings' },
              { id: 'gadgets', label: 'Laptops & Phones' },
              { id: 'hostels', label: 'Campus Hostels' },
            ].map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setTab(item.id as 'all' | 'gadgets' | 'hostels')}
                className={`rounded-md px-3.5 py-2 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  tab === item.id ? 'bg-[#F59E0B] text-[#0E0F13] font-semibold' : 'text-zinc-300 hover:text-white'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>

          <div className="relative w-full sm:max-w-xs">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-500" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search laptop, phone, UNILAG, LASU..."
              className="w-full rounded-lg border border-white/10 bg-[#16181F] py-2.5 pl-9 pr-3 text-sm text-white placeholder-zinc-500 focus:border-[#F59E0B] focus:outline-none"
            />
          </div>
        </div>

        {(tab === 'all' || tab === 'gadgets') && (
          <section className="mt-10">
            <h2 className="font-display text-xl font-semibold text-white">Laptops & Mobile Gadgets</h2>
            <div className="mt-5 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {filteredProducts.map((prod) => (
                <div
                  key={prod.id}
                  className="flex flex-col justify-between overflow-hidden rounded-xl border border-white/10 bg-[#16181F]"
                >
                  <div>
                    <div className="aspect-[4/3] w-full overflow-hidden bg-[#101116]">
                      <img
                        src={prod.imageUrl || SIFL_ASSETS.gadgetsImg}
                        alt={prod.name}
                        referrerPolicy="no-referrer"
                        className="h-full w-full object-cover"
                      />
                    </div>
                    <div className="p-5">
                      <p className="text-xs text-zinc-400">
                        {prod.category} · {prod.inStock ? 'Available' : 'Sold Out'}
                      </p>
                      <h3 className="mt-1 font-display text-base font-semibold text-white">{prod.name}</h3>
                      <p className="mt-2 text-xs leading-relaxed text-zinc-400">{prod.specs}</p>
                    </div>
                  </div>
                  <div className="flex items-center justify-between border-t border-white/10 px-5 py-4">
                    <span className="font-mono-tabular text-base font-bold text-[#F59E0B]">
                      ₦{prod.priceNaira.toLocaleString('en-NG')}
                    </span>
                    <button
                      type="button"
                      disabled={!prod.inStock}
                      onClick={() =>
                        addToCart({
                          id: prod.id,
                          kind: 'gadget',
                          name: prod.name,
                          subtitle: prod.specs,
                          priceNaira: prod.priceNaira,
                          imageUrl: prod.imageUrl,
                        })
                      }
                      className="inline-flex items-center gap-1.5 rounded-lg bg-[#F59E0B] px-3.5 py-2 text-xs font-semibold text-[#0E0F13] hover:bg-[#FFB020] disabled:opacity-50 cursor-pointer"
                    >
                      <Laptop className="h-3.5 w-3.5" />
                      Add to Cart
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {(tab === 'all' || tab === 'hostels') && (
          <section className="mt-12">
            <h2 className="font-display text-xl font-semibold text-white">Verified Student Hostels</h2>
            <div className="mt-5 grid grid-cols-1 gap-6 sm:grid-cols-2">
              {filteredHostels.map((hos) => (
                <div
                  key={hos.id}
                  className="flex flex-col justify-between overflow-hidden rounded-xl border border-white/10 bg-[#16181F]"
                >
                  <div>
                    <div className="aspect-[4/3] w-full overflow-hidden bg-[#101116]">
                      <img
                        src={hos.imageUrl || SIFL_ASSETS.hostelImg}
                        alt={hos.name}
                        referrerPolicy="no-referrer"
                        className="h-full w-full object-cover"
                      />
                    </div>
                    <div className="p-5">
                      <p className="text-xs text-[#F59E0B]">
                        {hos.campus} · {hos.roomType}
                      </p>
                      <h3 className="mt-1 font-display text-lg font-semibold text-white">{hos.name}</h3>
                      <p className="mt-2 text-xs leading-relaxed text-zinc-400">{hos.amenities}</p>
                    </div>
                  </div>
                  <div className="flex items-center justify-between border-t border-white/10 px-5 py-4">
                    <span className="font-mono-tabular text-base font-bold text-[#F59E0B]">
                      ₦{hos.pricePerYearNaira.toLocaleString('en-NG')}/yr
                    </span>
                    <button
                      type="button"
                      disabled={!hos.available}
                      onClick={() =>
                        addToCart({
                          id: hos.id,
                          kind: 'hostel',
                          name: hos.name,
                          subtitle: `${hos.campus} · ${hos.roomType}`,
                          priceNaira: hos.pricePerYearNaira,
                          imageUrl: hos.imageUrl,
                        })
                      }
                      className="inline-flex items-center gap-1.5 rounded-lg bg-[#F59E0B] px-3.5 py-2 text-xs font-semibold text-[#0E0F13] hover:bg-[#FFB020] disabled:opacity-50 cursor-pointer"
                    >
                      <Building2 className="h-3.5 w-3.5" />
                      Reserve Hostel
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
};
