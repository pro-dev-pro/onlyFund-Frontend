import type { PackagesList } from './Packages'

export interface HiddenLinkGroup {
  id: string
  name: string
  memberships: PackagesList[]
}
