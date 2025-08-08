import {
  admin_role,
  client_role,
  sponsor_role,
  superadmin_role,
  support_role,
} from '~/types/rolesConstants'
import type { UserInfo } from '~/types/userInfo'

export function getNaviationRules(userInfo: UserInfo) {
  const navigation = ref()

  if (userInfo.rol === client_role) {
    const coupon_menu = [
      {
        name: 'My Coupons',
        to: '/dashboards/coupons',
        icon: { name: 'ph:tag-duotone', class: 'w-4 h-4' },
      },
    ]
    const affiliates_menu = [
      {
        name: 'Affiliates',
        icon: { name: 'ph:users-four-duotone', class: 'w-4 h-4' },
        to: '/dashboards/affiliates',
      },
      {
        name: 'My Referrals List',
        icon: { name: 'ph:clipboard-text-duotone', class: 'w-4 h-4' },
        to: '/dashboards/referralList',
      },
    ]
    navigation.value = [
      {
        name: 'Buy a new challenge',
        to: '/orders',
        icon: {
          name: 'ph:shopping-cart-duotone',
          class: 'w-4 h-4 nui-button-primary',
        },
      },
      {
        name: 'Home',
        to: '/dashboards',
        icon: { name: 'ph:house-duotone', class: 'w-4 h-4' },
      },
      // {
      //   name: 'Platforms',
      //   icon: { name: 'ph:device-mobile-thin', class: 'w-4 h-4' },
      //   to: '/dashboards/platforms',
      // },
      // {
      //   name: 'WebTrader',
      //   icon: { name: 'ph:presentation-chart-bold', class: 'w-4 h-4' },
      //   to: '/dashboards/webtrader',
      // },

      // {
      //   name: 'CloudTrader',
      //   icon: { name: 'ph:presentation-chart-bold', class: 'w-4 h-4' },
      //   to: '/dashboards/webtrader/vuetrader',
      // },
      {
        name: 'Giveaway',
        to: '/dashboards/giveaway',
        icon: { name: 'ph:money-duotone', class: 'w-4 h-4' },
      },
      {
        name: 'Credentials',
        icon: { name: 'ph:user-circle-gear-bold', class: 'w-4 h-4' },
        to: '/dashboards/credentials',
      },
      {
        name: 'Metrics',
        icon: { name: 'ph:chart-bar-duotone', class: 'w-4 h-4' },
        to: `/dashboards/metrics?id=${userInfo.loginId}`,
      },
      {
        name: 'Invoices',
        icon: { name: 'ph:shopping-bag-fill', class: 'w-4 h-4' },
        to: '/dashboards/invoice',
      },
      {
        name: 'Certificates',
        icon: { name: 'ph:certificate-bold', class: 'w-4 h-4' },
        to: '/dashboards/certificates',
      },
      {
        name: 'Trading Withdrawals',
        icon: { name: 'ph:currency-dollar-bold', class: 'w-4 h-4' },
        to: '/dashboards/withdrawals',
      },

      // {
      //   name: 'Trading Refund',
      //   icon: { name: 'ph:currency-dollar-bold', class: 'w-4 h-4' },
      //   to: '/dashboards/refund',
      // },
      /*{
        name: 'Support',
        icon: { name: 'ph:user-gear', class: 'w-4 h-4' },
        to: '/dashboards/support',
      },*/
    ]
    if (userInfo.coupon_permission) {
      navigation.value.push(...coupon_menu)
    }
    if (userInfo.referral_permision) {
      navigation.value.push(...affiliates_menu)
    }
  }
  if (userInfo.rol === admin_role) {
    navigation.value = [
      {
        name: 'Home',
        to: '/admin',
        icon: { name: 'ph:house-duotone', class: 'w-4 h-4' },
      },
      {
        name: 'Accounts Status',
        to: '/admin/accounts',
        icon: { name: 'ph:user-list-duotone', class: 'w-4 h-4' },
      },
      {
        name: 'Affiliate Orders',
        to: '/admin/affiliate-orders',
        icon: { name: 'ph:shopping-cart-simple-fill', class: 'w-4 h-4' },
      },
      {
        name: 'Commission Oversight',
        to: '/admin/commission',
        icon: { name: 'ph:stack-overflow-logo-duotone', class: 'w-4 h-4' },
      },
      {
        name: 'Commission Types',
        to: '/admin/commission/types',
        icon: { name: 'ph:address-book-tabs-duotone', class: 'w-4 h-4' },
      },
      {
        name: 'Coupons',
        to: '/admin/coupons',
        icon: { name: 'ph:tag-duotone', class: 'w-4 h-4' },
      },
      /*  {
        name: 'KYC',
        to: '/admin/kycs',
        icon: { name: 'ph:identification-card-duotone', class: 'w-4 h-4' },
      }, */
      {
        name: 'Packages Types',
        to: '/admin/memberships/types',
        icon: { name: 'ph:stack-simple-duotone', class: 'w-4 h-4' },
      },
      {
        name: 'Orders',
        to: '/admin/orders',
        icon: { name: 'ph:shopping-cart-duotone', class: 'w-4 h-4' },
      },
      {
        name: 'Packages',
        to: '/admin/packages',
        icon: { name: 'ph:package-duotone', class: 'w-4 h-4' },
      },
      {
        name: 'Price Rates',
        to: '/admin/pricerates',
        icon: { name: 'ph:money-duotone', class: 'w-4 h-4' },
      },
      /* {
        name: 'Tickets',
        icon: { name: 'ph:bell-simple-ringing-duotone', class: 'w-4 h-4' },
        to: '/admin/tickets',
      }, */
      {
        name: 'User',
        to: '/admin/users',
        icon: { name: 'ph:users-duotone', class: 'w-4 h-4' },
      },
      {
        name: 'Hidden Link Groups',
        to: '/admin/hidden-link-group',
        icon: { name: 'ph:users-duotone', class: 'w-4 h-4' },
      },
      {
        name: 'Withdrawals',
        to: '/admin/withdrawals',
        icon: { name: 'ph:money-duotone', class: 'w-4 h-4' },
      },
      // {
      //   name: 'Refunds',
      //   to: '/admin/refunds',
      //   icon: { name: 'ph:money-duotone', class: 'w-4 h-4' },
      // },
    ]
  }
  if (userInfo.rol === superadmin_role) {
    navigation.value = [
      {
        name: 'Home',
        to: '/admin',
        icon: { name: 'ph:house-duotone', class: 'w-4 h-4' },
      },
      {
        name: 'Accounts Status',
        to: '/admin/accounts',
        icon: { name: 'ph:user-list-duotone', class: 'w-4 h-4' },
      },
      {
        name: 'Affiliate Orders',
        to: '/admin/affiliate-orders',
        icon: { name: 'ph:shopping-cart-simple-fill', class: 'w-4 h-4' },
      },
      {
        name: 'Affiliate Overpayments',
        to: '/admin/affiliate-overpayments',
        icon: { name: 'ph:coins-fill', class: 'w-4 h-4' },
      },
      {
        name: 'Commission Oversight',
        to: '/admin/commission',
        icon: { name: 'ph:stack-overflow-logo-duotone', class: 'w-4 h-4' },
      },
      {
        name: 'Commission Types',
        to: '/admin/commission/types',
        icon: { name: 'ph:address-book-tabs-duotone', class: 'w-4 h-4' },
      },
      {
        name: 'Coupons Management',
        to: '/admin/coupons',
        icon: { name: 'ph:tag-duotone', class: 'w-4 h-4' },
      },
      {
        name: 'Giveaway Management',
        to: '/admin/giveaway',
        icon: { name: 'ph:gift-duotone', class: 'w-4 h-4' },
      },
      /*  {
        name: 'KYC Management',
        to: '/admin/kycs',
        icon: { name: 'ph:identification-card-duotone', class: 'w-4 h-4' },
      }, */
      {
        name: 'Packages Types',
        to: '/admin/memberships/types',
        icon: { name: 'ph:stack-simple-duotone', class: 'w-4 h-4' },
      },
      {
        name: 'Orders Management',
        to: '/admin/orders',
        icon: { name: 'ph:shopping-cart-duotone', class: 'w-4 h-4' },
      },
      {
        name: 'Packages Management',
        to: '/admin/packages',
        icon: { name: 'ph:package-duotone', class: 'w-4 h-4' },
      },
      {
        name: 'Price Rates',
        to: '/admin/pricerates',
        icon: { name: 'ph:money-duotone', class: 'w-4 h-4' },
      },
      /*  {
        name: 'Tickets',
        icon: { name: 'ph:bell-simple-ringing-duotone', class: 'w-4 h-4' },
        to: '/admin/tickets',
      }, */
      {
        name: 'User Management',
        to: '/admin/users',
        icon: { name: 'ph:users-duotone', class: 'w-4 h-4' },
      },
      // {
      //   name: 'User Packages',
      //   to: '/admin/user-packages',
      //   icon: { name: 'ph:folder-simple-user-duotone', class: 'w-4 h-4' },
      // },
      {
        name: 'Withdrawals',
        to: '/admin/withdrawals',
        icon: { name: 'ph:money-duotone', class: 'w-4 h-4' },
      },
      // {
      //   name: 'Refunds',
      //   to: '/admin/refunds',
      //   icon: { name: 'ph:money-duotone', class: 'w-4 h-4' },
      // },
      // {
      //   name: 'Financial',
      //   to: '/admin/financial',
      //   icon: { name: 'ph:money-duotone', class: 'w-4 h-4' },
      // },
      {
        name: 'Brokers',
        to: '/admin/brokers',
        icon: { name: 'ph:broadcast-duotone', class: 'w-4 h-4' },
      },
      {
        name: 'SMTPS',
        to: '/admin/smtps',
        icon: { name: 'ph:train-simple-light', class: 'w-4 h-4' },
      },
      {
        name: 'Payment Methods',
        to: '/admin/payment-methods',
        icon: { name: 'ph:credit-card-bold', class: 'w-4 h-4' },
      },
      {
        name: 'Email Templates',
        to: '/admin/email-templates',
        icon: { name: 'ph:envelope-duotone', class: 'w-4 h-4' },
      },
      {
        name: 'Certicate Templates',
        to: '/admin/certificates',
        icon: { name: 'ph:certificate-duotone', class: 'w-4 h-4' },
      },
      {
        name: 'Branding',
        to: '/admin/branding',
        icon: { name: 'ph:tag-chevron-duotone', class: 'w-4 h-4' },
      },
      {
        name: 'Global Parameters',
        to: '/admin/global-settings',
        icon: { name: 'ph:stack-overflow-logo-duotone', class: 'w-4 h-4' },
      },
      {
        name: 'Hidden Link Groups',
        to: '/admin/hidden-link-group',
        icon: { name: 'ph:link-simple-light', class: 'w-4 h-4' },
      },
    ]
  }
  if (userInfo.rol === support_role) {
    navigation.value = [
      {
        name: 'Commission Oversight',
        to: '/admin/commission',
        icon: { name: 'ph:stack-overflow-logo-duotone', class: 'w-4 h-4' },
      },
      {
        name: 'Coupons',
        to: '/admin/coupons',
        icon: { name: 'ph:tag-duotone', class: 'w-4 h-4' },
      },
      {
        name: 'KYC',
        to: '/admin/kycs',
        icon: { name: 'ph:identification-card-duotone', class: 'w-4 h-4' },
      },
      {
        name: 'Packages Types',
        to: '/admin/memberships/types',
        icon: { name: 'ph:stack-simple-duotone', class: 'w-4 h-4' },
      },
      {
        name: 'Orders',
        to: '/admin/orders',
        icon: { name: 'ph:shopping-cart-duotone', class: 'w-4 h-4' },
      },
      {
        name: 'Packages',
        to: '/admin/packages',
        icon: { name: 'ph:package-duotone', class: 'w-4 h-4' },
      },
      {
        name: 'Price Rates',
        to: '/admin/pricerates',
        icon: { name: 'ph:money-duotone', class: 'w-4 h-4' },
      },
      {
        name: 'Tickets',
        icon: { name: 'ph:bell-simple-ringing-duotone', class: 'w-4 h-4' },
        to: '/admin/tickets',
      },
      {
        name: 'User',
        to: '/admin/users',
        icon: { name: 'ph:users-duotone', class: 'w-4 h-4' },
      },
      {
        name: 'Withdrawals',
        to: '/admin/withdrawals',
        icon: { name: 'ph:money-duotone', class: 'w-4 h-4' },
      },
      // {
      //   name: 'Refunds',
      //   to: '/admin/refunds',
      //   icon: { name: 'ph:money-duotone', class: 'w-4 h-4' },
      // },
    ]
  }
  if (userInfo.rol === sponsor_role) {
    navigation.value = [
      {
        name: 'Financial',
        to: '/admin/financial',
        icon: { name: 'ph:money-duotone', class: 'w-4 h-4' },
      },
    ]
  }
  return navigation.value
}
