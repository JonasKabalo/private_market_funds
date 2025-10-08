<template>
  <div class="bg-white rounded-lg shadow-md p-6 mb-6">
    <h2 class="text-xl font-semibold text-gray-800 mb-4">Add New Fund</h2>
    
    <form @submit.prevent="handleSubmit" class="space-y-4">
      <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
        <!-- Fund Name -->
        <div>
          <label for="name" class="block text-sm font-medium text-gray-700 mb-1">
            Fund Name *
          </label>
          <input
            id="name"
            v-model="form.name"
            type="text"
            required
            class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
            placeholder="e.g., Tech Growth Fund"
          />
        </div>

        <!-- Manager -->
        <div>
          <label for="manager" class="block text-sm font-medium text-gray-700 mb-1">
            Fund Manager
          </label>
          <input
            id="manager"
            v-model="form.manager"
            type="text"
            class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
            placeholder="e.g., John Doe"
          />
        </div>

        <!-- Fund Type -->
        <div>
          <label for="fund_type" class="block text-sm font-medium text-gray-700 mb-1">
            Fund Type
          </label>
          <select
            id="fund_type"
            v-model="form.fund_type"
            class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
          >
            <option value="">Select type</option>
            <option value="Growth">Growth</option>
            <option value="Value">Value</option>
            <option value="Balanced">Balanced</option>
            <option value="Private Equity">Private Equity</option>
            <option value="Venture Capital">Venture Capital</option>
            <option value="Real Estate">Real Estate</option>
          </select>
        </div>

        <!-- Target Amount -->
        <div>
          <label for="target_amount" class="block text-sm font-medium text-gray-700 mb-1">
            Target Amount ($)
          </label>
          <input
            id="target_amount"
            v-model.number="form.target_amount"
            type="number"
            min="0"
            step="1000"
            class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
            placeholder="100000000"
          />
        </div>

        <!-- Inception Date -->
        <div>
          <label for="inception_date" class="block text-sm font-medium text-gray-700 mb-1">
            Inception Date
          </label>
          <input
            id="inception_date"
            v-model="form.inception_date"
            type="date"
            class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
          />
        </div>
      </div>

      <!-- Description -->
      <div>
        <label for="description" class="block text-sm font-medium text-gray-700 mb-1">
          Description
        </label>
        <textarea
          id="description"
          v-model="form.description"
          rows="3"
          class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
          placeholder="Brief description of the fund's investment strategy..."
        ></textarea>
      </div>

      <!-- Error Message -->
      <div v-if="error" class="bg-red-50 border border-red-200 rounded-md p-3">
        <p class="text-red-600 text-sm">{{ error }}</p>
      </div>

      <!-- Submit Button -->
      <div class="flex justify-end">
        <button
          type="submit"
          :disabled="loading || !form.name"
          class="px-6 py-2 bg-primary-600 text-white font-medium rounded-md hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
        >
          <span v-if="loading">Creating...</span>
          <span v-else>Create Fund</span>
        </button>
      </div>
    </form>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive } from 'vue';
import type { CreateFundRequest } from '../types/fund';

const emit = defineEmits<{
  fundCreated: [fund: any];
}>();

const loading = ref(false);
const error = ref('');

const form = reactive<CreateFundRequest>({
  name: '',
  description: '',
  target_amount: undefined,
  fund_type: '',
  manager: '',
  inception_date: ''
});

const resetForm = () => {
  form.name = '';
  form.description = '';
  form.target_amount = undefined;
  form.fund_type = '';
  form.manager = '';
  form.inception_date = '';
  error.value = '';
};

const handleSubmit = async () => {
  if (!form.name.trim()) {
    error.value = 'Fund name is required';
    return;
  }

  loading.value = true;
  error.value = '';

  try {
    const { FundService } = await import('../services/fundService');
    const newFund = await FundService.createFund(form);
    
    emit('fundCreated', newFund);
    resetForm();
  } catch (err) {
    error.value = err instanceof Error ? err.message : 'Failed to create fund';
  } finally {
    loading.value = false;
  }
};
</script>