<script setup lang="ts">
import { watch } from 'vue';
import useCertificates from '~/composables/certificates/useCertificates';
import useTemplates from '~/composables/emailtemplates/useTemplates';
import { Phases } from '~/types/Packages';

interface Props {
  phases: Phases
  mtgroups: any[]
  tlgroups: any[]
  isUpdate: boolean
}

const props = defineProps<Props>()

const phases: Phases = props.phases as any
const calculated_days_tg = ref('true')
const calculate_daily_loss_tg = ref('true')
const asScability = ref(false)
const { getAllTemplates } = useTemplates()
const { getCertificateTemplates } = useCertificates()

const htmlTemplates = await getAllTemplates()
const certificateTemplates = await getCertificateTemplates()
function updateMtGroupValue(mtGroup?: string) {
  phases.mt5group = mtGroup as any
}

function updated_calculated_days(id: string) {
  phases.calculated_days_as = id
}

function update_calculate_daily_loss(id: string) {
  phases.calculate_daily_loss = id
}

function update_scalability() {
  asScability.value = phases.asScability
}

watch(
  () => asScability,
  (newValue) => {
    if (newValue) {
      phases.asScability = newValue.value
    }
  },
)
onMounted(() => {
  console.log(props.mtgroups, props.tlgroups)
})
</script>
<template>
  <BaseCard class="p-6">
    <div class="grid grid-cols-12 gap-3">
      <div class="col-span-12 sm:col-span-6">
        <BaseInput color-focus v-model="phases.id" type="hidden" />
        <BaseInput color-focus v-model="phases.title" label="Title" />
      </div>
    </div>
    <br />
    <div class="grid grid-cols-12 gap-3">
      <div class="col-span-12 sm:col-span-6">
        <BaseSwitchThin v-model="phases.asWithdrawable" label="Funded" />
      </div>
    </div>
    <br />
    <div class="grid grid-cols-12 gap-3">
      <div class="col-span-12 sm:col-span-6">
        <BaseSwitchThin v-model="phases.asVerification" label="Verification" />
      </div>
    </div>
    <br />
    <div class="grid grid-cols-12 gap-3">
      <div class="col-span-12 sm:col-span-6">
        <BaseSwitchThin v-model="phases.asRefund" label="Refund" />
      </div>
    </div>
    <br />
    <!-- <div class="grid grid-cols-12 gap-3">
      <div class="col-span-12 sm:col-span-2">Calculate Days As</div>
      <div class="col-span-12 sm:col-span-1">
        <BaseRadio
          v-model="calculated_days_tg"
          name="calculated_days_as"
          value="0"
          label="Traded"
          @click="updated_calculated_days('0')"
          color="info"
          :checked="phases.calculated_days_as == '0' && isUpdate"
        />
      </div>
      <div class="col-span-12 sm:col-span-1">
        <BaseRadio
          v-model="calculated_days_tg"
          name="calculated_days_as"
          value="1"
          label="Calendar"
          @click="updated_calculated_days('1')"
          color="danger"
          :checked="phases.calculated_days_as == '1' && isUpdate"
        />
      </div>
    </div> -->
    <!-- <br />
    <div class="grid grid-cols-12 gap-3">
      <div class="col-span-12 sm:col-span-2">Calculate Daily Loss From</div>
      <div class="col-span-12 sm:col-span-2">
        <BaseRadio
          v-model="calculate_daily_loss_tg"
          name="calculate_daily_loss"
          value="0"
          @click="update_calculate_daily_loss('0')"
          label="Initial Equity"
          color="info"
          :checked="phases.calculate_daily_loss == '0' && isUpdate"
        />
      </div>
      <div class="col-span-12 sm:col-span-2">
        <BaseRadio
          v-model="calculate_daily_loss_tg"
          name="calculate_daily_loss"
          value="1"
          @click="update_calculate_daily_loss('1')"
          label="Initial Balance"
          color="danger"
          :checked="phases.calculate_daily_loss == '1' && isUpdate"
        />
      </div>
    </div> -->
    <br />
    <div v-if="false" class="grid grid-cols-12 gap-3">
      <div class="col-span-12 sm:col-span-2">
        <BaseInput
          type="number"
          color-focus
          v-model="phases.inactivity_days"
          label="Inactivity Days"
        />
      </div>
    </div>
    <br />
    <div class="grid grid-cols-12 gap-3">
      <div class="col-span-12 sm:col-span-2">
        <BaseInput
          type="number"
          color-focus
          v-model="phases.available_Leverage"
          label="Leverage"
        />
      </div>
    </div>
    <br /><br />
    <TairoFormGroup label="Trading Account Group">
      <div class="grid grid-cols-12 gap-3">
        <div class="col-span-12 sm:col-span-3">
          <BaseSelect
            v-model="phases.mt5group"
            flavor="button"
            label="MT5 Group"
            orientation="start"
            style="margin: 1% 1%"
          >
            <option
              v-for="group in mtgroups"
              :key="group"
              @click="updateMtGroupValue(group)"
              :value="group"
            >
              {{ group }}
            </option>
          </BaseSelect>
        </div>
      </div>
      <div class="grid grid-cols-12 gap-3">
        <div class="col-span-12 sm:col-span-3">
          <BaseSelect
            v-model="phases.tlgroup"
            flavor="button"
            label="Tradelocker Group"
            orientation="start"
            style="margin: 1% 1%"
          >
            <option
              v-for="group in tlgroups"
              :key="group"
              @click="updateMtGroupValue(group)"
              :value="group"
            >
              {{ group }}
            </option>
          </BaseSelect>
        </div>
      </div>
    </TairoFormGroup>
    <br /><br />
    <TairoFormGroup label="Package Rules/Targets">
      <div class="grid grid-cols-12 gap-3">
        <div class="col-span-12 sm:col-span-2">
          <BaseInput
            type="number"
            color-focus
            v-model="phases.daily_max_loss"
            label="Max Day Loss"
          />
        </div>
      </div>
      <br />
      <div class="grid grid-cols-12 gap-3">
        <div class="col-span-12 sm:col-span-2">
          <BaseInput
            type="number"
            color-focus
            v-model="phases.overal_max_loss"
            label="Max Loss"
          />
        </div>
      </div>
      <br />
      <div class="grid grid-cols-12 gap-3">
        <div class="col-span-12 sm:col-span-2"
            data-nui-tooltip-position="right"
            data-nui-tooltip="This is for the minimum trading days allowed to pass the challenge or to request a withdrawal. Use (0) for no minimum days."
          >
          <BaseInput
            type="number"
            color-focus
            v-model="phases.min_trading_days"
            label="Min Trading days"
          />
        </div>
      </div>
      <br />
      <div class="grid grid-cols-12 gap-3">
        <div class="col-span-12 sm:col-span-2"
          data-nui-tooltip-position="right"
          data-nui-tooltip="This is for the maximum trading days allowed to pass the challenge. Use (0) for unlimited days."
        >
          <BaseInput
            type="number"
            color-focus
            v-model="phases.max_trading_days"
            label="Max Trading days"
          />
        </div>
      </div>
      <br />
      <div v-if="false" class="grid grid-cols-12 gap-3">
        <div class="col-span-12 sm:col-span-2">
          <BaseInput
            type="number"
            color-focus
            v-model="phases.max_positions"
            label="Max positions"
          />
        </div>
      </div>
      <br />
      <div v-if="false" class="grid grid-cols-12 gap-3">
        <div class="col-span-12 sm:col-span-2">
          <BaseInput
            color-focus
            type="number"
            v-model="phases.max_lots"
            label="Max Lots"
          />
        </div>
      </div>
      <br />
      <div class="grid grid-cols-12 gap-3">
        <div class="col-span-12 sm:col-span-2">
          <BaseInput
            type="number"
            color-focus
            v-model="phases.profit_target"
            label="Profit Target"
          />
        </div>
      </div>
      <br />
      <TairoFormGroup label="Performance Split">
        <div class="grid grid-cols-12 gap-3">
          <div class="col-span-12 sm:col-span-1">
            <BaseInput
              type="number"
              color-focus
              v-model="phases.performance_split_client"
              label="Client"
            />
          </div>
          <div class="col-span-12 sm:col-span-1">
            <BaseInput
              type="number"
              color-focus
              v-model="phases.performance_split_firm"
              label="Firm"
            />
          </div>
        </div>
      </TairoFormGroup>
      <br />
      <div v-if="false" class="grid grid-cols-12 gap-3">
        <div class="col-span-12 sm:col-span-2" style="margin: 14% 1%">
          <BaseSwitchThin v-model="asScability" label="as Scability" />
        </div>
        <div class="col-span-12 sm:col-span-2">
          <BaseInput
            type="number"
            color-focus
            v-if="asScability"
            v-model="phases.scalability"
            label="Scability"
          />
        </div>
      </div>
      <br />
      <div v-if="false" class="grid grid-cols-12 gap-3">
        <div class="col-span-12 sm:col-span-6">
          <BaseSwitchThin
            v-model="phases.is_stoploss_required"
            label="Stoploss Required"
          />
        </div>
      </div>
      <br />
      <div v-if="false" class="grid grid-cols-12 gap-3">
        <div class="col-span-12 sm:col-span-6">
          <BaseSwitchThin
            v-model="phases.expert_prohibited"
            label="Expert Prohibited"
          />
        </div>
      </div>
      <br />
      <div v-if="isUpdate" class="grid grid-cols-12 gap-3">
        <div class="col-span-12 sm:col-span-6">
          <BaseSwitchThin v-model="phases.isActive" label="Status" />
        </div>
      </div>
      <br />
    </TairoFormGroup>
    <BaseSelect
      v-model="phases.challengeapproveTemplateId"
      label="Challenge approve template"
    >
      <option v-for="html in htmlTemplates" :key="html.id" :value="html.id">
        {{ html.templateName }}
      </option>
    </BaseSelect>
    <BaseSelect
      v-model="phases.challengefailTemplateId"
      label="Challenge fail template"
    >
      <option v-for="html in htmlTemplates" :key="html.id" :value="html.id">
        {{ html.templateName }}
      </option>
    </BaseSelect>
    <BaseSelect
      label="Certificate Template"
      v-model="phases.challengeCerficateId"
    >
      <option
        v-for="certificate in certificateTemplates"
        :key="certificate.id"
        :value="certificate.id"
      >
        {{ certificate.certName }}
      </option>
    </BaseSelect>
  </BaseCard>
</template>
