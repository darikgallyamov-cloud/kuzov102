import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error('Отсутствуют VITE_SUPABASE_URL или VITE_SUPABASE_ANON_KEY в .env');
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

export interface Product {
  id: string;
  article?: string | null;
  clean_article?: string | null;
  brand?: string | null;
  name: string;
  price: number;
  delivery_days?: number | null;
  in_stock?: boolean | null;
  updated_at?: string | null;
  category?: string | null;
  image_url?: string | null;
  description?: string | null;
  sku?: string | null;
}

export interface CrossItem {
  id: string;
  clean_article: string;
  cross_clean_article: string;
}

export interface ReviewItem {
  id: string;
  author_name: string;
  rating: number;
  comment: string;
  is_approved?: boolean | null;
  created_at?: string;
}

export interface CartItem {
  product: Product;
  quantity: number;
}
