export class Credentials {
  id?: ''
  challenge?: string = ''
  login?: number = 0
  type?: string | boolean = false
  withdrawalElegible?: boolean = false
  phaseStatus?: number = 0
  password?: string = ''
  server?: string = ''
  accountSize?: number = 0
  actualBalance?: number = 0
  status?: string = ''
  platform?: string = ''
  previous_account?: string = ''
  phase_name?: string = ''
}

export interface CredentialsResponse {
  [tradeUserId: string]: Credentials[]
}
