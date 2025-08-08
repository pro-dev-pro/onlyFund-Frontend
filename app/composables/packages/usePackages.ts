import type { Packages, PackagesList } from '~/types/Packages'

export default () => {
  const config = useRuntimeConfig()

  async function getAllPackagesList(): Promise<PackagesList[]> {
    const { data, error } = await useFetch<PackagesList[]>(
      `${config.public.apiurl}/admin/membership`,
    )
    if (error.value) {
      throw new Error(`Error fetching packages : ${error.value}`)
    }

    return data.value as PackagesList[]
  }

  const filterPackagesByPublicStatus = (packages: PackagesList[]) => {
    return packages.filter((pkg) => !pkg.isPublic)
  }

  const buildHiddenPackageUrl = (
    baseUrl: string,
    referral_username: string,
    packageId: string,
  ): string => {
    // `${baseUrl}/orders?referred=${referral_username}&package_id=${packageId}`
    return `${baseUrl}/orders?referred=${referral_username}&package_id=${packageId}`
  }

  return {
    getAllPackagesList,
    getFilterPackagesList,
    filterPackagesByPublicStatus,
    getPackageById,
    buildHiddenPackageUrl,
    deletePackages,
  }
}

// async function getAllPackagesList() {
//   const config = useRuntimeConfig()
//   const { data, error, execute, refresh } = await useFetch<PackagesList[]>(
//     `${config.public.apiurl}/admin/membership`,
//     {
//       method: 'GET',
//     },
//   )
//   return data.value as PackagesList[]
// }

async function getFilterPackagesList(from: Date, to: Date) {
  const config = useRuntimeConfig()
  const { data, error, execute, refresh } = await useFetch<PackagesList[]>(
    `${config.public.apiurl}/admin/membership?fromdate=${from}&todate=${to}&filter=true`,
    {
      method: 'GET',
    },
  )

  return data.value
}

async function getPackageById(id: string) {
  const config = useRuntimeConfig()
  const { data, error, execute, refresh } = await useFetch<Packages>(
    `${config.public.apiurl}/admin/membership?id=${id}`,
    {
      method: 'GET',
    },
  )
  return data.value as Packages
}

async function deletePackages(id: string) {
  const config = useRuntimeConfig()
  const { data, error, execute, refresh } = await useFetch<boolean>(
    `${config.public.apiurl}/admin/membership?id=${id}`,
    {
      method: 'DELETE',
    },
  )
  if (error.value) {
    return {
      error: error.value,
    }
  }
  return data.value
}
