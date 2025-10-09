<template>
  <div class="bg-white rounded-lg shadow-md p-6 mb-6">
    <h2 class="text-xl font-semibold text-gray-800 mb-4">Add New Investment</h2>
    
    <form @submit.prevent="handleSubmit" class="space-y-6">
      <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
        <!-- Fund Selection -->
        <div>
          <label for="fund_id" class="block text-sm font-medium text-gray-700 mb-1">
            Fund *
          </label>
          <select
            id="fund_id"
            v-model="formData.fund_id"
            required
            class="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          >
            <option value="">Select a fund</option>
            <option v-for="fund in funds" :key="fund.id" :value="fund.id">
              {{ fund.name }}
            </option>
          </select>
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
      </div>

      <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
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
      </div>

      <!-- Submit Button -->
      <div class="flex justify-end">
        <button
          type="submit"
          :disabled="isSubmitting || !formData.fund_id || !formData.investor_id || !formData.amount_usd || !formData.investment_date"
          class="px-6 py-2 bg-blue-600 text-white font-medium rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
        >
          {{ isSubmitting ? 'Creating...' : 'Create Investment' }}
        </button>
      </div>

      <!-- Error message -->
      <div v-if="errorMessage" class="p-4 bg-red-50 border border-red-200 rounded-md">
        <p class="text-sm text-red-600">{{ errorMessage }}</p>
      </div>

      <!-- Success message -->
      <div v-if="successMessage" class="p-4 bg-green-50 border border-green-200 rounded-md">
        <p class="text-sm text-green-600">{{ successMessage }}</p>
      </div>
    </form>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue';
import { investmentService } from '../services/investmentService';
import { FundService } from '../services/fundService';
import { investorService } from '../services/investorService';
import type { CreateInvestmentRequest } from '../types/investment';
import type { Fund } from '../types/fund';
import type { Investor } from '../types/investor';

// Emits
const emit = defineEmits<{
  investmentCreated: [investment: any];
}>();

// Reactive data
const formData = reactive<CreateInvestmentRequest>({
  fund_id: '',
  investor_id: '',
  amount_usd: 0,
  investment_date: new Date().toISOString().split('T')[0] // Today's date in YYYY-MM-DD format
});

const isSubmitting = ref(false);
const errorMessage = ref('');
const successMessage = ref('');
const funds = ref<Fund[]>([]);
const investors = ref<Investor[]>([]);
const isLoading = ref(false);

// Methods
const loadFunds = async () => {
  try {
    const result = await FundService.getAllFunds();
    funds.value = result;
  } catch (error) {
    console.error('Error loading funds:', error);
  }
};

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

const handleSubmit = async () => {
  isSubmitting.value = true;
  errorMessage.value = '';
  successMessage.value = '';

  // Validation
  if (!formData.fund_id || !formData.investor_id) {
    errorMessage.value = 'Please select both fund and investor';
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
    const result = await investmentService.createInvestment(formData.fund_id, formData);
    
    if (result.success && result.data) {
      successMessage.value = result.message || 'Investment created successfully!';
      emit('investmentCreated', result.data);
      resetForm();
    } else {
      errorMessage.value = result.error || 'Failed to create investment';
    }
  } catch (error) {
    console.error('Error creating investment:', error);
    errorMessage.value = 'An unexpected error occurred';
  } finally {
    isSubmitting.value = false;
  }
};

const resetForm = () => {
  formData.fund_id = '';
  formData.investor_id = '';
  formData.amount_usd = 0;
  formData.investment_date = new Date().toISOString().split('T')[0];
  errorMessage.value = '';
  successMessage.value = '';
};

// Lifecycle
onMounted(async () => {
  isLoading.value = true;
  await Promise.all([loadFunds(), loadInvestors()]);
  isLoading.value = false;
});
</script>