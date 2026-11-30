export type CarStatus = "available" | "reserved" | "sold";

export type InquiryStatus = "unread" | "contacted" | "archived";

export interface Car {
  id: string;
  created_at: string;
  title: string;
  make: string;
  model: string;
  year: number;
  price: number;
  mileage: number;
  fuel: string;
  transmission: string;
  color: string;
  vin: string | null;
  description: string | null;
  features: string[];
  status: CarStatus;
  images: string[];
}

export interface Inquiry {
  id: string;
  created_at: string;
  car_id: string | null;
  car_title: string | null; // joined via left join
  name: string;
  email: string;
  phone: string;
  message: string;
  status: InquiryStatus;
}

export interface CarFilters {
  make?: string;
  minPrice?: number;
  maxPrice?: number;
  fuel?: string;
  transmission?: string;
  status?: CarStatus;
  search?: string;
  sort?: "newest" | "price-asc" | "price-desc" | "mileage";
}

export const FUEL_OPTIONS = ["Petrol", "Diesel", "Hybrid", "Electric"] as const;
export const TRANSMISSION_OPTIONS = ["Automatic", "Manual"] as const;
export const STATUS_OPTIONS: CarStatus[] = ["available", "reserved", "sold"];
