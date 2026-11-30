import { defineStore } from 'pinia';
import { ref, watch } from 'vue';

export type ThemeMode = 'light' | 'dark';

export const useUIStore = defineStore('ui', () => {
   // ─────────────────────────────────────────
  // ESTADO
  // ─────────────────────────────────────────
  const isSidebarOpen = ref<boolean>(localStorage.getItem('ui_sidebar') !== 'closed');
  const theme = ref<ThemeMode>((localStorage.getItem('ui_theme') as ThemeMode) || 'light');

  // ─────────────────────────────────────────
  // ACCIONES
  // ─────────────────────────────────────────
  function toggleSidebar() {
    isSidebarOpen.value = !isSidebarOpen.value;
    localStorage.setItem('ui_sidebar', isSidebarOpen.value ? 'open' : 'closed');
  }

function toggleTheme() {
    theme.value = theme.value === 'light' ? 'dark' : 'light';
    applyTheme(theme.value);
    localStorage.setItem('ui_theme', theme.value);
  }

  // ─────────────────────────────────────────
  // EFECTOS SECUNDARIOS (Aplicar clases al HTML)
  // ─────────────────────────────────────────
  function applyTheme(newTheme: ThemeMode) {
    const root = document.documentElement;
    if (newTheme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }

  // Observar cambios de tema
  watch(theme, (newTheme) => {
    applyTheme(newTheme);
  }, { immediate: true }); // immediate hace que se aplique al cargar

  return {
    isSidebarOpen,
    theme,
    toggleSidebar,
    toggleTheme,
  };
});
