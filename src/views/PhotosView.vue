<template>
  <div class="photos-view">
    <div class="photos-layout">
      <!-- Left Column - Sidebar -->
      <ProfileSidebar v-if="profile" :profile="profile" />

      <!-- Main Column - Photos -->
      <div class="main-column">
        <div class="photos-content">
          <div class="photos-header">
            <h1>Fotos</h1>
            <button class="btn btn-primary" @click="showCreateAlbumModal = true">
              + Criar Álbum
            </button>
          </div>

          <!-- Albums List -->
          <div v-if="loading" class="loading">Carregando fotos...</div>

          <div v-else-if="!albums || albums.length === 0" class="empty-state">
            Nenhum álbum criado ainda. Clique em "Criar Álbum" para começar!
          </div>

          <div v-else class="albums-grid">
            <div v-for="album in albums" :key="album.id" class="album-card">
              <div class="album-header">
                <h3>{{ album.name }}</h3>
                <span class="photo-count">({{ album.photos?.length || 0 }}/6 fotos)</span>
              </div>

              <div class="album-photos" v-if="album.photos && album.photos.length > 0">
                <div
                  v-for="photo in album.photos"
                  :key="photo.id"
                  class="photo-thumb"
                  @click="openPhotoViewer(photo)"
                >
                  <img :src="photo.url" :alt="'Foto'" @error="handleImageError">
                </div>
              </div>

              <div v-else class="no-photos">
                Nenhuma foto neste álbum
              </div>

              <div class="album-actions" v-if="isOwner && (album.photos?.length || 0) < 6">
                <button class="btn btn-small" @click="openAddPhotoModal(album)">
                  + Adicionar Foto
                </button>
              </div>
              <div class="album-actions" v-else-if="isOwner">
                <span class="album-full">Álbum completo</span>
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

    <!-- Create Album Modal -->
    <Teleport to="body">
      <div v-if="showCreateAlbumModal" class="modal-overlay" @click.self="showCreateAlbumModal = false">
        <div class="modal-container">
          <div class="modal-header">
            <span class="modal-title">Criar Álbum</span>
            <button class="modal-close" @click="showCreateAlbumModal = false">&times;</button>
          </div>
          <div class="modal-body">
            <form @submit.prevent="handleCreateAlbum">
              <div class="form-group">
                <label>Nome do Álbum:</label>
                <input type="text" v-model="newAlbumName" class="form-input" required placeholder="Ex: Festa 2025">
              </div>
              <div class="form-actions">
                <button type="button" class="btn btn-secondary" @click="showCreateAlbumModal = false">Cancelar</button>
                <button type="submit" class="btn btn-primary" :disabled="!newAlbumName || creatingAlbum">
                  {{ creatingAlbum ? 'Criando...' : 'Criar' }}
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </Teleport>

    <!-- Add Photo Modal -->
    <Teleport to="body">
      <div v-if="showAddPhotoModal" class="modal-overlay" @click.self="showAddPhotoModal = false">
        <div class="modal-container">
          <div class="modal-header">
            <span class="modal-title">Adicionar Foto</span>
            <button class="modal-close" @click="showAddPhotoModal = false">&times;</button>
          </div>
          <div class="modal-body">
            <form @submit.prevent="handleAddPhoto">
              <div class="form-group">
                <label>Selecione uma imagem:</label>
                <input type="file" ref="photoInput" accept="image/*" @change="handlePhotoSelect" class="form-input">
                <div class="form-hint">Máximo 5MB por imagem</div>
              </div>
              <div v-if="photoPreview" class="photo-preview">
                <img :src="photoPreview" alt="Preview">
                <span v-if="uploadingPhoto">Enviando...</span>
                <span v-else-if="photoUrl" class="success">Upload concluído!</span>
              </div>
              <div class="form-actions">
                <button type="button" class="btn btn-secondary" @click="showAddPhotoModal = false">Cancelar</button>
                <button type="submit" class="btn btn-primary" :disabled="!photoUrl || addingPhoto">
                  {{ addingPhoto ? 'Adicionando...' : 'Adicionar' }}
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </Teleport>

    <!-- Photo Viewer -->
    <Teleport to="body">
      <div v-if="viewingPhoto" class="photo-viewer" @click="viewingPhoto = null">
        <button class="close-viewer" @click="viewingPhoto = null">&times;</button>
        <img :src="viewingPhoto.url" :alt="'Foto'" @click.stop>
      </div>
    </Teleport>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, watch } from 'vue'
import { useRoute } from 'vue-router'
import { useProfileStore } from '../stores/profile'
import { useToastStore } from '../stores/toast'
import { uploadImage } from '../services/api'
import ProfileSidebar from '../components/ProfileSidebar.vue'
import FriendsBox from '../components/FriendsBox.vue'

const route = useRoute()
const profileStore = useProfileStore()
const toast = useToastStore()

const loading = ref(true)
const profile = ref(null)
const friends = ref([])
const albums = ref([])

// Create Album
const showCreateAlbumModal = ref(false)
const newAlbumName = ref('')
const creatingAlbum = ref(false)

// Add Photo
const showAddPhotoModal = ref(false)
const selectedAlbum = ref(null)
const photoPreview = ref('')
const photoUrl = ref('')
const uploadingPhoto = ref(false)
const addingPhoto = ref(false)

// Photo Viewer
const viewingPhoto = ref(null)

const username = computed(() => route.params.username)

const isOwner = computed(() => {
  const currentUser = localStorage.getItem('orkut_current_user')
  return currentUser === username.value
})

const loadData = async () => {
  loading.value = true
  try {
    profile.value = await profileStore.fetchProfile(username.value)
    albums.value = profile.value.albums || []

    const allProfiles = await profileStore.fetchProfiles()
    friends.value = allProfiles.filter(p => p.id !== username.value)

    document.title = `orkut - fotos de ${profile.value.name}`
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

const handleCreateAlbum = async () => {
  if (!newAlbumName.value) return

  creatingAlbum.value = true
  try {
    await profileStore.createAlbum(username.value, newAlbumName.value)
    toast.success('Álbum criado com sucesso!')
    showCreateAlbumModal.value = false
    newAlbumName.value = ''
    await loadData()
  } catch (error) {
    toast.error('Erro ao criar álbum')
  } finally {
    creatingAlbum.value = false
  }
}

const openAddPhotoModal = (album) => {
  selectedAlbum.value = album
  photoPreview.value = ''
  photoUrl.value = ''
  showAddPhotoModal.value = true
}

const handlePhotoSelect = async (event) => {
  const file = event.target.files[0]
  if (!file) return

  if (file.size > 5 * 1024 * 1024) {
    toast.warning('A imagem deve ter no máximo 5MB')
    return
  }

  // Show preview
  const reader = new FileReader()
  reader.onload = (e) => {
    photoPreview.value = e.target.result
  }
  reader.readAsDataURL(file)

  // Upload
  uploadingPhoto.value = true
  try {
    const result = await uploadImage(file)
    photoUrl.value = result.url
  } catch (error) {
    toast.error('Erro ao fazer upload da imagem')
    photoPreview.value = ''
  } finally {
    uploadingPhoto.value = false
  }
}

const handleAddPhoto = async () => {
  if (!photoUrl.value || !selectedAlbum.value) return

  addingPhoto.value = true
  try {
    await profileStore.addPhotoToAlbum(selectedAlbum.value.id, photoUrl.value)
    toast.success('Foto adicionada com sucesso!')
    showAddPhotoModal.value = false
    await loadData()
  } catch (error) {
    toast.error(error.response?.data?.error || 'Erro ao adicionar foto')
  } finally {
    addingPhoto.value = false
  }
}

const openPhotoViewer = (photo) => {
  viewingPhoto.value = photo
}
</script>

<style scoped>
.photos-view {
  padding: 15px 0;
}

.photos-layout {
  display: flex;
  gap: 15px;
}

.main-column {
  flex: 1;
  min-width: 0;
}

.photos-content {
  background: white;
  border: 1px solid #c5d9e8;
  border-radius: 5px;
  padding: 15px;
}

.photos-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
  padding-bottom: 10px;
  border-bottom: 1px solid #e0e0e0;
}

.photos-header h1 {
  font-size: 18px;
  font-weight: normal;
  color: #333;
}

/* Albums Grid */
.albums-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(250px, 1fr));
  gap: 20px;
}

.album-card {
  background: #f9fbfc;
  border: 1px solid #e5eef5;
  border-radius: 5px;
  padding: 15px;
}

.album-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 10px;
}

.album-header h3 {
  font-size: 14px;
  font-weight: bold;
  color: #333;
}

.photo-count {
  font-size: 11px;
  color: #666;
}

.album-photos {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 5px;
  margin-bottom: 10px;
}

.photo-thumb {
  aspect-ratio: 1;
  cursor: pointer;
  overflow: hidden;
  border-radius: 3px;
}

.photo-thumb img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  transition: transform 0.2s;
}

.photo-thumb:hover img {
  transform: scale(1.1);
}

.no-photos {
  text-align: center;
  padding: 20px;
  color: #999;
  font-size: 12px;
}

.album-actions {
  text-align: center;
}

.album-full {
  font-size: 11px;
  color: #999;
}

.right-column {
  width: 250px;
  flex-shrink: 0;
}

/* Modals */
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
  max-width: 400px;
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
  font-size: 13px;
}

.form-input {
  width: 100%;
  padding: 8px 10px;
  border: 1px solid #ccc;
  border-radius: 3px;
  font-size: 13px;
}

.form-hint {
  font-size: 11px;
  color: #666;
  margin-top: 4px;
}

.photo-preview {
  margin: 15px 0;
  text-align: center;
}

.photo-preview img {
  max-width: 100%;
  max-height: 200px;
  border-radius: 5px;
}

.photo-preview .success {
  display: block;
  color: #27ae60;
  font-size: 12px;
  margin-top: 5px;
}

.form-actions {
  display: flex;
  justify-content: flex-end;
  gap: 10px;
  margin-top: 15px;
}

/* Photo Viewer */
.photo-viewer {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background: rgba(0, 0, 0, 0.95);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 2000;
}

.photo-viewer img {
  max-width: 90%;
  max-height: 90%;
  object-fit: contain;
}

.close-viewer {
  position: absolute;
  top: 20px;
  right: 30px;
  background: none;
  border: none;
  color: white;
  font-size: 40px;
  cursor: pointer;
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
  .photos-layout {
    flex-direction: column;
  }

  .right-column {
    width: 100%;
  }
}
</style>
