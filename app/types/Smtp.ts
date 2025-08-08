export class Smtp {
  id?: string = ''
  smtpName?: string = ''
  server?: string = ''
  login?: string = ''
  password?: string = ''
  port?: number = 0
  createdBy?: string = ''
  updatedBy?: string = ''
  createdAt?: Date = new Date()
  updatedAt?: Date = new Date()
  isDefault?: boolean = false
  isActive?: boolean = false
}
