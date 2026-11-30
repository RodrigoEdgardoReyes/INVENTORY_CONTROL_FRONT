<script setup lang="ts">
import { onMounted, computed } from "vue";
import { useAuthStore } from "@/store/authStore";
import { useDashboardStore } from "@/store/dashboard.store";
import { formatCurrency, formatDateTime } from "@/utils/formatters";
import { useRouter } from "vue-router";

const authStore = useAuthStore();
const dashboardStore = useDashboardStore();
const router = useRouter();

const todayFormatted = computed(() => {
  const formatter = new Intl.DateTimeFormat("es-ES", {
    weekday: "long",
    day: "numeric",
    month: "long",
  });
  const formatted = formatter.format(new Date());
  return formatted.charAt(0).toUpperCase() + formatted.slice(1);
});

const businessType = computed(() => authStore.user?.business?.businessType);

const quickAction = computed(() => {
  switch (businessType.value) {
    case "barberia":
      return {
        label: "Nuevo Servicio",
        icon: "✂️",
        path: "/services/register",
      };
    default:
      return { label: "Nueva Venta", icon: "🛒", path: "/sales/create" };
  }
});

// ✅ Helper para colores y textos de los movimientos
const getMovementStyle = (type: string) => {
  switch (type) {
    case "SALE":
      return { label: "Venta", classes: "bg-green-100 text-green-800" };
    case "SERVICE":
      return { label: "Servicio", classes: "bg-blue-100 text-blue-800" };
    case "PURCHASE":
      return { label: "Compra", classes: "bg-orange-100 text-orange-800" };
    default:
      return { label: "Otro", classes: "bg-gray-100 text-gray-800" };
  }
};

onMounted(() => {
  dashboardStore.fetchDashboardData();
});
</script>

<template>
  <div class="space-y-6">
    <!-- Bienvenida -->
    <div class="flex justify-between items-center">
      <div>
        <h1 class="text-2xl font-bold text-gray-900 dark:text-white">
          ¡Hola, {{ authStore.user?.name }}! 👋
        </h1>
        <p class="text-gray-500 dark:text-gray-400">
          Resumen de tu día - {{ todayFormatted }}
        </p>
        <p class="text-gray-500 dark:text-gray-400">
          Esto es lo que está pasando hoy en
          {{ authStore.user?.business?.name }}.
        </p>
      </div>
      <button
        @click="router.push(quickAction.path)"
        class="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 font-medium"
      >
        {{ quickAction.icon }} {{ quickAction.label }}
      </button>
    </div>

    <!-- Carga -->
    <div v-if="dashboardStore.isLoading" class="text-center py-12">
      <div
        class="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600"
      ></div>
      <p class="mt-2 text-gray-500">Cargando estadísticas...</p>
    </div>

    <!-- Dashboard con datos -->
    <div v-else-if="dashboardStore.stats" class="space-y-6">
      <!-- Tarjetas de Estadísticas -->
      <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <!-- Ingresos Totales Hoy -->
        <div class="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700">
          <div class="flex justify-between items-start ">
            <div>
              <p class="text-sm font-medium text-gray-500 dark:text-gray-400">Ingresos hoy</p>
              <p class="text-2xl font-bold text-gray-900 mt-1 dark:text-white">
                {{ formatCurrency(dashboardStore.stats.globalTotal) }}
              </p>
            </div>
            <div class="p-3 bg-green-50 text-green-600 rounded-lg dark:bg-gray-800">💰</div>
          </div>
        </div>

        <!-- Ventas (Productos) -->
        <div class="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700">
          <div class="flex justify-between items-start">
            <div>
              <p class="text-sm font-medium text-gray-500 dark:text-gray-400">
                Ventas (Productos)
              </p>
              <p class="text-2xl font-bold text-gray-900 mt-1 dark:text-white">
                {{ dashboardStore.stats.sales.count }}
              </p>
              <p class="text-xs text-green-600 mt-1 dark:text-green-400">
                {{ formatCurrency(dashboardStore.stats.sales.total) }}
              </p>
            </div>
            <div class="p-3 bg-purple-50 text-purple-600 rounded-lg dark:bg-gray-800">📦</div>
          </div>
        </div>

        <!-- Servicios -->
        <div class="bg-white p-6 rounded-xl shadow-sm border border-gray-100 dark:bg-gray-800 dark:border-gray-700">
          <div class="flex justify-between items-start">
            <div>
              <p class="text-sm font-medium text-gray-500 dark:text-gray-400">
                Servicios Realizados
              </p>
              <p class="text-2xl font-bold text-gray-900 mt-1 dark:text-white">
                {{ dashboardStore.stats.services.count }}
              </p>
              <p class="text-xs text-blue-600 mt-1 dark:text-blue-400">
                {{ formatCurrency(dashboardStore.stats.services.total) }}
              </p>
            </div>
            <div class="p-3 bg-blue-50 text-blue-600 rounded-lg dark:bg-gray-800">✂️</div>
          </div>
        </div>

        <!-- Ganancia Estimada (Ventas + Comisiones) -->
        <div class="bg-white p-6 rounded-xl shadow-sm border border-gray-100 dark:bg-gray-800 dark:border-gray-700">
          <div class="flex justify-between items-start">
            <div>
              <p class="text-sm font-medium text-gray-500 dark:text-gray-400">Ganancia estimada</p>
              <!-- Calculamos la ganancia sumando la de ventas y las comisiones de servicios -->
              <p class="text-2xl font-bold text-indigo-600 mt-1 dark:text-indigo-400">
                {{
                  formatCurrency(
                    dashboardStore.stats.sales.profit +
                      dashboardStore.stats.services.commissions,
                  )
                }}
              </p>
            </div>
            <div class="p-3 bg-indigo-50 text-indigo-600 rounded-lg dark:bg-gray-800">📈</div>
          </div>
        </div>
      </div>

      <!-- Últimos Movimientos -->
      <div
        class="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden dark:bg-gray-800 dark:border-gray-700"
      >
        <div
          class="px-6 py-4 border-b border-gray-100 flex justify-between items-center dark:border-gray-700"
        >
          <h2 class="text-lg font-semibold text-gray-900 dark:text-white">
            Últimos Movimientos
          </h2>
        </div>

        <table class="w-full text-left border-collapse">
          <thead>
            <tr
              class="bg-gray-50 text-gray-500 text-sm border-b border-gray-100 dark:bg-gray-700 dark:text-gray-400"
            >
              <th class="px-6 py-3 font-medium">Tipo</th>
              <th class="px-6 py-3 font-medium">Detalle</th>
              <th class="px-6 py-3 font-medium">Monto</th>
              <th class="px-6 py-3 font-medium">Hora</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-gray-100 dark:divide-gray-700">
            <tr v-if="dashboardStore.recentMovements.length === 0">
              <td colspan="4" class="px-6 py-8 text-center text-gray-500 dark:text-gray-400">
                No hay movimientos recientes hoy.
              </td>
            </tr>
            <tr
              v-for="mov in dashboardStore.recentMovements"
              :key="mov.id"
              class="hover:bg-gray-50 dark:hover:bg-gray-700"
            >
              <td class="px-6 py-4">
                <span
                  class="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium"
                  :class="getMovementStyle(mov.type).classes"
                >
                  {{ getMovementStyle(mov.type).label }}
                </span>
              </td>
              <td class="px-6 py-4">
                <p class="text-sm font-medium text-gray-900 dark:text-white">{{ mov.title }}</p>
                <p class="text-xs text-gray-500 dark:text-gray-400">{{ mov.description }}</p>
              </td>
              <td class="px-6 py-4 text-sm font-medium text-gray-900 dark:text-white">
                {{ formatCurrency(mov.amount) }}
              </td>
              <td class="px-6 py-4 text-sm text-gray-500 dark:text-gray-400">
                {{ formatDateTime(mov.date) }}
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  </div>
</template>
