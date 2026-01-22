<template>
  <div class="communities-view">
    <div class="communities-content">
      <div class="communities-header">
        <h1>Comunidades</h1>
        <button class="btn btn-primary" @click="showCreateModal = true">
          + Criar Comunidade
        </button>
      </div>

      <div v-if="loading" class="loading">Carregando comunidades...</div>

      <div v-else-if="communities.length === 0" class="empty-state">
        <h2>Nenhuma comunidade encontrada</h2>
        <p>Seja o primeiro a criar uma comunidade!</p>
      </div>

      <div v-else class="communities-grid">
        <div v-for="community in communities" :key="community.id" class="community-card">
          <img :src="community.image || '/default-community.svg'" :alt="community.name" @error="handleImageError">
          <div class="community-info">
            <h3>{{ community.name }}</h3>
            <p class="community-desc">{{ community.description || 'Sem descrição' }}</p>
            <span class="member-count">{{ formatNumber(community.members_count || 0) }} membros</span>
          </div>
          <div class="community-actions">
            <button
              class="btn btn-small"
              :class="{ 'btn-joined': isMember(community.id) }"
              @click="toggleMembership(community)"
              :disabled="!currentUser"
            >
              {{ isMember(community.id) ? 'Sair' : 'Participar' }}
            </button>
            <button
              v-if="community.created_by === currentUser"
              class="btn btn-small btn-danger"
              @click="handleDelete(community)"
            >
              Excluir
            </button>
          </div>
        </div>
      </div>
    </div>

    <!-- Modal Criar Comunidade -->
    <div v-if="showCreateModal" class="modal-overlay" @click.self="showCreateModal = false">
      <div class="modal">
        <div class="modal-header">
          <h2>Criar Comunidade</h2>
          <button class="close-btn" @click="showCreateModal = false">&times;</button>
        </div>
        <div class="modal-body">
          <div class="form-group">
            <label for="community-name">Nome da Comunidade *</label>
            <input
              id="community-name"
              v-model="newCommunity.name"
              type="text"
              placeholder="Ex: Amantes de Vue.js"
              maxlength="100"
            >
          </div>
          <div class="form-group">
            <label for="community-desc">Descrição</label>
            <textarea
              id="community-desc"
              v-model="newCommunity.description"
              placeholder="Descreva sua comunidade..."
              rows="3"
              maxlength="500"
            ></textarea>
          </div>
          <div class="form-group">
            <label for="community-image">URL da Imagem</label>
            <input
              id="community-image"
              v-model="newCommunity.image"
              type="text"
              placeholder="https://exemplo.com/imagem.jpg"
            >
            <div v-if="newCommunity.image" class="image-preview">
              <img :src="newCommunity.image" alt="Preview" @error="handlePreviewError">
            </div>
          </div>
          <div class="form-group">
            <label>Ou faça upload:</label>
            <input type="file" accept="image/*" @change="handleImageUpload">
            <span v-if="uploading" class="upload-status">Enviando...</span>
          </div>
        </div>
        <div class="modal-footer">
          <button class="btn btn-secondary" @click="showCreateModal = false">Cancelar</button>
          <button class="btn btn-primary" @click="handleCreate" :disabled="!newCommunity.name.trim() || creating">
            {{ creating ? 'Criando...' : 'Criar Comunidade' }}
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, computed } from 'vue'
import { useProfileStore } from '../stores/profile'
import { useToastStore } from '../stores/toast'
import api from '../services/api'

const profileStore = useProfileStore()
const toast = useToastStore()

const loading = ref(true)
const communities = ref([])
const showCreateModal = ref(false)
const creating = ref(false)
const uploading = ref(false)
const membershipCache = ref({})

const newCommunity = ref({
  name: '',
  description: '',
  image: ''
})

const currentUser = computed(() => {
  return localStorage.getItem('orkut_current_user')
})

const loadCommunities = async () => {
  loading.value = true
  try {
    communities.value = await profileStore.fetchCommunities()

    // Carregar status de membership para o usuário atual
    if (currentUser.value) {
      const userComms = await profileStore.fetchUserCommunities(currentUser.value)
      membershipCache.value = {}
      userComms.forEach(c => {
        membershipCache.value[c.id] = true
      })
    }
  } catch (error) {
    toast.error('Erro ao carregar comunidades')
  } finally {
    loading.value = false
  }
}

onMounted(loadCommunities)

const isMember = (communityId) => {
  return membershipCache.value[communityId] || false
}

const handleImageError = (e) => {
  e.target.src = '/default-community.svg'
}

const handlePreviewError = (e) => {
  e.target.src = '/default-community.svg'
}

const formatNumber = (num) => {
  if (num >= 1000) {
    return (num / 1000).toFixed(0) + 'k'
  }
  return num.toString()
}

const toggleMembership = async (community) => {
  if (!currentUser.value) {
    toast.warning('Faça login para participar de comunidades')
    return
  }

  try {
    if (isMember(community.id)) {
      await profileStore.leaveCommunity(community.id, currentUser.value)
      membershipCache.value[community.id] = false
      community.members_count = Math.max(0, (community.members_count || 1) - 1)
      toast.info(`Você saiu da comunidade ${community.name}`)
    } else {
      await profileStore.joinCommunity(community.id, currentUser.value)
      membershipCache.value[community.id] = true
      community.members_count = (community.members_count || 0) + 1
      toast.success(`Você entrou na comunidade ${community.name}!`)
    }
  } catch (error) {
    toast.error(error.message)
  }
}

const handleCreate = async () => {
  if (!newCommunity.value.name.trim()) {
    toast.warning('Nome da comunidade é obrigatório')
    return
  }

  if (!currentUser.value) {
    toast.warning('Faça login para criar comunidades')
    return
  }

  creating.value = true
  try {
    await profileStore.createCommunity({
      name: newCommunity.value.name.trim(),
      description: newCommunity.value.description.trim(),
      image: newCommunity.value.image || '/default-community.svg',
      created_by: currentUser.value
    })
    toast.success('Comunidade criada com sucesso!')
    showCreateModal.value = false
    newCommunity.value = { name: '', description: '', image: '' }
    await loadCommunities()
  } catch (error) {
    toast.error(error.message)
  } finally {
    creating.value = false
  }
}

const handleDelete = async (community) => {
  if (!confirm(`Tem certeza que deseja excluir a comunidade "${community.name}"?`)) {
    return
  }

  try {
    await profileStore.deleteCommunity(community.id)
    toast.success('Comunidade excluída com sucesso!')
    await loadCommunities()
  } catch (error) {
    toast.error(error.message)
  }
}

const handleImageUpload = async (event) => {
  const file = event.target.files[0]
  if (!file) return

  uploading.value = true
  try {
    const formData = new FormData()
    formData.append('image', file)

    const response = await api.post('/upload', formData, {
      headers: { 'Content-Type': 'multipart/form-data' }
    })

    newCommunity.value.image = response.data.url
    toast.success('Imagem enviada!')
  } catch (error) {
    toast.error('Erro ao enviar imagem')
  } finally {
    uploading.value = false
  }
}
</script>

<style scoped>
.communities-view {
  padding: 15px 0;
}

.communities-content {
  background: white;
  border: 1px solid #c5d9e8;
  border-radius: 5px;
  padding: 20px;
}

.communities-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
  padding-bottom: 15px;
  border-bottom: 1px solid #e0e0e0;
}

.communities-header h1 {
  font-size: 20px;
  font-weight: normal;
  color: #333;
}

.loading,
.empty-state {
  text-align: center;
  padding: 40px;
  color: #666;
}

.empty-state h2 {
  color: #333;
  margin-bottom: 10px;
}

.communities-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(320px, 1fr));
  gap: 15px;
}

.community-card {
  display: flex;
  gap: 15px;
  padding: 15px;
  background: #f9fbfc;
  border: 1px solid #e5eef5;
  border-radius: 5px;
  align-items: flex-start;
}

.community-card img {
  width: 70px;
  height: 70px;
  border-radius: 5px;
  object-fit: cover;
  border: 1px solid #ddd;
  flex-shrink: 0;
}

.community-info {
  flex: 1;
  min-width: 0;
}

.community-info h3 {
  font-size: 14px;
  color: #315b8e;
  margin-bottom: 5px;
}

.community-desc {
  font-size: 12px;
  color: #666;
  margin-bottom: 5px;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.member-count {
  font-size: 11px;
  color: #999;
}

.community-actions {
  display: flex;
  flex-direction: column;
  gap: 5px;
}

.btn {
  padding: 8px 16px;
  border: none;
  border-radius: 3px;
  font-size: 12px;
  cursor: pointer;
  white-space: nowrap;
}

.btn-small {
  padding: 6px 12px;
  font-size: 11px;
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

.btn-joined {
  background: #e5eef5;
  color: #666;
}

.btn-joined:hover {
  background: #d5dfe8;
}

.btn-danger {
  background: #dc3545;
  color: white;
}

.btn-danger:hover {
  background: #c82333;
}

/* Modal */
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
  background: #6699cc;
  color: white;
  border-radius: 8px 8px 0 0;
}

.modal-header h2 {
  font-size: 16px;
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

.form-group {
  margin-bottom: 15px;
}

.form-group label {
  display: block;
  font-size: 12px;
  color: #666;
  margin-bottom: 5px;
}

.form-group input,
.form-group textarea {
  width: 100%;
  padding: 10px;
  border: 1px solid #ddd;
  border-radius: 4px;
  font-size: 13px;
  box-sizing: border-box;
}

.form-group input:focus,
.form-group textarea:focus {
  outline: none;
  border-color: #6699cc;
}

.image-preview {
  margin-top: 10px;
}

.image-preview img {
  max-width: 100px;
  max-height: 100px;
  border-radius: 5px;
  border: 1px solid #ddd;
}

.upload-status {
  font-size: 11px;
  color: #6699cc;
  margin-left: 10px;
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

@media (max-width: 768px) {
  .communities-grid {
    grid-template-columns: 1fr;
  }

  .modal {
    margin: 10px;
    max-width: none;
  }
}
</style>
