import type { HiddenLinkGroup } from '~/types/HiddenLinkGroup'
import type { PackagesList } from '~/types/Packages'
type actionProcessStatus = {
  deleting: boolean
  editing: boolean
  creating: boolean
}

export const useHiddenLinkGroup = () => {
  const hiddenLinkGroups = ref<HiddenLinkGroup[]>([])
  const actionProcessStatus = ref<actionProcessStatus>({
    deleting: false,
    editing: false,
    creating: false,
  })
  const responseError = ref()

  const {
    public: { apiurl },
  } = useRuntimeConfig()

  const getAllHiddenLinkGroups = async (): Promise<HiddenLinkGroup[]> => {
    try {
      const data = await $fetch<HiddenLinkGroup[]>(
        `${apiurl}/admin/hidden-link-group`,
      )
      if (data) return data
    } catch (error) {
      throw new Error(`Error: ${error}`)
    }

    return []
  }

  const deleteHiddenLinkGroup = async (groupId: string) => {
    try {
      actionProcessStatus.value.deleting = true
      const data = await $fetch<HiddenLinkGroup[]>(
        `${apiurl}/admin/hidden-link-group`,
        {
          query: {
            id: groupId,
          },
          method: 'delete',
        },
      )
      if (data) return data
      actionProcessStatus.value.deleting = false
    } catch (error) {
      actionProcessStatus.value.deleting = false
      throw new Error(`Error: ${error}`)
    }
  }

  const createHiddenLinkGroup = async (
    group: Pick<HiddenLinkGroup, 'name'>,
    selectedHiddenGroupsId: PackagesList[],
  ) => {
    try {
      actionProcessStatus.value.creating = true
      const data = await $fetch<HiddenLinkGroup[]>(
        `${apiurl}/admin/hidden-link-group`,
        {
          method: 'POST',
          body: JSON.stringify({
            name: group.name,
            memberships_id: selectedHiddenGroupsId.map((membership) => {
              return {
                id: membership.id,
              }
            }),
          }),
        },
      )
      if (data) return data
      actionProcessStatus.value.creating = false
    } catch (error) {
      actionProcessStatus.value.creating = false
      throw new Error(`Error: ${error}`)
    }
  }

  const getGroupMemberships = async (
    groupId: string,
  ): Promise<PackagesList[]> => {
    const data = await $fetch<Pick<HiddenLinkGroup, 'memberships'>>(
      `${apiurl}/admin/hidden-link-group`,
      {
        params: {
          id: groupId,
        },
      },
    )

    if (data) return data.memberships

    return []
  }

  const editHiddenLinkGroup = async (hiddenLinkGroup: HiddenLinkGroup) => {
    const data = await $fetch<HiddenLinkGroup>(
      `${apiurl}/admin/hidden-link-group`,
      {
        method: 'PUT',
        params: {
          id: hiddenLinkGroup.id,
        },
        body: {
          name: hiddenLinkGroup.name,
          memberships_id: hiddenLinkGroup.memberships.map((membership) => {
            return {
              id: membership.id,
            }
          }),
        },
      },
    )

    if (data) return data
  }

  const setHiddenLinkGroups = (newHiddenLinkGroups: HiddenLinkGroup[]) => {
    hiddenLinkGroups.value = newHiddenLinkGroups
  }

  return {
    getAllHiddenLinkGroups,
    hiddenLinkGroups,
    actionProcessStatus,
    createHiddenLinkGroup,
    getGroupMemberships,
    editHiddenLinkGroup,
    setHiddenLinkGroups,
    deleteHiddenLinkGroup,
  }
}
