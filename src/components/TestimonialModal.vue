<template>
  <div v-if="show" class="modal-overlay" @click.self="$emit('close')">
    <div class="modal">
      <div class="modal-header">
        <h2>Escrever depoimento para {{ targetProfile?.name }}</h2>
        <button class="close-btn" @click="$emit('close')">&times;</button>
      </div>
      <div class="modal-body">
        <div class="testimonial-info">
          <p>Escreva um depoimento sobre <strong>{{ targetProfile?.name }}</strong>.</p>
          <p class="info-text">Depoimentos são públicos e ficarão visíveis no perfil do usuário.</p>
        </div>

        <div class="form-group">
          <label for="testimonial-from">De:</label>
          <select id="testimonial-from" v-model="selectedFrom" :disabled="profiles.length === 0">
            <option value="">Selecione seu perfil</option>
            <option v-for="profile in availableProfiles" :key="profile.id" :value="profile.id">
              {{ profile.name }}
            </option>
          </select>
        </div>

        <div class="form-group">
          <label for="testimonial-message">Seu depoimento:</label>
          <textarea
            id="testimonial-message"
            v-model="message"
            placeholder="Escreva aqui seu depoimento..."
            rows="6"
            maxlength="1000"
          ></textarea>
          <span class="char-count">{{ message.length }}/1000</span>
        </div>
      </div>
      <div class="modal-footer">
        <button class="btn btn-secondary" @click="$emit('close')">Cancelar</button>
        <button
          class="btn btn-primary"
          @click="handleSubmit"
          :disabled="!canSubmit || sending"
        >
          {{ sending ? 'Enviando...' : 'Enviar Depoimento' }}
        </button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, watch } from 'vue'
import { useProfileStore } from '../stores/profile'
import { useToastStore } from '../stores/toast'

const props = defineProps({
  show: {
    type: Boolean,
    default: false
  },
  targetProfile: {
    type: Object,
    default: null
  },
  profiles: {
    type: Array,
    default: () => []
  }
})

const emit = defineEmits(['close', 'sent'])

const profileStore = useProfileStore()
const toast = useToastStore()

const selectedFrom = ref('')
const message = ref('')
const sending = ref(false)

const availableProfiles = computed(() => {
  return props.profiles.filter(p => p.id !== props.targetProfile?.id)
})

const canSubmit = computed(() => {
  return selectedFrom.value && message.value.trim().length >= 10
})

watch(() => props.show, (newVal) => {
  if (newVal) {
    // Tentar pegar o usuário atual do localStorage
    const currentUser = localStorage.getItem('orkut_current_user')
    if (currentUser && availableProfiles.value.find(p => p.id === currentUser)) {
      selectedFrom.value = currentUser
    } else {
      selectedFrom.value = ''
    }
    message.value = ''
  }
})

const handleSubmit = async () => {
  if (!canSubmit.value) {
    toast.warning('Preencha todos os campos corretamente')
    return
  }

  sending.value = true
  try {
    await profileStore.addTestimonial(
      props.targetProfile.id,
      selectedFrom.value,
      message.value.trim()
    )
    toast.success('Depoimento enviado com sucesso!')
    emit('sent')
    emit('close')
  } catch (error) {
    toast.error(error.message || 'Erro ao enviar depoimento')
  } finally {
    sending.value = false
  }
}
</script>

<style scoped>
.modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
}

.modal {
  background: white;
  border-radius: 8px;
  width: 100%;
  max-width: 500px;
  max-height: 90vh;
  overflow-y: auto;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.3);
}

.modal-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 15px 20px;
  border-bottom: 1px solid #e0e0e0;
  background: #ed0080;
  color: white;
  border-radius: 8px 8px 0 0;
}

.modal-header h2 {
  font-size: 14px;
  font-weight: normal;
  margin: 0;
}

.close-btn {
  background: none;
  border: none;
  color: white;
  font-size: 24px;
  cursor: pointer;
  padding: 0;
  line-height: 1;
}

.modal-body {
  padding: 20px;
}

.testimonial-info {
  background: #fff9fc;
  border: 1px solid #f5e0ec;
  border-radius: 5px;
  padding: 12px;
  margin-bottom: 15px;
}

.testimonial-info p {
  font-size: 12px;
  color: #666;
  margin: 0;
}

.testimonial-info .info-text {
  margin-top: 5px;
  color: #999;
  font-size: 11px;
}

.form-group {
  margin-bottom: 15px;
}

.form-group label {
  display: block;
  font-size: 12px;
  color: #666;
  margin-bottom: 5px;
  font-weight: bold;
}

.form-group select,
.form-group textarea {
  width: 100%;
  padding: 10px;
  border: 1px solid #ddd;
  border-radius: 4px;
  font-size: 13px;
  box-sizing: border-box;
  font-family: inherit;
}

.form-group select:focus,
.form-group textarea:focus {
  outline: none;
  border-color: #ed0080;
}

.form-group textarea {
  resize: vertical;
  min-height: 120px;
}

.char-count {
  display: block;
  text-align: right;
  font-size: 11px;
  color: #999;
  margin-top: 5px;
}

.modal-footer {
  display: flex;
  justify-content: flex-end;
  gap: 10px;
  padding: 15px 20px;
  border-top: 1px solid #e0e0e0;
  background: #f9f9f9;
  border-radius: 0 0 8px 8px;
}

.btn {
  padding: 10px 20px;
  border: none;
  border-radius: 3px;
  font-size: 12px;
  cursor: pointer;
}

.btn-primary {
  background: #ed0080;
  color: white;
}

.btn-primary:hover:not(:disabled) {
  background: #d10070;
}

.btn-primary:disabled {
  background: #ccc;
  cursor: not-allowed;
}

.btn-secondary {
  background: #e0e0e0;
  color: #333;
}

.btn-secondary:hover {
  background: #d0d0d0;
}

@media (max-width: 768px) {
  .modal {
    margin: 10px;
    max-width: none;
  }
}
</style>
