<template>
  <!-- Modal Backdrop -->
  <div
    v-if="isOpen"
    class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50"
    @click.self="closeModal"
  >
    <!-- Modal Content -->
    <div class="bg-white rounded-lg shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
      <!-- Modal Header -->
      <div class="flex justify-between items-center p-6 border-b border-gray-200">
        <h2 class="text-xl font-semibold text-gray-800">Edit Fund</h2>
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
        <form @submit.prevent="handleSubmit" class="space-y-4">
          <!-- Fund ID Display -->
          <div class="bg-gray-50 p-3 rounded-md">
            <label class="block text-sm font-medium text-gray-700 mb-1">Fund ID</label>
            <div class="flex items-center">
              <span class="font-mono text-xs text-gray-600">{{ fund?.id }}</span>
              <button
                type="button"
                @click="copyToClipboard(fund?.id || '')"
                class="ml-2 p-1 text-gray-400 hover:text-gray-600 transition-colors"
                title="Copy ID to clipboard"
              >
                <svg class="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z"></path>
                </svg>
              </button>
            </div>
          </div>

          <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
            <!-- Fund Name -->
            <div>
              <label for="edit-name" class="block text-sm font-medium text-gray-700 mb-1">
                Fund Name *
              </label>
              <input
                id="edit-name"
                v-model="form.name"
                type="text"
                required
                class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                placeholder="e.g., Tech Growth Fund I"
              />
            </div>

            <!-- Vintage Year -->
            <div>
              <label for="edit-vintage_year" class="block text-sm font-medium text-gray-700 mb-1">
                Vintage Year *
              </label>
              <input
                id="edit-vintage_year"
                v-model.number="form.vintage_year"
                type="number"
                :min="1900"
                :max="new Date().getFullYear() + 10"
                required
                class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                placeholder="2024"
              />
            </div>

            <!-- Target Size GBP -->
            <div>
              <label for="edit-target_size_gbp" class="block text-sm font-medium text-gray-700 mb-1">
                Target Size (GBP) *
              </label>
              <input
                id="edit-target_size_gbp"
                v-model.number="form.target_size_gbp"
                type="number"
                step="0.01"
                min="0"
                required
                class="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="Enter target size"
              />
            </div>

            <!-- Status -->
            <div>
              <label for="edit-status" class="block text-sm font-medium text-gray-700 mb-1">
                Status *
              </label>
              <select
                id="edit-status"
                v-model="form.status"
                required
                class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
              >
                <option value="Fundraising">Fundraising</option>
                <option value="Investing">Investing</option>
                <option value="Closed">Closed</option>
              </select>
            </div>
          </div>

          <!-- Error Message -->
          <div v-if="error" class="bg-red-50 border border-red-200 rounded-md p-3">
            <p class="text-red-600 text-sm">{{ error }}</p>
          </div>

          <!-- Success Message -->
          <div v-if="successMessage" class="bg-green-50 border border-green-200 rounded-md p-3">
            <p class="text-green-600 text-sm">{{ successMessage }}</p>
          </div>
        </form>
      </div>

      <!-- Modal Footer -->
      <div class="flex justify-end space-x-3 p-6 border-t border-gray-200">
        <button
          type="button"
          @click="closeModal"
          class="px-4 py-2 text-gray-700 border border-gray-300 rounded-md hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-2 transition-colors"
        >
          Cancel
        </button>
        <button
          @click="handleSubmit"
          :disabled="loading || !hasChanges"
          class="px-6 py-2 bg-primary-600 text-white font-medium rounded-md hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
        >
          <span v-if="loading">Updating...</span>
          <span v-else>Update Fund</span>
        </button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, computed, watch } from 'vue';
import type { Fund, UpdateFundRequest } from '../types/fund';

const props = defineProps<{
  isOpen: boolean;
  fund: Fund | null;
}>();

const emit = defineEmits<{
  close: [];
  updated: [fund: Fund];
  copySuccess: [];
}>();

const loading = ref(false);
const error = ref('');
const successMessage = ref('');

const form = reactive<{
  name: string;
  vintage_year: number;
  target_size_gbp: number;
  status: 'Fundraising' | 'Investing' | 'Closed';
}>({
  name: '',
  vintage_year: new Date().getFullYear(),
  target_size_gbp: 0,
  status: 'Fundraising'
});

const originalForm = ref<typeof form | null>(null);

// Check if form has changes
const hasChanges = computed(() => {
  if (!originalForm.value) return false;
  
  return (
    form.name !== originalForm.value.name ||
    form.vintage_year !== originalForm.value.vintage_year ||
    form.target_size_gbp !== originalForm.value.target_size_gbp ||
    form.status !== originalForm.value.status
  );
});

// Watch for fund prop changes to populate form
watch(
  () => props.fund,
  (newFund) => {
    if (newFund) {
      form.name = newFund.name;
      form.vintage_year = newFund.vintage_year;
      form.target_size_gbp = newFund.target_size_gbp;
      form.status = newFund.status;
      
      // Store original values
      originalForm.value = {
        name: newFund.name,
        vintage_year: newFund.vintage_year,
        target_size_gbp: newFund.target_size_gbp,
        status: newFund.status
      };
      
      error.value = '';
      successMessage.value = '';
    }
  },
  { immediate: true }
);

const copyToClipboard = async (text: string) => {
  try {
    await navigator.clipboard.writeText(text);
    emit('copySuccess');
  } catch (err) {
    console.error('Failed to copy to clipboard:', err);
  }
};

const closeModal = () => {
  error.value = '';
  successMessage.value = '';
  emit('close');
};

const handleSubmit = async () => {
  if (!props.fund?.id) {
    error.value = 'Fund ID is missing';
    return;
  }

  if (!hasChanges.value) {
    error.value = 'No changes to save';
    return;
  }

  // Validation
  if (!form.name.trim()) {
    error.value = 'Fund name is required';
    return;
  }

  if (!form.vintage_year || form.vintage_year < 1900 || form.vintage_year > new Date().getFullYear() + 10) {
    error.value = 'Valid vintage year is required';
    return;
  }

  if (!form.target_size_gbp || form.target_size_gbp <= 0) {
    error.value = 'Target size must be greater than 0';
    return;
  }

  if (!form.status) {
    error.value = 'Status is required';
    return;
  }

  loading.value = true;
  error.value = '';
  successMessage.value = '';

  try {
    const { FundService } = await import('../services/fundService');
    
    // Build update request with only changed fields
    const updates: UpdateFundRequest = {};
    
    if (form.name !== originalForm.value?.name) {
      updates.name = form.name;
    }
    if (form.vintage_year !== originalForm.value?.vintage_year) {
      updates.vintage_year = form.vintage_year;
    }
    if (form.target_size_gbp !== originalForm.value?.target_size_gbp) {
      updates.target_size_gbp = form.target_size_gbp;
    }
    if (form.status !== originalForm.value?.status) {
      updates.status = form.status;
    }

    const updatedFund = await FundService.updateFund(props.fund.id, updates);
    
    // Update original form values
    originalForm.value = {
      name: updatedFund.name,
      vintage_year: updatedFund.vintage_year,
      target_size_gbp: updatedFund.target_size_gbp,
      status: updatedFund.status
    };

    successMessage.value = 'Fund updated successfully!';
    emit('updated', updatedFund);
    
    // Close modal after a short delay
    setTimeout(() => {
      closeModal();
    }, 1500);
  } catch (err) {
    error.value = err instanceof Error ? err.message : 'Failed to update fund';
  } finally {
    loading.value = false;
  }
};
</script>