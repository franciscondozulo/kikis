export interface Category {
  id: string;
  name: string;
}

export interface Seller {
  id: string;
  name: string;
  rating: number;
  followers: number;
  since: number;
  location: string;
}

export interface Product {
  id: string;
  name: string;
  description: string;
  price: number;
  oldPrice?: number;
  rating: number;
  reviewCount: number;
  sold: number;
  stock: number;
  categoryId: string;
  sellerId: string;
  sellerName?: string;
  images: string[];
  colors?: string[];
  sizes?: string[];
  createdAt: string;
  freeShipping: boolean;
}

export interface Review {
  id: string;
  productId: string;
  author: string;
  rating: number;
  date: string;
  title: string;
  comment: string;
}

export interface CartItem {
  productId: string;
  quantity: number;
  variant?: string;
}

export type OrderStatus = 'Em processamento' | 'Enviado' | 'Entregue' | 'Cancelado';

export interface OrderItem {
  productId: string;
  name?: string;
  quantity: number;
  price: number;
}

export interface Order {
  id: string;
  date: string;
  status: OrderStatus;
  items: OrderItem[];
  total: number;
  canCancel?: boolean;
  deliveryCode?: string;
}

export interface Address {
  id: string;
  label: string;
  name: string;
  line: string;
  city: string;
  phone: string;
  isDefault: boolean;
}
