<script setup lang="ts">
import { ref } from 'vue';
import { useRouter } from 'vue-router';
import { useAuthStore } from '@/store/authStore';
import { ROUTES } from '@/config/constants';
import { useUIStore } from '@/store/uiStore';

const authStore = useAuthStore();
const router = useRouter();
const showMenu = ref(false);
const uiStore = useUIStore();

function handleLogout() {
  authStore.logout();
  router.push(ROUTES.LOGIN);
}
</script>

<template>
  <header class="h-16 bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 flex items-center justify-between px-6 transition-colors duration-300">
    
    <div class="flex items-center space-x-4">
      <!-- ✅ BOTÓN HAMBURGUESA -->
      <button 
        @click="uiStore.toggleSidebar()" 
        class="p-2 rounded-md text-gray-500 hover:bg-gray-100 dark:text-gray-400 dark:hover:bg-gray-700 focus:outline-none transition-colors"
        title="Ocultar/Mostrar menú"
      >
        <svg xmlns="http://www.w3.org/2000/svg" class="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 6h16M4 12h16M4 18h16" />
        </svg>
      </button>
      
      <div class="text-lg font-semibold text-gray-800 dark:text-white">
        {{ authStore.user?.business?.name || 'Mi Negocio' }}
      </div>
    </div>

    <div class="flex items-center space-x-4">
      <!-- ✅ BOTÓN MODO OSCURO / CLARO -->
      <button 
        @click="uiStore.toggleTheme()" 
        class="p-2 rounded-md text-gray-500 hover:bg-gray-100 dark:text-gray-400 dark:hover:bg-gray-700 focus:outline-none transition-colors"
        title="Cambiar tema"
      >
        <!-- Icono de Sol (si está en modo oscuro, puede volver a claro) -->
        <svg v-if="uiStore.theme === 'dark'" xmlns="http://www.w3.org/2000/svg" class="h-6 w-6 text-yellow-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z" />
        </svg>
        <!-- Icono de Luna (si está en modo claro, puede ir a oscuro) -->
        <svg v-else xmlns="http://www.w3.org/2000/svg" class="h-6 w-6 text-gray-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z" />
        </svg>
      </button>

      <button class="text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-white transition-colors">
        🔔
      </button>
      
      <!-- Menú de Usuario -->
      <div class="relative">
        <button 
          @click="showMenu = !showMenu"
          class="flex items-center space-x-2 focus:outline-none"
        >
          <div class="w-8 h-8 rounded-full bg-indigo-100 dark:bg-indigo-900 text-indigo-700 dark:text-indigo-300 flex items-center justify-center font-bold">
            {{ authStore.user?.name.charAt(0) }}
          </div>
          <span class="text-sm font-medium text-gray-700 dark:text-gray-300 hidden md:block">
            {{ authStore.user?.name }}
          </span>
        </button>

        <div v-if="showMenu" class="absolute right-0 mt-2 w-48 bg-white dark:bg-gray-800 rounded-md shadow-lg py-1 border border-gray-100 dark:border-gray-700 z-50">
          <router-link to="/settings" class="block px-4 py-2 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700">Mi Perfil</router-link>
          <button @click="handleLogout" class="block w-full text-left px-4 py-2 text-sm text-red-600 dark:text-red-400 hover:bg-gray-100 dark:hover:bg-gray-700">Cerrar Sesión</button>
        </div>
      </div>
    </div>
  </header>
</template>