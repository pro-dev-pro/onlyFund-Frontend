export class Settings {
  id?: string
  module?: string
  property?: string
  value?: string
  createdBy?: string
  updatedBy?: string
  createdA?: Date
  updatedA?: Date
  isActive?: string
}

export class PropSettings {
  level: number = 0
  tier: number = 0
  amount: number = 0
  maxccbuy: number = 0
}
