<script setup lang="ts">
import AppSidebar from '@/components/common/AppSidebar.vue';
import AppHeader from '@/components/common/AppHeader.vue';
import { useUIStore } from '@/store/uiStore';

const uiStore = useUIStore();
</script>

<template>
  <!-- ✅ Fondo dinámico para todo el MainLayout -->
  <div class="flex min-h-screen bg-gray-50 dark:bg-gray-900 transition-colors duration-300">
    
    <!-- ✅ Barra lateral con v-show -->
    <AppSidebar v-show="uiStore.isSidebarOpen" />
    
    <div class="flex-1 flex flex-col min-w-0">
      <AppHeader />
      <!-- ✅ Fondo dinámico para el contenido principal -->
      <main class="flex-1 p-6 overflow-auto bg-gray-50 dark:bg-gray-900 transition-colors duration-300">
        <RouterView />
      </main>
    </div>
  </div>
</template>