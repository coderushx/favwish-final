import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { useApp } from '../context/AppContext';
import { Address, Order } from '../types';
import { ShieldCheck, Truck, CreditCard, CheckCircle2, AlertCircle, Smartphone, Banknote } from 'lucide-react';
import { ROYAL_EASE, ROYAL_SPRING, fadeUpVariants } from '../lib/motion';
import { sanitizeImageUrl, sanitizeText } from '../lib/sanitize';

export const CheckoutPage: React.FC = () => {
  const {
    cart,
    addresses,
    addAddress,
    placeOrder,
    setPage,
    promoApplied,
  } = useApp();

  const defaultAddr = addresses.find(a => a.isDefault) || addresses[0];
  const [selectedAddressId, setSelectedAddressId] = useState<string>(defaultAddr?.id || 'new');
  const [paymentMethod, setPaymentMethod] = useState<'card' | 'upi' | 'cod'>('card');
  const [placedOrderDetails, setPlacedOrderDetails] = useState<Order | null>(null);
  const [checkoutError, setCheckoutError] = useState<string | null>(null);

  const [fullName, setFullName] = useState('');
  const [streetAddress, setStreetAddress] = useState('');
  const [city, setCity] = useState('');
  const [state, setState] = useState('');
  const [zipCode, setZipCode] = useState('');
  const [phone, setPhone] = useState('');
  const [saveAsDefault, setSaveAsDefault] = useState(false);

  const [cardNumber, setCardNumber] = useState('');
  const [cardExpiry, setCardExpiry] = useState('');
  const [cardCvv, setCardCvv] = useState('');

  const subtotal = cart.reduce((acc, item) => acc + item.product.price * item.quantity, 0);
  const discount = promoApplied ? (subtotal * promoApplied.discountPercentage) / 100 : 0;
  const shippingCost = subtotal >= 999 ? 0 : 99;
  const total = subtotal - discount + shippingCost;

  const handleAddNewAddress = (e: React.FormEvent) => {
    e.preventDefault();
    const safeName = sanitizeText(fullName, 100);
    const safeStreet = sanitizeText(streetAddress, 200);
    const safeCity = sanitizeText(city, 80);
    const safeState = sanitizeText(state, 80);
    const safeZip = sanitizeText(zipCode, 20);
    const safePhone = sanitizeText(phone, 30);

    if (!safeName || !safeStreet || !safeCity || !safeState || !safeZip || !safePhone) return;

    const newAddr: Omit<Address, 'id'> = {
      name: safeName,
      street: safeStreet,
      city: safeCity,
      state: safeState,
      zipCode: safeZip,
      phone: safePhone,
      isDefault: saveAsDefault
    };

    addAddress(newAddr);
    setFullName('');
    setStreetAddress('');
    setCity('');
    setState('');
    setZipCode('');
    setPhone('');
    setSaveAsDefault(false);
    setCheckoutError(null);
  };

  const handlePlaceOrderSubmit = () => {
    setCheckoutError(null);
    let finalAddress = addresses.find(a => a.id === selectedAddressId);

    if (selectedAddressId === 'new') {
      const safeName = sanitizeText(fullName, 100);
      const safeStreet = sanitizeText(streetAddress, 200);
      const safeCity = sanitizeText(city, 80);
      const safeState = sanitizeText(state, 80);
      const safeZip = sanitizeText(zipCode, 20);
      const safePhone = sanitizeText(phone, 30);

      if (!safeName || !safeStreet || !safeCity || !safeState || !safeZip || !safePhone) {
        setCheckoutError('Please complete the shipping address fields or select a saved address.');
        return;
      }
      finalAddress = {
        id: `addr-${Date.now()}`,
        name: safeName,
        street: safeStreet,
        city: safeCity,
        state: safeState,
        zipCode: safeZip,
        phone: safePhone,
        isDefault: false
      };
    }

    if (!finalAddress) {
      setCheckoutError('Please select or enter a shipping address.');
      return;
    }

    const digitsOnly = cardNumber.replace(/\D/g, '');
    const last4 = digitsOnly.length >= 4 ? digitsOnly.slice(-4) : '4242';
    const payMethodLabel =
      paymentMethod === 'card'
        ? `Card •••• ${last4}`
        : paymentMethod === 'upi'
          ? 'UPI Instant Transfer'
          : 'Cash on Delivery (COD)';

    const ord = placeOrder(finalAddress, payMethodLabel);
    setCardNumber('');
    setCardExpiry('');
    setCardCvv('');
    setPlacedOrderDetails(ord);
  };

  if (placedOrderDetails) {
    return (
      <motion.div
        variants={fadeUpVariants}
        initial="hidden"
        animate="visible"
        className="max-w-3xl mx-auto px-4 py-16 text-center"
        id="success-screen"
      >
        <motion.div
          initial={{ scale: 0.5, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={ROYAL_SPRING}
          className="w-18 h-18 bg-emerald-50 text-emerald-700 rounded-sm flex items-center justify-center border border-emerald-200 mx-auto mb-6"
        >
          <CheckCircle2 size={36} strokeWidth={1.7} />
        </motion.div>

        <p className="text-[11px] uppercase tracking-[0.2em] text-brand-gold font-semibold mb-1.5">
          Order Confirmed
        </p>
        <h1 className="font-serif font-semibold text-3xl text-brand-maroon leading-tight">
          Your Keepsakes Are Being Prepared
        </h1>
        <p className="text-sm text-brand-muted max-w-lg mx-auto mt-2 leading-relaxed font-sans">
          Your order is confirmed. Our artisans are finishing your custom presentation in velvet-lined royal boxes.
        </p>

        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, delay: 0.12, ease: ROYAL_EASE }}
          className="mt-8 bg-brand-ivory p-6 rounded-sm border border-brand-pink text-left max-w-xl mx-auto flex flex-col gap-4 font-sans text-xs shadow-sm"
        >
          <div className="flex justify-between border-b border-brand-pink/50 pb-3">
            <div>
              <span className="text-brand-muted font-semibold uppercase text-[10px] tracking-wider">Order Number</span>
              <strong className="block text-sm text-brand-maroon font-mono mt-0.5">{placedOrderDetails.id}</strong>
            </div>
            <div className="text-right">
              <span className="text-brand-muted font-semibold uppercase text-[10px] tracking-wider">Tracking Number</span>
              <strong className="block text-sm text-brand-wine font-mono mt-0.5">{placedOrderDetails.trackingNumber}</strong>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <span className="text-brand-muted font-semibold uppercase text-[10px] tracking-wider">Shipped To</span>
              <strong className="block text-brand-dark mt-1 leading-normal">
                {placedOrderDetails.address.name}<br />
                {placedOrderDetails.address.street}<br />
                {placedOrderDetails.address.city}, {placedOrderDetails.address.state} {placedOrderDetails.address.zipCode}
              </strong>
            </div>
            <div>
              <span className="text-brand-muted font-semibold uppercase text-[10px] tracking-wider">Estimated Arrival</span>
              <strong className="block text-emerald-800 text-sm font-semibold mt-1">
                {new Date(Date.now() + 3 * 24 * 60 * 60 * 1000).toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}
              </strong>
              <span className="text-[10px] text-brand-muted block mt-1">Insured Express Dispatch</span>
            </div>
          </div>

          <div className="pt-3 flex justify-between items-center bg-brand-blush/60 p-3 rounded-sm border border-brand-pink">
            <span className="text-brand-maroon font-semibold flex items-center gap-1.5">
              <Truck size={14} className="text-brand-gold" /> Status:
            </span>
            <span className="bg-brand-maroon text-brand-gold-light font-semibold py-0.5 px-2.5 rounded-sm text-[10px] uppercase tracking-wider">
              {placedOrderDetails.status}
            </span>
          </div>
        </motion.div>

        <div className="flex gap-4 justify-center mt-10">
          <motion.button
            whileTap={{ scale: 0.97 }}
            onClick={() => setPage('home')}
            className="bg-brand-ivory hover:bg-brand-blush text-brand-maroon font-semibold text-xs px-6 py-3 rounded-sm border border-brand-pink transition-colors uppercase tracking-wider cursor-pointer"
          >
            Back To Home
          </motion.button>
          <motion.button
            whileTap={{ scale: 0.97 }}
            onClick={() => {
              setPage('account');
              setTimeout(() => {
                const el = document.getElementById('orders-section');
                if (el) el.scrollIntoView({ behavior: 'smooth' });
              }, 100);
            }}
            className="bg-brand-maroon hover:bg-brand-wine text-brand-gold-light font-semibold text-xs px-6 py-3 rounded-sm border border-brand-gold/50 transition-colors uppercase tracking-wider cursor-pointer"
          >
            View Order History
          </motion.button>
        </div>
      </motion.div>
    );
  }

  if (cart.length === 0) {
    return (
      <motion.div
        variants={fadeUpVariants}
        initial="hidden"
        animate="visible"
        className="max-w-3xl mx-auto px-4 py-16 text-center"
      >
        <AlertCircle size={44} className="text-brand-rose mx-auto mb-4" />
        <h2 className="font-serif font-semibold text-2xl text-brand-maroon">Your Bag is Empty</h2>
        <p className="text-sm text-brand-muted mt-2 mb-6">Select at least one keepsake before proceeding to checkout.</p>
        <motion.button
          whileTap={{ scale: 0.97 }}
          onClick={() => setPage('shop')}
          className="bg-brand-maroon text-brand-cream text-xs font-semibold px-6 py-2.5 rounded-sm hover:bg-brand-wine transition-colors cursor-pointer"
        >
          Browse Catalog
        </motion.button>
      </motion.div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 md:px-6 py-8 font-sans" id="checkout-page-root">
      <motion.div
        variants={fadeUpVariants}
        initial="hidden"
        animate="visible"
        className="mb-8"
      >
        <p className="text-[11px] uppercase tracking-[0.2em] text-brand-gold font-semibold mb-1">
          FavWish Dispatch
        </p>
        <h1 className="font-serif font-semibold text-2xl md:text-3xl text-brand-maroon">
          Secure Registry Checkout
        </h1>
      </motion.div>

      <AnimatePresence>
        {checkoutError && (
          <motion.div
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className="mb-6 bg-brand-blush border border-brand-rose/50 text-brand-maroon px-4 py-3 rounded-sm text-xs flex items-center gap-2"
          >
            <AlertCircle size={15} className="text-brand-rose shrink-0" />
            <span>{checkoutError}</span>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* LEFT CONFIGURATOR */}
        <motion.div
          variants={fadeUpVariants}
          initial="hidden"
          animate="visible"
          className="lg:col-span-8 flex flex-col gap-6"
        >
          {/* STEP 1 */}
          <div className="bg-brand-ivory rounded-sm border border-brand-pink p-6 flex flex-col gap-4">
            <h2 className="font-serif font-semibold text-xl text-brand-maroon flex items-center gap-2.5">
              <span className="w-6 h-6 rounded-sm bg-brand-maroon text-brand-gold-light text-xs flex items-center justify-center font-mono font-semibold">1</span>
              Shipping Registry Address
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-2">
              {addresses.map(addr => (
                <label
                  key={addr.id}
                  className={`border p-4 rounded-sm cursor-pointer flex gap-3 transition-colors relative ${
                    selectedAddressId === addr.id
                      ? 'border-brand-maroon bg-brand-blush/70'
                      : 'border-brand-pink bg-brand-cream/40 hover:border-brand-gold'
                  }`}
                >
                  <input
                    type="radio"
                    name="address-option"
                    checked={selectedAddressId === addr.id}
                    onChange={() => setSelectedAddressId(addr.id)}
                    className="mt-0.5 accent-brand-maroon w-4 h-4"
                  />
                  <div className="text-xs text-brand-muted flex flex-col gap-0.5 leading-normal">
                    <span className="font-semibold text-brand-maroon text-sm flex items-center gap-1.5">
                      {addr.name}
                      {addr.isDefault && (
                        <span className="bg-brand-gold-light text-brand-maroon text-[8px] px-1.5 py-0.5 rounded-sm border border-brand-gold/40 uppercase font-semibold tracking-wider">
                          Default
                        </span>
                      )}
                    </span>
                    <span>{addr.street}</span>
                    <span>{addr.city}, {addr.state} {addr.zipCode}</span>
                    <span className="font-mono text-[11px]">Phone: {addr.phone}</span>
                  </div>
                </label>
              ))}

              <label
                className={`border p-4 rounded-sm cursor-pointer flex gap-3 transition-colors ${
                  selectedAddressId === 'new'
                    ? 'border-brand-maroon bg-brand-blush/70'
                    : 'border-brand-pink bg-brand-cream/40 hover:border-brand-gold'
                }`}
              >
                <input
                  type="radio"
                  name="address-option"
                  checked={selectedAddressId === 'new'}
                  onChange={() => setSelectedAddressId('new')}
                  className="mt-0.5 accent-brand-maroon w-4 h-4"
                />
                <div className="text-xs">
                  <span className="font-semibold text-brand-maroon text-sm block">Ship to a New Address</span>
                  <span className="text-brand-muted mt-1 block">Enter recipient delivery details below</span>
                </div>
              </label>
            </div>

            <AnimatePresence>
              {selectedAddressId === 'new' && (
                <motion.form
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                  transition={{ duration: 0.25, ease: ROYAL_EASE }}
                  onSubmit={handleAddNewAddress}
                  className="border-t border-brand-pink/60 pt-4 flex flex-col gap-3 text-xs overflow-hidden"
                >
                  <h3 className="font-serif font-semibold text-brand-maroon text-sm">New Recipient Address</h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div className="flex flex-col gap-1">
                      <label className="text-brand-muted font-semibold uppercase text-[10px] tracking-wider">Full Name</label>
                      <input
                        type="text"
                        required
                        maxLength={100}
                        value={fullName}
                        onChange={(e) => setFullName(e.target.value)}
                        placeholder="e.g. Juliet Capulet"
                        className="px-3.5 py-2.5 border border-brand-pink bg-brand-cream/50 rounded-sm focus:outline-none focus:border-brand-gold"
                      />
                    </div>
                    <div className="flex flex-col gap-1">
                      <label className="text-brand-muted font-semibold uppercase text-[10px] tracking-wider">Phone Number</label>
                      <input
                        type="tel"
                        required
                        maxLength={30}
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        placeholder="+1 (555) 786-1212"
                        className="px-3.5 py-2.5 border border-brand-pink bg-brand-cream/50 rounded-sm focus:outline-none focus:border-brand-gold font-mono"
                      />
                    </div>
                  </div>

                  <div className="flex flex-col gap-1">
                    <label className="text-brand-muted font-semibold uppercase text-[10px] tracking-wider">Street Address</label>
                    <input
                      type="text"
                      required
                      maxLength={200}
                      value={streetAddress}
                      onChange={(e) => setStreetAddress(e.target.value)}
                      placeholder="e.g. 14 Rose Garden Terrace"
                      className="px-3.5 py-2.5 border border-brand-pink bg-brand-cream/50 rounded-sm focus:outline-none focus:border-brand-gold"
                    />
                  </div>

                  <div className="grid grid-cols-3 gap-3">
                    <div className="flex flex-col gap-1">
                      <label className="text-brand-muted font-semibold uppercase text-[10px] tracking-wider">City</label>
                      <input
                        type="text"
                        required
                        maxLength={80}
                        value={city}
                        onChange={(e) => setCity(e.target.value)}
                        placeholder="Verona"
                        className="px-3.5 py-2.5 border border-brand-pink bg-brand-cream/50 rounded-sm focus:outline-none focus:border-brand-gold"
                      />
                    </div>
                    <div className="flex flex-col gap-1">
                      <label className="text-brand-muted font-semibold uppercase text-[10px] tracking-wider">State</label>
                      <input
                        type="text"
                        required
                        maxLength={80}
                        value={state}
                        onChange={(e) => setState(e.target.value)}
                        placeholder="CA"
                        className="px-3.5 py-2.5 border border-brand-pink bg-brand-cream/50 rounded-sm focus:outline-none focus:border-brand-gold"
                      />
                    </div>
                    <div className="flex flex-col gap-1">
                      <label className="text-brand-muted font-semibold uppercase text-[10px] tracking-wider">Zip Code</label>
                      <input
                        type="text"
                        required
                        maxLength={20}
                        value={zipCode}
                        onChange={(e) => setZipCode(e.target.value)}
                        placeholder="94103"
                        className="px-3.5 py-2.5 border border-brand-pink bg-brand-cream/50 rounded-sm focus:outline-none focus:border-brand-gold font-mono"
                      />
                    </div>
                  </div>

                  <div className="flex items-center gap-2 mt-1">
                    <input
                      type="checkbox"
                      checked={saveAsDefault}
                      onChange={(e) => setSaveAsDefault(e.target.checked)}
                      className="rounded-sm w-4 h-4 border-brand-pink cursor-pointer accent-brand-maroon"
                      id="save-default-check"
                    />
                    <label htmlFor="save-default-check" className="text-xs text-brand-muted cursor-pointer">
                      Save this address to my Saved Profiles
                    </label>
                  </div>

                  <motion.button
                    whileTap={{ scale: 0.97 }}
                    type="submit"
                    className="bg-brand-maroon hover:bg-brand-wine text-brand-cream font-semibold py-2.5 px-6 rounded-sm transition-colors cursor-pointer self-start"
                  >
                    Save Address Profile
                  </motion.button>
                </motion.form>
              )}
            </AnimatePresence>
          </div>

          {/* STEP 2 */}
          <div className="bg-brand-ivory rounded-sm border border-brand-pink p-6 flex flex-col gap-4">
            <h2 className="font-serif font-semibold text-xl text-brand-maroon flex items-center gap-2.5">
              <span className="w-6 h-6 rounded-sm bg-brand-maroon text-brand-gold-light text-xs flex items-center justify-center font-mono font-semibold">2</span>
              Payment Method (Simulated)
            </h2>

            <div className="flex flex-col gap-3">
              {/* Card option */}
              <label
                className={`border p-4 rounded-sm cursor-pointer flex items-start gap-3 transition-colors ${
                  paymentMethod === 'card'
                    ? 'border-brand-maroon bg-brand-blush/70'
                    : 'border-brand-pink bg-brand-cream/40 hover:border-brand-gold'
                }`}
              >
                <input
                  type="radio"
                  name="payment-option"
                  checked={paymentMethod === 'card'}
                  onChange={() => setPaymentMethod('card')}
                  className="mt-1 accent-brand-maroon w-4 h-4"
                />
                <div className="flex-1 text-xs">
                  <span className="font-semibold text-brand-maroon text-sm flex items-center gap-1.5">
                    <CreditCard size={15} className="text-brand-gold" /> Credit / Debit Card
                  </span>
                  <span className="text-brand-muted block mt-0.5">Simulated card authorization gateway</span>

                  <AnimatePresence>
                    {paymentMethod === 'card' && (
                      <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        exit={{ opacity: 0, height: 0 }}
                        transition={{ duration: 0.22, ease: ROYAL_EASE }}
                        className="mt-4 grid grid-cols-3 gap-3 border-t border-brand-pink/60 pt-4 overflow-hidden"
                      >
                        <div className="col-span-3 flex flex-col gap-1">
                          <label className="text-[10px] text-brand-muted font-semibold uppercase">Card Number</label>
                          <input
                            type="text"
                            maxLength={23}
                            autoComplete="cc-number"
                            value={cardNumber}
                            onChange={(e) => setCardNumber(e.target.value)}
                            placeholder="4242 4242 4242 4242"
                            className="px-3 py-2 border border-brand-pink bg-brand-ivory rounded-sm text-xs font-mono focus:outline-none focus:border-brand-gold"
                          />
                        </div>
                        <div className="col-span-2 flex flex-col gap-1">
                          <label className="text-[10px] text-brand-muted font-semibold uppercase">Expiry Date</label>
                          <input
                            type="text"
                            maxLength={7}
                            autoComplete="cc-exp"
                            value={cardExpiry}
                            onChange={(e) => setCardExpiry(e.target.value)}
                            placeholder="MM/YY"
                            className="px-3 py-2 border border-brand-pink bg-brand-ivory rounded-sm text-xs font-mono focus:outline-none focus:border-brand-gold"
                          />
                        </div>
                        <div className="col-span-1 flex flex-col gap-1">
                          <label className="text-[10px] text-brand-muted font-semibold uppercase">CVV</label>
                          <input
                            type="password"
                            maxLength={4}
                            autoComplete="cc-csc"
                            value={cardCvv}
                            onChange={(e) => setCardCvv(e.target.value)}
                            placeholder="•••"
                            className="px-3 py-2 border border-brand-pink bg-brand-ivory rounded-sm text-xs font-mono focus:outline-none focus:border-brand-gold"
                          />
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              </label>

              {/* UPI option */}
              <label
                className={`border p-4 rounded-sm cursor-pointer flex items-start gap-3 transition-colors ${
                  paymentMethod === 'upi'
                    ? 'border-brand-maroon bg-brand-blush/70'
                    : 'border-brand-pink bg-brand-cream/40 hover:border-brand-gold'
                }`}
              >
                <input
                  type="radio"
                  name="payment-option"
                  checked={paymentMethod === 'upi'}
                  onChange={() => setPaymentMethod('upi')}
                  className="mt-1 accent-brand-maroon w-4 h-4"
                />
                <div className="text-xs flex-1">
                  <span className="font-semibold text-brand-maroon text-sm flex items-center gap-1.5">
                    <Smartphone size={15} className="text-brand-gold" /> UPI (Instant Transfer)
                  </span>
                  <span className="text-brand-muted block mt-0.5">Pay with any UPI application</span>
                  <AnimatePresence>
                    {paymentMethod === 'upi' && (
                      <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        exit={{ opacity: 0, height: 0 }}
                        transition={{ duration: 0.2, ease: ROYAL_EASE }}
                        className="mt-3 text-[11px] bg-brand-ivory border border-brand-pink text-brand-maroon p-2.5 rounded-sm font-medium leading-normal overflow-hidden"
                      >
                        Instant verification enabled. A simulated QR request will be generated on confirmation.
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              </label>

              {/* COD option */}
              <label
                className={`border p-4 rounded-sm cursor-pointer flex items-start gap-3 transition-colors ${
                  paymentMethod === 'cod'
                    ? 'border-brand-maroon bg-brand-blush/70'
                    : 'border-brand-pink bg-brand-cream/40 hover:border-brand-gold'
                }`}
              >
                <input
                  type="radio"
                  name="payment-option"
                  checked={paymentMethod === 'cod'}
                  onChange={() => setPaymentMethod('cod')}
                  className="mt-1 accent-brand-maroon w-4 h-4"
                />
                <div className="text-xs">
                  <span className="font-semibold text-brand-maroon text-sm flex items-center gap-1.5">
                    <Banknote size={15} className="text-brand-gold" /> Cash on Delivery (COD)
                  </span>
                  <span className="text-brand-muted block mt-0.5">Pay upon delivery of your ribboned presentation box</span>
                </div>
              </label>
            </div>
          </div>
        </motion.div>

        {/* RIGHT ORDER SUMMARY */}
        <motion.div
          variants={fadeUpVariants}
          initial="hidden"
          animate="visible"
          className="lg:col-span-4 flex flex-col gap-4"
        >
          <div className="bg-brand-ivory rounded-sm border border-brand-pink p-6 flex flex-col gap-4 text-xs font-sans">
            <h3 className="font-serif font-semibold text-lg text-brand-maroon border-b border-brand-pink/60 pb-3">
              Order Basket
            </h3>

            <div className="flex flex-col gap-3 max-h-56 overflow-y-auto pr-1">
              {cart.map(item => {
                const safeThumb = sanitizeImageUrl(item.product.image) || '/favicon.ico';
                return (
                  <div key={item.id} className="flex gap-2.5 items-center justify-between pb-2.5 border-b border-brand-pink/40 last:border-0 last:pb-0">
                    <div className="flex gap-2.5 items-center">
                      <img src={safeThumb} alt={item.product.name} className="w-10 h-10 object-contain bg-[#FAF7F0] p-0.5 rounded-sm border border-brand-pink" />
                      <div>
                        <strong className="block text-brand-maroon line-clamp-1 font-serif text-sm">{item.product.name}</strong>
                        <span className="text-[10px] text-brand-muted font-mono">Qty: {item.quantity}</span>
                      </div>
                    </div>
                    <span className="font-mono text-brand-wine font-semibold shrink-0 tabular-nums">₹{item.product.price * item.quantity}</span>
                  </div>
                );
              })}
            </div>

            <hr className="border-brand-pink/60" />

            <div className="flex justify-between text-brand-muted font-mono tabular-nums">
              <span>Registry Subtotal</span>
              <span>₹{subtotal}</span>
            </div>

            {promoApplied && (
              <div className="flex justify-between text-brand-rose font-mono tabular-nums">
                <span>Coupon ({promoApplied.code})</span>
                <span>-₹{Math.round(discount)}</span>
              </div>
            )}

            <div className="flex justify-between text-brand-muted font-mono tabular-nums">
              <span>Express Dispatch</span>
              {shippingCost === 0 ? (
                <span className="text-emerald-800 font-semibold font-sans">Complimentary</span>
              ) : (
                <span>₹{shippingCost}</span>
              )}
            </div>

            <hr className="border-brand-pink/60" />

            <div className="flex justify-between text-sm font-semibold text-brand-maroon font-mono tabular-nums">
              <span>Grand Total</span>
              <span className="text-base text-brand-maroon">₹{Math.round(total)}</span>
            </div>

            <motion.button
              whileHover={{ scale: 1.01 }}
              whileTap={{ scale: 0.98 }}
              onClick={handlePlaceOrderSubmit}
              className="w-full bg-brand-maroon hover:bg-brand-wine text-brand-gold-light font-semibold py-3.5 rounded-sm border border-brand-gold/50 transition-colors text-center uppercase tracking-wider mt-2 cursor-pointer"
            >
              Place Order
            </motion.button>

            <div className="flex gap-2 items-start border-t border-brand-pink/50 pt-4 mt-1 text-[10px] text-brand-muted leading-normal">
              <ShieldCheck size={15} className="text-brand-gold shrink-0 mt-0.5" />
              <span>
                This is a simulated checkout preview. No real currency or payment card will be charged.
              </span>
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
};
