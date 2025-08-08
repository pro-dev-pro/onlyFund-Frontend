import { useRouter } from 'nuxt/app'

const useForceReload = () => {
  const router = useRouter()

  const forceReload = (path: any) => {
    router.push({
      path: path,
      forceRoute: true,
    })
  }

  return { forceReload }
}

export default useForceReload
