import React, { useState } from 'react';
import { Minus, Plus, ShoppingBag, Trash2, X, MessageCircle } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { PRIMARY_CALL_PHONE, PRIMARY_WHATSAPP_PHONE, WHATSAPP_DIRECT_URL } from '../lib/firebase';

export const CartDrawer: React.FC = () => {
  const { cart, isCartOpen, setIsCartOpen, updateCartQty, removeFromCart, clearCart, profile } = useAuth();
  const [customerName, setCustomerName] = useState(profile?.name || '');
  const [customerPhone, setCustomerPhone] = useState(profile?.phone || '');
  const [notes, setNotes] = useState('');

  if (!isCartOpen) return null;

  const subtotal = cart.reduce((sum, item) => sum + item.priceNaira * item.quantity, 0);
  const effectiveName = customerName.trim() || profile?.name || 'SIFL Customer';
  const effectivePhone = customerPhone.trim() || profile?.phone || 'Not provided';

  const waLines = [
    'Hello SIFL Store & Housing Desk,',
    `Name: ${effectiveName}`,
    `Phone: ${effectivePhone}`,
    '',
    'Selected Items:',
    ...cart.map(
      (item, idx) =>
        `${idx + 1}. [${item.kind === 'hostel' ? 'Hostel' : 'Gadget'}] ${item.name} x${item.quantity} — ₦${(
          item.priceNaira * item.quantity
        ).toLocaleString('en-NG')}`
    ),
    '',
    `Estimated Total: ₦${subtotal.toLocaleString('en-NG')}`,
    notes.trim() ? `Note: ${notes.trim()}` : '',
  ]
    .filter(Boolean)
    .join('\n');

  const whatsappCheckoutUrl = `${WHATSAPP_DIRECT_URL}?text=${encodeURIComponent(waLines)}`;

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/70 backdrop-blur-sm">
      <div className="flex h-full w-full max-w-md flex-col border-l border-white/10 bg-[#121319] text-white shadow-2xl">
        <div className="flex items-center justify-between border-b border-white/10 px-5 py-4">
          <div className="flex items-center gap-2.5">
            <ShoppingBag className="h-5 w-5 text-[#F59E0B]" />
            <h2 className="font-display text-lg font-semibold">SIFL Order Cart</h2>
          </div>
          <button
            type="button"
            onClick={() => setIsCartOpen(false)}
            className="rounded-lg p-1.5 text-zinc-400 hover:bg-white/5 hover:text-white cursor-pointer"
            aria-label="Close cart"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-5 space-y-4">
          {cart.length === 0 ? (
            <div className="rounded-xl border border-white/10 bg-[#171922] p-8 text-center">
              <p className="text-sm text-zinc-300">Your gadget & hostel cart is empty.</p>
              <p className="mt-1 text-xs text-zinc-500">
                Add laptops, phones, or hostel reservations to generate a direct WhatsApp checkout order.
              </p>
            </div>
          ) : (
            <>
              <div className="space-y-3">
                {cart.map((item) => (
                  <div
                    key={item.id}
                    className="flex items-start justify-between gap-3 rounded-xl border border-white/10 bg-[#171922] p-3.5"
                  >
                    <div className="min-w-0 flex-1">
                      <p className="text-xs text-[#F59E0B]">
                        {item.kind === 'hostel' ? 'Hostel Reservation' : 'Gadget Order'}
                      </p>
                      <h3 className="mt-0.5 text-sm font-semibold text-white truncate">{item.name}</h3>
                      <p className="text-xs text-zinc-400 truncate">{item.subtitle}</p>
                      <p className="mt-1.5 font-mono-tabular text-sm font-semibold text-white">
                        ₦{(item.priceNaira * item.quantity).toLocaleString('en-NG')}
                      </p>
                    </div>
                    <div className="flex flex-col items-end gap-2">
                      <button
                        type="button"
                        onClick={() => removeFromCart(item.id)}
                        className="text-zinc-500 hover:text-red-400 cursor-pointer"
                        aria-label={`Remove ${item.name}`}
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                      <div className="flex items-center gap-1.5 rounded-lg border border-white/10 bg-[#0E0F13] px-1.5 py-1">
                        <button
                          type="button"
                          onClick={() => updateCartQty(item.id, -1)}
                          className="p-0.5 text-zinc-300 hover:text-white cursor-pointer"
                          aria-label="Decrease quantity"
                        >
                          <Minus className="h-3.5 w-3.5" />
                        </button>
                        <span className="w-5 text-center font-mono-tabular text-xs">{item.quantity}</span>
                        <button
                          type="button"
                          onClick={() => updateCartQty(item.id, 1)}
                          className="p-0.5 text-zinc-300 hover:text-white cursor-pointer"
                          aria-label="Increase quantity"
                        >
                          <Plus className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              <div className="space-y-3 border-t border-white/10 pt-4">
                <p className="text-xs font-medium text-zinc-300">Student / Buyer Details for WhatsApp Checkout</p>
                <input
                  type="text"
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  placeholder="Your full name"
                  className="w-full rounded-lg border border-white/10 bg-[#0E0F13] px-3.5 py-2.5 text-sm text-white placeholder-zinc-500 focus:border-[#F59E0B] focus:outline-none"
                />
                <input
                  type="tel"
                  value={customerPhone}
                  onChange={(e) => setCustomerPhone(e.target.value)}
                  placeholder="WhatsApp phone number (e.g. 080...)"
                  className="w-full rounded-lg border border-white/10 bg-[#0E0F13] px-3.5 py-2.5 text-sm text-white placeholder-zinc-500 focus:border-[#F59E0B] focus:outline-none"
                />
                <input
                  type="text"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Preferred campus / delivery note (optional)"
                  className="w-full rounded-lg border border-white/10 bg-[#0E0F13] px-3.5 py-2.5 text-sm text-white placeholder-zinc-500 focus:border-[#F59E0B] focus:outline-none"
                />
              </div>
            </>
          )}
        </div>

        {cart.length > 0 && (
          <div className="border-t border-white/10 bg-[#16181F] p-5 space-y-3">
            <div className="flex items-center justify-between text-sm">
              <span className="text-zinc-400">Order Total (Pay on Inspection / Direct)</span>
              <span className="font-mono-tabular text-lg font-bold text-[#F59E0B]">
                ₦{subtotal.toLocaleString('en-NG')}
              </span>
            </div>
            <p className="text-[11px] text-zinc-400">
              Online Paystack gateway is dormant. Checkout sends your itemized order to SIFL WhatsApp ({PRIMARY_WHATSAPP_PHONE}). Calls: {PRIMARY_CALL_PHONE}.
            </p>
            <div className="flex gap-2">
              <a
                href={whatsappCheckoutUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex flex-1 items-center justify-center gap-2 rounded-lg bg-[#F59E0B] px-4 py-3 text-sm font-semibold text-[#0E0F13] hover:bg-[#FFB020] transition-colors"
              >
                <MessageCircle className="h-4 w-4" />
                Checkout on WhatsApp
              </a>
              <button
                type="button"
                onClick={clearCart}
                className="rounded-lg border border-white/10 px-3.5 py-3 text-xs font-medium text-zinc-300 hover:bg-white/5 cursor-pointer"
              >
                Clear
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
