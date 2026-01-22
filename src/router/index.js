import { createRouter, createWebHistory } from 'vue-router'

const routes = [
  {
    path: '/',
    name: 'Home',
    component: () => import('../views/HomeView.vue')
  },
  {
    path: '/profile/:username',
    name: 'Profile',
    component: () => import('../views/ProfileView.vue')
  },
  {
    path: '/scraps/:username',
    name: 'Scraps',
    component: () => import('../views/ScrapsView.vue')
  },
  {
    path: '/friends/:username',
    name: 'Friends',
    component: () => import('../views/FriendsView.vue')
  },
  {
    path: '/communities',
    name: 'Communities',
    component: () => import('../views/CommunitiesView.vue')
  },
  {
    path: '/photos/:username',
    name: 'Photos',
    component: () => import('../views/PhotosView.vue')
  },
  {
    path: '/testimonials/:username',
    name: 'Testimonials',
    component: () => import('../views/TestimonialsView.vue')
  }
]

const router = createRouter({
  history: createWebHistory(),
  routes
})

export default router
