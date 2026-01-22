<template>
  <header class="header">
    <!-- Top Navigation Bar (light blue) -->
    <div class="top-nav">
      <div class="container nav-content">
        <div class="nav-left">
          <router-link to="/" class="logo">
            <img src="https://orkut.com/img/orkut-logo.png" alt="orkut">
          </router-link>
          <nav class="main-menu">
            <router-link to="/">Início</router-link>
            <router-link v-if="currentUser" :to="`/scraps/${currentUser}`">Página de recados</router-link>
            <router-link v-if="currentUser" :to="`/friends/${currentUser}`">Amigos</router-link>
            <router-link to="/communities">Comunidades</router-link>
          </nav>
        </div>
        <div class="nav-right">
          <span v-if="currentUser" class="user-email">{{ currentUser }}@orkut.com</span>
          <a href="#" @click.prevent="logout" class="nav-link">Sair</a>
          <div class="search-box">
            <input
              type="text"
              v-model="searchQuery"
              placeholder="buscar..."
              @keyup.enter="handleSearch"
            >
            <button @click="handleSearch" class="search-btn">
              <span>🔍</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  </header>
</template>

<script setup>
import { ref, computed } from 'vue'
import { useRouter } from 'vue-router'

const router = useRouter()
const searchQuery = ref('')

// Por enquanto, usar localStorage para "sessão" simples
const currentUser = computed(() => {
  return localStorage.getItem('orkut_current_user')
})

const handleSearch = () => {
  if (searchQuery.value.trim()) {
    // Redirecionar para perfil se existir ou mostrar resultados
    router.push(`/profile/${searchQuery.value.toLowerCase()}`)
  }
}

const logout = () => {
  localStorage.removeItem('orkut_current_user')
  router.push('/')
}
</script>

<style scoped>
.header {
  position: sticky;
  top: 0;
  z-index: 100;
}

.top-nav {
  background: linear-gradient(to bottom, #6699cc 0%, #6699cc 50%, #5588bb 100%);
  padding: 8px 0;
}

.nav-content {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.nav-left {
  display: flex;
  align-items: center;
  gap: 20px;
}

.logo img {
  height: 32px;
}

.main-menu {
  display: flex;
  gap: 15px;
}

.main-menu a {
  color: white;
  font-size: 13px;
  text-decoration: none;
}

.main-menu a:hover {
  text-decoration: underline;
}

.main-menu a.router-link-active {
  font-weight: bold;
}

.nav-right {
  display: flex;
  align-items: center;
  gap: 15px;
}

.user-email {
  color: white;
  font-size: 12px;
}

.nav-link {
  color: white;
  font-size: 12px;
  text-decoration: none;
}

.nav-link:hover {
  text-decoration: underline;
}

.search-box {
  display: flex;
  align-items: center;
  background: white;
  border-radius: 3px;
  overflow: hidden;
}

.search-box input {
  border: none;
  padding: 5px 10px;
  font-size: 12px;
  width: 150px;
  outline: none;
}

.search-btn {
  background: #eee;
  border: none;
  padding: 5px 10px;
  cursor: pointer;
}

.search-btn:hover {
  background: #ddd;
}

@media (max-width: 768px) {
  .main-menu {
    display: none;
  }

  .user-email {
    display: none;
  }

  .search-box input {
    width: 100px;
  }
}
</style>
