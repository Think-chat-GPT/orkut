<template>
  <Teleport to="body">
    <div v-if="show" class="modal-overlay" @click.self="$emit('close')">
      <div class="modal-container">
        <div class="modal-header">
          <h2>Compartilhar Perfil</h2>
          <button class="close-btn" @click="$emit('close')">&times;</button>
        </div>

        <div class="modal-content">
          <!-- Preview da imagem -->
          <div class="preview-section">
            <div class="preview-container" ref="previewContainer">
              <div v-if="generating" class="generating-overlay">
                <div class="spinner"></div>
                <span>Gerando imagem...</span>
              </div>
              <img v-if="generatedImage" :src="generatedImage" alt="Preview" class="preview-image">
            </div>
          </div>

          <!-- Ações -->
          <div class="actions-section" v-if="generatedImage">
              <button class="btn btn-primary btn-download" @click="downloadImage">
                Baixar Imagem
              </button>

              <div class="share-buttons">
                <span class="share-label">Compartilhar:</span>
                <button class="share-btn whatsapp" @click="shareWhatsApp" title="WhatsApp">
                  <svg viewBox="0 0 24 24" fill="currentColor"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z"/></svg>
                </button>
                <button class="share-btn twitter" @click="shareTwitter" title="Twitter/X">
                  <svg viewBox="0 0 24 24" fill="currentColor"><path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/></svg>
                </button>
                <button class="share-btn facebook" @click="shareFacebook" title="Facebook">
                  <svg viewBox="0 0 24 24" fill="currentColor"><path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/></svg>
                </button>
                <button class="share-btn copy" @click="copyToClipboard" title="Copiar imagem">
                  <svg viewBox="0 0 24 24" fill="currentColor"><path d="M16 1H4c-1.1 0-2 .9-2 2v14h2V3h12V1zm3 4H8c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h11c1.1 0 2-.9 2-2V7c0-1.1-.9-2-2-2zm0 16H8V7h11v14z"/></svg>
                </button>
              </div>

            <button class="btn btn-secondary btn-regenerate" @click="regenerateImage">
              Gerar Novamente
            </button>
          </div>
        </div>
      </div>
    </div>

    <!-- Card oculto para captura -->
    <ShareProfileCard
      v-if="show"
      ref="shareCardRef"
      :profile="profile"
      :stats="stats"
      :trustLevel="trustLevel"
      :friends="friends"
      :communities="communities"
      :testimonials="testimonials"
    />
  </Teleport>
</template>

<script setup>
import { ref, watch } from 'vue'
import html2canvas from 'html2canvas'
import ShareProfileCard from './ShareProfileCard.vue'
import { useToastStore } from '../stores/toast'

const props = defineProps({
  show: {
    type: Boolean,
    default: false
  },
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

const emit = defineEmits(['close'])
const toast = useToastStore()

const shareCardRef = ref(null)
const previewContainer = ref(null)
const generatedImage = ref(null)
const generating = ref(false)

// Gerar imagem automaticamente quando modal abre
watch(() => props.show, async (newVal) => {
  if (newVal) {
    // Aguardar o componente renderizar
    await new Promise(resolve => setTimeout(resolve, 200))
    generateImage()
  } else {
    generatedImage.value = null
  }
})

const generateImage = async () => {
  if (!shareCardRef.value?.cardRef) {
    toast.error('Erro ao preparar a imagem')
    return
  }

  generating.value = true

  try {
    // Aguardar um pouco para garantir que o componente está renderizado
    await new Promise(resolve => setTimeout(resolve, 100))

    const element = shareCardRef.value.cardRef

    const canvas = await html2canvas(element, {
      width: 1080,
      height: 1920,
      scale: 1,
      useCORS: true,
      allowTaint: true,
      backgroundColor: '#ffffff',
      logging: false
    })

    generatedImage.value = canvas.toDataURL('image/png', 1.0)
    toast.success('Imagem gerada com sucesso!')
  } catch (error) {
    console.error('Erro ao gerar imagem:', error)
    toast.error('Erro ao gerar a imagem')
  } finally {
    generating.value = false
  }
}

const regenerateImage = () => {
  generatedImage.value = null
  setTimeout(generateImage, 100)
}

const downloadImage = () => {
  if (!generatedImage.value) return

  const link = document.createElement('a')
  link.download = `orkut-${props.profile.id}.png`
  link.href = generatedImage.value
  link.click()

  toast.success('Imagem baixada!')
}

const shareWhatsApp = () => {
  const text = `Confira meu perfil no Orkut! orkut.com/${props.profile.id}`
  window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, '_blank')
}

const shareTwitter = () => {
  const text = `Confira meu perfil no Orkut! orkut.com/${props.profile.id}`
  window.open(`https://twitter.com/intent/tweet?text=${encodeURIComponent(text)}`, '_blank')
}

const shareFacebook = () => {
  const url = `${window.location.origin}/profile/${props.profile.id}`
  window.open(`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}`, '_blank')
}

const copyToClipboard = async () => {
  if (!generatedImage.value) return

  try {
    // Converter data URL para blob
    const response = await fetch(generatedImage.value)
    const blob = await response.blob()

    await navigator.clipboard.write([
      new ClipboardItem({
        [blob.type]: blob
      })
    ])

    toast.success('Imagem copiada para a área de transferência!')
  } catch (error) {
    console.error('Erro ao copiar:', error)
    // Fallback: copiar URL do perfil
    try {
      await navigator.clipboard.writeText(`${window.location.origin}/profile/${props.profile.id}`)
      toast.info('Link do perfil copiado!')
    } catch {
      toast.error('Não foi possível copiar')
    }
  }
}
</script>

<style scoped>
.modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.7);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
  padding: 20px;
}

.modal-container {
  background: white;
  border-radius: 12px;
  max-width: 500px;
  width: 100%;
  max-height: 90vh;
  overflow: hidden;
  display: flex;
  flex-direction: column;
}

.modal-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 20px;
  background: linear-gradient(135deg, #ed0080, #ff6b9d);
  color: white;
}

.modal-header h2 {
  margin: 0;
  font-size: 20px;
  font-weight: 500;
}

.close-btn {
  background: none;
  border: none;
  color: white;
  font-size: 28px;
  cursor: pointer;
  line-height: 1;
  padding: 0;
  opacity: 0.8;
}

.close-btn:hover {
  opacity: 1;
}

.modal-content {
  padding: 20px;
  overflow-y: auto;
}

.preview-section {
  margin-bottom: 20px;
}

.preview-container {
  width: 100%;
  aspect-ratio: 9/16;
  max-height: 400px;
  background: #f5f5f5;
  border-radius: 8px;
  overflow: hidden;
  display: flex;
  align-items: center;
  justify-content: center;
  position: relative;
  border: 2px dashed #ddd;
}

.preview-image {
  width: 100%;
  height: 100%;
  object-fit: contain;
}

.preview-placeholder {
  text-align: center;
  color: #999;
  padding: 20px;
  font-size: 14px;
}

.generating-overlay {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(255, 255, 255, 0.9);
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 15px;
  z-index: 10;
}

.spinner {
  width: 40px;
  height: 40px;
  border: 4px solid #f3f3f3;
  border-top: 4px solid #ed0080;
  border-radius: 50%;
  animation: spin 1s linear infinite;
}

@keyframes spin {
  0% { transform: rotate(0deg); }
  100% { transform: rotate(360deg); }
}

.actions-section {
  display: flex;
  flex-direction: column;
  gap: 15px;
}

.btn {
  padding: 14px 24px;
  border: none;
  border-radius: 8px;
  font-size: 15px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
}

.btn-primary {
  background: linear-gradient(135deg, #ed0080, #ff6b9d);
  color: white;
}

.btn-primary:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 15px rgba(237, 0, 128, 0.4);
}

.btn-primary:disabled {
  opacity: 0.6;
  cursor: not-allowed;
  transform: none;
}

.btn-secondary {
  background: #f0f0f0;
  color: #666;
}

.btn-secondary:hover {
  background: #e0e0e0;
}

.btn-download {
  background: linear-gradient(135deg, #4CAF50, #66BB6A);
}

.btn-download:hover {
  box-shadow: 0 4px 15px rgba(76, 175, 80, 0.4);
}

.share-buttons {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 12px;
  padding: 15px 0;
  border-top: 1px solid #eee;
  border-bottom: 1px solid #eee;
}

.share-label {
  font-size: 13px;
  color: #666;
}

.share-btn {
  width: 44px;
  height: 44px;
  border-radius: 50%;
  border: none;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: transform 0.2s;
}

.share-btn:hover {
  transform: scale(1.1);
}

.share-btn svg {
  width: 22px;
  height: 22px;
}

.share-btn.whatsapp {
  background: #25D366;
  color: white;
}

.share-btn.twitter {
  background: #000;
  color: white;
}

.share-btn.facebook {
  background: #1877F2;
  color: white;
}

.share-btn.copy {
  background: #6699cc;
  color: white;
}

@media (max-width: 480px) {
  .modal-container {
    max-height: 100vh;
    border-radius: 0;
  }

  .preview-container {
    max-height: 300px;
  }
}
</style>
