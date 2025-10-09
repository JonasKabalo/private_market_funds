<template>
  <div class="bg-white rounded-lg shadow-md p-6 mb-6">
    <h2 class="text-xl font-semibold text-gray-800 mb-4">Add New Investor</h2>
    
    <form @submit.prevent="handleSubmit" class="space-y-6">
      <div>
        <label for="name" class="block text-sm font-medium text-gray-700 mb-1">
          Investor Name *
        </label>
      <input
        id="name"
        v-model="formData.name"
        type="text"
        required
        class="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
        placeholder="Enter investor name"
      />
    </div>

    <div>
      <label for="investor_type" class="block text-sm font-medium text-gray-700 mb-1">
        Investor Type *
      </label>
      <select
        id="investor_type"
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
      <label for="email" class="block text-sm font-medium text-gray-700 mb-1">
        Email Address *
      </label>
      <input
        id="email"
        v-model="formData.email"
        type="email"
        required
        class="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
        placeholder="Enter email address"
      />
    </div>

    <div class="flex gap-3 pt-4">
      <button
        type="submit"
        :disabled="isSubmitting"
        class="flex-1 bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
      >
        {{ isSubmitting ? 'Creating...' : 'Create Investor' }}
      </button>
      
      <button
        type="button"
        @click="resetForm"
        class="px-4 py-2 border border-gray-300 text-gray-700 rounded-md hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-gray-500 transition-colors"
      >
        Clear
      </button>
    </div>

    <!-- Error message -->
    <div v-if="errorMessage" class="p-4 bg-red-50 border border-red-200 rounded-md">
      <p class="text-sm text-red-600">{{ errorMessage }}</p>
    </div>

    <!-- Success message -->
    <div v-if="successMessage" class="p-4 bg-green-50 border border-green-200 rounded-md">
      <p class="text-sm text-green-600">{{ successMessage }}</p>
    </div>
  </form>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive } from 'vue';
import { investorService } from '../services/investorService';
import type { CreateInvestorRequest } from '../types/investor';

// Emits
const emit = defineEmits<{
  investorCreated: [investor: any];
}>();

// Reactive data
const formData = reactive<CreateInvestorRequest>({
  name: '',
  investor_type: 'Individual',
  email: ''
});

const isSubmitting = ref(false);
const errorMessage = ref('');
const successMessage = ref('');

// Methods
const handleSubmit = async () => {
  isSubmitting.value = true;
  errorMessage.value = '';
  successMessage.value = '';

  try {
    const result = await investorService.createInvestor(formData);
    
    if (result.success && result.data) {
      successMessage.value = result.message || 'Investor created successfully!';
      emit('investorCreated', result.data);
      resetForm();
    } else {
      errorMessage.value = result.error || 'Failed to create investor';
    }
  } catch (error) {
    console.error('Error creating investor:', error);
    errorMessage.value = 'An unexpected error occurred';
  } finally {
    isSubmitting.value = false;
  }
};

const resetForm = () => {
  formData.name = '';
  formData.investor_type = 'Individual';
  formData.email = '';
  errorMessage.value = '';
  successMessage.value = '';
};
</script>