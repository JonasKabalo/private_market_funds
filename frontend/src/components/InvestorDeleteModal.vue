<template>
  <!-- Modal overlay -->
  <div
    v-if="isVisible"
    class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50"
    @click="handleOverlayClick"
  >
    <div class="bg-white rounded-lg p-6 w-full max-w-md mx-4 relative" @click.stop>
      <!-- Modal header -->
      <div class="flex justify-between items-center mb-6">
        <h3 class="text-lg font-semibold text-red-600">Delete Investor</h3>
        <button
          @click="closeModal"
          class="text-gray-400 hover:text-gray-600 focus:outline-none"
        >
          <svg class="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>
      </div>

      <!-- Warning content -->
      <div class="mb-6">
        <div class="flex items-center mb-4">
          <div class="flex-shrink-0">
            <svg class="h-8 w-8 text-red-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.732 16.5c-.77.833.192 2.5 1.732 2.5z" />
            </svg>
          </div>
          <div class="ml-4">
            <h4 class="text-lg font-medium text-gray-900">Are you sure?</h4>
            <p class="text-sm text-gray-600 mt-1">
              This action cannot be undone. This will permanently delete the investor.
            </p>
          </div>
        </div>

        <!-- Investor details -->
        <div v-if="investor" class="bg-gray-50 rounded-lg p-4 mb-4">
          <h5 class="font-medium text-gray-900 mb-2">{{ investor.name }}</h5>
          <div class="text-sm text-gray-600 space-y-1">
            <div class="flex justify-between">
              <span>Type:</span>
              <span class="font-medium">{{ investor.investor_type }}</span>
            </div>
            <div class="flex justify-between">
              <span>Email:</span>
              <span class="font-medium">{{ investor.email }}</span>
            </div>
            <div class="flex justify-between">
              <span>Created:</span>
              <span>{{ formatDate(investor.created_at!) }}</span>
            </div>
            <div class="flex justify-between">
              <span>ID:</span>
              <span class="font-mono text-xs">{{ investor.id }}</span>
            </div>
          </div>
        </div>

        <!-- Confirmation input -->
        <div class="mb-4">
          <label for="confirmation" class="block text-sm font-medium text-gray-700 mb-2">
            To confirm, type <strong>DELETE</strong> below:
          </label>
          <input
            id="confirmation"
            v-model="confirmationText"
            type="text"
            placeholder="Type DELETE to confirm"
            class="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-transparent"
          />
        </div>
      </div>

      <!-- Action buttons -->
      <div class="flex gap-3">
        <button
          @click="handleDelete"
          :disabled="isDeleting || !isConfirmed"
          class="flex-1 bg-red-600 text-white px-4 py-2 rounded-md hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-red-500 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
        >
          {{ isDeleting ? 'Deleting...' : 'Delete Investor' }}
        </button>
        
        <button
          @click="closeModal"
          :disabled="isDeleting"
          class="px-4 py-2 border border-gray-300 text-gray-700 rounded-md hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-gray-500 disabled:opacity-50 transition-colors"
        >
          Cancel
        </button>
      </div>

      <!-- Error message -->
      <div v-if="errorMessage" class="mt-4 p-3 bg-red-50 border border-red-200 rounded-md">
        <p class="text-sm text-red-600">{{ errorMessage }}</p>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, watch } from 'vue';
import { investorService } from '../services/investorService';
import type { Investor } from '../types/investor';

// Props
interface Props {
  isVisible: boolean;
  investor: Investor | null;
}

const props = defineProps<Props>();

// Emits
const emit = defineEmits<{
  close: [];
  investorDeleted: [investor: Investor];
}>();

// Reactive data
const confirmationText = ref('');
const isDeleting = ref(false);
const errorMessage = ref('');

// Computed
const isConfirmed = computed(() => {
  return confirmationText.value === 'DELETE';
});

// Watch for modal visibility changes
watch(() => props.isVisible, (newValue) => {
  if (newValue) {
    // Reset state when modal opens
    confirmationText.value = '';
    errorMessage.value = '';
  }
});

// Methods
const handleDelete = async () => {
  if (!props.investor || !isConfirmed.value) return;

  isDeleting.value = true;
  errorMessage.value = '';

  try {
    const result = await investorService.deleteInvestor(props.investor.id!);
    
    if (result.success && result.data) {
      emit('investorDeleted', result.data);
      closeModal();
    } else {
      errorMessage.value = result.error || 'Failed to delete investor';
    }
  } catch (error) {
    console.error('Error deleting investor:', error);
    errorMessage.value = 'An unexpected error occurred';
  } finally {
    isDeleting.value = false;
  }
};

const closeModal = () => {
  emit('close');
  confirmationText.value = '';
  errorMessage.value = '';
};

const handleOverlayClick = () => {
  if (!isDeleting.value) {
    closeModal();
  }
};

const formatDate = (dateString: string) => {
  return new Date(dateString).toLocaleDateString();
};
</script>