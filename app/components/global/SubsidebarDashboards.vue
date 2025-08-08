<script setup lang="ts">
import {
  admin_role,
  affclient_role,
  client_role,
  financial_role,
  sponsor_role,
  superadmin_role,
  support_role,
} from '~/types/rolesConstants'
import { UserInfo } from '~/types/userInfo'

const authUserStore = authUser()

let userInfo: UserInfo =
  authUserStore.user_info != undefined
    ? authUserStore.user_info.userInfo
    : new UserInfo()

const navigation = ref()

if (userInfo.rol === client_role) {
  let coupon_menu = [
    {
      divider: true,
    },
    {
      name: 'Coupons',
      children: [
        {
          name: 'My Coupons',
          to: '/dashboards/coupons',
          icon: 'ph:tag-duotone',
        },
      ],
    },
  ]
  let affiliates_menu = [
    {
      divider: true,
    },
    {
      name: 'Affiliate Program',
      children: [
        {
          name: 'Program',
          icon: 'ph:users-four-duotone',
          to: '/dashboards/affiliates',
        },
        /*{
          name: 'Commissions',
          icon: 'ph:users-four-duotone',
          to: '/dashboards/commissions',
        },*/
      ],
    },
  ]
  navigation.value = [
    {
      name: 'Menu',
      children: [
        {
          name: 'Credentials',
          icon: 'ph:user-circle-gear-bold',
          to: '/dashboards/credentials',
        },
        {
          name: 'Metrics',
          icon: 'ph:chart-bar-duotone',
          to: '/dashboards/metrics',
        },
        {
          name: 'Invoices',
          icon: 'ph:shopping-bag-fill',
          to: '/dashboards/invoice',
        },
        {
          name: 'Trading Withdrawals',
          icon: 'ph:currency-dollar-bold',
          to: '/dashboards/withdrawals',
        },
        {
          name: 'Certificates',
          icon: 'ph:certificate-bold',
          to: '/dashboards/certificates',
        },
        {
          name: 'Support',
          icon: 'ph:user-gear',
          to: '/dashboards/support',
        },
      ],
    },
  ]
  if (userInfo.coupon_permission) {
    navigation.value.push(...coupon_menu)
  }
  if (userInfo.referral_permision) {
    navigation.value.push(...affiliates_menu)
  }
}
if (userInfo.rol === affclient_role) {
  navigation.value = [
    {
      name: 'Menu',
      children: [
        {
          name: 'My Coupons',
          to: '/client/coupons',
          icon: 'ph:tag-duotone',
        },
        {
          name: 'Trading Withdrawals',
          icon: 'ph:currency-dollar-bold',
          to: '/client/withdrawals',
        },
        {
          name: 'Support',
          icon: 'ph:user-gear',
          to: '/client/support',
        },
      ],
    },
    {
      divider: true,
    },
    {
      name: 'Affiliate Program',
      children: [
        {
          name: 'Program',
          icon: 'ph:users-four-duotone',
          to: '/client/affiliates',
        },
        {
          name: 'Commissions Wallet',
          icon: 'ph:money-duotone',
          to: '/client/commissions',
        },
      ],
    },
  ]
}
if (userInfo.rol === admin_role) {
  navigation.value = [
    {
      name: 'Admin',
      children: [
        {
          name: 'Commission Management',
          to: '/admin/commission',
          icon: 'ph:stack-overflow-logo-duotone',
        },
        {
          name: 'Coupons',
          to: '/admin/coupons',
          icon: 'ph:tag-duotone',
        },
        {
          name: 'KYC',
          to: '/admin/kycs',
          icon: 'ph:identification-card-duotone',
        },
        {
          name: 'Packages Types',
          to: '/admin/memberships/types',
          icon: 'ph:stack-simple-duotone',
        },
        {
          name: 'Orders',
          to: '/admin/orders',
          icon: 'ph:shopping-cart-duotone',
        },
        {
          name: 'Packages',
          to: '/admin/packages',
          icon: 'ph:package-duotone',
        },
        {
          name: 'Price Rates',
          to: '/admin/pricerates',
          icon: 'ph:money-duotone',
        },
        {
          name: 'Tickets',
          icon: 'ph:bell-simple-ringing-duotone',
          to: '/admin/tickets',
        },
        {
          name: 'User',
          to: '/admin/users',
          icon: 'ph:users-duotone',
        },
        {
          name: 'Withdrawals',
          to: '/admin/withdrawals',
          icon: 'ph:money-duotone',
        },
      ],
    },
    {
      divider: true,
    },
    {
      name: 'Settings',
      icon: 'ph:gear-six-duotone',
      children: [
        {
          name: 'Brokers',
          to: '/admin/brokers',
          icon: 'ph:broadcast-duotone',
        },
        {
          name: 'SMTPS',
          to: '/admin/smtps',
          icon: 'ph:train-simple-light',
        },
        {
          name: 'Payment Methods',
          to: '/admin/payment-methods',
          icon: 'ph:credit-card-bold',
        },
        {
          name: 'Email Templates',
          to: '/admin/email-templates',
          icon: 'ph:envelope-duotone',
        },
        {
          name: 'Certicate Templates',
          to: '/admin/certificates',
          icon: 'ph:certificate-duotone',
        },
        {
          name: 'Branding',
          to: '/admin/branding',
          icon: 'ph:tag-chevron-duotone',
        },
        {
          name: 'Global Parameters',
          to: '/admin/global-settings',
          icon: 'ph:stack-overflow-logo-duotone',
        },
      ],
    },
  ]
}
if (userInfo.rol === superadmin_role) {
  navigation.value = [
    {
      name: 'Admin',
      children: [
        {
          name: 'User',
          to: '/admin/users',
          icon: 'ph:users-duotone',
        },
        {
          name: 'Packages Types',
          to: '/admin/memberships/types',
          icon: 'ph:stack-simple-duotone',
        },
        {
          name: 'Packages',
          to: '/admin/packages',
          icon: 'ph:package-duotone',
        },
        {
          name: 'Price Rates',
          to: '/admin/pricerates',
          icon: 'ph:money-duotone',
        },
        {
          name: 'Coupons',
          to: '/admin/coupons',
          icon: 'ph:tag-duotone',
        },
        {
          name: 'Tickets',
          icon: 'ph:bell-simple-ringing-duotone',
          to: '/admin/tickets',
        },
        {
          name: 'Orders',
          to: '/admin/orders',
          icon: 'ph:shopping-cart-duotone',
        },
        {
          name: 'Addons',
          to: '/admin/addons',
          icon: 'ph:plugs-thin',
        },
        {
          name: 'Commission Management',
          to: '/admin/commission',
          icon: 'ph:stack-overflow-logo-duotone',
        },
      ],
    },
    {
      divider: true,
    },
    {
      name: 'Settings',
      icon: 'ph:gear-six-duotone',
      children: [
        {
          name: 'Brokers',
          to: '/admin/commission',
          icon: 'ph:broadcast-duotone',
        },
        {
          name: 'Platform',
          to: '/admin/commission',
          icon: 'ph:planet-fill',
        },
        {
          name: 'SMTPS',
          to: '/admin/commission',
          icon: 'ph:train-simple-light',
        },
        {
          name: 'Email Templates',
          to: '/admin/commission',
          icon: 'ph:envelope-duotone',
        },
        {
          name: 'Certicate Templates',
          to: '/admin/commission',
          icon: 'ph:certificate-duotone',
        },
        {
          name: 'Branding',
          to: '/admin/commission',
          icon: 'ph:tag-chevron-duotone',
        },
        {
          name: 'Global Parameters',
          to: '/admin/comission',
          icon: 'ph:stack-overflow-logo-duotone',
        },
      ],
    },
  ]
}
if (userInfo.rol === support_role) {
}
if (userInfo.rol === financial_role) {
}
if (userInfo.rol === sponsor_role) {
}
</script>

<template>
  <TairoSubsidebar>
    <template #header>
      <TairoSubsidebarHeader />
    </template>

    <TairoSubsidebarMenu :navigation="navigation" />
  </TairoSubsidebar>
</template>
