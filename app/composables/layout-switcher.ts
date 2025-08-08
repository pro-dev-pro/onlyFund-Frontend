import { TairoCollapseLayout, TairoTopnavLayout } from '#components'

export function useLayoutSwitcher() {
  const layouts = [
    {
      name: 'collapse',
      label: 'Collapse',
      component: TairoCollapseLayout,
    },
    {
      name: 'topnav',
      label: 'Top navigation',
      component: TairoTopnavLayout,
    },
  ] as const

  const activeLayoutName = useState('layout-switcher-active', () => 'collapse')
  const activeLayout = computed(() => {
    return layouts.find((layout) => layout.name === activeLayoutName.value)
  })
  const activeLayoutComponent = computed(() => {
    return activeLayout.value?.component || TairoCollapseLayout
  })

  return {
    layouts,
    activeLayout,
    activeLayoutName,
    activeLayoutComponent,
  }
}
