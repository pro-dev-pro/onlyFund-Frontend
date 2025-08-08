import type { Certificates } from '~/types/Certificates'
import { CertificatesTemplate } from '~/types/CertificatesTemplate'

export default () => {
  return {
    getCertificatesByUser,
    getCertificateTemplates,
    downloadCertificates,
    downloadCertificatesbyCerName,
    createCertificateTemplate,
    createFileCertificateTemplate,
    updateCertificateTemplate,
    deleteCertificateTemplate,
    getCertificateTemplateById,
  }
}

async function getCertificatesByUser(
  username: string,
): Promise<Certificates[]> {
  const config = useRuntimeConfig()

  const { data, error, execute, refresh } = await useFetch<Certificates[]>(
    `${config.public.apiurl}/certificate?username=${username}`,
    {
      method: 'GET',
    },
  )
  return data.value as Certificates[]
}

async function downloadCertificates(
  userId?: string,
  seq?: number,
): Promise<File> {
  const config = useRuntimeConfig()

  const { data, error, execute, refresh } = await useFetch<File>(
    `${config.public.apiurl}/admin/challengeCertificate?userId=${userId}&seq=${seq}&download=true`,
    {
      method: 'GET',
    },
  )
  return data.value as File
}

async function getCertificateTemplates() {
  const config = useRuntimeConfig()
  const { data, error, execute, refresh } = await useFetch<
    CertificatesTemplate[]
  >(`${config.public.apiurl}/admin/challengeCertificate`, {
    method: 'GET',
  })
  return data.value as CertificatesTemplate[]
}

async function getCertificateTemplateById(id: string) {
  const config = useRuntimeConfig()
  let certificatesTemplate = new CertificatesTemplate()
  const { data, error, execute, refresh } =
    await useFetch<CertificatesTemplate>(
      `${config.public.apiurl}/admin/challengeCertificate?id=${id}`,
      {
        method: 'GET',
      },
    )
  certificatesTemplate = data.value as CertificatesTemplate
  await useFetch<File>(
    `${config.public.apiurl}/admin/challengeCertificate?id=${id}&template=true`,
    {
      method: 'GET',
    },
  ).then(async (x: any) => {
    const blob = new Blob([x.data.value], { type: 'text/html' })
    certificatesTemplate.template = new File([blob], 'template.html', {
      type: 'text/html',
    })
  })
  return certificatesTemplate
}

async function createCertificateTemplate(
  certificatesTemplate: CertificatesTemplate,
) {
  const config = useRuntimeConfig()
  const body = JSON.parse(JSON.stringify(certificatesTemplate))
  delete body.template
  delete body.id

  const { data, error, execute, refresh } =
    await useFetch<CertificatesTemplate>(
      `${config.public.apiurl}/admin/challengeCertificate`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: body,
      },
    )

  return data.value as CertificatesTemplate
}
async function createFileCertificateTemplate(
  certificatesTemplate: CertificatesTemplate,
) {
  const config = useRuntimeConfig()
  const formData = new FormData()
  formData.append('template', certificatesTemplate.template as File)
  formData.append('id', String(certificatesTemplate.id))
  const { data, error, execute, refresh } = await useFetch<boolean>(
    `${config.public.apiurl}/admin/challengeCertificate?template=true`,
    {
      method: 'PUT',

      body: formData,
    },
  )
  return data.value as boolean
}
async function updateCertificateTemplate(
  certificatesTemplate: CertificatesTemplate,
) {
  const config = useRuntimeConfig()
  const body = JSON.parse(JSON.stringify(certificatesTemplate))
  delete body.template
  const { data, error, execute, refresh } = await useFetch<string>(
    `${config.public.apiurl}/admin/challengeCertificate`,
    {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
      },
      body: body,
    },
  )
  return data.value as string
}
async function deleteCertificateTemplate(id: string) {
  const config = useRuntimeConfig()
  const { data, error, execute, refresh } = await useFetch<boolean>(
    `${config.public.apiurl}/admin/challengeCertificate?id=${id}`,
    {
      method: 'DELETE',
    },
  )
  return data.value as boolean
}

async function downloadCertificatesbyCerName(
  userId?: string,
  certName?: string,
): Promise<File> {
  const config = useRuntimeConfig()

  const { data, error, execute, refresh } = await useFetch<File>(
    `${config.public.apiurl}/certificate?userId=${userId}&certname=${certName}&download=true`,
    {
      method: 'GET',
    },
  )
  return data.value as File
}
