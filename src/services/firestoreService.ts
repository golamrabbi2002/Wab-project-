import { initializeApp, getApps, getApp } from 'firebase/app';
import { 
  getAuth, 
  signInAnonymously, 
  onAuthStateChanged, 
  GoogleAuthProvider, 
  signInWithPopup, 
  signOut,
  User as FirebaseUser
} from 'firebase/auth';
import { 
  initializeFirestore,
  getFirestore, 
  doc, 
  getDoc, 
  getDocFromServer,
  setDoc, 
  collection, 
  getDocs, 
  updateDoc, 
  deleteDoc, 
  onSnapshot,
  writeBatch,
  query,
  orderBy
} from 'firebase/firestore';
import firebaseConfig from '../../firebase-applet-config.json';
import { StoreConfig, Product, Order, Customer, Coupon, Review } from '../types';
import { initialStoreConfig, initialProducts } from '../data/initialData';
import { normalizeCatalogProduct, resolveLocalImageUrl } from '../data/hundredProducts';
import { luxuryAudio } from '../utils/audioNotification';

// Initialize Firebase App instance safely
export const app = getApps().length > 0 ? getApp() : initializeApp(firebaseConfig);

// Initialize Firebase Auth
export const auth = getAuth(app);

// Automatically establish an authorized session if not yet signed in
let authAttemptDone = false;
export function ensureFirebaseAuth(): Promise<void> {
  if (authAttemptDone && auth.currentUser) {
    return Promise.resolve();
  }
  return new Promise((resolve) => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      unsubscribe();
      authAttemptDone = true;
      if (user) {
        resolve();
      } else {
        signInAnonymously(auth)
          .then(() => resolve())
          .catch((err: any) => {
            // If Anonymous Sign-in is restricted in Firebase Console, smoothly continue
            if (err?.code !== 'auth/admin-restricted-operation') {
              console.info('Firebase auth note:', err?.message || err);
            }
            resolve();
          });
      }
    });
  });
}
ensureFirebaseAuth().catch(() => {});

// Initialize Firestore with custom database ID if specified in config
function createFirestoreInstance() {
  const dbId = (firebaseConfig as any).firestoreDatabaseId || undefined;
  try {
    return initializeFirestore(app, {
      experimentalForceLongPolling: true,
    }, dbId);
  } catch {
    return dbId ? getFirestore(app, dbId) : getFirestore(app);
  }
}

export const db = createFirestoreInstance();

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  };
}

export function handleFirestoreError(error: unknown, operationType: OperationType, path: string | null) {
  const currentUser = auth.currentUser;
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: currentUser?.uid,
      email: currentUser?.email,
      emailVerified: currentUser?.emailVerified,
      isAnonymous: currentUser?.isAnonymous,
      tenantId: currentUser?.tenantId,
      providerInfo: currentUser?.providerData?.map(provider => ({
        providerId: provider.providerId,
        email: provider.email,
      })) || []
    },
    operationType,
    path
  };
  console.warn('Firestore Operation Notice:', JSON.stringify(errInfo));

  // Log to diagnostics service if available
  if (typeof window !== 'undefined' && (window as any).firebaseDiagnostics) {
    (window as any).firebaseDiagnostics.recordError(error, operationType, path, {
      userId: currentUser?.uid,
      email: currentUser?.email,
      isAnonymous: currentUser?.isAnonymous
    });
  }
}

// Connection validator per Firebase Skill Guidelines
export async function testConnection(): Promise<boolean> {
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
    console.info('Cloud Firestore connection established.');
    return true;
  } catch (error) {
    if (error instanceof Error && error.message.includes('the client is offline')) {
      console.warn('Please check your Firebase configuration or network status.');
    }
    return false;
  }
}
// Execute test connection probe on startup
testConnection().catch(() => {});

const STORE_CONFIG_DOC = 'config';
const STORE_COLLECTION = 'store';
const PRODUCTS_COLLECTION = 'products';
const ORDERS_COLLECTION = 'orders';
const CUSTOMERS_COLLECTION = 'customers';
const COUPONS_COLLECTION = 'coupons';
const THREAT_LOGS_COLLECTION = 'threat_logs';
const REVIEWS_COLLECTION = 'reviews';

const VERIFIED_CATALOG_VERSION = 'bismillah_curated_catalog_v7_2026';

export class FirestoreSyncService {
  private static isInitialized = false;
  public static isUpgradingCatalog = false;

  // Initialize and ensure authentic real documents exist in Firestore
  static async initDefaults(currentLocalConfig?: StoreConfig, currentLocalProducts?: Product[]): Promise<void> {
    if (this.isInitialized) return;
    try {
      await ensureFirebaseAuth();

      // Check existing store config & products
      const configRef = doc(db, STORE_COLLECTION, STORE_CONFIG_DOC);
      const configSnap = await getDoc(configRef);
      const productsRef = collection(db, PRODUCTS_COLLECTION);
      const productsSnap = await getDocs(productsRef);

      const validSeedIds = new Set(initialProducts.map((p) => p.id));
      const existingData = configSnap.exists() ? (configSnap.data() as StoreConfig) : null;
      const hasLegacyOrDirtyDocs = productsSnap.docs.some(
        (d) =>
          !validSeedIds.has(d.id) &&
          (d.id === 'membershicard' ||
            /^prod-[1-7]$/.test(d.id) ||
            /^prod-\d{12,}$/.test(d.id) ||
            (d.data()?.category || '').toLowerCase() === 'general' ||
            (d.data()?.category || '').toLowerCase().includes('household'))
      );

      const needsCatalogUpgrade =
        !configSnap.exists() ||
        existingData?.catalogVersion !== VERIFIED_CATALOG_VERSION ||
        hasLegacyOrDirtyDocs;

      if (needsCatalogUpgrade) {
        this.isUpgradingCatalog = true;
        try {
          const batchOps: Array<{ type: 'delete' | 'set'; id: string; data?: Record<string, any> }> = [];

          // Purge ALL stale, dummy, duplicate, or unverified docs (membershicard, General, legacy items)
          for (const existingDoc of productsSnap.docs) {
            if (!validSeedIds.has(existingDoc.id)) {
              batchOps.push({ type: 'delete', id: existingDoc.id });
            }
          }

          // Overwrite all 100 clean verified catalog products
          const nowIso = new Date().toISOString();
          for (const product of initialProducts) {
            batchOps.push({
              type: 'set',
              id: product.id,
              data: this.sanitizeProductPayload({
                ...product,
                updatedAt: nowIso,
              }),
            });
          }

          // Commit in chunks of 400 (Firestore batch limit is 500)
          for (let i = 0; i < batchOps.length; i += 400) {
            const chunk = batchOps.slice(i, i + 400);
            const batch = writeBatch(db);
            for (const op of chunk) {
              const pDoc = doc(db, PRODUCTS_COLLECTION, op.id);
              if (op.type === 'delete') {
                batch.delete(pDoc);
              } else if (op.data) {
                batch.set(pDoc, op.data);
              }
            }
            await batch.commit();
          }

          // Mark store/config upgraded to v7 cleanly
          const configToSave = existingData
            ? {
                ...existingData,
                brandName: initialStoreConfig.brandName,
                tagline: initialStoreConfig.tagline,
                currencySymbol: '৳',
                currencyCode: 'BDT',
                heroHeadline: initialStoreConfig.heroHeadline,
                heroSubheadline: initialStoreConfig.heroSubheadline,
                heroImage: initialStoreConfig.heroImage,
                announcementText: initialStoreConfig.announcementText,
                catalogVersion: VERIFIED_CATALOG_VERSION,
                updatedAt: new Date().toISOString(),
              }
            : {
                ...(currentLocalConfig || initialStoreConfig),
                catalogVersion: VERIFIED_CATALOG_VERSION,
                updatedAt: new Date().toISOString(),
              };

          await setDoc(configRef, configToSave, { merge: true });
        } finally {
          this.isUpgradingCatalog = false;
        }
      } else {
        // Ensure brand & currency config consistency
        if (
          existingData &&
          (existingData.currencySymbol !== '৳' || !existingData.brandName?.includes('BISMILLAH'))
        ) {
          await setDoc(
            configRef,
            {
              ...existingData,
              brandName: initialStoreConfig.brandName,
              tagline: initialStoreConfig.tagline,
              currencySymbol: '৳',
              currencyCode: 'BDT',
              heroHeadline: initialStoreConfig.heroHeadline,
              heroSubheadline: initialStoreConfig.heroSubheadline,
              heroImage: initialStoreConfig.heroImage,
              announcementText: initialStoreConfig.announcementText,
              catalogVersion: VERIFIED_CATALOG_VERSION,
              updatedAt: new Date().toISOString(),
            },
            { merge: true }
          );
        }

        // Write any missing curated products if absent
        const existingIds = new Set(productsSnap.docs.map((d) => d.id));
        const missingProducts = (
          currentLocalProducts && currentLocalProducts.length > 0 ? currentLocalProducts : initialProducts
        ).filter((p) => !existingIds.has(p.id));

        for (let i = 0; i < missingProducts.length; i += 400) {
          const chunk = missingProducts.slice(i, i + 400);
          const batch = writeBatch(db);
          for (const product of chunk) {
            const pDoc = doc(db, PRODUCTS_COLLECTION, product.id);
            batch.set(
              pDoc,
              this.sanitizeProductPayload({
                ...product,
                updatedAt: product.updatedAt || new Date().toISOString(),
              })
            );
          }
          await batch.commit();
        }
      }

      this.isInitialized = true;
    } catch (error) {
      this.isUpgradingCatalog = false;
      handleFirestoreError(error, OperationType.GET, STORE_COLLECTION);
    }
  }

  // --- Real-time Firebase Authentication with Google & Cloud Firestore User Persistence ---

  // Sign in using Google Provider via Firebase Auth popup
  static async signInWithGoogle(): Promise<Customer> {
    const provider = new GoogleAuthProvider();
    provider.setCustomParameters({
      prompt: 'select_account'
    });
    
    const userCredential = await signInWithPopup(auth, provider);
    const user = userCredential.user;

    const customer = await this.syncFirebaseUserToCustomer(user);
    return customer;
  }

  // Sign out customer from Firebase Auth
  static async signOutCustomer(): Promise<void> {
    try {
      await signOut(auth);
    } catch (error) {
      console.warn('Sign-out note:', error);
    }
  }

  // Map Firebase User to Customer and persist in Cloud Firestore /customers/{uid}
  static async syncFirebaseUserToCustomer(user: FirebaseUser): Promise<Customer> {
    const customerRef = doc(db, CUSTOMERS_COLLECTION, user.uid);
    let customer: Customer;

    try {
      const snap = await getDoc(customerRef);
      if (snap.exists()) {
        const existingData = snap.data() as Customer;
        customer = {
          ...existingData,
          id: user.uid,
          email: user.email?.toLowerCase() || existingData.email,
          name: user.displayName || existingData.name || (user.email ? user.email.split('@')[0] : 'Member'),
          avatar: user.photoURL || existingData.avatar || './favicon.svg',
          updatedAt: new Date().toISOString()
        };
      } else {
        customer = {
          id: user.uid,
          email: (user.email || '').toLowerCase(),
          name: user.displayName || (user.email ? user.email.split('@')[0] : 'Member'),
          avatar: user.photoURL || './favicon.svg',
          phone: user.phoneNumber || '+880 1812-345678',
          shippingAddress: {
            street: 'House 14, Road 7, Dhanmondi',
            city: 'Dhaka',
            state: 'Dhaka Division',
            zip: '1205',
            country: 'Bangladesh',
          },
          wishlist: [],
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString()
        };
      }

      // Persist customer record to Cloud Firestore
      await setDoc(customerRef, customer, { merge: true });
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, `${CUSTOMERS_COLLECTION}/${user.uid}`);
      customer = {
        id: user.uid,
        email: (user.email || '').toLowerCase(),
        name: user.displayName || (user.email ? user.email.split('@')[0] : 'Member'),
        avatar: user.photoURL || './favicon.svg',
        phone: user.phoneNumber || '+880 1812-345678',
        shippingAddress: {
          street: 'House 14, Road 7, Dhanmondi',
          city: 'Dhaka',
          state: 'Dhaka Division',
          zip: '1205',
          country: 'Bangladesh',
        },
        wishlist: [],
        createdAt: new Date().toISOString()
      };
    }

    return customer;
  }

  // Subscribe to Firebase Auth state changes
  static onAuthStateSync(callback: (customer: Customer | null) => void): () => void {
    return onAuthStateChanged(auth, async (firebaseUser) => {
      if (firebaseUser && !firebaseUser.isAnonymous) {
        try {
          const customer = await this.syncFirebaseUserToCustomer(firebaseUser);
          callback(customer);
        } catch (err) {
          console.warn('Error syncing Firebase user to customer profile:', err);
        }
      } else {
        // No non-anonymous user signed in
        callback(null);
      }
    });
  }

  // Real-time listener for Store Config
  static subscribeConfig(callback: (config: StoreConfig) => void): () => void {
    const configRef = doc(db, STORE_COLLECTION, STORE_CONFIG_DOC);
    return onSnapshot(configRef, (docSnap) => {
      if (docSnap.exists()) {
        const data = docSnap.data() as StoreConfig;
        const resolvedHero = resolveLocalImageUrl(data.heroImage);
        const safeHero =
          resolvedHero &&
          (resolvedHero.startsWith('data:') ||
            /^https?:\/\//i.test(resolvedHero) ||
            resolvedHero === initialStoreConfig.heroImage ||
            resolvedHero.includes('fashion_sharp_wardrobe_1794162255103'))
            ? resolvedHero
            : initialStoreConfig.heroImage;
        callback({ ...data, heroImage: safeHero });
      }
    }, (error) => {
      handleFirestoreError(error, OperationType.GET, `${STORE_COLLECTION}/${STORE_CONFIG_DOC}`);
    });
  }

  // Fetch current store config once
  static async getConfig(): Promise<StoreConfig | null> {
    try {
      const configRef = doc(db, STORE_COLLECTION, STORE_CONFIG_DOC);
      const configSnap = await getDoc(configRef);
      if (configSnap.exists()) {
        return configSnap.data() as StoreConfig;
      }
      return null;
    } catch (error) {
      handleFirestoreError(error, OperationType.GET, `${STORE_COLLECTION}/${STORE_CONFIG_DOC}`);
      return null;
    }
  }

  // Update store config in Firestore
  static async saveConfig(config: StoreConfig): Promise<boolean> {
    try {
      const configRef = doc(db, STORE_COLLECTION, STORE_CONFIG_DOC);
      await setDoc(configRef, {
        ...config,
        updatedAt: new Date().toISOString()
      }, { merge: true });
      return true;
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, `${STORE_COLLECTION}/${STORE_CONFIG_DOC}`);
      throw error;
    }
  }

  // Real-time listener for Products with unique ID deduplication & normalization
  static subscribeProducts(callback: (products: Product[]) => void): () => void {
    const productsRef = collection(db, PRODUCTS_COLLECTION);
    return onSnapshot(productsRef, (snapshot) => {
      if (this.isUpgradingCatalog) return;
      const rawProducts: Product[] = [];
      snapshot.forEach((d) => {
        const p = d.data() as Product;
        if (p && p.id) {
          rawProducts.push(normalizeCatalogProduct(p));
        }
      });
      // Filter duplicates strictly by unique ID
      const seenIds = new Set<string>();
      const uniqueProducts: Product[] = [];
      for (const p of rawProducts) {
        const idKey = String(p.id).trim().toLowerCase();
        if (seenIds.has(idKey)) continue;
        seenIds.add(idKey);
        uniqueProducts.push(p);
      }
      callback(uniqueProducts);
    }, (error) => {
      handleFirestoreError(error, OperationType.GET, PRODUCTS_COLLECTION);
    });
  }

  // Sanitize product object to prevent Firestore serialization errors (removes undefined, validates types)
  private static sanitizeProductPayload(product: Product): Record<string, any> {
    return {
      id: String(product.id || `prod-${Date.now()}`),
      title: String(product.title || 'Untitled Garment'),
      subtitle: String(product.subtitle || ''),
      category: String(product.category || 'Tops'),
      price: Number(product.price) >= 0 ? Number(product.price) : 0,
      originalPrice: product.originalPrice !== undefined ? Number(product.originalPrice) : Number(product.price || 0),
      image: String(product.image || ''),
      additionalImages: Array.isArray(product.additionalImages) ? product.additionalImages.filter(Boolean) : [],
      sizes: Array.isArray(product.sizes) && product.sizes.length > 0 ? product.sizes : ['One Size'],
      stock: Number(product.stock) >= 0 ? Number(product.stock) : 0,
      sku: String(product.sku || `BIS-${Date.now().toString().slice(-4)}`),
      rating: Number(product.rating) || 5.0,
      reviewsCount: Number(product.reviewsCount) || 1,
      description: String(product.description || ''),
      material: String(product.material || ''),
      careInstructions: String(product.careInstructions || ''),
      badges: Array.isArray(product.badges) ? product.badges : [],
      featured: Boolean(product.featured),
      createdAt: String(product.createdAt || new Date().toISOString()),
      updatedAt: String(product.updatedAt || new Date().toISOString())
    };
  }

  // Save or update a single product
  static async saveProduct(product: Product): Promise<void> {
    try {
      await ensureFirebaseAuth();
      const sanitized = this.sanitizeProductPayload(product);
      const productRef = doc(db, PRODUCTS_COLLECTION, sanitized.id);
      await setDoc(productRef, sanitized, { merge: true });
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, `${PRODUCTS_COLLECTION}/${product.id}`);
      throw error;
    }
  }

  // Bulk save all products atomically in chunked batches
  static async saveAllProducts(products: Product[]): Promise<void> {
    try {
      for (let i = 0; i < products.length; i += 400) {
        const chunk = products.slice(i, i + 400);
        const batch = writeBatch(db);
        for (const product of chunk) {
          const sanitized = this.sanitizeProductPayload(product);
          const productRef = doc(db, PRODUCTS_COLLECTION, sanitized.id);
          batch.set(productRef, sanitized, { merge: true });
        }
        await batch.commit();
      }
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, PRODUCTS_COLLECTION);
      throw error;
    }
  }

  // Delete product
  static async deleteProduct(productId: string): Promise<void> {
    try {
      const productRef = doc(db, PRODUCTS_COLLECTION, productId);
      await deleteDoc(productRef);
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, `${PRODUCTS_COLLECTION}/${productId}`);
      throw error;
    }
  }

  private static knownOrderIds: Set<string> | null = null;

  // Sanitize order payload to eliminate undefined fields and activate Robotic Auto-Approval for TrxID
  public static sanitizeOrderPayload(order: Order): Record<string, any> {
    const hasTrx = Boolean(order.transactionId && String(order.transactionId).trim().length >= 6);
    const methodStr = (order.paymentMethod || '').toLowerCase();
    const isMfs = methodStr.includes('bkash') || methodStr.includes('nagad') || methodStr.includes('rocket');

    // Robotic Auto-Approval: If client submitted a valid TrxID, auto-approve immediately
    const shouldAutoApprove = (isMfs && hasTrx) || order.autoVerified === true;
    const finalStatus = shouldAutoApprove ? 'Processing' : (order.status || 'Pending');

    return {
      id: String(order.id || `ord-${Date.now()}`),
      orderNumber: String(order.orderNumber || `BIS-${Date.now()}`),
      customerId: String(order.customerId || ''),
      customerName: String(order.customerName || 'Valued Client'),
      customerEmail: String(order.customerEmail || 'customer@bismillah.bd'),
      customerPhone: String(order.customerPhone || ''),
      shippingAddress: {
        street: String(order.shippingAddress?.street || ''),
        city: String(order.shippingAddress?.city || 'Dhaka'),
        state: String(order.shippingAddress?.state || 'Dhaka Division'),
        zip: String(order.shippingAddress?.zip || '1212'),
        country: String(order.shippingAddress?.country || 'Bangladesh'),
      },
      items: Array.isArray(order.items)
        ? order.items.map((item) => ({
            productId: String(item.productId || ''),
            title: String(item.title || 'Exclusive Garment'),
            size: String(item.size || 'One Size'),
            price: Number(item.price) >= 0 ? Number(item.price) : 0,
            quantity: Math.max(1, Number(item.quantity) || 1),
            image: String(item.image || ''),
          }))
        : [],
      subtotal: Number(order.subtotal) >= 0 ? Number(order.subtotal) : 0,
      discount: Number(order.discount) >= 0 ? Number(order.discount) : 0,
      couponCode: order.couponCode ? String(order.couponCode) : '',
      tax: Number(order.tax) >= 0 ? Number(order.tax) : 0,
      shippingCost: Number(order.shippingCost) >= 0 ? Number(order.shippingCost) : 0,
      total: Number(order.total) >= 0 ? Number(order.total) : 0,
      status: String(finalStatus),
      paymentMethod: String(order.paymentMethod || 'bKash'),
      transactionId: order.transactionId ? String(order.transactionId).trim() : '',
      senderPhone: order.senderPhone ? String(order.senderPhone).trim() : '',
      autoVerified: Boolean(shouldAutoApprove),
      deliveryZone: String(order.deliveryZone || 'Inside Dhaka'),
      trackingNumber: order.trackingNumber ? String(order.trackingNumber).trim() : '',
      courierPartner: order.courierPartner ? String(order.courierPartner).trim() : 'Pathao Courier',
      currentLocationName: order.currentLocationName ? String(order.currentLocationName).trim() : '',
      estimatedDeliveryDate: order.estimatedDeliveryDate ? String(order.estimatedDeliveryDate).trim() : '',
      notes: order.notes ? String(order.notes).trim() : '',
      createdAt: String(order.createdAt || new Date().toISOString()),
      updatedAt: new Date().toISOString(),
    };
  }

  // Real-time listener for Orders with live Audio chime & notification broadcast
  static subscribeOrders(callback: (orders: Order[]) => void): () => void {
    const ordersRef = collection(db, ORDERS_COLLECTION);
    return onSnapshot(ordersRef, (snapshot) => {
      const orders: Order[] = [];
      const newIncomingOrders: Order[] = [];

      snapshot.forEach((d) => {
        const orderData = d.data() as Order;
        if (orderData && orderData.id) {
          orders.push(orderData);
          if (FirestoreSyncService.knownOrderIds !== null && !FirestoreSyncService.knownOrderIds.has(orderData.id)) {
            newIncomingOrders.push(orderData);
          }
        }
      });

      // Update known IDs
      const currentIds = new Set(orders.map((o) => o.id));

      if (FirestoreSyncService.knownOrderIds !== null && newIncomingOrders.length > 0) {
        // Play boutique crystal chime and broadcast event
        luxuryAudio.playNewOrderChime();
        newIncomingOrders.forEach((o) => {
          if (typeof window !== 'undefined') {
            window.dispatchEvent(new CustomEvent('aura_new_order_received', { detail: o }));
          }
        });
      }

      FirestoreSyncService.knownOrderIds = currentIds;

      // Sort descending by createdAt
      orders.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
      callback(orders);
    }, (error) => {
      handleFirestoreError(error, OperationType.GET, ORDERS_COLLECTION);
    });
  }

  // Save new Order safely with zero undefined properties
  static async saveOrder(order: Order): Promise<Order> {
    try {
      await ensureFirebaseAuth();
      const sanitized = this.sanitizeOrderPayload(order);
      const orderRef = doc(db, ORDERS_COLLECTION, sanitized.id);
      await setDoc(orderRef, sanitized);
      return sanitized as Order;
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, `${ORDERS_COLLECTION}/${order.id}`);
      throw error;
    }
  }

  // Update order status with audio confirmation and courier details
  static async updateOrderStatus(
    orderId: string,
    status: string,
    trackingNumber?: string,
    courierPartner?: string,
    currentLocationName?: string,
    estimatedDeliveryDate?: string
  ): Promise<void> {
    try {
      const orderRef = doc(db, ORDERS_COLLECTION, orderId);
      const updateData: Record<string, any> = { 
        status,
        updatedAt: new Date().toISOString()
      };
      if (trackingNumber !== undefined) {
        updateData.trackingNumber = String(trackingNumber).trim();
      }
      if (courierPartner !== undefined) {
        updateData.courierPartner = String(courierPartner).trim();
      }
      if (currentLocationName !== undefined) {
        updateData.currentLocationName = String(currentLocationName).trim();
      }
      if (estimatedDeliveryDate !== undefined) {
        updateData.estimatedDeliveryDate = String(estimatedDeliveryDate).trim();
      }
      await updateDoc(orderRef, updateData);
      luxuryAudio.playStatusChime();
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `${ORDERS_COLLECTION}/${orderId}`);
    }
  }

  // Real-time listener for Customers
  static subscribeCustomers(callback: (customers: Customer[]) => void): () => void {
    const customersRef = collection(db, CUSTOMERS_COLLECTION);
    return onSnapshot(customersRef, (snapshot) => {
      if (!snapshot.empty) {
        const customers: Customer[] = [];
        snapshot.forEach((d) => {
          customers.push(d.data() as Customer);
        });
        callback(customers);
      }
    }, (error) => {
      handleFirestoreError(error, OperationType.GET, CUSTOMERS_COLLECTION);
    });
  }

  // Save Customer Profile directly to Cloud Firestore /customers/{id}
  static async saveCustomer(customer: Customer): Promise<void> {
    try {
      const customerRef = doc(db, CUSTOMERS_COLLECTION, customer.id);
      await setDoc(customerRef, {
        ...customer,
        updatedAt: new Date().toISOString()
      }, { merge: true });
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, `${CUSTOMERS_COLLECTION}/${customer.id}`);
    }
  }

  // Real-time listener for Coupons
  static subscribeCoupons(callback: (coupons: Coupon[]) => void): () => void {
    const couponsRef = collection(db, COUPONS_COLLECTION);
    return onSnapshot(couponsRef, (snapshot) => {
      if (!snapshot.empty) {
        const coupons: Coupon[] = [];
        snapshot.forEach((d) => {
          coupons.push(d.data() as Coupon);
        });
        callback(coupons);
      }
    }, (error) => {
      handleFirestoreError(error, OperationType.GET, COUPONS_COLLECTION);
    });
  }

  // Save Coupons
  static async saveCoupon(coupon: Coupon): Promise<void> {
    try {
      const couponRef = doc(db, COUPONS_COLLECTION, coupon.id);
      await setDoc(couponRef, coupon, { merge: true });
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, `${COUPONS_COLLECTION}/${coupon.id}`);
    }
  }

  // Delete Coupon
  static async deleteCoupon(couponId: string): Promise<void> {
    try {
      const couponRef = doc(db, COUPONS_COLLECTION, couponId);
      await deleteDoc(couponRef);
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, `${COUPONS_COLLECTION}/${couponId}`);
    }
  }

  // Real-time listener for Threat Logs
  static subscribeThreatLogs(callback: (logs: any[]) => void): () => void {
    const logsRef = collection(db, THREAT_LOGS_COLLECTION);
    return onSnapshot(logsRef, (snapshot) => {
      if (!snapshot.empty) {
        const logs: any[] = [];
        snapshot.forEach((d) => {
          logs.push(d.data());
        });
        logs.sort((a, b) => new Date(b.timestamp || 0).getTime() - new Date(a.timestamp || 0).getTime());
        callback(logs);
      }
    }, (error) => {
      handleFirestoreError(error, OperationType.GET, THREAT_LOGS_COLLECTION);
    });
  }

  // Save Threat Log
  static async saveThreatLog(log: any): Promise<void> {
    try {
      const logRef = doc(db, THREAT_LOGS_COLLECTION, log.id || `log-${Date.now()}`);
      await setDoc(logRef, log, { merge: true });
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, `${THREAT_LOGS_COLLECTION}/${log.id}`);
    }
  }

  // --- Real-time Public Customer Reviews ---

  // Real-time listener for Reviews of a specific product
  static subscribeProductReviews(productId: string, callback: (reviews: Review[]) => void): () => void {
    const reviewsRef = collection(db, REVIEWS_COLLECTION);
    return onSnapshot(reviewsRef, (snapshot) => {
      const reviews: Review[] = [];
      snapshot.forEach((d) => {
        const rev = d.data() as Review;
        if (rev && rev.productId === productId) {
          reviews.push(rev);
        }
      });
      // Sort newest first
      reviews.sort((a, b) => new Date(b.date || 0).getTime() - new Date(a.date || 0).getTime());
      callback(reviews);
    }, (error) => {
      handleFirestoreError(error, OperationType.GET, REVIEWS_COLLECTION);
    });
  }

  // Real-time listener for All Reviews across the store (Admin Console & aggregates)
  static subscribeAllReviews(callback: (reviews: Review[]) => void): () => void {
    const reviewsRef = collection(db, REVIEWS_COLLECTION);
    return onSnapshot(reviewsRef, (snapshot) => {
      const reviews: Review[] = [];
      snapshot.forEach((d) => {
        const rev = d.data() as Review;
        if (rev && rev.id) {
          reviews.push(rev);
        }
      });
      reviews.sort((a, b) => new Date(b.date || 0).getTime() - new Date(a.date || 0).getTime());
      callback(reviews);
    }, (error) => {
      handleFirestoreError(error, OperationType.GET, REVIEWS_COLLECTION);
    });
  }

  // Save new Public Customer Review and update product aggregate rating
  static async saveReview(review: Review): Promise<void> {
    try {
      await ensureFirebaseAuth();
      const reviewRef = doc(db, REVIEWS_COLLECTION, review.id);
      await setDoc(reviewRef, {
        ...review,
        createdAt: new Date().toISOString()
      }, { merge: true });

      // Automatically update the parent product's reviewsCount and average rating in Cloud Firestore
      if (review.productId) {
        try {
          const productRef = doc(db, PRODUCTS_COLLECTION, review.productId);
          const pSnap = await getDoc(productRef);
          if (pSnap.exists()) {
            const pData = pSnap.data() as Product;
            const currentCount = Number(pData.reviewsCount) || 0;
            const currentRating = Number(pData.rating) || 5.0;
            const newCount = currentCount + 1;
            const newRating = Number(((currentRating * currentCount + review.rating) / newCount).toFixed(1));
            await updateDoc(productRef, {
              reviewsCount: newCount,
              rating: newRating,
              updatedAt: new Date().toISOString()
            });
          }
        } catch (pErr) {
          console.warn('Product rating auto-update note:', pErr);
        }
      }
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, `${REVIEWS_COLLECTION}/${review.id}`);
      throw error;
    }
  }

  // Delete review (Admin moderation)
  static async deleteReview(reviewId: string): Promise<void> {
    try {
      await ensureFirebaseAuth();
      const reviewRef = doc(db, REVIEWS_COLLECTION, reviewId);
      await deleteDoc(reviewRef);
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, `${REVIEWS_COLLECTION}/${reviewId}`);
      throw error;
    }
  }
}

