import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { Product, CartItem, Address, Order, Page, SortOption, FilterOptions, Personalization, CustomSlot } from '../types';
import { MOCK_PRODUCTS } from '../data/products';
import {
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signOut,
  onAuthStateChanged,
  signInWithPopup,
  updateProfile,
  sendEmailVerification
} from 'firebase/auth';
import {
  doc,
  getDoc,
  setDoc,
  updateDoc,
  deleteDoc,
  collection,
  getDocs,
  query,
  limit,
  orderBy,
  serverTimestamp
} from 'firebase/firestore';
import { auth, db, googleAuthProvider, OperationType, handleFirestoreError } from '../lib/firebase';
import { safeJsonParse, sanitizeImageUrl, sanitizeText } from '../lib/sanitize';
import {
  LanguageCode,
  TranslationKeys,
  isValidLanguageCode,
  translate,
  translateCategory,
  translateOccasion,
} from '../lib/i18n';

interface AppContextType {
  products: Product[];
  cart: CartItem[];
  wishlist: Product[];
  page: Page;
  selectedProductId: string | null;
  searchQuery: string;
  filters: FilterOptions;
  activeSort: SortOption;
  viewMode: 'grid' | 'list';
  addresses: Address[];
  orders: Order[];
  currentUser: { name: string; email: string; loggedIn: boolean; uid?: string; phone?: string };
  promoApplied: { code: string; discountPercentage: number } | null;

  setPage: (page: Page) => void;
  viewProduct: (productId: string) => void;
  setSearchQuery: (query: string) => void;
  setViewMode: (mode: 'grid' | 'list') => void;
  setActiveSort: (sort: SortOption) => void;

  addToCart: (product: Product, quantity: number, personalization: Personalization) => void;
  updateCartQuantity: (itemId: string, quantity: number) => void;
  removeFromCart: (itemId: string) => void;
  clearCart: () => void;
  clearOrders: () => void;
  applyPromo: (code: string) => { success: boolean; message: string };
  removePromo: () => void;

  toggleWishlist: (product: Product) => void;
  isInWishlist: (productId: string) => boolean;

  updateFilters: (updates: Partial<FilterOptions>) => void;
  resetFilters: () => void;

  addAddress: (address: Omit<Address, 'id'>) => void;
  updateAddress: (address: Address) => void;
  deleteAddress: (id: string) => void;

  placeOrder: (address: Address, paymentMethod: string) => Promise<Order>;

  login: (email: string, password: string) => Promise<void>;
  signup: (email: string, password: string, name: string) => Promise<void>;
  loginWithGoogle: () => Promise<void>;
  loginAsDemo: () => void;
  logout: () => Promise<void>;
  updateUserProfile: (name: string, phone?: string) => Promise<void>;
  updateProductImages: (productId: string, newImages: string[]) => void;
  addProduct: (newProduct: Product) => void;
  customSlots: CustomSlot[];
  assignProductToSlot: (slotId: string, product: Product) => void;
  clearCustomSlot: (slotId: string) => void;
  addExtraCustomSlot: () => void;

  isAdmin: boolean;
  adminToken: string | null;
  adminPasscodeConfigured: boolean;
  adminPasscodeClaimed: boolean;
  refreshAdminStatus: (overrideToken?: string | null) => Promise<void>;
  claimAdminPasscode: (passcode: string) => Promise<{ success: boolean; error?: string }>;
  unlockAdminPasscode: (passcode: string) => Promise<{ success: boolean; error?: string }>;
  lockAdminSession: () => Promise<void>;

  language: LanguageCode;
  setLanguage: (lang: LanguageCode) => void;
  hasChosenLanguage: boolean;
  confirmLanguageSelection: (lang?: LanguageCode) => void;
  t: (key: TranslationKeys) => string;
  tCategory: (category: string) => string;
  tOccasion: (occasion: string) => string;
}

const defaultFilters: FilterOptions = {
  categories: [],
  priceRange: [0, 4000],
  rating: null,
  occasions: [],
  search: ''
};

const defaultAddresses: Address[] = [
  {
    id: 'addr-1',
    name: 'Romeo Montague',
    street: '14 Love Lane, Veronaville',
    city: 'San Francisco',
    state: 'CA',
    zipCode: '94103',
    phone: '+1 (555) 786-1212',
    isDefault: true
  },
  {
    id: 'addr-2',
    name: 'Juliet Capulet',
    street: '88 Rose Garden Terrace',
    city: 'New York',
    state: 'NY',
    zipCode: '10014',
    phone: '+1 (555) 434-2121',
    isDefault: false
  }
];

const defaultOrders: Order[] = [
  {
    id: 'ORD-849204',
    date: '2026-06-15',
    items: [
      {
        id: 'box-keepsake-order',
        name: '"Things I Love About You" Handcrafted Wooden Keepsake Box',
        price: 599,
        quantity: 1,
        image: '/things_i_love_box.jpg',
        personalizationText: 'Natural Beechwood, engraved: "Forever & Always"'
      }
    ],
    subtotal: 599,
    discount: 0,
    shipping: 0,
    total: 599,
    address: defaultAddresses[0],
    paymentMethod: 'Card Payment',
    status: 'Delivered',
    trackingNumber: 'TRK-983192042'
  }
];

const defaultCustomSlots: CustomSlot[] = Array.from({ length: 6 }, (_, i) => ({
  slotId: `slot-${i + 1}`,
  slotNumber: i + 1,
  label: `Custom Slot ${String(i + 1).padStart(2, '0')}`,
  productId: null,
}));

const ADMIN_OWNER_EMAIL = 'monafate406@gmail.com';

const safeGetStorage = (key: string): string | null => {
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
};

const isFirebaseAdminUser = () => {
  const user = auth.currentUser;
  return Boolean(
    user &&
    user.emailVerified &&
    user.email?.toLowerCase() === ADMIN_OWNER_EMAIL
  );
};

const sanitizeFirestoreImageUrl = (url: unknown): string => {
  const safe = sanitizeImageUrl(url, { allowDataImage: false });
  if (safe && safe.length <= 2048) return safe;
  return '/curated_gift_package.jpg';
};

const isArrayGuard = <T,>(v: unknown): v is T[] => Array.isArray(v);
const isObjectGuard = (v: unknown): v is Record<string, string[]> =>
  typeof v === 'object' && v !== null && !Array.isArray(v);

const AppContext = createContext<AppContextType | undefined>(undefined);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [products, setProducts] = useState<Product[]>(() => {
    const overrides = safeJsonParse<Record<string, string[]>>(
      safeGetStorage('fc_custom_products'),
      {},
      isObjectGuard
    );
    const userAdded = safeJsonParse<Product[]>(
      safeGetStorage('fc_user_added_products'),
      [],
      isArrayGuard<Product>
    ).filter((p) => p && typeof p.id === 'string' && typeof p.name === 'string');

    const baseIds = new Set(MOCK_PRODUCTS.map((p) => p.id));
    const uniqueAdded = userAdded
      .filter((p) => !baseIds.has(p.id))
      .map((p) => {
        const safeImg = sanitizeImageUrl(p.image) || '/curated_gift_package.jpg';
        const safeGallery = (Array.isArray(p.images) ? p.images : [safeImg])
          .map((u) => sanitizeImageUrl(u))
          .filter((u): u is string => Boolean(u));
        return {
          ...p,
          image: safeImg,
          images: safeGallery.length > 0 ? safeGallery : [safeImg]
        };
      });

    const merged = [...uniqueAdded, ...MOCK_PRODUCTS];
    return merged.map((p) => {
      const customList = overrides[p.id];
      if (Array.isArray(customList) && customList.length > 0) {
        const validCustom = customList
          .map((img) => sanitizeImageUrl(img))
          .filter((img): img is string => Boolean(img) && !img.includes('placehold.co'));
        if (validCustom.length > 0) {
          return {
            ...p,
            image: validCustom[0],
            images: validCustom
          };
        }
      }
      return p;
    });
  });

  const [authReady, setAuthReady] = useState<boolean>(false);
  const [adminToken, setAdminToken] = useState<string | null>(null);
  const [isAdmin, setIsAdmin] = useState<boolean>(false);
  const [adminPasscodeConfigured, setAdminPasscodeConfigured] = useState<boolean>(false);
  const [adminPasscodeClaimed, setAdminPasscodeClaimed] = useState<boolean>(false);

  const syncProductToFirestore = async (cleanProduct: Product, isNew: boolean) => {
    const user = auth.currentUser;
    if (!user || !user.emailVerified) return;

    const fsImages = cleanProduct.images
      .map((img) => sanitizeFirestoreImageUrl(img))
      .slice(0, 8);
    const primaryImage = fsImages[0] || '/curated_gift_package.jpg';
    const docRef = doc(db, 'products', cleanProduct.id);
    const path = `products/${cleanProduct.id}`;

    let opType = OperationType.WRITE;

    try {
      const existingSnap = await getDoc(docRef);
      const baseFields = {
        name: sanitizeText(cleanProduct.name, 160),
        category: sanitizeText(cleanProduct.category || 'Personalized Gifts', 80),
        ...(cleanProduct.occasion ? { occasion: sanitizeText(cleanProduct.occasion, 80) } : {}),
        price: Math.max(0, Math.min(1_000_000, Number(cleanProduct.price) || 0)),
        originalPrice: Math.max(
          Math.max(0, Math.min(1_000_000, Number(cleanProduct.price) || 0)),
          Math.min(1_000_000, Number(cleanProduct.originalPrice) || Number(cleanProduct.price) || 0)
        ),
        ...(typeof cleanProduct.discount === 'number'
          ? { discount: Math.max(0, Math.min(100, cleanProduct.discount)) }
          : {}),
        description: sanitizeText(cleanProduct.description || cleanProduct.name, 1200),
        image: primaryImage,
        images: fsImages.length > 0 ? fsImages : [primaryImage],
        ...(cleanProduct.productLink ? { productLink: sanitizeText(cleanProduct.productLink, 2048) } : {}),
        ...(cleanProduct.slotId ? { slotId: sanitizeText(cleanProduct.slotId, 32) } : {}),
        ...(typeof cleanProduct.engravingAvailable === 'boolean'
          ? { engravingAvailable: cleanProduct.engravingAvailable }
          : {}),
        ...(typeof cleanProduct.sizeAvailable === 'boolean'
          ? { sizeAvailable: cleanProduct.sizeAvailable }
          : {}),
        ...(Array.isArray(cleanProduct.sizes) ? { sizes: cleanProduct.sizes.slice(0, 12) } : {}),
        ...(typeof cleanProduct.colorAvailable === 'boolean'
          ? { colorAvailable: cleanProduct.colorAvailable }
          : {}),
        ...(Array.isArray(cleanProduct.colors) ? { colors: cleanProduct.colors.slice(0, 12) } : {}),
        ...(cleanProduct.availability ? { availability: sanitizeText(cleanProduct.availability, 32) } : {}),
        updatedAt: serverTimestamp(),
      };

      if (existingSnap.exists() && !isNew) {
        opType = OperationType.UPDATE;
        await updateDoc(docRef, baseFields);
      } else if (existingSnap.exists()) {
        opType = OperationType.UPDATE;
        await updateDoc(docRef, baseFields);
      } else {
        opType = OperationType.CREATE;
        await setDoc(docRef, {
          id: cleanProduct.id,
          ...baseFields,
          rating: typeof cleanProduct.rating === 'number' ? cleanProduct.rating : 4.9,
          reviewsCount: typeof cleanProduct.reviewsCount === 'number' ? cleanProduct.reviewsCount : 1,
          createdBy: user.uid,
          createdAt: serverTimestamp(),
        });
      }
    } catch (error) {
      handleFirestoreError(error, opType, path);
    }
  };

  const syncSlotToFirestore = async (slot: CustomSlot) => {
    const user = auth.currentUser;
    if (!user || !user.emailVerified) return;
    const path = `customSlots/${slot.slotId}`;
    try {
      await setDoc(doc(db, 'customSlots', slot.slotId), {
        slotId: sanitizeText(slot.slotId, 32),
        slotNumber: Math.max(1, Math.min(24, Number(slot.slotNumber) || 1)),
        label: sanitizeText(slot.label, 64),
        productId: slot.productId ? sanitizeText(slot.productId, 64) : null,
        updatedBy: user.uid,
        updatedAt: serverTimestamp(),
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, path);
    }
  };

  const updateProductImages = (productId: string, newImages: string[]) => {
    if (!isAdmin && !isFirebaseAdminUser()) return;
    const safeList = (newImages || [])
      .map((img) => sanitizeImageUrl(img))
      .filter((img): img is string => Boolean(img));
    if (safeList.length === 0) return;

    const targetProduct = products.find(p => p.id === productId);
    setProducts(prev =>
      prev.map(p => (p.id === productId ? { ...p, image: safeList[0], images: safeList } : p))
    );

    try {
      const overrides = safeJsonParse<Record<string, string[]>>(
        safeGetStorage('fc_custom_products'),
        {},
        isObjectGuard
      );
      overrides[productId] = safeList;
      localStorage.setItem('fc_custom_products', JSON.stringify(overrides));
    } catch (e) {
      console.warn('Could not save custom images:', e);
    }

    if (targetProduct && isFirebaseAdminUser() && safeList.some(u => !u.startsWith('data:'))) {
      syncProductToFirestore(
        { ...targetProduct, image: safeList[0], images: safeList },
        false
      ).catch((err) => console.warn('Firestore image sync notice:', err));
    }
  };

  const addProduct = (newProduct: Product) => {
    if (!isAdmin && !isFirebaseAdminUser()) return;
    const safeImg = sanitizeImageUrl(newProduct.image) || '/curated_gift_package.jpg';
    const safeImgs = (Array.isArray(newProduct.images) ? newProduct.images : [safeImg])
      .map((u) => sanitizeImageUrl(u))
      .filter((u): u is string => Boolean(u));

    const cleanProduct: Product = {
      ...newProduct,
      id: sanitizeText(newProduct.id, 64),
      name: sanitizeText(newProduct.name, 160),
      description: sanitizeText(newProduct.description, 1200),
      image: safeImgs[0] || safeImg,
      images: safeImgs.length > 0 ? safeImgs : [safeImg]
    };

    const isExisting = products.some(p => p.id === cleanProduct.id);
    setProducts(prev => {
      const exists = prev.some(p => p.id === cleanProduct.id);
      if (exists) {
        return prev.map(p => (p.id === cleanProduct.id ? cleanProduct : p));
      }
      return [cleanProduct, ...prev];
    });

    try {
      const list = safeJsonParse<Product[]>(
        safeGetStorage('fc_user_added_products'),
        [],
        isArrayGuard<Product>
      );
      const updated = [cleanProduct, ...list.filter(p => p.id !== cleanProduct.id)].slice(0, 50);
      localStorage.setItem('fc_user_added_products', JSON.stringify(updated));
    } catch (e) {
      console.warn('Could not persist added product:', e);
    }

    syncProductToFirestore(cleanProduct, !isExisting).catch((err) =>
      console.warn('Firestore product sync notice:', err)
    );
  };

  const [customSlots, setCustomSlots] = useState<CustomSlot[]>(() => {
    const parsed = safeJsonParse<CustomSlot[]>(
      safeGetStorage('fc_custom_slots'),
      defaultCustomSlots,
      isArrayGuard<CustomSlot>
    ).filter(
      (s) =>
        s &&
        typeof s.slotId === 'string' &&
        typeof s.slotNumber === 'number' &&
        typeof s.label === 'string'
    );
    return parsed.length > 0 ? parsed : defaultCustomSlots;
  });

  useEffect(() => {
    try {
      localStorage.setItem('fc_custom_slots', JSON.stringify(customSlots));
    } catch {
      // Ignore storage quota errors
    }
  }, [customSlots]);

  const assignProductToSlot = (slotId: string, product: Product) => {
    if (!isAdmin && !isFirebaseAdminUser()) return;
    const safeSlotId = sanitizeText(slotId, 32);
    if (!safeSlotId) return;

    const productWithSlot: Product = {
      ...product,
      slotId: safeSlotId,
    };

    addProduct(productWithSlot);

    const existingSlot = customSlots.find(s => s.slotId === safeSlotId);
    const nextNum = customSlots.reduce((max, s) => Math.max(max, s.slotNumber), 0) + 1;
    const updatedSlot: CustomSlot = existingSlot
      ? { ...existingSlot, productId: productWithSlot.id }
      : {
          slotId: safeSlotId,
          slotNumber: nextNum,
          label: `Custom Slot ${String(nextNum).padStart(2, '0')}`,
          productId: productWithSlot.id,
        };

    setCustomSlots(prev => {
      const exists = prev.some(s => s.slotId === safeSlotId);
      if (exists) {
        return prev.map(s => (s.slotId === safeSlotId ? { ...s, productId: productWithSlot.id } : s));
      }
      return [...prev, updatedSlot];
    });

    syncSlotToFirestore(updatedSlot).catch((err) =>
      console.warn('Firestore slot sync notice:', err)
    );
  };

  const clearCustomSlot = (slotId: string) => {
    if (!isAdmin && !isFirebaseAdminUser()) return;
    const targetSlot = customSlots.find(s => s.slotId === slotId);
    const removedProdId = targetSlot?.productId;

    setCustomSlots(prev =>
      prev.map(s => (s.slotId === slotId ? { ...s, productId: null } : s))
    );

    if (targetSlot) {
      syncSlotToFirestore({ ...targetSlot, productId: null }).catch((err) =>
        console.warn('Firestore slot clear notice:', err)
      );
    }

    if (removedProdId && removedProdId.startsWith('product-')) {
      const isBaseProduct = MOCK_PRODUCTS.some(p => p.id === removedProdId);
      if (!isBaseProduct) {
        setProducts(prev => prev.filter(p => p.id !== removedProdId));
        try {
          const list = safeJsonParse<Product[]>(
            safeGetStorage('fc_user_added_products'),
            [],
            isArrayGuard<Product>
          );
          localStorage.setItem(
            'fc_user_added_products',
            JSON.stringify(list.filter(p => p.id !== removedProdId))
          );
        } catch {
          // Ignore storage error
        }
        if (isFirebaseAdminUser()) {
          deleteDoc(doc(db, 'products', removedProdId)).catch((err) =>
            console.warn('Firestore product delete notice:', err)
          );
        }
      }
    }
  };

  const addExtraCustomSlot = () => {
    if (!isAdmin && !isFirebaseAdminUser()) return;
    if (customSlots.length >= 24) return;

    const nextNum = customSlots.reduce((max, s) => Math.max(max, s.slotNumber), 0) + 1;
    const createdSlot: CustomSlot = {
      slotId: `slot-${nextNum}`,
      slotNumber: nextNum,
      label: `Custom Slot ${String(nextNum).padStart(2, '0')}`,
      productId: null,
    };

    setCustomSlots(prev => {
      if (prev.length >= 24 || prev.some(s => s.slotId === createdSlot.slotId)) return prev;
      return [...prev, createdSlot];
    });

    syncSlotToFirestore(createdSlot).catch((err) =>
      console.warn('Firestore new slot sync notice:', err)
    );
  };

  const [cart, setCart] = useState<CartItem[]>(() =>
    safeJsonParse<CartItem[]>(localStorage.getItem('fc_cart'), [], isArrayGuard<CartItem>)
  );
  const [wishlist, setWishlist] = useState<Product[]>(() =>
    safeJsonParse<Product[]>(localStorage.getItem('fc_wishlist'), [], isArrayGuard<Product>)
  );
  const [page, setPageState] = useState<Page>('home');
  const [selectedProductId, setSelectedProductId] = useState<string | null>(null);
  const [searchQuery, setSearchQueryState] = useState('');
  const [filters, setFilters] = useState<FilterOptions>(defaultFilters);
  const [activeSort, setActiveSort] = useState<SortOption>('featured');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [promoApplied, setPromoApplied] = useState<{ code: string; discountPercentage: number } | null>(null);

  const [addresses, setAddresses] = useState<Address[]>(() =>
    safeJsonParse<Address[]>(localStorage.getItem('fc_addresses'), defaultAddresses, isArrayGuard<Address>)
  );
  const [orders, setOrders] = useState<Order[]>(() =>
    safeJsonParse<Order[]>(localStorage.getItem('fc_orders'), defaultOrders, isArrayGuard<Order>)
  );

  const [language, setLanguageState] = useState<LanguageCode>(() => {
    const stored = safeGetStorage('fc_language');
    return isValidLanguageCode(stored) ? stored : 'en';
  });

  const [hasChosenLanguage, setHasChosenLanguage] = useState<boolean>(() => {
    return safeGetStorage('fc_language_chosen') === 'true';
  });

  const persistLanguageChosen = useCallback(() => {
    setHasChosenLanguage(true);
    try {
      localStorage.setItem('fc_language_chosen', 'true');
    } catch {
      // Ignore storage quota errors
    }
  }, []);

  const setLanguage = useCallback((lang: LanguageCode) => {
    if (isValidLanguageCode(lang)) {
      setLanguageState(lang);
      persistLanguageChosen();
    }
  }, [persistLanguageChosen]);

  const confirmLanguageSelection = useCallback((lang?: LanguageCode) => {
    if (lang && isValidLanguageCode(lang)) {
      setLanguageState(lang);
    }
    persistLanguageChosen();
  }, [persistLanguageChosen]);

  useEffect(() => {
    try {
      localStorage.setItem('fc_language', language);
    } catch {
      // Ignore storage quota errors
    }
    if (typeof document !== 'undefined') {
      document.documentElement.lang = language;
    }
  }, [language]);

  const t = useCallback((key: TranslationKeys) => translate(language, key), [language]);
  const tCategory = useCallback((category: string) => translateCategory(language, category), [language]);
  const tOccasion = useCallback((occasion: string) => translateOccasion(language, occasion), [language]);

  const [currentUser, setCurrentUser] = useState<{ name: string; email: string; loggedIn: boolean; uid?: string; phone?: string }>(() => {
    const isDemo = localStorage.getItem('fc_demo_user') === 'true';
    if (isDemo) {
      return {
        name: 'Lovely Guest (Demo Mode)',
        email: 'demo@favwish.com',
        loggedIn: true,
        uid: 'demo-user-id'
      };
    }
    return { name: '', email: '', loggedIn: false };
  });

  useEffect(() => {
    try {
      localStorage.setItem('fc_cart', JSON.stringify(cart));
    } catch {
      // Ignore storage quota errors
    }
  }, [cart]);

  useEffect(() => {
    try {
      localStorage.setItem('fc_wishlist', JSON.stringify(wishlist));
    } catch {
      // Ignore storage quota errors
    }
  }, [wishlist]);

  useEffect(() => {
    try {
      localStorage.setItem('fc_addresses', JSON.stringify(addresses));
    } catch {
      // Ignore storage quota errors
    }
  }, [addresses]);

  useEffect(() => {
    try {
      localStorage.setItem('fc_orders', JSON.stringify(orders));
    } catch {
      // Ignore storage quota errors
    }
  }, [orders]);

  // Load public storefront custom products & custom slots from Firestore on boot
  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const productsSnap = await getDocs(query(collection(db, 'products'), limit(50)));
        if (!active) return;
        const fsProducts: Product[] = [];
        productsSnap.forEach((d) => {
          const data = d.data() as Product;
          if (data && typeof data.id === 'string' && typeof data.name === 'string') {
            const safeImg = sanitizeImageUrl(data.image) || '/curated_gift_package.jpg';
            const safeImgs = (Array.isArray(data.images) ? data.images : [safeImg])
              .map((u) => sanitizeImageUrl(u))
              .filter((u): u is string => Boolean(u));
            fsProducts.push({
              ...data,
              image: safeImgs[0] || safeImg,
              images: safeImgs.length > 0 ? safeImgs : [safeImg],
            });
          }
        });
        if (fsProducts.length > 0) {
          setProducts(prev => {
            const map = new Map<string, Product>();
            fsProducts.forEach((p) => map.set(p.id, p));
            prev.forEach((p) => {
              if (!map.has(p.id)) map.set(p.id, p);
            });
            return Array.from(map.values());
          });
        }
      } catch (error) {
        console.warn('Firestore public products fetch notice:', error);
      }

      try {
        const slotsSnap = await getDocs(
          query(collection(db, 'customSlots'), orderBy('slotNumber', 'asc'), limit(24))
        );
        if (!active) return;
        const fsSlots: CustomSlot[] = [];
        slotsSnap.forEach((d) => {
          const s = d.data() as CustomSlot;
          if (s && typeof s.slotId === 'string' && typeof s.slotNumber === 'number') {
            fsSlots.push({
              slotId: s.slotId,
              slotNumber: s.slotNumber,
              label: s.label,
              productId: s.productId ?? null,
            });
          }
        });
        if (fsSlots.length > 0) {
          setCustomSlots(prev => {
            const merged = new Map<string, CustomSlot>();
            prev.forEach((s) => merged.set(s.slotId, s));
            fsSlots.forEach((s) => merged.set(s.slotId, s));
            return Array.from(merged.values()).sort((a, b) => a.slotNumber - b.slotNumber);
          });
        }
      } catch (error) {
        console.warn('Firestore public customSlots fetch notice:', error);
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      setAuthReady(true);
      if (user) {
        localStorage.removeItem('fc_demo_user');
        let customName = user.displayName;
        let customPhone = user.phoneNumber;

        setCurrentUser({
          name: customName || user.email?.split('@')[0] || 'Valued Patron',
          email: user.email || (customPhone ? `phone:${customPhone}` : ''),
          loggedIn: true,
          uid: user.uid,
          phone: customPhone || ''
        });

        (async () => {
          const userPath = `users/${user.uid}`;
          try {
            const userDocSnap = await getDoc(doc(db, 'users', user.uid));
            if (userDocSnap.exists()) {
              const data = userDocSnap.data();
              if (data.name) customName = data.name;
              if (data.phone) customPhone = data.phone;
              setCurrentUser(prev => ({
                ...prev,
                name: customName || prev.name,
                phone: customPhone || prev.phone
              }));
            } else if (user.emailVerified) {
              await setDoc(doc(db, 'users', user.uid), {
                name: sanitizeText(customName || user.email?.split('@')[0] || 'Valued Patron', 100),
                ...(user.email ? { email: sanitizeText(user.email, 160) } : {}),
                ...(customPhone ? { phone: sanitizeText(customPhone, 30) } : {}),
                updatedAt: serverTimestamp()
              });
            }
          } catch (e) {
            try {
              handleFirestoreError(e, OperationType.GET, userPath);
            } catch {
              // Structured error logged by handleFirestoreError
            }
          }

          const ordersPath = `users/${user.uid}/orders`;
          try {
            const ordersQuery = query(collection(db, 'users', user.uid, 'orders'), limit(50));
            const querySnapshot = await getDocs(ordersQuery);
            const fetchedOrders: Order[] = [];
            querySnapshot.forEach((d) => {
              fetchedOrders.push(d.data() as Order);
            });
            if (fetchedOrders.length > 0) {
              setOrders(fetchedOrders);
            }
          } catch (error) {
            try {
              handleFirestoreError(error, OperationType.LIST, ordersPath);
            } catch {
              // Keep local orders fallback
            }
          }

          const addressesPath = `users/${user.uid}/addresses`;
          try {
            const addrQuery = query(collection(db, 'users', user.uid, 'addresses'), limit(25));
            const addrSnap = await getDocs(addrQuery);
            const fetchedAddresses: Address[] = [];
            addrSnap.forEach((d) => {
              fetchedAddresses.push(d.data() as Address);
            });
            if (fetchedAddresses.length > 0) {
              setAddresses(fetchedAddresses);
            }
          } catch (error) {
            try {
              handleFirestoreError(error, OperationType.LIST, addressesPath);
            } catch {
              // Keep local addresses fallback
            }
          }
        })();
      } else {
        const isDemo = safeGetStorage('fc_demo_user') === 'true';
        if (isDemo) {
          setCurrentUser({
            name: 'Lovely Guest (Demo Mode)',
            email: 'demo@favwish.com',
            loggedIn: true,
            uid: 'demo-user-id'
          });
        } else {
          setCurrentUser({
            name: '',
            email: '',
            loggedIn: false
          });
        }
      }
    });
    return () => unsubscribe();
  }, []);

  const refreshAdminStatus = useCallback(async (overrideToken?: string | null) => {
    if (!authReady && !auth.currentUser) return;
    const activeToken = overrideToken !== undefined ? overrideToken : adminToken;

    if (isFirebaseAdminUser()) {
      setIsAdmin(true);
    }

    try {
      const headers: Record<string, string> = {};
      if (auth.currentUser) {
        try {
          const idToken = await auth.currentUser.getIdToken();
          if (idToken) {
            headers['Authorization'] = `Bearer ${idToken}`;
          }
        } catch {
          // Ignore Firebase ID token fetch failure
        }
      }
      if (activeToken) {
        headers['X-Admin-Token'] = activeToken;
      }

      const res = await fetch('/api/admin/status', { headers });
      if (!res.ok) return;
      const data = await res.json();
      setIsAdmin(Boolean(data.isAdmin) || isFirebaseAdminUser());
      setAdminPasscodeConfigured(Boolean(data.passcodeConfigured));
      setAdminPasscodeClaimed(Boolean(data.claimed));
      if (!data.isAdmin && activeToken) {
        setAdminToken(null);
      }
    } catch {
      if (isFirebaseAdminUser()) {
        setIsAdmin(true);
      }
    }
  }, [adminToken, authReady]);

  useEffect(() => {
    refreshAdminStatus();
  }, [authReady, currentUser.uid, currentUser.loggedIn, refreshAdminStatus]);

  const claimAdminPasscode = async (passcode: string): Promise<{ success: boolean; error?: string }> => {
    try {
      const res = await fetch('/api/admin/claim', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ passcode }),
      });
      const data = await res.json();
      if (!res.ok || !data?.token) {
        return { success: false, error: data?.error || 'Could not configure admin passcode.' };
      }
      setAdminToken(data.token);
      setAdminPasscodeClaimed(true);
      setIsAdmin(true);
      return { success: true };
    } catch {
      return { success: false, error: 'Unable to reach verification server.' };
    }
  };

  const unlockAdminPasscode = async (passcode: string): Promise<{ success: boolean; error?: string }> => {
    try {
      const res = await fetch('/api/admin/unlock', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ passcode }),
      });
      const data = await res.json();
      if (!res.ok || !data?.token) {
        return { success: false, error: data?.error || 'Incorrect admin passcode.' };
      }
      setAdminToken(data.token);
      setIsAdmin(true);
      return { success: true };
    } catch {
      return { success: false, error: 'Unable to reach verification server.' };
    }
  };

  const lockAdminSession = async () => {
    const tokenToRevoke = adminToken;
    setAdminToken(null);
    setIsAdmin(false);
    if (tokenToRevoke) {
      try {
        await fetch('/api/admin/logout', {
          method: 'POST',
          headers: { 'X-Admin-Token': tokenToRevoke },
        });
      } catch {
        // Ignore logout request errors
      }
    }
    await refreshAdminStatus(null);
  };

  const setPage = (newPage: Page) => {
    setPageState(newPage);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const viewProduct = (productId: string) => {
    setSelectedProductId(productId);
    setPage('product');
  };

  const setSearchQuery = (q: string) => {
    const clean = sanitizeText(q, 120);
    setSearchQueryState(clean);
    setFilters(prev => ({ ...prev, search: clean }));
  };

  const addToCart = (product: Product, quantity: number, personalization: Personalization) => {
    const safeQty = Math.max(1, Math.min(99, Math.floor(quantity || 1)));
    const safeEngraving = personalization.engravingText
      ? sanitizeText(personalization.engravingText, 40)
      : undefined;

    setCart(prevCart => {
      const colorPart = personalization.selectedColor || '';
      const sizePart = personalization.selectedSize || '';
      const textPart = safeEngraving || '';
      const itemId = `${product.id}-${colorPart}-${sizePart}-${textPart}`;

      const existingIndex = prevCart.findIndex(item => item.id === itemId);
      if (existingIndex > -1) {
        const newCart = [...prevCart];
        newCart[existingIndex] = {
          ...newCart[existingIndex],
          quantity: Math.min(99, newCart[existingIndex].quantity + safeQty)
        };
        return newCart;
      }

      return [
        ...prevCart,
        {
          id: itemId,
          product,
          quantity: safeQty,
          personalization: {
            ...personalization,
            ...(safeEngraving !== undefined ? { engravingText: safeEngraving } : {})
          }
        }
      ];
    });
  };

  const updateCartQuantity = (itemId: string, quantity: number) => {
    if (quantity <= 0) {
      removeFromCart(itemId);
      return;
    }
    const safeQty = Math.min(99, Math.floor(quantity));
    setCart(prev => prev.map(item => (item.id === itemId ? { ...item, quantity: safeQty } : item)));
  };

  const removeFromCart = (itemId: string) => {
    setCart(prev => prev.filter(item => item.id !== itemId));
  };

  const clearCart = () => {
    setCart([]);
    setPromoApplied(null);
  };

  const clearOrders = () => {
    setOrders([]);
  };

  const applyPromo = (code: string) => {
    const formatted = sanitizeText(code, 32).toUpperCase();
    if (formatted === 'COUPLE20' || formatted === 'GIFT20') {
      setPromoApplied({ code: formatted, discountPercentage: 20 });
      return { success: true, message: `${formatted} applied! Enjoy 20% off your order.` };
    }
    if (formatted === 'FIRSTKISS') {
      setPromoApplied({ code: 'FIRSTKISS', discountPercentage: 15 });
      return { success: true, message: 'FIRSTKISS applied! Enjoy 15% off.' };
    }
    return { success: false, message: 'Invalid coupon code. Try GIFT20, COUPLE20, or FIRSTKISS.' };
  };

  const removePromo = () => {
    setPromoApplied(null);
  };

  const toggleWishlist = (product: Product) => {
    setWishlist(prev => {
      const exists = prev.some(item => item.id === product.id);
      if (exists) {
        return prev.filter(item => item.id !== product.id);
      }
      return [...prev, product];
    });
  };

  const isInWishlist = (productId: string) => wishlist.some(item => item.id === productId);

  const updateFilters = (updates: Partial<FilterOptions>) => {
    setFilters(prev => ({ ...prev, ...updates }));
  };

  const resetFilters = () => {
    setFilters(defaultFilters);
    setSearchQueryState('');
  };

  const ensureFirestoreUserDoc = async (uid: string) => {
    const user = auth.currentUser;
    if (!user || !user.emailVerified || user.uid !== uid) return false;
    const userRef = doc(db, 'users', uid);
    const snap = await getDoc(userRef);
    if (!snap.exists()) {
      await setDoc(userRef, {
        name: sanitizeText(user.displayName || user.email?.split('@')[0] || 'Valued Patron', 100),
        ...(user.email ? { email: sanitizeText(user.email, 160) } : {}),
        ...(user.phoneNumber ? { phone: sanitizeText(user.phoneNumber, 30) } : {}),
        updatedAt: serverTimestamp(),
      });
    }
    return true;
  };

  const addAddress = (addr: Omit<Address, 'id'>) => {
    const id = `addr-${Date.now()}`;
    const newAddress: Address = {
      id,
      name: sanitizeText(addr.name, 100),
      street: sanitizeText(addr.street, 200),
      city: sanitizeText(addr.city, 80),
      state: sanitizeText(addr.state, 80),
      zipCode: sanitizeText(addr.zipCode, 20),
      phone: sanitizeText(addr.phone, 30),
      isDefault: Boolean(addr.isDefault)
    };

    setAddresses(prev => {
      if (newAddress.isDefault) {
        return prev.map(a => ({ ...a, isDefault: false })).concat(newAddress);
      }
      return [...prev, newAddress];
    });

    const user = auth.currentUser;
    if (user && user.emailVerified) {
      const addrPath = `users/${user.uid}/addresses/${id}`;
      (async () => {
        try {
          await ensureFirestoreUserDoc(user.uid);
          await setDoc(doc(db, 'users', user.uid, 'addresses', id), {
            ...newAddress,
            userId: user.uid,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
        } catch (error) {
          try {
            handleFirestoreError(error, OperationType.CREATE, addrPath);
          } catch {
            // Structured error logged
          }
        }
      })();
    }
  };

  const updateAddress = (updated: Address) => {
    setAddresses(prev => {
      let current = prev.map(a => (a.id === updated.id ? updated : a));
      if (updated.isDefault) {
        current = current.map(a => (a.id === updated.id ? a : { ...a, isDefault: false }));
      }
      return current;
    });

    const user = auth.currentUser;
    if (user && user.emailVerified) {
      const addrPath = `users/${user.uid}/addresses/${updated.id}`;
      updateDoc(doc(db, 'users', user.uid, 'addresses', updated.id), {
        name: sanitizeText(updated.name, 100),
        street: sanitizeText(updated.street, 200),
        city: sanitizeText(updated.city, 80),
        state: sanitizeText(updated.state, 80),
        zipCode: sanitizeText(updated.zipCode, 20),
        phone: sanitizeText(updated.phone, 30),
        isDefault: Boolean(updated.isDefault),
        updatedAt: serverTimestamp(),
      }).catch((error) => {
        try {
          handleFirestoreError(error, OperationType.UPDATE, addrPath);
        } catch {
          // Structured error logged
        }
      });
    }
  };

  const deleteAddress = (id: string) => {
    setAddresses(prev => {
      const filtered = prev.filter(a => a.id !== id);
      if (filtered.length > 0 && !filtered.some(a => a.isDefault)) {
        filtered[0] = { ...filtered[0], isDefault: true };
      }
      return filtered;
    });

    const user = auth.currentUser;
    if (user && user.emailVerified) {
      const addrPath = `users/${user.uid}/addresses/${id}`;
      deleteDoc(doc(db, 'users', user.uid, 'addresses', id)).catch((error) => {
        try {
          handleFirestoreError(error, OperationType.DELETE, addrPath);
        } catch {
          // Structured error logged
        }
      });
    }
  };

  const placeOrder = async (address: Address, paymentMethod: string) => {
    const subtotal = cart.reduce((acc, item) => acc + item.product.price * item.quantity, 0);
    const discount = promoApplied ? (subtotal * promoApplied.discountPercentage) / 100 : 0;
    const shipping = subtotal >= 999 ? 0 : 99;
    const total = subtotal - discount + shipping;

    const itemsOrdered = cart.slice(0, 50).map(item => {
      const p = item.personalization;
      const opts: string[] = [];
      if (p.selectedColor) opts.push(`Color: ${p.selectedColor}`);
      if (p.selectedSize) opts.push(`Size: ${p.selectedSize}`);
      if (p.engravingText) opts.push(`Engraving: "${p.engravingText}"`);

      return {
        id: sanitizeText(item.id, 128),
        name: sanitizeText(item.product.name, 160),
        price: Number(item.product.price) || 0,
        quantity: Number(item.quantity) || 1,
        image: sanitizeFirestoreImageUrl(item.product.image),
        personalizationText: opts.join(', ')
      };
    });

    const newOrder: Order = {
      id: `ORD-${Math.floor(100000 + Math.random() * 900000)}`,
      date: new Date().toISOString().split('T')[0],
      items: itemsOrdered,
      subtotal,
      discount,
      shipping,
      total,
      address: {
        id: sanitizeText(address.id || `addr-${Date.now()}`, 64),
        name: sanitizeText(address.name, 100),
        street: sanitizeText(address.street, 200),
        city: sanitizeText(address.city, 80),
        state: sanitizeText(address.state, 80),
        zipCode: sanitizeText(address.zipCode, 20),
        phone: sanitizeText(address.phone, 30),
        isDefault: Boolean(address.isDefault),
      },
      paymentMethod: sanitizeText(paymentMethod, 64) || 'Card Payment',
      status: 'Processing',
      trackingNumber: `TRK-${Math.floor(100000000 + Math.random() * 900000000)}`
    };

    const user = auth.currentUser;
    if (user && user.emailVerified && currentUser.uid !== 'demo-user-id') {
      const orderPath = `users/${user.uid}/orders/${newOrder.id}`;
      try {
        await ensureFirestoreUserDoc(user.uid);
        await setDoc(doc(db, 'users', user.uid, 'orders', newOrder.id), {
          ...newOrder,
          userId: user.uid,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      } catch (error) {
        try {
          handleFirestoreError(error, OperationType.CREATE, orderPath);
        } catch {
          // Structured error logged; keep local order confirmation working
        }
      }
    }

    setOrders(prev => [newOrder, ...prev]);
    clearCart();
    return newOrder;
  };

  const login = async (email: string, password: string) => {
    localStorage.removeItem('fc_demo_user');
    const cleanEmail = email.trim().toLowerCase();
    await signInWithEmailAndPassword(auth, cleanEmail, password);
  };

  const signup = async (email: string, password: string, name: string) => {
    localStorage.removeItem('fc_demo_user');
    const cleanEmail = email.trim().toLowerCase();
    const displayName = sanitizeText(name || cleanEmail.split('@')[0] || 'Valued Patron', 100);
    const userCredential = await createUserWithEmailAndPassword(auth, cleanEmail, password);
    if (userCredential.user) {
      updateProfile(userCredential.user, { displayName }).catch(e => console.warn(e));
      sendEmailVerification(userCredential.user).catch(e => console.warn('Verification email notice:', e));
      if (userCredential.user.emailVerified) {
        setDoc(doc(db, 'users', userCredential.user.uid), {
          name: displayName,
          email: cleanEmail,
          updatedAt: serverTimestamp()
        }, { merge: true }).catch(error => {
          try {
            handleFirestoreError(error, OperationType.WRITE, `users/${userCredential.user.uid}`);
          } catch {
            // Structured error logged
          }
        });
      }
    }
  };

  const loginWithGoogle = async () => {
    localStorage.removeItem('fc_demo_user');
    const userCredential = await signInWithPopup(auth, googleAuthProvider);
    if (userCredential.user) {
      const uid = userCredential.user.uid;
      setDoc(doc(db, 'users', uid), {
        name: sanitizeText(userCredential.user.displayName || 'Valued Patron', 100),
        ...(userCredential.user.email ? { email: sanitizeText(userCredential.user.email, 160) } : {}),
        updatedAt: serverTimestamp()
      }, { merge: true }).catch(error => {
        try {
          handleFirestoreError(error, OperationType.WRITE, `users/${uid}`);
        } catch {
          // Structured error logged
        }
      });
    }
  };

  const loginAsDemo = () => {
    if (adminToken) {
      fetch('/api/admin/logout', {
        method: 'POST',
        headers: { 'X-Admin-Token': adminToken },
      }).catch(() => {});
    }
    setAdminToken(null);
    setIsAdmin(false);
    localStorage.setItem('fc_demo_user', 'true');
    setCurrentUser({
      name: 'Lovely Guest (Demo Mode)',
      email: 'demo@favwish.com',
      loggedIn: true,
      uid: 'demo-user-id'
    });
    setOrders(prev => (prev.length > 0 ? prev : defaultOrders));
    setAddresses(prev => (prev.length > 0 ? prev : defaultAddresses));
  };

  const logout = async () => {
    localStorage.removeItem('fc_demo_user');
    try {
      await signOut(auth);
    } catch (err) {
      console.warn('Sign Out notice:', err);
    }
    await lockAdminSession();
    setCurrentUser({
      name: '',
      email: '',
      loggedIn: false
    });
  };

  const updateUserProfile = async (newName: string, newPhone?: string) => {
    const cleanName = sanitizeText(newName, 100);
    const cleanPhone = newPhone ? sanitizeText(newPhone, 30) : undefined;
    if (!cleanName) return;

    setCurrentUser(prev => ({
      ...prev,
      name: cleanName,
      ...(cleanPhone ? { phone: cleanPhone } : {})
    }));

    if (auth.currentUser) {
      try {
        await updateProfile(auth.currentUser, { displayName: cleanName });
      } catch (e) {
        console.warn('Could not update auth profile:', e);
      }
      if (auth.currentUser.emailVerified) {
        const userPath = `users/${auth.currentUser.uid}`;
        try {
          await setDoc(doc(db, 'users', auth.currentUser.uid), {
            name: cleanName,
            ...(cleanPhone ? { phone: cleanPhone } : {}),
            updatedAt: serverTimestamp()
          }, { merge: true });
        } catch (e) {
          handleFirestoreError(e, OperationType.WRITE, userPath);
        }
      }
    }
  };

  return (
    <AppContext.Provider
      value={{
        products,
        cart,
        wishlist,
        page,
        selectedProductId,
        searchQuery,
        filters,
        activeSort,
        viewMode,
        addresses,
        orders,
        currentUser,
        promoApplied,

        setPage,
        viewProduct,
        setSearchQuery,
        setViewMode,
        setActiveSort,

        addToCart,
        updateCartQuantity,
        removeFromCart,
        clearCart,
        clearOrders,
        applyPromo,
        removePromo,

        toggleWishlist,
        isInWishlist,

        updateFilters,
        resetFilters,

        addAddress,
        updateAddress,
        deleteAddress,

        placeOrder,

        login,
        signup,
        loginWithGoogle,
        loginAsDemo,
        logout,
        updateUserProfile,
        updateProductImages,
        addProduct,
        customSlots,
        assignProductToSlot,
        clearCustomSlot,
        addExtraCustomSlot,

        isAdmin,
        adminToken,
        adminPasscodeConfigured,
        adminPasscodeClaimed,
        refreshAdminStatus,
        claimAdminPasscode,
        unlockAdminPasscode,
        lockAdminSession,

        language,
        setLanguage,
        hasChosenLanguage,
        confirmLanguageSelection,
        t,
        tCategory,
        tOccasion
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
};
