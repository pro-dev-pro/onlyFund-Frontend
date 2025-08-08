export const CLIENT_ROLE: string = 'client:dashboard'
export const AFFCLIENT_ROLE: string = 'affclient:dashboard'
export const ADMIN_ROLE: string = 'admin:dashboard'
export const SUPERADMIN_ROLE: string = 'superadmin:dashboard'
export const SUPPORT_ROLE: string = 'support:dashboard'
export const FINANCIAL_ROLE: string = 'financial:dashboard'
export const SPONSOR_ROLE: string = 'sponsor:dashboard'

export const client_role: string = 'client'
export const affclient_role: string = 'affclient'
export const admin_role: string = 'admin'
export const superadmin_role: string = 'superadmin'
export const support_role: string = 'support'
export const financial_role: string = 'financial'
export const sponsor_role: string = 'sponsor'

export function getRolebyToken(token_rol: string): string {
  if (token_rol === CLIENT_ROLE) {
    return 'client'
  }
  if (token_rol === AFFCLIENT_ROLE) {
    return 'affclient'
  }
  if (token_rol === SUPERADMIN_ROLE) {
    return 'superadmin'
  }
  if (token_rol === ADMIN_ROLE) {
    return 'admin'
  }
  if (token_rol === SUPPORT_ROLE) {
    return 'support'
  }
  if (token_rol === FINANCIAL_ROLE) {
    return 'financial'
  }
  if (token_rol === SPONSOR_ROLE) {
    return 'sponsor'
  }
  return ''
}
