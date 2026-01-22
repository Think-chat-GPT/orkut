<template>
  <div class="home-view">
    <div class="login-container">
      <!-- Left Hero Section -->
      <div class="login-hero">
        <div class="logo-large">
          <img src="https://orkut.com/img/orkut-logo.png" alt="orkut">
        </div>
        <div class="hero-text">
          <p><span class="highlight">Conecte-se</span> com amigos e familiares usando scraps e mensagens instantâneas</p>
          <p><span class="highlight">Conheça</span> pessoas novas através de amigos de amigos e comunidades</p>
          <p><span class="highlight">Compartilhe</span> seus vídeos, fotos e paixões em um só lugar</p>
        </div>
      </div>

      <!-- Right Form Section -->
      <div class="login-form">
        <h2>Acesse um perfil</h2>

        <div class="form-group">
          <label>Selecione um perfil:</label>
          <select v-model="selectedProfile" class="form-select">
            <option value="">{{ loading ? 'Carregando...' : 'Selecione um perfil...' }}</option>
            <option v-for="profile in profiles" :key="profile.id" :value="profile.id">
              {{ profile.name }}
            </option>
          </select>
        </div>

        <button class="btn btn-primary btn-block" @click="accessProfile" :disabled="!selectedProfile">
          <strong>Acessar Perfil</strong>
        </button>

        <div class="register-box">
          <span>Ainda não tem perfil?</span>
          <a href="#" @click.prevent="showCreateModal = true">Crie seu perfil agora!</a>
        </div>
      </div>
    </div>

    <!-- Profiles Grid Section -->
    <div class="profiles-section">
      <div class="section-header">
        <h2>Perfis da Comunidade</h2>
        <button class="btn btn-primary" @click="showCreateModal = true">
          + Criar Perfil
        </button>
      </div>

      <div v-if="loading" class="loading">Carregando perfis...</div>

      <div v-else-if="profiles.length === 0" class="empty-state">
        Nenhum perfil criado ainda. Seja o primeiro a criar um perfil!
      </div>

      <div v-else class="profiles-grid">
        <router-link
          v-for="profile in profiles"
          :key="profile.id"
          :to="`/profile/${profile.id}`"
          class="profile-card"
        >
          <img
            :src="profile.avatar || '/default-avatar.svg'"
            :alt="profile.name"
            @error="handleImageError"
          >
          <div class="profile-name">{{ profile.name }}</div>
          <div class="profile-status">{{ profile.status || 'Solteiro(a)' }}</div>
        </router-link>
      </div>
    </div>

    <!-- Create Profile Modal -->
    <CreateProfileModal
      :show="showCreateModal"
      @close="showCreateModal = false"
      @create="handleCreateProfile"
    />
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useProfileStore } from '../stores/profile'
import { useToastStore } from '../stores/toast'
import CreateProfileModal from '../components/CreateProfileModal.vue'

const router = useRouter()
const profileStore = useProfileStore()
const toast = useToastStore()

const profiles = ref([])
const loading = ref(true)
const selectedProfile = ref('')
const showCreateModal = ref(false)

onMounted(async () => {
  try {
    profiles.value = await profileStore.fetchProfiles()
  } catch (error) {
    toast.error('Erro ao carregar perfis')
  } finally {
    loading.value = false
  }
})

const handleImageError = (e) => {
  e.target.src = '/default-avatar.svg'
}

const accessProfile = () => {
  if (selectedProfile.value) {
    localStorage.setItem('orkut_current_user', selectedProfile.value)
    router.push(`/profile/${selectedProfile.value}`)
  }
}

const handleCreateProfile = async (profileData) => {
  try {
    await profileStore.createProfile(profileData)
    toast.success('Perfil criado com sucesso!')
    showCreateModal.value = false
    profiles.value = await profileStore.fetchProfiles()
    localStorage.setItem('orkut_current_user', profileData.username)
    router.push(`/profile/${profileData.username}`)
  } catch (error) {
    toast.error(error.response?.data?.error || 'Erro ao criar perfil')
  }
}
</script>

<style scoped>
.home-view {
  padding: 20px 0;
}

.login-container {
  display: flex;
  gap: 30px;
  background: white;
  border: 1px solid #c5d9e8;
  border-radius: 5px;
  padding: 30px;
  margin-bottom: 20px;
}

.login-hero {
  flex: 1;
}

.logo-large img {
  height: 50px;
  margin-bottom: 20px;
}

.hero-text p {
  margin-bottom: 15px;
  color: #333;
  font-size: 14px;
  line-height: 1.5;
}

.highlight {
  color: #e95b95;
  font-weight: bold;
}

.login-form {
  width: 300px;
  flex-shrink: 0;
  background: #f5f9fc;
  border: 1px solid #c5d9e8;
  border-radius: 5px;
  padding: 20px;
}

.login-form h2 {
  color: #315b8e;
  font-size: 16px;
  margin-bottom: 15px;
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

.form-select {
  width: 100%;
  padding: 8px 10px;
  border: 1px solid #ccc;
  border-radius: 3px;
  font-size: 13px;
}

.btn {
  padding: 10px 20px;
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

.btn-block {
  width: 100%;
  display: block;
}

.register-box {
  margin-top: 20px;
  padding-top: 15px;
  border-top: 1px solid #ddd;
  text-align: center;
  font-size: 12px;
}

.register-box span {
  color: #666;
}

.register-box a {
  color: #315b8e;
  margin-left: 5px;
}

/* Profiles Section */
.profiles-section {
  background: white;
  border: 1px solid #c5d9e8;
  border-radius: 5px;
  padding: 20px;
}

.section-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
}

.section-header h2 {
  color: #315b8e;
  font-size: 16px;
}

.profiles-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(120px, 1fr));
  gap: 20px;
}

.profile-card {
  text-align: center;
  text-decoration: none;
  padding: 10px;
  border-radius: 5px;
  transition: background 0.2s;
}

.profile-card:hover {
  background: #f5f9fc;
}

.profile-card img {
  width: 80px;
  height: 80px;
  border-radius: 5px;
  object-fit: cover;
  border: 1px solid #ddd;
  margin-bottom: 8px;
}

.profile-name {
  color: #315b8e;
  font-size: 13px;
  font-weight: bold;
  margin-bottom: 3px;
}

.profile-status {
  color: #666;
  font-size: 11px;
}

.loading,
.empty-state {
  text-align: center;
  padding: 40px;
  color: #666;
}

@media (max-width: 768px) {
  .login-container {
    flex-direction: column;
  }

  .login-form {
    width: 100%;
  }
}
</style>
