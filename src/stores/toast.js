import { defineStore } from 'pinia'
import { ref } from 'vue'

export const useToastStore = defineStore('toast', () => {
  const toasts = ref([])
  let toastId = 0

  const toastTitles = {
    success: 'Sucesso!',
    error: 'Erro!',
    warning: 'Atenção!',
    info: 'Informação'
  }

  function addToast(message, type = 'info', options = {}) {
    const id = ++toastId
    const toast = {
      id,
      message,
      type,
      title: options.title || toastTitles[type],
      duration: options.duration || 4000
    }

    toasts.value.push(toast)

    setTimeout(() => {
      removeToast(id)
    }, toast.duration)

    return id
  }

  function removeToast(id) {
    const index = toasts.value.findIndex(t => t.id === id)
    if (index > -1) {
      toasts.value.splice(index, 1)
    }
  }

  function success(message, options = {}) {
    return addToast(message, 'success', options)
  }

  function error(message, options = {}) {
    return addToast(message, 'error', options)
  }

  function warning(message, options = {}) {
    return addToast(message, 'warning', options)
  }

  function info(message, options = {}) {
    return addToast(message, 'info', options)
  }

  return {
    toasts,
    addToast,
    removeToast,
    success,
    error,
    warning,
    info
  }
})
