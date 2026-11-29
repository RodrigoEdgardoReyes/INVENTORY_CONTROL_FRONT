import { defineStore } from 'pinia';
import { ref } from 'vue';
import { dashboardApi } from '@/api';
import { useAuthStore } from '@/store/authStore';
import type { DashboardStats, DashboardMovement } from '@/types/dashboard.type';

export const useDashboardStore = defineStore('dashboard', () => {
  const stats = ref<DashboardStats | null>(null);
  const recentMovements = ref<DashboardMovement[]>([]);
  const isLoading = ref(false);

  async function fetchDashboardData() {
    const authStore = useAuthStore();
    const businessId = authStore.user?.businessId;
    if (!businessId) return;

    isLoading.value = true;
    try {
      const [statsData, movementsData] = await Promise.all([
        dashboardApi.getStats(businessId),
        dashboardApi.getRecentMovements(businessId)
      ]);
      stats.value = statsData;
      recentMovements.value = movementsData;
    } catch (error) {
      console.error('Error cargando dashboard:', error);
    } finally {
      isLoading.value = false;
    }
  }

  return {
    stats,
    recentMovements,
    isLoading,
    fetchDashboardData
  };
});