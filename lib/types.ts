export type AuctionType =
  | "foreclosure"
  | "tax_sale"
  | "sheriff_sale"
  | "estate_sale"
  | "online"
  | "courthouse";

export type AuctionStatus =
  | "upcoming"
  | "active"
  | "sold"
  | "cancelled"
  | "postponed";

export type PropertyType =
  | "single_family"
  | "condo"
  | "townhouse"
  | "multi_family"
  | "land"
  | "commercial";

export type SourceType = "County" | "Government" | "Auction Company" | "Realtor";

export type SourceStatus = "active" | "manual" | "error";

export type ZestimateScope = "property" | "zip" | "county" | "none";

export interface TimelineEvent {
  date: string;
  title: string;
  description: string;
}

export interface AuctionDocument {
  name: string;
  type: string;
  date: string;
}

export interface HistoryEvent {
  date: string;
  label: string;
  detail: string;
}

export interface FinancialAnalysis {
  marketValue: number;
  maxBid: number;
  renovation: number;
  closingCosts: number;
  totalInvestment: number;
  estimatedEquity: number;
  estimatedProfit: number;
}

export interface Auction {
  id: string;
  address: string;
  city: string;
  county: string;
  zip: string;
  lat: number;
  lng: number;
  auctionType: AuctionType;
  status: AuctionStatus;
  auctionDate: string;
  startingBid: number;
  currentBid?: number;
  deposit: number;
  location: string;
  propertyType: PropertyType;
  beds: number;
  baths: number;
  sqft: number;
  lotSize: string;
  yearBuilt: number;
  taxValue: number;
  landValue: number;
  improvementValue: number;
  lastSaleDate: string;
  zoning: string;
  parcelId: string;
  photos: string[];
  lastVerified: string;
  lastUpdated: string;
  listedAt: string;
  sourceId: string;
  watched: boolean;
  notes: string;
  financial: FinancialAnalysis;
  timeline: TimelineEvent[];
  documents: AuctionDocument[];
  history: HistoryEvent[];
  originalNoticeUrl: string;
  occupancy: string;
  condition: string;
  caseNumber?: string;
  spNumber?: string;
  bookPage?: string;
  zestimate: number;
  zestimateScope: ZestimateScope;
  zestimateAsOf: string;
  zillowUrl: string;
}

export interface DataSource {
  id: string;
  name: string;
  type: SourceType;
  status: SourceStatus;
  lastCheck: string;
  listings: number;
  errors: number;
  url: string;
  enabled: boolean;
  notes?: string;
}

export interface AuctionFilters {
  q: string;
  county: string;
  city: string;
  auctionType: string;
  date: string;
  price: string;
  propertyType: string;
  yearBuilt: string;
  bidPublished: string;
  tax: string;
  sort: string;
}

export interface UserSettings {
  defaultCounty: string;
  searchRadius: string;
  dateRange: string;
  onlineOnly: boolean;
  autoRefresh: boolean;
  emailNotifications: boolean;
  watchlistAlerts: boolean;
  statusChangeAlerts: boolean;
  disabledSourceIds: string[];
}
