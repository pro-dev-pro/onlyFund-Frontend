import { defineStore } from 'pinia'
import { ref } from 'vue'

export const userStore = defineStore('userStore', () => {
  const userId = ref(
    useCookie<number>('userStore', {
      maxAge: 84600,
      expires: new Date(new Date().getTime() + 2 * 60 * 60 * 1000),
    }),
  )

  const setUserId = (id: number) => {
    userId.value = id
  }

  const getUserId = () => {
    return userId.value
  }

  return { userId, setUserId, getUserId }
})
