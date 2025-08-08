<script setup lang="ts">
import { useRoute } from 'nuxt/app'
import useUser from '~/composables/user/useUser'
import { Users } from '~/types/Users'
import { Kyc } from '~/types/Kyc'
import useKyc from '~/composables/kyc/useKyc'

const route = useRoute()
const router = useRouter()

definePageMeta({
  title: 'KYC Request',
  preview: {
    title: 'KYC Request',
    description: 'User',
    categories: ['dashboards'],
    src: '/img/screens/dashboards-personal-1.png',
    srcDark: '/img/screens/dashboards-personal-1-dark.png',
    order: 2,
  },
})

let item = route.params.id

const { getUsersbyId } = useUser()
const { createKyc, createFrontID, createSelfieID, createBackID, createBillID } =
  useKyc()

let users = new Users()
users = await getUsersbyId(item as any)

const frontIdFile = ref<File | null>(null)
const backIdFile = ref<File | null>(null)
const selfieIdFile = ref<File | null>(null)
const billIdFile = ref<File | null>(null)

const kycType = ref<string>('goberment')
const kyc = ref<Kyc>(new Kyc())
const fDfrontId = ref(new FormData())
const fDbackId = ref(new FormData())
const fDselfiId = ref(new FormData())
const fDbillId = ref(new FormData())

async function frontIdChange(event: any) {
  const blobfrontId = new Blob([event.target.files[0] as File], {
    type: 'image/png',
  })

  fDfrontId.value.append(
    'frontId',
    new File([blobfrontId], 'frontId', {
      type: 'image/png',
    }),
  )
}
async function backIdChange(event: any) {
  const blobbackId = new Blob([event.target.files[0] as File], {
    type: 'image/png',
  })

  fDbackId.value.append(
    'backId',
    new File([blobbackId], 'backId', {
      type: 'image/png',
    }),
  )
}

async function selfiIdChange(event: any) {
  const blobselfiId = new Blob([event.target.files[0] as File], {
    type: 'image/png',
  })

  fDselfiId.value.append(
    'selfiId',
    new File([blobselfiId], 'selfiId', {
      type: 'image/png',
    }),
  )
}

async function billIdChange(event: any) {
  const blobillId = new Blob([event.target.files[0] as File], {
    type: 'application/pdf',
  })

  fDbillId.value.append(
    'billId',
    new File([blobillId], 'billId', {
      type: 'application/pdf',
    }),
  )
}

async function submitForm() {
  kyc.value.createdBy = users?.username
  kyc.value.userId = users.id
  kyc.value.document = kycType.value

  const result = await createKyc(kyc.value as Kyc)

  if (kycType.value == 'government') {
    fDfrontId.value.append('id', result)
    fDfrontId.value.append('updatedBy', users.username as string)
    await createFrontID(fDfrontId.value as FormData)

    fDbackId.value.append('id', result)
    fDbackId.value.append('updatedBy', users.username as string)
    await createBackID(fDbackId.value as FormData)

    fDselfiId.value.append('id', result)
    fDselfiId.value.append('updatedBy', users.username as string)
    await createSelfieID(fDselfiId.value as FormData)
  }
  if (kycType.value == 'bill') {
    fDbillId.value.append('id', result)
    fDbillId.value.append('updatedBy', users.username as string)
    await createBillID(fDbillId.value as FormData)
  }
  router.push('/dashboards')
}
</script>

<template>
  <div class="max-w-lg">
    <BaseCard class="p-6" :style="{ width: '800px' }">
      <form
        @submit="submitForm"
        method="POST"
        @submit.prevent
        class="space-y-10"
      >
        <TairoFormGroup>
          <div class="grid gap-6 sm:grid-cols-4">
            <BaseRadioHeadless
              v-model="kycType"
              name="id_type"
              value="government"
            >
              <BaseCard
                rounded="lg"
                class="peer-checked:!border-success-500 peer-checked:!bg-success-500/10 relative border-2 p-5 peer-checked:[&_.child]:!opacity-100"
              >
                <div class="flex flex-col">
                  <h4
                    class="text-muted-500 dark:text-muted-200 mb-3 justify-center text-center font-sans text-sm font-medium uppercase leading-tight"
                  >
                    government ID
                  </h4>
                  <h3
                    class="text-muted-800 dark:text-muted-100 justify-center text-center font-sans font-bold"
                  >
                    <BaseIconBox
                      size="md"
                      rounded="lg"
                      color="default"
                      class="bg-muted-100 text-muted-500 dark:border-muted-500 dark:bg-muted-500/20 dark:text-muted-400 dark:border-2"
                    >
                      <Icon
                        name="ph:identification-card-fill"
                        class="h-8 w-8"
                      />
                    </BaseIconBox>
                  </h3>
                </div>
                <div class="child absolute end-2 top-3 opacity-0">
                  <Icon
                    name="ph:check-circle-duotone"
                    class="text-success-500 size-7"
                  />
                </div>
              </BaseCard>
            </BaseRadioHeadless>
            <BaseRadioHeadless
              v-model="kycType"
              name="id_type"
              value="government"
            >
              <BaseCard
                rounded="lg"
                class="peer-checked:!border-success-500 peer-checked:!bg-success-500/10 relative border-2 p-5 peer-checked:[&_.child]:!opacity-100"
              >
                <div class="flex flex-col">
                  <h4
                    class="text-muted-500 dark:text-muted-200 mb-3 justify-center text-center font-sans text-sm font-medium uppercase leading-tight"
                  >
                    Driver License
                  </h4>
                  <h3
                    class="text-muted-800 dark:text-muted-100 justify-center text-center font-sans font-bold"
                  >
                    <BaseIconBox
                      size="md"
                      rounded="lg"
                      color="default"
                      class="bg-muted-100 text-muted-500 dark:border-muted-500 dark:bg-muted-500/20 dark:text-muted-400 dark:border-2"
                    >
                      <Icon name="ph:car-duotone" class="h-8 w-8" />
                    </BaseIconBox>
                  </h3>
                </div>
                <div class="child absolute end-2 top-3 opacity-0">
                  <Icon
                    name="ph:check-circle-duotone"
                    class="text-success-500 size-7"
                  />
                </div>
              </BaseCard>
            </BaseRadioHeadless>
            <BaseRadioHeadless v-model="kycType" name="id_type" value="bill">
              <BaseCard
                rounded="lg"
                class="peer-checked:!border-success-500 peer-checked:!bg-success-500/10 relative border-2 p-5 peer-checked:[&_.child]:!opacity-100"
              >
                <div class="flex flex-col">
                  <h4
                    class="text-muted-500 dark:text-muted-200 mb-3 justify-center text-center font-sans text-sm font-medium uppercase leading-tight"
                  >
                    Utility Bill
                  </h4>
                  <h3
                    class="text-muted-800 dark:text-muted-100 justify-center text-center font-sans font-bold"
                  >
                    <BaseIconBox
                      size="md"
                      rounded="lg"
                      color="default"
                      class="bg-muted-100 text-muted-500 dark:border-muted-500 dark:bg-muted-500/20 dark:text-muted-400 dark:border-2"
                    >
                      <Icon name="ph:list-bullets-fill" class="h-8 w-8" />
                    </BaseIconBox>
                  </h3>
                </div>
                <div class="child absolute end-2 top-3 opacity-0">
                  <Icon
                    name="ph:check-circle-duotone"
                    class="text-success-500 size-7"
                  />
                </div>
              </BaseCard>
            </BaseRadioHeadless>
          </div>
        </TairoFormGroup>

        <TairoFormGroup label="Front ID" v-if="kycType === 'government'">
          <div class="max-w-xl">
            <BaseFullscreenDropfile
              icon="ph:image-duotone"
              :filter-file-dropped="(file) => file.type.startsWith('image')"
              @drop="
                (value) => {
                  frontIdFile = value as any
                }
              "
            />
            <BaseInputFileHeadless
              v-slot="{ open, remove, preview, drop, files }"
              v-model="frontIdFile"
              @change="frontIdChange"
            >
              <!-- Controls -->
              <div class="mb-4 flex items-center gap-2">
                <button
                  type="button"
                  class="nui-focus border-muted-200 hover:border-primary-500 text-muted-700 dark:text-muted-200 hover:text-primary-600 dark:border-muted-700 dark:bg-muted-800 dark:hover:border-primary-500 dark:hover:text-primary-600 size-8 relative flex cursor-pointer items-center justify-center rounded-full border bg-white transition-colors duration-300"
                  tooltip="Select files"
                  @click="open"
                >
                  <Icon
                    name="lucide:plus"
                    class="size-4 absolute start-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2"
                  />

                  <span class="sr-only">Select files</span>
                </button>
              </div>

              <div
                role="button"
                tabindex="-1"
                class="
        "
                @dragenter.stop.prevent
                @dragover.stop.prevent
                @drop="drop"
              >
                <div
                  v-if="!files?.length"
                  class="nui-focus border-muted-300 dark:border-muted-700 hover:border-muted-400 focus:border-muted-400 dark:hover:border-muted-600 dark:focus:border-muted-700 group cursor-pointer rounded-lg border-[3px] border-dashed p-8 transition-colors duration-300"
                  tabindex="0"
                  role="button"
                  @click="open"
                  @keydown.enter.prevent="open"
                >
                  <div class="p-5 text-center">
                    <Icon
                      name="mdi-light:cloud-upload"
                      class="text-muted-400 group-hover:text-primary-500 group-focus:text-primary-500 size-10 mb-2 transition-colors duration-300"
                    />

                    <h4 class="text-muted-400 font-sans text-sm">
                      Drop files to upload
                    </h4>

                    <div>
                      <span
                        class="text-muted-400 font-sans text-[0.7rem] font-semibold uppercase"
                      >
                        Or
                      </span>
                    </div>

                    <label
                      for="file"
                      class="text-muted-400 group-hover:text-primary-500 group-focus:text-primary-500 cursor-pointer font-sans text-sm underline underline-offset-4 transition-colors duration-300"
                    >
                      Select files
                    </label>
                  </div>
                </div>

                <ul v-else class="mt-6 space-y-2">
                  <li v-for="file in files" :key="file.name">
                    <div
                      class="border-muted-200 dark:border-muted-700 dark:bg-muted-800 relative flex items-center justify-end gap-2 rounded-xl border bg-white p-3"
                    >
                      <div class="flex items-center gap-2">
                        <div class="shrink-0">
                          <img
                            v-if="file.type.startsWith('image')"
                            class="size-14 h-40 w-40 rounded-xl object-cover object-center"
                            :src="preview(file).value"
                            alt="Image preview"
                          />

                          <img
                            v-else
                            class="size-14 rounded-xl object-cover object-center"
                            src="/img/avatars/placeholder-file.png"
                            alt="Image preview"
                          />
                        </div>

                        <div class="font-sans">
                          <span
                            class="text-muted-800 dark:text-muted-100 line-clamp-1 block text-sm"
                          >
                            {{ file.name }}
                          </span>

                          <span class="text-muted-400 block text-xs">
                            {{ formatFileSize(file.size) }}
                          </span>
                        </div>
                      </div>

                      <div
                        class="ms-auto w-32 px-4 transition-opacity duration-300"
                        :class="'opacity-100'"
                      >
                        <BaseProgress :value="0" size="xs" :color="'success'" />
                      </div>

                      <div class="flex gap-2">
                        <button
                          class="border-muted-200 hover:border-primary-500 text-muted-700 dark:text-muted-200 hover:text-primary-600 dark:border-muted-700 dark:bg-muted-900 dark:hover:border-primary-500 dark:hover:text-primary-600 size-8 relative flex cursor-pointer items-center justify-center rounded-full border bg-white transition-colors duration-300"
                          type="button"
                          tooltip="Remove"
                          @click.prevent="remove(file)"
                        >
                          <Icon name="lucide:x" class="size-4" />
                          <span class="sr-only">Remove</span>
                        </button>
                      </div>
                    </div>
                  </li>
                </ul>
              </div>
            </BaseInputFileHeadless>
          </div>
        </TairoFormGroup>
        <TairoFormGroup label="Back ID" v-if="kycType === 'government'">
          <div class="max-w-xl">
            <BaseFullscreenDropfile
              icon="ph:image-duotone"
              :filter-file-dropped="(file) => file.type.startsWith('image')"
              @drop="
                (value) => {
                  backIdFile = value as any
                }
              "
            />
            <BaseInputFileHeadless
              v-slot="{ open, remove, preview, drop, files }"
              v-model="backIdFile"
              @change="backIdChange"
            >
              <!-- Controls -->
              <div class="mb-4 flex items-center gap-2">
                <button
                  type="button"
                  class="nui-focus border-muted-200 hover:border-primary-500 text-muted-700 dark:text-muted-200 hover:text-primary-600 dark:border-muted-700 dark:bg-muted-800 dark:hover:border-primary-500 dark:hover:text-primary-600 size-8 relative flex cursor-pointer items-center justify-center rounded-full border bg-white transition-colors duration-300"
                  tooltip="Select files"
                  @click="open"
                >
                  <Icon
                    name="lucide:plus"
                    class="size-4 absolute start-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2"
                  />

                  <span class="sr-only">Select files</span>
                </button>
              </div>

              <div
                role="button"
                tabindex="-1"
                class="
        "
                @dragenter.stop.prevent
                @dragover.stop.prevent
                @drop="drop"
              >
                <div
                  v-if="!files?.length"
                  class="nui-focus border-muted-300 dark:border-muted-700 hover:border-muted-400 focus:border-muted-400 dark:hover:border-muted-600 dark:focus:border-muted-700 group cursor-pointer rounded-lg border-[3px] border-dashed p-8 transition-colors duration-300"
                  tabindex="0"
                  role="button"
                  @click="open"
                  @keydown.enter.prevent="open"
                >
                  <div class="p-5 text-center">
                    <Icon
                      name="mdi-light:cloud-upload"
                      class="text-muted-400 group-hover:text-primary-500 group-focus:text-primary-500 size-10 mb-2 transition-colors duration-300"
                    />

                    <h4 class="text-muted-400 font-sans text-sm">
                      Drop files to upload
                    </h4>

                    <div>
                      <span
                        class="text-muted-400 font-sans text-[0.7rem] font-semibold uppercase"
                      >
                        Or
                      </span>
                    </div>

                    <label
                      for="file"
                      class="text-muted-400 group-hover:text-primary-500 group-focus:text-primary-500 cursor-pointer font-sans text-sm underline underline-offset-4 transition-colors duration-300"
                    >
                      Select files
                    </label>
                  </div>
                </div>

                <ul v-else class="mt-6 space-y-2">
                  <li v-for="file in files" :key="file.name">
                    <div
                      class="border-muted-200 dark:border-muted-700 dark:bg-muted-800 relative flex items-center justify-end gap-2 rounded-xl border bg-white p-3"
                    >
                      <div class="flex items-center gap-2">
                        <div class="shrink-0">
                          <img
                            v-if="file.type.startsWith('image')"
                            class="size-14 h-40 w-40 rounded-xl object-cover object-center"
                            :src="preview(file).value"
                            alt="Image preview"
                          />

                          <img
                            v-else
                            class="size-14 rounded-xl object-cover object-center"
                            src="/img/avatars/placeholder-file.png"
                            alt="Image preview"
                          />
                        </div>

                        <div class="font-sans">
                          <span
                            class="text-muted-800 dark:text-muted-100 line-clamp-1 block text-sm"
                          >
                            {{ file.name }}
                          </span>

                          <span class="text-muted-400 block text-xs">
                            {{ formatFileSize(file.size) }}
                          </span>
                        </div>
                      </div>

                      <div
                        class="ms-auto w-32 px-4 transition-opacity duration-300"
                        :class="'opacity-100'"
                      >
                        <BaseProgress :value="0" size="xs" :color="'success'" />
                      </div>

                      <div class="flex gap-2">
                        <button
                          class="border-muted-200 hover:border-primary-500 text-muted-700 dark:text-muted-200 hover:text-primary-600 dark:border-muted-700 dark:bg-muted-900 dark:hover:border-primary-500 dark:hover:text-primary-600 size-8 relative flex cursor-pointer items-center justify-center rounded-full border bg-white transition-colors duration-300"
                          type="button"
                          tooltip="Remove"
                          @click.prevent="remove(file)"
                        >
                          <Icon name="lucide:x" class="size-4" />
                          <span class="sr-only">Remove</span>
                        </button>
                      </div>
                    </div>
                  </li>
                </ul>
              </div>
            </BaseInputFileHeadless>
          </div>
        </TairoFormGroup>
        <TairoFormGroup label="Selfie with ID" v-if="kycType === 'government'">
          <div class="max-w-xl">
            <BaseFullscreenDropfile
              icon="ph:image-duotone"
              :filter-file-dropped="(file) => file.type.startsWith('image')"
              @drop="
                (value) => {
                  selfieIdFile = value as any
                }
              "
            />
            <BaseInputFileHeadless
              v-slot="{ open, remove, preview, drop, files }"
              v-model="selfieIdFile"
              @change="selfiIdChange"
            >
              <!-- Controls -->
              <div class="mb-4 flex items-center gap-2">
                <button
                  type="button"
                  class="nui-focus border-muted-200 hover:border-primary-500 text-muted-700 dark:text-muted-200 hover:text-primary-600 dark:border-muted-700 dark:bg-muted-800 dark:hover:border-primary-500 dark:hover:text-primary-600 size-8 relative flex cursor-pointer items-center justify-center rounded-full border bg-white transition-colors duration-300"
                  tooltip="Select files"
                  @click="open"
                >
                  <Icon
                    name="lucide:plus"
                    class="size-4 absolute start-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2"
                  />

                  <span class="sr-only">Select files</span>
                </button>
              </div>

              <div
                role="button"
                tabindex="-1"
                class="
        "
                @dragenter.stop.prevent
                @dragover.stop.prevent
                @drop="drop"
              >
                <div
                  v-if="!files?.length"
                  class="nui-focus border-muted-300 dark:border-muted-700 hover:border-muted-400 focus:border-muted-400 dark:hover:border-muted-600 dark:focus:border-muted-700 group cursor-pointer rounded-lg border-[3px] border-dashed p-8 transition-colors duration-300"
                  tabindex="0"
                  role="button"
                  @click="open"
                  @keydown.enter.prevent="open"
                >
                  <div class="p-5 text-center">
                    <Icon
                      name="mdi-light:cloud-upload"
                      class="text-muted-400 group-hover:text-primary-500 group-focus:text-primary-500 size-10 mb-2 transition-colors duration-300"
                    />

                    <h4 class="text-muted-400 font-sans text-sm">
                      Drop files to upload
                    </h4>

                    <div>
                      <span
                        class="text-muted-400 font-sans text-[0.7rem] font-semibold uppercase"
                      >
                        Or
                      </span>
                    </div>

                    <label
                      for="file"
                      class="text-muted-400 group-hover:text-primary-500 group-focus:text-primary-500 cursor-pointer font-sans text-sm underline underline-offset-4 transition-colors duration-300"
                    >
                      Select files
                    </label>
                  </div>
                </div>

                <ul v-else class="mt-6 space-y-2">
                  <li v-for="file in files" :key="file.name">
                    <div
                      class="border-muted-200 dark:border-muted-700 dark:bg-muted-800 relative flex items-center justify-end gap-2 rounded-xl border bg-white p-3"
                    >
                      <div class="flex items-center gap-2">
                        <div class="shrink-0">
                          <img
                            v-if="file.type.startsWith('image')"
                            class="size-14 h-40 w-40 rounded-xl object-cover object-center"
                            :src="preview(file).value"
                            alt="Image preview"
                          />

                          <img
                            v-else
                            class="size-14 rounded-xl object-cover object-center"
                            src="/img/avatars/placeholder-file.png"
                            alt="Image preview"
                          />
                        </div>

                        <div class="font-sans">
                          <span
                            class="text-muted-800 dark:text-muted-100 line-clamp-1 block text-sm"
                          >
                            {{ file.name }}
                          </span>

                          <span class="text-muted-400 block text-xs">
                            {{ formatFileSize(file.size) }}
                          </span>
                        </div>
                      </div>

                      <div
                        class="ms-auto w-32 px-4 transition-opacity duration-300"
                        :class="'opacity-100'"
                      >
                        <BaseProgress :value="0" size="xs" :color="'success'" />
                      </div>

                      <div class="flex gap-2">
                        <button
                          class="border-muted-200 hover:border-primary-500 text-muted-700 dark:text-muted-200 hover:text-primary-600 dark:border-muted-700 dark:bg-muted-900 dark:hover:border-primary-500 dark:hover:text-primary-600 size-8 relative flex cursor-pointer items-center justify-center rounded-full border bg-white transition-colors duration-300"
                          type="button"
                          tooltip="Remove"
                          @click.prevent="remove(file)"
                        >
                          <Icon name="lucide:x" class="size-4" />
                          <span class="sr-only">Remove</span>
                        </button>
                      </div>
                    </div>
                  </li>
                </ul>
              </div>
            </BaseInputFileHeadless>
          </div>
        </TairoFormGroup>
        <TairoFormGroup label="Bill Statement" v-if="kycType === 'bill'">
          <div class="max-w-xl">
            <BaseFullscreenDropfile
              icon="ph:image-duotone"
              :filter-file-dropped="
                (file) => file.type.startsWith('application')
              "
              @drop="
                (value) => {
                  billIdFile = value as any
                }
              "
            />
            <BaseInputFileHeadless
              v-slot="{ open, remove, preview, drop, files }"
              v-model="billIdFile"
              @change="billIdChange"
            >
              <!-- Controls -->
              <div class="mb-4 flex items-center gap-2">
                <button
                  type="button"
                  class="nui-focus border-muted-200 hover:border-primary-500 text-muted-700 dark:text-muted-200 hover:text-primary-600 dark:border-muted-700 dark:bg-muted-800 dark:hover:border-primary-500 dark:hover:text-primary-600 size-8 relative flex cursor-pointer items-center justify-center rounded-full border bg-white transition-colors duration-300"
                  tooltip="Select files"
                  @click="open"
                >
                  <Icon
                    name="lucide:plus"
                    class="size-4 absolute start-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2"
                  />

                  <span class="sr-only">Select files</span>
                </button>
              </div>

              <div
                role="button"
                tabindex="-1"
                class="
        "
                @dragenter.stop.prevent
                @dragover.stop.prevent
                @drop="drop"
              >
                <div
                  v-if="!files?.length"
                  class="nui-focus border-muted-300 dark:border-muted-700 hover:border-muted-400 focus:border-muted-400 dark:hover:border-muted-600 dark:focus:border-muted-700 group cursor-pointer rounded-lg border-[3px] border-dashed p-8 transition-colors duration-300"
                  tabindex="0"
                  role="button"
                  @click="open"
                  @keydown.enter.prevent="open"
                >
                  <div class="p-5 text-center">
                    <Icon
                      name="mdi-light:cloud-upload"
                      class="text-muted-400 group-hover:text-primary-500 group-focus:text-primary-500 size-10 mb-2 transition-colors duration-300"
                    />

                    <h4 class="text-muted-400 font-sans text-sm">
                      Drop files to upload
                    </h4>

                    <div>
                      <span
                        class="text-muted-400 font-sans text-[0.7rem] font-semibold uppercase"
                      >
                        Or
                      </span>
                    </div>

                    <label
                      for="file"
                      class="text-muted-400 group-hover:text-primary-500 group-focus:text-primary-500 cursor-pointer font-sans text-sm underline underline-offset-4 transition-colors duration-300"
                    >
                      Select files
                    </label>
                  </div>
                </div>

                <ul v-else class="mt-6 space-y-2">
                  <li v-for="file in files" :key="file.name">
                    <div
                      class="border-muted-200 dark:border-muted-700 dark:bg-muted-800 relative flex items-center justify-end gap-2 rounded-xl border bg-white p-3"
                    >
                      <div class="flex items-center gap-2">
                        <div class="shrink-0">
                          <embed
                            v-if="file.type.startsWith('application')"
                            class="size-14 h-40 w-40 rounded-xl object-cover object-center"
                            :src="preview(file).value"
                            alt="Image preview"
                          />

                          <img
                            v-else
                            class="size-14 rounded-xl object-cover object-center"
                            src="/img/avatars/placeholder-file.png"
                            alt="Image preview"
                          />
                        </div>

                        <div class="font-sans">
                          <span
                            class="text-muted-800 dark:text-muted-100 line-clamp-1 block text-sm"
                          >
                            {{ file.name }}
                          </span>

                          <span class="text-muted-400 block text-xs">
                            {{ formatFileSize(file.size) }}
                          </span>
                        </div>
                      </div>

                      <div
                        class="ms-auto w-32 px-4 transition-opacity duration-300"
                        :class="'opacity-100'"
                      >
                        <BaseProgress :value="0" size="xs" :color="'success'" />
                      </div>

                      <div class="flex gap-2">
                        <button
                          class="border-muted-200 hover:border-primary-500 text-muted-700 dark:text-muted-200 hover:text-primary-600 dark:border-muted-700 dark:bg-muted-900 dark:hover:border-primary-500 dark:hover:text-primary-600 size-8 relative flex cursor-pointer items-center justify-center rounded-full border bg-white transition-colors duration-300"
                          type="button"
                          tooltip="Remove"
                          @click.prevent="remove(file)"
                        >
                          <Icon name="lucide:x" class="size-4" />
                          <span class="sr-only">Remove</span>
                        </button>
                      </div>
                    </div>
                  </li>
                </ul>
              </div>
            </BaseInputFileHeadless>
          </div>
        </TairoFormGroup>

        <TairoFormGroup>
          <div
            class="grid grid-cols-12 gap-3"
            style="margin-left: 2%; margin-bottom: 2%"
          >
            <div class="col-span-12 sm:col-span-2">
              <BaseButton
                style="margin: 1% 1%"
                type="submit"
                color="primary"
                class="!h-12 w-full"
              >
                Save
                <Icon name="ph:floppy-disk-duotone" class="ms-2 h-6 w-6" />
              </BaseButton>
            </div>
            <div class="col-span-12 sm:col-span-2">
              <BaseButton
                style="margin: 1% 1%"
                :to="'/dashboards'"
                color="danger"
                class="!h-12 w-full"
              >
                Return
                <Icon
                  name="ph:arrow-counter-clockwise-duotone"
                  class="ms-2 h-6 w-6"
                />
              </BaseButton>
            </div>
          </div>
        </TairoFormGroup>
      </form>
    </BaseCard>
  </div>
</template>
<style>
.embed {
  overflow: hidden;
  /* Hide any overflowing content */
  width: 100%;
  /* Set the width to 100% of the container */
  height: 100px;
  /* Adjust the height as needed */
}
</style>
