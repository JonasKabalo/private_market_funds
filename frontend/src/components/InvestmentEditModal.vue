<template>
  <div v-if="isOpen" class="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
    <div class="relative top-20 mx-auto p-5 border w-96 shadow-lg rounded-md bg-white">
      <div class="mt-3">
        <!-- Modal Header -->
        <div class="flex justify-between items-center mb-4">
          <h3 class="text-lg font-medium text-gray-900">Edit Investment</h3>
          <button
            @click="closeModal"
            class="text-gray-400 hover:text-gray-600 transition-colors"
          >
            <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"></path>
            </svg>
          </button>
        </div>

        <!-- Form -->
        <form @submit.prevent="handleSubmit" class="space-y-4">
          <!-- Fund Selection (readonly) -->
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1">Fund</label>
            <input
              :value="selectedFundName"
              readonly
              class="w-full px-3 py-2 border border-gray-300 rounded-md bg-gray-50 text-gray-500 cursor-not-allowed"
            />
          </div>

          <!-- Investor Selection -->
          <div>
            <label for="investor_id" class="block text-sm font-medium text-gray-700 mb-1">
              Investor *
            </label>
            <select
              id="investor_id"
              v-model="formData.investor_id"
              required
              class="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              <option value="">Select an investor</option>
              <option v-for="investor in investors" :key="investor.id" :value="investor.id">
                {{ investor.name }} ({{ investor.email }})
              </option>
            </select>
          </div>

          <!-- Investment Amount -->
          <div>
            <label for="amount_usd" class="block text-sm font-medium text-gray-700 mb-1">
              Investment Amount (USD) *
            </label>
            <input
              id="amount_usd"
              v-model.number="formData.amount_usd"
              type="number"
              min="1"
              step="0.01"
              required
              class="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              placeholder="Enter investment amount"
            />
          </div>

          <!-- Investment Date -->
          <div>
            <label for="investment_date" class="block text-sm font-medium text-gray-700 mb-1">
              Investment Date *
            </label>
            <input
              id="investment_date"
              v-model="formData.investment_date"
              type="date"
              required
              class="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>

          <!-- Error message -->
          <div v-if="errorMessage" class="p-3 bg-red-50 border border-red-200 rounded-md">
            <p class="text-sm text-red-600">{{ errorMessage }}</p>
          </div>

          <!-- Modal Actions -->
          <div class="flex justify-end space-x-3 pt-4">
            <button
              type="button"
              @click="closeModal"
              class="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-200 border border-gray-300 rounded-md hover:bg-gray-300 focus:outline-none focus:ring-2 focus:ring-gray-500 focus:ring-offset-2 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              :disabled="isSubmitting || !formData.investor_id || !formData.amount_usd || !formData.investment_date"
              class="px-4 py-2 text-sm font-medium text-white bg-blue-600 border border-transparent rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              {{ isSubmitting ? 'Updating...' : 'Update Investment' }}
            </button>
          </div>
        </form>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, computed, watch, onMounted } from 'vue';
import { investmentService } from '../services/investmentService';
import { investorService } from '../services/investorService';
import { FundService } from '../services/fundService';
import type { Investment, UpdateInvestmentRequest } from '../types/investment';
import type { Investor } from '../types/investor';
import type { Fund } from '../types/fund';

// Props
interface Props {
  isOpen: boolean;
  investment: Investment | null;
}

const props = defineProps<Props>();

// Emits
const emit = defineEmits<{
  close: [];
  investmentUpdated: [investment: Investment];
}>();

// Reactive data
const formData = reactive<UpdateInvestmentRequest>({
  investor_id: '',
  amount_usd: 0,
  investment_date: ''
});

const isSubmitting = ref(false);
const errorMessage = ref('');
const investors = ref<Investor[]>([]);
const funds = ref<Fund[]>([]);

// Computed properties
const selectedFundName = computed(() => {
  if (!props.investment) return '';
  const fund = funds.value.find(f => f.id === props.investment?.fund_id);
  return fund?.name || props.investment?.fund_name || 'Unknown Fund';
});

// Methods
const loadInvestors = async () => {
  try {
    const result = await investorService.getAllInvestors();
    if (result.success && result.data) {
      investors.value = result.data;
    } else {
      console.error('Failed to load investors:', result.error);
    }
  } catch (error) {
    console.error('Error loading investors:', error);
  }
};

const loadFunds = async () => {
  try {
    const result = await FundService.getAllFunds();
    funds.value = result;
  } catch (error) {
    console.error('Error loading funds:', error);
  }
};

const resetForm = () => {
  formData.investor_id = '';
  formData.amount_usd = 0;
  formData.investment_date = '';
  errorMessage.value = '';
};

const populateForm = () => {
  if (props.investment) {
    formData.investor_id = props.investment.investor_id;
    formData.amount_usd = typeof props.investment.amount_usd === 'string' ? parseFloat(props.investment.amount_usd) : props.investment.amount_usd;
    
    // Handle date properly - convert UTC datetime to local date
    const dateStr = props.investment.investment_date;
    
    let finalDate: string;
    
    if (dateStr.includes('T')) {
      // If it contains time (likely UTC), parse it and get the local date
      const parsedDate = new Date(dateStr);
      const year = parsedDate.getFullYear();
      const month = String(parsedDate.getMonth() + 1).padStart(2, '0');
      const day = String(parsedDate.getDate()).padStart(2, '0');
      finalDate = `${year}-${month}-${day}`;
    } else {
      // If it's already just a date, use it directly
      finalDate = dateStr;
    }
    
    formData.investment_date = finalDate;
  }
};

const handleSubmit = async () => {
  if (!props.investment) return;

  isSubmitting.value = true;
  errorMessage.value = '';

  // Validation
  if (!formData.investor_id) {
    errorMessage.value = 'Please select an investor';
    isSubmitting.value = false;
    return;
  }

  if (!formData.amount_usd || formData.amount_usd <= 0) {
    errorMessage.value = 'Investment amount must be greater than 0';
    isSubmitting.value = false;
    return;
  }

  if (!formData.investment_date) {
    errorMessage.value = 'Investment date is required';
    isSubmitting.value = false;
    return;
  }

  try {
    if (!props.investment?.id) {
      errorMessage.value = 'Invalid investment ID';
      isSubmitting.value = false;
      return;
    }

    const result = await investmentService.updateInvestment(props.investment.id, formData);
    
    if (result.success && result.data) {
      emit('investmentUpdated', result.data);
      closeModal();
    } else {
      errorMessage.value = result.error || 'Failed to update investment';
    }
  } catch (error) {
    console.error('Error updating investment:', error);
    errorMessage.value = 'An unexpected error occurred';
  } finally {
    isSubmitting.value = false;
  }
};

const closeModal = () => {
  resetForm();
  emit('close');
};

// Watchers
watch(() => props.isOpen, (isOpen) => {
  if (isOpen) {
    populateForm();
  } else {
    resetForm();
  }
});

watch(() => props.investment, () => {
  if (props.isOpen) {
    populateForm();
  }
});

// Lifecycle
onMounted(async () => {
  await Promise.all([loadInvestors(), loadFunds()]);
  if (props.isOpen) {
    populateForm();
  }
});
</script>