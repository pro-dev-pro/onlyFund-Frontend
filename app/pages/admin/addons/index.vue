<script setup lang="ts">
import useAddon from '~/composables/addon/useAddon'
import { Addons } from '~/types/Addons'

definePageMeta({
  title: 'Onlyfunds - Addons',
  preview: {
    title: 'Onlyfunds Addons ',
    description: 'For create Addons',
    categories: ['admin'],
    src: '/img/screens/admin-personal-1.png',
    srcDark: '/img/screens/admin-personal-1-dark.png',
    order: 1,
  },
  middleware: ['already-auth'],
})

const { getAddons, getAddonsforView, deleteAddons } = useAddon()
let editState = true
let addons = ref()
let selected = false
let item = new Addons()

addons.value = await getAddons()

async function selectAll(newValue: boolean) {
  addons.value.forEach((item: any) => {
    item.isChecked = newValue
  })
}

const isModalOpen = ref(false)

function closeModal() {
  isModalOpen.value = false
}

function openModal(addon: Addons) {
  item = addon
  isModalOpen.value = true
}

let itemView = new Addons()

const isViewModalOpen = ref(false)
function closeViewModal() {
  isViewModalOpen.value = false
}
function openViewModal(addon: Addons) {
  itemView = addon
  isViewModalOpen.value = true
}

async function getView(id?: string) {
  const response = await getAddonsforView(id)
  openViewModal(response as Addons)
}
async function deleteAddon() {
  await deleteAddons(item.id)
}
</script>
<template>
  <div>
    <BaseCard>
      <div class="flex flex-col">
        <div class="grid grid-cols-12 gap-3">
   
          <div class="col-span-12 sm:col-span-6">
            <div class="flex flex-col" style="align-items: end">
              <BaseButtonIcon
                :to="'/admin/addons/own'"
                style="margin: 1% 1%"
                shape="curved"
                data-nui-tooltip="Create Addons"
              >
                <Icon name="ph:file-plus" class="h-5 w-5 text-sky-500" />
              </BaseButtonIcon>
            </div>
          </div>
        </div>
      </div>
      <TairoFlexTable v-if="editState">
        <template #header>
          <TairoFlexTableHeading type="shrink">
            <div class="flex items-center">
              <BaseCheckbox
                @click="selectAll(selected)"
                shape="curved"
                class="text-primary-500"
              />
            </div>
          </TairoFlexTableHeading>

          <TairoFlexTableHeading type="grow">Name</TairoFlexTableHeading>

          <TairoFlexTableHeading type="stable"
            >Price Type</TairoFlexTableHeading
          >

          <TairoFlexTableHeading type="stable">Amount</TairoFlexTableHeading>

          <TairoFlexTableHeading type="stable"
            >Updated At</TairoFlexTableHeading
          >

          <TairoFlexTableHeading type="stable">Status</TairoFlexTableHeading>

          <TairoFlexTableHeading type="stable">Actions</TairoFlexTableHeading>
        </template>

        <TairoFlexTableRow
          v-for="addon in addons"
          :key="addon.id"
          shape="curved"
        >
          <TairoFlexTableCell type="shrink" data-content="Selection">
            <div class="flex items-center">
              <BaseCheckbox
                v-model="addon.isChecked"
                shape="curved"
                class="text-primary-500"
              />
            </div>
          </TairoFlexTableCell>

          <TairoFlexTableCell type="grow" data-content="name">
            {{ addon.name }}
          </TairoFlexTableCell>
          <TairoFlexTableCell type="stable" data-content="pricType">
            <BaseButtonIcon
              size="sm"
              disabled
              color="primary"
              flavor="outline"
              shape="curved"
            >
              <Icon
                :name="
                  addon.priceType == 0
                    ? 'ph:currency-dollar-bold'
                    : 'ph:percent-bold'
                "
                class="h-5 w-5"
              />
            </BaseButtonIcon>
          </TairoFlexTableCell>

          <TairoFlexTableCell type="stable" data-content="amount">
            {{ addon.amount }}
          </TairoFlexTableCell>

          <TairoFlexTableCell type="stable" data-content="updatedAt" light>
            {{ addon.updatedAt }}
          </TairoFlexTableCell>

          <TairoFlexTableCell type="stable" data-content="Status">
            <BaseTag
              v-if="addon.isActive === true"
              color="success"
              flavor="pastel"
              shape="full"
              class="font-medium"
            >
              Enabled
            </BaseTag>

            <BaseTag
              v-else-if="addon.isActive === false"
              color="danger"
              flavor="pastel"
              shape="full"
              class="font-medium"
            >
              Disabled
            </BaseTag>
          </TairoFlexTableCell>

          <TairoFlexTableCell type="stable" data-content="Actions">
            <div class="flex flex-wrap items-start" style="margin-left: -20%">
              <div class="grid grid-cols-3 gap-3">
                <BaseButtonIcon
                  size="sm"
                  @click="getView(addon.id)"
                  color="primary"
                  flavor="outline"
                  shape="curved"
                >
                  <Icon name="ph:eye-duotone" class="h-5 w-5" />
                </BaseButtonIcon>
                <BaseButtonIcon
                  size="sm"
                  :to="'/admin/addons/own/' + addon.id"
                  color="primary"
                  flavor="outline"
                  shape="curved"
                >
                  <Icon name="ph:pencil-bold" class="h-5 w-5" />
                </BaseButtonIcon>

                <BaseButtonIcon
                  size="sm"
                  @click="openModal(addon)"
                  color="danger"
                  flavor="outline"
                  shape="curved"
                >
                  <Icon name="ph:trash-fill" class="h-5 w-5" />
                </BaseButtonIcon>
              </div>
            </div>
          </TairoFlexTableCell>
        </TairoFlexTableRow>
      </TairoFlexTable>
    </BaseCard>
  </div>

  <!-- Modal component -->
  <TairoModal :open="isModalOpen" size="sm" @close="closeModal">
    <template #header>
      <!-- Header -->
      <div class="flex w-full items-center justify-between p-4 md:p-6">
        <h3
          class="font-heading text-muted-900 text-lg font-medium leading-6 dark:text-white"
        >
          Addon - Delete
        </h3>

        <BaseButtonClose @click="closeModal" />
      </div>
    </template>

    <!-- Body -->
    <div class="p-4 md:p-6">
      <div
        class="mx-auto w-full max-w-xs text-center"
        style="align-items: center"
      >
        <div
          class="relative mx-auto mb-1 flex h-24 w-24"
          style="align-items: center"
        >
          <BaseIconBox size="xl" shape="full" flavor="solid" color="danger">
            <Icon name="ph:x-circle-duotone" class="h-12 w-12" />
          </BaseIconBox>
        </div>

        <div
          class="font-alt text-muted-500 dark:text-muted-400 text-center text-sm leading-5"
          style="margin: 2% 2%; align-items: center"
        >
          <div style="color: crimson; font-weight: bolder">{{ item.name }}</div>
          <br />
          Are you sure to delete this Addon?
        </div>
      </div>
    </div>

    <template #footer>
      <!-- Footer -->
      <div class="p-4 md:p-6">
        <div class="flex gap-x-2">
          <BaseButton @click="closeModal">Decline</BaseButton>

          <BaseButton color="primary" flavor="solid" @click="deleteAddon"
            >Accept</BaseButton
          >
        </div>
      </div>
    </template>
  </TairoModal>

  <!-- Modal view component -->
  <TairoModal :open="isViewModalOpen" size="sm" @close="closeViewModal">
    <template #header>
      <!-- Header -->
      <div class="flex w-full items-center justify-between p-4 md:p-6">
        <h3
          class="font-heading text-muted-900 text-lg font-medium leading-6 dark:text-white"
        >
          Addon - View
        </h3>

        <BaseButtonClose @click="closeViewModal" />
      </div>
    </template>

    <!-- Body -->
    <div class="flex flex-auto">
      <div
        class="mx-auto w-full"
        style="margin: 2% 2%; overflow-y: auto; max-height: 450px"
      >
        <TairoFormGroup>
          <BaseCard style="margin: 2% 0%">
            <div
              class="grid grid-cols-12 gap-3"
              style="margin-left: 2%; margin-bottom: 2%"
            >
              <div class="col-span-12 sm:col-span-8">
                <BaseInput disabled v-model="itemView.name" label="Name" />
              </div>
            </div>
            <br />
            <div
              class="grid grid-cols-12 gap-3"
              style="margin-left: 2%; margin-bottom: 2%"
            >
              <div class="col-span-12 sm:col-span-8">
                <BaseTextarea
                  v-model="itemView.description"
                  label="Description"
                  shape="rounded"
                  disabled
                  placeholder="description..."
                  label-float
                />
              </div>
            </div>
            <br />
            <div
              class="grid grid-cols-12 gap-3"
              style="margin-left: 2%; margin-bottom: 2%; margin-top: 4%"
            >
              <div class="col-span-12 sm:col-span-8">
                <span>Price Type</span>
                <BaseTag
                  v-if="itemView.priceType == 0"
                  color="success"
                  flavor="pastel"
                  shape="full"
                  class="font-medium"
                >
                  Fixed Cost (USD)
                </BaseTag>

                <BaseTag
                  v-else-if="itemView.priceType == 1"
                  color="danger"
                  flavor="pastel"
                  shape="full"
                  class="font-medium"
                >
                  Percentage
                </BaseTag>
              </div>
            </div>
            <div
              class="grid grid-cols-12 gap-3"
              style="margin-left: 2%; margin-bottom: 2%"
            >
              <div class="col-span-12 sm:col-span-8">
                <BaseInput disabled v-model="itemView.amount" label="Amount" />
              </div>
            </div>

            <div
              class="grid grid-cols-12 gap-3"
              style="margin-left: 2%; margin-bottom: 2%"
            >
              <div class="col-span-12 sm:col-span-4">
                <BaseInput
                  disabled
                  v-model="itemView.updatedAt"
                  label="Updated At"
                />
              </div>
              <div class="col-span-12 sm:col-span-4">
                <BaseInput
                  disabled
                  v-model="itemView.updatedBy"
                  label="Updated By"
                />
              </div>
            </div>

            <div
              class="grid grid-cols-12 gap-3"
              style="margin-left: 2%; margin-bottom: 2%"
            >
              <div
                class="col-span-12 sm:col-span-4"
                style="display: flex; justify-content: bottom; margin-top: 12%"
              >
                <BaseSwitchThin
                  disabled
                  v-model="itemView.isActive"
                  label="Status"
                />
              </div>
            </div>
          </BaseCard>
        </TairoFormGroup>
      </div>
    </div>

    <template #footer>
      <!-- Footer -->
      <div class="p-4 md:p-6">
        <div class="flex gap-x-2">
          <BaseButton @click="closeViewModal">Close</BaseButton>
        </div>
      </div>
    </template>
  </TairoModal>
</template>
