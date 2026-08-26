export type Role = 'farmer' | 'seller' | 'buyer' | 'admin';

export type Language = 'en' | 'am';

export type Theme = 'light' | 'dark';

export type Permission =
  | 'MANAGE_HERD'
  | 'VIEW_HERD'
  | 'MANAGE_BREEDING'
  | 'MANAGE_HEALTH'
  | 'CREATE_LISTING'
  | 'BUY_LIVESTOCK'
  | 'RELEASE_ESCROW'
  | 'VIEW_FINANCE'
  | 'MANAGE_USERS'
  | 'VIEW_MOA_REPORTS'
  | 'CONFIGURE_PLATFORM'
  | 'AUDIT_LOGS';

export interface User {
  id: string;
  email: string;
  phone: string;
  fullName: string;
  fullNameAm?: string;
  role: Role;
  location: string;
  locationAm?: string;
  farmName?: string;
  farmNameAm?: string;
  businessName?: string;
  businessNameAm?: string;
  nationalId?: string; // e.g. ET-ID-882190
  tinNumber?: string; // Tax Identification Number e.g. 0049281920
  avatarUrl?: string;
  bio?: string;
  bioAm?: string;
  password?: string;
  twoFactorEnabled?: boolean;
  isActive: boolean;
  createdAt: string;
  lastLogin?: string;
  lastActiveAt?: string;
}

export interface UserSession {
  id: string;
  userId: string;
  device: string;
  browser: string;
  os: string;
  ipAddress: string;
  location: string;
  createdAt: string;
  lastActiveAt: string;
  isCurrentSession: boolean;
}

export interface JwtTokenPayload {
  sub: string; // User ID
  email: string;
  phone: string;
  role: Role;
  name: string;
  iat: number;
  exp: number;
  iss: string;
  permissions: Permission[];
}

export type Species = 'cattle' | 'goat' | 'sheep' | 'dairy';

export type HealthStatus = 'healthy' | 'treatment' | 'quarantine' | 'vaccinated' | 'sold' | 'deceased';

export interface Animal {
  id: string;
  farmId: string;
  ownerId: string;
  animalTag: string; // e.g., ET-DIR-2026-084
  species: Species;
  breed: string;
  breedAm?: string;
  birthDate: string;
  gender: 'male' | 'female';
  weightKg: number;
  healthStatus: HealthStatus;
  notes?: string;
  notesAm?: string;
  imageUrl?: string;
  sellingPrice?: number;
  isListedForSale: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface BreedingRecord {
  id: string;
  damId: string; // female animal ID
  damTag: string;
  sireId?: string; // male animal ID if known
  sireTag?: string; // e.g. "ET-DIR-2026-101 (Boran Sire)"
  breedingType: 'natural' | 'artificial_insemination';
  inseminationDate: string; // YYYY-MM-DD
  pregnancyCheckStatus: 'pending' | 'confirmed_pregnant' | 'not_pregnant' | 'calved_delivered';
  checkDate?: string;
  expectedDueDate: string; // YYYY-MM-DD
  actualDeliveryDate?: string;
  offspringCount?: number;
  offspringTags?: string[];
  notes?: string;
  technicianName?: string;
}

export interface VaccineScheduleItem {
  id: string;
  animalId: string;
  animalTag: string;
  species: Species;
  diseaseName: string;
  diseaseNameAm?: string;
  vaccineName: string;
  scheduledDate: string; // YYYY-MM-DD
  status: 'scheduled' | 'overdue' | 'completed' | 'cancelled';
  completedDate?: string;
  administeredBy?: string;
  batchNumber?: string;
  notes?: string;
}

export interface QuarantineLog {
  id: string;
  animalId: string;
  animalTag: string;
  entryDate: string;
  exitDate?: string;
  reason: 'incoming_stock' | 'disease_symptom' | 'post_surgery' | 'export_clearance' | 'other';
  reasonDescription: string;
  isolationPen: string;
  clearedByVet?: string;
  status: 'active' | 'cleared';
  notes?: string;
}

export interface HealthRecord {
  id: string;
  animalId: string;
  date: string;
  treatmentType: 'vaccination' | 'deworming' | 'routine_check' | 'treatment' | 'antibiotic';
  treatmentTypeAm?: string;
  vaccineOrMedicine: string;
  administeredBy: string;
  notes: string;
  nextDueDate?: string;
}

export interface WeightRecord {
  id: string;
  animalId: string;
  date: string;
  weightKg: number;
  notes?: string;
}

export type FeedType =
  | 'alfalfa'
  | 'teff_straw'
  | 'concentrate'
  | 'mineral_block'
  | 'cottonseed_cake'
  | 'silage'
  | 'green_pasture';

export interface FeedRecord {
  id: string;
  farmId: string;
  animalId?: string;
  animalTag?: string;
  date: string;
  feedType: FeedType;
  feedTypeAm?: string;
  quantityKg: number;
  costEtb: number;
  fedBy: string;
  notes?: string;
}

export interface AuctionBid {
  id: string;
  bidderId: string;
  bidderName: string;
  bidderPhone?: string;
  amountEtb: number;
  timestamp: string;
}

export interface AuctionConfig {
  startingBidEtb: number;
  currentHighestBidEtb: number;
  highestBidderId?: string;
  highestBidderName?: string;
  bidCount: number;
  bidIncrementEtb: number;
  reservePriceEtb?: number;
  auctionEndsAt: string; // ISO timestamp
  isClosed?: boolean;
  bidHistory: AuctionBid[];
}

export interface ProductListing {
  id: string;
  sellerId: string;
  sellerName: string;
  sellerNameAm?: string;
  sellerPhone: string;
  sellerLocation: string;
  sellerLocationAm?: string;
  sellerType?: 'farmer' | 'independent_seller';
  isIndependentSeller?: boolean;
  listingType?: 'fixed_price' | 'live_auction' | 'bulk_batch_consignment';
  batchHeadCount?: number;
  auctionConfig?: AuctionConfig;
  animalId: string;
  animalTag: string;
  species: Species;
  breed: string;
  breedAm?: string;
  ageMonths: number;
  weightKg: number;
  healthStatus: HealthStatus;
  price: number; // in ETB (Ethiopian Birr)
  description: string;
  descriptionAm?: string;
  imageUrl: string;
  images?: string[]; // Up to 5 photos (BR-MKT-005)
  status: 'active' | 'pending' | 'sold' | 'paused' | 'expired';
  createdAt: string;
  expiresAt: string;
}

export type OrderStatus = 'pending' | 'confirmed' | 'in_transit' | 'delivered' | 'cancelled';
export type PaymentStatus = 'unpaid' | 'processing' | 'paid' | 'failed' | 'refunded';

export interface TransitLog {
  id: string;
  checkpointName: string;
  checkpointNameAm?: string;
  location: string;
  officerName: string;
  verifiedAt: string;
  status: 'cleared' | 'flagged' | 'inspected';
  notes?: string;
}

export interface TransitManifest {
  driverName: string;
  driverPhone: string;
  vehiclePlate: string; // e.g. "3-AA-89214"
  transporterOrg?: string;
  departureFacility: string;
  destinationAbattoirOrMarket: string;
  transitPermitNo: string;
  quarantineClearanceId: string;
  loadedAnimalCount: number;
  dispatchTimestamp?: string;
  estimatedArrival?: string;
  checkpoints: TransitLog[];
}

export interface OrderDispute {
  id: string;
  reason: 'transit_loss' | 'weight_discrepancy' | 'health_issue' | 'other';
  description: string;
  claimedWeightLossKg?: number;
  status: 'open' | 'under_review' | 'resolved' | 'rejected';
  resolutionNotes?: string;
  refundAmountEtb?: number;
  createdAt: string;
}

export interface Order {
  id: string;
  orderNumber: string; // e.g., ORD-2026-9041
  buyerId: string;
  buyerName: string;
  buyerPhone: string;
  buyerLocation: string;
  sellerId: string;
  sellerName: string;
  sellerPhone: string;
  productId: string;
  animalId: string;
  animalTag: string;
  species: Species;
  breed: string;
  price: number;
  quantity: number;
  totalAmount: number; // in ETB
  status: OrderStatus;
  paymentStatus: PaymentStatus;
  telebirrTxId?: string;
  telebirrPayerPhone?: string;
  deliveryNotes?: string;
  transitManifest?: TransitManifest;
  dispute?: OrderDispute;
  escrowStage?: 'held' | 'dispatch_released_80' | 'fully_settled' | 'dispute_locked';
  buyerInspectionPin?: string; // 4-digit handover confirmation code
  createdAt: string;
  updatedAt: string;
  statusTimeline: {
    status: OrderStatus;
    timestamp: string;
    note: string;
  }[];
}

export interface PaymentTransaction {
  id: string;
  orderId: string;
  orderNumber: string;
  amount: number; // in ETB
  method: 'TeleBirr';
  status: 'initiated' | 'completed' | 'failed' | 'refunded';
  transactionId: string; // TeleBirr reference, e.g., TBR-9923847291
  shortCode: string; // Merchant Short Code e.g. 542211
  payerPhone: string;
  createdAt: string;
  isReconciled: boolean;
  reconciledAt?: string;
}

export interface AuditLog {
  id: string;
  timestamp: string;
  userId: string;
  userName: string;
  role: Role;
  action: string;
  module: 'AUTH' | 'FARM' | 'MKT' | 'ORD' | 'PAY' | 'ADMIN';
  details: string;
  ipAddress: string;
}

export interface PlatformConfig {
  platformCommissionPercent: number;
  telebirrMerchantShortCode: string;
  telebirrAppId: string;
  moaReportingSyncEnabled: boolean;
  autoExpireListingDays: number;
  sessionInactivityTimeoutHours: number; // AUTH-006: Default 24 hours
  demoSessionTimeoutSeconds?: number; // Optional fast-test mode (e.g. 120s)
  maintenanceMode: boolean;
}

export interface CarcassYieldSpec {
  breed: string;
  species: Species;
  liveWeightKg: number;
  dressingPercentage: number; // e.g. 54%
  estimatedCarcassKg: number;
  primeCutsKg: {
    ribeyeTenderloinKg: number;
    sirloinRumpKg: number;
    brisketFlankKg: number;
    stewBonesKg: number;
  };
  commercialWholesaleValueEtb: number;
}

