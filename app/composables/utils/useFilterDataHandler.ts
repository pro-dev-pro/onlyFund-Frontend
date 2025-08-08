export const useFilterDataHandler = <T>(pageInitialValue: number) => {
  const filter = ref<string>('')
  const perPage = ref<number>(10)
  const page = ref<number>(pageInitialValue)

  const filterData = (
    data: T[],
    keys: (keyof T)[],
    pagination?: boolean,
  ): T[] => {
    // Match value without case sensitive
    const regxp = new RegExp(filter.value, 'i')

    const filteredData = data.filter((item) => {
      return keys.some((key) => {
        const value = item[key]
        return typeof value === 'string' && value.match(regxp)
      })
    })

    if (pagination) {
      const offset = (page.value - 1) * perPage.value
      return filteredData.slice(offset, offset + perPage.value)
    }

    return filteredData
  }

  return {
    filterData,
    filter,
    page,
    perPage,
  }
}
