<script setup lang="ts">
import { UserInfo } from '~/types/userInfo'
import { Tickets } from '~/types/Tickets'
import { Users } from '~/types/Users'
import useTickets from '~/composables/tickets/useTickets'
import useUser from '~/composables/user/useUser'
definePageMeta({
  title: 'Support System',
  preview: {
    title: 'Support System',
    description: 'Settings edit ',
    categories: ['dashboards'],
    src: '/img/screens/dashboards-personal-1.png',
    srcDark: '/img/screens/dashboards-personal-1-dark.png',
    order: 2,
  },
})

const route = useRoute()
const router = useRouter()
const ticket = ref<Tickets>(new Tickets())
const users = ref<Users>(new Users())

const evidenceFile = ref<File | null>(null)
const fDevidence = ref(new FormData())
const { createTicket, createEvidence } = useTickets()
const { getUsersbyUsername } = useUser()

const authUserStore = authUser()

let userInfo: UserInfo =
  authUserStore.user_info != undefined
    ? authUserStore.user_info.userInfo
    : new UserInfo()
users.value = await getUsersbyUsername(userInfo.username)
async function evidenceChange(event: any) {
  const blobfrontId = new Blob([event.target.files[0] as File], {
    type: 'image/png',
  })

  fDevidence.value.append(
    'evidence',
    new File([blobfrontId], 'evidence', {
      type: 'image/png',
    }),
  )
}
async function createSetting() {
  ticket.value.createdBy = userInfo.username
  ticket.value.updatedBy = userInfo.username
  ticket.value.userId = users.value.id

  const result = await createTicket(ticket.value)

  fDevidence.value.append('id', result as string)
  fDevidence.value.append('entry', ticket.value.subject as string)
  fDevidence.value.append('updatedBy', userInfo.username as string)
  await createEvidence(fDevidence.value as FormData)

  if (result) {
    router.push('/dashboards')
  }
}
</script>
<template>
  <TairoFormGroup label="Open new ticket">
    <div class="max-w-full">
      <BaseCard class="p-6">
        <div class="grid grid-cols-12 gap-3">
          <div class="col-span-12 sm:col-span-6">
            <BaseInput v-model="ticket.subject" label="Subject" />
          </div>
          <div class="col-span-12 mt-6 sm:col-span-3">
            <BaseSelect v-model="ticket.priority">
              <option selected value="">Select Priority</option>
              <option value="0">Low</option>
              <option value="1">Mid</option>
              <option value="2">High</option>
              <option value="3">Urgent</option>
            </BaseSelect>
          </div>
          <div class="col-span-12 mt-6 sm:col-span-3">
            <BaseSelect v-model="ticket.ticketType">
              <option selected value="0">Select Category</option>
              <option value="1">FAQ</option>
              <option value="2">Issue</option>
            </BaseSelect>
          </div>
        </div>
        <div class="grid grid-cols-12 gap-3">
          <div class="col-span-12 sm:col-span-6">
            <BaseTextarea v-model="ticket.details" contrast="muted-contrast" label="Content" rows="10" rounded="md"
              placeholder="Write a message..." color-focus />
          </div>
          <div class="col-span-12 sm:col-span-6">
            <div class="mt-8 max-w-xl">
              <BaseFullscreenDropfile icon="ph:image-duotone"
                :filter-file-dropped="(file) => file.type.startsWith('image')" @drop="(value) => {
                evidenceFile = value
              }
              " />
              <BaseInputFileHeadless v-slot="{ open, remove, preview, drop, files }" v-model="evidenceFile"
                @change="evidenceChange">
                <!-- Controls -->
                <div class="mb-4 flex items-center gap-2">
                  <button type="button"
                    class="nui-focus border-muted-200 hover:border-primary-500 text-muted-700 dark:text-muted-200 hover:text-primary-600 dark:border-muted-700 dark:bg-muted-800 dark:hover:border-primary-500 dark:hover:text-primary-600 size-8 relative flex cursor-pointer items-center justify-center rounded-full border bg-white transition-colors duration-300"
                    tooltip="Select files" @click="open">
                    <Icon name="lucide:plus"
                      class="size-4 absolute start-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2" />

                    <span class="sr-only">Select files</span>
                  </button>
                </div>

                <div role="button" tabindex="-1" class="
        " @dragenter.stop.prevent @dragover.stop.prevent @drop="drop">
                  <div v-if="!files?.length"
                    class="nui-focus border-muted-300 dark:border-muted-700 hover:border-muted-400 focus:border-muted-400 dark:hover:border-muted-600 dark:focus:border-muted-700 group cursor-pointer rounded-lg border-[3px] border-dashed p-8 transition-colors duration-300"
                    tabindex="0" role="button" @click="open" @keydown.enter.prevent="open">
                    <div class="p-5 text-center">
                      <Icon name="mdi-light:cloud-upload"
                        class="text-muted-400 group-hover:text-primary-500 group-focus:text-primary-500 size-10 mb-2 transition-colors duration-300" />

                      <h4 class="text-muted-400 font-sans text-sm">
                        Drop files to upload
                      </h4>

                      <div>
                        <span class="text-muted-400 font-sans text-[0.7rem] font-semibold uppercase">
                          Or
                        </span>
                      </div>

                      <label for="file"
                        class="text-muted-400 group-hover:text-primary-500 group-focus:text-primary-500 cursor-pointer font-sans text-sm underline underline-offset-4 transition-colors duration-300">
                        Select files
                      </label>
                    </div>
                  </div>

                  <ul v-else class="mt-6 space-y-2">
                    <li v-for="file in files" :key="file.name">
                      <div
                        class="border-muted-200 dark:border-muted-700 dark:bg-muted-800 relative flex items-center justify-end gap-2 rounded-xl border bg-white p-3">
                        <div class="flex items-center gap-2">
                          <div class="shrink-0">
                            <img v-if="file.type.startsWith('image')"
                              class="size-14 h-40 w-40 rounded-xl object-cover object-center" :src="preview(file).value"
                              alt="Image preview" />

                            <img v-else class="size-14 rounded-xl object-cover object-center"
                              src="/img/avatars/placeholder-file.png" alt="Image preview" />
                          </div>

                          <div class="font-sans">
                            <span class="text-muted-800 dark:text-muted-100 line-clamp-1 block text-sm">
                              {{ file.name }}
                            </span>

                            <span class="text-muted-400 block text-xs">
                              {{ formatFileSize(file.size) }}
                            </span>
                          </div>
                        </div>

                        <div class="ms-auto w-32 px-4 transition-opacity duration-300" :class="'opacity-100'">
                          <BaseProgress :value="0" size="xs" :color="'success'" />
                        </div>

                        <div class="flex gap-2">
                          <button
                            class="border-muted-200 hover:border-primary-500 text-muted-700 dark:text-muted-200 hover:text-primary-600 dark:border-muted-700 dark:bg-muted-900 dark:hover:border-primary-500 dark:hover:text-primary-600 size-8 relative flex cursor-pointer items-center justify-center rounded-full border bg-white transition-colors duration-300"
                            type="button" tooltip="Remove" @click.prevent="remove(file)">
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
          </div>
        </div>
        <div class="mt-4 grid grid-cols-12 gap-3">
          <div class="col-span-12 sm:col-span-2">
            <BaseButton style="margin: 1% 1%" type="submit" color="primary" class="!h-12 w-full" @click="createSetting">
              Save
            </BaseButton>
          </div>
          <div class="col-span-12 sm:col-span-2">
            <BaseButton style="margin: 1% 1%" :to="'/admin/global-tickets'" color="primary" class="!h-12 w-full">
              Return
            </BaseButton>
          </div>
        </div>
      </BaseCard>
    </div>
  </TairoFormGroup>
</template>
