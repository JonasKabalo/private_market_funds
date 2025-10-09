<template>
  <div v-if="isOpen" class="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
    <div class="relative top-20 mx-auto p-5 border w-96 shadow-lg rounded-md bg-white">
      <div class="mt-3 text-center">
        <!-- Warning Icon -->
        <div class="mx-auto flex items-center justify-center h-12 w-12 rounded-full bg-red-100 mb-4">
          <svg class="h-6 w-6 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L4.082 16.5c-.77.833.192 2.5 1.732 2.5z"></path>
          </svg>
        </div>

        <!-- Modal Header -->
        <h3 class="text-lg font-medium text-gray-900 mb-2">Delete Investment</h3>

        <!-- Investment Details -->
        <div v-if="investment" class="text-left bg-gray-50 p-4 rounded-md mb-4">
          <div class="text-sm space-y-1">
            <div><span class="font-medium">Investor:</span> {{ investment.investor_name }}</div>
            <div><span class="font-medium">Fund:</span> {{ investment.fund_name }}</div>
            <div><span class="font-medium">Amount:</span> ${{ formatCurrency(investment.amount_usd) }} USD</div>
            <div><span class="font-medium">Date:</span> {{ formatDate(investment.investment_date) }}</div>
          </div>
        </div>

        <!-- Confirmation Message -->
        <p class="text-sm text-gray-500 mb-4">
          Are you sure you want to delete this investment? This action cannot be undone.
        </p>

        <!-- Error message -->
        <div v-if="errorMessage" class="p-3 bg-red-50 border border-red-200 rounded-md mb-4">
          <p class="text-sm text-red-600">{{ errorMessage }}</p>
        </div>

        <!-- Modal Actions -->
        <div class="flex justify-center space-x-3">
          <button
            type="button"
            @click="closeModal"
            :disabled="isDeleting"
            class="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-200 border border-gray-300 rounded-md hover:bg-gray-300 focus:outline-none focus:ring-2 focus:ring-gray-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            Cancel
          </button>
          <button
            type="button"
            @click="handleDelete"
            :disabled="isDeleting"
            class="px-4 py-2 text-sm font-medium text-white bg-red-600 border border-transparent rounded-md hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-red-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            {{ isDeleting ? 'Deleting...' : 'Delete Investment' }}
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue';
import { investmentService } from '../services/investmentService';
import type { Investment } from '../types/investment';

// Props
interface Props {
  isOpen: boolean;
  investment: Investment | null;
}

const props = defineProps<Props>();

// Emits
const emit = defineEmits<{
  close: [];
  investmentDeleted: [investmentId: string];
}>();

// Reactive data
const isDeleting = ref(false);
const errorMessage = ref('');

// Methods
const handleDelete = async () => {
  if (!props.investment?.id) {
    errorMessage.value = 'Invalid investment ID';
    return;
  }

  isDeleting.value = true;
  errorMessage.value = '';

  try {
    const result = await investmentService.deleteInvestment(props.investment.id);
    
    if (result.success) {
      emit('investmentDeleted', props.investment.id);
      closeModal();
    } else {
      errorMessage.value = result.error || 'Failed to delete investment';
    }
  } catch (error) {
    console.error('Error deleting investment:', error);
    errorMessage.value = 'An unexpected error occurred';
  } finally {
    isDeleting.value = false;
  }
};

const closeModal = () => {
  errorMessage.value = '';
  emit('close');
};

const formatCurrency = (amount: number): string => {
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
</script>