<template>
  <div class="friends-box">
    <div class="box-header">
      <span class="header-title">amigos</span>
      <span class="header-count">({{ friends.length }})</span>
      <router-link v-if="friends.length > 0" :to="`/friends/${currentProfileId}`" class="header-link">ver todos</router-link>
    </div>
    <div v-if="displayedFriends.length > 0" class="friends-grid">
      <router-link
        v-for="friend in displayedFriends"
        :key="friend.id"
        :to="`/profile/${friend.id}`"
        class="friend-item"
      >
        <img
          :src="friend.avatar || '/default-avatar.svg'"
          :alt="friend.name"
          @error="handleImageError"
        >
        <div class="friend-info">
          <span class="friend-name" :title="friend.name">{{ friend.name }}</span>
        </div>
      </router-link>
    </div>
    <div v-else class="empty-friends">
      <p>Nenhum amigo ainda</p>
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import { useRoute } from 'vue-router'

const route = useRoute()

const props = defineProps({
  friends: {
    type: Array,
    default: () => []
  },
  maxDisplay: {
    type: Number,
    default: 9
  }
})

const currentProfileId = computed(() => route.params.username)

const displayedFriends = computed(() => {
  return props.friends.slice(0, props.maxDisplay)
})

const handleImageError = (e) => {
  e.target.src = '/default-avatar.svg'
}
</script>

<style scoped>
.friends-box {
  background: white;
  border: 1px solid #c5d9e8;
  border-radius: 3px;
  overflow: hidden;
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

.friends-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 8px;
  padding: 10px;
}

.friend-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  text-decoration: none;
  padding: 5px;
  border-radius: 3px;
  transition: background 0.2s;
}

.friend-item:hover {
  background: #f5f9fc;
}

.friend-item img {
  width: 70px;
  height: 70px;
  object-fit: cover;
  border-radius: 3px;
  border: 1px solid #ddd;
}

.friend-info {
  margin-top: 5px;
  text-align: center;
  width: 100%;
}

.friend-name {
  color: #315b8e;
  font-size: 10px;
  display: block;
  line-height: 1.2;
  word-break: break-word;
  max-height: 2.4em;
  overflow: hidden;
}

.friend-item:hover .friend-name {
  text-decoration: underline;
}

.empty-friends {
  padding: 20px 10px;
  text-align: center;
}

.empty-friends p {
  font-size: 12px;
  color: #999;
  margin: 0;
}
</style>
