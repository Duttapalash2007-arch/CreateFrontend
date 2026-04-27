import api from './api'

export const chatService = {
  sendMessage: ({ message, reportId, image }) => {
    const formData = new FormData()
    if (message) {
      formData.append('message', message)
    }
    if (image) {
      formData.append('image', image)
    }

    return reportId
      ? api.post(`/chat/${reportId}/message`, formData)
      : api.post('/chat/message', formData)
  },
  getHistory: (reportId) => api.get(`/chat/${reportId}/history`)
}

export default chatService
