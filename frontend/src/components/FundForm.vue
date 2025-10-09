<template>
  <div class="bg-white rounded-lg shadow-md p-6 mb-6">
    <h2 class="text-xl font-semibold teconst form = reactive<CreateFundRequest>({
  name: '',
  vintage_year: new Date().getFullYear(),
  target_size_usd: 0,
  status: 'Fundraising'
});

const resetForm = () => {
  form.name = '';
  form.vintage_year = new Date().getFullYear();
  form.target_size_usd = 0;
  form.status = 'Fundraising';
  error.value = '';
};-4">Add New Fund</h2>
    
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
            placeholder="e.g., Tech Growth Fund I"
          />
        </div>

        <!-- Vintage Year -->
        <div>
          <label for="vintage_year" class="block text-sm font-medium text-gray-700 mb-1">
            Vintage Year *
          </label>
          <input
            id="vintage_year"
            v-model.number="form.vintage_year"
            type="number"
            :min="1900"
            :max="new Date().getFullYear() + 10"
            required
            class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
            placeholder="2024"
          />
        </div>

        <!-- Target Size USD -->
        <div>
          <label for="target_size_usd" class="block text-sm font-medium text-gray-700 mb-1">
            Target Size (USD) *
          </label>
          <input
            id="target_size_usd"
            v-model.number="form.target_size_usd"
            type="number"
            min="1"
            step="1"
            required
            class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
            placeholder="100000000"
          />
        </div>

        <!-- Status -->
        <div>
          <label for="status" class="block text-sm font-medium text-gray-700 mb-1">
            Status *
          </label>
          <select
            id="status"
            v-model="form.status"
            required
            class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
          >
            <option value="">Select status</option>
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

      <!-- Submit Button -->
      <div class="flex justify-end">
        <button
          type="submit"
          :disabled="loading || !form.name || !form.vintage_year || !form.target_size_usd || !form.status"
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
  vintage_year: new Date().getFullYear(),
  target_size_usd: 0,
  status: 'Fundraising'
});

const resetForm = () => {
  form.name = '';
  form.vintage_year = new Date().getFullYear();
  form.target_size_usd = 0;
  form.status = 'Fundraising';
  error.value = '';
};

const handleSubmit = async () => {
  if (!form.name.trim()) {
    error.value = 'Fund name is required';
    return;
  }

  if (!form.vintage_year || form.vintage_year < 1900 || form.vintage_year > new Date().getFullYear() + 10) {
    error.value = 'Valid vintage year is required';
    return;
  }

  if (!form.target_size_usd || form.target_size_usd <= 0) {
    error.value = 'Target size must be greater than 0';
    return;
  }

  if (!form.status) {
    error.value = 'Status is required';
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