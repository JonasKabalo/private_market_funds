<template>
  <!-- Modal Backdrop -->
  <div
    v-if="isOpen"
    class="fixed inset-0 bg-black bg-opacity-50 flex items-center juconst formatCurrency = (amount: number): string => {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',y-center p-4 z-50"
    @click.self="closeModal"
  >
    <!-- Modal Content -->
    <div class="bg-white rounded-lg shadow-xl max-w-md w-full">
      <!-- Modal Header -->
      <div class="flex items-center justify-between p-6 border-b border-gray-200">
        <div class="flex items-center">
          <!-- Warning Icon -->
          <div class="flex-shrink-0 w-10 h-10 mx-auto bg-red-100 rounded-full flex items-center justify-center">
            <svg class="w-6 h-6 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.732 16.5c-.77.833.192 2.5 1.732 2.5z"></path>
            </svg>
          </div>
          <h3 class="ml-4 text-lg font-medium text-gray-900">Delete Fund</h3>
        </div>
        <button
          @click="closeModal"
          class="p-2 text-gray-400 hover:text-gray-600 transition-colors"
        >
          <svg class="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"></path>
          </svg>
        </button>
      </div>

      <!-- Modal Body -->
      <div class="p-6">
        <div class="text-sm text-gray-500 mb-4">
          <p class="mb-2">
            Are you sure you want to delete this fund? This action cannot be undone.
          </p>
          
          <!-- Fund Details -->
          <div v-if="fund" class="bg-gray-50 p-3 rounded-md mb-4">
            <div class="space-y-1">
              <div><strong>Name:</strong> {{ fund.name }}</div>
              <div><strong>Vintage Year:</strong> {{ fund.vintage_year }}</div>
              <div><strong>Target Size:</strong> {{ formatCurrency(fund.target_size_usd) }}</div>
              <div><strong>Status:</strong> 
                <span 
                  :class="getStatusBadgeClass(fund.status)"
                  class="ml-1 px-2 py-0.5 rounded text-xs font-medium"
                >
                  {{ fund.status }}
                </span>
              </div>
              <div class="text-xs text-gray-500 mt-2">
                <strong>ID:</strong> {{ fund.id }}
              </div>
            </div>
          </div>
        </div>

        <!-- Error Message -->
        <div v-if="error" class="mb-4 bg-red-50 border border-red-200 rounded-md p-3">
          <p class="text-red-600 text-sm">{{ error }}</p>
        </div>

        <!-- Confirmation Input -->
        <div class="mb-4">
          <label for="confirm-input" class="block text-sm font-medium text-gray-700 mb-2">
            Type <strong>DELETE</strong> to confirm:
          </label>
          <input
            id="confirm-input"
            v-model="confirmText"
            type="text"
            placeholder="Type DELETE"
            class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-transparent"
            @keyup.enter="handleDelete"
          />
        </div>
      </div>

      <!-- Modal Footer -->
      <div class="flex justify-end space-x-3 p-6 border-t border-gray-200">
        <button
          type="button"
          @click="closeModal"
          class="px-4 py-2 text-gray-700 border border-gray-300 rounded-md hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-gray-500 focus:ring-offset-2 transition-colors"
        >
          Cancel
        </button>
        <button
          @click="handleDelete"
          :disabled="loading || confirmText !== 'DELETE'"
          class="px-6 py-2 bg-red-600 text-white font-medium rounded-md hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-red-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
        >
          <span v-if="loading">Deleting...</span>
          <span v-else>Delete Fund</span>
        </button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, watch } from 'vue';
import type { Fund } from '../types/fund';

const props = defineProps<{
  isOpen: boolean;
  fund: Fund | null;
}>();

const emit = defineEmits<{
  close: [];
  deleted: [fund: { id: string; name: string }];
}>();

const loading = ref(false);
const error = ref('');
const confirmText = ref('');

// Reset confirmation text when modal opens/closes
watch(
  () => props.isOpen,
  (newValue) => {
    if (newValue) {
      confirmText.value = '';
      error.value = '';
    }
  }
);

const formatCurrency = (amount: number) => {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
  }).format(amount);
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

const closeModal = () => {
  confirmText.value = '';
  error.value = '';
  emit('close');
};

const handleDelete = async () => {
  if (!props.fund?.id) {
    error.value = 'Fund ID is missing';
    return;
  }

  if (confirmText.value !== 'DELETE') {
    error.value = 'Please type DELETE to confirm';
    return;
  }

  loading.value = true;
  error.value = '';

  try {
    const { FundService } = await import('../services/fundService');
    const deletedFund = await FundService.deleteFund(props.fund.id);
    
    emit('deleted', deletedFund);
    closeModal();
  } catch (err) {
    error.value = err instanceof Error ? err.message : 'Failed to delete fund';
  } finally {
    loading.value = false;
  }
};
</script>