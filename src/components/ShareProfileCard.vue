<template>
  <div class="share-card-container" ref="cardRef">
    <div class="share-card">
      <!-- Header Orkut -->
      <div class="orkut-header">
        <img src="https://orkut.com/img/orkut-logo.png" alt="orkut" class="orkut-logo" crossorigin="anonymous">
      </div>

      <!-- Layout Principal - 2 colunas -->
      <div class="profile-layout">
        <!-- Left Column - Sidebar -->
        <div class="sidebar">
          <!-- Foto -->
          <div class="photo-box">
            <img
              :src="profile.avatar || '/default-avatar.svg'"
              :alt="profile.name"
              crossorigin="anonymous"
            >
          </div>

          <!-- Info -->
          <div class="info-box">
            <div class="user-name">{{ profile.name }}</div>
            <div class="user-detail">{{ profile.status || 'Solteiro(a)' }}</div>
            <div class="user-detail">{{ profile.city || 'Brasil' }}</div>
          </div>

          <!-- Menu -->
          <div class="menu-box">
            <div class="menu-item"><span>👤</span> perfil</div>
            <div class="menu-item"><span>💬</span> recados</div>
            <div class="menu-item"><span>📷</span> fotos</div>
            <div class="menu-item"><span>❤️</span> depoimentos</div>
          </div>
        </div>

        <!-- Main Column -->
        <div class="main-column">
          <div class="main-content">
            <!-- Nome -->
            <div class="profile-name">{{ profile.name }}</div>

            <!-- Stats Row -->
            <div class="stats-row">
              <div class="stat-item">
                <span class="stat-label">recados</span>
                <div class="stat-value">
                  <span class="stat-icon">💬</span>
                  <span>{{ stats.scraps || 0 }}</span>
                </div>
              </div>
              <div class="stat-item">
                <span class="stat-label">fotos</span>
                <div class="stat-value">
                  <span class="stat-icon">📷</span>
                  <span>{{ stats.photos || 0 }}</span>
                </div>
              </div>
              <div class="stat-item">
                <span class="stat-label">vídeos</span>
                <div class="stat-value">
                  <span class="stat-icon">🎬</span>
                  <span>0</span>
                </div>
              </div>
              <div class="stat-item">
                <span class="stat-label">fãs</span>
                <div class="stat-value">
                  <span class="stat-icon">⭐</span>
                  <span>{{ stats.testimonials || 0 }}</span>
                </div>
              </div>
              <div class="trust-item">
                <span class="stat-label">confiável</span>
                <div class="trust-icons">
                  <span v-for="i in 3" :key="`trust-${i}`" class="trust-icon" :class="{ active: i <= trustLevel.trust }">😊</span>
                </div>
              </div>
              <div class="trust-item">
                <span class="stat-label">legal</span>
                <div class="trust-icons">
                  <span v-for="i in 3" :key="`cool-${i}`" class="trust-icon" :class="{ active: i <= trustLevel.cool }">👍</span>
                </div>
              </div>
              <div class="trust-item">
                <span class="stat-label">sexy</span>
                <div class="trust-icons">
                  <span v-for="i in 3" :key="`sexy-${i}`" class="trust-icon" :class="{ active: i <= trustLevel.sexy }">❤️</span>
                </div>
              </div>
            </div>

            <!-- Social Info Table -->
            <div class="social-section">
              <div class="social-header">
                <span class="social-tab">social</span>
              </div>
              <div class="social-table">
                <div class="info-row" v-if="profile.status">
                  <span class="info-label">relacionamento:</span>
                  <span class="info-value">{{ profile.status }}</span>
                </div>
                <div class="info-row" v-if="profile.age">
                  <span class="info-label">idade:</span>
                  <span class="info-value">{{ profile.age }}</span>
                </div>
                <div class="info-row" v-if="profile.who_am_i || profile.bio">
                  <span class="info-label">quem sou eu:</span>
                  <span class="info-value">{{ truncateText(profile.who_am_i || profile.bio, 150) }}</span>
                </div>
                <div class="info-row" v-if="profile.passions || profile.interests">
                  <span class="info-label">paixões:</span>
                  <span class="info-value">{{ truncateText(profile.passions || profile.interests, 120) }}</span>
                </div>
                <div class="info-row" v-if="profile.hometown">
                  <span class="info-label">cidade natal:</span>
                  <span class="info-value">{{ profile.hometown }}</span>
                </div>
              </div>
            </div>

            <!-- Depoimentos Section -->
            <div v-if="testimonials.length > 0" class="summary-section">
              <div class="summary-header">
                <span class="summary-title">depoimentos</span>
                <span class="summary-count">({{ testimonials.length }})</span>
              </div>
              <div class="testimonials-preview">
                <div v-for="t in testimonials.slice(0, 2)" :key="t.id" class="testimonial-item">
                  <div class="testimonial-avatar">
                    <img :src="t.from?.avatar || '/default-avatar.svg'" crossorigin="anonymous">
                  </div>
                  <div class="testimonial-content">
                    <span class="testimonial-name">{{ t.from?.name }}</span>
                    <p class="testimonial-text">{{ truncateText(t.message, 100) }}</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Bottom Section - Amigos e Comunidades lado a lado -->
      <div class="bottom-section">
        <!-- Amigos Box -->
        <div class="box">
          <div class="box-header">
            <span class="header-title">amigos</span>
            <span class="header-count">({{ friends.length }})</span>
          </div>
          <div class="grid-content">
            <div v-for="friend in friends.slice(0, 9)" :key="friend.id" class="grid-item">
              <img :src="friend.avatar || '/default-avatar.svg'" :alt="friend.name" crossorigin="anonymous">
              <span class="item-name">{{ truncateName(friend.name) }}</span>
            </div>
            <template v-if="friends.length < 9">
              <div v-for="i in (9 - Math.min(friends.length, 9))" :key="`empty-f-${i}`" class="grid-item empty"></div>
            </template>
          </div>
        </div>

        <!-- Comunidades Box -->
        <div class="box">
          <div class="box-header">
            <span class="header-title">comunidades</span>
            <span class="header-count">({{ communities.length }})</span>
          </div>
          <div class="grid-content">
            <div v-for="community in communities.slice(0, 9)" :key="community.id" class="grid-item">
              <img :src="community.image || '/default-community.svg'" :alt="community.name" crossorigin="anonymous">
              <span class="item-name">{{ truncateName(community.name) }}</span>
            </div>
            <template v-if="communities.length < 9">
              <div v-for="i in (9 - Math.min(communities.length, 9))" :key="`empty-c-${i}`" class="grid-item empty"></div>
            </template>
          </div>
        </div>
      </div>

      <!-- Footer -->
      <div class="card-footer">
        <div class="footer-cta">me adiciona no orkut!</div>
        <div class="footer-url">orkut.com/{{ profile.id }}</div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'

const props = defineProps({
  profile: {
    type: Object,
    required: true
  },
  stats: {
    type: Object,
    default: () => ({ scraps: 0, photos: 0, testimonials: 0 })
  },
  trustLevel: {
    type: Object,
    default: () => ({ trust: 3, cool: 2, sexy: 3 })
  },
  friends: {
    type: Array,
    default: () => []
  },
  communities: {
    type: Array,
    default: () => []
  },
  testimonials: {
    type: Array,
    default: () => []
  }
})

const cardRef = ref(null)

const truncateText = (text, maxLength) => {
  if (!text) return ''
  if (text.length <= maxLength) return text
  return text.substring(0, maxLength) + '...'
}

const truncateName = (name) => {
  if (!name) return ''
  if (name.length <= 12) return name
  return name.substring(0, 11) + '...'
}

defineExpose({ cardRef })
</script>

<style scoped>
.share-card-container {
  width: 1080px;
  height: 1920px;
  position: absolute;
  left: -9999px;
  top: 0;
}

.share-card {
  width: 100%;
  height: 100%;
  background: #d3e4f3;
  display: flex;
  flex-direction: column;
  font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
}

/* Header */
.orkut-header {
  background: linear-gradient(180deg, #6699cc 0%, #5588bb 100%);
  padding: 25px 40px;
}

.orkut-logo {
  height: 50px;
}

/* Profile Layout - 2 columns */
.profile-layout {
  display: flex;
  gap: 20px;
  padding: 25px 40px;
}

/* Sidebar */
.sidebar {
  width: 240px;
  flex-shrink: 0;
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.photo-box {
  background: white;
  border: 1px solid #c5d9e8;
  border-radius: 4px;
  padding: 5px;
}

.photo-box img {
  width: 100%;
  aspect-ratio: 1 / 1;
  object-fit: cover;
  border-radius: 3px;
  display: block;
}

.info-box {
  background: white;
  border: 1px solid #c5d9e8;
  border-radius: 4px;
  padding: 15px;
}

.user-name {
  color: #315b8e;
  font-weight: bold;
  font-size: 22px;
  margin-bottom: 6px;
}

.user-detail {
  color: #666;
  font-size: 16px;
  line-height: 1.5;
}

.menu-box {
  background: white;
  border: 1px solid #c5d9e8;
  border-radius: 4px;
  overflow: hidden;
}

.menu-item {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px 15px;
  color: #315b8e;
  font-size: 18px;
  border-bottom: 1px solid #e8f0f5;
}

.menu-item:last-child {
  border-bottom: none;
}

.menu-item span {
  font-size: 20px;
}

/* Main Column */
.main-column {
  flex: 1;
  min-width: 0;
}

.main-content {
  background: white;
  border: 1px solid #c5d9e8;
  border-radius: 4px;
  padding: 20px;
}

.profile-name {
  font-size: 32px;
  color: #333;
  font-weight: normal;
  margin-bottom: 15px;
}

/* Stats Row */
.stats-row {
  display: flex;
  flex-wrap: wrap;
  gap: 25px;
  padding: 15px 0;
  border-bottom: 1px solid #e0e0e0;
  margin-bottom: 20px;
}

.stat-item, .trust-item {
  text-align: center;
}

.stat-label {
  display: block;
  color: #666;
  font-size: 15px;
  margin-bottom: 4px;
}

.stat-value {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 5px;
  color: #333;
  font-size: 17px;
}

.stat-icon {
  font-size: 18px;
}

.trust-icons {
  display: flex;
  gap: 4px;
  justify-content: center;
}

.trust-icon {
  font-size: 18px;
  opacity: 0.3;
}

.trust-icon.active {
  opacity: 1;
}

/* Social Section */
.social-section {
  margin-bottom: 20px;
}

.social-header {
  margin-bottom: 0;
}

.social-tab {
  display: inline-block;
  background: #6699cc;
  color: white;
  padding: 8px 20px;
  font-size: 16px;
  border-radius: 4px 4px 0 0;
  font-weight: bold;
}

.social-table {
  background: #e8f4fc;
  border: 1px solid #c5d9e8;
  border-radius: 0 4px 4px 4px;
}

.info-row {
  display: flex;
  padding: 10px 15px;
  border-bottom: 1px solid #d5e5f0;
  font-size: 16px;
}

.info-row:last-child {
  border-bottom: none;
}

.info-row:nth-child(odd) {
  background: #f5fafd;
}

.info-label {
  width: 160px;
  color: #666;
  text-align: right;
  padding-right: 15px;
  flex-shrink: 0;
}

.info-value {
  color: #333;
  flex: 1;
  line-height: 1.5;
}

/* Summary Section */
.summary-section {
  padding-top: 20px;
  border-top: 1px solid #e5eef5;
}

.summary-header {
  display: flex;
  align-items: center;
  gap: 6px;
  margin-bottom: 15px;
}

.summary-title {
  font-size: 17px;
  font-weight: bold;
  color: #ed0080;
}

.summary-count {
  font-size: 16px;
  color: #999;
}

.testimonials-preview {
  display: flex;
  flex-direction: column;
  gap: 15px;
}

.testimonial-item {
  display: flex;
  gap: 12px;
  padding: 15px;
  background: #fff9fc;
  border-radius: 6px;
  border: 1px solid #f5e0ec;
}

.testimonial-avatar img {
  width: 50px;
  height: 50px;
  border-radius: 4px;
  object-fit: cover;
  border: 1px solid #ddd;
}

.testimonial-content {
  flex: 1;
  min-width: 0;
}

.testimonial-name {
  font-size: 16px;
  font-weight: bold;
  color: #315b8e;
  display: block;
  margin-bottom: 5px;
}

.testimonial-text {
  font-size: 15px;
  color: #333;
  margin: 0;
  line-height: 1.5;
  font-style: italic;
}

/* Bottom Section - Friends & Communities */
.bottom-section {
  display: flex;
  gap: 20px;
  padding: 0 40px 25px 40px;
}

.box {
  flex: 1;
  background: white;
  border: 1px solid #c5d9e8;
  border-radius: 4px;
  overflow: hidden;
}

.box-header {
  background: #6699cc;
  color: white;
  padding: 10px 15px;
  font-size: 17px;
  display: flex;
  align-items: center;
  gap: 5px;
}

.header-title {
  font-weight: normal;
}

.header-count {
  color: #b3d1ff;
  font-size: 15px;
}

.grid-content {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 10px;
  padding: 15px;
}

.grid-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
}

.grid-item.empty {
  visibility: hidden;
}

.grid-item img {
  width: 75px;
  height: 75px;
  object-fit: cover;
  border-radius: 4px;
  border: 1px solid #ddd;
}

.item-name {
  font-size: 13px;
  color: #315b8e;
  margin-top: 6px;
  line-height: 1.3;
  max-height: 2.6em;
  overflow: hidden;
  word-break: break-word;
}

/* Footer */
.card-footer {
  background: linear-gradient(180deg, #ed0080 0%, #d10070 100%);
  padding: 30px 40px;
  text-align: center;
  margin-top: auto;
}

.footer-cta {
  font-size: 32px;
  color: white;
  font-weight: bold;
  margin-bottom: 8px;
}

.footer-url {
  font-size: 24px;
  color: rgba(255, 255, 255, 0.85);
}
</style>
