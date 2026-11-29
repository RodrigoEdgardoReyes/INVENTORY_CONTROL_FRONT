import apiClient from "@/config/axios";
import type { ApiResponse } from "@/types/common.types";
import type { DashboardStats, DashboardMovement } from "@/types/dashboard.type";

export const dashboardApiReal = {
  async getStats(businessId: string): Promise<DashboardStats> {
    const { data } = await apiClient.get<ApiResponse<DashboardStats>>(
      `/dashboard/business/${businessId}/stats`,
    );
    return data.data;
  },

  async getRecentMovements(businessId: string): Promise<DashboardMovement[]> {
    const { data } = await apiClient.get<
      ApiResponse<{ movements: DashboardMovement[] }>
    >(`/dashboard/business/${businessId}/recent-movements?limit=10`);
    return data.data.movements;
  },
};
