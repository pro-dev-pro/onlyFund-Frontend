import type { AvaibleCoins } from '~/types/AvaibleCoins'
import type { Broker } from '~/types/Broker'
import type { CouponModel } from '~/types/CouponModel'
import type { Giveaway, GiveawayResponse } from '~/types/Giveaway'
import type { InvoiceResponse } from '~/types/InvoiceResponse'
import type { Membership, MembershipType } from '~/types/Membership'
import type { ProcessOrder } from '~/types/OrderSummary'
import type { PaymentResponse } from '~/types/PaymentResponse'
import type { Pricerates } from '~/types/Pricerates'
import type {
  CryptoPurchaseRequest,
  FiatPurchaseRequest,
  GiveAway,
  Purchase,
} from '~/types/Purchase'

export default () => {
  const {
    public: { apiurl },
  } = useRuntimeConfig()

  const generateCryptoCredentials = async (data: any) => {
    const response = await $fetch(`${apiurl}/callback/transactions`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: {
        data,
      },
    })

    if (response) return response
  }

  return {
    getMemberships,
    getMembershipTypes,
    getPriceRatesByType,
    getMembershipTypesSorted,
    getBrokers,
    generateCryptoCredentials,
    validateCoupon,
    validateGiveaway,
    validateAffiliate,
    ChangeAffiliate,
    validateEmail,
    validateUser,
    makeGiveaway,
    makePurchase,
    makePurchaseCrypto,
    makePurchaseFiat,
    makeManualPurchase,
    getInvoiceQr,
    getCoins,
    getInvoice,
  }
}

async function getMemberships(): Promise<Membership[]> {
  const config = useRuntimeConfig()

  const { data, error, execute, refresh } = await useFetch<Membership[]>(
    `${config.public.apiurl}/admin/membership`,
    {
      method: 'GET',
    },
  )
  return data.value as Membership[]
}

async function getMembershipTypes(): Promise<MembershipType[]> {
  const config = useRuntimeConfig()

  const { data, error, execute, refresh } = await useFetch<MembershipType[]>(
    `${config.public.apiurl}/admin/membership/type?pr=true`,
    {
      method: 'GET',
    },
  )
  return data.value as MembershipType[]
}

async function getMembershipTypesSorted(): Promise<MembershipType[]> {
  const config = useRuntimeConfig()

  const { data, error, execute, refresh } = await useFetch<MembershipType[]>(
    `${config.public.apiurl}/admin/membership/type?pr=true&sorte=true`,
    {
      method: 'GET',
    },
  )
  return data.value as MembershipType[]
}

async function validateCoupon(couponCode: string): Promise<CouponModel> {
  const config = useRuntimeConfig()

  const { data, error, execute, refresh } = await useFetch<CouponModel>(
    `${config.public.apiurl}/coupons?code=${couponCode}&exist=true`,
    {
      method: 'GET',
    },
  )
  return data.value as CouponModel
}

async function validateGiveaway(couponCode: string): Promise<Giveaway> {
  const config = useRuntimeConfig()

  const { data, error, execute, refresh } = await useFetch<Giveaway>(
    `${config.public.apiurl}/admin/giveaway?code=${couponCode}&val=true`,
    {
      method: 'GET',
    },
  )
  return data.value as Giveaway
}

// async function handleFetchAffiliate(parameter)

async function validateAffiliate(affiliate: string): Promise<boolean> {
  const config = useRuntimeConfig()

  const { data, error, execute, refresh } = await useFetch<boolean>(
    `${config.public.apiurl}/admin/users?username=${affiliate}&referral=true`,
    {
      method: 'GET',
    },
  )
  return data.value as boolean
}

async function ChangeAffiliate(
  userId: number,
  affiliate: string,
): Promise<boolean> {
  const config = useRuntimeConfig()

  const { data, error, execute, refresh } = await useFetch<boolean>(
    `${config.public.apiurl}/admin/users?username=${userId}&changeReferal=${affiliate}`,
    {
      method: 'GET',
    },
  )
  return data.value as boolean
}

async function validateEmail(mail: string): Promise<boolean> {
  const config = useRuntimeConfig()

  const { data, error, execute, refresh } = await useFetch<boolean>(
    `${config.public.apiurl}/admin/users?mail=${mail}&checkMail=true`,
    {
      method: 'GET',
    },
  )
  return data.value as boolean
}
async function validateUser(username: string): Promise<boolean> {
  const config = useRuntimeConfig()

  const { data, error, execute, refresh } = await useFetch<boolean>(
    `${config.public.apiurl}/admin/users?username=${username}&checkUser=true`,
    {
      method: 'GET',
    },
  )
  return data.value as boolean
}

async function getPriceRatesByType(
  membershipTypeId: string,
): Promise<Pricerates[]> {
  const config = useRuntimeConfig()

  const { data, error, execute, refresh } = await useFetch<Pricerates[]>(
    `${config.public.apiurl}/admin/pricerates?type=${membershipTypeId}`,
    {
      method: 'GET',
    },
  )
  return data.value as Pricerates[]
}

async function getBrokers(): Promise<Broker[]> {
  const config = useRuntimeConfig()

  const { data, error, execute, refresh } = await useFetch<Broker[]>(
    `${config.public.apiurl}/admin/broker`,
    {
      method: 'GET',
    },
  )
  return data.value as Broker[]
}

async function makePurchase(purchase: Purchase): Promise<ProcessOrder> {
  const config = useRuntimeConfig()

  const { data, error, execute, refresh } = await useFetch<ProcessOrder>(
    `${config.public.apiurl}/admin/paymentMethod`,
    {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.parse(JSON.stringify(purchase)),
    },
  )
  return data.value as ProcessOrder
}

async function makeGiveaway(giveAway: GiveAway): Promise<GiveawayResponse> {
  const config = useRuntimeConfig()

  const { data, error, execute, refresh } = await useFetch<GiveawayResponse>(
    `${config.public.apiurl}/giveaway`,
    {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: giveAway,
    },
  )

  if (error.value) {
    return error.value.data
  }

  return data.value!
}

async function getCoins(): Promise<AvaibleCoins[]> {
  const config = useRuntimeConfig()

  const { data, error, execute, refresh } = await useFetch<AvaibleCoins[]>(
    `${config.public.apiurl}/purchase?coins=true&crypto=true`,
    {
      method: 'GET',
    },
  )
  return data.value as AvaibleCoins[]
}

async function getInvoice(id: string): Promise<InvoiceResponse> {
  const config = useRuntimeConfig()

  const { data, error, execute, refresh } = await useFetch<InvoiceResponse>(
    `${config.public.apiurl}/purchase?id=${id}&crypto=true&invoice=true`,
    {
      method: 'GET',
    },
  )
  return data.value as InvoiceResponse
}

async function getInvoiceQr(id: string): Promise<File> {
  const config = useRuntimeConfig()

  const { data, error, execute, refresh } = await useFetch<File>(
    `${config.public.apiurl}/purchase?id=${id}&crypto=true&invoice=true&qr=true`,
    {
      method: 'GET',
    },
  )
  return data.value as File
}

async function makePurchaseCrypto(
  cryptoPurchaseRequest: CryptoPurchaseRequest,
): Promise<InvoiceResponse> {
  const config = useRuntimeConfig()

  const { data, error, execute, refresh } = await useFetch<InvoiceResponse>(
    `${config.public.apiurl}/purchase?crypto=true`,
    {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.parse(JSON.stringify(cryptoPurchaseRequest)),
    },
  )
  return data.value as InvoiceResponse
}

async function makePurchaseFiat(
  fiatPurchaseRequest: FiatPurchaseRequest,
): Promise<PaymentResponse> {
  const config = useRuntimeConfig()

  const { data, error, execute, refresh } = await useFetch<PaymentResponse>(
    `${config.public.apiurl}/purchase?fiat=true`,
    {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.parse(JSON.stringify(fiatPurchaseRequest)),
    },
  )
  return data.value as PaymentResponse
}

async function makeManualPurchase(
  fiatPurchaseRequest: FiatPurchaseRequest,
  method: any,
  mt: boolean,
  trx: string,
  affiliate: boolean,
): Promise<any> {
  const config = useRuntimeConfig()
  console.log(fiatPurchaseRequest)
  const { data, error, execute, refresh } = await useFetch<any>(
    `${config.public.apiurl}/purchase?fiat=true&manual=true&paymentMethod=${method}&tl=${mt}&trx=${trx}&affiliate=${affiliate}`,
    {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.parse(JSON.stringify(fiatPurchaseRequest)),
    },
  )
  return data.value as any
}
