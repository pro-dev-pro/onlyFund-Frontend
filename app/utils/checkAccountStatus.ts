import type { Color } from '~/types/tairo'

type Status = {
  status: string
  color: Color
}

export const checkAccountStatus = (status: number): Status => {
  if (status === 3) {
    return {
      status: 'passed',
      color: 'success',
    }
  }
  if (status === 2) {
    return {
      status: 'breached',
      color: 'danger',
    }
  }

  return {
    status: 'On Going',
    color: 'primary',
  }
}
