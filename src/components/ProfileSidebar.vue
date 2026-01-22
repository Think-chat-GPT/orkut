<template>
  <aside class="profile-sidebar">
    <!-- Profile Photo -->
    <div class="sidebar-photo">
      <img
        :src="profile?.avatar || '/default-avatar.svg'"
        :alt="profile?.name"
        @error="handleImageError"
      >
    </div>

    <!-- Profile Info -->
    <div class="sidebar-info">
      <router-link :to="`/profile/${profile?.id}`" class="sidebar-name">
        {{ profile?.name }}
      </router-link>
      <div class="sidebar-status">{{ profile?.status || 'Solteiro(a)' }}</div>
      <div class="sidebar-location">{{ profile?.city || 'são paulo' }}, {{ profile?.country || 'Brasil' }}</div>
    </div>

    <!-- Add Friend Button -->
    <div class="sidebar-actions">
      <button class="add-friend-btn" @click="$emit('add-friend')">
        <span class="icon">👤</span> + amigo
      </button>
      <a href="#" class="more-link" @click.prevent="$emit('show-more')">mais »</a>
    </div>

    <!-- Navigation Menu -->
    <nav class="sidebar-menu">
      <router-link :to="`/profile/${profile?.id}`" class="menu-item">
        <span class="menu-icon">👤</span>
        <span>perfil</span>
      </router-link>
      <router-link :to="`/scraps/${profile?.id}`" class="menu-item">
        <span class="menu-icon">💬</span>
        <span>recados</span>
      </router-link>
      <router-link :to="`/photos/${profile?.id}`" class="menu-item">
        <span class="menu-icon">📷</span>
        <span>fotos</span>
      </router-link>
      <a href="#" class="menu-item" @click.prevent>
        <span class="menu-icon">🎬</span>
        <span>vídeos</span>
      </a>
      <router-link :to="`/profile/${profile?.id}#testimonials`" class="menu-item">
        <span class="menu-icon">❤️</span>
        <span>depoimentos</span>
      </router-link>
    </nav>
  </aside>
</template>

<script setup>
defineProps({
  profile: {
    type: Object,
    default: () => ({})
  }
})

defineEmits(['add-friend', 'show-more'])

const handleImageError = (e) => {
  e.target.src = '/default-avatar.svg'
}
</script>

<style scoped>
.profile-sidebar {
  width: 200px;
  flex-shrink: 0;
}

.sidebar-photo {
  background: white;
  border: 1px solid #c5d9e8;
  border-radius: 3px;
  padding: 3px;
  margin-bottom: 8px;
}

.sidebar-photo img {
  width: 100%;
  height: auto;
  display: block;
  border-radius: 2px;
}

.sidebar-info {
  background: white;
  border: 1px solid #c5d9e8;
  border-radius: 3px;
  padding: 10px;
  margin-bottom: 8px;
}

.sidebar-name {
  color: #315b8e;
  font-weight: bold;
  font-size: 14px;
  text-decoration: none;
  display: block;
  margin-bottom: 3px;
}

.sidebar-name:hover {
  text-decoration: underline;
}

.sidebar-status {
  color: #666;
  font-size: 12px;
  margin-bottom: 2px;
}

.sidebar-location {
  color: #666;
  font-size: 12px;
}

.sidebar-actions {
  background: white;
  border: 1px solid #c5d9e8;
  border-radius: 3px;
  padding: 10px;
  margin-bottom: 8px;
  display: flex;
  flex-direction: column;
  gap: 5px;
}

.add-friend-btn {
  background: none;
  border: none;
  color: #315b8e;
  font-size: 12px;
  cursor: pointer;
  display: flex;
  align-items: center;
  gap: 5px;
  padding: 0;
}

.add-friend-btn:hover {
  text-decoration: underline;
}

.more-link {
  color: #315b8e;
  font-size: 12px;
  text-decoration: none;
}

.more-link:hover {
  text-decoration: underline;
}

.sidebar-menu {
  background: white;
  border: 1px solid #c5d9e8;
  border-radius: 3px;
  overflow: hidden;
}

.menu-item {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 8px 10px;
  color: #315b8e;
  font-size: 12px;
  text-decoration: none;
  border-bottom: 1px solid #e8f0f5;
}

.menu-item:last-child {
  border-bottom: none;
}

.menu-item:hover {
  background: #f0f7fc;
}

.menu-item.router-link-active {
  background: #e8f0f5;
  font-weight: bold;
}

.menu-icon {
  font-size: 14px;
  width: 20px;
  text-align: center;
}
</style>
