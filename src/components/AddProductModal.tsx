import React, { useState } from 'react';
import { X, Crown, CheckCircle2, AlertCircle, Loader2, Key } from 'lucide-react';
import { CATEGORIES, OCCASIONS } from '../data/products';
import { useApp } from '../context/AppContext';
import { sendProductToN8nWebhook } from '../lib/webhook';
import { Product } from '../types';

interface AddProductModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const AddProductModal: React.FC<AddProductModalProps> = ({ isOpen, onClose }) => {
  const { addProduct, viewProduct } = useApp();

  const [name, setName] = useState('');
  const [category, setCategory] = useState(CATEGORIES[0] || 'Home Decor');
  const [occasion, setOccasion] = useState(OCCASIONS[0] || "Valentine's Day");
  const [price, setPrice] = useState('');
  const [originalPrice, setOriginalPrice] = useState('');
  const [description, setDescription] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [additionalImages, setAdditionalImages] = useState('');
  const [authToken] = useState('');
  const [authUsername, setAuthUsername] = useState('');
  const [authPassword, setAuthPassword] = useState('');
  const [showAuthField, setShowAuthField] = useState(false);

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [statusMessage, setStatusMessage] = useState<{
    type: 'success' | 'error' | 'info';
    text: string;
    details?: string;
  } | null>(null);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    const numPrice = parseFloat(price) || 0;
    const numOriginalPrice = parseFloat(originalPrice) || Math.round(numPrice * 1.25);
    const discount = numOriginalPrice > numPrice
      ? Math.round(((numOriginalPrice - numPrice) / numOriginalPrice) * 100)
      : 0;

    const imagesList = additionalImages
      .split('\n')
      .map(s => s.trim())
      .filter(Boolean);

    const primaryImage = imageUrl.trim() || imagesList[0] || 'https://images.unsplash.com/photo-1549465220-1a8b9238cd48?w=800';
    const allImages = Array.from(new Set([primaryImage, ...imagesList]));

    const newProductId = `product-user-${Date.now()}`;

    const newProduct: Product = {
      id: newProductId,
      name: name.trim(),
      category,
      occasion,
      price: numPrice,
      originalPrice: numOriginalPrice,
      discount,
      description: description.trim() || `${name.trim()} - Luxury curated gifting token.`,
      image: primaryImage,
      images: allImages,
      rating: 5.0,
      reviewsCount: 1,
      availability: 'In Stock',
      newArrival: true,
      bestSeller: false,
      specifications: {
        'Origin': 'FavWish Studio',
        'Category': category,
        'Occasion': occasion,
      }
    };

    setIsSubmitting(true);
    setStatusMessage(null);

    let combinedAuth = authToken.trim();
    if (authUsername.trim() || authPassword.trim()) {
      combinedAuth = `${authUsername.trim()}:${authPassword.trim()}`;
    }

    try {
      const response = await sendProductToN8nWebhook(newProduct, combinedAuth || undefined);
      addProduct(newProduct);

      if (response.success || response.status === 200 || response.status === 201) {
        setStatusMessage({
          type: 'success',
          text: 'Product created and automatically synced with webhook!'
        });
        setTimeout(() => {
          onClose();
          viewProduct(newProductId);
        }, 1600);
      } else {
        const errMsg = typeof response.data === 'object' && response.data?.message
          ? response.data.message
          : JSON.stringify(response.data);

        setStatusMessage({
          type: 'error',
          text: `Product saved locally, but n8n webhook returned status ${response.status}.`,
          details: errMsg
        });
      }
    } catch (err: any) {
      console.error('Error submitting product to n8n:', err);
      addProduct(newProduct);
      setStatusMessage({
        type: 'error',
        text: 'Product saved locally, but webhook connection failed.',
        details: err.message || 'Network error'
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-brand-maroon/65 backdrop-blur-xs">
      <div className="relative w-full max-w-xl max-h-[90vh] bg-brand-ivory rounded-sm shadow-2xl border border-brand-gold/60 flex flex-col overflow-hidden">
        {/* Header */}
        <div className="px-6 py-4 bg-brand-maroon text-brand-cream border-b border-brand-gold/40 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-sm bg-brand-wine border border-brand-gold-bright/60 text-brand-gold-bright flex items-center justify-center">
              <Crown size={16} />
            </div>
            <div>
              <h2 className="font-serif font-semibold text-xl text-brand-ivory leading-tight">
                Add New Product
              </h2>
              <p className="text-[11px] text-brand-gold-light/85 font-medium">
                New items are automatically synced to your automation webhook
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-sm text-brand-cream/70 hover:text-brand-gold-bright transition-colors cursor-pointer"
          >
            <X size={18} />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-6 space-y-4 text-xs">
          {statusMessage && (
            <div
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
            </div>
          )}

          <div>
            <label className="block text-brand-maroon font-semibold uppercase tracking-wider text-[10px] mb-1">
              Product Title *
            </label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Glowing Galaxy Rose Table Lamp with Glass Dome"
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
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                placeholder="399"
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
                value={originalPrice}
                onChange={(e) => setOriginalPrice(e.target.value)}
                placeholder="599"
                className="w-full px-3.5 py-2 rounded-sm border border-brand-pink bg-brand-cream/50 focus:outline-none focus:border-brand-gold font-mono text-xs"
              />
            </div>
          </div>

          <div>
            <label className="block text-brand-maroon font-semibold uppercase tracking-wider text-[10px] mb-1">
              Description
            </label>
            <textarea
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Short description for the gift keepsake..."
              className="w-full px-3.5 py-2 rounded-sm border border-brand-pink bg-brand-cream/50 focus:outline-none focus:border-brand-gold text-xs"
            />
          </div>

          <div>
            <label className="block text-brand-maroon font-semibold uppercase tracking-wider text-[10px] mb-1">
              Primary Image URL
            </label>
            <input
              type="url"
              value={imageUrl}
              onChange={(e) => setImageUrl(e.target.value)}
              placeholder="https://images.unsplash.com/... or image link"
              className="w-full px-3.5 py-2 rounded-sm border border-brand-pink bg-brand-cream/50 focus:outline-none focus:border-brand-gold font-mono text-xs"
            />
          </div>

          <div>
            <label className="block text-brand-maroon font-semibold uppercase tracking-wider text-[10px] mb-1">
              Additional Image URLs (one per line)
            </label>
            <textarea
              rows={2}
              value={additionalImages}
              onChange={(e) => setAdditionalImages(e.target.value)}
              placeholder="https://...&#10;https://..."
              className="w-full px-3.5 py-2 rounded-sm border border-brand-pink bg-brand-cream/50 focus:outline-none focus:border-brand-gold font-mono text-xs"
            />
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
            {showAuthField && (
              <div className="mt-2 p-3.5 bg-brand-blush/50 rounded-sm border border-brand-pink space-y-2.5">
                <p className="text-[10px] text-brand-muted">
                  Your n8n webhook is protected by Basic Authentication (<code className="font-mono text-brand-maroon">Basic realm="Webhook"</code>). Enter credentials below if not set in the server environment:
                </p>
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="block text-brand-muted text-[10px] font-semibold mb-0.5">Username:</label>
                    <input
                      type="text"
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
                      value={authPassword}
                      onChange={(e) => setAuthPassword(e.target.value)}
                      placeholder="n8n Basic Auth Pass"
                      className="w-full px-2.5 py-1.5 rounded-sm border border-brand-pink font-mono text-xs focus:outline-none focus:border-brand-gold bg-brand-ivory"
                    />
                  </div>
                </div>
              </div>
            )}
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
            <button
              type="submit"
              disabled={isSubmitting}
              id="add-product-submit-button"
              className="px-6 py-2.5 rounded-sm bg-brand-maroon hover:bg-brand-wine text-brand-gold-light font-semibold flex items-center gap-2 border border-brand-gold/50 cursor-pointer transition-colors disabled:opacity-50"
            >
              {isSubmitting ? (
                <>
                  <Loader2 size={14} className="animate-spin" />
                  Adding & Syncing...
                </>
              ) : (
                <>
                  Add Product
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
