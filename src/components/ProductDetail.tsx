import React, { useState, useEffect, useRef } from 'react';
import { useApp } from '../context/AppContext';
import { Star, ShieldCheck, Gift, Truck, ChevronRight, ChevronLeft, Minus, Plus, AlertCircle, Camera, Check, Feather } from 'lucide-react';
import { ProductCard } from './Homepage';

export const ProductDetail: React.FC = () => {
  const {
    products,
    selectedProductId,
    addToCart,
    toggleWishlist,
    isInWishlist,
    setPage,
    updateProductImages
  } = useApp();

  const product = products.find(p => p.id === selectedProductId);

  if (!product) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-16 text-center">
        <AlertCircle size={44} className="text-brand-rose mx-auto mb-4" />
        <h2 className="font-serif font-semibold text-2xl text-brand-maroon">Product Not Found</h2>
        <p className="text-sm text-brand-muted mt-2 mb-6">The requested keepsake was not found in our registry.</p>
        <button
          onClick={() => setPage('shop')}
          className="bg-brand-maroon text-brand-cream text-xs font-semibold px-6 py-2.5 rounded-sm hover:bg-brand-wine transition-colors cursor-pointer"
        >
          Return to Catalog
        </button>
      </div>
    );
  }

  const [activeImage, setActiveImage] = useState(product.image);
  const [quantity, setQuantity] = useState(1);
  const [selectedSize, setSelectedSize] = useState(product.sizes?.[0] || '');
  const [selectedColor, setSelectedColor] = useState(product.colors?.[0]?.name || '');
  const [engravingText, setEngravingText] = useState('');
  const [activeTab, setActiveTab] = useState<'desc' | 'specs' | 'shipping' | 'reviews'>('desc');
  const [localReviews, setLocalReviews] = useState(product.reviews || []);
  const [reviewName, setReviewName] = useState('');
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState('');
  const [reviewSuccess, setReviewSuccess] = useState(false);

  const allImages = (Array.isArray(product.images) && product.images.length > 0 ? product.images : [product.image]).filter(Boolean);
  const currentImgIdx = Math.max(0, allImages.indexOf(activeImage));

  const [touchStartX, setTouchStartX] = useState<number | null>(null);
  const [touchEndX, setTouchEndX] = useState<number | null>(null);

  const handleTouchStart = (e: React.TouchEvent) => {
    setTouchStartX(e.targetTouches[0].clientX);
  };
  const handleTouchMove = (e: React.TouchEvent) => {
    setTouchEndX(e.targetTouches[0].clientX);
  };
  const handleTouchEnd = () => {
    if (touchStartX === null || touchEndX === null) return;
    const distance = touchStartX - touchEndX;
    if (distance > 35) {
      const nextIdx = (currentImgIdx + 1) % allImages.length;
      setActiveImage(allImages[nextIdx]);
    } else if (distance < -35) {
      const prevIdx = (currentImgIdx - 1 + allImages.length) % allImages.length;
      setActiveImage(allImages[prevIdx]);
    }
    setTouchStartX(null);
    setTouchEndX(null);
  };

  const handlePrevImage = () => {
    const prevIdx = (currentImgIdx - 1 + allImages.length) % allImages.length;
    setActiveImage(allImages[prevIdx]);
  };

  const handleNextImage = () => {
    const nextIdx = (currentImgIdx + 1) % allImages.length;
    setActiveImage(allImages[nextIdx]);
  };

  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadNotice, setUploadNotice] = useState<string | null>(null);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    setIsUploading(true);
    setUploadNotice(null);

    const readFileAsDataUrl = (file: File): Promise<{ name: string; dataUrl: string }> => {
      return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve({ name: file.name, dataUrl: reader.result as string });
        reader.onerror = reject;
        reader.readAsDataURL(file);
      });
    };

    try {
      const filePromises = Array.from(files).map(readFileAsDataUrl);
      const encodedFiles = await Promise.all(filePromises);

      const previewUrls = encodedFiles.map(f => f.dataUrl);
      setActiveImage(previewUrls[0]);
      updateProductImages(product.id, previewUrls);

      const res = await fetch('/api/upload-product-images', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          productId: product.id,
          images: encodedFiles
        })
      });

      if (res.ok) {
        const data = await res.json();
        if (data.savedUrls && data.savedUrls.length > 0) {
          updateProductImages(product.id, data.savedUrls);
          setActiveImage(data.savedUrls[0]);
        }
        setUploadNotice('Photos saved and applied successfully.');
      } else {
        setUploadNotice('Photos applied to current view.');
      }
    } catch (err) {
      console.warn('Image upload notice:', err);
      setUploadNotice('Photos loaded in preview.');
    } finally {
      setIsUploading(false);
      setTimeout(() => setUploadNotice(null), 5000);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  useEffect(() => {
    setActiveImage(product.images?.[0] || product.image);
    setQuantity(1);
    setSelectedSize(product.sizes?.[0] || '');
    setSelectedColor(product.colors?.[0]?.name || '');
    setEngravingText('');
    setLocalReviews(product.reviews || []);
    setReviewSuccess(false);
  }, [product]);

  const discountPercentage = product.discount ?? (
    product.originalPrice > product.price
      ? Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100)
      : 0
  );

  const liked = isInWishlist(product.id);

  const handleAddToCart = () => {
    addToCart(product, quantity, {
      engravingText: product.engravingAvailable ? engravingText : undefined,
      selectedSize: product.sizeAvailable ? selectedSize : undefined,
      selectedColor: product.colorAvailable ? selectedColor : undefined
    });
  };

  const handleBuyNow = () => {
    handleAddToCart();
    setPage('checkout');
  };

  const handleReviewSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!reviewName || !reviewComment) return;

    const newRev = {
      id: `rev-${Date.now()}`,
      user: reviewName,
      rating: reviewRating,
      comment: reviewComment,
      date: new Date().toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' }),
      verified: true
    };

    setLocalReviews(prev => [newRev, ...prev]);
    setReviewName('');
    setReviewComment('');
    setReviewSuccess(true);
  };

  const recommendations = products
    .filter(p => p.category === product.category && p.id !== product.id)
    .slice(0, 4);

  return (
    <div className="max-w-7xl mx-auto px-4 md:px-6 py-8" id="product-detail-page">
      {/* Breadcrumb */}
      <nav className="flex items-center gap-1.5 text-xs text-brand-muted mb-6">
        <span className="hover:text-brand-maroon cursor-pointer" onClick={() => setPage('home')}>Home</span>
        <ChevronRight size={12} />
        <span className="hover:text-brand-maroon cursor-pointer" onClick={() => setPage('shop')}>Registry Catalog</span>
        <ChevronRight size={12} />
        <span className="text-brand-maroon font-semibold truncate">{product.name}</span>
      </nav>

      {/* Main Product Grid: Gallery left, Purchase module right */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 mb-12">
        {/* Gallery Column */}
        <div className="lg:col-span-5 flex flex-col gap-4 lg:sticky lg:top-32 lg:self-start">
          <div
            className="aspect-square w-full rounded-sm overflow-hidden border border-brand-pink bg-[#FAF7F0] relative flex items-center justify-center select-none"
            onTouchStart={handleTouchStart}
            onTouchMove={handleTouchMove}
            onTouchEnd={handleTouchEnd}
          >
            <img
              src={activeImage}
              alt={product.name}
              className="w-full h-full object-contain p-4 transition-all duration-300"
              referrerPolicy="no-referrer"
              onError={() => {
                if (product.image && activeImage !== product.image) {
                  setActiveImage(product.image);
                }
              }}
            />
            {discountPercentage > 0 && (
              <span className="absolute top-3.5 left-3.5 bg-brand-maroon text-brand-gold-light font-semibold text-[10px] uppercase tracking-[0.14em] py-1 px-2.5 rounded-sm border border-brand-gold/40 z-10">
                Save {discountPercentage}%
              </span>
            )}

            {allImages.length > 1 && (
              <>
                <button
                  type="button"
                  onClick={handlePrevImage}
                  aria-label="Previous image"
                  className="absolute left-3 top-1/2 -translate-y-1/2 z-10 w-9 h-9 rounded-sm bg-brand-ivory/95 hover:bg-brand-maroon text-brand-maroon hover:text-brand-cream flex items-center justify-center transition-colors cursor-pointer border border-brand-pink"
                >
                  <ChevronLeft size={18} />
                </button>
                <button
                  type="button"
                  onClick={handleNextImage}
                  aria-label="Next image"
                  className="absolute right-3 top-1/2 -translate-y-1/2 z-10 w-9 h-9 rounded-sm bg-brand-ivory/95 hover:bg-brand-maroon text-brand-maroon hover:text-brand-cream flex items-center justify-center transition-colors cursor-pointer border border-brand-pink"
                >
                  <ChevronRight size={18} />
                </button>
                <div className="absolute bottom-3 right-3 z-10 bg-brand-maroon/85 text-brand-cream text-xs font-mono px-2 py-0.5 rounded-sm font-medium">
                  {currentImgIdx + 1} / {allImages.length}
                </div>
              </>
            )}
          </div>

          {allImages.length > 1 && (
            <div className="flex gap-2.5 justify-center flex-wrap">
              {allImages.map((img, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setActiveImage(img)}
                  aria-label={`Select product image ${idx + 1}`}
                  className={`w-16 h-16 rounded-sm overflow-hidden border cursor-pointer transition-all bg-brand-ivory p-1 ${
                    activeImage === img ? 'border-brand-maroon ring-1 ring-brand-gold' : 'border-brand-pink opacity-70 hover:opacity-100'
                  }`}
                >
                  <img src={img} alt={`Thumbnail ${idx + 1}`} className="w-full h-full object-contain" referrerPolicy="no-referrer" />
                </button>
              ))}
            </div>
          )}

          {/* Direct Photo Uploader Control */}
          <div className="mt-1 pt-3 border-t border-brand-pink/60 flex flex-col items-center">
            <input
              type="file"
              ref={fileInputRef}
              onChange={handleFileChange}
              multiple
              accept="image/*"
              className="hidden"
              id="upload-real-photos-file-input"
            />
            <button
              type="button"
              id="upload-real-photos-button"
              onClick={() => fileInputRef.current?.click()}
              disabled={isUploading}
              className="w-full py-2.5 px-3 rounded-sm border border-dashed border-brand-gold hover:border-brand-maroon bg-brand-blush/50 hover:bg-brand-blush text-brand-maroon text-xs font-semibold flex items-center justify-center gap-2 transition-colors cursor-pointer"
            >
              <Camera size={15} className="text-brand-gold" />
              {isUploading ? 'Saving photos...' : 'Upload / Replace with Real Photos'}
            </button>
            {uploadNotice && (
              <p className="text-[11px] text-emerald-800 font-medium mt-1.5 flex items-center gap-1">
                <Check size={13} className="text-emerald-700" />
                {uploadNotice}
              </p>
            )}
            <span className="text-[11px] text-brand-muted text-center mt-1.5">
              Select your original product pictures to display them immediately on this item.
            </span>
          </div>
        </div>

        {/* Purchase & Personalization Column */}
        <div className="lg:col-span-7 flex flex-col gap-5">
          <div>
            <span className="text-[11px] text-brand-gold font-semibold uppercase tracking-[0.2em]">
              {product.category}
            </span>
            <h1 className="font-serif font-semibold text-2xl md:text-4xl text-brand-maroon mt-1.5 leading-tight">
              {product.name}
            </h1>

            <div className="flex items-center gap-2.5 mt-2.5">
              <div className="flex text-brand-gold-bright">
                {[...Array(5)].map((_, i) => (
                  <Star
                    key={i}
                    size={14}
                    className={i < Math.floor(product.rating) ? 'fill-brand-gold-bright text-brand-gold-bright' : 'text-brand-pink'}
                  />
                ))}
              </div>
              <span className="text-xs text-brand-muted font-mono font-medium tabular-nums">
                {product.rating} ({localReviews?.length || product.reviewsCount || 0} reviews)
              </span>
              <span className="text-brand-pink">·</span>
              <span className={`text-xs font-semibold uppercase tracking-wider ${
                (product.availability || 'In Stock').toLowerCase().includes('out')
                  ? 'text-brand-rose'
                  : 'text-emerald-800'
              }`}>
                {product.availability || 'In Stock'}
              </span>
            </div>
          </div>

          {/* Pricing Block */}
          <div className="bg-brand-blush/70 p-4 rounded-sm border border-brand-pink flex items-center justify-between">
            <div className="flex items-baseline gap-3">
              <span className="text-2xl font-semibold text-brand-maroon font-mono tabular-nums">
                ₹{product.price}
              </span>
              {product.originalPrice > product.price && (
                <span className="text-sm text-brand-muted line-through font-mono tabular-nums">
                  ₹{product.originalPrice}
                </span>
              )}
            </div>
            {product.originalPrice > product.price && (
              <span className="text-xs text-brand-maroon font-semibold bg-brand-gold-light border border-brand-gold/40 py-1 px-2.5 rounded-sm font-mono tabular-nums">
                Save ₹{product.originalPrice - product.price} ({discountPercentage}%)
              </span>
            )}
          </div>

          <p className="text-sm text-brand-dark/85 leading-relaxed font-sans">
            {product.description}
          </p>

          <hr className="border-brand-pink/60" />

          {/* Personalization Box */}
          <div className="bg-brand-ivory p-5 rounded-sm border border-brand-pink flex flex-col gap-4">
            <h3 className="font-serif font-semibold text-lg text-brand-maroon flex items-center gap-2">
              <Feather size={15} className="text-brand-gold" /> Personalize Your Keepsake
            </h3>

            {product.colorAvailable && product.colors && (
              <div className="flex flex-col gap-1.5">
                <span className="text-[11px] text-brand-muted font-semibold uppercase tracking-wider flex justify-between">
                  <span>1. Select Color Finish:</span>
                  <span className="text-brand-maroon font-semibold capitalize">{selectedColor}</span>
                </span>
                <div className="flex gap-2">
                  {product.colors.map(col => (
                    <button
                      key={col.name}
                      onClick={() => setSelectedColor(col.name)}
                      className={`w-7 h-7 rounded-sm border-2 transition-all cursor-pointer relative flex items-center justify-center ${
                        selectedColor === col.name ? 'border-brand-maroon scale-105' : 'border-brand-pink hover:border-brand-gold'
                      }`}
                      style={{ backgroundColor: col.hex }}
                      title={col.name}
                    >
                      {selectedColor === col.name && (
                        <span className="w-2 h-2 rounded-full bg-white border border-black/20"></span>
                      )}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {product.sizeAvailable && product.sizes && (
              <div className="flex flex-col gap-1.5">
                <span className="text-[11px] text-brand-muted font-semibold uppercase tracking-wider flex justify-between">
                  <span>2. Select Edition Size:</span>
                  <span className="text-brand-maroon font-semibold">{selectedSize}</span>
                </span>
                <div className="flex flex-wrap gap-2">
                  {product.sizes.map(sz => (
                    <button
                      key={sz}
                      onClick={() => setSelectedSize(sz)}
                      className={`px-4 py-1.5 rounded-sm border text-xs font-semibold cursor-pointer transition-colors ${
                        selectedSize === sz
                          ? 'bg-brand-maroon text-brand-cream border-brand-maroon'
                          : 'bg-brand-cream text-brand-maroon border-brand-pink hover:border-brand-gold'
                      }`}
                    >
                      {sz}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {product.engravingAvailable && (
              <div className="flex flex-col gap-1.5">
                <label className="text-[11px] text-brand-muted font-semibold uppercase tracking-wider flex justify-between items-center">
                  <span>3. Custom Engraving / Inscription:</span>
                  <span className={`font-mono text-[10px] ${engravingText.length > 20 ? 'text-brand-rose font-semibold' : 'text-brand-muted'}`}>
                    {engravingText.length}/25 Chars
                  </span>
                </label>
                <input
                  type="text"
                  maxLength={25}
                  value={engravingText}
                  onChange={(e) => setEngravingText(e.target.value)}
                  placeholder="e.g. To My Forever Love (Names / Date)"
                  className="w-full text-xs px-3.5 py-2.5 rounded-sm border border-brand-pink focus:outline-none focus:border-brand-gold bg-brand-cream/60 text-brand-dark font-medium tracking-wide"
                />
                <span className="text-[10px] text-brand-muted">
                  Precision laser engraving on fine wood or metal with classic detailing.
                </span>
              </div>
            )}
          </div>

          {/* Quantity & Actions */}
          <div className="flex flex-col sm:flex-row items-center gap-3 mt-1">
            <div className="flex items-center border border-brand-pink rounded-sm p-1 bg-brand-ivory w-full sm:w-auto shrink-0 justify-between">
              <button
                onClick={() => setQuantity(prev => Math.max(1, prev - 1))}
                className="p-2 text-brand-maroon hover:text-brand-rose disabled:text-brand-pink cursor-pointer"
                disabled={quantity <= 1}
              >
                <Minus size={14} />
              </button>
              <span className="px-5 text-sm font-semibold text-brand-maroon font-mono tabular-nums">{quantity}</span>
              <button
                onClick={() => setQuantity(prev => prev + 1)}
                className="p-2 text-brand-maroon hover:text-brand-rose cursor-pointer"
              >
                <Plus size={14} />
              </button>
            </div>

            <div className="flex gap-3 w-full">
              <button
                onClick={handleAddToCart}
                className="flex-1 bg-brand-ivory hover:bg-brand-blush text-brand-maroon font-semibold text-xs py-3.5 rounded-sm border border-brand-maroon transition-colors cursor-pointer text-center uppercase tracking-wider"
              >
                Add To Cart
              </button>

              <button
                onClick={handleBuyNow}
                className="flex-1 bg-brand-maroon hover:bg-brand-wine text-brand-gold-light font-semibold text-xs py-3.5 rounded-sm transition-colors cursor-pointer text-center uppercase tracking-wider border border-brand-gold/50"
              >
                Buy Now
              </button>

              <button
                onClick={() => toggleWishlist(product)}
                className={`p-3 rounded-sm border transition-colors flex items-center justify-center cursor-pointer ${
                  liked
                    ? 'bg-brand-maroon text-brand-gold-bright border-brand-maroon'
                    : 'bg-brand-ivory text-brand-maroon border-brand-pink hover:border-brand-gold'
                }`}
                title="Save to Wishlist"
              >
                <Gift size={18} className={liked ? 'fill-brand-gold-bright' : ''} />
              </button>
            </div>
          </div>

          {/* Trust Features */}
          <div className="grid grid-cols-3 gap-2 text-center mt-2 border-t border-brand-pink/60 pt-4">
            <div className="flex flex-col items-center gap-1">
              <Truck size={16} className="text-brand-maroon" />
              <span className="text-[10px] text-brand-maroon font-semibold uppercase tracking-wider">Free Shipping</span>
              <span className="text-[10px] text-brand-muted">Orders over ₹999</span>
            </div>
            <div className="flex flex-col items-center gap-1 border-l border-r border-brand-pink/60">
              <ShieldCheck size={16} className="text-brand-gold" />
              <span className="text-[10px] text-brand-maroon font-semibold uppercase tracking-wider">Heirloom Grade</span>
              <span className="text-[10px] text-brand-muted">Tarnish-Free Finish</span>
            </div>
            <div className="flex flex-col items-center gap-1">
              <Star size={16} className="text-brand-gold-bright fill-brand-gold-bright" />
              <span className="text-[10px] text-brand-maroon font-semibold uppercase tracking-wider">Patron Vetted</span>
              <span className="text-[10px] text-brand-muted">4.8+ Average Rating</span>
            </div>
          </div>
        </div>
      </div>

      {/* TABS */}
      <section className="bg-brand-ivory rounded-sm border border-brand-pink overflow-hidden mb-12" id="details-tabs">
        <div className="flex border-b border-brand-pink/70 bg-brand-blush/50 overflow-x-auto scrollbar-none">
          {[
            { id: 'desc', label: 'Craft & Story' },
            { id: 'specs', label: 'Specifications' },
            { id: 'shipping', label: 'Gift Wrap & Delivery' },
            { id: 'reviews', label: `Patron Reviews (${localReviews?.length || product.reviewsCount || 0})` },
          ].map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`px-6 py-4 text-xs font-semibold uppercase tracking-wider border-b-2 cursor-pointer transition-colors whitespace-nowrap shrink-0 ${
                activeTab === tab.id
                  ? 'border-brand-maroon text-brand-maroon bg-brand-ivory'
                  : 'border-transparent text-brand-muted hover:text-brand-maroon'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="p-6 md:p-8 text-xs leading-relaxed text-brand-dark/85">
          {activeTab === 'desc' && (
            <div className="flex flex-col gap-4 max-w-3xl font-sans">
              <p className="text-base italic font-serif text-brand-maroon font-medium">
                "An enduring keepsake crafted to preserve your most meaningful milestones."
              </p>
              <p>
                Designed to honor cherished connections across distance and time, {product.name} is one of our flagship handcrafted pieces. Suitable for anniversaries, engagements, weddings, birthdays, or heartfelt gestures of appreciation.
              </p>
              <p>
                We source hypoallergenic alloys, high-fired stoneware, 24K gold foil, and preserved natural florals so each piece retains its brilliance over decades. Custom inscriptions are etched by master engravers with lasting clarity.
              </p>
            </div>
          )}

          {activeTab === 'specs' && (
            <div className="max-w-2xl">
              <table className="w-full text-xs font-sans border border-brand-pink/60">
                <tbody>
                  {Object.entries(product.specifications || {}).map(([key, val], index) => (
                    <tr key={key} className={index % 2 === 0 ? 'bg-brand-blush/40' : 'bg-brand-ivory'}>
                      <td className="py-2.5 px-4 font-semibold text-brand-maroon w-1/3 border-b border-brand-pink/40">{key}</td>
                      <td className="py-2.5 px-4 text-brand-dark/85 border-b border-brand-pink/40">{val}</td>
                    </tr>
                  ))}
                  <tr className="bg-brand-ivory">
                    <td className="py-2.5 px-4 font-semibold text-brand-maroon w-1/3">Finish Guarantee</td>
                    <td className="py-2.5 px-4 text-brand-dark/85">Tarnish-resistant plating warranty with velvet storage pouch.</td>
                  </tr>
                </tbody>
              </table>
            </div>
          )}

          {activeTab === 'shipping' && (
            <div className="flex flex-col gap-4 max-w-3xl font-sans">
              <div className="flex items-center gap-2 text-brand-maroon font-semibold text-sm">
                <Truck size={16} className="text-brand-gold" /> Royal Dispatch & Presentation
              </div>
              <p>
                Every item is enclosed inside a ribbon-tied keepsake box lined with velvet, accompanied by an archival greeting card ready for your personal note.
              </p>
              <ul className="list-disc pl-5 flex flex-col gap-2 mt-1">
                <li><strong>India Domestic Delivery:</strong> 2–4 business days (Free over ₹999).</li>
                <li><strong>Worldwide Tracked Shipping:</strong> 5–9 business days (₹99 standard, free over ₹999).</li>
                <li><strong>Express Dispatch Option:</strong> Priority next-day dispatch with insured courier tracking.</li>
              </ul>
            </div>
          )}

          {activeTab === 'reviews' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 font-sans">
              <div className="lg:col-span-4 bg-brand-blush/50 p-5 rounded-sm border border-brand-pink self-start flex flex-col gap-3">
                <h4 className="text-brand-maroon font-serif font-semibold text-base">Patron Rating</h4>
                <div className="flex items-baseline gap-2">
                  <span className="text-3xl font-semibold text-brand-maroon font-mono tabular-nums">{product.rating}</span>
                  <span className="text-xs text-brand-muted">out of 5 stars</span>
                </div>
                <div className="flex text-brand-gold-bright">
                  {[...Array(5)].map((_, i) => (
                    <Star
                      key={i}
                      size={14}
                      className={i < Math.floor(product.rating) ? 'fill-brand-gold-bright text-brand-gold-bright' : 'text-brand-pink'}
                    />
                  ))}
                </div>
                <span className="text-[11px] text-brand-muted block mt-1">
                  Verified patron feedback from completed gift orders.
                </span>
              </div>

              <div className="lg:col-span-8 flex flex-col gap-6">
                <div className="bg-brand-cream/70 p-5 rounded-sm border border-brand-pink">
                  <h4 className="text-brand-maroon font-semibold text-xs uppercase tracking-wider mb-3">
                    Share Your Review
                  </h4>

                  {reviewSuccess ? (
                    <div className="bg-emerald-50 border border-emerald-200 text-emerald-900 p-3.5 rounded-sm text-center">
                      <span className="font-semibold block mb-0.5">Thank you. Your review has been published.</span>
                    </div>
                  ) : (
                    <form onSubmit={handleReviewSubmit} className="flex flex-col gap-3">
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div className="flex flex-col gap-1">
                          <label className="text-[10px] font-semibold text-brand-muted uppercase">Your Name(s)</label>
                          <input
                            type="text"
                            required
                            value={reviewName}
                            onChange={(e) => setReviewName(e.target.value)}
                            placeholder="Alex & Sam"
                            className="text-xs px-3 py-2 border border-brand-pink rounded-sm bg-brand-ivory focus:outline-none focus:border-brand-gold"
                          />
                        </div>
                        <div className="flex flex-col gap-1">
                          <label className="text-[10px] font-semibold text-brand-muted uppercase">Rating</label>
                          <select
                            value={reviewRating}
                            onChange={(e) => setReviewRating(parseInt(e.target.value))}
                            className="text-xs px-3 py-2 border border-brand-pink rounded-sm focus:outline-none focus:border-brand-gold bg-brand-ivory"
                          >
                            <option value={5}>5 Stars (Exceptional)</option>
                            <option value={4}>4 Stars (Very Good)</option>
                            <option value={3}>3 Stars (Good)</option>
                          </select>
                        </div>
                      </div>
                      <div className="flex flex-col gap-1">
                        <label className="text-[10px] font-semibold text-brand-muted uppercase">Your Experience</label>
                        <textarea
                          required
                          rows={3}
                          value={reviewComment}
                          onChange={(e) => setReviewComment(e.target.value)}
                          placeholder="Share how this gift was received..."
                          className="text-xs px-3 py-2 border border-brand-pink rounded-sm bg-brand-ivory focus:outline-none focus:border-brand-gold"
                        />
                      </div>
                      <button
                        type="submit"
                        className="bg-brand-maroon hover:bg-brand-wine text-brand-cream text-xs font-semibold py-2 px-5 rounded-sm transition-colors cursor-pointer self-end"
                      >
                        Publish Review
                      </button>
                    </form>
                  )}
                </div>

                <div className="flex flex-col gap-4">
                  {(localReviews && localReviews.length > 0) ? (
                    localReviews.map(rev => (
                      <div key={rev.id} className="pb-4 border-b border-brand-pink/50 flex flex-col gap-1">
                        <div className="flex items-center justify-between">
                          <span className="font-semibold text-brand-maroon text-xs">{rev.user}</span>
                          <span className="text-[10px] text-brand-muted font-mono">{rev.date}</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <div className="flex text-brand-gold-bright">
                            {[...Array(5)].map((_, i) => (
                              <Star
                                key={i}
                                size={11}
                                className={i < rev.rating ? 'fill-brand-gold-bright text-brand-gold-bright' : 'text-brand-pink'}
                              />
                            ))}
                          </div>
                          {rev.verified && (
                            <span className="text-[9px] text-emerald-800 uppercase tracking-wider font-semibold">
                              Verified Patron
                            </span>
                          )}
                        </div>
                        <p className="text-xs text-brand-dark/85 mt-1 leading-relaxed">
                          "{rev.comment}"
                        </p>
                      </div>
                    ))
                  ) : (
                    <div className="p-4 text-center bg-brand-blush/40 rounded-sm text-brand-muted text-xs">
                      No reviews yet. Be the first to share your thoughts above.
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* Recommendations */}
      {recommendations.length > 0 && (
        <section id="recommendations">
          <h2 className="font-serif font-semibold text-2xl text-brand-maroon tracking-tight mb-6">
            Complementary Keepsakes
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {recommendations.map(prod => (
              <ProductCard key={prod.id} product={prod} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
};
