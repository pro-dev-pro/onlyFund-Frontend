import type { StateTree, Store, _ActionsTree, _GettersTree } from 'pinia'
import { defineStore } from 'pinia'
import { ref } from 'vue'
import type { SessionInfo } from '~/types/userInfo'

export const authUser = defineStore('authUser', () => {
  const user_info = ref(
    useCookie<SessionInfo>('user_info', {
      maxAge: 84600,
      expires: new Date(new Date().getTime() + 2 * 60 * 60 * 1000),
    }),
  )

  const setUserInfoCookie = (data: SessionInfo) => {
    user_info.value = reactive(data as any)
  }

  const getUserInfoCookie = () => {
    return user_info.value
  }

  const updatePicture = (pictureId: string) => {
    user_info.value.userInfo.picture = pictureId
  }

  return {
    setUserInfoCookie,
    getUserInfoCookie,
    updatePicture,
    user_info,
    resetall,
  }
})

declare const window: Window & {
  INITIAL_STATE_FOR_RESET: Record<string, StateTree>
}

type _Store = Store<string, StateTree, _GettersTree<StateTree>, _ActionsTree>
export const state: Record<string, StateTree> = {}
export const stores: Record<string, _Store> = {}

if (!import.meta.env.SSR) {
  Object.assign(state, window.INITIAL_STATE_FOR_RESET)
}

export function resetall() {
  Object.keys(stores).forEach((storeName) => {
    stores[storeName].$patch(state[storeName])
  })
}
