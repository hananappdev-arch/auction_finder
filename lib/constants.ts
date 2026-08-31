import type { AuctionFilters, UserSettings } from "@/lib/types";

export const APP_NAME = "NC Auction Finder";

export const COUNTIES = [
  "Guilford",
  "Wake",
  "Mecklenburg",
  "Durham",
  "Forsyth",
  "Buncombe",
  "New Hanover",
  "Cumberland",
  "Pitt",
  "Orange",
  "Cabarrus",
  "Gaston",
] as const;

export const CITIES = [
  "Greensboro",
  "High Point",
  "Jamestown",
  "Gibsonville",
  "Raleigh",
  "Charlotte",
  "Durham",
  "Winston-Salem",
  "Asheville",
  "Wilmington",
  "Fayetteville",
  "Cary",
] as const;

export const AUCTION_TYPES = [
  { value: "foreclosure", label: "Foreclosure" },
  { value: "tax_sale", label: "Tax Sale" },
  { value: "sheriff_sale", label: "Sheriff Sale" },
  { value: "estate_sale", label: "Estate Sale" },
  { value: "online", label: "Online Auction" },
  { value: "courthouse", label: "Courthouse" },
] as const;

export const PROPERTY_TYPES = [
  { value: "single_family", label: "Single Family" },
  { value: "condo", label: "Condo" },
  { value: "townhouse", label: "Townhouse" },
  { value: "multi_family", label: "Multi-Family" },
  { value: "land", label: "Land" },
  { value: "commercial", label: "Commercial" },
] as const;

export const DATE_RANGES = [
  { value: "upcoming", label: "Upcoming" },
  { value: "this-week", label: "This Week" },
  { value: "this-month", label: "This Month" },
  { value: "next-30", label: "Next 30 Days" },
  { value: "past", label: "Past Auctions" },
] as const;

export const PRICE_RANGES = [
  { value: "0-100", label: "Under $100k" },
  { value: "100-250", label: "$100k – $250k" },
  { value: "250-500", label: "$250k – $500k" },
  { value: "500-plus", label: "$500k+" },
] as const;

export const YEAR_BUILT_RANGES = [
  { value: "pre-1960", label: "Before 1960" },
  { value: "1960-1979", label: "1960–1979" },
  { value: "1980-1999", label: "1980–1999" },
  { value: "2000-2009", label: "2000–2009" },
  { value: "2010-plus", label: "2010 or newer" },
  { value: "unknown", label: "Year unknown" },
] as const;

export const BID_PUBLISHED = [
  { value: "published", label: "Has published bid" },
  { value: "unpublished", label: "Bid not published" },
] as const;

export const TAX_VALUE_RANGES = [
  { value: "0-100", label: "Tax under $100k" },
  { value: "100-250", label: "Tax $100k – $250k" },
  { value: "250-500", label: "Tax $250k – $500k" },
  { value: "500-plus", label: "Tax $500k+" },
] as const;

export const SORT_OPTIONS = [
  { value: "date-asc", label: "Auction Date" },
  { value: "date-desc", label: "Date (Latest)" },
  { value: "price-asc", label: "Starting Bid" },
  { value: "price-desc", label: "Bid (High–Low)" },
  { value: "year-desc", label: "Newest homes" },
  { value: "year-asc", label: "Oldest homes" },
  { value: "verified", label: "Recently Verified" },
] as const;

export const DEFAULT_FILTERS: AuctionFilters = {
  q: "",
  county: "all",
  city: "all",
  auctionType: "all",
  date: "all",
  price: "all",
  propertyType: "all",
  yearBuilt: "all",
  bidPublished: "all",
  tax: "all",
  sort: "date-asc",
};

export const RADIUS_OPTIONS = [
  { value: "county", label: "This county only" },
  { value: "10", label: "10 miles" },
  { value: "25", label: "25 miles" },
  { value: "50", label: "50 miles" },
  { value: "100", label: "100 miles" },
] as const;

export const DEFAULT_SETTINGS: UserSettings = {
  defaultCounty: "Guilford",
  searchRadius: "county",
  dateRange: "next-30",
  onlineOnly: false,
  autoRefresh: true,
  emailNotifications: true,
  watchlistAlerts: true,
  statusChangeAlerts: true,
  disabledSourceIds: [],
};

export const NEAR_ME_COUNTIES = [
  "Guilford",
  "Forsyth",
  "Randolph",
  "Alamance",
  "Rockingham",
  "Davidson",
];
