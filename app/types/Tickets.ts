export class Tickets {
  id?: string = ''
  subject?: string = ''
  details?: string = ''
  userName?: string = ''
  createdBy?: string = ''
  updatedBy?: string = ''
  createdAt?: Date = new Date()
  updatedAt?: Date = new Date()
  ticketType?: number = 0
  ticketStatus?: number = 0
  isActive?: boolean = false
  userId?: string = ''
  ticketSeq?: number = 0
  priority?: number = 0
}

export class TicketDetail {
  id?: string = ''
  entry?: string = ''
  evidence?: string = ''
  efile?: File = new File(['archivo'], 'archivo.txt')
  createdBy?: string = ''
  updatedBy?: string = ''
  createdAt?: Date = new Date()
  updatedAt?: Date = new Date()
  ticketId?: string = ''
}

export class TicketDetailItem {
  title?: string = ''
  content?: string = ''
}

export interface ReturnValue {
  isModalOpen: boolean
}
