<script setup lang="ts">
import { ref, onMounted } from "vue";
import { useRouter } from "vue-router";
import { usePurchaseStore } from "@/store/purchase.store";
import { useAuthStore } from "@/store/authStore";
import ProductSelectModal from "@/components/modals/ProductSelectModal.vue";
import { formatCurrency } from "@/utils/formatters";
import type { Product } from "@/types/product.types";

const router = useRouter();
const purchaseStore = usePurchaseStore();
const authStore = useAuthStore();

const isModalOpen = ref(false);
const isProcessing = ref(false);
const form = ref({
  supplierId: "",
  invoiceNumber: "",
  observation: "",
});

onMounted(() => purchaseStore.fetchSuppliers());

function handleProductSelect(product: Product, quantity: number) {
  purchaseStore.addToCart(product, quantity);
  isModalOpen.value = false;
}

async function handleSubmit() {
  if (!form.value.supplierId) return alert("Selecciona un proveedor");
  if (purchaseStore.cart.length === 0) return alert("Agrega productos a la compra");

  isProcessing.value = true;
  try {
    const purchase = await purchaseStore.createPurchase({
      supplierId: form.value.supplierId,
      invoiceNumber: form.value.invoiceNumber,
      observation: form.value.observation
    });
    
    // ✅ Extraemos la referencia de forma segura (sin any)
    // Si por alguna razón id no viene, ponemos un string por defecto
    const ref = purchase.invoiceNumber || purchase.id?.slice(0, 8) || 'Registrada';
    
    router.push('/purchases');
    alert(`✅ Compra registrada. Ref: ${ref}`);
    
  } catch (error: unknown) {
    // Manejo del error estrictamente tipado usando 'unknown'
    const err = error as { response?: { data?: { message?: string } } };
    alert(err.response?.data?.message || "Error al registrar la compra");
  } finally {
    isProcessing.value = false;
  }
}
</script>

<template>
  <div class="max-w-5xl mx-auto space-y-6">
    <div class="flex justify-between items-center">
      <h1 class="text-2xl font-bold text-gray-900">Nueva Compra</h1>
      <button
        @click="router.push('/purchases')"
        class="text-gray-600 hover:text-gray-900"
      >
        ← Volver
      </button>
    </div>

    <div class="grid grid-cols-1 md:grid-cols-3 gap-6">
      <div
        class="bg-white p-6 rounded-xl shadow-sm border border-gray-100 col-span-1 md:col-span-2 space-y-4"
      >
        <h2 class="text-lg font-semibold border-b pb-2">Datos del Proveedor</h2>
        <div class="grid grid-cols-2 gap-4">
          <div class="col-span-2">
            <label class="block text-sm font-medium text-gray-700"
              >Proveedor *</label
            >
            <select
              v-model="form.supplierId"
              class="mt-1 w-full rounded-md border-gray-300 shadow-sm"
            >
              <option value="" disabled>Selecciona un proveedor</option>
              <option
                v-for="sup in purchaseStore.suppliers"
                :key="sup.id"
                :value="sup.id"
              >
                {{ sup.name }}
              </option>
            </select>
          </div>
          <div>
            <label class="block text-sm font-medium text-gray-700"
              >N° Factura</label
            >
            <input
              v-model="form.invoiceNumber"
              type="text"
              class="mt-1 w-full rounded-md border-gray-300 shadow-sm"
            />
          </div>
          <div>
            <label class="block text-sm font-medium text-gray-700"
              >Observación</label
            >
            <input
              v-model="form.observation"
              type="text"
              class="mt-1 w-full rounded-md border-gray-300 shadow-sm"
            />
          </div>
        </div>
      </div>

      <div
        class="bg-white p-6 rounded-xl shadow-sm border border-gray-100 space-y-3"
      >
        <h2 class="text-lg font-semibold border-b pb-2">Resumen</h2>
        <div class="flex justify-between text-sm">
          <span class="text-gray-600">Subtotal:</span>
          <span class="font-medium">{{
            formatCurrency(purchaseStore.cartSubtotal)
          }}</span>
        </div>
        <div class="flex justify-between text-sm">
          <span class="text-gray-600"
            >IVA ({{ authStore.user?.business?.taxPercentage || 13 }}%):</span
          >
          <span class="font-medium">{{
            formatCurrency(purchaseStore.cartTax)
          }}</span>
        </div>
        <div
          class="flex justify-between text-lg font-bold text-gray-900 border-t pt-2"
        >
          <span>Total:</span>
          <span>{{ formatCurrency(purchaseStore.cartTotal) }}</span>
        </div>
        <button
          @click="handleSubmit"
          :disabled="
            purchaseStore.cart.length === 0 || !form.supplierId || isProcessing
          "
          class="w-full mt-4 py-3 bg-blue-600 text-white rounded-lg font-bold hover:bg-blue-700 disabled:opacity-50 transition-colors"
        >
          {{ isProcessing ? "Procesando..." : "Confirmar Compra" }}
        </button>
      </div>
    </div>

    <div
      class="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden"
    >
      <div class="p-4 border-b flex justify-between items-center">
        <h2 class="text-lg font-semibold">Productos a Ingresar</h2>
        <button
          @click="isModalOpen = true"
          class="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 font-medium text-sm"
        >
          + Agregar Producto
        </button>
      </div>

      <table class="w-full text-left border-collapse">
        <thead class="bg-gray-50 border-b text-sm text-gray-500">
          <tr>
            <th class="p-4 font-medium">Producto</th>
            <th class="p-4 font-medium">Costo Unitario</th>
            <th class="p-4 font-medium text-center">Cantidad</th>
            <th class="p-4 font-medium">Total</th>
            <th class="p-4 font-medium">Acción</th>
          </tr>
        </thead>
        <tbody class="divide-y">
          <tr v-if="purchaseStore.cart.length === 0">
            <td colspan="5" class="p-8 text-center text-gray-500">
              No hay productos agregados.
            </td>
          </tr>
          <tr
            v-for="item in purchaseStore.cart"
            :key="item.product.id"
            class="hover:bg-gray-50"
          >
            <td class="p-4 font-medium text-gray-900">
              {{ item.product.name }}
            </td>
            <td class="p-4 text-sm text-gray-600">
              {{ formatCurrency(item.unitCost) }}
            </td>
            <td class="p-4 text-center">{{ item.quantity }}</td>
            <td class="p-4 text-sm font-bold">
              {{ formatCurrency(item.unitCost * item.quantity) }}
            </td>
            <td class="p-4">
              <button
                @click="purchaseStore.removeFromCart(item.product.id)"
                class="text-red-500 hover:text-red-700 text-sm font-medium"
              >
                Quitar
              </button>
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <ProductSelectModal
      :is-open="isModalOpen"
      mode="PURCHASE"
      @close="isModalOpen = false"
      @select="handleProductSelect"
    />
  </div>
</template>
