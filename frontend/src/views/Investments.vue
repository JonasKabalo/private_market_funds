<template>
  <div class="container mx-auto px-4 py-8">
    <div class="mb-8">
      <h1 class="text-3xl font-bold text-gray-900 mb-2">Investment Management</h1>
      <p class="text-gray-600">Manage investments across all funds</p>
    </div>

    <!-- Investment Form -->
    <InvestmentForm 
      @investment-created="handleInvestmentCreated"
      class="mb-8"
    />

    <!-- Investment List -->
    <InvestmentList
      ref="investmentListRef"
      @edit-investment="handleEditInvestment"
      @delete-investment="handleDeleteInvestment"
    />

    <!-- Edit Modal -->
    <InvestmentEditModal
      :is-open="editModalOpen"
      :investment="selectedInvestment"
      @close="handleEditModalClose"
      @investment-updated="handleInvestmentUpdated"
    />

    <!-- Delete Modal -->
    <InvestmentDeleteModal
      :is-open="deleteModalOpen"
      :investment="selectedInvestment"
      @close="handleDeleteModalClose"
      @investment-deleted="handleInvestmentDeleted"
    />
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue';
import InvestmentForm from '../components/InvestmentForm.vue';
import InvestmentList from '../components/InvestmentList.vue';
import InvestmentEditModal from '../components/InvestmentEditModal.vue';
import InvestmentDeleteModal from '../components/InvestmentDeleteModal.vue';
import type { Investment } from '../types/investment';

// Reactive data
const investmentListRef = ref<InstanceType<typeof InvestmentList> | null>(null);
const selectedInvestment = ref<Investment | null>(null);
const editModalOpen = ref(false);
const deleteModalOpen = ref(false);

// Methods
const handleInvestmentCreated = (investment: Investment) => {
  // Refresh the investment list to show the new investment
  if (investmentListRef.value) {
    investmentListRef.value.refreshInvestments();
  }
};

const handleEditInvestment = (investment: Investment) => {
  selectedInvestment.value = investment;
  editModalOpen.value = true;
};

const handleEditModalClose = () => {
  editModalOpen.value = false;
  selectedInvestment.value = null;
};

const handleInvestmentUpdated = (investment: Investment) => {
  // Refresh the investment list to show the updated investment
  if (investmentListRef.value) {
    investmentListRef.value.refreshInvestments();
  }
};

const handleDeleteInvestment = (investment: Investment) => {
  selectedInvestment.value = investment;
  deleteModalOpen.value = true;
};

const handleDeleteModalClose = () => {
  deleteModalOpen.value = false;
  selectedInvestment.value = null;
};

const handleInvestmentDeleted = (investmentId: string) => {
  // Refresh the investment list to remove the deleted investment
  if (investmentListRef.value) {
    investmentListRef.value.refreshInvestments();
  }
};
</script>