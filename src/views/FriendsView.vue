<template>
  <div class="friends-view">
    <div class="friends-layout">
      <!-- Left Column - Sidebar -->
      <ProfileSidebar v-if="profile" :profile="profile" />

      <!-- Main Column - Friends List -->
      <div class="main-column">
        <div class="friends-content">
          <div class="friends-header">
            <h1>Amigos</h1>
            <span class="friends-count">({{ friends.length }})</span>
          </div>

          <div v-if="loading" class="loading">Carregando amigos...</div>

          <div v-else-if="friends.length === 0" class="empty-state">
            Nenhum amigo ainda. Convide seus amigos para o Orkut!
          </div>

          <div v-else class="friends-grid">
            <router-link
              v-for="friend in friends"
              :key="friend.id"
              :to="`/profile/${friend.id}`"
              class="friend-card"
            >
              <img
                :src="friend.avatar || '/default-avatar.svg'"
                :alt="friend.name"
                @error="handleImageError"
              >
              <div class="friend-info">
                <span class="friend-name">{{ friend.name }}</span>
                <span class="friend-status">{{ friend.status || 'Solteiro(a)' }}</span>
                <span class="friend-location">{{ friend.city || 'Brasil' }}</span>
              </div>
            </router-link>
          </div>
        </div>
      </div>

      <!-- Right Column -->
      <div class="right-column">
        <CommunitiesBox :communities="communities" />
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, watch } from 'vue'
import { useRoute } from 'vue-router'
import { useProfileStore } from '../stores/profile'
import ProfileSidebar from '../components/ProfileSidebar.vue'
import CommunitiesBox from '../components/CommunitiesBox.vue'

const route = useRoute()
const profileStore = useProfileStore()

const loading = ref(true)
const profile = ref(null)
const friends = ref([])

const communities = ref([
  { id: 1, name: 'Codante.io', image: 'https://via.placeholder.com/70?text=CD', membersCount: 10000 },
  { id: 2, name: 'GitHub', image: 'https://github.githubassets.com/images/modules/logos_page/GitHub-Mark.png', membersCount: 8000 },
  { id: 3, name: 'LinkedIn', image: 'https://via.placeholder.com/70?text=in', membersCount: 9000 }
])

const username = computed(() => route.params.username)

const loadData = async () => {
  loading.value = true
  try {
    profile.value = await profileStore.fetchProfile(username.value)
    const allProfiles = await profileStore.fetchProfiles()
    friends.value = allProfiles.filter(p => p.id !== username.value)

    document.title = `orkut - amigos de ${profile.value.name}`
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
</script>

<style scoped>
.friends-view {
  padding: 15px 0;
}

.friends-layout {
  display: flex;
  gap: 15px;
}

.main-column {
  flex: 1;
  min-width: 0;
}

.friends-content {
  background: white;
  border: 1px solid #c5d9e8;
  border-radius: 5px;
  padding: 15px;
}

.friends-header {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-bottom: 20px;
  padding-bottom: 10px;
  border-bottom: 1px solid #e0e0e0;
}

.friends-header h1 {
  font-size: 18px;
  font-weight: normal;
  color: #333;
}

.friends-count {
  color: #666;
  font-size: 14px;
}

.friends-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(200px, 1fr));
  gap: 15px;
}

.friend-card {
  display: flex;
  gap: 12px;
  padding: 12px;
  background: #f9fbfc;
  border: 1px solid #e5eef5;
  border-radius: 5px;
  text-decoration: none;
  transition: background 0.2s;
}

.friend-card:hover {
  background: #eef5fa;
}

.friend-card img {
  width: 70px;
  height: 70px;
  border-radius: 3px;
  object-fit: cover;
  border: 1px solid #ddd;
}

.friend-info {
  display: flex;
  flex-direction: column;
}

.friend-name {
  color: #315b8e;
  font-weight: bold;
  font-size: 13px;
  margin-bottom: 3px;
}

.friend-status {
  color: #666;
  font-size: 11px;
  margin-bottom: 2px;
}

.friend-location {
  color: #999;
  font-size: 11px;
}

.right-column {
  width: 250px;
  flex-shrink: 0;
}

.loading,
.empty-state {
  text-align: center;
  padding: 30px;
  color: #666;
}

@media (max-width: 1024px) {
  .friends-layout {
    flex-direction: column;
  }

  .right-column {
    width: 100%;
  }
}
</style>
