import React, { useState, useEffect, useRef } from 'react';
import {
  X,
  Crown,
  CheckCircle2,
  AlertCircle,
  Loader2,
  Key,
  Upload,
  Feather,
  Layers,
  Palette,
} from 'lucide-react';
import { CATEGORIES, OCCASIONS } from '../data/products';
import { useApp } from '../context/AppContext';
import { sendProductToN8nWebhook } from '../lib/webhook';
import { Product } from '../types';
import { motion, AnimatePresence } from 'motion/react';
import { ROYAL_EASE, ROYAL_SPRING } from '../lib/motion';
import { sanitizeExternalLink, sanitizeImageUrl, sanitizeText } from '../lib/sanitize';
import { auth } from '../lib/firebase';

interface AddProductModalProps {
  isOpen: boolean;
  onClose: () => void;
  targetSlotId?: string | null;
  targetSlotLabel?: string | null;
  editingProduct?: Product | null;
}

const PRESET_FINISHES: { name: string; hex: string }[] = [
  { name: 'Antique Gold', hex: '#C69738' },
  { name: 'Velvet Burgundy', hex: '#4A0E1E' },
  { name: 'Rose Quartz', hex: '#B76E79' },
  { name: 'Ivory Cream', hex: '#FAF6EE' },
  { name: 'Walnut Wood', hex: '#5C4033' },
  { name: 'Obsidian Onyx', hex: '#221F1F' },
];

const ALLOWED_IMAGE_TYPES = new Set([
  'image/jpeg',
  'image/jpg',
  'image/png',
  'image/webp',
  'image/gif',
]);
const MAX_UPLOAD_SIZE_BYTES = 5 * 1024 * 1024;
const MAX_UPLOAD_FILES = 6;

export const AddProductModal: React.FC<AddProductModalProps> = ({
  isOpen,
  onClose,
  targetSlotId,
  targetSlotLabel,
  editingProduct,
}) => {
  const { addProduct, assignProductToSlot, customSlots, viewProduct, isAdmin, adminToken } = useApp();

  const [selectedSlotId, setSelectedSlotId] = useState<string>('');
  const [name, setName] = useState('');
  const [category, setCategory] = useState('Personalized Gifts');
  const [occasion, setOccasion] = useState(OCCASIONS[0] || "Valentine's Day");
  const [availability, setAvailability] = useState('Made to Order');
  const [price, setPrice] = useState('');
  const [originalPrice, setOriginalPrice] = useState('');
  const [description, setDescription] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [additionalImages, setAdditionalImages] = useState('');
  const [productLink, setProductLink] = useState('');

  // Customisation options
  const [engravingAvailable, setEngravingAvailable] = useState(true);
  const [sizeAvailable, setSizeAvailable] = useState(false);
  const [sizesInput, setSizesInput] = useState('Standard, Deluxe, Royal Edition');
  const [colorAvailable, setColorAvailable] = useState(true);
  const [selectedFinishes, setSelectedFinishes] = useState<{ name: string; hex: string }[]>([
    PRESET_FINISHES[0],
    PRESET_FINISHES[1],
  ]);

  // Direct device photo uploads
  const [uploadedFiles, setUploadedFiles] = useState<{ name: string; dataUrl: string }[]>([]);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [authUsername, setAuthUsername] = useState('');
  const [authPassword, setAuthPassword] = useState('');
  const [showAuthField, setShowAuthField] = useState(false);

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [statusMessage, setStatusMessage] = useState<{
    type: 'success' | 'error' | 'info';
    text: string;
    details?: string;
  } | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    setStatusMessage(null);

    if (editingProduct) {
      setSelectedSlotId(targetSlotId || editingProduct.slotId || '');
      setName(editingProduct.name || '');
      setCategory(editingProduct.category || 'Personalized Gifts');
      setOccasion(editingProduct.occasion || OCCASIONS[0] || "Valentine's Day");
      setAvailability(editingProduct.availability || 'Made to Order');
      setPrice(String(editingProduct.price || ''));
      setOriginalPrice(String(editingProduct.originalPrice || ''));
      setDescription(editingProduct.description || '');
      setProductLink(editingProduct.productLink || '');

      const imgs = Array.isArray(editingProduct.images) ? editingProduct.images : [];
      const urlImgs = imgs.filter((u) => !u.startsWith('data:'));
      setImageUrl(urlImgs[0] || (!editingProduct.image.startsWith('data:') ? editingProduct.image : ''));
      setAdditionalImages(urlImgs.slice(1).join('\n'));
      setUploadedFiles(
        imgs
          .filter((u) => u.startsWith('data:'))
          .map((dataUrl, i) => ({ name: `uploaded-${i + 1}.jpg`, dataUrl }))
      );

      setEngravingAvailable(Boolean(editingProduct.engravingAvailable));
      setSizeAvailable(Boolean(editingProduct.sizeAvailable));
      setSizesInput(
        editingProduct.sizes && editingProduct.sizes.length > 0
          ? editingProduct.sizes.join(', ')
          : 'Standard, Deluxe, Royal Edition'
      );
      setColorAvailable(Boolean(editingProduct.colorAvailable));
      setSelectedFinishes(
        editingProduct.colors && editingProduct.colors.length > 0
          ? editingProduct.colors
          : [PRESET_FINISHES[0], PRESET_FINISHES[1]]
      );
    } else {
      const defaultOpenSlot =
        targetSlotId ||
        customSlots.find((s) => !s.productId)?.slotId ||
        '';
      setSelectedSlotId(defaultOpenSlot);
      setName('');
      setCategory('Personalized Gifts');
      setOccasion(OCCASIONS[0] || "Valentine's Day");
      setAvailability('Made to Order');
      setPrice('');
      setOriginalPrice('');
      setDescription('');
      setImageUrl('');
      setAdditionalImages('');
      setProductLink('');
      setUploadedFiles([]);
      setEngravingAvailable(true);
      setSizeAvailable(false);
      setSizesInput('Standard, Deluxe, Royal Edition');
      setColorAvailable(true);
      setSelectedFinishes([PRESET_FINISHES[0], PRESET_FINISHES[1]]);
    }
  }, [isOpen, targetSlotId, editingProduct, customSlots]);

  const handleToggleFinish = (finish: { name: string; hex: string }) => {
    setSelectedFinishes((prev) => {
      const exists = prev.some((f) => f.name === finish.name);
      if (exists) {
        return prev.length > 1 ? prev.filter((f) => f.name !== finish.name) : prev;
      }
      return [...prev, finish];
    });
  };

  const handleLocalFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    const chosen: File[] = Array.from(files as Iterable<File>).slice(
      0,
      MAX_UPLOAD_FILES - uploadedFiles.length
    );

    for (const file of chosen) {
      if (!ALLOWED_IMAGE_TYPES.has(file.type.toLowerCase())) {
        setStatusMessage({
          type: 'error',
          text: 'Only JPEG, PNG, WebP, or GIF image files are allowed.',
        });
        if (fileInputRef.current) fileInputRef.current.value = '';
        return;
      }
      if (file.size > MAX_UPLOAD_SIZE_BYTES) {
        setStatusMessage({
          type: 'error',
          text: `Each photo must be 5 MB or smaller ("${sanitizeText(file.name, 40)}" is too large).`,
        });
        if (fileInputRef.current) fileInputRef.current.value = '';
        return;
      }
    }

    const readFile = (file: File): Promise<{ name: string; dataUrl: string }> =>
      new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () =>
          resolve({
            name: sanitizeText(file.name, 80) || 'custom-photo.jpg',
            dataUrl: String(reader.result || ''),
          });
        reader.onerror = reject;
        reader.readAsDataURL(file);
      });

    try {
      const encoded = await Promise.all(chosen.map(readFile));
      const safeEncoded = encoded.filter((item) => Boolean(sanitizeImageUrl(item.dataUrl)));
      setUploadedFiles((prev) => [...prev, ...safeEncoded].slice(0, MAX_UPLOAD_FILES));
      setStatusMessage(null);
    } catch {
      setStatusMessage({
        type: 'error',
        text: 'Could not read one or more selected images.',
      });
    } finally {
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isAdmin) {
      setStatusMessage({
        type: 'error',
        text: 'Store Admin authentication is required to add or edit products.',
      });
      return;
    }
    const cleanName = sanitizeText(name, 160);
    if (!cleanName) return;

    const numPrice = Math.max(1, Math.min(1_000_000, parseFloat(price) || 0));
    const parsedOrig = parseFloat(originalPrice);
    const numOriginalPrice =
      Number.isFinite(parsedOrig) && parsedOrig >= numPrice
        ? Math.min(1_000_000, parsedOrig)
        : Math.round(numPrice * 1.25);

    const discount =
      numOriginalPrice > numPrice
        ? Math.round(((numOriginalPrice - numPrice) / numOriginalPrice) * 100)
        : 0;

    const safePrimary = sanitizeImageUrl(imageUrl, { allowDataImage: false });
    if (imageUrl.trim() && !safePrimary) {
      setStatusMessage({
        type: 'error',
        text: 'Please provide a valid http(s) URL or local path for the primary image.',
      });
      return;
    }

    const safeProductLink = productLink.trim() ? sanitizeExternalLink(productLink) : undefined;
    if (productLink.trim() && !safeProductLink) {
      setStatusMessage({
        type: 'error',
        text: 'Please enter a valid http(s) link for the custom product URL.',
      });
      return;
    }

    const urlImagesList = additionalImages
      .split('\n')
      .map((s) => sanitizeImageUrl(s, { allowDataImage: false }))
      .filter((u): u is string => Boolean(u));

    const newProductId =
      editingProduct?.id ||
      (selectedSlotId ? `product-${selectedSlotId}-${Date.now()}` : `product-user-${Date.now()}`);

    setIsSubmitting(true);
    setStatusMessage(null);

    // Upload any attached local files first so persistent /... URLs are saved on disk when server is available
    let uploadedSavedUrls: string[] = [];
    const dataUploads = uploadedFiles.filter((f) => f.dataUrl.startsWith('data:'));
    if (dataUploads.length > 0) {
      try {
        const uploadHeaders: Record<string, string> = { 'Content-Type': 'application/json' };
        if (auth.currentUser) {
          try {
            const idToken = await auth.currentUser.getIdToken();
            if (idToken) uploadHeaders['Authorization'] = `Bearer ${idToken}`;
          } catch {
            // Fall back to adminToken if present
          }
        }
        if (adminToken) {
          uploadHeaders['X-Admin-Token'] = adminToken;
        }
        const uploadRes = await fetch('/api/upload-product-images', {
          method: 'POST',
          headers: uploadHeaders,
          body: JSON.stringify({
            productId: newProductId,
            images: dataUploads,
          }),
        });
        if (uploadRes.ok) {
          const uploadData = await uploadRes.json();
          if (Array.isArray(uploadData.savedUrls)) {
            uploadedSavedUrls = uploadData.savedUrls
              .map((u: unknown) => sanitizeImageUrl(u, { allowDataImage: false }))
              .filter((u: string | undefined): u is string => Boolean(u));
          }
        }
      } catch {
        // Fallback to local validated data URLs if upload route is unavailable
      }
    }

    const localDataPreviews =
      uploadedSavedUrls.length > 0
        ? uploadedSavedUrls
        : uploadedFiles
            .map((f) => sanitizeImageUrl(f.dataUrl))
            .filter((u): u is string => Boolean(u));

    const fallbackUrl = '/curated_gift_package.jpg';
    const combinedImages = Array.from(
      new Set([
        ...(safePrimary ? [safePrimary] : []),
        ...localDataPreviews,
        ...urlImagesList,
      ])
    ).slice(0, 8);

    const finalImages = combinedImages.length > 0 ? combinedImages : [fallbackUrl];

    const parsedSizes = sizeAvailable
      ? sizesInput
          .split(',')
          .map((s) => sanitizeText(s, 40))
          .filter((s) => s.length > 0)
          .slice(0, 8)
      : [];

    const newProduct: Product = {
      id: newProductId,
      name: cleanName,
      category,
      occasion,
      price: numPrice,
      originalPrice: numOriginalPrice,
      discount,
      description:
        sanitizeText(description, 1200) ||
        `${cleanName} — Bespoke keepsake tailored with custom finishing options.`,
      image: finalImages[0],
      images: finalImages,
      ...(safeProductLink ? { productLink: safeProductLink } : {}),
      ...(selectedSlotId ? { slotId: selectedSlotId } : {}),
      engravingAvailable,
      sizeAvailable: sizeAvailable && parsedSizes.length > 0,
      ...(sizeAvailable && parsedSizes.length > 0 ? { sizes: parsedSizes } : {}),
      colorAvailable: colorAvailable && selectedFinishes.length > 0,
      ...(colorAvailable && selectedFinishes.length > 0 ? { colors: selectedFinishes } : {}),
      rating: editingProduct?.rating || 5.0,
      reviewsCount: editingProduct?.reviewsCount || 1,
      availability: sanitizeText(availability, 32) || 'Made to Order',
      newArrival: true,
      bestSeller: false,
      specifications: {
        Origin: 'FavWish Bespoke Studio',
        Category: category,
        Occasion: occasion,
        Personalisation: [
          engravingAvailable ? 'Custom Engraving' : null,
          sizeAvailable && parsedSizes.length > 0 ? `${parsedSizes.length} Edition Sizes` : null,
          colorAvailable && selectedFinishes.length > 0 ? `${selectedFinishes.length} Finishes` : null,
        ]
          .filter(Boolean)
          .join(', ') || 'Standard Edition',
      },
    };

    let combinedAuth = '';
    if (authUsername.trim() || authPassword.trim()) {
      combinedAuth = `${authUsername.trim()}:${authPassword.trim()}`;
    }

    const saveToState = () => {
      if (selectedSlotId) {
        assignProductToSlot(selectedSlotId, newProduct);
      } else {
        addProduct(newProduct);
      }
    };

    try {
      const response = await sendProductToN8nWebhook(
        newProduct,
        combinedAuth || undefined,
        adminToken
      );
      saveToState();

      if (response.success || response.status === 200 || response.status === 201) {
        setStatusMessage({
          type: 'success',
          text: editingProduct
            ? 'Customised product updated and synced with webhook!'
            : 'Customised product added to slot and synced with webhook!',
        });
        setTimeout(() => {
          onClose();
          if (!selectedSlotId) {
            viewProduct(newProductId);
          }
        }, 1200);
      } else {
        const errMsg =
          typeof response.data === 'object' && response.data?.message
            ? String(response.data.message)
            : JSON.stringify(response.data);

        setStatusMessage({
          type: 'error',
          text: `Customised product saved to your slot, but webhook returned status ${response.status}.`,
          details: errMsg,
        });
      }
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Network error';
      console.error('Error submitting custom product:', err);
      saveToState();
      setStatusMessage({
        type: 'error',
        text: 'Customised product saved to your slot, but webhook connection failed.',
        details: message,
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const activeSlotTitle =
    targetSlotLabel ||
    customSlots.find((s) => s.slotId === selectedSlotId)?.label ||
    null;

  return (
    <AnimatePresence>
      {isOpen && isAdmin && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-brand-maroon/65 backdrop-blur-xs"
          onClick={onClose}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 18 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 12 }}
            transition={ROYAL_SPRING}
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-2xl max-h-[90vh] bg-brand-ivory rounded-sm shadow-2xl border border-brand-gold/60 flex flex-col overflow-hidden"
          >
            {/* Header */}
            <div className="px-6 py-4 bg-brand-maroon text-brand-cream border-b border-brand-gold/40 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-sm bg-brand-wine border border-brand-gold-bright/60 text-brand-gold-bright flex items-center justify-center">
                  <Crown size={16} />
                </div>
                <div>
                  <h2 className="font-serif font-semibold text-xl text-brand-ivory leading-tight">
                    {editingProduct
                      ? 'Edit Customised Product'
                      : activeSlotTitle
                        ? `Configure ${activeSlotTitle}`
                        : 'Add Customised Product'}
                  </h2>
                  <p className="text-[11px] text-brand-gold-light/85 font-medium">
                    Tailor engraving, finishes, edition sizes, and sync to your storefront & webhook
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={onClose}
                className="p-1.5 rounded-sm text-brand-cream/70 hover:text-brand-gold-bright transition-colors cursor-pointer"
                aria-label="Close modal"
              >
                <X size={18} />
              </button>
            </div>

            {/* Form Body */}
            <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-6 space-y-4 text-xs">
              <AnimatePresence>
                {statusMessage && (
                  <motion.div
                    initial={{ opacity: 0, y: -6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -6 }}
                    transition={{ duration: 0.2, ease: ROYAL_EASE }}
                    className={`p-3.5 rounded-sm border flex items-start gap-2.5 ${
                      statusMessage.type === 'success'
                        ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                        : 'bg-brand-gold-light/70 border-brand-gold/60 text-brand-maroon'
                    }`}
                  >
                    {statusMessage.type === 'success' ? (
                      <CheckCircle2 size={16} className="text-emerald-700 shrink-0 mt-0.5" />
                    ) : (
                      <AlertCircle size={16} className="text-brand-gold shrink-0 mt-0.5" />
                    )}
                    <div className="flex-1">
                      <p className="font-semibold">{statusMessage.text}</p>
                      {statusMessage.details && (
                        <p className="mt-1 font-mono text-[10px] opacity-90 break-all bg-brand-ivory p-1.5 rounded-sm border border-brand-pink">
                          {statusMessage.details}
                        </p>
                      )}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Target Slot & Availability */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 bg-brand-blush/40 p-3.5 rounded-sm border border-brand-pink">
                <div>
                  <label className="block text-brand-maroon font-semibold uppercase tracking-wider text-[10px] mb-1">
                    Target Showcase Slot
                  </label>
                  <select
                    value={selectedSlotId}
                    onChange={(e) => setSelectedSlotId(e.target.value)}
                    className="w-full px-3 py-2 rounded-sm border border-brand-pink focus:outline-none focus:border-brand-gold bg-brand-ivory cursor-pointer text-xs font-medium text-brand-maroon"
                  >
                    <option value="">Catalog Only (No Dedicated Slot)</option>
                    {customSlots.map((slot) => (
                      <option key={slot.slotId} value={slot.slotId}>
                        {slot.label} {slot.productId ? '(Occupied — Replace)' : '(Open)'}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-brand-maroon font-semibold uppercase tracking-wider text-[10px] mb-1">
                    Availability
                  </label>
                  <select
                    value={availability}
                    onChange={(e) => setAvailability(e.target.value)}
                    className="w-full px-3 py-2 rounded-sm border border-brand-pink focus:outline-none focus:border-brand-gold bg-brand-ivory cursor-pointer text-xs"
                  >
                    <option value="Made to Order">Made to Order</option>
                    <option value="In Stock">In Stock</option>
                    <option value="Pre-order">Pre-order</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-brand-maroon font-semibold uppercase tracking-wider text-[10px] mb-1">
                  Product Title *
                </label>
                <input
                  type="text"
                  required
                  maxLength={160}
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Custom Engraved Walnut Keepsake Chest"
                  className="w-full px-3.5 py-2.5 rounded-sm border border-brand-pink bg-brand-cream/50 focus:outline-none focus:border-brand-gold text-xs"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-brand-maroon font-semibold uppercase tracking-wider text-[10px] mb-1">
                    Category
                  </label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="w-full px-3 py-2 rounded-sm border border-brand-pink focus:outline-none focus:border-brand-gold bg-brand-cream/50 cursor-pointer text-xs"
                  >
                    {CATEGORIES.map(cat => (
                      <option key={cat} value={cat}>{cat}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-brand-maroon font-semibold uppercase tracking-wider text-[10px] mb-1">
                    Occasion
                  </label>
                  <select
                    value={occasion}
                    onChange={(e) => setOccasion(e.target.value)}
                    className="w-full px-3 py-2 rounded-sm border border-brand-pink focus:outline-none focus:border-brand-gold bg-brand-cream/50 cursor-pointer text-xs"
                  >
                    {OCCASIONS.map(occ => (
                      <option key={occ} value={occ}>{occ}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-brand-maroon font-semibold uppercase tracking-wider text-[10px] mb-1">
                    Sale Price (₹) *
                  </label>
                  <input
                    type="number"
                    required
                    min="1"
                    max="1000000"
                    value={price}
                    onChange={(e) => setPrice(e.target.value)}
                    placeholder="799"
                    className="w-full px-3.5 py-2 rounded-sm border border-brand-pink bg-brand-cream/50 focus:outline-none focus:border-brand-gold font-mono text-xs"
                  />
                </div>
                <div>
                  <label className="block text-brand-maroon font-semibold uppercase tracking-wider text-[10px] mb-1">
                    Original Price / M.R.P. (₹)
                  </label>
                  <input
                    type="number"
                    min="1"
                    max="1000000"
                    value={originalPrice}
                    onChange={(e) => setOriginalPrice(e.target.value)}
                    placeholder="999"
                    className="w-full px-3.5 py-2 rounded-sm border border-brand-pink bg-brand-cream/50 focus:outline-none focus:border-brand-gold font-mono text-xs"
                  />
                </div>
              </div>

              {/* Personalisation & Customisation Configuration */}
              <div className="bg-brand-blush/35 border border-brand-pink rounded-sm p-4 space-y-3">
                <div className="flex items-center gap-2 text-brand-maroon font-serif font-semibold text-sm border-b border-brand-pink/60 pb-2">
                  <Feather size={14} className="text-brand-gold" />
                  <span>Shopper Customisation Options</span>
                </div>

                {/* Engraving Toggle */}
                <label className="flex items-center gap-2.5 cursor-pointer text-brand-dark">
                  <input
                    type="checkbox"
                    checked={engravingAvailable}
                    onChange={(e) => setEngravingAvailable(e.target.checked)}
                    className="w-4 h-4 rounded-sm border-brand-pink accent-brand-maroon cursor-pointer"
                  />
                  <span className="font-semibold text-brand-maroon">
                    Enable Custom Engraving / Name Inscription
                  </span>
                </label>

                {/* Edition Sizes Toggle */}
                <div className="space-y-1.5">
                  <label className="flex items-center gap-2.5 cursor-pointer text-brand-dark">
                    <input
                      type="checkbox"
                      checked={sizeAvailable}
                      onChange={(e) => setSizeAvailable(e.target.checked)}
                      className="w-4 h-4 rounded-sm border-brand-pink accent-brand-maroon cursor-pointer"
                    />
                    <span className="font-semibold text-brand-maroon flex items-center gap-1.5">
                      <Layers size={13} className="text-brand-gold" /> Enable Edition Sizes
                    </span>
                  </label>
                  {sizeAvailable && (
                    <input
                      type="text"
                      maxLength={160}
                      value={sizesInput}
                      onChange={(e) => setSizesInput(e.target.value)}
                      placeholder="Standard, Deluxe, Royal Edition"
                      className="w-full px-3 py-1.5 rounded-sm border border-brand-pink bg-brand-ivory focus:outline-none focus:border-brand-gold text-xs"
                    />
                  )}
                </div>

                {/* Color Finishes Toggle */}
                <div className="space-y-2">
                  <label className="flex items-center gap-2.5 cursor-pointer text-brand-dark">
                    <input
                      type="checkbox"
                      checked={colorAvailable}
                      onChange={(e) => setColorAvailable(e.target.checked)}
                      className="w-4 h-4 rounded-sm border-brand-pink accent-brand-maroon cursor-pointer"
                    />
                    <span className="font-semibold text-brand-maroon flex items-center gap-1.5">
                      <Palette size={13} className="text-brand-gold" /> Enable Color / Finish Swatches
                    </span>
                  </label>
                  {colorAvailable && (
                    <div className="flex flex-wrap gap-2 pl-6">
                      {PRESET_FINISHES.map((finish) => {
                        const active = selectedFinishes.some((f) => f.name === finish.name);
                        return (
                          <button
                            key={finish.name}
                            type="button"
                            onClick={() => handleToggleFinish(finish)}
                            className={`px-2.5 py-1 rounded-sm border text-[11px] font-medium flex items-center gap-1.5 cursor-pointer transition-colors ${
                              active
                                ? 'bg-brand-maroon text-brand-cream border-brand-maroon'
                                : 'bg-brand-ivory text-brand-maroon border-brand-pink hover:border-brand-gold'
                            }`}
                          >
                            <span
                              className="w-2.5 h-2.5 rounded-full border border-black/20 shrink-0"
                              style={{ backgroundColor: finish.hex }}
                            />
                            <span>{finish.name}</span>
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>
              </div>

              <div>
                <label className="block text-brand-maroon font-semibold uppercase tracking-wider text-[10px] mb-1">
                  Description
                </label>
                <textarea
                  rows={2}
                  maxLength={1200}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Describe craftsmanship, materials, and customisation notes..."
                  className="w-full px-3.5 py-2 rounded-sm border border-brand-pink bg-brand-cream/50 focus:outline-none focus:border-brand-gold text-xs"
                />
              </div>

              {/* Photo Upload + Image URL */}
              <div className="space-y-3 border border-brand-pink rounded-sm p-3.5 bg-brand-cream/40">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <label className="block text-brand-maroon font-semibold uppercase tracking-wider text-[10px]">
                    Product Photos (Upload or Paste URL)
                  </label>
                  <input
                    ref={fileInputRef}
                    type="file"
                    multiple
                    accept="image/jpeg,image/png,image/webp,image/gif"
                    onChange={handleLocalFileSelect}
                    className="hidden"
                  />
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    disabled={uploadedFiles.length >= MAX_UPLOAD_FILES}
                    className="px-3 py-1.5 rounded-sm border border-brand-gold bg-brand-gold-light/70 hover:bg-brand-gold-light text-brand-maroon font-semibold text-[11px] flex items-center gap-1.5 cursor-pointer transition-colors disabled:opacity-50"
                  >
                    <Upload size={12} /> Upload Photos ({uploadedFiles.length}/{MAX_UPLOAD_FILES})
                  </button>
                </div>

                {uploadedFiles.length > 0 && (
                  <div className="flex flex-wrap gap-2">
                    {uploadedFiles.map((file, idx) => (
                      <div
                        key={idx}
                        className="relative w-14 h-14 rounded-sm border border-brand-pink bg-brand-ivory p-0.5 overflow-hidden"
                      >
                        <img
                          src={file.dataUrl}
                          alt={file.name}
                          className="w-full h-full object-contain"
                        />
                        <button
                          type="button"
                          onClick={() =>
                            setUploadedFiles((prev) => prev.filter((_, i) => i !== idx))
                          }
                          aria-label="Remove uploaded photo"
                          className="absolute top-0.5 right-0.5 w-4 h-4 rounded-sm bg-brand-maroon text-brand-cream flex items-center justify-center text-[10px] cursor-pointer"
                        >
                          ×
                        </button>
                      </div>
                    ))}
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-brand-muted font-semibold uppercase tracking-wider text-[10px] mb-1">
                      Primary Image URL (Optional)
                    </label>
                    <input
                      type="text"
                      maxLength={2048}
                      value={imageUrl}
                      onChange={(e) => setImageUrl(e.target.value)}
                      placeholder="https://... or /curated_gift_package.jpg"
                      className="w-full px-3 py-2 rounded-sm border border-brand-pink bg-brand-ivory focus:outline-none focus:border-brand-gold font-mono text-xs"
                    />
                  </div>
                  <div>
                    <label className="block text-brand-muted font-semibold uppercase tracking-wider text-[10px] mb-1">
                      Custom Product Link (Optional)
                    </label>
                    <input
                      type="url"
                      maxLength={2048}
                      value={productLink}
                      onChange={(e) => setProductLink(e.target.value)}
                      placeholder="https://..."
                      className="w-full px-3 py-2 rounded-sm border border-brand-pink bg-brand-ivory focus:outline-none focus:border-brand-gold font-mono text-xs"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-brand-muted font-semibold uppercase tracking-wider text-[10px] mb-1">
                    Additional Image URLs (one per line)
                  </label>
                  <textarea
                    rows={2}
                    maxLength={4096}
                    value={additionalImages}
                    onChange={(e) => setAdditionalImages(e.target.value)}
                    placeholder="https://...&#10;https://..."
                    className="w-full px-3 py-2 rounded-sm border border-brand-pink bg-brand-ivory focus:outline-none focus:border-brand-gold font-mono text-xs"
                  />
                </div>
              </div>

              <div className="pt-1">
                <button
                  type="button"
                  onClick={() => setShowAuthField(!showAuthField)}
                  className="text-[11px] text-brand-wine hover:text-brand-maroon font-semibold flex items-center gap-1 cursor-pointer"
                >
                  <Key size={12} />
                  {showAuthField ? 'Hide Webhook Access Credentials' : 'Webhook Access Credentials (If Basic Auth required)'}
                </button>
                <AnimatePresence>
                  {showAuthField && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      exit={{ opacity: 0, height: 0 }}
                      transition={{ duration: 0.2, ease: ROYAL_EASE }}
                      className="overflow-hidden"
                    >
                      <div className="mt-2 p-3.5 bg-brand-blush/50 rounded-sm border border-brand-pink space-y-2.5">
                        <p className="text-[10px] text-brand-muted">
                          Enter webhook Basic Auth credentials below if not already set in the server environment:
                        </p>
                        <div className="grid grid-cols-2 gap-2">
                          <div>
                            <label className="block text-brand-muted text-[10px] font-semibold mb-0.5">Username:</label>
                            <input
                              type="text"
                              maxLength={128}
                              value={authUsername}
                              onChange={(e) => setAuthUsername(e.target.value)}
                              placeholder="n8n Basic Auth User"
                              className="w-full px-2.5 py-1.5 rounded-sm border border-brand-pink font-mono text-xs focus:outline-none focus:border-brand-gold bg-brand-ivory"
                            />
                          </div>
                          <div>
                            <label className="block text-brand-muted text-[10px] font-semibold mb-0.5">Password / Token:</label>
                            <input
                              type="password"
                              maxLength={256}
                              value={authPassword}
                              onChange={(e) => setAuthPassword(e.target.value)}
                              placeholder="n8n Basic Auth Pass"
                              className="w-full px-2.5 py-1.5 rounded-sm border border-brand-pink font-mono text-xs focus:outline-none focus:border-brand-gold bg-brand-ivory"
                            />
                          </div>
                        </div>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              <div className="pt-3 border-t border-brand-pink/60 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={onClose}
                  disabled={isSubmitting}
                  className="px-4 py-2 rounded-sm border border-brand-pink hover:bg-brand-blush text-brand-maroon font-semibold cursor-pointer transition-colors"
                >
                  Cancel
                </button>
                <motion.button
                  whileTap={{ scale: 0.97 }}
                  type="submit"
                  disabled={isSubmitting}
                  id="add-product-submit-button"
                  className="px-6 py-2.5 rounded-sm bg-brand-maroon hover:bg-brand-wine text-brand-gold-light font-semibold flex items-center gap-2 border border-brand-gold/50 cursor-pointer transition-colors disabled:opacity-50"
                >
                  {isSubmitting ? (
                    <>
                      <Loader2 size={14} className="animate-spin" />
                      Saving & Syncing...
                    </>
                  ) : editingProduct ? (
                    'Update Customised Product'
                  ) : (
                    'Save Customised Product'
                  )}
                </motion.button>
              </div>
            </form>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
