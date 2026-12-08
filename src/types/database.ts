export type CurrencyCode = "COP" | "MXN" | "USD" | "EUR" | string;

export interface StoreSchedule {
  mode: "always_open" | "custom";
  timezone: string;
  days: number[]; // 0 = Dom, 1 = Lun, ..., 6 = Sáb
  openTime: string; // "HH:mm"
  closeTime: string; // "HH:mm"
}

export interface Store {
  id: string;
  owner_id: string;
  name: string;
  slug: string;
  whatsapp: string;
  currency: CurrencyCode;
  description: string | null;
  location: string | null;
  schedule: StoreSchedule | null;
  location_hours: string | null;
  logo_url: string | null;
  is_open: boolean;
  created_at: string;
}

export interface Product {
  id: string;
  store_id: string;
  name: string;
  description: string | null;
  price: number;
  category: string;
  image_url: string | null;
  is_available: boolean;
  created_at: string;
}

export interface CartItem {
  product: Product;
  quantity: number;
}
