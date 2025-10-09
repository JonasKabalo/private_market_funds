<template>
  <div class="bg-white rounded-lg shadow-md p-4 mb-6">
    <div class="flex items-center space-x-4">
      <div class="flex-1">
        <label for="fund-search" class="block text-sm font-medium text-gray-700 mb-1">
          Look up Fund by ID
        </label>
        <div class="relative">
          <input
            id="fund-search"
            v-model="searchId"
            type="text"
            placeholder="Enter fund UUID (e.g., 550e8400-e29b-41d4-a716-446655440000)"
            class="w-full px-3 py-2 pr-10 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
            @keyup.enter="searchFund"
          />
          <div class="absolute inset-y-0 right-0 flex items-center pr-3">
            <svg
              v-if="!searching"
              class="h-5 w-5 text-gray-400"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"></path>
            </svg>
            <div
              v-else
              class="animate-spin h-5 w-5 border-2 border-primary-500 border-t-transparent rounded-full"
            ></div>
          </div>
        </div>
      </div>
      <button
        @click="searchFund"
        :disabled="!searchId.trim() || searching"
        class="mt-6 px-4 py-2 bg-primary-600 text-white rounded-md hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
      >
        <span v-if="searching">Searching...</span>
        <span v-else>Search</span>
      </button>
      <button
        v-if="foundFund"
        @click="clearSearch"
        class="mt-6 px-4 py-2 bg-gray-500 text-white rounded-md hover:bg-gray-600 focus:outline-none focus:ring-2 focus:ring-gray-500 focus:ring-offset-2 transition-colors"
      >
        Clear
      </button>
    </div>

    <!-- Error Message -->
    <div v-if="error" class="mt-3 bg-red-50 border border-red-200 rounded-md p-3">
      <p class="text-red-600 text-sm">{{ error }}</p>
    </div>

    <!-- Found Fund Display -->
    <div v-if="foundFund" class="mt-4 p-4 bg-green-50 border border-green-200 rounded-md">
      <h3 class="text-lg font-semibold text-green-900 mb-2">Fund Found!</h3>
      <div class="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
        <div>
          <span class="text-gray-600">Name:</span>
          <span class="ml-1 font-medium">{{ foundFund.name }}</span>
        </div>
        <div>
          <span class="text-gray-600">Status:</span>
          <span
            :class="getStatusBadgeClass(foundFund.status)"
            class="ml-1 px-2 py-0.5 rounded text-xs font-medium"
          >
            {{ foundFund.status }}
          </span>
        </div>
        <div>
          <span class="text-gray-600">Vintage Year:</span>
          <span class="ml-1 font-medium">{{ foundFund.vintage_year }}</span>
        </div>
        <div>
          <span class="text-gray-600">Target Size:</span>
          <span class="ml-1 font-medium">{{ formatCurrency(foundFund.target_size_gbp) }}</span>
        </div>
        <div class="md:col-span-2">
          <span class="text-gray-600">ID:</span>
          <span class="ml-1 font-mono text-xs">{{ foundFund.id }}</span>
          <button
            @click="copyToClipboard(foundFund.id || '')"
            class="ml-2 p-1 text-gray-400 hover:text-gray-600 transition-colors"
            title="Copy ID to clipboard"
          >
            <svg class="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z"></path>
            </svg>
          </button>
        </div>
        <div v-if="foundFund.created_at" class="md:col-span-2">
          <span class="text-gray-600">Created:</span>
          <span class="ml-1 font-medium">{{ formatDate(foundFund.created_at) }}</span>
        </div>
      </div>

      <!-- Action Buttons -->
      <div class="mt-4 flex space-x-2">
        <button
          @click="editFund(foundFund)"
          class="px-3 py-2 bg-blue-600 text-white text-sm rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 transition-colors"
        >
          Edit Fund
        </button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue';
import type { Fund } from '../types/fund';

const emit = defineEmits<{
  editFund: [fund: Fund];
  copySuccess: [];
}>();

const searchId = ref('');
const searching = ref(false);
const error = ref('');
const foundFund = ref<Fund | null>(null);

const formatCurrency = (amount: number): string => {
  return new Intl.NumberFormat('en-GB', {
    style: 'currency',
    currency: 'GBP',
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

const copyToClipboard = async (text: string) => {
  try {
    await navigator.clipboard.writeText(text);
    emit('copySuccess');
  } catch (err) {
    console.error('Failed to copy to clipboard:', err);
  }
};

const searchFund = async () => {
  if (!searchId.value.trim()) {
    error.value = 'Please enter a fund ID';
    return;
  }

  // Basic UUID format validation
  const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
  if (!uuidRegex.test(searchId.value.trim())) {
    error.value = 'Please enter a valid UUID format';
    return;
  }

  searching.value = true;
  error.value = '';
  foundFund.value = null;

  try {
    const { FundService } = await import('../services/fundService');
    foundFund.value = await FundService.getFundById(searchId.value.trim());
  } catch (err) {
    error.value = err instanceof Error ? err.message : 'Fund not found';
    foundFund.value = null;
  } finally {
    searching.value = false;
  }
};

const clearSearch = () => {
  searchId.value = '';
  foundFund.value = null;
  error.value = '';
};

const editFund = (fund: Fund) => {
  emit('editFund', fund);
};
</script>