<template>
  <div class="bg-white rounded-lg shadow-md p-6">
    <div class="flex justify-between items-center mb-6">
      <h2 class="text-xl font-semibold text-gray-800">Funds</h2>
      <button
        @click="refreshFunds"
        :disabled="loading"
        class="px-4 py-2 bg-gray-100 text-gray-700 rounded-md hover:bg-gray-200 focus:outline-none focus:ring-2 focus:ring-gray-500 focus:ring-offset-2 disabled:opacity-50 transition-colors"
      >
        <span v-if="loading">Refreshing...</span>
        <span v-else>Refresh</span>
      </button>
    </div>

    <!-- Loading State -->
    <div v-if="loading && funds.length === 0" class="text-center py-8">
      <div class="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600"></div>
      <p class="mt-2 text-gray-600">Loading funds...</p>
    </div>

    <!-- Error State -->
    <div v-else-if="error" class="bg-red-50 border border-red-200 rounded-md p-4">
      <p class="text-red-600">{{ error }}</p>
      <button
        @click="refreshFunds"
        class="mt-2 px-4 py-2 bg-red-100 text-red-700 rounded-md hover:bg-red-200 focus:outline-none focus:ring-2 focus:ring-red-500 focus:ring-offset-2"
      >
        Try Again
      </button>
    </div>

    <!-- Empty State -->
    <div v-else-if="funds.length === 0" class="text-center py-12">
      <div class="mx-auto h-12 w-12 text-gray-400">
        <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4"></path>
        </svg>
      </div>
      <h3 class="mt-2 text-sm font-medium text-gray-900">No funds found</h3>
      <p class="mt-1 text-sm text-gray-500">Get started by creating your first fund.</p>
    </div>

    <!-- Funds Grid -->
    <div v-else class="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
      <div
        v-for="fund in funds"
        :key="fund.id"
        class="border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow"
      >
        <div class="flex justify-between items-start mb-2">
          <h3 class="text-lg font-semibold text-gray-900 truncate">{{ fund.name }}</h3>
          <span
            :class="getStatusBadgeClass(fund.status)"
            class="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium"
          >
            {{ fund.status }}
          </span>
        </div>

        <div class="space-y-2">
          <div class="flex items-center text-sm">
            <span class="text-gray-500">Vintage Year:</span>
            <span class="ml-1 font-medium">{{ fund.vintage_year }}</span>
          </div>

          <div class="flex items-center text-sm">
            <span class="text-gray-500">Target Size:</span>
            <span class="ml-1 font-medium">{{ formatCurrency(fund.target_size_usd) }}</span>
          </div>

          <div v-if="fund.created_at" class="flex items-center text-sm">
            <span class="text-gray-500">Created:</span>
            <span class="ml-1 font-medium">{{ formatDate(fund.created_at) }}</span>
          </div>

          <div class="flex items-center text-sm">
            <span class="text-gray-500">ID:</span>
            <span class="ml-1 font-mono text-xs text-gray-600">{{ fund.id?.slice(0, 8) }}...</span>
            <button
              @click="copyToClipboard(fund.id || '')"
              class="ml-1 p-1 text-gray-400 hover:text-gray-600 transition-colors"
              title="Copy full ID to clipboard"
            >
              <svg class="h-3 w-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z"></path>
              </svg>
            </button>
          </div>
        </div>

        <!-- Action Buttons -->
        <div class="mt-4 flex justify-end space-x-2">
          <button
            @click="editFund(fund)"
            class="px-3 py-1 text-sm bg-blue-600 text-white rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 transition-colors"
          >
            <svg class="h-3 w-3 inline mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"></path>
            </svg>
            Edit
          </button>
          <button
            @click="deleteFund(fund)"
            class="px-3 py-1 text-sm bg-red-600 text-white rounded-md hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-red-500 focus:ring-offset-2 transition-colors"
          >
            <svg class="h-3 w-3 inline mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"></path>
            </svg>
            Delete
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue';
import type { Fund } from '../types/fund';

const emit = defineEmits<{
  editFund: [fund: Fund];
  deleteFund: [fund: Fund];
  copySuccess: [];
}>();

const funds = ref<Fund[]>([]);
const loading = ref(false);
const error = ref('');

const formatCurrency = (amount: number): string => {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount);
};

const formatDate = (dateString: string): string => {
  return new Date(dateString).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
};

const getStatusBadgeClass = (status: string): string => {
  const baseClasses = 'inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium';
  
  switch (status) {
    case 'Fundraising':
      return 'bg-blue-100 text-blue-800';
    case 'Investing':
      return 'bg-green-100 text-green-800';
    case 'Closed':
      return 'bg-gray-100 text-gray-800';
    default:
      return 'bg-gray-100 text-gray-800';
  }
};

const refreshFunds = async () => {
  loading.value = true;
  error.value = '';

  try {
    const { FundService } = await import('../services/fundService');
    funds.value = await FundService.getAllFunds();
  } catch (err) {
    error.value = err instanceof Error ? err.message : 'Failed to load funds';
  } finally {
    loading.value = false;
  }
};

const copyToClipboard = async (text: string) => {
  try {
    await navigator.clipboard.writeText(text);
    emit('copySuccess');
  } catch (err) {
    console.error('Failed to copy to clipboard:', err);
  }
};

const editFund = (fund: Fund) => {
  emit('editFund', fund);
};

const deleteFund = (fund: Fund) => {
  emit('deleteFund', fund);
};

const removeFund = (fundId: string) => {
  const index = funds.value.findIndex(f => f.id === fundId);
  if (index !== -1) {
    funds.value.splice(index, 1);
  }
};

const addFund = (fund: Fund) => {
  funds.value.unshift(fund);
};

const updateFund = (updatedFund: Fund) => {
  const index = funds.value.findIndex(f => f.id === updatedFund.id);
  if (index !== -1) {
    funds.value[index] = updatedFund;
  }
};

onMounted(() => {
  refreshFunds();
});

defineExpose({
  addFund,
  updateFund,
  removeFund,
  refreshFunds,
});
</script>

<style scoped>
.line-clamp-2 {
  display: -webkit-box;
  -webkit-line-clamp: 2;
  line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}
</style>