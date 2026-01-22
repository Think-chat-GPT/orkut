<template>
  <div class="app-wrapper">
    <!-- Toast Container -->
    <div class="toast-container">
      <TransitionGroup name="toast">
        <div
          v-for="toast in toasts"
          :key="toast.id"
          :class="['toast', `toast-${toast.type}`]"
        >
          <span class="toast-icon">{{ toastIcons[toast.type] }}</span>
          <div class="toast-content">
            <div class="toast-title">{{ toast.title }}</div>
            <div class="toast-message">{{ toast.message }}</div>
          </div>
          <button class="toast-close" @click="removeToast(toast.id)">&times;</button>
        </div>
      </TransitionGroup>
    </div>

    <!-- Header -->
    <AppHeader />

    <!-- Main Content -->
    <main class="main-container">
      <div class="container">
        <router-view />
      </div>
    </main>

    <!-- Footer -->
    <footer class="footer">
      <a href="#">Início</a>
      <a href="#">Sobre</a>
      <a href="#">Privacidade</a>
      <a href="#">Termos</a>
    </footer>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import { useToastStore } from './stores/toast'
import AppHeader from './components/AppHeader.vue'

const toastStore = useToastStore()
const toasts = computed(() => toastStore.toasts)

const toastIcons = {
  success: '✓',
  error: '✕',
  warning: '⚠',
  info: 'ℹ'
}

const removeToast = (id) => {
  toastStore.removeToast(id)
}
</script>

<style>
.toast-enter-active {
  animation: toastSlideIn 0.3s ease-out;
}

.toast-leave-active {
  animation: toastSlideOut 0.3s ease-in;
}
</style>
