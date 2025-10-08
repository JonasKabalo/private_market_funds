<template>
  <div class="min-h-screen bg-gray-50">
    <!-- Header -->
    <header class="bg-white shadow-sm border-b">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div class="flex justify-between items-center py-6">
          <div>
            <h1 class="text-3xl font-bold text-gray-900">Private Market Funds</h1>
            <p class="text-gray-600 mt-1">Manage your investment funds</p>
          </div>
          
          <!-- API Status -->
          <div class="flex items-center space-x-2">
            <div class="flex items-center">
              <div
                :class="[
                  'w-2 h-2 rounded-full mr-2',
                  apiStatus === 'connected' ? 'bg-green-400' : 'bg-red-400'
                ]"
              ></div>
              <span class="text-sm text-gray-600">
                API {{ apiStatus === 'connected' ? 'Connected' : 'Disconnected' }}
              </span>
            </div>
          </div>
        </div>
      </div>
    </header>

    <!-- Main Content -->
    <main class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div class="space-y-8">
        <!-- Fund Form -->
        <FundForm @fund-created="handleFundCreated" />
        
        <!-- Fund List -->
        <FundList ref="fundListRef" />
      </div>
    </main>

    <!-- Footer -->
    <footer class="bg-white border-t mt-16">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <div class="flex justify-between items-center">
          <p class="text-sm text-gray-500">
            Private Market Funds Management System
          </p>
          <p class="text-sm text-gray-500">
            Built with Vue 3 + TypeScript + Tailwind CSS
          </p>
        </div>
      </div>
    </footer>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue';
import FundForm from './components/FundForm.vue';
import FundList from './components/FundList.vue';
import type { Fund } from './types/fund';

const fundListRef = ref<InstanceType<typeof FundList>>();
const apiStatus = ref<'connected' | 'disconnected'>('disconnected');

const checkApiStatus = async () => {
  try {
    const response = await fetch('http://localhost:3001/health');
    apiStatus.value = response.ok ? 'connected' : 'disconnected';
  } catch (error) {
    apiStatus.value = 'disconnected';
  }
};

const handleFundCreated = (fund: Fund) => {
  if (fundListRef.value) {
    fundListRef.value.addFund(fund);
  }
};

onMounted(() => {
  checkApiStatus();
  // Check API status every 30 seconds
  setInterval(checkApiStatus, 30000);
});
</script>