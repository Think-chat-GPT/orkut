import axios from 'axios'

const api = axios.create({
  baseURL: '/api',
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json'
  }
})

// Interceptor para tratar erros de resposta
api.interceptors.response.use(
  (response) => response,
  (error) => {
    // Extrair mensagem de erro
    let errorMessage = 'Erro de conexão com o servidor'

    if (error.response) {
      // Servidor respondeu com erro
      errorMessage = error.response.data?.error ||
                     error.response.data?.message ||
                     `Erro ${error.response.status}: ${error.response.statusText}`
    } else if (error.request) {
      // Requisição foi feita mas não houve resposta
      errorMessage = 'Servidor não está respondendo. Verifique se o servidor está rodando.'
    } else {
      // Erro na configuração da requisição
      errorMessage = error.message
    }

    // Criar erro customizado com mensagem tratada
    const customError = new Error(errorMessage)
    customError.originalError = error
    customError.status = error.response?.status

    return Promise.reject(customError)
  }
)

// Upload de imagem
export async function uploadImage(file) {
  const formData = new FormData()
  formData.append('image', file)

  try {
    const response = await api.post('/upload', formData, {
      headers: {
        'Content-Type': 'multipart/form-data'
      }
    })
    return response.data
  } catch (error) {
    throw new Error(error.message || 'Erro ao fazer upload da imagem')
  }
}

export default api
