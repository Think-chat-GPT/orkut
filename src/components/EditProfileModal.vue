<template>
  <Teleport to="body">
    <div v-if="show" class="modal-overlay">
      <div class="modal-container">
        <div class="modal-header">
          <span class="modal-title">Editar Perfil</span>
          <button class="modal-close" @click="$emit('close')">&times;</button>
        </div>
        <div class="modal-body">
          <form @submit.prevent="handleSubmit">
            <!-- Foto de Perfil -->
            <div class="form-group">
              <label>Foto de perfil:</label>
              <div class="avatar-upload">
                <img :src="formData.avatar || '/default-avatar.svg'" class="avatar-preview" @error="handleImageError">
                <input type="file" ref="fileInput" accept="image/*" @change="handleFileSelect" style="display: none">
                <button type="button" class="btn btn-secondary" @click="$refs.fileInput.click()">
                  Escolher foto
                </button>
              </div>
            </div>

            <div class="form-group">
              <label>Nome:</label>
              <input type="text" v-model="formData.name" class="form-input" required>
            </div>

            <div class="form-group">
              <label>Relacionamento:</label>
              <select v-model="formData.status" class="form-select">
                <option>Solteiro(a)</option>
                <option>Namorando</option>
                <option>Casado(a)</option>
                <option>É complicado</option>
                <option>Viúvo(a)</option>
              </select>
            </div>

            <div class="form-row">
              <div class="form-group">
                <label>Aniversário:</label>
                <input type="text" v-model="formData.birthday" class="form-input" placeholder="ex: 20 novembro">
              </div>
              <div class="form-group">
                <label>Idade:</label>
                <input type="number" v-model="formData.age" class="form-input" min="0">
              </div>
            </div>

            <div class="form-row">
              <div class="form-group">
                <label>Cidade:</label>
                <input type="text" v-model="formData.city" class="form-input" placeholder="são paulo">
              </div>
              <div class="form-group">
                <label>País:</label>
                <input type="text" v-model="formData.country" class="form-input" placeholder="Brasil">
              </div>
            </div>

            <div class="form-group">
              <label>Interesses no Orkut:</label>
              <input type="text" v-model="formData.interests" class="form-input" placeholder="amigos e novos conhecimentos!">
            </div>

            <div class="form-group">
              <label>Quem sou eu:</label>
              <textarea v-model="formData.who_am_i" class="form-textarea" rows="3" placeholder="Conte sobre você..."></textarea>
            </div>

            <div class="form-row">
              <div class="form-group">
                <label>Filhos:</label>
                <select v-model="formData.children" class="form-select">
                  <option value="">-</option>
                  <option>não</option>
                  <option>sim</option>
                  <option>quero ter</option>
                  <option>não quero ter</option>
                </select>
              </div>
              <div class="form-group">
                <label>Etnia:</label>
                <input type="text" v-model="formData.ethnicity" class="form-input">
              </div>
            </div>

            <div class="form-group">
              <label>Animais de estimação:</label>
              <input type="text" v-model="formData.pets" class="form-input" placeholder="ex: meu bebê de quatro patas Simba ❤️">
            </div>

            <div class="form-group">
              <label>Moro:</label>
              <input type="text" v-model="formData.living_with" class="form-input" placeholder="ex: com meus pais">
            </div>

            <div class="form-group">
              <label>Cidade natal:</label>
              <input type="text" v-model="formData.hometown" class="form-input">
            </div>

            <div class="form-group">
              <label>Página web:</label>
              <input type="url" v-model="formData.website" class="form-input" placeholder="https://">
            </div>

            <div class="form-group">
              <label>Paixões:</label>
              <input type="text" v-model="formData.passions" class="form-input" placeholder="livros, jogos, séries e filmes">
            </div>

            <div class="form-actions">
              <button type="button" class="btn btn-secondary" @click="$emit('close')">Cancelar</button>
              <button type="submit" class="btn btn-primary" :disabled="saving">
                {{ saving ? 'Salvando...' : 'Salvar' }}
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
import { uploadImage } from '../services/api'

const props = defineProps({
  show: Boolean,
  profile: {
    type: Object,
    default: () => ({})
  }
})

const emit = defineEmits(['close', 'save'])

const saving = ref(false)
const formData = ref({
  name: '',
  avatar: '',
  status: 'Solteiro(a)',
  birthday: '',
  age: '',
  city: '',
  country: 'Brasil',
  interests: '',
  who_am_i: '',
  children: '',
  ethnicity: '',
  pets: '',
  living_with: '',
  hometown: '',
  website: '',
  passions: ''
})

watch(() => props.profile, (newProfile) => {
  if (newProfile) {
    formData.value = {
      name: newProfile.name || '',
      avatar: newProfile.avatar || '',
      status: newProfile.status || 'Solteiro(a)',
      birthday: newProfile.birthday || '',
      age: newProfile.age || '',
      city: newProfile.city || '',
      country: newProfile.country || 'Brasil',
      interests: newProfile.interests || '',
      who_am_i: newProfile.who_am_i || newProfile.bio || '',
      children: newProfile.children || '',
      ethnicity: newProfile.ethnicity || '',
      pets: newProfile.pets || '',
      living_with: newProfile.living_with || '',
      hometown: newProfile.hometown || '',
      website: newProfile.website || '',
      passions: newProfile.passions || ''
    }
  }
}, { immediate: true })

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

  try {
    const result = await uploadImage(file)
    formData.value.avatar = result.url
  } catch (error) {
    console.error('Erro no upload:', error)
    alert('Erro ao fazer upload da imagem')
  }
}

const handleSubmit = async () => {
  saving.value = true
  try {
    emit('save', { ...formData.value, bio: formData.value.who_am_i })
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
  max-width: 550px;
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

.form-row {
  display: flex;
  gap: 15px;
}

.form-row .form-group {
  flex: 1;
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
</style>
