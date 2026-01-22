<template>
  <div class="scraps-view">
    <div class="scraps-layout">
      <!-- Left Column - Sidebar -->
      <ProfileSidebar v-if="profile" :profile="profile" />

      <!-- Main Column - Scraps -->
      <div class="main-column">
        <div class="scraps-content">
          <div class="scraps-header">
            <h1>Página de recados</h1>
            <button class="btn btn-primary" @click="showScrapModal = true">
              + Enviar Recado
            </button>
          </div>

          <!-- Quick Scrap Box -->
          <div class="quick-scrap-box">
            <p class="hint">Clique para deixar um recado para seus amigos, para postar uma foto, vídeo e mais.</p>
            <form @submit.prevent="sendQuickScrap">
              <select v-model="quickScrap.from" class="form-select">
                <option value="">Selecione seu perfil</option>
                <option v-for="p in profiles" :key="p.id" :value="p.id">{{ p.name }}</option>
              </select>
              <textarea
                v-model="quickScrap.message"
                class="form-textarea"
                placeholder="Escreva um recado..."
                rows="2"
              ></textarea>
              <div class="quick-actions">
                <button type="submit" class="btn btn-small" :disabled="!quickScrap.from || !quickScrap.message">
                  postar
                </button>
                <button type="button" class="btn btn-small btn-secondary" @click="clearQuickScrap">
                  cancelar
                </button>
              </div>
            </form>
          </div>

          <!-- Scraps List -->
          <div v-if="loading" class="loading">Carregando recados...</div>

          <div v-else-if="scraps.length === 0" class="empty-state">
            Nenhum recado ainda. Seja o primeiro a enviar!
          </div>

          <div v-else class="scraps-list">
            <div v-for="scrap in scraps" :key="scrap.id" class="scrap-item">
              <router-link :to="`/profile/${scrap.from_id}`" class="scrap-avatar">
                <img :src="scrap.from_avatar || '/default-avatar.svg'" :alt="scrap.from_name" @error="handleImageError">
              </router-link>
              <div class="scrap-content">
                <router-link :to="`/profile/${scrap.from_id}`" class="scrap-author">
                  {{ scrap.from_name }}
                </router-link>
                <div class="scrap-message">{{ scrap.message }}</div>
                <div class="scrap-date">{{ formatDate(scrap.created_at) }}</div>
                <div class="scrap-actions" v-if="isOwner">
                  <a href="#" @click.prevent="deleteScrap(scrap.id)">excluir</a>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Right Column - Friends -->
      <div class="right-column">
        <FriendsBox :friends="friends" />
      </div>
    </div>

    <!-- Scrap Modal -->
    <ScrapModal
      :show="showScrapModal"
      :profiles="profiles"
      :toProfileId="username"
      @close="showScrapModal = false"
      @send="handleSendScrap"
    />
  </div>
</template>

<script setup>
import { ref, computed, onMounted, watch } from 'vue'
import { useRoute } from 'vue-router'
import { useProfileStore } from '../stores/profile'
import { useToastStore } from '../stores/toast'
import ProfileSidebar from '../components/ProfileSidebar.vue'
import FriendsBox from '../components/FriendsBox.vue'
import ScrapModal from '../components/ScrapModal.vue'

const route = useRoute()
const profileStore = useProfileStore()
const toast = useToastStore()

const loading = ref(true)
const profile = ref(null)
const profiles = ref([])
const friends = ref([])
const scraps = ref([])
const showScrapModal = ref(false)

const quickScrap = ref({
  from: '',
  message: ''
})

const username = computed(() => route.params.username)

const isOwner = computed(() => {
  const currentUser = localStorage.getItem('orkut_current_user')
  return currentUser === username.value
})

const loadData = async () => {
  loading.value = true
  try {
    profile.value = await profileStore.fetchProfile(username.value)
    profiles.value = await profileStore.fetchProfiles()
    friends.value = profiles.value.filter(p => p.id !== username.value)
    scraps.value = await profileStore.fetchScraps(username.value)

    document.title = `orkut - recados de ${profile.value.name}`
  } catch (error) {
    console.error('Erro ao carregar dados:', error)
  } finally {
    loading.value = false
  }
}

onMounted(loadData)

watch(() => route.params.username, loadData)

const handleImageError = (e) => {
  e.target.src = '/default-avatar.svg'
}

const formatDate = (dateStr) => {
  const date = new Date(dateStr)
  return date.toLocaleDateString('pt-BR')
}

const sendQuickScrap = async () => {
  if (!quickScrap.value.from || !quickScrap.value.message) return

  try {
    await profileStore.sendScrap(username.value, quickScrap.value.from, quickScrap.value.message)
    toast.success('Recado enviado!')
    clearQuickScrap()
    scraps.value = await profileStore.fetchScraps(username.value)
  } catch (error) {
    toast.error('Erro ao enviar recado')
  }
}

const clearQuickScrap = () => {
  quickScrap.value = { from: '', message: '' }
}

const handleSendScrap = async (data) => {
  try {
    await profileStore.sendScrap(data.to, data.from, data.message)
    toast.success('Recado enviado!')
    showScrapModal.value = false
    scraps.value = await profileStore.fetchScraps(username.value)
  } catch (error) {
    toast.error('Erro ao enviar recado')
  }
}

const deleteScrap = async (scrapId) => {
  if (!confirm('Tem certeza que deseja excluir este recado?')) return

  try {
    await profileStore.deleteScrap(scrapId)
    toast.success('Recado excluído!')
    scraps.value = await profileStore.fetchScraps(username.value)
  } catch (error) {
    toast.error('Erro ao excluir recado')
  }
}
</script>

<style scoped>
.scraps-view {
  padding: 15px 0;
}

.scraps-layout {
  display: flex;
  gap: 15px;
}

.main-column {
  flex: 1;
  min-width: 0;
}

.scraps-content {
  background: white;
  border: 1px solid #c5d9e8;
  border-radius: 5px;
  padding: 15px;
}

.scraps-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 15px;
  padding-bottom: 10px;
  border-bottom: 1px solid #e0e0e0;
}

.scraps-header h1 {
  font-size: 18px;
  font-weight: normal;
  color: #333;
}

/* Quick Scrap Box */
.quick-scrap-box {
  background: #f5f9fc;
  border: 1px solid #c5d9e8;
  border-radius: 5px;
  padding: 15px;
  margin-bottom: 20px;
}

.quick-scrap-box .hint {
  font-size: 12px;
  color: #666;
  margin-bottom: 10px;
}

.quick-scrap-box .form-select {
  width: 200px;
  padding: 6px 10px;
  border: 1px solid #ccc;
  border-radius: 3px;
  font-size: 12px;
  margin-bottom: 8px;
}

.quick-scrap-box .form-textarea {
  width: 100%;
  padding: 8px 10px;
  border: 1px solid #ccc;
  border-radius: 3px;
  font-size: 13px;
  resize: vertical;
  margin-bottom: 8px;
}

.quick-actions {
  display: flex;
  gap: 8px;
}

/* Scraps List */
.scraps-list {
  display: flex;
  flex-direction: column;
  gap: 15px;
}

.scrap-item {
  display: flex;
  gap: 12px;
  padding: 12px;
  background: #f9fbfc;
  border: 1px solid #e5eef5;
  border-radius: 5px;
}

.scrap-avatar img {
  width: 60px;
  height: 60px;
  border-radius: 3px;
  object-fit: cover;
  border: 1px solid #ddd;
}

.scrap-content {
  flex: 1;
}

.scrap-author {
  color: #315b8e;
  font-weight: bold;
  font-size: 13px;
  text-decoration: none;
}

.scrap-author:hover {
  text-decoration: underline;
}

.scrap-message {
  margin: 8px 0;
  color: #333;
  font-size: 13px;
  line-height: 1.5;
}

.scrap-date {
  color: #999;
  font-size: 11px;
}

.scrap-actions {
  margin-top: 5px;
}

.scrap-actions a {
  color: #999;
  font-size: 11px;
  text-decoration: none;
}

.scrap-actions a:hover {
  color: #e74c3c;
  text-decoration: underline;
}

.right-column {
  width: 250px;
  flex-shrink: 0;
}

.btn {
  padding: 8px 16px;
  border: none;
  border-radius: 3px;
  font-size: 12px;
  cursor: pointer;
}

.btn-small {
  padding: 5px 12px;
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

.loading,
.empty-state {
  text-align: center;
  padding: 30px;
  color: #666;
}

@media (max-width: 1024px) {
  .scraps-layout {
    flex-direction: column;
  }

  .right-column {
    width: 100%;
  }
}
</style>
