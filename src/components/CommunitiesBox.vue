<template>
  <div class="communities-box">
    <div class="box-header">
      <span class="header-title">comunidades</span>
      <span class="header-count">({{ communities.length }})</span>
      <router-link to="/communities" class="header-link">ver todas</router-link>
    </div>
    <div v-if="displayedCommunities.length > 0" class="communities-grid">
      <router-link
        v-for="community in displayedCommunities"
        :key="community.id"
        to="/communities"
        class="community-item"
      >
        <img
          :src="community.image || '/default-community.svg'"
          :alt="community.name"
          @error="handleImageError"
        >
        <div class="community-info">
          <span class="community-name" :title="community.name">{{ community.name }}</span>
        </div>
      </router-link>
    </div>
    <div v-else class="empty-communities">
      <p>Nenhuma comunidade</p>
      <router-link to="/communities" class="join-link">Participar de comunidades</router-link>
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue'

const props = defineProps({
  communities: {
    type: Array,
    default: () => []
  },
  maxDisplay: {
    type: Number,
    default: 9
  }
})

const displayedCommunities = computed(() => {
  return props.communities.slice(0, props.maxDisplay)
})

const handleImageError = (e) => {
  e.target.src = '/default-community.svg'
}

const formatCount = (count) => {
  if (!count) return '0'
  if (count >= 1000) {
    return (count / 1000).toFixed(0) + 'k'
  }
  return count.toString()
}
</script>

<style scoped>
.communities-box {
  background: white;
  border: 1px solid #c5d9e8;
  border-radius: 3px;
  overflow: hidden;
  margin-top: 10px;
}

.box-header {
  background: #6699cc;
  color: white;
  padding: 6px 10px;
  font-size: 13px;
  display: flex;
  align-items: center;
  gap: 3px;
}

.header-title {
  font-weight: normal;
}

.header-count {
  color: #b3d1ff;
}

.header-link {
  margin-left: auto;
  color: #b3d1ff;
  font-size: 11px;
  text-decoration: none;
}

.header-link:hover {
  text-decoration: underline;
}

.communities-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 8px;
  padding: 10px;
}

.community-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  text-decoration: none;
  padding: 5px;
  border-radius: 3px;
  transition: background 0.2s;
}

.community-item:hover {
  background: #f5f9fc;
}

.community-item img {
  width: 70px;
  height: 70px;
  object-fit: cover;
  border-radius: 3px;
  border: 1px solid #ddd;
}

.community-info {
  margin-top: 5px;
  text-align: center;
  width: 100%;
}

.community-name {
  color: #315b8e;
  font-size: 10px;
  display: block;
  line-height: 1.2;
  word-break: break-word;
  max-height: 2.4em;
  overflow: hidden;
}

.community-item:hover .community-name {
  text-decoration: underline;
}

.empty-communities {
  padding: 20px 10px;
  text-align: center;
}

.empty-communities p {
  font-size: 12px;
  color: #999;
  margin-bottom: 8px;
}

.join-link {
  font-size: 11px;
  color: #315b8e;
  text-decoration: none;
}

.join-link:hover {
  text-decoration: underline;
}
</style>
