import { Phases } from '~/types/Packages'

export class EmailTemplates {
  [x: string]: any
  id?: string = ''
  templateName?: string = ''
  template?: File
  type?: string = ''
  createdBy?: string = ''
  updatedBy?: string = ''
  createdAt?: Date = new Date()
  updatedAt?: Date = new Date()
  isActive?: boolean = false
  emailTemplates: any
}

export class EmailTemplatesTable {
  [x: string]: any
  id?: string = ''
  templateName?: string = ''
  template?: File
  type?: string = ''
  createdBy?: string = ''
  updatedBy?: string = ''
  createdAt?: Date = new Date()
  updatedAt?: Date = new Date()
  isActive?: boolean = false
  used: boolean = false
  emailTemplates: any
}

export class TemplateWithPhases {
  template?: EmailTemplates
  phases?: Phases[]
}
