import type { Kyc, KycStats } from '~/types/Kyc'

export default () => {
  return {
    getAllKyc,
    getAllKycFiltered,
    getKycbyId,
    aproveKyc,
    rejectKyc,
    getKycStats,
    viewKyc,
    getKycFront,
    getKycBack,
    getKycSelfie,
    getKycBill,
    createKyc,
    createFrontID,
    createBackID,
    createSelfieID,
    createBillID,
  }
}
async function getAllKyc() {
  const config = useRuntimeConfig()
  const { data, error, execute, refresh } = await useFetch<Kyc[]>(
    `${config.public.apiurl}/kyc?wtname=true`,
    {
      method: 'GET',
    },
  )
  return data.value as Kyc[]
}

async function getAllKycFiltered(from?: Date, to?: Date) {
  const config = useRuntimeConfig()
  const { data, error, execute, refresh } = await useFetch<Kyc[]>(
    `${config.public.apiurl}/kyc?fromdate=${from}&todate=${to}&wtname=true`,
    {
      method: 'GET',
    },
  )
  return data.value as Kyc[]
}

async function getKycStats() {
  const config = useRuntimeConfig()
  const { data, error, execute, refresh } = await useFetch<KycStats>(
    `${config.public.apiurl}/kyc?stats=true`,
    {
      method: 'GET',
    },
  )
  return data.value as KycStats
}

async function viewKyc(id: string) {
  const config = useRuntimeConfig()

  const { data, error, execute, refresh } = await useFetch<Kyc>(
    `${config.public.apiurl}/kyc?id=${id}&view=true`,
    {
      method: 'GET',
    },
  )
  return data.value as Kyc
}

async function getKycFront(id: string) {
  const config = useRuntimeConfig()
  const { data, error, execute, refresh } = await useFetch<File>(
    `${config.public.apiurl}/kyc?id=${id}&view=true&front=true`,
    {
      method: 'GET',
    },
  )
  return data.value as File
}

async function getKycBack(id: string) {
  const config = useRuntimeConfig()
  const { data, error, execute, refresh } = await useFetch<File>(
    `${config.public.apiurl}/kyc?id=${id}&view=true&back=true`,
    {
      method: 'GET',
    },
  )
  return data.value as File
}
async function getKycSelfie(id: string) {
  const config = useRuntimeConfig()
  const { data, error, execute, refresh } = await useFetch<File>(
    `${config.public.apiurl}/kyc?id=${id}&view=true&selfie=true`,
    {
      method: 'GET',
    },
  )
  return data.value as File
}

async function getKycBill(id: string) {
  const config = useRuntimeConfig()
  const { data, error, execute, refresh } = await useFetch<File>(
    `${config.public.apiurl}/kyc?id=${id}&view=true&bill=true`,
    {
      method: 'GET',
    },
  )
  return data.value as File
}

async function getKycbyId(id: string) {
  const config = useRuntimeConfig()
  const { data, error, execute, refresh } = await useFetch<Kyc>(
    `${config.public.apiurl}/kyc?id=${id}`,
    {
      method: 'GET',
    },
  )
  return data.value as Kyc
}

async function aproveKyc(id: string, userName: string): Promise<boolean> {
  const config = useRuntimeConfig()
  const result = await useFetch(
    `${config.public.apiurl}/kyc?id=${id}&userName=${userName}&aprove=true`,
    {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
      },
    },
  ).then((res: any) => {
    if (String(res.status.value) === 'success') {
      return true
    }
  })
  return result as boolean
}

async function rejectKyc(
  id: string,
  reason: string,
  userName: string,
): Promise<boolean> {
  const config = useRuntimeConfig()
  const result = await useFetch(
    `${config.public.apiurl}/kyc?id=${id}&reason=${reason}&userName=${userName}&reject=true`,
    {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
      },
    },
  ).then((res: any) => {
    if (String(res.status.value) === 'success') {
      return true
    }
  })
  return result as boolean
}

async function createKyc(kyc: Kyc) {
  const config = useRuntimeConfig()
  delete kyc.doc_front
  delete kyc.doc_back
  delete kyc.doc_selfie
  delete kyc.doc_bill
  delete kyc.userName
  const body = JSON.parse(JSON.stringify(kyc))

  const { data, error, execute, refresh } = await useFetch<string>(
    `${config.public.apiurl}/kyc`,
    {
      method: 'POST',
      body: body,
    },
  )
  return data.value as string
}

async function createFrontID(formData: FormData) {
  const config = useRuntimeConfig()

  const { data, error, execute, refresh } = await useFetch<boolean>(
    `${config.public.apiurl}/kyc?front=true`,
    {
      method: 'PUT',
      body: formData,
    },
  )
  return data.value as boolean
}

async function createBackID(formData: FormData) {
  const config = useRuntimeConfig()

  const { data, error, execute, refresh } = await useFetch<boolean>(
    `${config.public.apiurl}/kyc?back=true`,
    {
      method: 'PUT',
      body: formData,
    },
  )
  return data.value as boolean
}

async function createSelfieID(formData: FormData) {
  const config = useRuntimeConfig()

  const { data, error, execute, refresh } = await useFetch<boolean>(
    `${config.public.apiurl}/kyc?selfie=true`,
    {
      method: 'PUT',
      body: formData,
    },
  )
  return data.value as boolean
}

async function createBillID(formData: FormData) {
  const config = useRuntimeConfig()

  const { data, error, execute, refresh } = await useFetch<boolean>(
    `${config.public.apiurl}/kyc?bill=true`,
    {
      method: 'PUT',
      body: formData,
    },
  )
  return data.value as boolean
}
