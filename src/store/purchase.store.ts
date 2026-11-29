import { defineStore } from "pinia";
import { ref, computed } from "vue";
import { purchaseApi, supplierApi } from "@/api";
import { useAuthStore } from "@/store/authStore";
import type {
  Purchase,
  PurchaseCartItem,
  PurchaseFormData,
  Supplier,
} from "@/types/purchase.types";
import type { Product } from "@/types/product.types";

export const usePurchaseStore = defineStore("purchases", () => {
  const purchases = ref<Purchase[]>([]);
  const suppliers = ref<Supplier[]>([]);
  const cart = ref<PurchaseCartItem[]>([]);
  const isLoading = ref(false);
  const error = ref<string | null>(null);

  // Getters
  const cartSubtotal = computed(() => {
    return cart.value.reduce(
      (sum, item) => sum + item.unitCost * item.quantity,
      0,
    );
  });

  const cartTax = computed(() => {
    const authStore = useAuthStore();
    const taxPercentage = Number(authStore.user?.business?.taxPercentage || 13);
    return cartSubtotal.value * (taxPercentage / 100);
  });

  const cartTotal = computed(() => cartSubtotal.value + cartTax.value);

  // Acciones
  async function fetchSuppliers() {
    const authStore = useAuthStore();
    const businessId = authStore.user?.businessId;
    if (!businessId) return;
    try {
      suppliers.value = await supplierApi.getSuppliers(businessId);
    } catch (e: any) {
      console.error("Error cargando proveedores", e);
    }
  }

  async function fetchPurchases() {
    const authStore = useAuthStore();
    const businessId = authStore.user?.businessId;
    if (!businessId) return;

    isLoading.value = true;
    try {
      purchases.value = await purchaseApi.getPurchases(businessId);
    } catch (e: any) {
      error.value = e.message || "Error al cargar compras";
    } finally {
      isLoading.value = false;
    }
  }

  function addToCart(product: Product, quantity: number) {
    // En compras, el costo es el purchasePrice del producto
    const cost = Number(product.purchasePrice);
    const existing = cart.value.find((i) => i.product.id === product.id);

    if (existing) {
      existing.quantity += quantity;
    } else {
      cart.value.push({ product, quantity, unitCost: cost });
    }
  }

  function removeFromCart(productId: string) {
    cart.value = cart.value.filter((i) => i.product.id !== productId);
  }

  function clearCart() {
    cart.value = [];
  }

  async function createPurchase(data: {
    supplierId: string;
    invoiceNumber?: string;
    observation?: string;
  }) {
    const authStore = useAuthStore();
    const businessId = authStore.user?.businessId;

    if (!businessId) throw new Error("No hay negocio activo");
    if (cart.value.length === 0) throw new Error("El carrito está vacío");

    const supplier = suppliers.value.find((s) => s.id === data.supplierId);

    if (!supplier) {
      throw new Error("No se encontró el proveedor seleccionado");
    }

    const payload: PurchaseFormData = {
      businessId,
      supplierId: data.supplierId,
      supplierName: supplier.name,
      invoiceNumber: data.invoiceNumber,
      observation: data.observation,
      items: cart.value.map((item) => ({
        productId: item.product.id,
        quantity: item.quantity,
        unitPrice: item.unitCost,
      })),
      subtotal: cartSubtotal.value,
      tax: cartTax.value,
      total: cartTotal.value,
    };

    const newPurchase = await purchaseApi.createPurchase(payload);

    clearCart(); // Limpiamos el carrito después de crear la compra

    fetchPurchases().catch((err) => { console.error("Error al actualizar la lista de compras", err); });

    await fetchPurchases();
    return newPurchase;
  }

  return {
    purchases,
    suppliers,
    cart,
    isLoading,
    error,
    cartSubtotal,
    cartTax,
    cartTotal,
    fetchSuppliers,
    fetchPurchases,
    addToCart,
    removeFromCart,
    clearCart,
    createPurchase,
  };
});
