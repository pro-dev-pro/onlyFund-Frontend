import { defineStore } from 'pinia'
import { ref } from 'vue'

export const idsStore = defineStore('idsStore', () => {
  const id = ref(
    useCookie<string>('idsStore', {
      maxAge: 84600,
      expires: new Date(new Date().getTime() + 2 * 60 * 60 * 1000),
    }),
  )

  const setId = (newId: string) => {
    id.value = newId
    console.log(id.value)
  }

  const getId = () => {
    console.log(id.value)
    return id.value
  }

  return { id, setId, getId }
})
