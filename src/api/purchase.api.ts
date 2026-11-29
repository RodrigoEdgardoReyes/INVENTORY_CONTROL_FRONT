import apiClient from '@/config/axios';
import type { ApiResponse } from '@/types/common.types';
import type { Purchase, PurchaseFormData } from '@/types/purchase.types';

interface CreatePurchaseResponse {
  purchase: Purchase;
}
export const purchaseApiReal = {
  async getPurchases(businessId: string): Promise<Purchase[]> {
    const { data } = await apiClient.get<ApiResponse<{ purchases: Purchase[] }>>(
      `/purchases/business/${businessId}`
    );
    return data.data.purchases;
  },

  async createPurchase(payload: PurchaseFormData): Promise<Purchase> {
    // Tipamos la respuesta para aceptar cualquiera de las dos estructuras
    const { data } = await apiClient.post<ApiResponse<Purchase | CreatePurchaseResponse>>('/purchases', payload);
    
    // Comprobamos si viene anidado en 'purchase'
    if (data.data && 'purchase' in data.data) {
      return data.data.purchase;
    }
    
    // Si viene directo, lo retornamos
    return data.data as Purchase;
  }
};