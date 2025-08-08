import type { Tickets } from '~/types/Tickets'

export class TicketDashboard {
  asigned?: number
  myCurrentTickets?: Tickets[]
  reassigned?: number
  stats?: Stats
  ticketUserSumaryList?: TicketUserSumaryList[]
  unassignedList?: Tickets[]
  topColaborator?: TopColaborator[]
}

export class Stats {
  canceled?: number
  completed?: number
  draft?: number
  evaluation?: number
  inprogress?: number
}

export class TicketUserSumaryList {
  activeTickets?: number
  canceledTickets?: number
  completedTickets?: number
  reAssignedTickets?: number
  username?: string
  rol?: string
  picture?: string
}

export class TopColaborator {
  quantity?: number
  username?: string
}
