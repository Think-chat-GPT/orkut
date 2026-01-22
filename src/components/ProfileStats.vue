<template>
  <div class="profile-stats">
    <div class="stat-item" @click="$emit('navigate', 'scraps')">
      <span class="stat-label">recados</span>
      <div class="stat-value">
        <span class="stat-icon">💬</span>
        <span>{{ stats.scraps }}</span>
      </div>
    </div>
    <div class="stat-item" @click="$emit('navigate', 'photos')">
      <span class="stat-label">fotos</span>
      <div class="stat-value">
        <span class="stat-icon">📷</span>
        <span>{{ stats.photos }}</span>
      </div>
    </div>
    <div class="stat-item">
      <span class="stat-label">vídeos</span>
      <div class="stat-value">
        <span class="stat-icon">🎬</span>
        <span>{{ stats.videos }}</span>
      </div>
    </div>
    <div class="stat-item" @click="$emit('navigate', 'testimonials')">
      <span class="stat-label">fãs</span>
      <div class="stat-value">
        <span class="stat-icon">⭐</span>
        <span>{{ stats.fans }}</span>
      </div>
    </div>
    <div class="trust-icons">
      <span class="stat-label">confiável</span>
      <div class="trust-value">
        <span v-for="i in 3" :key="`trust-${i}`" class="trust-icon" :class="{ active: i <= trustLevel.trust }">😊</span>
      </div>
    </div>
    <div class="trust-icons">
      <span class="stat-label">legal</span>
      <div class="trust-value">
        <span v-for="i in 3" :key="`cool-${i}`" class="trust-icon cool" :class="{ active: i <= trustLevel.cool }">👍</span>
      </div>
    </div>
    <div class="trust-icons">
      <span class="stat-label">sexy</span>
      <div class="trust-value">
        <span v-for="i in 3" :key="`sexy-${i}`" class="trust-icon sexy" :class="{ active: i <= trustLevel.sexy }">❤️</span>
      </div>
    </div>
  </div>
</template>

<script setup>
defineProps({
  stats: {
    type: Object,
    default: () => ({
      scraps: 0,
      photos: 0,
      videos: 0,
      fans: 0
    })
  },
  trustLevel: {
    type: Object,
    default: () => ({
      trust: 3,
      cool: 2,
      sexy: 3
    })
  }
})

defineEmits(['navigate'])
</script>

<style scoped>
.profile-stats {
  display: flex;
  flex-wrap: wrap;
  gap: 15px;
  padding: 10px 0;
  border-bottom: 1px solid #e0e0e0;
  margin-bottom: 10px;
}

.stat-item {
  cursor: pointer;
  text-align: center;
}

.stat-item:hover .stat-value {
  color: #315b8e;
}

.stat-label {
  display: block;
  color: #666;
  font-size: 11px;
  margin-bottom: 2px;
}

.stat-value {
  display: flex;
  align-items: center;
  gap: 3px;
  color: #333;
  font-size: 12px;
}

.stat-icon {
  font-size: 14px;
}

.trust-icons {
  text-align: center;
}

.trust-value {
  display: flex;
  gap: 2px;
}

.trust-icon {
  font-size: 14px;
  opacity: 0.3;
  cursor: pointer;
  transition: opacity 0.2s;
}

.trust-icon.active {
  opacity: 1;
}

.trust-icon:hover {
  opacity: 0.7;
}
</style>
