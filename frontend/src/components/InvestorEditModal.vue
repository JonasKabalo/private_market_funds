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
        <h3 class="text-lg font-semibold text-gray-900">Edit Investor</h3>
        <button
          @click="closeModal"
          class="text-gray-400 hover:text-gray-600 focus:outline-none"
        >
          <svg class="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>
      </div>

      <!-- Form -->
      <form @submit.prevent="handleSubmit" class="space-y-4">
        <div>
          <label for="edit-name" class="block text-sm font-medium text-gray-700 mb-1">
            Investor Name *
          </label>
          <input
            id="edit-name"
            v-model="formData.name"
            type="text"
            required
            class="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            placeholder="Enter investor name"
          />
        </div>

        <div>
          <label for="edit-investor_type" class="block text-sm font-medium text-gray-700 mb-1">
            Investor Type *
          </label>
          <select
            id="edit-investor_type"
            v-model="formData.investor_type"
            required
            class="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          >
            <option value="">Select investor type</option>
            <option value="Individual">Individual</option>
            <option value="Institution">Institution</option>
            <option value="Family Office">Family Office</option>
          </select>
        </div>

        <div>
          <label for="edit-email" class="block text-sm font-medium text-gray-700 mb-1">
            Email Address *
          </label>
          <input
            id="edit-email"
            v-model="formData.email"
            type="email"
            required
            class="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            placeholder="Enter email address"
          />
        </div>

        <!-- Action buttons -->
        <div class="flex gap-3 pt-4">
          <button
            type="submit"
            :disabled="isSubmitting"
            class="flex-1 bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            {{ isSubmitting ? 'Updating...' : 'Update Investor' }}
          </button>
          
          <button
            type="button"
            @click="closeModal"
            class="px-4 py-2 border border-gray-300 text-gray-700 rounded-md hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-gray-500 transition-colors"
          >
            Cancel
          </button>
        </div>

        <!-- Error message -->
        <div v-if="errorMessage" class="p-3 bg-red-50 border border-red-200 rounded-md">
          <p class="text-sm text-red-600">{{ errorMessage }}</p>
        </div>
      </form>

      <!-- Investor info -->
      <div class="mt-6 pt-4 border-t border-gray-100">
        <div class="text-xs text-gray-500 space-y-1">
          <div class="flex justify-between">
            <span>ID:</span>
            <span class="font-mono">{{ investor?.id }}</span>
          </div>
          <div class="flex justify-between">
            <span>Created:</span>
            <span>{{ formatDate(investor?.created_at!) }}</span>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, watch } from 'vue';
import { investorService } from '../services/investorService';
import type { Investor, CreateInvestorRequest } from '../types/investor';

// Props
interface Props {
  isVisible: boolean;
  investor: Investor | null;
}

const props = defineProps<Props>();

// Emits
const emit = defineEmits<{
  close: [];
  investorUpdated: [investor: Investor];
}>();

// Reactive data
const formData = reactive<CreateInvestorRequest>({
  name: '',
  investor_type: 'Individual',
  email: ''
});

const isSubmitting = ref(false);
const errorMessage = ref('');

// Watch for investor changes to populate form
watch(() => props.investor, (newInvestor) => {
  if (newInvestor) {
    formData.name = newInvestor.name;
    formData.investor_type = newInvestor.investor_type;
    formData.email = newInvestor.email;
    errorMessage.value = '';
  }
}, { immediate: true });

// Methods
const handleSubmit = async () => {
  if (!props.investor) return;

  isSubmitting.value = true;
  errorMessage.value = '';

  try {
    const result = await investorService.updateInvestor(props.investor.id!, formData);
    
    if (result.success && result.data) {
      emit('investorUpdated', result.data);
      closeModal();
    } else {
      errorMessage.value = result.error || 'Failed to update investor';
    }
  } catch (error) {
    console.error('Error updating investor:', error);
    errorMessage.value = 'An unexpected error occurred';
  } finally {
    isSubmitting.value = false;
  }
};

const closeModal = () => {
  emit('close');
  errorMessage.value = '';
};

const handleOverlayClick = () => {
  closeModal();
};

const formatDate = (dateString: string) => {
  return new Date(dateString).toLocaleDateString();
};
</script>