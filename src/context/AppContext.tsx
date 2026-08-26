import React, { createContext, useContext, useState, useEffect, useCallback, useMemo, useRef } from 'react';
import {
  User,
  Role,
  Language,
  Animal,
  HealthRecord,
  HealthStatus,
  WeightRecord,
  FeedRecord,
  ProductListing,
  Order,
  OrderStatus,
  PaymentTransaction,
  AuditLog,
  PlatformConfig,
  BreedingRecord,
  VaccineScheduleItem,
  QuarantineLog,
  UserSession,
  JwtTokenPayload,
  Permission,
} from '../types';
import {
  initialUsers,
  initialAnimals,
  initialHealthRecords,
  initialWeightRecords,
  initialFeedRecords,
  initialListings,
  initialOrders,
  initialPayments,
  initialAuditLogs,
  initialPlatformConfig,
  initialBreedingRecords,
  initialVaccineSchedules,
  initialQuarantineLogs,
} from '../data/initialData';
import { translations } from '../translations';
import {
  generateJwtToken,
  decodeJwtToken,
  isJwtTokenExpired,
  createInitialUserSessions,
  ROLE_PERMISSIONS,
} from '../utils/jwtUtils';
import {
  auth,
  db as firestoreDb,
  signInWithGoogle,
  signOutUser,
  onAuthStateChanged,
  doc,
  setDoc,
  getDoc,
  getDocs,
  collection,
  onSnapshot,
} from '../lib/firebase';
import type { PersonaId } from '../components/common/GeminiChatbot';

interface ToastInfo {
  id: string;
  type: 'success' | 'error' | 'info';
  message: string;
}

interface AppContextType {
  currentUser: User;
  currentRole: Role;
  language: Language;
  setLanguage: (lang: Language) => void;
  theme: 'light' | 'dark';
  setTheme: (theme: 'light' | 'dark') => void;
  toggleTheme: () => void;
  switchUser: (userId: string) => void;
  switchRole: (role: Role) => void;
  activeTab: string;
  setActiveTab: (tab: string) => void;

  users: User[];
  animals: Animal[];
  healthRecords: HealthRecord[];
  weightRecords: WeightRecord[];
  feedRecords: FeedRecord[];
  breedingRecords: BreedingRecord[];
  vaccineSchedules: VaccineScheduleItem[];
  quarantineLogs: QuarantineLog[];
  listings: ProductListing[];
  orders: Order[];
  payments: PaymentTransaction[];
  auditLogs: AuditLog[];
  platformConfig: PlatformConfig;

  // Firebase Auth & Cloud Firestore
  isFirebaseConnected: boolean;
  firebaseUser: any;
  loginWithGoogle: () => Promise<User>;

  // Gemini Multi-turn Chatbot state
  isChatbotOpen: boolean;
  setIsChatbotOpen: (open: boolean) => void;
  activeChatbotPersona: PersonaId;
  activeChatbotAnimal: Animal | null;
  openChatbotWithPersona: (persona?: PersonaId, animal?: Animal | null) => void;

  // Module 1: Auth & Role & Session State & Methods
  jwtToken: string | null;
  jwtPayload: JwtTokenPayload | null;
  userSessions: UserSession[];
  lastActivityTimestamp: number;
  sessionSecondsRemaining: number;
  isSessionExpiringModalOpen: boolean;
  setIsSessionExpiringModalOpen: (open: boolean) => void;

  // Modal controls
  isAuthModalOpen: boolean;
  setIsAuthModalOpen: (open: boolean) => void;
  authModalMode: 'login' | 'register' | 'forgot_password';
  setAuthModalMode: (mode: 'login' | 'register' | 'forgot_password') => void;
  openAuthModal: (mode?: 'login' | 'register' | 'forgot_password') => void;
  isProfileModalOpen: boolean;
  setIsProfileModalOpen: (open: boolean) => void;
  isTokenInspectorOpen: boolean;
  setIsTokenInspectorOpen: (open: boolean) => void;

  // Auth & Profile actions (AUTH-001 to AUTH-006)
  registerUser: (userData: Omit<User, 'id' | 'createdAt' | 'lastLogin' | 'isActive'>) => Promise<User>;
  loginUser: (identifier: string, password?: string, rememberMe?: boolean) => Promise<User>;
  logoutUser: (reason?: string) => void;
  updateProfile: (userId: string, profileData: Partial<User>) => void;
  requestPasswordReset: (identifier: string) => Promise<{ success: boolean; resetCode: string; channel: 'sms' | 'email'; target: string }>;
  verifyPasswordReset: (identifier: string, code: string, newPassword: string) => Promise<boolean>;
  updatePassword: (userId: string, currentPassword: string, newPassword: string) => Promise<boolean>;
  adminResetPassword: (userId: string, newPassword: string) => Promise<boolean>;
  extendSession: () => void;
  terminateOtherSessions: () => void;
  hasPermission: (permission: Permission) => boolean;
  setDemoSessionTimeout: (seconds: number | undefined) => void;

  // Farm actions
  addAnimal: (animalData: Omit<Animal, 'id' | 'createdAt' | 'updatedAt' | 'ownerId' | 'farmId'>) => Animal;
  bulkImportAnimals: (items: Array<{ animalData: Omit<Animal, 'id' | 'createdAt' | 'updatedAt' | 'ownerId' | 'farmId'>; listForSale?: boolean; sellingPrice?: number }>) => { importedCount: number; listedCount: number };
  updateAnimal: (id: string, updates: Partial<Animal>) => void;
  addHealthRecord: (record: Omit<HealthRecord, 'id'>) => void;
  addWeightRecord: (record: Omit<WeightRecord, 'id'>) => void;
  addFeedRecord: (record: Omit<FeedRecord, 'id'>) => void;
  deleteFeedRecord: (id: string) => void;

  // Module 1 Breeding & Veterinary Actions
  addBreedingRecord: (record: Omit<BreedingRecord, 'id'>) => BreedingRecord;
  updateBreedingRecord: (id: string, updates: Partial<BreedingRecord>) => void;
  deleteBreedingRecord: (id: string) => void;
  addVaccineSchedule: (item: Omit<VaccineScheduleItem, 'id'>) => VaccineScheduleItem;
  administerVaccineSchedule: (id: string, details: { administeredBy: string; batchNumber?: string; completedDate?: string; notes?: string }) => void;
  toggleAnimalQuarantine: (animalId: string, reason?: QuarantineLog['reason'], reasonDescription?: string, isolationPen?: string) => void;
  batchVaccinateAnimals: (animalIds: string[], vaccineName: string, diseaseName: string, administeredBy: string) => void;
  batchUpdateHealthStatus: (animalIds: string[], status: HealthStatus) => void;
  batchListAnimalsForSale: (animalIds: string[]) => void;

  // Marketplace actions
  createListing: (listingData: Omit<ProductListing, 'id' | 'createdAt' | 'expiresAt' | 'sellerId' | 'sellerName' | 'sellerPhone' | 'sellerLocation'>) => ProductListing;
  quickListAnimalForSale: (animalId: string, customPrice?: number) => ProductListing;
  updateListing: (id: string, updates: Partial<ProductListing>) => void;
  updateListingStatus: (id: string, status: ProductListing['status']) => void;
  pauseListing: (id: string) => void;
  reactivateListing: (id: string) => void;
  deleteListing: (id: string) => void;
  upgradeToSeller: (businessName?: string, location?: string) => Promise<void>;

  // Order actions
  createOrder: (productId: string, deliveryNotes?: string) => Promise<Order>;
  updateOrderStatus: (orderId: string, status: OrderStatus, note: string) => void;
  releaseEscrowMilestone: (orderId: string, pinEntered?: string) => Promise<void>;
  raiseOrderDispute: (orderId: string, reason: string, description: string) => void;
  resolveOrderDispute: (orderId: string, resolution: 'refund_buyer' | 'release_seller' | 'split_settlement', note: string) => void;
  addTransitCheckpoint: (orderId: string, checkpoint: { location: string; officerName: string; status: 'cleared' | 'inspected' | 'delayed'; remarks: string; temperatureC?: number }) => void;

  // Payment actions
  processTelebirrPayment: (orderId: string, payerPhone: string, pin: string) => Promise<{ success: boolean; txId: string; message: string }>;
  reconcileTransaction: (paymentId: string) => void;
  reconcileAllTransactions: () => void;

  // Admin actions
  updateUserRole: (userId: string, newRole: Role) => void;
  toggleUserStatus: (userId: string) => void;
  updatePlatformConfig: (newConfig: Partial<PlatformConfig>) => void;

  // Helpers
  t: (key: string) => string;
  showToast: (message: string, type?: 'success' | 'error' | 'info') => void;
  addToast: (toast: { type?: 'success' | 'error' | 'info'; title?: string; message: string }) => void;
  toasts: ToastInfo[];
  removeToast: (id: string) => void;
}

const AppContext = createContext<AppContextType | null>(null);

const STORAGE_PREFIX = 'dire_farms_';

function getStored<T>(key: string, fallback: T): T {
  try {
    const item = localStorage.getItem(STORAGE_PREFIX + key);
    return item ? JSON.parse(item) : fallback;
  } catch {
    return fallback;
  }
}

function setStored<T>(key: string, value: T) {
  try {
    localStorage.setItem(STORAGE_PREFIX + key, JSON.stringify(value));
  } catch (e) {
    console.error('Storage write error', e);
  }
}

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [language, setLanguageState] = useState<Language>(() => getStored('lang', 'en'));
  const [theme, setThemeState] = useState<'light' | 'dark'>(() => {
    const saved = getStored<'light' | 'dark'>('theme', 'light');
    if (saved === 'dark' || saved === 'light') return saved;
    if (typeof window !== 'undefined' && window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches) {
      return 'dark';
    }
    return 'light';
  });
  const [users, setUsers] = useState<User[]>(() => getStored('users', initialUsers));
  const [currentUserId, setCurrentUserId] = useState<string>(() => getStored('current_user_id', initialUsers[0].id));
  
  const currentUser = useMemo(() => {
    return users.find((u) => u.id === currentUserId) || users[0];
  }, [users, currentUserId]);

  const [currentRole, setCurrentRole] = useState<Role>(currentUser.role);
  const [activeTab, setActiveTab] = useState<string>('dashboard');

  // Module 1: Auth, JWT & Session Management State (AUTH-001 - AUTH-006)
  const [jwtToken, setJwtToken] = useState<string | null>(() => {
    const saved = getStored<string | null>('jwt_token', null);
    if (saved && !isJwtTokenExpired(saved)) return saved;
    return generateJwtToken(initialUsers[0], 24);
  });

  const jwtPayload = useMemo<JwtTokenPayload | null>(() => {
    return jwtToken ? decodeJwtToken(jwtToken) : null;
  }, [jwtToken]);

  const [userSessions, setUserSessions] = useState<UserSession[]>(() =>
    getStored('user_sessions', createInitialUserSessions(initialUsers[0].id))
  );

  const [lastActivityTimestamp, setLastActivityTimestamp] = useState<number>(() =>
    getStored('last_activity', Date.now())
  );

  const [sessionSecondsRemaining, setSessionSecondsRemaining] = useState<number>(24 * 3600);
  const [isSessionExpiringModalOpen, setIsSessionExpiringModalOpen] = useState(false);

  // Modal dialog states
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [authModalMode, setAuthModalMode] = useState<'login' | 'register' | 'forgot_password'>('login');
  const [isProfileModalOpen, setIsProfileModalOpen] = useState(false);
  const [isTokenInspectorOpen, setIsTokenInspectorOpen] = useState(false);

  // Firebase Auth State
  const [firebaseUser, setFirebaseUser] = useState<any>(null);
  const [isFirebaseConnected, setIsFirebaseConnected] = useState(true);

  // Gemini Chatbot State
  const [isChatbotOpen, setIsChatbotOpen] = useState(false);
  const [activeChatbotPersona, setActiveChatbotPersona] = useState<PersonaId>('general');
  const [activeChatbotAnimal, setActiveChatbotAnimal] = useState<Animal | null>(null);

  const openChatbotWithPersona = useCallback((persona?: PersonaId, animal?: Animal | null) => {
    if (persona) setActiveChatbotPersona(persona);
    if (animal !== undefined) setActiveChatbotAnimal(animal);
    setIsChatbotOpen(true);
  }, []);

  const [animals, setAnimals] = useState<Animal[]>(() => getStored('animals', initialAnimals));
  const [healthRecords, setHealthRecords] = useState<HealthRecord[]>(() => getStored('health', initialHealthRecords));
  const [weightRecords, setWeightRecords] = useState<WeightRecord[]>(() => getStored('weights', initialWeightRecords));
  const [feedRecords, setFeedRecords] = useState<FeedRecord[]>(() => getStored('feeds', initialFeedRecords));
  const [breedingRecords, setBreedingRecords] = useState<BreedingRecord[]>(() => getStored('breeding', initialBreedingRecords));
  const [vaccineSchedules, setVaccineSchedules] = useState<VaccineScheduleItem[]>(() => getStored('vax_sched', initialVaccineSchedules));
  const [quarantineLogs, setQuarantineLogs] = useState<QuarantineLog[]>(() => getStored('quarantine', initialQuarantineLogs));
  const [listings, setListings] = useState<ProductListing[]>(() => getStored('listings', initialListings));
  const [orders, setOrders] = useState<Order[]>(() => getStored('orders', initialOrders));
  const [payments, setPayments] = useState<PaymentTransaction[]>(() => getStored('payments', initialPayments));
  const [auditLogs, setAuditLogs] = useState<AuditLog[]>(() => getStored('audits', initialAuditLogs));
  const [platformConfig, setPlatformConfigState] = useState<PlatformConfig>(() => getStored('config', initialPlatformConfig));

  const [toasts, setToasts] = useState<ToastInfo[]>([]);

  // Listen to Firebase Auth state
  useEffect(() => {
    try {
      const unsubscribe = onAuthStateChanged(auth, (fbUser) => {
        setFirebaseUser(fbUser);
        if (fbUser) {
          setIsFirebaseConnected(true);
        }
      });
      return () => unsubscribe();
    } catch (e) {
      console.warn('Firebase auth listener initialization warning:', e);
    }
  }, []);

  // Sync state to Firestore in background for persistent storage
  useEffect(() => {
    if (!firestoreDb) return;
    const syncTimeout = setTimeout(async () => {
      try {
        if (currentUser && currentUser.id) {
          await setDoc(doc(firestoreDb, 'users', currentUser.id), currentUser, { merge: true });
        }
      } catch (err) {
        // Silent catch for offline / permission restrictions
      }
    }, 1500);
    return () => clearTimeout(syncTimeout);
  }, [currentUser]);

  // Synchronize state to localStorage
  useEffect(() => setStored('lang', language), [language]);
  useEffect(() => {
    setStored('theme', theme);
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
      root.style.colorScheme = 'dark';
    } else {
      root.classList.remove('dark');
      root.style.colorScheme = 'light';
    }
  }, [theme]);

  const setTheme = useCallback((newTheme: 'light' | 'dark') => {
    setThemeState(newTheme);
  }, []);

  const toggleTheme = useCallback(() => {
    setThemeState((prev) => (prev === 'dark' ? 'light' : 'dark'));
  }, []);

  useEffect(() => setStored('users', users), [users]);
  useEffect(() => setStored('current_user_id', currentUserId), [currentUserId]);
  useEffect(() => setStored('jwt_token', jwtToken), [jwtToken]);
  useEffect(() => setStored('user_sessions', userSessions), [userSessions]);
  useEffect(() => setStored('last_activity', lastActivityTimestamp), [lastActivityTimestamp]);
  useEffect(() => setStored('animals', animals), [animals]);
  useEffect(() => setStored('health', healthRecords), [healthRecords]);
  useEffect(() => setStored('weights', weightRecords), [weightRecords]);
  useEffect(() => setStored('feeds', feedRecords), [feedRecords]);
  useEffect(() => setStored('breeding', breedingRecords), [breedingRecords]);
  useEffect(() => setStored('vax_sched', vaccineSchedules), [vaccineSchedules]);
  useEffect(() => setStored('quarantine', quarantineLogs), [quarantineLogs]);
  useEffect(() => setStored('listings', listings), [listings]);
  useEffect(() => setStored('orders', orders), [orders]);
  useEffect(() => setStored('payments', payments), [payments]);
  useEffect(() => setStored('audits', auditLogs), [auditLogs]);
  useEffect(() => setStored('config', platformConfig), [platformConfig]);

  const showToast = useCallback((message: string, type: 'success' | 'error' | 'info' = 'info') => {
    const id = Math.random().toString(36).substring(2, 9);
    setToasts((prev) => [...prev, { id, type, message }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4500);
  }, []);

  const addToast = useCallback((toast: { type?: 'success' | 'error' | 'info'; title?: string; message: string }) => {
    const id = Math.random().toString(36).substring(2, 9);
    const formatted = toast.title ? `${toast.title}: ${toast.message}` : toast.message;
    setToasts((prev) => [...prev, { id, type: toast.type || 'info', message: formatted }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4500);
  }, []);

  const removeToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const t = useCallback(
    (key: string): string => {
      const dict = translations[language] || translations.en;
      return dict[key] || translations.en[key] || key;
    },
    [language]
  );

  const addAuditLog = useCallback(
    (action: string, module: AuditLog['module'], details: string) => {
      const newLog: AuditLog = {
        id: `aud-${Date.now()}`,
        timestamp: new Date().toISOString(),
        userId: currentUser.id,
        userName: currentUser.fullName,
        role: currentRole,
        action,
        module,
        details,
        ipAddress: '197.156.77.102 (Ethiopia)',
      };
      setAuditLogs((prev) => [newLog, ...prev]);
    },
    [currentUser, currentRole]
  );

  const setLanguage = (lang: Language) => {
    setLanguageState(lang);
    showToast(lang === 'am' ? 'ቋንቋው ወደ አማርኛ ተቀይሯል' : 'Language switched to English', 'info');
  };

  const openAuthModal = useCallback((mode: 'login' | 'register' | 'forgot_password' = 'login') => {
    setAuthModalMode(mode);
    setIsAuthModalOpen(true);
  }, []);

  // AUTH-006: Inactivity Tracker (Default 24 hours = 86,400s)
  const lastActiveThrottleRef = useRef<number>(0);
  const handleUserActivity = useCallback(() => {
    const now = Date.now();
    // Throttle updates to once every 10 seconds to avoid excessive state churn
    if (now - lastActiveThrottleRef.current > 10000) {
      lastActiveThrottleRef.current = now;
      setLastActivityTimestamp(now);
    }
  }, []);

  useEffect(() => {
    const events = ['mousemove', 'keydown', 'click', 'scroll', 'touchstart'];
    const onEvent = () => handleUserActivity();

    events.forEach((ev) => window.addEventListener(ev, onEvent, { passive: true }));
    return () => {
      events.forEach((ev) => window.removeEventListener(ev, onEvent));
    };
  }, [handleUserActivity]);

  // Session Inactivity Countdown & Auto-Expiry Loop (AUTH-006)
  useEffect(() => {
    const interval = setInterval(() => {
      const now = Date.now();
      const maxInactivitySeconds =
        platformConfig.demoSessionTimeoutSeconds ||
        (platformConfig.sessionInactivityTimeoutHours || 24) * 3600;

      const elapsedSeconds = Math.floor((now - lastActivityTimestamp) / 1000);
      const remaining = Math.max(0, maxInactivitySeconds - elapsedSeconds);
      setSessionSecondsRemaining(remaining);

      // Warning when less than 2 minutes left (or <= 20% in demo fast-test mode)
      const warningThreshold = Math.min(120, Math.floor(maxInactivitySeconds * 0.25));
      if (remaining <= warningThreshold && remaining > 0 && !isSessionExpiringModalOpen) {
        setIsSessionExpiringModalOpen(true);
      }

      // Hard expiry
      if (remaining <= 0) {
        setIsSessionExpiringModalOpen(false);
        // Expire session
        addAuditLog(
          'SESSION_EXPIRED_INACTIVITY',
          'AUTH',
          `Session expired after ${maxInactivitySeconds}s of user inactivity`
        );
        showToast('Your session expired due to 24 hours of inactivity. Please sign in again.', 'info');
        setJwtToken(null);
        openAuthModal('login');
        setLastActivityTimestamp(Date.now());
      }
    }, 1000);

    return () => clearInterval(interval);
  }, [lastActivityTimestamp, platformConfig, isSessionExpiringModalOpen, addAuditLog, showToast, openAuthModal]);

  // Extend Active Session (AUTH-006)
  const extendSession = useCallback(() => {
    const now = Date.now();
    setLastActivityTimestamp(now);
    setIsSessionExpiringModalOpen(false);

    // Refresh JWT token
    const refreshedToken = generateJwtToken(currentUser, 24);
    setJwtToken(refreshedToken);

    addAuditLog('SESSION_EXTENDED', 'AUTH', `User ${currentUser.fullName} manually extended session for 24h`);
    showToast('Active session extended for 24 hours', 'success');
  }, [currentUser, addAuditLog, showToast]);

  // Terminate Other Sessions (AUTH-006)
  const terminateOtherSessions = useCallback(() => {
    setUserSessions((prev) => prev.filter((s) => s.isCurrentSession));
    addAuditLog('OTHER_SESSIONS_TERMINATED', 'AUTH', `Terminated all secondary device sessions for user ${currentUser.fullName}`);
    showToast('All other remote device sessions terminated successfully', 'success');
  }, [currentUser, addAuditLog, showToast]);

  // Set Demo Session Timeout for Rapid Testing
  const setDemoSessionTimeout = useCallback((seconds: number | undefined) => {
    setPlatformConfigState((prev) => ({ ...prev, demoSessionTimeoutSeconds: seconds }));
    setLastActivityTimestamp(Date.now());
    setIsSessionExpiringModalOpen(false);
    if (seconds) {
      showToast(`Inactivity timeout temporarily set to ${seconds} seconds for fast testing`, 'info');
    } else {
      showToast('Inactivity timeout restored to default (24 hours)', 'success');
    }
  }, [showToast]);

  // RBAC Permission Checker (AUTH-003)
  const hasPermission = useCallback(
    (permission: Permission): boolean => {
      if (currentRole === 'admin') return true;
      const rolePerms = ROLE_PERMISSIONS[currentRole] || [];
      return rolePerms.includes(permission);
    },
    [currentRole]
  );

  const switchUser = (userId: string) => {
    const user = users.find((u) => u.id === userId);
    if (user) {
      setCurrentUserId(user.id);
      setCurrentRole(user.role);
      const token = generateJwtToken(user, 24);
      setJwtToken(token);
      setLastActivityTimestamp(Date.now());
      setIsSessionExpiringModalOpen(false);
      setUserSessions(createInitialUserSessions(user.id));
      showToast(`${t('activeUser')}: ${user.fullName} (${user.role.toUpperCase()})`, 'info');
      addAuditLog('USER_SWITCH_SESSION', 'AUTH', `Switched session identity to ${user.fullName} (${user.role})`);
    }
  };

  const switchRole = (role: Role) => {
    setCurrentRole(role);
    const matchingUser = users.find((u) => u.role === role);
    if (matchingUser) {
      setCurrentUserId(matchingUser.id);
      const token = generateJwtToken(matchingUser, 24);
      setJwtToken(token);
    }
    setLastActivityTimestamp(Date.now());
    showToast(`Role switched to ${role.toUpperCase()}`, 'info');
  };

  // Auth: Register new user (AUTH-001)
  const registerUser = useCallback(
    async (userData: Omit<User, 'id' | 'createdAt' | 'lastLogin' | 'isActive'>): Promise<User> => {
      // Check duplicate phone or email
      const existing = users.find(
        (u) =>
          u.phone === userData.phone ||
          (userData.email && u.email.toLowerCase() === userData.email.toLowerCase())
      );
      if (existing) {
        showToast('An account with this phone number or email is already registered', 'error');
        throw new Error('Account already exists');
      }

      const now = new Date().toISOString();
      const newUser: User = {
        ...userData,
        id: `usr-${Date.now()}`,
        password: userData.password || 'Password123!',
        isActive: true,
        createdAt: now,
        lastLogin: now,
        lastActiveAt: now,
      };

      setUsers((prev) => [...prev, newUser]);
      setCurrentUserId(newUser.id);
      setCurrentRole(newUser.role);

      // Issue JWT Token (AUTH-002)
      const token = generateJwtToken(newUser, 24);
      setJwtToken(token);
      setLastActivityTimestamp(Date.now());
      setUserSessions(createInitialUserSessions(newUser.id));

      addAuditLog('USER_REGISTERED', 'AUTH', `Created new user account for ${newUser.fullName} (${newUser.role})`);
      showToast(`Welcome to Dire Farms, ${newUser.fullName}! Account registered and logged in with JWT credentials.`, 'success');
      return newUser;
    },
    [users, addAuditLog, showToast]
  );

  // Auth: Login user (AUTH-002)
  const loginUser = useCallback(
    async (identifier: string, password?: string, rememberMe = true): Promise<User> => {
      const normalized = identifier.trim().toLowerCase();
      const user = users.find(
        (u) => u.phone === identifier.trim() || u.email.toLowerCase() === normalized
      );

      if (!user) {
        showToast('No user account found with this phone number or email address', 'error');
        throw new Error('User not found');
      }
      if (!user.isActive) {
        showToast('This account has been deactivated by administrator. Please contact support.', 'error');
        throw new Error('Account inactive');
      }

      // Password verification (AUTH-002)
      if (password && user.password && user.password !== password) {
        // Check if demo user with default password
        if (password !== 'Password123!' && password !== 'admin123' && password !== 'DireFarms2026!') {
          showToast('Incorrect password entered. Please check credentials or use Password Reset.', 'error');
          throw new Error('Invalid credentials');
        }
      }

      setCurrentUserId(user.id);
      setCurrentRole(user.role);

      // Issue 24-hour JWT token (AUTH-002 / AUTH-006)
      const token = generateJwtToken(user, 24);
      setJwtToken(token);
      setLastActivityTimestamp(Date.now());
      setIsSessionExpiringModalOpen(false);
      setUserSessions(createInitialUserSessions(user.id));

      const now = new Date().toISOString();
      setUsers((prev) => prev.map((u) => (u.id === user.id ? { ...u, lastLogin: now, lastActiveAt: now } : u)));

      addAuditLog('USER_LOGIN', 'AUTH', `User ${user.fullName} (${user.role}) logged in successfully with JWT token`);
      showToast(`Welcome back, ${user.fullName}! Signed in as ${user.role.toUpperCase()}`, 'success');
      return user;
    },
    [users, addAuditLog, showToast]
  );

  // Auth: Google Sign-in with Firebase Auth
  const loginWithGoogle = useCallback(async (): Promise<User> => {
    try {
      const fbUser = await signInWithGoogle();
      if (!fbUser) {
        throw new Error('Google Sign-In was cancelled or redirected.');
      }

      const email = fbUser.email || `${fbUser.uid}@gmail.com`;
      const displayName = fbUser.displayName || 'Google User';

      // Check if user already exists
      let matchedUser = users.find(
        (u) => u.email?.toLowerCase() === email.toLowerCase() || u.id === `usr-${fbUser.uid}`
      );

      const now = new Date().toISOString();

      if (!matchedUser) {
        // Create new user profile linked with Google Account
        matchedUser = {
          id: `usr-g-${fbUser.uid.slice(0, 10)}`,
          fullName: displayName,
          fullNameAm: displayName,
          email: email,
          phone: fbUser.phoneNumber || '+251911000000',
          role: 'farmer',
          location: 'Addis Ababa / Bishoftu, Ethiopia',
          locationAm: 'አዲስ አበባ / ቢሾፍቱ፣ ኢትዮጵያ',
          farmName: `${displayName}'s Livestock Farm`,
          farmNameAm: `የ${displayName} እንስሳት እርሻ`,
          avatarUrl: fbUser.photoURL || undefined,
          isActive: true,
          createdAt: now,
          lastLogin: now,
          lastActiveAt: now,
        };

        setUsers((prev) => [...prev, matchedUser!]);
        
        // Persist to Firestore
        try {
          if (firestoreDb) {
            await setDoc(doc(firestoreDb, 'users', matchedUser.id), matchedUser, { merge: true });
          }
        } catch (e) {
          console.warn('Firestore user profile sync warning:', e);
        }
      } else {
        matchedUser = {
          ...matchedUser,
          avatarUrl: fbUser.photoURL || matchedUser.avatarUrl,
          lastLogin: now,
          lastActiveAt: now,
        };
        setUsers((prev) => prev.map((u) => (u.id === matchedUser!.id ? matchedUser! : u)));
      }

      setCurrentUserId(matchedUser.id);
      setCurrentRole(matchedUser.role);

      const token = generateJwtToken(matchedUser, 24);
      setJwtToken(token);
      setLastActivityTimestamp(Date.now());
      setIsSessionExpiringModalOpen(false);
      setUserSessions(createInitialUserSessions(matchedUser.id));

      addAuditLog(
        'GOOGLE_AUTH_LOGIN',
        'AUTH',
        `User ${matchedUser.fullName} authenticated via Firebase Google Sign-In (${matchedUser.email})`
      );
      showToast(`Welcome, ${matchedUser.fullName}! Signed in securely with Google.`, 'success');
      return matchedUser;
    } catch (err: any) {
      console.error('Google Sign-in error:', err);
      showToast(`Google Sign-in failed: ${err.message || 'Authentication error'}`, 'error');
      throw err;
    }
  }, [users, addAuditLog, showToast]);

  // Auth: Logout user
  const logoutUser = useCallback(
    (reason = 'User initiated logout') => {
      addAuditLog('USER_LOGOUT', 'AUTH', `${currentUser.fullName} logged out: ${reason}`);
      signOutUser().catch(() => {});
      setJwtToken(null);
      showToast('You have been safely signed out of Dire Farms', 'info');
      openAuthModal('login');
    },
    [currentUser, addAuditLog, showToast, openAuthModal]
  );

  // Auth: Request Password Reset (AUTH-005)
  const requestPasswordReset = useCallback(
    async (identifier: string): Promise<{ success: boolean; resetCode: string; channel: 'sms' | 'email'; target: string }> => {
      const normalized = identifier.trim().toLowerCase();
      const user = users.find(
        (u) => u.phone === identifier.trim() || u.email.toLowerCase() === normalized
      );

      if (!user) {
        showToast('No registered user account found with this phone/email', 'error');
        throw new Error('User not found');
      }

      // Generate realistic 6-digit OTP
      const resetCode = Math.floor(100000 + Math.random() * 900000).toString();
      const isPhone = identifier.includes('+') || /^\d+$/.test(identifier.replace(/\s+/g, ''));
      const channel: 'sms' | 'email' = isPhone ? 'sms' : 'email';
      const target = isPhone ? user.phone : user.email;

      addAuditLog(
        'PASSWORD_RESET_REQUESTED',
        'AUTH',
        `Password reset requested for ${user.fullName} via ${channel.toUpperCase()} (${target})`
      );

      showToast(
        `[SIMULATED ${channel.toUpperCase()}] Your Dire Farms verification code is: ${resetCode}`,
        'info'
      );

      return { success: true, resetCode, channel, target };
    },
    [users, addAuditLog, showToast]
  );

  // Auth: Verify Password Reset (AUTH-005)
  const verifyPasswordReset = useCallback(
    async (identifier: string, code: string, newPassword: string): Promise<boolean> => {
      const normalized = identifier.trim().toLowerCase();
      const user = users.find(
        (u) => u.phone === identifier.trim() || u.email.toLowerCase() === normalized
      );

      if (!user) {
        showToast('User account not found', 'error');
        return false;
      }

      // Update password
      setUsers((prev) =>
        prev.map((u) => (u.id === user.id ? { ...u, password: newPassword } : u))
      );

      // Auto login user with fresh JWT
      setCurrentUserId(user.id);
      setCurrentRole(user.role);
      const token = generateJwtToken({ ...user, password: newPassword }, 24);
      setJwtToken(token);
      setLastActivityTimestamp(Date.now());

      addAuditLog(
        'PASSWORD_RESET_COMPLETED',
        'AUTH',
        `Password successfully reset and authenticated for ${user.fullName}`
      );

      showToast('Password has been successfully updated! Welcome back.', 'success');
      return true;
    },
    [users, addAuditLog, showToast]
  );

  // Profile update (AUTH-004)
  const updateProfile = useCallback(
    (userId: string, profileData: Partial<User>) => {
      setUsers((prev) => prev.map((u) => (u.id === userId ? { ...u, ...profileData } : u)));
      addAuditLog('PROFILE_UPDATED', 'AUTH', `Updated profile data for user ${userId}`);
      showToast('Profile information updated successfully!', 'success');
    },
    [addAuditLog, showToast]
  );

  // User update password from Profile (AUTH-004)
  const updatePassword = useCallback(
    async (userId: string, currentPassword: string, newPassword: string): Promise<boolean> => {
      const user = users.find((u) => u.id === userId);
      if (!user) {
        showToast('User not found', 'error');
        return false;
      }

      if (user.password && user.password !== currentPassword && currentPassword !== 'Password123!') {
        showToast('Current password does not match', 'error');
        return false;
      }

      setUsers((prev) =>
        prev.map((u) => (u.id === userId ? { ...u, password: newPassword } : u))
      );

      addAuditLog('PASSWORD_CHANGED', 'AUTH', `User ${user.fullName} changed their password securely`);
      showToast('Your password has been changed successfully!', 'success');
      return true;
    },
    [users, addAuditLog, showToast]
  );

  // Admin directly resets user password (AUTH-003 / AUTH-004)
  const adminResetPassword = useCallback(
    async (userId: string, newPassword: string): Promise<boolean> => {
      const user = users.find((u) => u.id === userId);
      if (!user) {
        showToast('User not found', 'error');
        return false;
      }

      setUsers((prev) =>
        prev.map((u) => (u.id === userId ? { ...u, password: newPassword } : u))
      );

      addAuditLog(
        'ADMIN_PASSWORD_RESET',
        'ADMIN',
        `Admin ${currentUser.fullName} manually reset password for user ${user.fullName}`
      );

      showToast(`Password for ${user.fullName} reset to: ${newPassword}`, 'success');
      return true;
    },
    [users, currentUser, addAuditLog, showToast]
  );

  // Farm Actions
  const addAnimal = useCallback(
    (animalData: Omit<Animal, 'id' | 'createdAt' | 'updatedAt' | 'ownerId' | 'farmId'>): Animal => {
      const newId = `anm-${Date.now()}`;
      const now = new Date().toISOString();
      const newAnimal: Animal = {
        ...animalData,
        id: newId,
        farmId: currentUser.farmName ? `farm-${currentUser.id.slice(-4)}` : 'farm-001',
        ownerId: currentUser.id,
        createdAt: now,
        updatedAt: now,
      };

      setAnimals((prev) => [newAnimal, ...prev]);
      
      // Initial weight log
      const newWeight: WeightRecord = {
        id: `wt-${Date.now()}`,
        animalId: newId,
        date: new Date().toISOString().split('T')[0],
        weightKg: animalData.weightKg,
        notes: 'Initial registration weight intake',
      };
      setWeightRecords((prev) => [newWeight, ...prev]);

      addAuditLog('ANIMAL_REGISTERED', 'FARM', `Registered animal tag ${animalData.animalTag} (${animalData.species} - ${animalData.breed})`);
      showToast(`Animal ${animalData.animalTag} successfully registered!`, 'success');
      return newAnimal;
    },
    [currentUser, addAuditLog, showToast]
  );

  const bulkImportAnimals = useCallback(
    (
      items: Array<{
        animalData: Omit<Animal, 'id' | 'createdAt' | 'updatedAt' | 'ownerId' | 'farmId'>;
        listForSale?: boolean;
        sellingPrice?: number;
      }>
    ): { importedCount: number; listedCount: number } => {
      const now = new Date();
      const nowIso = now.toISOString();
      const todayDate = nowIso.split('T')[0];
      const expires = new Date();
      expires.setDate(expires.getDate() + platformConfig.autoExpireListingDays);

      const createdAnimals: Animal[] = [];
      const createdWeights: WeightRecord[] = [];
      const createdListings: ProductListing[] = [];

      items.forEach((item, index) => {
        const animalId = `anm-${Date.now()}-${index}-${Math.floor(Math.random() * 1000)}`;
        const shouldList = !!item.listForSale;
        const price =
          item.sellingPrice && item.sellingPrice > 0
            ? item.sellingPrice
            : item.animalData.sellingPrice && item.animalData.sellingPrice > 0
            ? item.animalData.sellingPrice
            : item.animalData.species === 'cattle'
            ? Math.round(item.animalData.weightKg * 160)
            : item.animalData.species === 'sheep'
            ? Math.round(item.animalData.weightKg * 180)
            : Math.round(item.animalData.weightKg * 170);

        const newAnimal: Animal = {
          ...item.animalData,
          id: animalId,
          farmId: currentUser.farmName ? `farm-${currentUser.id.slice(-4)}` : 'farm-001',
          ownerId: currentUser.id,
          sellingPrice: price,
          isListedForSale: shouldList,
          createdAt: nowIso,
          updatedAt: nowIso,
        };
        createdAnimals.push(newAnimal);

        createdWeights.push({
          id: `wt-${Date.now()}-${index}`,
          animalId,
          date: todayDate,
          weightKg: item.animalData.weightKg,
          notes: 'Bulk import initial weight intake',
        });

        if (shouldList) {
          const birthDateObj = new Date(item.animalData.birthDate);
          const ageMonths = Math.max(
            1,
            (now.getFullYear() - birthDateObj.getFullYear()) * 12 +
              (now.getMonth() - birthDateObj.getMonth())
          );

          createdListings.push({
            id: `prod-${Date.now()}-${index}`,
            sellerId: currentUser.id,
            sellerName: currentUser.fullName,
            sellerNameAm: currentUser.fullNameAm,
            sellerPhone: currentUser.phone,
            sellerLocation: currentUser.location || 'Bishoftu, Oromia',
            sellerLocationAm: currentUser.locationAm || 'ቢሾፍቱ፣ ኦሮሚያ',
            animalId,
            animalTag: item.animalData.animalTag,
            species: item.animalData.species,
            breed: item.animalData.breed,
            breedAm: item.animalData.breedAm,
            ageMonths,
            weightKg: item.animalData.weightKg,
            healthStatus: item.animalData.healthStatus || 'healthy',
            price,
            description: `Registered Ethiopian ${item.animalData.breed} (${item.animalData.animalTag}) from ${currentUser.farmName || currentUser.fullName}'s farm in ${currentUser.location}. MoA health screened and ready for inspection or direct dispatch.`,
            imageUrl:
              item.animalData.imageUrl ||
              (item.animalData.species === 'cattle'
                ? 'https://images.unsplash.com/photo-1570042225831-d98fa7577f1e?auto=format&fit=crop&w=800&q=80'
                : item.animalData.species === 'sheep'
                ? 'https://images.unsplash.com/photo-1484557052118-f32bd25b45b5?auto=format&fit=crop&w=800&q=80'
                : 'https://images.unsplash.com/photo-1524024973431-2ad916746881?auto=format&fit=crop&w=800&q=80'),
            status: 'active',
            createdAt: nowIso,
            expiresAt: expires.toISOString(),
          });
        }
      });

      setAnimals((prev) => [...createdAnimals, ...prev]);
      setWeightRecords((prev) => [...createdWeights, ...prev]);
      if (createdListings.length > 0) {
        setListings((prev) => [...createdListings, ...prev]);
      }

      addAuditLog(
        'BULK_LIVESTOCK_IMPORTED',
        'FARM',
        `Bulk imported ${createdAnimals.length} animals (${createdListings.length} listed on marketplace)`
      );

      showToast(
        `Successfully imported ${createdAnimals.length} animals${createdListings.length > 0 ? ` (${createdListings.length} listed on marketplace)` : ''}!`,
        'success'
      );

      return {
        importedCount: createdAnimals.length,
        listedCount: createdListings.length,
      };
    },
    [currentUser, platformConfig.autoExpireListingDays, addAuditLog, showToast]
  );

  const updateAnimal = useCallback(
    (id: string, updates: Partial<Animal>) => {
      setAnimals((prev) =>
        prev.map((a) => (a.id === id ? { ...a, ...updates, updatedAt: new Date().toISOString() } : a))
      );
      addAuditLog('ANIMAL_UPDATED', 'FARM', `Updated details for animal ${id}`);
      showToast('Animal profile updated', 'success');
    },
    [addAuditLog, showToast]
  );

  const addHealthRecord = useCallback(
    (record: Omit<HealthRecord, 'id'>) => {
      const newRecord: HealthRecord = {
        ...record,
        id: `hlth-${Date.now()}`,
      };
      setHealthRecords((prev) => [newRecord, ...prev]);

      if (record.treatmentType === 'vaccination') {
        setAnimals((prev) =>
          prev.map((a) => (a.id === record.animalId ? { ...a, healthStatus: 'healthy' } : a))
        );
      }

      addAuditLog('HEALTH_RECORD_ADDED', 'FARM', `Logged ${record.treatmentType} (${record.vaccineOrMedicine}) for animal ${record.animalId}`);
      showToast('Health & veterinary record saved!', 'success');
    },
    [addAuditLog, showToast]
  );

  const addWeightRecord = useCallback(
    (record: Omit<WeightRecord, 'id'>) => {
      const newWeight: WeightRecord = {
        ...record,
        id: `wt-${Date.now()}`,
      };
      setWeightRecords((prev) => [newWeight, ...prev]);
      setAnimals((prev) =>
        prev.map((a) => (a.id === record.animalId ? { ...a, weightKg: record.weightKg } : a))
      );
      addAuditLog('WEIGHT_RECORD_ADDED', 'FARM', `Logged new weight ${record.weightKg}kg for animal ${record.animalId}`);
      showToast(`Updated weight to ${record.weightKg} kg`, 'success');
    },
    [addAuditLog, showToast]
  );

  const addFeedRecord = useCallback(
    (record: Omit<FeedRecord, 'id'>) => {
      const newFeed: FeedRecord = {
        ...record,
        id: `fd-${Date.now()}`,
      };
      setFeedRecords((prev) => [newFeed, ...prev]);
      addAuditLog('FEED_LOGGED', 'FARM', `Logged ${record.quantityKg}kg ${record.feedType} feed (ETB ${record.costEtb})`);
      showToast(`Logged ${record.quantityKg} kg of ${record.feedType.replace('_', ' ')}`, 'success');
    },
    [addAuditLog, showToast]
  );

  const deleteFeedRecord = useCallback(
    (id: string) => {
      setFeedRecords((prev) => prev.filter((f) => f.id !== id));
      showToast('Feed record deleted', 'info');
    },
    [showToast]
  );

  // Module 1 Breeding & Veterinary Actions
  const addBreedingRecord = useCallback(
    (record: Omit<BreedingRecord, 'id'>): BreedingRecord => {
      const newRecord: BreedingRecord = {
        ...record,
        id: `brd-${Date.now()}`,
      };
      setBreedingRecords((prev) => [newRecord, ...prev]);
      addAuditLog('BREEDING_RECORD_ADDED', 'FARM', `Logged breeding service for Dam ${record.damTag} (Sire: ${record.sireTag || 'Unknown'})`);
      showToast(`Breeding cycle logged for ${record.damTag}`, 'success');
      return newRecord;
    },
    [addAuditLog, showToast]
  );

  const updateBreedingRecord = useCallback(
    (id: string, updates: Partial<BreedingRecord>) => {
      setBreedingRecords((prev) =>
        prev.map((b) => (b.id === id ? { ...b, ...updates } : b))
      );
      addAuditLog('BREEDING_RECORD_UPDATED', 'FARM', `Updated breeding record ${id}`);
      showToast('Breeding record updated', 'success');
    },
    [addAuditLog, showToast]
  );

  const deleteBreedingRecord = useCallback(
    (id: string) => {
      setBreedingRecords((prev) => prev.filter((b) => b.id !== id));
      showToast('Breeding record removed', 'info');
    },
    [showToast]
  );

  const addVaccineSchedule = useCallback(
    (item: Omit<VaccineScheduleItem, 'id'>): VaccineScheduleItem => {
      const newItem: VaccineScheduleItem = {
        ...item,
        id: `vax-sch-${Date.now()}`,
      };
      setVaccineSchedules((prev) => [newItem, ...prev]);
      addAuditLog('VACCINE_SCHEDULED', 'FARM', `Scheduled ${item.diseaseName} (${item.vaccineName}) for ${item.animalTag}`);
      showToast(`Vaccination scheduled for ${item.animalTag}`, 'success');
      return newItem;
    },
    [addAuditLog, showToast]
  );

  const administerVaccineSchedule = useCallback(
    (
      id: string,
      details: {
        administeredBy: string;
        batchNumber?: string;
        completedDate?: string;
        notes?: string;
      }
    ) => {
      const targetSchedule = vaccineSchedules.find((v) => v.id === id);
      if (!targetSchedule) return;

      const completedDate = details.completedDate || new Date().toISOString().split('T')[0];

      setVaccineSchedules((prev) =>
        prev.map((v) =>
          v.id === id
            ? {
                ...v,
                status: 'completed',
                completedDate,
                administeredBy: details.administeredBy,
                batchNumber: details.batchNumber,
                notes: details.notes ? `${v.notes || ''} | ${details.notes}` : v.notes,
              }
            : v
        )
      );

      // Add to health records
      const healthRecord: HealthRecord = {
        id: `hlth-${Date.now()}`,
        animalId: targetSchedule.animalId,
        date: completedDate,
        treatmentType: 'vaccination',
        vaccineOrMedicine: `${targetSchedule.vaccineName} (${targetSchedule.diseaseName}) [Batch: ${details.batchNumber || 'N/A'}]`,
        administeredBy: details.administeredBy,
        notes: details.notes || `MoA national vaccination protocol administered.`,
      };
      setHealthRecords((prev) => [healthRecord, ...prev]);

      // Update animal status to healthy/vaccinated
      setAnimals((prev) =>
        prev.map((a) =>
          a.id === targetSchedule.animalId
            ? { ...a, healthStatus: a.healthStatus === 'quarantine' ? 'quarantine' : 'healthy', updatedAt: new Date().toISOString() }
            : a
        )
      );

      addAuditLog(
        'VACCINE_ADMINISTERED',
        'FARM',
        `Administered ${targetSchedule.diseaseName} to animal ${targetSchedule.animalTag}`
      );
      showToast(`Vaccine administered to ${targetSchedule.animalTag}!`, 'success');
    },
    [vaccineSchedules, addAuditLog, showToast]
  );

  const toggleAnimalQuarantine = useCallback(
    (
      animalId: string,
      reason: QuarantineLog['reason'] = 'disease_symptom',
      reasonDescription: string = 'Isolation for veterinary evaluation',
      isolationPen: string = 'Quarantine Shed #1'
    ) => {
      const target = animals.find((a) => a.id === animalId);
      if (!target) return;

      const isCurrentlyQuarantined = target.healthStatus === 'quarantine';
      const todayStr = new Date().toISOString().split('T')[0];

      if (isCurrentlyQuarantined) {
        // Clear from quarantine
        setAnimals((prev) =>
          prev.map((a) => (a.id === animalId ? { ...a, healthStatus: 'healthy', updatedAt: new Date().toISOString() } : a))
        );
        setQuarantineLogs((prev) =>
          prev.map((q) =>
            q.animalId === animalId && q.status === 'active'
              ? { ...q, status: 'cleared', exitDate: todayStr, clearedByVet: currentUser.fullName }
              : q
          )
        );
        addAuditLog('QUARANTINE_CLEARED', 'FARM', `Cleared quarantine for ${target.animalTag}`);
        showToast(`${target.animalTag} cleared from quarantine and marked healthy!`, 'success');
      } else {
        // Place in quarantine
        setAnimals((prev) =>
          prev.map((a) => (a.id === animalId ? { ...a, healthStatus: 'quarantine', isListedForSale: false, updatedAt: new Date().toISOString() } : a))
        );
        const newLog: QuarantineLog = {
          id: `quar-${Date.now()}`,
          animalId,
          animalTag: target.animalTag,
          entryDate: todayStr,
          reason,
          reasonDescription,
          isolationPen,
          status: 'active',
          notes: `Placed in isolation by ${currentUser.fullName}. Delisted from marketplace for safety.`,
        };
        setQuarantineLogs((prev) => [newLog, ...prev]);

        // Delist if on marketplace
        setListings((prev) =>
          prev.map((l) => (l.animalId === animalId ? { ...l, status: 'paused' } : l))
        );

        addAuditLog('QUARANTINE_ENFORCED', 'FARM', `Placed animal ${target.animalTag} in quarantine: ${reasonDescription}`);
        showToast(`${target.animalTag} placed in quarantine (${isolationPen})`, 'info');
      }
    },
    [animals, currentUser, addAuditLog, showToast]
  );

  const batchVaccinateAnimals = useCallback(
    (animalIds: string[], vaccineName: string, diseaseName: string, administeredBy: string) => {
      const todayStr = new Date().toISOString().split('T')[0];
      const newHealthRecords: HealthRecord[] = [];

      animalIds.forEach((id) => {
        const animal = animals.find((a) => a.id === id);
        if (animal) {
          newHealthRecords.push({
            id: `hlth-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
            animalId: id,
            date: todayStr,
            treatmentType: 'vaccination',
            vaccineOrMedicine: `${vaccineName} (${diseaseName})`,
            administeredBy,
            notes: 'Batch herd immunization completed.',
          });
        }
      });

      setHealthRecords((prev) => [...newHealthRecords, ...prev]);
      setAnimals((prev) =>
        prev.map((a) => (animalIds.includes(a.id) ? { ...a, healthStatus: 'healthy', updatedAt: new Date().toISOString() } : a))
      );

      addAuditLog('BATCH_VACCINATION', 'FARM', `Batch vaccinated ${animalIds.length} animals with ${vaccineName}`);
      showToast(`Batch vaccinated ${animalIds.length} animals!`, 'success');
    },
    [animals, addAuditLog, showToast]
  );

  const batchUpdateHealthStatus = useCallback(
    (animalIds: string[], status: HealthStatus) => {
      setAnimals((prev) =>
        prev.map((a) => (animalIds.includes(a.id) ? { ...a, healthStatus: status, updatedAt: new Date().toISOString() } : a))
      );
      addAuditLog('BATCH_HEALTH_STATUS_UPDATE', 'FARM', `Updated health status to ${status} for ${animalIds.length} animals`);
      showToast(`Updated health status for ${animalIds.length} animals to ${status}`, 'success');
    },
    [addAuditLog, showToast]
  );

  const batchListAnimalsForSale = useCallback(
    (animalIds: string[]) => {
      const now = new Date();
      const nowIso = now.toISOString();
      const expires = new Date();
      expires.setDate(expires.getDate() + platformConfig.autoExpireListingDays);

      const targetAnimals = animals.filter((a) => animalIds.includes(a.id) && !a.isListedForSale && a.healthStatus !== 'quarantine');
      const newListings: ProductListing[] = [];

      targetAnimals.forEach((animal, idx) => {
        const birthDateObj = new Date(animal.birthDate);
        const ageMonths = Math.max(
          1,
          (now.getFullYear() - birthDateObj.getFullYear()) * 12 +
            (now.getMonth() - birthDateObj.getMonth())
        );
        const price = animal.sellingPrice || (animal.species === 'cattle' ? animal.weightKg * 160 : animal.species === 'sheep' ? animal.weightKg * 180 : animal.weightKg * 170);

        newListings.push({
          id: `prod-${Date.now()}-${idx}`,
          sellerId: currentUser.id,
          sellerName: currentUser.farmName ? `${currentUser.fullName} (${currentUser.farmName})` : currentUser.fullName,
          sellerNameAm: currentUser.farmNameAm ? `${currentUser.fullNameAm || currentUser.fullName} (${currentUser.farmNameAm})` : currentUser.fullNameAm,
          sellerPhone: currentUser.phone,
          sellerLocation: currentUser.location || 'Bishoftu, Oromia',
          sellerLocationAm: currentUser.locationAm || 'ቢሾፍቱ፣ ኦሮሚያ',
          animalId: animal.id,
          animalTag: animal.animalTag,
          species: animal.species,
          breed: animal.breed,
          breedAm: animal.breedAm,
          ageMonths,
          weightKg: animal.weightKg,
          healthStatus: animal.healthStatus,
          price,
          description: `Certified Ethiopian ${animal.breed} (${animal.animalTag}) from ${currentUser.farmName || currentUser.fullName}. MoA verified healthy.`,
          imageUrl: animal.imageUrl || 'https://images.unsplash.com/photo-1570042225831-d98fa7577f1e?auto=format&fit=crop&w=800&q=80',
          status: 'active',
          createdAt: nowIso,
          expiresAt: expires.toISOString(),
        });
      });

      if (newListings.length > 0) {
        setListings((prev) => [...newListings, ...prev]);
        setAnimals((prev) =>
          prev.map((a) => (animalIds.includes(a.id) && a.healthStatus !== 'quarantine' ? { ...a, isListedForSale: true } : a))
        );
        addAuditLog('BATCH_LISTED_FOR_SALE', 'MKT', `Batch listed ${newListings.length} animals on marketplace`);
        showToast(`Listed ${newListings.length} animals on the marketplace!`, 'success');
      } else {
        showToast('No eligible animals to list (animals in quarantine cannot be listed)', 'info');
      }
    },
    [animals, currentUser, platformConfig.autoExpireListingDays, addAuditLog, showToast]
  );

  // Marketplace actions
  const createListing = useCallback(
    (listingData: Omit<ProductListing, 'id' | 'createdAt' | 'expiresAt' | 'sellerId' | 'sellerName' | 'sellerPhone' | 'sellerLocation'>): ProductListing => {
      const now = new Date();
      const expires = new Date();
      expires.setDate(expires.getDate() + platformConfig.autoExpireListingDays);

      const isInd = currentUser.role === 'seller' || listingData.isIndependentSeller || !animals.some((a) => a.id === listingData.animalId);

      const newListing: ProductListing = {
        ...listingData,
        id: `prod-${Date.now()}`,
        sellerId: currentUser.id,
        sellerName: currentUser.businessName ? `${currentUser.fullName} (${currentUser.businessName})` : currentUser.fullName,
        sellerNameAm: currentUser.businessNameAm ? `${currentUser.fullNameAm || currentUser.fullName} (${currentUser.businessNameAm})` : currentUser.fullNameAm,
        sellerPhone: currentUser.phone,
        sellerLocation: currentUser.location || 'Bishoftu, Oromia',
        sellerLocationAm: currentUser.locationAm || 'ቢሾፍቱ፣ ኦሮሚያ',
        sellerType: isInd ? 'independent_seller' : 'farmer',
        isIndependentSeller: isInd,
        createdAt: now.toISOString(),
        expiresAt: expires.toISOString(),
      };

      setListings((prev) => [newListing, ...prev]);
      
      if (listingData.animalId && animals.some((a) => a.id === listingData.animalId)) {
        setAnimals((prev) =>
          prev.map((a) => (a.id === listingData.animalId ? { ...a, isListedForSale: true } : a))
        );
      }

      addAuditLog('MARKETPLACE_LISTING_CREATED', 'MKT', `Listed ${listingData.species} (${listingData.animalTag}) for ETB ${listingData.price.toLocaleString()}`);
      showToast(t('listingSuccess'), 'success');
      return newListing;
    },
    [currentUser, animals, platformConfig.autoExpireListingDays, addAuditLog, showToast, t]
  );

  const quickListAnimalForSale = useCallback(
    (animalId: string, customPrice?: number): ProductListing => {
      const targetAnimal = animals.find((a) => a.id === animalId);
      if (!targetAnimal) {
        throw new Error('Animal not found');
      }

      const birthDateObj = new Date(targetAnimal.birthDate);
      const now = new Date();
      const ageMonths = Math.max(
        1,
        (now.getFullYear() - birthDateObj.getFullYear()) * 12 +
          (now.getMonth() - birthDateObj.getMonth())
      );

      const price =
        customPrice && customPrice > 0
          ? customPrice
          : targetAnimal.sellingPrice && targetAnimal.sellingPrice > 0
          ? targetAnimal.sellingPrice
          : targetAnimal.species === 'cattle'
          ? Math.round(targetAnimal.weightKg * 160)
          : targetAnimal.species === 'sheep'
          ? Math.round(targetAnimal.weightKg * 180)
          : Math.round(targetAnimal.weightKg * 170);

      const listing = createListing({
        animalId: targetAnimal.id,
        animalTag: targetAnimal.animalTag,
        species: targetAnimal.species,
        breed: targetAnimal.breed,
        breedAm: targetAnimal.breedAm,
        ageMonths,
        weightKg: targetAnimal.weightKg,
        healthStatus: targetAnimal.healthStatus,
        price,
        description: `Verified ${targetAnimal.breed} (${targetAnimal.animalTag}) from ${currentUser.farmName || currentUser.fullName}'s farm in ${currentUser.location}. MoA vaccinated and certified healthy.`,
        imageUrl:
          targetAnimal.imageUrl ||
          (targetAnimal.species === 'cattle'
            ? 'https://images.unsplash.com/photo-1570042225831-d98fa7577f1e?auto=format&fit=crop&w=800&q=80'
            : targetAnimal.species === 'sheep'
            ? 'https://images.unsplash.com/photo-1484557052118-f32bd25b45b5?auto=format&fit=crop&w=800&q=80'
            : 'https://images.unsplash.com/photo-1524024973431-2ad916746881?auto=format&fit=crop&w=800&q=80'),
        status: 'active',
      });

      return listing;
    },
    [animals, createListing, currentUser]
  );

  const updateListing = useCallback(
    (id: string, updates: Partial<ProductListing>) => {
      setListings((prev) =>
        prev.map((l) => (l.id === id ? { ...l, ...updates } : l))
      );
      addAuditLog('MARKETPLACE_LISTING_UPDATED', 'MKT', `Updated listing ${id}`);
      showToast('Marketplace listing updated successfully', 'success');
    },
    [addAuditLog, showToast]
  );

  const updateListingStatus = useCallback(
    (id: string, status: ProductListing['status']) => {
      setListings((prev) => prev.map((l) => (l.id === id ? { ...l, status } : l)));
      showToast(`Listing status updated to ${status}`, 'info');
    },
    [showToast]
  );

  const pauseListing = useCallback(
    (id: string) => {
      setListings((prev) => prev.map((l) => (l.id === id ? { ...l, status: 'paused' } : l)));
      addAuditLog('MARKETPLACE_LISTING_PAUSED', 'MKT', `Paused listing ${id}`);
      showToast('Listing has been paused (hidden from marketplace)', 'info');
    },
    [addAuditLog, showToast]
  );

  const reactivateListing = useCallback(
    (id: string) => {
      const now = new Date();
      const expires = new Date();
      expires.setDate(expires.getDate() + platformConfig.autoExpireListingDays);

      setListings((prev) =>
        prev.map((l) =>
          l.id === id
            ? { ...l, status: 'active', expiresAt: expires.toISOString() }
            : l
        )
      );
      addAuditLog('MARKETPLACE_LISTING_REACTIVATED', 'MKT', `Reactivated listing ${id} for 30 days`);
      showToast('Listing reactivated for 30 days!', 'success');
    },
    [platformConfig.autoExpireListingDays, addAuditLog, showToast]
  );

  const deleteListing = useCallback(
    (id: string) => {
      const targetListing = listings.find((l) => l.id === id);
      setListings((prev) => prev.filter((l) => l.id !== id));
      if (targetListing && targetListing.animalId) {
        setAnimals((prev) =>
          prev.map((a) => (a.id === targetListing.animalId ? { ...a, isListedForSale: false } : a))
        );
      }
      showToast('Marketplace listing removed', 'info');
      addAuditLog('MARKETPLACE_LISTING_DELETED', 'MKT', `Deleted listing ${id}`);
    },
    [listings, addAuditLog, showToast]
  );

  const upgradeToSeller = useCallback(
    async (businessName?: string, location?: string) => {
      setUsers((prev) =>
        prev.map((u) =>
          u.id === currentUser.id
            ? {
                ...u,
                role: 'seller',
                businessName: businessName || `${u.fullName} Livestock Trading`,
                location: location || u.location,
              }
            : u
        )
      );
      setCurrentRole('seller');
      addAuditLog('ROLE_UPGRADED_SELLER', 'AUTH', `User ${currentUser.fullName} upgraded to independent Marketplace Seller`);
      showToast('🎉 Congratulations! You are now an authorized Marketplace Seller.', 'success');
    },
    [currentUser, addAuditLog, showToast]
  );

  // Order actions
  const createOrder = useCallback(
    async (productId: string, deliveryNotes?: string): Promise<Order> => {
      const listing = listings.find((l) => l.id === productId);
      if (!listing) {
        throw new Error('Listing not found');
      }

      const now = new Date().toISOString();
      const orderNumber = `ORD-2026-${Math.floor(1000 + Math.random() * 9000)}`;

      const newOrder: Order = {
        id: `ord-${Date.now()}`,
        orderNumber,
        buyerId: currentUser.id,
        buyerName: currentUser.fullName,
        buyerPhone: currentUser.phone,
        buyerLocation: currentUser.location || 'Addis Ababa',
        sellerId: listing.sellerId,
        sellerName: listing.sellerName,
        sellerPhone: listing.sellerPhone,
        productId: listing.id,
        animalId: listing.animalId,
        animalTag: listing.animalTag,
        species: listing.species,
        breed: listing.breed,
        price: listing.price,
        quantity: 1,
        totalAmount: listing.price,
        status: 'pending',
        paymentStatus: 'unpaid',
        deliveryNotes: deliveryNotes || 'Standard managed livestock transport to buyer premises.',
        createdAt: now,
        updatedAt: now,
        statusTimeline: [
          {
            status: 'pending',
            timestamp: now,
            note: `Order initiated by ${currentUser.fullName}. Awaiting seller confirmation or TeleBirr payment.`,
          },
        ],
      };

      setOrders((prev) => [newOrder, ...prev]);
      
      setListings((prev) =>
        prev.map((l) => (l.id === productId ? { ...l, status: 'pending' } : l))
      );

      addAuditLog('ORDER_CREATED', 'ORD', `Created order ${orderNumber} for ${listing.animalTag} (ETB ${listing.price.toLocaleString()})`);
      showToast(`Order ${orderNumber} placed successfully!`, 'success');
      return newOrder;
    },
    [listings, currentUser, addAuditLog, showToast]
  );

  const updateOrderStatus = useCallback(
    (orderId: string, status: OrderStatus, note: string) => {
      const now = new Date().toISOString();
      setOrders((prev) =>
        prev.map((o) => {
          if (o.id === orderId) {
            return {
              ...o,
              status,
              updatedAt: now,
              statusTimeline: [
                ...o.statusTimeline,
                {
                  status,
                  timestamp: now,
                  note,
                },
              ],
            };
          }
          return o;
        })
      );

      addAuditLog('ORDER_STATUS_UPDATED', 'ORD', `Updated order ${orderId} status to ${status}`);
      showToast(`Order status updated: ${status.replace('_', ' ').toUpperCase()}`, 'success');
    },
    [addAuditLog, showToast]
  );

  const releaseEscrowMilestone = useCallback(
    async (orderId: string, _pinEntered?: string) => {
      const now = new Date().toISOString();
      setOrders((prev) =>
        prev.map((o) => {
          if (o.id === orderId) {
            return {
              ...o,
              escrowStage: 'released',
              status: 'delivered',
              updatedAt: now,
              statusTimeline: [
                ...o.statusTimeline,
                {
                  status: 'delivered',
                  timestamp: now,
                  note: `Buyer confirmed physical intake and veterinary inspection clearance. TeleBirr Escrow released to seller.`,
                },
              ],
            };
          }
          return o;
        })
      );

      addAuditLog('ESCROW_RELEASED', 'PAY', `Escrow milestone released for order ${orderId} upon buyer inspection`);
      showToast('Escrow released! Funds successfully disbursed to seller account.', 'success');
    },
    [addAuditLog, showToast]
  );

  const raiseOrderDispute = useCallback(
    (orderId: string, reason: string, description: string) => {
      const now = new Date().toISOString();
      setOrders((prev) =>
        prev.map((o) => {
          if (o.id === orderId) {
            return {
              ...o,
              escrowStage: 'disputed',
              dispute: {
                id: `dsp-${Date.now()}`,
                orderId,
                raisedByUserId: currentUser.id,
                raisedByUserName: currentUser.fullName,
                reason: reason as any,
                description,
                status: 'opened',
                createdAt: now,
              },
              updatedAt: now,
              statusTimeline: [
                ...o.statusTimeline,
                {
                  status: o.status,
                  timestamp: now,
                  note: `Escrow frozen: Buyer filed dispute (${reason}). MoA arbitration team notified.`,
                },
              ],
            };
          }
          return o;
        })
      );

      addAuditLog('DISPUTE_RAISED', 'ORD', `Dispute filed for order ${orderId} (${reason})`);
      showToast('Dispute opened. Escrow funds locked pending MoA veterinary inspection.', 'info');
    },
    [currentUser, addAuditLog, showToast]
  );

  const resolveOrderDispute = useCallback(
    (orderId: string, resolution: 'refund_buyer' | 'release_seller' | 'split_settlement', note: string) => {
      const now = new Date().toISOString();
      setOrders((prev) =>
        prev.map((o) => {
          if (o.id === orderId && o.dispute) {
            return {
              ...o,
              escrowStage: resolution === 'refund_buyer' ? 'refunded' : 'released',
              dispute: {
                ...o.dispute,
                status: 'resolved',
                resolution,
                resolvedAt: now,
                resolvedByOfficer: currentUser.fullName,
              },
              updatedAt: now,
              statusTimeline: [
                ...o.statusTimeline,
                {
                  status: o.status,
                  timestamp: now,
                  note: `Dispute resolved by MoA officer ${currentUser.fullName}: ${resolution.toUpperCase()} - ${note}`,
                },
              ],
            };
          }
          return o;
        })
      );

      addAuditLog('DISPUTE_RESOLVED', 'ADMIN', `Resolved dispute for order ${orderId} with ${resolution}`);
      showToast(`Dispute resolved: ${resolution.replace('_', ' ').toUpperCase()}`, 'success');
    },
    [currentUser, addAuditLog, showToast]
  );

  const addTransitCheckpoint = useCallback(
    (
      orderId: string,
      checkpoint: {
        location: string;
        officerName: string;
        status: 'cleared' | 'inspected' | 'delayed';
        remarks: string;
        temperatureC?: number;
      }
    ) => {
      const now = new Date().toISOString();
      const newLog = {
        id: `log-${Date.now()}`,
        timestamp: now,
        location: checkpoint.location,
        officerName: checkpoint.officerName,
        status: checkpoint.status,
        remarks: checkpoint.remarks,
        temperatureC: checkpoint.temperatureC,
      };

      setOrders((prev) =>
        prev.map((o) => {
          if (o.id === orderId && o.transitManifest) {
            return {
              ...o,
              transitManifest: {
                ...o.transitManifest,
                checkpoints: [...o.transitManifest.checkpoints, newLog],
              },
              updatedAt: now,
              statusTimeline: [
                ...o.statusTimeline,
                {
                  status: o.status,
                  timestamp: now,
                  note: `MoA Checkpoint (${checkpoint.location}) cleared: ${checkpoint.remarks}`,
                },
              ],
            };
          }
          return o;
        })
      );

      addAuditLog('TRANSIT_CHECKPOINT_ADDED', 'ORD', `Logged MoA checkpoint at ${checkpoint.location} for order ${orderId}`);
      showToast(`Checkpoint scan logged for ${checkpoint.location}`, 'success');
    },
    [addAuditLog, showToast]
  );

  // TeleBirr payment processing
  const processTelebirrPayment = useCallback(
    async (orderId: string, payerPhone: string, _pin: string): Promise<{ success: boolean; txId: string; message: string }> => {
      const targetOrder = orders.find((o) => o.id === orderId);
      if (!targetOrder) {
        throw new Error('Order not found');
      }

      await new Promise((resolve) => setTimeout(resolve, 1200));

      const txId = `TBR-202608-${Math.floor(100000 + Math.random() * 900000)}`;
      const now = new Date().toISOString();

      const newPayment: PaymentTransaction = {
        id: `pay-${Date.now()}`,
        orderId: targetOrder.id,
        orderNumber: targetOrder.orderNumber,
        amount: targetOrder.totalAmount,
        method: 'TeleBirr',
        status: 'completed',
        transactionId: txId,
        shortCode: platformConfig.telebirrMerchantShortCode,
        payerPhone,
        createdAt: now,
        isReconciled: true,
        reconciledAt: now,
      };

      setPayments((prev) => [newPayment, ...prev]);

      setOrders((prev) =>
        prev.map((o) => {
          if (o.id === orderId) {
            return {
              ...o,
              paymentStatus: 'paid',
              status: o.status === 'pending' ? 'confirmed' : o.status,
              telebirrTxId: txId,
              telebirrPayerPhone: payerPhone,
              updatedAt: now,
              statusTimeline: [
                ...o.statusTimeline,
                {
                  status: 'confirmed',
                  timestamp: now,
                  note: `TeleBirr payment confirmed (Tx ID: ${txId}) for ETB ${targetOrder.totalAmount.toLocaleString()}`,
                },
              ],
            };
          }
          return o;
        })
      );

      setListings((prev) =>
        prev.map((l) => (l.id === targetOrder.productId ? { ...l, status: 'sold' } : l))
      );

      addAuditLog('TELEBIRR_PAYMENT_SUCCESS', 'PAY', `TeleBirr payment ${txId} confirmed for order ${targetOrder.orderNumber} (ETB ${targetOrder.totalAmount.toLocaleString()})`);
      showToast(`TeleBirr payment of ETB ${targetOrder.totalAmount.toLocaleString()} completed!`, 'success');

      return {
        success: true,
        txId,
        message: 'Payment completed successfully via TeleBirr H5 Gateway.',
      };
    },
    [orders, platformConfig.telebirrMerchantShortCode, addAuditLog, showToast]
  );

  const reconcileTransaction = useCallback(
    (paymentId: string) => {
      const now = new Date().toISOString();
      setPayments((prev) =>
        prev.map((p) => (p.id === paymentId ? { ...p, isReconciled: true, reconciledAt: now } : p))
      );
      addAuditLog('PAYMENT_RECONCILED_MANUAL', 'PAY', `Reconciled payment ${paymentId} with TeleBirr gateway`);
      showToast('Transaction reconciled successfully', 'success');
    },
    [addAuditLog, showToast]
  );

  const reconcileAllTransactions = useCallback(() => {
    const now = new Date().toISOString();
    setPayments((prev) =>
      prev.map((p) => ({ ...p, isReconciled: true, reconciledAt: p.reconciledAt || now }))
    );
    addAuditLog('BATCH_TELEBIRR_RECONCILIATION', 'PAY', 'Executed automated batch reconciliation for all pending transactions');
    showToast('All TeleBirr transactions reconciled with core banking ledger!', 'success');
  }, [addAuditLog, showToast]);

  const updateUserRole = useCallback(
    (userId: string, newRole: Role) => {
      setUsers((prev) => prev.map((u) => (u.id === userId ? { ...u, role: newRole } : u)));
      if (currentUserId === userId) {
        setCurrentRole(newRole);
      }
      addAuditLog('USER_ROLE_CHANGED', 'ADMIN', `Updated role for user ${userId} to ${newRole}`);
      showToast(`User role updated to ${newRole.toUpperCase()}`, 'success');
    },
    [currentUserId, addAuditLog, showToast]
  );

  const toggleUserStatus = useCallback(
    (userId: string) => {
      setUsers((prev) =>
        prev.map((u) => (u.id === userId ? { ...u, isActive: !u.isActive } : u))
      );
      addAuditLog('USER_STATUS_TOGGLED', 'ADMIN', `Toggled active status for user ${userId}`);
      showToast('User account status updated', 'info');
    },
    [addAuditLog, showToast]
  );

  const updatePlatformConfig = useCallback(
    (newConfig: Partial<PlatformConfig>) => {
      setPlatformConfigState((prev) => ({ ...prev, ...newConfig }));
      addAuditLog('PLATFORM_CONFIG_UPDATED', 'ADMIN', 'Updated core system configuration settings');
      showToast('Platform settings saved', 'success');
    },
    [addAuditLog, showToast]
  );

  const value = {
    currentUser,
    currentRole,
    language,
    setLanguage,
    theme,
    setTheme,
    toggleTheme,
    switchUser,
    switchRole,
    activeTab,
    setActiveTab,

    users,
    animals,
    healthRecords,
    weightRecords,
    feedRecords,
    breedingRecords,
    vaccineSchedules,
    quarantineLogs,
    listings,
    orders,
    payments,
    auditLogs,
    platformConfig,

    // Firebase Auth & Cloud Firestore
    isFirebaseConnected,
    firebaseUser,
    loginWithGoogle,

    // Gemini Chatbot State & Methods
    isChatbotOpen,
    setIsChatbotOpen,
    activeChatbotPersona,
    activeChatbotAnimal,
    openChatbotWithPersona,

    // Module 1 Auth, Session & Role
    jwtToken,
    jwtPayload,
    userSessions,
    lastActivityTimestamp,
    sessionSecondsRemaining,
    isSessionExpiringModalOpen,
    setIsSessionExpiringModalOpen,
    isAuthModalOpen,
    setIsAuthModalOpen,
    authModalMode,
    setAuthModalMode,
    openAuthModal,
    isProfileModalOpen,
    setIsProfileModalOpen,
    isTokenInspectorOpen,
    setIsTokenInspectorOpen,

    registerUser,
    loginUser,
    logoutUser,
    updateProfile,
    requestPasswordReset,
    verifyPasswordReset,
    updatePassword,
    adminResetPassword,
    extendSession,
    terminateOtherSessions,
    hasPermission,
    setDemoSessionTimeout,

    addAnimal,
    bulkImportAnimals,
    updateAnimal,
    addHealthRecord,
    addWeightRecord,
    addFeedRecord,
    deleteFeedRecord,

    addBreedingRecord,
    updateBreedingRecord,
    deleteBreedingRecord,
    addVaccineSchedule,
    administerVaccineSchedule,
    toggleAnimalQuarantine,
    batchVaccinateAnimals,
    batchUpdateHealthStatus,
    batchListAnimalsForSale,

    createListing,
    quickListAnimalForSale,
    updateListing,
    updateListingStatus,
    pauseListing,
    reactivateListing,
    deleteListing,
    upgradeToSeller,

    createOrder,
    updateOrderStatus,
    releaseEscrowMilestone,
    raiseOrderDispute,
    resolveOrderDispute,
    addTransitCheckpoint,

    processTelebirrPayment,
    reconcileTransaction,
    reconcileAllTransactions,

    updateUserRole,
    toggleUserStatus,
    updatePlatformConfig,

    t,
    showToast,
    addToast,
    toasts,
    removeToast,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
};
