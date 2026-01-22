<template>
  <Teleport to="body">
    <div v-if="show" class="modal-overlay">
      <div class="modal-container">
        <div class="modal-header">
          <span class="modal-title">Criar Novo Perfil</span>
          <button class="modal-close" @click="$emit('close')">&times;</button>
        </div>
        <div class="modal-body">
          <form @submit.prevent="handleSubmit">
            <div class="form-group">
              <label>Nome completo: <span class="required">*</span></label>
              <input type="text" v-model="formData.name" class="form-input" required placeholder="Ex: João Silva">
            </div>

            <div class="form-group">
              <label>Username (para URL): <span class="required">*</span></label>
              <input
                type="text"
                v-model="formData.username"
                class="form-input"
                required
                pattern="[a-z0-9]+"
                placeholder="Ex: joaosilva"
                @input="formData.username = formData.username.toLowerCase().replace(/[^a-z0-9]/g, '')"
              >
              <div class="form-hint">Somente letras minúsculas e números. Será usado na URL.</div>
            </div>

            <div class="form-group">
              <label>Foto de perfil:</label>
              <div class="avatar-upload">
                <img :src="formData.avatar || '/default-avatar.svg'" class="avatar-preview" @error="handleImageError">
                <input type="file" ref="fileInput" accept="image/*" @change="handleFileSelect" style="display: none">
                <button type="button" class="btn btn-secondary" @click="$refs.fileInput.click()" :disabled="uploading">
                  {{ uploading ? 'Enviando...' : 'Escolher foto' }}
                </button>
              </div>
            </div>

            <div class="form-group">
              <label>Status de relacionamento:</label>
              <select v-model="formData.status" class="form-select">
                <option>Solteiro(a)</option>
                <option>Namorando</option>
                <option>Casado(a)</option>
                <option>É complicado</option>
              </select>
            </div>

            <div class="form-group">
              <label>Cidade:</label>
              <input type="text" v-model="formData.city" class="form-input" placeholder="Ex: São Paulo">
            </div>

            <div class="form-group">
              <label>Biografia / Quem sou eu:</label>
              <textarea v-model="formData.bio" class="form-textarea" rows="3" placeholder="Conte um pouco sobre você..."></textarea>
            </div>

            <div class="form-actions">
              <button type="button" class="btn btn-secondary" @click="$emit('close')">Cancelar</button>
              <button type="submit" class="btn btn-primary" :disabled="saving || !formData.name || !formData.username">
                {{ saving ? 'Criando...' : 'Criar Perfil' }}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  </Teleport>
</template>

<script setup>
import { ref } from 'vue'
import { uploadImage } from '../services/api'

const props = defineProps({
  show: Boolean
})

const emit = defineEmits(['close', 'create'])

const saving = ref(false)
const uploading = ref(false)
const formData = ref({
  name: '',
  username: '',
  avatar: '',
  status: 'Solteiro(a)',
  city: '',
  bio: ''
})

const handleImageError = (e) => {
  e.target.src = '/default-avatar.svg'
}

const handleFileSelect = async (event) => {
  const file = event.target.files[0]
  if (!file) return

  if (file.size > 5 * 1024 * 1024) {
    alert('A imagem deve ter no máximo 5MB')
    return
  }

  uploading.value = true
  try {
    const result = await uploadImage(file)
    formData.value.avatar = result.url
  } catch (error) {
    console.error('Erro no upload:', error)
    alert('Erro ao fazer upload da imagem')
  } finally {
    uploading.value = false
  }
}

const handleSubmit = async () => {
  if (!formData.value.name || !formData.value.username) return

  saving.value = true
  try {
    emit('create', { ...formData.value })
    // Reset form
    formData.value = {
      name: '',
      username: '',
      avatar: '',
      status: 'Solteiro(a)',
      city: '',
      bio: ''
    }
  } finally {
    saving.value = false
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
  max-height: 90vh;
  overflow-y: auto;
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

.required {
  color: #e74c3c;
}

.form-input,
.form-select,
.form-textarea {
  width: 100%;
  padding: 8px 10px;
  border: 1px solid #ccc;
  border-radius: 3px;
  font-size: 13px;
  font-family: inherit;
}

.form-input:focus,
.form-select:focus,
.form-textarea:focus {
  outline: none;
  border-color: #6699cc;
}

.form-hint {
  font-size: 11px;
  color: #666;
  margin-top: 4px;
}

.avatar-upload {
  display: flex;
  align-items: center;
  gap: 15px;
}

.avatar-preview {
  width: 80px;
  height: 80px;
  border-radius: 5px;
  object-fit: cover;
  border: 1px solid #ddd;
}

.form-actions {
  display: flex;
  justify-content: flex-end;
  gap: 10px;
  margin-top: 20px;
  padding-top: 15px;
  border-top: 1px solid #eee;
}

.btn {
  padding: 8px 20px;
  border: none;
  border-radius: 3px;
  font-size: 13px;
  cursor: pointer;
  transition: background 0.2s;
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

.btn-secondary:disabled {
  background: #eee;
  color: #999;
  cursor: not-allowed;
}
</style>
