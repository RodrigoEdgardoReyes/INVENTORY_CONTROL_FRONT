<script setup lang="ts">
import { onMounted } from 'vue';
import { useRouter } from 'vue-router';
import { usePurchaseStore } from '@/store/purchase.store';
import { formatCurrency, formatDateTime } from '@/utils/formatters';

const router = useRouter();
const purchaseStore = usePurchaseStore();

onMounted(() => {
  purchaseStore.fetchPurchases();
});
</script>

<template>
  <div class="space-y-6">
    <div class="flex justify-between items-center">
      <h1 class="text-2xl font-bold text-gray-900">Compras</h1>
      <button @click="router.push('/purchases/create')" class="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-medium">
        + Nueva Compra
      </button>
    </div>

    <div v-if="purchaseStore.isLoading" class="text-center py-12 text-gray-500">
      Cargando compras...
    </div>

    <div v-else-if="purchaseStore.purchases.length === 0" class="text-center py-12 bg-white rounded-xl shadow-sm border border-gray-100">
      <span class="text-4xl block mb-2">📦</span>
      <p class="text-gray-500">No hay compras registradas aún.</p>
    </div>

    <div v-else class="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
      <table class="w-full text-left border-collapse">
        <thead class="bg-gray-50 border-b text-sm text-gray-500">
          <tr>
            <th class="px-6 py-3 font-medium">Fecha</th>
            <th class="px-6 py-3 font-medium">Factura</th>
            <th class="px-6 py-3 font-medium">Proveedor</th>
            <th class="px-6 py-3 font-medium">Total</th>
          </tr>
        </thead>
        <tbody class="divide-y">
          <tr v-for="purchase in purchaseStore.purchases" :key="purchase.id" class="hover:bg-gray-50">
            <td class="px-6 py-4 text-sm text-gray-500">{{ formatDateTime(purchase.createdAt) }}</td>
            <td class="px-6 py-4 text-sm font-medium text-gray-900">{{ purchase.invoiceNumber || purchase.id.slice(0, 8) }}</td>
            <td class="px-6 py-4 text-sm text-gray-700">{{ purchase.supplierName || 'Proveedor' }}</td>
            <td class="px-6 py-4 text-sm font-bold text-blue-600">{{ formatCurrency(purchase.total) }}</td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>
</template>