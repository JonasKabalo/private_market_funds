<template>
  <div class="bg-white rounded-lg shadow-md p-6">
    <div class="flex justify-between items-center mb-6">
      <h2 class="text-xl font-semibold text-gray-800">
        <span v-if="fundId">Investments for {{ selectedFundName }}</span>
        <span v-else>All Investments</span>
      </h2>
      <div class="flex gap-2">
        <!-- Fund filter dropdown -->
        <select
          v-model="selectedFundId"
          @change="handleFundChange"
          class="px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
        >
          <option value="">All Funds</option>
          <option v-for="fund in funds" :key="fund.id" :value="fund.id">
            {{ fund.name }}
          </option>
        </select>
        
        <!-- Refresh button -->
        <button
          @click="loadInvestments"
          :disabled="isLoading"
          class="px-4 py-2 bg-gray-600 text-white font-medium rounded-md hover:bg-gray-700 focus:outline-none focus:ring-2 focus:ring-gray-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
        >
          {{ isLoading ? 'Loading...' : 'Refresh' }}
        </button>
      </div>
    </div>

    <!-- Loading state -->
    <div v-if="isLoading" class="flex justify-center items-center py-8">
      <div class="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
    </div>

    <!-- Error state -->
    <div v-else-if="errorMessage" class="p-4 bg-red-50 border border-red-200 rounded-md mb-4">
      <p class="text-sm text-red-600">{{ errorMessage }}</p>
    </div>

    <!-- No investments state -->
    <div v-else-if="investments.length === 0" class="text-center py-8">
      <p class="text-gray-500 text-lg">No investments found</p>
      <p class="text-gray-400 text-sm mt-2">
        <span v-if="fundId">This fund has no investments yet.</span>
        <span v-else>No investments have been created yet.</span>
      </p>
    </div>

    <!-- Investments table -->
    <div v-else class="overflow-x-auto">
      <table class="min-w-full divide-y divide-gray-200">
        <thead class="bg-gray-50">
          <tr>
            <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
              Investor
            </th>
            <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider" v-if="!fundId">
              Fund
            </th>
            <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
              Amount (USD)
            </th>
            <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
              Investment Date
            </th>
            <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
              Actions
            </th>
          </tr>
        </thead>
        <tbody class="bg-white divide-y divide-gray-200">
          <tr v-for="investment in investments" :key="investment.id" class="hover:bg-gray-50">
            <td class="px-6 py-4 whitespace-nowrap">
              <div class="text-sm font-medium text-gray-900">{{ investment.investor_name }}</div>
              <div class="text-sm text-gray-500">{{ investment.investor_email || 'No email' }}</div>
            </td>
            <td v-if="!fundId" class="px-6 py-4 whitespace-nowrap">
              <div class="text-sm font-medium text-gray-900">{{ investment.fund_name }}</div>
            </td>
            <td class="px-6 py-4 whitespace-nowrap">
              <div class="text-sm font-medium text-gray-900">
                ${{ formatCurrency(typeof investment.amount_usd === 'string' ? parseFloat(investment.amount_usd) : investment.amount_usd) }}
              </div>
            </td>
            <td class="px-6 py-4 whitespace-nowrap">
              <div class="text-sm text-gray-900">{{ formatDate(investment.investment_date) }}</div>
            </td>
            <td class="px-6 py-4 whitespace-nowrap text-sm font-medium">
              <div class="flex space-x-2">
                <button
                  @click="editInvestment(investment)"
                  class="text-blue-600 hover:text-blue-900 transition-colors"
                >
                  Edit
                </button>
                <button
                  @click="deleteInvestment(investment)"
                  class="text-red-600 hover:text-red-900 transition-colors"
                >
                  Delete
                </button>
              </div>
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <!-- Summary stats -->
    <div v-if="investments.length > 0" class="mt-6 pt-4 border-t border-gray-200">
      <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div class="bg-blue-50 p-4 rounded-lg">
          <div class="text-sm text-blue-600 font-medium">Total Investments</div>
          <div class="text-2xl font-bold text-blue-900">{{ investments.length }}</div>
        </div>
        <div class="bg-green-50 p-4 rounded-lg">
          <div class="text-sm text-green-600 font-medium">Total Amount</div>
          <div class="text-2xl font-bold text-green-900">${{ formatCurrency(totalAmount) }}</div>
        </div>
        <div class="bg-purple-50 p-4 rounded-lg">
          <div class="text-sm text-purple-600 font-medium">Average Investment</div>
          <div class="text-2xl font-bold text-purple-900">${{ formatCurrency(averageAmount) }}</div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, watch } from 'vue';
import { investmentService } from '../services/investmentService';
import { FundService } from '../services/fundService';
import type { Investment } from '../types/investment';
import type { Fund } from '../types/fund';

// Props
interface Props {
  fundId?: string;
}

const props = withDefaults(defineProps<Props>(), {
  fundId: ''
});

// Emits
const emit = defineEmits<{
  editInvestment: [investment: Investment];
  deleteInvestment: [investment: Investment];
}>();

// Reactive data
const investments = ref<Investment[]>([]);
const funds = ref<Fund[]>([]);
const isLoading = ref(false);
const errorMessage = ref('');
const selectedFundId = ref(props.fundId || '');

// Computed properties
const selectedFundName = computed(() => {
  if (!props.fundId) return '';
  const fund = funds.value.find(f => f.id === props.fundId);
  return fund?.name || 'Unknown Fund';
});

const totalAmount = computed(() => {
  return investments.value.reduce((sum, investment) => {
    const amount = typeof investment.amount_usd === 'string' ? parseFloat(investment.amount_usd) : investment.amount_usd;
    return sum + (isNaN(amount) ? 0 : amount);
  }, 0);
});

const averageAmount = computed(() => {
  if (investments.value.length === 0) return 0;
  return totalAmount.value / investments.value.length;
});

// Methods
const loadInvestments = async () => {
  isLoading.value = true;
  errorMessage.value = '';

  try {
    let result;
    if (props.fundId) {
      result = await investmentService.getInvestmentsByFund(props.fundId);
    } else if (selectedFundId.value) {
      result = await investmentService.getInvestmentsByFund(selectedFundId.value);
    } else {
      result = await investmentService.getAllInvestments();
    }

    if (result.success && result.data) {
      investments.value = result.data;
    } else {
      errorMessage.value = result.error || 'Failed to load investments';
      investments.value = [];
    }
  } catch (error) {
    console.error('Error loading investments:', error);
    errorMessage.value = 'An unexpected error occurred';
    investments.value = [];
  } finally {
    isLoading.value = false;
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

const handleFundChange = () => {
  loadInvestments();
};

const editInvestment = (investment: Investment) => {
  emit('editInvestment', investment);
};

const deleteInvestment = (investment: Investment) => {
  emit('deleteInvestment', investment);
};

const formatCurrency = (amount: number): string => {
  if (isNaN(amount) || amount === null || amount === undefined) {
    return '0.00';
  }
  return new Intl.NumberFormat('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  }).format(amount);
};

const formatDate = (dateString: string): string => {
  if (!dateString) return 'Invalid Date';
  
  let date: Date;
  
  // Handle different date formats safely
  if (dateString.includes('T')) {
    // Already has time component
    date = new Date(dateString);
  } else if (dateString.match(/^\d{4}-\d{2}-\d{2}$/)) {
    // YYYY-MM-DD format - add time to avoid timezone issues
    date = new Date(dateString + 'T12:00:00');
  } else {
    // Other formats - try to parse directly
    date = new Date(dateString);
  }
  
  // Check if date is valid
  if (isNaN(date.getTime())) {
    return 'Invalid Date';
  }
  
  return date.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric'
  });
};

// Watchers
watch(() => props.fundId, (newFundId) => {
  selectedFundId.value = newFundId || '';
  loadInvestments();
});

// Lifecycle
onMounted(async () => {
  await Promise.all([loadFunds(), loadInvestments()]);
});

// Expose methods for parent components
defineExpose({
  refreshInvestments: loadInvestments
});
</script>