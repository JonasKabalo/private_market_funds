<template>
  <div class="bg-white rounded-lg shadow-md p-6">
    <!-- Header -->
    <div class="flex justify-between items-center mb-6">
      <h2 class="text-xl font-semibold text-gray-800">Investors ({{ investors.length }})</h2>
      <button
        @click="refreshList"
        :disabled="isLoading"
        class="px-3 py-2 text-sm bg-gray-100 text-gray-700 rounded-md hover:bg-gray-200 focus:outline-none focus:ring-2 focus:ring-gray-500 disabled:opacity-50 transition-colors"
      >
        {{ isLoading ? 'Loading...' : 'Refresh' }}
      </button>
    </div>

    <!-- Loading state -->
    <div v-if="isLoading" class="text-center py-8 mt-6">
      <div class="inline-block animate-spin rounded-full h-6 w-6 border-b-2 border-blue-600"></div>
      <p class="mt-2 text-gray-600">Loading investors...</p>
    </div>

    <!-- Empty state -->
    <div v-else-if="investors.length === 0" class="text-center py-12 bg-gray-50 rounded-lg mt-6">
      <div class="text-gray-400 mb-4">
        <svg class="mx-auto h-12 w-12" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM9 9a2 2 0 11-4 0 2 2 0 014 0z" />
        </svg>
      </div>
      <h3 class="text-lg font-medium text-gray-900 mb-2">No Investors Found</h3>
      <p class="text-gray-600 mb-4">Get started by creating your first investor.</p>
    </div>

    <!-- Investors grid -->
    <div v-else class="grid gap-4 md:grid-cols-2 lg:grid-cols-3 mt-6">
      <div
        v-for="investor in investors"
        :key="investor.id"
        class="bg-white border border-gray-200 rounded-lg p-6 hover:shadow-md transition-shadow"
      >
        <!-- Investor header -->
        <div class="flex justify-between items-start mb-4">
          <div class="flex-1 min-w-0">
            <h4 class="text-lg font-semibold text-gray-900 truncate">
              {{ investor.name }}
            </h4>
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
              @click="editInvestor(investor)"
              class="p-1.5 text-blue-400 hover:text-blue-600 focus:outline-none focus:text-blue-600 transition-colors"
              title="Edit Investor"
            >
              <svg class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
              </svg>
            </button>
            <button
              @click="deleteInvestor(investor)"
              class="p-1.5 text-red-400 hover:text-red-600 focus:outline-none focus:text-red-600 transition-colors"
              title="Delete Investor"
            >
              <svg class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
              </svg>
            </button>
          </div>
        </div>

        <!-- Investor details -->
        <div class="space-y-2">
          <div class="flex justify-between items-center">
            <span class="text-sm text-gray-600">Type:</span>
            <span class="text-sm font-medium" :class="getInvestorTypeColor(investor.investor_type)">
              {{ investor.investor_type }}
            </span>
          </div>
          
          <div class="flex justify-between items-center">
            <span class="text-sm text-gray-600">Created:</span>
            <span class="text-sm text-gray-900">
              {{ formatDate(investor.created_at!) }}
            </span>
          </div>
        </div>

        <!-- ID display -->
        <div class="mt-4 pt-4 border-t border-gray-100">
          <div class="flex items-center justify-between">
            <span class="text-xs text-gray-500">ID:</span>
            <code class="text-xs text-gray-600 bg-gray-50 px-2 py-1 rounded">
              {{ investor.id?.slice(0, 8) }}...
            </code>
          </div>
        </div>
      </div>
    </div>

    <!-- Error message -->
    <div v-if="errorMessage" class="p-4 bg-red-50 border border-red-200 rounded-md mt-6">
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
import { ref, onMounted } from 'vue';
import { investorService } from '../services/investorService';
import type { Investor } from '../types/investor';

// Emits
const emit = defineEmits<{
  editInvestor: [investor: Investor];
  deleteInvestor: [investor: Investor];
}>();

// Reactive data
const investors = ref<Investor[]>([]);
const isLoading = ref(false);
const errorMessage = ref('');
const showToast = ref(false);
const toastMessage = ref('');

// Methods
const refreshList = async () => {
  isLoading.value = true;
  errorMessage.value = '';

  try {
    const result = await investorService.getAllInvestors();
    
    if (result.success && result.data) {
      investors.value = result.data;
    } else {
      errorMessage.value = result.error || 'Failed to fetch investors';
      investors.value = [];
    }
  } catch (error) {
    console.error('Error fetching investors:', error);
    errorMessage.value = 'An unexpected error occurred';
    investors.value = [];
  } finally {
    isLoading.value = false;
  }
};

const editInvestor = (investor: Investor) => {
  emit('editInvestor', investor);
};

const deleteInvestor = (investor: Investor) => {
  emit('deleteInvestor', investor);
};

const copyToClipboard = async (text: string) => {
  try {
    await navigator.clipboard.writeText(text);
    showToastMessage('ID copied to clipboard!');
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

// Expose methods for parent component
const addInvestor = (newInvestor: Investor) => {
  investors.value.unshift(newInvestor);
};

const updateInvestorInList = (updatedInvestor: Investor) => {
  const index = investors.value.findIndex(f => f.id === updatedInvestor.id);
  if (index !== -1) {
    investors.value[index] = updatedInvestor;
  }
};

const removeInvestorFromList = (investorId: string) => {
  investors.value = investors.value.filter(f => f.id !== investorId);
};

defineExpose({
  refreshList,
  addInvestor,
  updateInvestorInList,
  removeInvestorFromList
});

// Lifecycle
onMounted(() => {
  refreshList();
});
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