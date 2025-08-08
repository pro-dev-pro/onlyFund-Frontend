export class AdminStatUser {
  registered?: number = 0
  total_comission?: number = 0
}

export class AdminStatOrder {
  month_sum?: number = 0
  today_sum?: number = 0
}

export class TopRatedProduct {
  item?: string = ''
  quantity?: number = 0
}

export class SupportUser {
  id?: string = ''
  picture?: string = ''
  rol?: string = ''
  username?: string = ''
}

export interface ReturnValue {
  isModalOpen: boolean
}
