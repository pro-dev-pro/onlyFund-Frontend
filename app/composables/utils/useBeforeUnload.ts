export const useBeforeUnload = (warningMessage: string) => {
  const handleBeforeUnload = (event: BeforeUnloadEvent) => {
    event.preventDefault() // Standard for most browsers
    event.returnValue = warningMessage // For modern browsers
    return warningMessage // For older browsers
  }

  onMounted(() => {
    window.addEventListener('beforeunload', handleBeforeUnload)
  })

  onUnmounted(() => {
    window.removeEventListener('beforeunload', handleBeforeUnload)
  })
}
