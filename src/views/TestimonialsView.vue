<template>
  <div class="testimonials-view">
    <div class="testimonials-content">
      <div class="testimonials-header">
        <div class="header-left">
          <router-link :to="`/profile/${profileId}`" class="back-link">&larr; voltar ao perfil</router-link>
          <h1>Depoimentos de {{ profileName }}</h1>
        </div>
        <button v-if="!isOwner" class="btn btn-primary" @click="showTestimonialModal = true">
          Escrever Depoimento
        </button>
      </div>

      <div v-if="loading" class="loading">Carregando depoimentos...</div>

      <div v-else-if="testimonials.length === 0" class="empty-state">
        <div class="empty-icon">💬</div>
        <h2>Nenhum depoimento ainda</h2>
        <p>{{ isOwner ? 'Você ainda não recebeu nenhum depoimento.' : `Seja o primeiro a escrever um depoimento para ${profileName}!` }}</p>
        <button v-if="!isOwner" class="btn btn-primary" @click="showTestimonialModal = true">
          Escrever Depoimento
        </button>
      </div>

      <div v-else class="testimonials-list">
        <div v-for="testimonial in testimonials" :key="testimonial.id" class="testimonial-card">
          <div class="testimonial-header">
            <router-link :to="`/profile/${testimonial.from.id}`" class="author-link">
              <img
                :src="testimonial.from.avatar || '/default-avatar.svg'"
                :alt="testimonial.from.name"
                class="author-avatar"
                @error="handleImageError"
              >
              <span class="author-name">{{ testimonial.from.name }}</span>
            </router-link>
            <span class="testimonial-date">{{ formatDate(testimonial.date) }}</span>
          </div>
          <div class="testimonial-body">
            <p class="testimonial-message">{{ testimonial.message }}</p>
          </div>
          <div v-if="canDelete(testimonial)" class="testimonial-actions">
            <button class="btn btn-small btn-danger" @click="handleDelete(testimonial)">
              Excluir
            </button>
          </div>
        </div>
      </div>
    </div>

    <!-- Modal para escrever depoimento -->
    <TestimonialModal
      :show="showTestimonialModal"
      :targetProfile="targetProfile"
      :profiles="allProfiles"
      @close="showTestimonialModal = false"
      @sent="loadTestimonials"
    />
  </div>
</template>

<script setup>
import { ref, computed, onMounted, watch } from 'vue'
import { useRoute } from 'vue-router'
import { useProfileStore } from '../stores/profile'
import { useToastStore } from '../stores/toast'
import TestimonialModal from '../components/TestimonialModal.vue'
import api from '../services/api'

const route = useRoute()
const profileStore = useProfileStore()
const toast = useToastStore()

const loading = ref(true)
const testimonials = ref([])
const targetProfile = ref(null)
const allProfiles = ref([])
const showTestimonialModal = ref(false)

const profileId = computed(() => route.params.username)

const profileName = computed(() => targetProfile.value?.name || 'Usuário')

const isOwner = computed(() => {
  const currentUser = localStorage.getItem('orkut_current_user')
  return currentUser === profileId.value
})

const currentUserId = computed(() => localStorage.getItem('orkut_current_user'))

const canDelete = (testimonial) => {
  // Dono do perfil pode deletar depoimentos recebidos
  // Autor do depoimento pode deletar seu próprio depoimento
  return isOwner.value || testimonial.from.id === currentUserId.value
}

const loadTestimonials = async () => {
  loading.value = true
  try {
    // Carregar perfil com depoimentos
    const profile = await profileStore.fetchProfile(profileId.value)
    targetProfile.value = profile
    testimonials.value = profile.testimonials || []

    // Carregar todos os perfis para o modal
    allProfiles.value = await profileStore.fetchProfiles()

    document.title = `orkut - Depoimentos de ${profile.name}`
  } catch (error) {
    toast.error('Erro ao carregar depoimentos')
  } finally {
    loading.value = false
  }
}

onMounted(loadTestimonials)

watch(() => route.params.username, loadTestimonials)

const handleImageError = (e) => {
  e.target.src = '/default-avatar.svg'
}

const formatDate = (dateString) => {
  if (!dateString) return ''
  const date = new Date(dateString)
  const now = new Date()
  const diffMs = now - date
  const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24))

  if (diffDays === 0) {
    const diffHours = Math.floor(diffMs / (1000 * 60 * 60))
    if (diffHours === 0) {
      const diffMinutes = Math.floor(diffMs / (1000 * 60))
      return diffMinutes <= 1 ? 'agora' : `há ${diffMinutes} minutos`
    }
    return diffHours === 1 ? 'há 1 hora' : `há ${diffHours} horas`
  }
  if (diffDays === 1) return 'ontem'
  if (diffDays < 7) return `há ${diffDays} dias`
  if (diffDays < 30) return `há ${Math.floor(diffDays / 7)} semanas`

  return date.toLocaleDateString('pt-BR', {
    day: '2-digit',
    month: 'long',
    year: 'numeric'
  })
}

const handleDelete = async (testimonial) => {
  if (!confirm('Tem certeza que deseja excluir este depoimento?')) {
    return
  }

  try {
    await api.delete(`/testimonials/${testimonial.id}`)
    toast.success('Depoimento excluído com sucesso!')
    await loadTestimonials()
  } catch (error) {
    toast.error(error.message || 'Erro ao excluir depoimento')
  }
}
</script>

<style scoped>
.testimonials-view {
  padding: 15px 0;
}

.testimonials-content {
  background: white;
  border: 1px solid #c5d9e8;
  border-radius: 5px;
  padding: 20px;
}

.testimonials-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: 20px;
  padding-bottom: 15px;
  border-bottom: 1px solid #e0e0e0;
}

.header-left {
  display: flex;
  flex-direction: column;
  gap: 5px;
}

.back-link {
  font-size: 11px;
  color: #315b8e;
  text-decoration: none;
}

.back-link:hover {
  text-decoration: underline;
}

.testimonials-header h1 {
  font-size: 20px;
  font-weight: normal;
  color: #333;
  margin: 0;
}

.loading {
  text-align: center;
  padding: 40px;
  color: #666;
}

.empty-state {
  text-align: center;
  padding: 60px 20px;
}

.empty-icon {
  font-size: 48px;
  margin-bottom: 15px;
}

.empty-state h2 {
  color: #333;
  font-size: 18px;
  font-weight: normal;
  margin-bottom: 10px;
}

.empty-state p {
  color: #666;
  font-size: 14px;
  margin-bottom: 20px;
}

.testimonials-list {
  display: flex;
  flex-direction: column;
  gap: 15px;
}

.testimonial-card {
  background: #fff9fc;
  border: 1px solid #f5e0ec;
  border-radius: 8px;
  padding: 15px;
}

.testimonial-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 12px;
}

.author-link {
  display: flex;
  align-items: center;
  gap: 10px;
  text-decoration: none;
}

.author-avatar {
  width: 45px;
  height: 45px;
  border-radius: 5px;
  object-fit: cover;
  border: 1px solid #ddd;
}

.author-name {
  font-size: 14px;
  font-weight: bold;
  color: #315b8e;
}

.author-link:hover .author-name {
  text-decoration: underline;
}

.testimonial-date {
  font-size: 11px;
  color: #999;
}

.testimonial-body {
  padding-left: 55px;
}

.testimonial-message {
  font-size: 13px;
  color: #333;
  line-height: 1.6;
  margin: 0;
  font-style: italic;
  white-space: pre-wrap;
}

.testimonial-actions {
  padding-left: 55px;
  margin-top: 10px;
}

.btn {
  padding: 10px 20px;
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
  background: #ed0080;
  color: white;
}

.btn-primary:hover {
  background: #d10070;
}

.btn-danger {
  background: #dc3545;
  color: white;
}

.btn-danger:hover {
  background: #c82333;
}

@media (max-width: 768px) {
  .testimonials-header {
    flex-direction: column;
    gap: 15px;
  }

  .testimonial-body,
  .testimonial-actions {
    padding-left: 0;
  }
}
</style>
