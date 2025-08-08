export class Branding {
  id?: string = ''
  brandingName?: string = ''
  appLogo?: File
  signInBck?: File
  signUpBck?: File
  resetBck?: File
  buyBannerBck?: File
  advertisementBannerBck?: File
  createdBy?: string
  updatedBy?: string
  createdAt?: Date = new Date()
  updatedAt?: Date = new Date()
  isActive?: boolean = false
}
