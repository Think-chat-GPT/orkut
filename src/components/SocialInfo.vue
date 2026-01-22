<template>
  <div class="social-info">
    <div class="social-header">
      <span class="social-tab active">social</span>
    </div>
    <div class="social-table">
      <div class="info-row" v-if="profile.status">
        <span class="info-label">relacionamento:</span>
        <span class="info-value">{{ profile.status }}</span>
      </div>
      <div class="info-row" v-if="profile.birthday">
        <span class="info-label">aniversário:</span>
        <span class="info-value">{{ profile.birthday }}</span>
      </div>
      <div class="info-row" v-if="profile.age">
        <span class="info-label">idade:</span>
        <span class="info-value">{{ profile.age }}</span>
      </div>
      <div class="info-row" v-if="profile.interests">
        <span class="info-label">interesses no orkut:</span>
        <span class="info-value">{{ profile.interests }}</span>
      </div>
      <div class="info-row" v-if="profile.who_am_i || profile.bio">
        <span class="info-label">quem sou eu:</span>
        <span class="info-value">{{ profile.who_am_i || profile.bio }}</span>
      </div>
      <div class="info-row" v-if="profile.children">
        <span class="info-label">filhos:</span>
        <span class="info-value">{{ profile.children }}</span>
      </div>
      <div class="info-row" v-if="profile.ethnicity">
        <span class="info-label">etnia:</span>
        <span class="info-value">{{ profile.ethnicity }}</span>
      </div>
      <div class="info-row" v-if="profile.pets">
        <span class="info-label">animais de estimação:</span>
        <span class="info-value">{{ profile.pets }}</span>
      </div>
      <div class="info-row" v-if="profile.living_with">
        <span class="info-label">moro:</span>
        <span class="info-value">{{ profile.living_with }}</span>
      </div>
      <div class="info-row" v-if="profile.hometown">
        <span class="info-label">cidade natal:</span>
        <span class="info-value">{{ profile.hometown }}</span>
      </div>
      <div class="info-row" v-if="profile.website">
        <span class="info-label">página web:</span>
        <span class="info-value">
          <a :href="profile.website" target="_blank" rel="noopener">{{ profile.website }}</a>
        </span>
      </div>
      <div class="info-row" v-if="profile.passions">
        <span class="info-label">paixões:</span>
        <span class="info-value">{{ profile.passions }}</span>
      </div>

      <!-- Edit button if owner -->
      <div class="info-row edit-row" v-if="isOwner">
        <span class="info-label"></span>
        <span class="info-value">
          <a href="#" class="edit-link" @click.prevent="$emit('edit')">editar</a>
        </span>
      </div>
    </div>
  </div>
</template>

<script setup>
defineProps({
  profile: {
    type: Object,
    default: () => ({})
  },
  isOwner: {
    type: Boolean,
    default: false
  }
})

defineEmits(['edit'])
</script>

<style scoped>
.social-info {
  margin-bottom: 15px;
}

.social-header {
  margin-bottom: 0;
}

.social-tab {
  display: inline-block;
  background: #6699cc;
  color: white;
  padding: 5px 15px;
  font-size: 12px;
  border-radius: 3px 3px 0 0;
  font-weight: bold;
}

.social-table {
  background: #e8f4fc;
  border: 1px solid #c5d9e8;
  border-radius: 0 3px 3px 3px;
}

.info-row {
  display: flex;
  padding: 6px 10px;
  border-bottom: 1px solid #d5e5f0;
  font-size: 12px;
}

.info-row:last-child {
  border-bottom: none;
}

.info-row:nth-child(odd) {
  background: #f5fafd;
}

.info-label {
  width: 150px;
  color: #666;
  text-align: right;
  padding-right: 10px;
  flex-shrink: 0;
}

.info-value {
  color: #333;
  flex: 1;
}

.info-value a {
  color: #315b8e;
  text-decoration: none;
}

.info-value a:hover {
  text-decoration: underline;
}

.edit-row {
  background: transparent !important;
}

.edit-link {
  color: #315b8e;
  font-size: 11px;
}
</style>
