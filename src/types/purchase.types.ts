import type { Product } from './product.types';

export interface Supplier {
  id: string;
  businessId: string;
  name: string;
  nit?: string;
  phone?: string;
  email?: string;
  address?: string;
  active: boolean;
}

export interface PurchaseItem {
  id: string;
  productId: string;
  productName: string;
  quantity: number;
  unitCost: string | number; // Lo que nos cuesta el producto
}

export interface Purchase {
  id: string;
  businessId: string;
  supplierId: string;
  supplierName?: string;
  invoiceNumber?: string;
  observation?: string;
  subtotal: number;
  tax: number;
  total: number;
  createdAt: string;
  items?: PurchaseItem[];
}

// Para el Carrito de Compras
export interface PurchaseCartItem {
  product: Product;
  quantity: number;
  unitCost: number; 
}

// Para enviar al Backend
export interface PurchaseFormData {
  businessId: string;
  supplierId: string;
  supplierName: string;
  invoiceNumber?: string;
  observation?: string;
  items: {
    productId: string;
    quantity: number;
    unitPrice: number;
  }[];
  subtotal: number;
  tax: number;
  total: number;
}