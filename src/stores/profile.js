import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import api from '../services/api'

export const useProfileStore = defineStore('profile', () => {
  const profiles = ref([])
  const currentProfile = ref(null)
  const communities = ref([])
  const userCommunities = ref([])
  const loading = ref(false)
  const error = ref(null)

  // Getters
  const friends = computed(() => {
    if (!currentProfile.value) return []
    return profiles.value.filter(p => p.id !== currentProfile.value.id)
  })

  const photoCount = computed(() => {
    if (!currentProfile.value?.albums) return 0
    return currentProfile.value.albums.reduce((count, album) => {
      return count + (album.photos?.length || 0)
    }, 0)
  })

  const testimonialCount = computed(() => {
    return currentProfile.value?.testimonials?.length || 0
  })

  // Actions
  async function fetchProfiles() {
    loading.value = true
    error.value = null
    try {
      const response = await api.get('/profiles')
      profiles.value = response.data
      return profiles.value
    } catch (err) {
      error.value = err.message
      throw err
    } finally {
      loading.value = false
    }
  }

  async function fetchProfile(username) {
    loading.value = true
    error.value = null
    try {
      const response = await api.get(`/profiles/${username}`)
      currentProfile.value = response.data
      return currentProfile.value
    } catch (err) {
      error.value = err.message
      throw err
    } finally {
      loading.value = false
    }
  }

  async function createProfile(profileData) {
    loading.value = true
    error.value = null
    try {
      const response = await api.post('/profiles', {
        id: profileData.username.toLowerCase(),
        name: profileData.name,
        avatar: profileData.avatar || '/default-avatar.svg',
        status: profileData.status || 'Solteiro(a)',
        bio: profileData.bio || '',
        birthday: profileData.birthday || '',
        city: profileData.city || '',
        country: profileData.country || 'Brasil',
        interests: profileData.interests || '',
        who_am_i: profileData.who_am_i || '',
        children: profileData.children || '',
        ethnicity: profileData.ethnicity || '',
        pets: profileData.pets || '',
        living_with: profileData.living_with || '',
        hometown: profileData.hometown || '',
        website: profileData.website || '',
        passions: profileData.passions || ''
      })
      await fetchProfiles()
      return response.data
    } catch (err) {
      error.value = err.message
      throw err
    } finally {
      loading.value = false
    }
  }

  async function updateProfile(username, updates) {
    loading.value = true
    error.value = null
    try {
      const response = await api.put(`/profiles/${username}`, updates)
      if (currentProfile.value?.id === username) {
        Object.assign(currentProfile.value, updates)
      }
      return response.data
    } catch (err) {
      error.value = err.message
      throw err
    } finally {
      loading.value = false
    }
  }

  async function deleteProfile(username) {
    loading.value = true
    error.value = null
    try {
      await api.delete(`/profiles/${username}`)
      profiles.value = profiles.value.filter(p => p.id !== username)
      if (currentProfile.value?.id === username) {
        currentProfile.value = null
      }
    } catch (err) {
      error.value = err.message
      throw err
    } finally {
      loading.value = false
    }
  }

  // Album actions
  async function createAlbum(profileId, name) {
    try {
      const response = await api.post('/albums', { profile_id: profileId, name })
      await fetchProfile(profileId)
      return response.data
    } catch (err) {
      error.value = err.message
      throw err
    }
  }

  async function addPhotoToAlbum(albumId, url) {
    try {
      const response = await api.post('/photos', { album_id: albumId, url })
      if (currentProfile.value) {
        await fetchProfile(currentProfile.value.id)
      }
      return response.data
    } catch (err) {
      error.value = err.message
      throw err
    }
  }

  async function deleteAlbum(albumId) {
    try {
      await api.delete(`/albums/${albumId}`)
      if (currentProfile.value) {
        await fetchProfile(currentProfile.value.id)
      }
    } catch (err) {
      error.value = err.message
      throw err
    }
  }

  // Testimonial actions
  async function addTestimonial(toProfileId, fromProfileId, message) {
    try {
      const response = await api.post('/testimonials', {
        to_profile_id: toProfileId,
        from_profile_id: fromProfileId,
        message
      })
      await fetchProfile(toProfileId)
      return response.data
    } catch (err) {
      error.value = err.message
      throw err
    }
  }

  // Scrap actions
  async function fetchScraps(profileId) {
    try {
      const response = await api.get(`/profiles/${profileId}/scraps`)
      return response.data
    } catch (err) {
      error.value = err.message
      throw err
    }
  }

  async function sendScrap(toProfileId, fromProfileId, message) {
    try {
      const response = await api.post(`/profiles/${toProfileId}/scraps`, {
        from: fromProfileId,
        message
      })
      return response.data
    } catch (err) {
      error.value = err.message
      throw err
    }
  }

  async function deleteScrap(scrapId) {
    try {
      await api.delete(`/scraps/${scrapId}`)
    } catch (err) {
      error.value = err.message
      throw err
    }
  }

  function clearCurrentProfile() {
    currentProfile.value = null
  }

  // Community actions
  async function fetchCommunities() {
    try {
      const response = await api.get('/communities')
      communities.value = response.data
      return communities.value
    } catch (err) {
      error.value = err.message
      throw err
    }
  }

  async function fetchCommunity(communityId) {
    try {
      const response = await api.get(`/communities/${communityId}`)
      return response.data
    } catch (err) {
      error.value = err.message
      throw err
    }
  }

  async function fetchUserCommunities(profileId) {
    try {
      const response = await api.get(`/profiles/${profileId}/communities`)
      userCommunities.value = response.data
      return userCommunities.value
    } catch (err) {
      error.value = err.message
      throw err
    }
  }

  async function createCommunity(communityData) {
    try {
      const response = await api.post('/communities', communityData)
      await fetchCommunities()
      return response.data
    } catch (err) {
      error.value = err.message
      throw err
    }
  }

  async function joinCommunity(communityId, profileId) {
    try {
      const response = await api.post(`/communities/${communityId}/join`, { profile_id: profileId })
      await fetchCommunities()
      if (profileId) {
        await fetchUserCommunities(profileId)
      }
      return response.data
    } catch (err) {
      error.value = err.message
      throw err
    }
  }

  async function leaveCommunity(communityId, profileId) {
    try {
      const response = await api.post(`/communities/${communityId}/leave`, { profile_id: profileId })
      await fetchCommunities()
      if (profileId) {
        await fetchUserCommunities(profileId)
      }
      return response.data
    } catch (err) {
      error.value = err.message
      throw err
    }
  }

  async function checkMembership(communityId, profileId) {
    try {
      const response = await api.get(`/communities/${communityId}/membership/${profileId}`)
      return response.data.isMember
    } catch (err) {
      error.value = err.message
      throw err
    }
  }

  async function deleteCommunity(communityId) {
    try {
      await api.delete(`/communities/${communityId}`)
      communities.value = communities.value.filter(c => c.id !== communityId)
    } catch (err) {
      error.value = err.message
      throw err
    }
  }

  return {
    // State
    profiles,
    currentProfile,
    communities,
    userCommunities,
    loading,
    error,
    // Getters
    friends,
    photoCount,
    testimonialCount,
    // Actions
    fetchProfiles,
    fetchProfile,
    createProfile,
    updateProfile,
    deleteProfile,
    createAlbum,
    addPhotoToAlbum,
    deleteAlbum,
    addTestimonial,
    fetchScraps,
    sendScrap,
    deleteScrap,
    clearCurrentProfile,
    // Community actions
    fetchCommunities,
    fetchCommunity,
    fetchUserCommunities,
    createCommunity,
    joinCommunity,
    leaveCommunity,
    checkMembership,
    deleteCommunity
  }
})
