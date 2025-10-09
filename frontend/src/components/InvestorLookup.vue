<template>
  <div class="bg-white rounded-lg shadow-md p-6">
    <h2 class="text-xl font-semibold text-gray-800 mb-4">Investor Lookup</h2>
    
    <form @submit.prevent="handleSubmit" class="space-y-4">
      <div>
        <label for="investor-id" class="block text-sm font-medium text-gray-700 mb-1">
          Investor ID
        </label>
        <div class="flex gap-3">
          <input
            id="investor-id"
            v-model="investorId"
            type="text"
            required
            class="flex-1 px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            placeholder="Enter investor UUID"
          />
          <button
            type="submit"
            :disabled="isLoading || !investorId.trim()"
            class="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            {{ isLoading ? 'Looking up...' : 'Lookup' }}
          </button>
        </div>
      </div>
    </form>

    <!-- Loading state -->
    <div v-if="isLoading" class="mt-6 text-center py-4">
      <div class="inline-block animate-spin rounded-full h-6 w-6 border-b-2 border-blue-600"></div>
      <p class="mt-2 text-gray-600">Looking up investor...</p>
    </div>

    <!-- Investor result -->
    <div v-else-if="investor" class="mt-6 bg-gray-50 rounded-lg p-4">
      <div class="flex justify-between items-start mb-4">
        <div class="flex-1 min-w-0">
          <h3 class="text-lg font-semibold text-gray-900 truncate">
            {{ investor.name }}
          </h3>
          <p class="text-sm text-gray-600 mt-1">
            {{ investor.email }}
          </p>
        </div>
        <div class="flex space-x-2 ml-4">
          <button
            @click="copyToClipboard(investor.id!)"
            class="p-1.5 text-gray-400 hover:text-gray-600 focus:outline-none focus:text-gray-600 transition-colors"
            title="Copy ID"
          >
            <svg class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
            </svg>
          </button>
          <button
            @click="editInvestor"
            class="p-1.5 text-blue-400 hover:text-blue-600 focus:outline-none focus:text-blue-600 transition-colors"
            title="Edit Investor"
          >
            <svg class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
            </svg>
          </button>
        </div>
      </div>

      <div class="grid grid-cols-2 gap-4 text-sm">
        <div>
          <span class="text-gray-600">Type:</span>
          <span class="ml-2 font-medium" :class="getInvestorTypeColor(investor.investor_type)">
            {{ investor.investor_type }}
          </span>
        </div>
        <div>
          <span class="text-gray-600">Created:</span>
          <span class="ml-2 text-gray-900">{{ formatDate(investor.created_at!) }}</span>
        </div>
      </div>

      <div class="mt-4 pt-4 border-t border-gray-200">
        <div class="flex items-center justify-between">
          <span class="text-xs text-gray-500">Full ID:</span>
          <code class="text-xs text-gray-600 bg-white px-2 py-1 rounded border">
            {{ investor.id }}
          </code>
        </div>
      </div>
    </div>

    <!-- Error message -->
    <div v-if="errorMessage" class="mt-6 p-4 bg-red-50 border border-red-200 rounded-md">
      <p class="text-sm text-red-600">{{ errorMessage }}</p>
    </div>

    <!-- Toast notification -->
    <div
      v-if="showToast"
      class="fixed bottom-4 right-4 bg-green-500 text-white px-4 py-2 rounded-md shadow-lg z-50 animate-fade-in-out"
    >
      {{ toastMessage }}
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue';
import { investorService } from '../services/investorService';
import type { Investor } from '../types/investor';

// Emits
const emit = defineEmits<{
  editInvestor: [investor: Investor];
  copySuccess: [];
}>();

// Reactive data
const investorId = ref('');
const investor = ref<Investor | null>(null);
const isLoading = ref(false);
const errorMessage = ref('');
const showToast = ref(false);
const toastMessage = ref('');

// Methods
const handleSubmit = async () => {
  if (!investorId.value.trim()) return;

  isLoading.value = true;
  errorMessage.value = '';
  investor.value = null;

  try {
    const result = await investorService.getInvestorById(investorId.value.trim());
    
    if (result.success && result.data) {
      investor.value = result.data;
    } else {
      errorMessage.value = result.error || 'Failed to fetch investor';
    }
  } catch (error) {
    console.error('Error fetching investor:', error);
    errorMessage.value = 'An unexpected error occurred';
  } finally {
    isLoading.value = false;
  }
};

const editInvestor = () => {
  if (investor.value) {
    emit('editInvestor', investor.value);
  }
};

const copyToClipboard = async (text: string) => {
  try {
    await navigator.clipboard.writeText(text);
    showToastMessage('ID copied to clipboard!');
    emit('copySuccess');
  } catch (error) {
    console.error('Failed to copy to clipboard:', error);
    showToastMessage('Failed to copy ID');
  }
};

const showToastMessage = (message: string) => {
  toastMessage.value = message;
  showToast.value = true;
  setTimeout(() => {
    showToast.value = false;
  }, 2000);
};

const formatDate = (dateString: string) => {
  return new Date(dateString).toLocaleDateString();
};

const getInvestorTypeColor = (type: string) => {
  switch (type) {
    case 'Individual':
      return 'text-blue-600';
    case 'Institution':
      return 'text-green-600';
    case 'Family Office':
      return 'text-purple-600';
    default:
      return 'text-gray-600';
  }
};
</script>

<style scoped>
@keyframes fade-in-out {
  0% { opacity: 0; transform: translateY(10px); }
  20% { opacity: 1; transform: translateY(0); }
  80% { opacity: 1; transform: translateY(0); }
  100% { opacity: 0; transform: translateY(-10px); }
}

.animate-fade-in-out {
  animation: fade-in-out 2s ease-in-out;
}
</style>