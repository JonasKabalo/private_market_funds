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
            v-if="fund.fund_type"
            class="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-primary-100 text-primary-800"
          >
            {{ fund.fund_type }}
          </span>
        </div>

        <p v-if="fund.description" class="text-gray-600 text-sm mb-3 line-clamp-2">
          {{ fund.description }}
        </p>

        <div class="space-y-2">
          <div v-if="fund.manager" class="flex items-center text-sm">
            <span class="text-gray-500">Manager:</span>
            <span class="ml-1 font-medium">{{ fund.manager }}</span>
          </div>

          <div v-if="fund.target_amount" class="flex items-center text-sm">
            <span class="text-gray-500">Target:</span>
            <span class="ml-1 font-medium">{{ formatCurrency(fund.target_amount) }}</span>
          </div>

          <div v-if="fund.current_amount !== undefined" class="flex items-center text-sm">
            <span class="text-gray-500">Current:</span>
            <span class="ml-1 font-medium">{{ formatCurrency(fund.current_amount) }}</span>
          </div>

          <div v-if="fund.inception_date" class="flex items-center text-sm">
            <span class="text-gray-500">Inception:</span>
            <span class="ml-1 font-medium">{{ formatDate(fund.inception_date) }}</span>
          </div>
        </div>

        <!-- Progress Bar -->
        <div v-if="fund.target_amount && fund.current_amount !== undefined" class="mt-3">
          <div class="flex justify-between text-xs text-gray-500 mb-1">
            <span>Progress</span>
            <span>{{ Math.round((fund.current_amount / fund.target_amount) * 100) }}%</span>
          </div>
          <div class="w-full bg-gray-200 rounded-full h-2">
            <div
              class="bg-primary-600 h-2 rounded-full transition-all duration-300"
              :style="{ width: `${Math.min((fund.current_amount / fund.target_amount) * 100, 100)}%` }"
            ></div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue';
import type { Fund } from '../types/fund';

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

const addFund = (fund: Fund) => {
  funds.value.unshift(fund);
};

onMounted(() => {
  refreshFunds();
});

defineExpose({
  addFund,
  refreshFunds,
});
</script>

<style scoped>
.line-clamp-2 {
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}
</style>