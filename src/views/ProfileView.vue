<template>
  <div class="profile-view">
    <div v-if="loading" class="loading">Carregando perfil...</div>

    <div v-else-if="!profile" class="error">
      <h2>Perfil não encontrado</h2>
      <p>O perfil que você está procurando não existe.</p>
      <router-link to="/" class="btn btn-primary">Voltar ao início</router-link>
    </div>

    <div v-else class="profile-layout">
      <!-- Left Column - Sidebar -->
      <ProfileSidebar :profile="profile" @add-friend="handleAddFriend" />

      <!-- Main Column - Content -->
      <div class="main-column">
        <div class="profile-content">
          <!-- Profile Header -->
          <div class="profile-header-row">
            <h1 class="profile-name">{{ profile.name }}</h1>
            <button class="btn-share" @click="showShareModal = true" title="Compartilhar perfil">
              <span class="share-icon">📤</span>
              <span>compartilhar</span>
            </button>
          </div>

          <!-- Stats Row -->
          <ProfileStats
            :stats="profileStats"
            :trustLevel="trustLevel"
            @navigate="handleNavigate"
          />

          <!-- Social Info Table -->
          <SocialInfo
            :profile="profile"
            :isOwner="isOwner"
            @edit="showEditModal = true"
          />

          <!-- Resumo de Recados -->
          <div v-if="scraps.length > 0" class="summary-section">
            <div class="summary-header">
              <span class="summary-title">recados</span>
              <router-link :to="`/scraps/${profile.id}`" class="summary-link">ver todos</router-link>
            </div>
            <div class="scraps-preview">
              <div v-for="scrap in recentScraps" :key="scrap.id" class="scrap-item">
                <router-link :to="`/profile/${scrap.from_id}`" class="scrap-avatar">
                  <img :src="scrap.from_avatar || '/default-avatar.svg'" :alt="scrap.from_name" @error="handleImageError">
                </router-link>
                <div class="scrap-content">
                  <router-link :to="`/profile/${scrap.from_id}`" class="scrap-from">{{ scrap.from_name }}</router-link>
                  <p class="scrap-message">{{ truncateText(scrap.message, 100) }}</p>
                  <span class="scrap-date">{{ formatDate(scrap.created_at) }}</span>
                </div>
              </div>
            </div>
          </div>

          <!-- Seção de Depoimentos -->
          <div class="summary-section testimonials-section">
            <div class="summary-header">
              <span class="summary-title">depoimentos</span>
              <span v-if="profile.testimonials && profile.testimonials.length > 0" class="summary-count">({{ profile.testimonials.length }})</span>
              <router-link :to="`/testimonials/${profile.id}`" class="summary-link">ver todos</router-link>
            </div>

            <!-- Botão para escrever depoimento (se não for o dono do perfil) -->
            <div v-if="!isOwner" class="write-testimonial">
              <button class="btn btn-testimonial" @click="showTestimonialModal = true">
                Escrever depoimento
              </button>
            </div>

            <!-- Lista de depoimentos -->
            <div v-if="profile.testimonials && profile.testimonials.length > 0" class="testimonials-preview">
              <div v-for="testimonial in recentTestimonials" :key="testimonial.id" class="testimonial-item">
                <router-link :to="`/profile/${testimonial.from.id}`" class="testimonial-avatar">
                  <img :src="testimonial.from.avatar || '/default-avatar.svg'" :alt="testimonial.from.name" @error="handleImageError">
                </router-link>
                <div class="testimonial-content">
                  <router-link :to="`/profile/${testimonial.from.id}`" class="testimonial-from">{{ testimonial.from.name }}</router-link>
                  <p class="testimonial-message">{{ truncateText(testimonial.message, 150) }}</p>
                  <span class="testimonial-date">{{ formatDate(testimonial.date) }}</span>
                </div>
              </div>
            </div>

            <!-- Estado vazio -->
            <div v-else class="empty-testimonials">
              <p>{{ isOwner ? 'Você ainda não recebeu nenhum depoimento.' : 'Nenhum depoimento ainda. Seja o primeiro!' }}</p>
            </div>
          </div>

          <!-- Resumo de Fotos -->
          <div v-if="recentPhotos.length > 0" class="summary-section">
            <div class="summary-header">
              <span class="summary-title">fotos</span>
              <router-link :to="`/photos/${profile.id}`" class="summary-link">ver todas</router-link>
            </div>
            <div class="photos-preview">
              <router-link
                v-for="photo in recentPhotos"
                :key="photo.id"
                :to="`/photos/${profile.id}`"
                class="photo-thumb"
              >
                <img :src="photo.url" :alt="'Foto'" @error="handleImageError">
              </router-link>
            </div>
          </div>
        </div>
      </div>

      <!-- Right Column - Friends & Communities -->
      <div class="right-column">
        <FriendsBox :friends="friends" />
        <CommunitiesBox :communities="communities" />
      </div>
    </div>

    <!-- Edit Profile Modal -->
    <EditProfileModal
      :show="showEditModal"
      :profile="profile"
      @close="showEditModal = false"
      @save="handleSaveProfile"
    />

    <!-- Testimonial Modal -->
    <TestimonialModal
      :show="showTestimonialModal"
      :targetProfile="profile"
      :profiles="allProfiles"
      @close="showTestimonialModal = false"
      @sent="loadProfile"
    />

    <!-- Share Profile Modal -->
    <ShareProfileModal
      :show="showShareModal"
      :profile="profile"
      :stats="shareStats"
      :trustLevel="trustLevel"
      :friends="friends"
      :communities="communities"
      :testimonials="profile?.testimonials || []"
      @close="showShareModal = false"
    />
  </div>
</template>

<script setup>
import { ref, computed, onMounted, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useProfileStore } from '../stores/profile'
import { useToastStore } from '../stores/toast'
import ProfileSidebar from '../components/ProfileSidebar.vue'
import ProfileStats from '../components/ProfileStats.vue'
import SocialInfo from '../components/SocialInfo.vue'
import FriendsBox from '../components/FriendsBox.vue'
import CommunitiesBox from '../components/CommunitiesBox.vue'
import EditProfileModal from '../components/EditProfileModal.vue'
import TestimonialModal from '../components/TestimonialModal.vue'
import ShareProfileModal from '../components/ShareProfileModal.vue'

const route = useRoute()
const router = useRouter()
const profileStore = useProfileStore()
const toast = useToastStore()

const loading = ref(true)
const profile = ref(null)
const friends = ref([])
const scraps = ref([])
const allProfiles = ref([])
const showEditModal = ref(false)
const showTestimonialModal = ref(false)
const showShareModal = ref(false)

const communities = ref([])

const isOwner = computed(() => {
  const currentUser = localStorage.getItem('orkut_current_user')
  return currentUser === profile.value?.id
})

const profileStats = computed(() => {
  return {
    scraps: scraps.value.length,
    photos: profileStore.photoCount,
    videos: 0,
    fans: profileStore.testimonialCount
  }
})

const trustLevel = ref({
  trust: 3,
  cool: 2,
  sexy: 3
})

// Stats para compartilhamento
const shareStats = computed(() => ({
  scraps: scraps.value.length,
  photos: recentPhotos.value.length,
  testimonials: profile.value?.testimonials?.length || 0
}))

// Computed para resumos
const recentScraps = computed(() => {
  return scraps.value.slice(0, 3)
})

const recentTestimonials = computed(() => {
  return (profile.value?.testimonials || []).slice(0, 3)
})

const recentPhotos = computed(() => {
  if (!profile.value?.albums) return []
  const allPhotos = []
  profile.value.albums.forEach(album => {
    if (album.photos) {
      album.photos.forEach(photo => allPhotos.push(photo))
    }
  })
  return allPhotos.slice(0, 6)
})

// Funções auxiliares
const truncateText = (text, maxLength) => {
  if (!text) return ''
  if (text.length <= maxLength) return text
  return text.substring(0, maxLength) + '...'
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

  return date.toLocaleDateString('pt-BR')
}

const handleImageError = (e) => {
  e.target.src = '/default-avatar.svg'
}

const loadProfile = async () => {
  loading.value = true
  try {
    const username = route.params.username
    profile.value = await profileStore.fetchProfile(username)

    // Load friends (all other profiles)
    allProfiles.value = await profileStore.fetchProfiles()
    friends.value = allProfiles.value.filter(p => p.id !== username)

    // Load scraps
    scraps.value = await profileStore.fetchScraps(username)

    // Load user communities
    try {
      const userCommunities = await profileStore.fetchUserCommunities(username)
      communities.value = userCommunities.map(c => ({
        id: c.id,
        name: c.name,
        image: c.image,
        membersCount: c.members_count || 0
      }))
    } catch (e) {
      communities.value = []
    }

    // Update page title
    document.title = `orkut - ${profile.value.name}`
  } catch (error) {
    console.error('Erro ao carregar perfil:', error)
    profile.value = null
  } finally {
    loading.value = false
  }
}

onMounted(loadProfile)

watch(() => route.params.username, loadProfile)

const handleAddFriend = () => {
  toast.info('Funcionalidade em desenvolvimento')
}

const handleNavigate = (section) => {
  if (section === 'scraps') {
    router.push(`/scraps/${profile.value.id}`)
  } else if (section === 'photos') {
    router.push(`/photos/${profile.value.id}`)
  } else if (section === 'testimonials') {
    router.push(`/testimonials/${profile.value.id}`)
  }
}

const handleSaveProfile = async (updates) => {
  try {
    await profileStore.updateProfile(profile.value.id, updates)
    toast.success('Perfil atualizado com sucesso!')
    showEditModal.value = false
    await loadProfile()
  } catch (error) {
    toast.error('Erro ao atualizar perfil')
  }
}
</script>

<style scoped>
.profile-view {
  padding: 15px 0;
}

.loading,
.error {
  text-align: center;
  padding: 50px;
  background: white;
  border: 1px solid #c5d9e8;
  border-radius: 5px;
}

.error h2 {
  color: #333;
  margin-bottom: 10px;
}

.error p {
  color: #666;
  margin-bottom: 20px;
}

.profile-layout {
  display: flex;
  gap: 15px;
}

.main-column {
  flex: 1;
  min-width: 0;
}

.profile-content {
  background: white;
  border: 1px solid #c5d9e8;
  border-radius: 5px;
  padding: 15px;
}

.profile-header-row {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: 15px;
  margin-bottom: 10px;
}

.profile-name {
  font-size: 24px;
  font-weight: normal;
  color: #333;
  margin: 0;
}

.btn-share {
  display: flex;
  align-items: center;
  gap: 5px;
  padding: 6px 12px;
  background: none;
  color: #315b8e;
  border: 1px solid #c5d9e8;
  border-radius: 3px;
  font-size: 12px;
  cursor: pointer;
  transition: all 0.2s;
  white-space: nowrap;
}

.btn-share:hover {
  background: #f0f7fc;
  border-color: #6699cc;
}

.btn-share .share-icon {
  font-size: 14px;
}

.right-column {
  width: 250px;
  flex-shrink: 0;
}

.btn {
  padding: 10px 20px;
  border: none;
  border-radius: 3px;
  font-size: 13px;
  cursor: pointer;
  text-decoration: none;
  display: inline-block;
}

.btn-primary {
  background: #6699cc;
  color: white;
}

.btn-primary:hover {
  background: #5588bb;
}

@media (max-width: 1024px) {
  .profile-layout {
    flex-direction: column;
  }

  .right-column {
    width: 100%;
    display: flex;
    gap: 15px;
  }

  .right-column > * {
    flex: 1;
  }
}

@media (max-width: 768px) {
  .right-column {
    flex-direction: column;
  }
}

/* Summary Sections */
.summary-section {
  margin-top: 20px;
  padding-top: 15px;
  border-top: 1px solid #e5eef5;
}

.summary-header {
  display: flex;
  align-items: center;
  gap: 5px;
  margin-bottom: 10px;
}

.summary-title {
  font-size: 13px;
  font-weight: bold;
  color: #ed0080;
}

.summary-count {
  font-size: 12px;
  color: #999;
}

.summary-link {
  margin-left: auto;
  font-size: 11px;
  color: #315b8e;
  text-decoration: none;
}

.summary-link:hover {
  text-decoration: underline;
}

/* Scraps Preview */
.scraps-preview {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.scrap-item {
  display: flex;
  gap: 10px;
  padding: 10px;
  background: #f9fbfc;
  border-radius: 5px;
  border: 1px solid #e5eef5;
}

.scrap-avatar img {
  width: 40px;
  height: 40px;
  border-radius: 3px;
  object-fit: cover;
  border: 1px solid #ddd;
}

.scrap-content {
  flex: 1;
  min-width: 0;
}

.scrap-from {
  font-size: 12px;
  font-weight: bold;
  color: #315b8e;
  text-decoration: none;
}

.scrap-from:hover {
  text-decoration: underline;
}

.scrap-message {
  font-size: 12px;
  color: #333;
  margin: 5px 0;
  line-height: 1.4;
}

.scrap-date {
  font-size: 10px;
  color: #999;
}

/* Testimonials Preview */
.testimonials-preview {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.testimonial-item {
  display: flex;
  gap: 10px;
  padding: 10px;
  background: #fff9fc;
  border-radius: 5px;
  border: 1px solid #f5e0ec;
}

.testimonial-avatar img {
  width: 40px;
  height: 40px;
  border-radius: 3px;
  object-fit: cover;
  border: 1px solid #ddd;
}

.testimonial-content {
  flex: 1;
  min-width: 0;
}

.testimonial-from {
  font-size: 12px;
  font-weight: bold;
  color: #315b8e;
  text-decoration: none;
}

.testimonial-from:hover {
  text-decoration: underline;
}

.testimonial-message {
  font-size: 12px;
  color: #333;
  margin: 5px 0;
  line-height: 1.4;
  font-style: italic;
}

.testimonial-date {
  font-size: 10px;
  color: #999;
}

.write-testimonial {
  margin-bottom: 15px;
}

.btn-testimonial {
  background: #ed0080;
  color: white;
  padding: 8px 16px;
  border: none;
  border-radius: 3px;
  font-size: 12px;
  cursor: pointer;
}

.btn-testimonial:hover {
  background: #d10070;
}

.empty-testimonials {
  padding: 20px;
  text-align: center;
  background: #fff9fc;
  border: 1px dashed #f5e0ec;
  border-radius: 5px;
}

.empty-testimonials p {
  font-size: 12px;
  color: #999;
  margin: 0;
}

/* Photos Preview */
.photos-preview {
  display: grid;
  grid-template-columns: repeat(6, 1fr);
  gap: 8px;
}

.photo-thumb {
  aspect-ratio: 1;
  overflow: hidden;
  border-radius: 3px;
  border: 1px solid #ddd;
}

.photo-thumb img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  transition: transform 0.2s;
}

.photo-thumb:hover img {
  transform: scale(1.05);
}

@media (max-width: 600px) {
  .photos-preview {
    grid-template-columns: repeat(3, 1fr);
  }
}
</style>
