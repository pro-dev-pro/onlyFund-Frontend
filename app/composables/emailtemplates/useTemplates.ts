import { EmailTemplates, TemplateWithPhases } from '~/types/EmailTemplates'
import { Phases } from '~/types/Packages'

const templatePhases = ref({})

export default () => {
  return {
    getAllTemplates,
    createTemplates,
    createFileTemplate,
    updateTemplates,
    deleteTemplates,
    getTemplateById,
    sendAnnouncement,
    testtemplates,
    getPhasesByTemplate,
    getEmailTemplatesWithPhases,
  }
}

async function getAllTemplates() {
  const config = useRuntimeConfig()
  const { data, error, execute, refresh } = await useFetch<EmailTemplates[]>(
    `${config.public.apiurl}/admin/emailtemplate`,
    {
      method: 'GET',
    },
  )
  return data.value as EmailTemplates[]
}

async function getPhasesByTemplate(templateId: string) {
  const config = useRuntimeConfig()
  const { data, error, execute, refresh } = await useFetch<Phases>(
    `${config.public.apiurl}/admin/emailtemplate?id=${templateId}&phases=true`,
    {
      method: 'GET',
    },
  )
  if (Array.isArray(data.value)) {
    return data.value
  } else {
    return []
  }
}

async function getEmailTemplatesWithPhases(): Promise<TemplateWithPhases[]> {
  const config = useRuntimeConfig()
  const { data, error } = await useFetch<TemplateWithPhases[]>(
    `${config.public.apiurl}/admin/emailtemplate`,
    {
      method: 'GET',
    },
  )

  if (error.value) {
    console.error('Error fetching templates with phases:', error.value)
    return []
  }

  return data.value || []
}

async function getTemplateById(id: string) {
  const config = useRuntimeConfig()
  let emailTemplates = new EmailTemplates()
  const { data, error, execute, refresh } = await useFetch<EmailTemplates>(
    `${config.public.apiurl}/admin/emailtemplate?id=${id}`,
    {
      method: 'GET',
    },
  )
  emailTemplates = data.value as EmailTemplates
  await useFetch<File>(
    `${config.public.apiurl}/admin/emailtemplate?id=${id}&template=true`,
    {
      method: 'GET',
    },
  ).then(async (x: any) => {
    const blob = new Blob([x.data.value], { type: 'text/html' })
    emailTemplates.template = new File([blob], 'template.html', {
      type: 'text/html',
    })
  })
  return emailTemplates
}

async function createTemplates(emailTemplates: EmailTemplates) {
  const config = useRuntimeConfig()
  const body = JSON.parse(JSON.stringify(emailTemplates))
  delete body.template
  delete body.id
  const { data, error, execute, refresh } = await useFetch<EmailTemplates>(
    `${config.public.apiurl}/admin/emailtemplate`,
    {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: body,
    },
  )

  return data.value as EmailTemplates
}

async function createFileTemplate(template: EmailTemplates) {
  const config = useRuntimeConfig()
  const formData = new FormData()
  formData.append('template', template.template as File)
  formData.append('id', String(template.id))
  const { data, error, execute, refresh } = await useFetch<boolean>(
    `${config.public.apiurl}/admin/emailtemplate?template=true`,
    {
      method: 'PUT',

      body: formData,
    },
  )
  return data.value as boolean
}

async function updateTemplates(emailTemplates: EmailTemplates) {
  const config = useRuntimeConfig()
  const body = JSON.parse(JSON.stringify(emailTemplates))
  delete body.template
  const { data, error, execute, refresh } = await useFetch<string>(
    `${config.public.apiurl}/admin/emailtemplate`,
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

async function deleteTemplates(id: string) {
  const config = useRuntimeConfig()

  const { data, error, execute, refresh } = await useFetch<boolean>(
    `${config.public.apiurl}/admin/emailtemplate?id=${id}`,
    {
      method: 'DELETE',
    },
  )
  return data.value as boolean
}

async function sendAnnouncement(
  templateId: string,
  sendAll: boolean = false,
  subject: string,
  emails?: string | string[],
) {
  const config = useRuntimeConfig()

  const dataBody: any = {
    templateId,
    subject,
    sendAll,
  }

  if (emails && emails !== '') {
    dataBody.emails = Array.isArray(emails) ? emails : [emails]
  }

  const { data, error, execute, refresh } = await useFetch<boolean>(
    `${config.public.apiurl}/admin/emailtemplate?announcement=true`,
    {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(dataBody),
    },
  )

  if (error.value) {
    console.error('Error al enviar el anuncio:', error.value)
    return false
  }

  return data.value as boolean
}

async function testtemplates(id: string, email: string) {
  const config = useRuntimeConfig()

  const { data, error, execute, refresh } = await useFetch<boolean>(
    `${config.public.apiurl}/admin/emailtemplate?id=${id}&email=${email}&test=true`,
    {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: {},
    },
  )
  return data.value as boolean
}
