<template>
  <div class="min-h-screen bg-gray-50">
    <!-- Header -->
    <header class="bg-white shadow-sm border-b">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div class="flex justify-between items-center py-6">
          <div>
            <h1 class="text-3xl font-bold text-gray-900">Private Market Funds</h1>
            <p class="text-gray-600 mt-1">Manage your investment funds and investors</p>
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
      <!-- Navigation Tabs -->
      <div class="border-b border-gray-200 mb-8">
        <nav class="-mb-px flex space-x-8">
          <button
            @click="activeTab = 'funds'"
            :class="[
              'py-2 px-1 border-b-2 font-medium text-sm',
              activeTab === 'funds'
                ? 'border-blue-500 text-blue-600'
                : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
            ]"
          >
            Funds
          </button>
          <button
            @click="activeTab = 'investors'"
            :class="[
              'py-2 px-1 border-b-2 font-medium text-sm',
              activeTab === 'investors'
                ? 'border-blue-500 text-blue-600'
                : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
            ]"
          >
            Investors
          </button>
          <button
            @click="activeTab = 'investments'"
            :class="[
              'py-2 px-1 border-b-2 font-medium text-sm',
              activeTab === 'investments'
                ? 'border-blue-500 text-blue-600'
                : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
            ]"
          >
            Investments
          </button>
        </nav>
      </div>

      <!-- Funds Tab Content -->
      <div v-if="activeTab === 'funds'" class="space-y-8">
        <!-- Fund Form -->
        <FundForm @fund-created="handleFundCreated" />

        <!-- Fund Lookup -->
        <FundLookup 
          @edit-fund="handleEditFund"
          @copy-success="showCopySuccess"
        />
        
        <!-- Fund List -->
        <FundList 
          ref="fundListRef" 
          @edit-fund="handleEditFund"
          @delete-fund="handleDeleteFund"
          @copy-success="showCopySuccess"
        />
      </div>

      <!-- Investors Tab Content -->
      <div v-if="activeTab === 'investors'" class="space-y-8">
        <!-- Investor Form -->
        <InvestorForm @investor-created="handleInvestorCreated" />

        <!-- Investor Lookup -->
        <InvestorLookup 
          @edit-investor="handleEditInvestor"
          @copy-success="showCopySuccess"
        />
        
        <!-- Investor List -->
        <InvestorList 
          ref="investorListRef"
          @edit-investor="handleEditInvestor"
          @delete-investor="handleDeleteInvestor"
        />
      </div>

      <!-- Investments Tab Content -->
      <div v-if="activeTab === 'investments'">
        <Investments />
      </div>
    </main>

    <!-- Fund Edit Modal -->
    <FundEditModal
      :is-open="isEditModalOpen"
      :fund="selectedFund"
      @close="closeEditModal"
      @updated="handleFundUpdated"
      @copy-success="showCopySuccess"
    />

    <!-- Fund Delete Modal -->
    <FundDeleteModal
      :is-open="isDeleteModalOpen"
      :fund="fundToDelete"
      @close="closeDeleteModal"
      @deleted="handleFundDeleted"
    />

    <!-- Investor Edit Modal -->
    <InvestorEditModal
      :is-visible="isInvestorEditModalOpen"
      :investor="selectedInvestor"
      @close="closeInvestorEditModal"
      @investor-updated="handleInvestorUpdated"
    />

    <!-- Investor Delete Modal -->
    <InvestorDeleteModal
      :is-visible="isInvestorDeleteModalOpen"
      :investor="investorToDelete"
      @close="closeInvestorDeleteModal"
      @investor-deleted="handleInvestorDeleted"
    />

    <!-- Copy Success Toast -->
    <div
      v-if="showCopyToast"
      class="fixed top-4 right-4 bg-green-600 text-white px-4 py-2 rounded-md shadow-lg z-50 transition-opacity duration-300"
    >
      ✓ ID copied to clipboard
    </div>

    <!-- Delete Success Toast -->
    <div
      v-if="showDeleteToast"
      class="fixed top-4 right-4 bg-red-600 text-white px-4 py-2 rounded-md shadow-lg z-50 transition-opacity duration-300"
    >
      ✓ Fund deleted successfully
    </div>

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
import FundLookup from './components/FundLookup.vue';
import FundEditModal from './components/FundEditModal.vue';
import FundDeleteModal from './components/FundDeleteModal.vue';
import InvestorForm from './components/InvestorForm.vue';
import InvestorList from './components/InvestorList.vue';
import InvestorLookup from './components/InvestorLookup.vue';
import InvestorEditModal from './components/InvestorEditModal.vue';
import InvestorDeleteModal from './components/InvestorDeleteModal.vue';
import Investments from './views/Investments.vue';
import type { Fund } from './types/fund';
import type { Investor } from './types/investor';

const fundListRef = ref<InstanceType<typeof FundList>>();
const investorListRef = ref<InstanceType<typeof InvestorList>>();
const apiStatus = ref<'connected' | 'disconnected'>('disconnected');

// Navigation state
const activeTab = ref<'funds' | 'investors' | 'investments'>('funds');

// Fund modal states
const isEditModalOpen = ref(false);
const selectedFund = ref<Fund | null>(null);
const isDeleteModalOpen = ref(false);
const fundToDelete = ref<Fund | null>(null);

// Investor modal states
const isInvestorEditModalOpen = ref(false);
const selectedInvestor = ref<Investor | null>(null);
const isInvestorDeleteModalOpen = ref(false);
const investorToDelete = ref<Investor | null>(null);

// Toast states
const showCopyToast = ref(false);
const showDeleteToast = ref(false);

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

const handleEditFund = (fund: Fund) => {
  selectedFund.value = fund;
  isEditModalOpen.value = true;
};

const closeEditModal = () => {
  isEditModalOpen.value = false;
  selectedFund.value = null;
};

const handleFundUpdated = (updatedFund: Fund) => {
  if (fundListRef.value) {
    fundListRef.value.updateFund(updatedFund);
  }
};

const handleDeleteFund = (fund: Fund) => {
  fundToDelete.value = fund;
  isDeleteModalOpen.value = true;
};

const closeDeleteModal = () => {
  isDeleteModalOpen.value = false;
  fundToDelete.value = null;
};

const handleFundDeleted = (deletedFund: { id: string; name: string }) => {
  if (fundListRef.value) {
    fundListRef.value.removeFund(deletedFund.id);
  }
  showDeleteToast.value = true;
  setTimeout(() => {
    showDeleteToast.value = false;
  }, 3000);
};

const showCopySuccess = () => {
  showCopyToast.value = true;
  setTimeout(() => {
    showCopyToast.value = false;
  }, 2000);
};

// Investor handlers
const handleInvestorCreated = (investor: Investor) => {
  if (investorListRef.value) {
    investorListRef.value.addInvestor(investor);
  }
};

const handleEditInvestor = (investor: Investor) => {
  selectedInvestor.value = investor;
  isInvestorEditModalOpen.value = true;
};

const closeInvestorEditModal = () => {
  isInvestorEditModalOpen.value = false;
  selectedInvestor.value = null;
};

const handleInvestorUpdated = (updatedInvestor: Investor) => {
  if (investorListRef.value) {
    investorListRef.value.updateInvestorInList(updatedInvestor);
  }
};

const handleDeleteInvestor = (investor: Investor) => {
  investorToDelete.value = investor;
  isInvestorDeleteModalOpen.value = true;
};

const closeInvestorDeleteModal = () => {
  isInvestorDeleteModalOpen.value = false;
  investorToDelete.value = null;
};

const handleInvestorDeleted = (deletedInvestor: Investor) => {
  if (investorListRef.value && deletedInvestor.id) {
    investorListRef.value.removeInvestorFromList(deletedInvestor.id);
  }
  showDeleteToast.value = true;
  setTimeout(() => {
    showDeleteToast.value = false;
  }, 3000);
};

onMounted(() => {
  checkApiStatus();
  // Check API status every 30 seconds
  setInterval(checkApiStatus, 30000);
});
</script>