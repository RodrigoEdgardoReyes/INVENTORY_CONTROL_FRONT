import apiClient from '@/config/axios';
import type { ApiResponse } from '@/types/common.types';
import type { Supplier } from '@/types/purchase.types';

export const supplierApiReal = {
  async getSuppliers(businessId: string): Promise<Supplier[]> {
    const { data } = await apiClient.get<ApiResponse<{ suppliers: Supplier[] }>>(
      `/suppliers/business/${businessId}`
    );
    return data.data.suppliers;
  },
  async createSupplier(payload: Partial<Supplier>): Promise<Supplier> {
    const { data } = await apiClient.post<ApiResponse<Supplier>>('/suppliers', payload);
    return data.data;
  }
};