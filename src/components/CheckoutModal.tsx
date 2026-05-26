import React, { useState } from 'react';
import { X, Lock, CheckCircle2, Download, CreditCard, ChevronRight, Key, ArrowRight, Loader } from 'lucide-react';
import { CartItem, Order } from '../types';

interface CheckoutModalProps {
  cart: CartItem[];
  subtotal: number;
  onClose: () => void;
  onSuccess: (order: Order) => void;
}

export const CheckoutModal: React.FC<CheckoutModalProps> = ({ cart, subtotal, onClose, onSuccess }) => {
  const [customerName, setCustomerName] = useState('');
  const [customerEmail, setCustomerEmail] = useState('');
  const [cardNumber, setCardNumber] = useState('');
  const [cardExpiry, setCardExpiry] = useState('');
  const [cardCvv, setCardCvv] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [billingError, setBillingError] = useState<string | null>(null);
  const [finalizedOrder, setFinalizedOrder] = useState<Order | null>(null);

  const handleSimulatePayment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!customerName.trim() || !customerEmail.trim()) {
      setBillingError('Please enter high validity contact details.');
      return;
    }
    if (!cardNumber || cardNumber.replace(/\s/g, '').length < 15) {
      setBillingError('Please input a valid credit card transaction token.');
      return;
    }

    setBillingError(null);
    setIsProcessing(true);

    try {
      // Direct call to back-end checkout verification proxy to securely finalize order on server
      const response = await fetch('/api/checkout', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          customerName,
          customerEmail,
          cartItems: cart,
        }),
      });

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error || 'Server rejected checkout process.');
      }

      const data = await response.json();
      setFinalizedOrder(data.order);
      onSuccess(data.order);
    } catch (err: any) {
      console.error(err);
      setBillingError(err.message || 'Payment processing gateway error. Please try again.');
    } finally {
      setIsProcessing(false);
    }
  };

  const handleCardNumberChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value.replace(/\D/g, '');
    const formatted = value.match(/.{1,4}/g)?.join(' ') || value;
    setCardNumber(formatted.substring(0, 19));
  };

  const handleExpiryChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value.replace(/\D/g, '');
    let formatted = value;
    if (value.length > 2) {
      formatted = `${value.substring(0, 2)}/${value.substring(2, 4)}`;
    }
    setCardExpiry(formatted.substring(0, 5));
  };

  return (
    <div 
      className="fixed inset-0 bg-gray-900/80 backdrop-blur-sm flex items-center justify-center p-4 z-50 font-sans cursor-default animate-in fade-in"
      id="checkout-overlay"
    >
      <div 
        className="bg-white rounded-3xl shadow-2xl border border-gray-100 max-w-4xl w-full max-h-[90vh] overflow-hidden flex flex-col md:flex-row animate-in zoom-in-95 duration-150"
        id="checkout-dialog"
      >
        {/* Left Side: Receipt Actions on success, Card Form on progress */}
        <div className="flex-1 p-6 md:p-8 overflow-y-auto" id="checkout-left-form-section">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl md:text-2xl font-extrabold text-gray-900 flex items-center gap-2">
              {finalizedOrder ? 'Order Confirmed!' : 'Secure Web Checkout'}
            </h2>
            {!finalizedOrder && (
              <button 
                onClick={onClose}
                className="text-gray-400 hover:text-gray-600 hover:bg-gray-50 p-2 rounded-full transition-colors"
                id="checkout-close-btn"
              >
                <X className="w-5 h-5" />
              </button>
            )}
          </div>

          {finalizedOrder ? (
            <div className="space-y-6" id="checkout-confirmed-panel">
              <div className="bg-emerald-50 text-emerald-800 p-5 rounded-2xl border border-emerald-100 space-y-2 flex flex-col items-center text-center">
                <CheckCircle2 className="w-12 h-12 text-emerald-500 mb-1" />
                <h3 className="font-bold text-lg">Thank you, {finalizedOrder.customerName}!</h3>
                <p className="text-sm max-w-md text-emerald-700">
                  Your purchase was authenticated securely. We&apos;ve generated your digital products. You can download them instantly below.
                </p>
                <p className="text-xs text-gray-400 font-mono mt-1">Transaction ID: {finalizedOrder.paymentId}</p>
              </div>

              <div className="space-y-4">
                <h4 className="font-bold text-gray-900 text-sm tracking-wide uppercase">Your Digital Deliverables</h4>
                <div className="space-y-3">
                  {finalizedOrder.items.map((item, idx) => (
                    <div 
                      key={idx}
                      className="bg-gray-50 border border-gray-100 p-4 rounded-2xl flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                    >
                      <div className="space-y-1">
                        <p className="font-semibold text-gray-900 text-sm">{item.title}</p>
                        <div className="flex items-center gap-1.5 text-xs text-gray-500">
                          <Key className="w-3.5 h-3.5 text-blue-500" />
                          <span className="font-mono bg-blue-50 text-blue-800 px-1.5 py-0.5 rounded text-[10px]">
                            License: {item.licenseKey}
                          </span>
                        </div>
                      </div>
                      <a 
                        href="#"
                        onClick={(e) => {
                          e.preventDefault();
                          // Simulating standard delivery file download
                          alert(`Downloading product package for ${item.title}.\nLicense key encoded: ${item.licenseKey}\nReady for offline study!`);
                        }}
                        className="bg-blue-600 hover:bg-blue-700 text-white text-xs px-4 py-2.5 rounded-xl font-medium inline-flex items-center justify-center gap-2 transition-all hover:-translate-y-0.5 shrink-0"
                      >
                        <Download className="w-4 h-4" />
                        Download PDF/ZIP
                      </a>
                    </div>
                  ))}
                </div>
              </div>

              <div className="pt-4 border-t border-gray-100 flex justify-end">
                <button
                  onClick={onClose}
                  className="bg-gray-900 hover:bg-gray-800 text-white text-sm px-6 py-3 rounded-xl font-bold transition-transform active:scale-95 flex items-center gap-2"
                >
                  Return to Store
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSimulatePayment} className="space-y-5" id="checkout-form">
              {billingError && (
                <div className="p-4 bg-rose-50 text-rose-800 text-xs rounded-xl border border-rose-100 font-medium">
                  {billingError}
                </div>
              )}

              <div className="space-y-3">
                <label className="block text-xs font-semibold text-gray-600 font-mono uppercase tracking-wider">
                  Contact Information
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <input
                      type="text"
                      placeholder="Your Full Name"
                      value={customerName}
                      onChange={(e) => setCustomerName(e.target.value)}
                      className="w-full bg-gray-50 border border-gray-100 text-gray-900 text-sm px-4 py-3 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white transition-all placeholder-gray-400"
                      required
                      id="checkout-name"
                    />
                  </div>
                  <div>
                    <input
                      type="email"
                      placeholder="Email for digital delivery"
                      value={customerEmail}
                      onChange={(e) => setCustomerEmail(e.target.value)}
                      className="w-full bg-gray-50 border border-gray-100 text-gray-900 text-sm px-4 py-3 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white transition-all placeholder-gray-400"
                      required
                      id="checkout-email"
                    />
                  </div>
                </div>
              </div>

              <div className="space-y-3 pt-2">
                <div className="flex items-center justify-between">
                  <label className="block text-xs font-semibold text-gray-600 font-mono uppercase tracking-wider">
                    Credit Card Details
                  </label>
                  <div className="flex items-center gap-1 text-gray-400 text-xs">
                    <Lock className="w-3.5 h-3.5 text-emerald-500" />
                    <span className="font-mono text-[10px] text-emerald-600">Encrypted (TLS 1.3)</span>
                  </div>
                </div>

                <div className="space-y-3 bg-gray-50/60 p-4 rounded-2xl border border-gray-100">
                  <div className="relative">
                    <span className="absolute left-4 top-3.5 text-gray-400">
                      <CreditCard className="w-5 h-5 animate-pulse text-blue-500" />
                    </span>
                    <input
                      type="text"
                      placeholder="Card Number (simulated format: 4111 2222 ...)"
                      value={cardNumber}
                      onChange={handleCardNumberChange}
                      className="w-full bg-white border border-gray-100 text-gray-900 text-sm pl-11 pr-4 py-3 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white transition-all font-mono placeholder-gray-400"
                      required
                      id="checkout-card"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <input
                      type="text"
                      placeholder="MM/YY"
                      value={cardExpiry}
                      onChange={handleExpiryChange}
                      className="w-full bg-white border border-gray-100 text-gray-900 text-sm px-4 py-3 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white transition-all font-mono placeholder-gray-400 text-center"
                      required
                      id="checkout-expiry"
                    />
                    <input
                      type="password"
                      placeholder="CVV"
                      value={cardCvv}
                      onChange={(e) => setCardCvv(e.target.value.replace(/\D/g, '').substring(0, 4))}
                      className="w-full bg-white border border-gray-100 text-gray-900 text-sm px-4 py-3 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white transition-all font-mono placeholder-gray-400 text-center"
                      required
                      id="checkout-cvv"
                    />
                  </div>
                </div>
              </div>

              <div className="pt-4 border-t border-gray-100 space-y-3">
                <button
                  type="submit"
                  disabled={isProcessing}
                  className="w-full bg-blue-600 hover:bg-blue-700 text-white py-4 rounded-xl font-bold flex items-center justify-center gap-3 transition-all hover:scale-[1.01] active:scale-95 disabled:opacity-75 disabled:hover:scale-100 text-sm md:text-base shadow-lg shadow-blue-500/20"
                  id="checkout-submit-btn"
                >
                  {isProcessing ? (
                    <>
                      <Loader className="w-5 h-5 animate-spin" />
                      Tokenizing encrypted transaction...
                    </>
                  ) : (
                    <>
                      <Lock className="w-4 h-4 shrink-0 text-blue-100" />
                      Authorize &amp; Complete Payment (${subtotal.toFixed(2)})
                    </>
                  )}
                </button>
                <div className="flex items-center justify-center gap-1 text-[10px] text-gray-400 select-none">
                  <span>Secured by Coursezy Pay Engine. No real money deducted.</span>
                </div>
              </div>
            </form>
          )}
        </div>

        {/* Right Side: Order Summary */}
        <div className="w-full md:w-80 bg-gray-50 border-t md:border-t-0 md:border-l border-gray-150 p-6 md:p-8 flex flex-col justify-between" id="checkout-right-summary-section">
          <div>
            <h3 className="font-bold text-gray-900 text-sm uppercase tracking-wider mb-4 font-mono">
              Purchase Summary
            </h3>
            <div className="space-y-4 max-h-[180px] md:max-h-[300px] overflow-y-auto pr-1" id="checkout-summary-items">
              {cart.map((item) => (
                <div key={item.product.id} className="flex gap-3 text-sm">
                  <div className="w-12 h-12 rounded-xl border border-gray-200 overflow-hidden shrink-0">
                    <img 
                      src={item.product.imageUrl} 
                      alt={item.product.title} 
                      className="w-full h-full object-cover" 
                      referrerPolicy="no-referrer"
                    />
                  </div>
                  <div className="flex-1 min-w-0">
                    <h5 className="font-semibold text-gray-900 truncate leading-snug">{item.product.title}</h5>
                    <p className="text-xs text-gray-500 font-mono mt-0.5">${item.product.price.toFixed(2)}</p>
                  </div>
                  <div className="text-right shrink-0">
                    <span className="text-xs font-bold text-gray-600 bg-gray-200 px-1.5 py-0.5 rounded-md font-mono">
                      x{item.quantity}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="mt-6 pt-6 border-t border-gray-200 space-y-2">
            <div className="flex items-center justify-between text-xs text-gray-500">
              <span>Items Total:</span>
              <span className="font-mono">${subtotal.toFixed(2)}</span>
            </div>
            <div className="flex items-center justify-between text-xs text-gray-500">
              <span>Encrypted Handling:</span>
              <span className="font-mono text-emerald-600 uppercase font-semibold text-[9px] bg-emerald-50 px-1.5 py-0.5 rounded">
                FREE
              </span>
            </div>
            <div className="flex items-center justify-between text-base font-extrabold text-gray-900 pt-2 border-t border-dashed border-gray-200">
              <span>Final Total:</span>
              <span className="font-mono text-blue-600 text-lg">${subtotal.toFixed(2)}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
