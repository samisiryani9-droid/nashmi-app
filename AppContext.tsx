import AsyncStorage from "@react-native-async-storage/async-storage";
import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";

import {
  DEFAULT_PRICING,
  EngineType,
  JordanPlace,
  PaymentMethod,
  PricingConfig,
  ServiceLevel,
  VehicleType,
  calculateFare,
  haversineKm,
} from "@/constants/jordan";
import { Lang, TKey, translate } from "@/constants/i18n";

// ---------- Types ----------

export type Role = "customer" | "captain" | "admin";

export type User = {
  id: string;
  role: Role;
  phone: string;
  name: string;
  createdAt: number;
};

type CustomerAccount = {
  id: string;
  fullName: string;
  phone: string;
  password: string;
  createdAt: number;
};

type CaptainAccount = {
  id: string;
  fullName: string;
  phone: string;
  password: string;
  createdAt: number;
};

export type Driver = {
  id: string;
  phone: string;
  fullName: string;
  nationalId: string;
  personalPhoto?: string;
  licenseFront?: string;
  licenseBack?: string;
  criminalRecord?: string;
  vehicleRegistration?: string;
  vehiclePhotos: string[];
  plateNumber: string;
  vehicleType: VehicleType;
  engineType: EngineType;
  cliqNumber: string;
  status: "pending" | "approved" | "rejected" | "suspended";
  isOnline: boolean;
  rating: number;
  totalTrips: number;
  earnings: { today: number; week: number; month: number; total: number };
  location?: { lat: number; lng: number };
  createdAt: number;
};

export type LatLng = { lat: number; lng: number };

export type TripStatus =
  | "idle"
  | "searching"
  | "accepted"
  | "arrived"
  | "in_progress"
  | "completed"
  | "cancelled";

export type Trip = {
  id: string;
  customerId: string;
  customerName: string;
  customerPhone: string;
  driverId?: string;
  driverName?: string;
  driverPhone?: string;
  driverPlate?: string;
  driverVehicleType?: VehicleType;
  driverEngineType?: EngineType;
  pickup: { place: JordanPlace | null; coords: LatLng };
  destination: { place: JordanPlace | null; coords: LatLng };
  vehicleType: VehicleType;
  serviceLevel: ServiceLevel;
  passengers: number;
  estimatedDistanceKm: number;
  estimatedDurationMin: number;
  estimatedFare: number;
  finalFare?: number;
  status: TripStatus;
  paymentMethod?: PaymentMethod;
  promoApplied?: { code: string; discountPercent: number };
  startedAt?: number;
  completedAt?: number;
  createdAt: number;
};

export type WalletTx = {
  id: string;
  type: "topup" | "trip" | "promo";
  amount: number;
  description: string;
  createdAt: number;
};

export type Promo = {
  id: string;
  code: string;
  discountPercent: number;
  active: boolean;
};

export type AdminNotification = {
  id: string;
  message: string;
  createdAt: number;
};

// ---------- Storage helpers ----------

const STORAGE_KEY = "nashmi:state:v1";
const CUSTOMER_ACCOUNTS_KEY = "nashmi:customer-accounts:v1";
const CAPTAIN_ACCOUNTS_KEY = "nashmi:captain-accounts:v1";

type PersistedState = {
  lang: Lang;
  user: User | null;
  walletBalance: number;
  walletTx: WalletTx[];
  drivers: Driver[];
  trips: Trip[];
  pricing: PricingConfig;
  promos: Promo[];
  notifications: AdminNotification[];
  driverProfileId: string | null;
};

const DEFAULT_STATE: PersistedState = {
  lang: "ar",
  user: null,
  walletBalance: 0,
  walletTx: [],
  drivers: [
    {
      id: "drv-seed-1",
      phone: "0790000001",
      fullName: "أحمد العلي",
      nationalId: "9991234567",
      vehiclePhotos: [],
      plateNumber: "12-34567",
      vehicleType: "sedan",
      engineType: "hybrid",
      cliqNumber: "0790000001",
      status: "approved",
      isOnline: true,
      rating: 4.9,
      totalTrips: 412,
      earnings: { today: 28.5, week: 184.2, month: 745.8, total: 8421.6 },
      location: { lat: 31.962, lng: 35.91 },
      createdAt: Date.now() - 1000 * 60 * 60 * 24 * 90,
    },
    {
      id: "drv-seed-2",
      phone: "0790000002",
      fullName: "محمد الزعبي",
      nationalId: "9991234568",
      vehiclePhotos: [],
      plateNumber: "23-45678",
      vehicleType: "suv",
      engineType: "gasoline",
      cliqNumber: "0790000002",
      status: "approved",
      isOnline: true,
      rating: 4.8,
      totalTrips: 256,
      earnings: { today: 19.0, week: 122.0, month: 510.0, total: 5210.0 },
      location: { lat: 31.945, lng: 35.92 },
      createdAt: Date.now() - 1000 * 60 * 60 * 24 * 60,
    },
    {
      id: "drv-seed-3",
      phone: "0790000003",
      fullName: "خالد المومني",
      nationalId: "9991234569",
      vehiclePhotos: [],
      plateNumber: "34-56789",
      vehicleType: "luxury",
      engineType: "electric",
      cliqNumber: "0790000003",
      status: "approved",
      isOnline: true,
      rating: 5.0,
      totalTrips: 188,
      earnings: { today: 64.5, week: 421.0, month: 1820.0, total: 12450.0 },
      location: { lat: 31.97, lng: 35.89 },
      createdAt: Date.now() - 1000 * 60 * 60 * 24 * 120,
    },
    {
      id: "drv-seed-4",
      phone: "0790000004",
      fullName: "سامي الحوراني",
      nationalId: "9991234570",
      vehiclePhotos: [],
      plateNumber: "45-67890",
      vehicleType: "van",
      engineType: "gasoline",
      cliqNumber: "0790000004",
      status: "pending",
      isOnline: false,
      rating: 0,
      totalTrips: 0,
      earnings: { today: 0, week: 0, month: 0, total: 0 },
      createdAt: Date.now() - 1000 * 60 * 60 * 5,
    },
  ],
  trips: [],
  pricing: DEFAULT_PRICING,
  promos: [
    { id: "p1", code: "NASHMI10", discountPercent: 10, active: true },
    { id: "p2", code: "GOLD20", discountPercent: 20, active: true },
  ],
  notifications: [],
  driverProfileId: null,
};

// ---------- Context shape ----------

type AppContextValue = {
  lang: Lang;
  setLang: (l: Lang) => void;
  isRtl: boolean;
  t: (k: TKey) => string;
  user: User | null;
  loginWithPhone: (phone: string, role: Role, name?: string) => User;
  logout: () => void;
  walletBalance: number;
  walletTx: WalletTx[];
  topUp: (amount: number) => void;
  applyPromo: (code: string) => Promo | null;
  payFromWallet: (amount: number, description: string) => boolean;
  drivers: Driver[];
  myDriver: Driver | null;
  upsertMyDriver: (patch: Partial<Driver>) => Driver;
  setDriverStatus: (
    id: string,
    status: Driver["status"],
  ) => void;
  setMyOnline: (online: boolean) => void;
  trips: Trip[];
  activeTrip: Trip | null;
  pendingRequestForCaptain: Trip | null;
  createTrip: (
    args: Omit<
      Trip,
      | "id"
      | "createdAt"
      | "status"
      | "estimatedFare"
      | "estimatedDistanceKm"
      | "estimatedDurationMin"
      | "customerId"
      | "customerName"
      | "customerPhone"
    > & {
      customerId?: string;
      customerName?: string;
      customerPhone?: string;
    },
  ) => Trip;
  acceptTrip: (tripId: string, driverId: string) => void;
  rejectTrip: (tripId: string) => void;
  driverArrived: (tripId: string) => void;
  startTrip: (tripId: string) => void;
  endTrip: (tripId: string, finalFare: number) => void;
  cancelTrip: (tripId: string) => void;
  setPaymentMethod: (tripId: string, method: PaymentMethod) => void;
  pricing: PricingConfig;
  setPricing: (p: PricingConfig) => void;
  promos: Promo[];
  addPromo: (p: Omit<Promo, "id">) => void;
  removePromo: (id: string) => void;
  notifications: AdminNotification[];
  sendNotification: (msg: string) => void;
  customerAccounts: CustomerAccount[];
  registerCustomerAccount: (fullName: string, phone: string, password: string) => { success: boolean; message?: string };
  loginCustomerAccount: (phone: string, password: string) => { success: boolean; message?: string };
  captainAccounts: CaptainAccount[];
  registerCaptainAccount: (fullName: string, phone: string, password: string) => { success: boolean; message?: string };
  loginCaptainAccount: (phone: string, password: string) => { success: boolean; message?: string };
};

const AppContext = createContext<AppContextValue | null>(null);

export function useApp(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error("useApp must be used inside AppProvider");
  return ctx;
}

export function useT(): (k: TKey) => string {
  const { t } = useApp();
  return t;
}

function uid(prefix: string): string {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

function normalizePhone(phone: string): string {
  return phone.replace(/[\s-]/g, "");
}

function isJordanPhone(phone: string): boolean {
  return /^07[789]\d{7}$/.test(normalizePhone(phone));
}

function isValidCustomerName(name: string): boolean {
  const words = name.trim().split(/\s+/).filter(Boolean);
  return words.length >= 1 && words.length <= 3;
}

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<PersistedState>(DEFAULT_STATE);
  const [customerAccounts, setCustomerAccounts] = useState<CustomerAccount[]>([]);
  const [captainAccounts, setCaptainAccounts] = useState<CaptainAccount[]>([]);
  const [hydrated, setHydrated] = useState(false);
  const tickRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    (async () => {
      try {
        const raw = await AsyncStorage.getItem(STORAGE_KEY);
        if (raw) {
          const parsed = JSON.parse(raw) as PersistedState;
          setState({ ...DEFAULT_STATE, ...parsed });
        }
        const accountsRaw = await AsyncStorage.getItem(CUSTOMER_ACCOUNTS_KEY);
        if (accountsRaw) {
          setCustomerAccounts(JSON.parse(accountsRaw) as CustomerAccount[]);
        }
        const captainAccountsRaw = await AsyncStorage.getItem(CAPTAIN_ACCOUNTS_KEY);
        if (captainAccountsRaw) {
          setCaptainAccounts(JSON.parse(captainAccountsRaw) as CaptainAccount[]);
        }
      } catch {
      } finally {
        setHydrated(true);
      }
    })();
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(state)).catch(() => {});
  }, [state, hydrated]);

  useEffect(() => {
    if (!hydrated) return;
    AsyncStorage.setItem(CUSTOMER_ACCOUNTS_KEY, JSON.stringify(customerAccounts)).catch(() => {});
  }, [customerAccounts, hydrated]);

  useEffect(() => {
    if (!hydrated) return;
    AsyncStorage.setItem(CAPTAIN_ACCOUNTS_KEY, JSON.stringify(captainAccounts)).catch(() => {});
  }, [captainAccounts, hydrated]);

  useEffect(() => {
    if (tickRef.current) clearInterval(tickRef.current);
    tickRef.current = setInterval(() => {
      setState((prev) => ({ ...prev, trips: prev.trips }));
    }, 1000);
    return () => {
      if (tickRef.current) clearInterval(tickRef.current);
    };
  }, []);

  const setLang = useCallback((l: Lang) => {
    setState((s) => ({ ...s, lang: l }));
  }, []);

  const t = useCallback((k: TKey) => translate(k, state.lang), [state.lang]);

  const loginWithPhone = useCallback(
    (phone: string, role: Role, name?: string): User => {
      const user: User = {
        id: uid("u"),
        role,
        phone,
        name: name ?? (role === "customer" ? "" : role === "captain" ? "" : "Owner"),
        createdAt: Date.now(),
      };
      setState((s) => ({ ...s, user }));
      return user;
    },
    [],
  );

  const logout = useCallback(() => {
    setState((s) => ({ ...s, user: null, driverProfileId: null }));
  }, []);

  const registerCustomerAccount = useCallback((fullName: string, phone: string, password: string) => {
    const cleanedPhone = normalizePhone(phone);
    if (!isValidCustomerName(fullName)) return { success: false, message: translate("nameValidation", state.lang) };
    if (!isJordanPhone(cleanedPhone)) return { success: false, message: translate("jordanPhone", state.lang) };
    if (!password.trim()) return { success: false, message: translate("required", state.lang) };
    const alreadyExists = customerAccounts.some((a) => a.phone === cleanedPhone);
    if (alreadyExists) return { success: false, message: translate("accountExists", state.lang) };
    const newAccount: CustomerAccount = { id: uid("cust"), fullName: fullName.trim(), phone: cleanedPhone, password, createdAt: Date.now() };
    setCustomerAccounts((prev) => [newAccount, ...prev]);
    // log the user in immediately using the known account data (avoids stale-state race)
    const user: User = { id: newAccount.id, role: "customer", phone: cleanedPhone, name: fullName.trim(), createdAt: newAccount.createdAt };
    setState((s) => ({ ...s, user }));
    return { success: true };
  }, [customerAccounts, state.lang]);

  const loginCustomerAccount = useCallback((phone: string, password: string) => {
    const cleanedPhone = normalizePhone(phone);
    const account = customerAccounts.find((a) => a.phone === cleanedPhone);
    if (!account) return { success: false, message: translate("invalidCredentials", state.lang) };
    if (account.password !== password) return { success: false, message: translate("invalidPassword", state.lang) };
    loginWithPhone(account.phone, "customer", account.fullName);
    return { success: true };
  }, [customerAccounts, loginWithPhone, state.lang]);

  const registerCaptainAccount = useCallback((fullName: string, phone: string, password: string) => {
    const cleanedPhone = normalizePhone(phone);
    if (!isValidCustomerName(fullName)) return { success: false, message: translate("nameValidation", state.lang) };
    if (!isJordanPhone(cleanedPhone)) return { success: false, message: translate("jordanPhone", state.lang) };
    if (!password.trim()) return { success: false, message: translate("required", state.lang) };
    const alreadyExists = captainAccounts.some((a) => a.phone === cleanedPhone);
    if (alreadyExists) return { success: false, message: translate("accountExists", state.lang) };
    const newAccount: CaptainAccount = { id: uid("cap"), fullName: fullName.trim(), phone: cleanedPhone, password, createdAt: Date.now() };
    setCaptainAccounts((prev) => [newAccount, ...prev]);
    // log the captain in immediately to avoid stale-state race
    const user: User = { id: newAccount.id, role: "captain", phone: cleanedPhone, name: fullName.trim(), createdAt: newAccount.createdAt };
    setState((s) => ({ ...s, user }));
    return { success: true };
  }, [captainAccounts, state.lang]);

  const loginCaptainAccount = useCallback((phone: string, password: string) => {
    const cleanedPhone = normalizePhone(phone);
    const account = captainAccounts.find((a) => a.phone === cleanedPhone);
    if (!account) return { success: false, message: translate("invalidCredentials", state.lang) };
    if (account.password !== password) return { success: false, message: translate("invalidPassword", state.lang) };
    loginWithPhone(account.phone, "captain", account.fullName);
    return { success: true };
  }, [captainAccounts, loginWithPhone, state.lang]);

  const topUp = useCallback((amount: number) => {
    if (amount <= 0) return;
    setState((s) => ({
      ...s,
      walletBalance: Math.round((s.walletBalance + amount) * 100) / 100,
      walletTx: [
        { id: uid("tx"), type: "topup", amount, description: "Wallet top-up", createdAt: Date.now() },
        ...s.walletTx,
      ],
    }));
  }, []);

  const applyPromo = useCallback((code: string): Promo | null => {
    const promo = state.promos.find((p) => p.code.toLowerCase() === code.toLowerCase() && p.active);
    return promo ?? null;
  }, [state.promos]);

  const payFromWallet = useCallback((amount: number, description: string) => {
    let success = false;
    setState((s) => {
      if (s.walletBalance < amount) return s;
      success = true;
      return {
        ...s,
        walletBalance: Math.round((s.walletBalance - amount) * 100) / 100,
        walletTx: [
          { id: uid("tx"), type: "trip", amount: -amount, description, createdAt: Date.now() },
          ...s.walletTx,
        ],
      };
    });
    return success;
  }, []);

  const myDriver = useMemo(() => {
    if (!state.user || state.user.role !== "captain") return null;
    return (
      state.drivers.find((d) => d.phone === state.user!.phone) ??
      (state.driverProfileId ? state.drivers.find((d) => d.id === state.driverProfileId) ?? null : null)
    );
  }, [state.drivers, state.user, state.driverProfileId]);

  const upsertMyDriver = useCallback((patch: Partial<Driver>): Driver => {
    let result: Driver | null = null;
    setState((s) => {
      if (!s.user) return s;
      const existing = s.drivers.find((d) => d.phone === s.user!.phone);
      if (existing) {
        const updated: Driver = { ...existing, ...patch } as Driver;
        result = updated;
        return { ...s, drivers: s.drivers.map((d) => (d.id === existing.id ? updated : d)), driverProfileId: existing.id };
      }
      const created: Driver = {
        id: uid("drv"),
        phone: s.user.phone,
        fullName: patch.fullName ?? s.user.name ?? "",
        nationalId: patch.nationalId ?? "",
        personalPhoto: patch.personalPhoto,
        licenseFront: patch.licenseFront,
        licenseBack: patch.licenseBack,
        criminalRecord: patch.criminalRecord,
        vehicleRegistration: patch.vehicleRegistration,
        vehiclePhotos: patch.vehiclePhotos ?? [],
        plateNumber: patch.plateNumber ?? "",
        vehicleType: (patch.vehicleType as VehicleType) ?? "sedan",
        engineType: (patch.engineType as EngineType) ?? "gasoline",
        cliqNumber: patch.cliqNumber ?? "",
        status: "pending",
        isOnline: false,
        rating: 0,
        totalTrips: 0,
        earnings: { today: 0, week: 0, month: 0, total: 0 },
        createdAt: Date.now(),
      };
      result = created;
      return { ...s, drivers: [created, ...s.drivers], driverProfileId: created.id };
    });
    return result as unknown as Driver;
  }, []);

  const setDriverStatus = useCallback((id: string, status: Driver["status"]) => {
    setState((s) => ({ ...s, drivers: s.drivers.map((d) => (d.id === id ? { ...d, status } : d)) }));
  }, []);

  const setMyOnline = useCallback((online: boolean) => {
    setState((s) => {
      if (!s.user) return s;
      return { ...s, drivers: s.drivers.map((d) => (d.phone === s.user!.phone ? { ...d, isOnline: online } : d)) };
    });
  }, []);

  const activeTrip = useMemo(() => {
    if (!state.user) return null;
    if (state.user.role === "customer") {
      return state.trips.find((t) => t.customerId === state.user!.id && ["searching", "accepted", "arrived", "in_progress"].includes(t.status)) ?? null;
    }
    if (state.user.role === "captain" && myDriver) {
      return state.trips.find((t) => t.driverId === myDriver.id && ["accepted", "arrived", "in_progress"].includes(t.status)) ?? null;
    }
    return null;
  }, [state.trips, state.user, myDriver]);

  const pendingRequestForCaptain = useMemo(() => {
    if (!state.user || state.user.role !== "captain" || !myDriver) return null;
    if (!myDriver.isOnline) return null;
    return state.trips.find((t) => t.status === "searching" && t.vehicleType === myDriver.vehicleType) ?? null;
  }, [state.trips, state.user, myDriver]);

  const createTrip = useCallback<AppContextValue["createTrip"]>((args) => {
    const distance = haversineKm(args.pickup.coords, args.destination.coords);
    const durationMin = Math.max(5, Math.round((distance / 40) * 60));
    const fare = calculateFare({
      distanceKm: distance,
      trafficMinutes: Math.round(durationMin * 0.15),
      vehicleType: args.vehicleType,
      engineType: "gasoline",
      serviceLevel: args.serviceLevel,
      passengers: args.passengers,
      pricing: state.pricing,
    });
    const trip: Trip = {
      id: uid("trip"),
      customerId: args.customerId ?? state.user?.id ?? uid("c"),
      customerName: args.customerName ?? state.user?.name ?? "Customer",
      customerPhone: args.customerPhone ?? state.user?.phone ?? "",
      pickup: args.pickup,
      destination: args.destination,
      vehicleType: args.vehicleType,
      serviceLevel: args.serviceLevel,
      passengers: args.passengers,
      estimatedDistanceKm: Math.round(distance * 100) / 100,
      estimatedDurationMin: durationMin,
      estimatedFare: fare,
      status: "searching",
      createdAt: Date.now(),
      paymentMethod: args.paymentMethod,
    };
    setState((s) => ({ ...s, trips: [trip, ...s.trips] }));
    return trip;
  }, [state.pricing, state.user]);

  const acceptTrip = useCallback((tripId: string, driverId: string) => {
    setState((s) => {
      const driver = s.drivers.find((d) => d.id === driverId);
      if (!driver) return s;
      return {
        ...s,
        trips: s.trips.map((t) => t.id === tripId ? { ...t, status: "accepted", driverId: driver.id, driverName: driver.fullName, driverPhone: driver.phone, driverPlate: driver.plateNumber, driverVehicleType: driver.vehicleType, driverEngineType: driver.engineType } : t),
      };
    });
  }, []);

  const rejectTrip = useCallback((tripId: string) => {
    setState((s) => ({ ...s, trips: s.trips.filter((t) => t.id !== tripId) }));
  }, []);

  const driverArrived = useCallback((tripId: string) => {
    setState((s) => ({ ...s, trips: s.trips.map((t) => (t.id === tripId ? { ...t, status: "arrived" } : t)) }));
  }, []);

  const startTrip = useCallback((tripId: string) => {
    setState((s) => ({ ...s, trips: s.trips.map((t) => (t.id === tripId ? { ...t, status: "in_progress", startedAt: Date.now() } : t)) }));
  }, []);

  const endTrip = useCallback((tripId: string, finalFare: number) => {
    setState((s) => {
      const trips = s.trips.map((t) => (t.id === tripId ? { ...t, status: "completed" as const, completedAt: Date.now(), finalFare } : t));
      return { ...s, trips };
    });
  }, []);

  const cancelTrip = useCallback((tripId: string) => {
    setState((s) => ({ ...s, trips: s.trips.map((t) => (t.id === tripId ? { ...t, status: "cancelled" } : t)) }));
  }, []);

  const setPaymentMethod = useCallback((tripId: string, method: PaymentMethod) => {
    setState((s) => ({ ...s, trips: s.trips.map((t) => (t.id === tripId ? { ...t, paymentMethod: method } : t)) }));
  }, []);

  const setPricing = useCallback((p: PricingConfig) => {
    setState((s) => ({ ...s, pricing: p }));
  }, []);

  const addPromo = useCallback((p: Omit<Promo, "id">) => {
    setState((s) => ({ ...s, promos: [{ ...p, id: uid("promo") }, ...s.promos] }));
  }, []);

  const removePromo = useCallback((id: string) => {
    setState((s) => ({ ...s, promos: s.promos.filter((p) => p.id !== id) }));
  }, []);

  const sendNotification = useCallback((msg: string) => {
    setState((s) => ({ ...s, notifications: [{ id: uid("n"), message: msg, createdAt: Date.now() }, ...s.notifications] }));
  }, []);

  const value = useMemo<AppContextValue>(() => ({
    lang: state.lang,
    setLang,
    isRtl: state.lang === "ar",
    t,
    user: state.user,
    loginWithPhone,
    logout,
    walletBalance: state.walletBalance,
    walletTx: state.walletTx,
    topUp,
    applyPromo,
    payFromWallet,
    drivers: state.drivers,
    myDriver,
    upsertMyDriver,
    setDriverStatus,
    setMyOnline,
    trips: state.trips,
    activeTrip,
    pendingRequestForCaptain,
    createTrip,
    acceptTrip,
    rejectTrip,
    driverArrived,
    startTrip,
    endTrip,
    cancelTrip,
    setPaymentMethod,
    pricing: state.pricing,
    setPricing,
    promos: state.promos,
    addPromo,
    removePromo,
    notifications: state.notifications,
    sendNotification,
    customerAccounts,
    registerCustomerAccount,
    loginCustomerAccount,
    captainAccounts,
    registerCaptainAccount,
    loginCaptainAccount,
  }), [
    state,
    setLang,
    t,
    loginWithPhone,
    logout,
    topUp,
    applyPromo,
    payFromWallet,
    myDriver,
    upsertMyDriver,
    setDriverStatus,
    setMyOnline,
    activeTrip,
    pendingRequestForCaptain,
    createTrip,
    acceptTrip,
    rejectTrip,
    driverArrived,
    startTrip,
    endTrip,
    cancelTrip,
    setPaymentMethod,
    setPricing,
    addPromo,
    removePromo,
    sendNotification,
    customerAccounts,
    registerCustomerAccount,
    loginCustomerAccount,
    captainAccounts,
    registerCaptainAccount,
    loginCaptainAccount,
  ]);

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}
