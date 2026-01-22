<template>
  <Teleport to="body">
    <div v-if="show" class="modal-overlay">
      <div class="modal-container">
        <div class="modal-header">
          <span class="modal-title">Enviar Recado</span>
          <button class="modal-close" @click="$emit('close')">&times;</button>
        </div>
        <div class="modal-body">
          <form @submit.prevent="handleSubmit">
            <div class="form-group">
              <label>De qual perfil?</label>
              <select v-model="formData.from" class="form-select" required>
                <option value="">Selecione seu perfil</option>
                <option v-for="profile in profiles" :key="profile.id" :value="profile.id">
                  {{ profile.name }}
                </option>
              </select>
            </div>

            <div class="form-group">
              <label>Mensagem:</label>
              <textarea
                v-model="formData.message"
                class="form-textarea"
                rows="4"
                required
                placeholder="Escreva seu recado aqui..."
              ></textarea>
            </div>

            <div class="form-actions">
              <button type="button" class="btn btn-secondary" @click="$emit('close')">Cancelar</button>
              <button type="submit" class="btn btn-primary" :disabled="sending || !formData.from || !formData.message">
                {{ sending ? 'Enviando...' : 'Enviar Recado' }}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  </Teleport>
</template>

<script setup>
import { ref, watch } from 'vue'

const props = defineProps({
  show: Boolean,
  profiles: {
    type: Array,
    default: () => []
  },
  toProfileId: String
})

const emit = defineEmits(['close', 'send'])

const sending = ref(false)
const formData = ref({
  from: '',
  message: ''
})

watch(() => props.show, (newVal) => {
  if (newVal) {
    formData.value = { from: '', message: '' }
  }
})

const handleSubmit = async () => {
  if (!formData.value.from || !formData.value.message) return

  sending.value = true
  try {
    emit('send', {
      from: formData.value.from,
      to: props.toProfileId,
      message: formData.value.message
    })
    formData.value = { from: '', message: '' }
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
  width: 100%;
  height: 100%;
  background: rgba(0, 0, 0, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
}

.modal-container {
  background: white;
  border-radius: 5px;
  width: 100%;
  max-width: 450px;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.3);
}

.modal-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 15px 20px;
  border-bottom: 1px solid #ddd;
  background: #6699cc;
  color: white;
}

.modal-title {
  font-size: 16px;
  font-weight: bold;
}

.modal-close {
  background: none;
  border: none;
  color: white;
  font-size: 24px;
  cursor: pointer;
  line-height: 1;
}

.modal-body {
  padding: 20px;
}

.form-group {
  margin-bottom: 15px;
}

.form-group label {
  display: block;
  margin-bottom: 5px;
  color: #333;
  font-size: 13px;
}

.form-select,
.form-textarea {
  width: 100%;
  padding: 8px 10px;
  border: 1px solid #ccc;
  border-radius: 3px;
  font-size: 13px;
  font-family: inherit;
}

.form-select:focus,
.form-textarea:focus {
  outline: none;
  border-color: #6699cc;
}

.form-actions {
  display: flex;
  justify-content: flex-end;
  gap: 10px;
  margin-top: 20px;
}

.btn {
  padding: 8px 20px;
  border: none;
  border-radius: 3px;
  font-size: 13px;
  cursor: pointer;
}

.btn-primary {
  background: #6699cc;
  color: white;
}

.btn-primary:hover {
  background: #5588bb;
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
</style>
