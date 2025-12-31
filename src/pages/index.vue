<template>
  <v-container>
    <v-row>
      <v-col cols="12">
        <v-card>
          <v-card-title class="d-flex align-center">
            <h1>Facts Demo</h1>
            <v-spacer />
            <v-btn color="primary" prepend-icon="mdi-plus" to="/contracts/new/parties">
              Create New Contract
            </v-btn>
          </v-card-title>

          <v-card-text>
            <v-data-table
              class="elevation-1"
              :headers="headers"
              :items="contracts"
              :items-per-page="10"
              :loading="isLoading"
            >
              <template #item.buyer="{ item }">
                {{ item.parties.buyer.name || 'N/A' }}
              </template>

              <template #item.decedent="{ item }">
                {{ item.parties.decedent.name || 'N/A' }}
              </template>

              <template #item.total="{ item }">
                {{ formatCurrency(getTotal(item)) }}
              </template>

              <template #item.status="{ item }">
                <v-chip :color="getStatusColor(item.meta.status)" size="small">
                  {{ item.meta.status }}
                </v-chip>
              </template>

              <template #item.createdAt="{ item }">
                {{ formatDate(item.meta.createdAt) }}
              </template>

              <template #item.updatedAt="{ item }">
                {{ formatDate(item.meta.updatedAt) }}
              </template>

              <template #item.actions="{ item }">
                <v-btn
                  color="primary"
                  icon="mdi-pencil"
                  size="small"
                  :to="`/contracts/${item.id}/parties`"
                  variant="text"
                >
                  <v-icon>mdi-pencil</v-icon>
                  <v-tooltip activator="parent" location="top"> Edit Contract </v-tooltip>
                </v-btn>
              </template>

              <template #no-data>
                <div class="text-center pa-4">
                  <p class="text-body-1">No contracts found</p>
                  <v-btn class="mt-2" color="primary" to="/contracts/new/parties">
                    Create Your First Contract
                  </v-btn>
                </div>
              </template>
            </v-data-table>
          </v-card-text>
        </v-card>
      </v-col>
    </v-row>
  </v-container>
</template>

<script lang="ts" setup>
  import type { Contract } from '@/entities/contract/model/contract.types'
  import { useQuery } from '@tanstack/vue-query'
  import { getContracts } from '@/entities/contract/api/contracts.api'
  import { contractsKeys } from '@/entities/contract/api/contracts.keys'

const headers = [
  { title: 'ID', key: 'id', sortable: true },
  { title: 'Buyer', key: 'buyer', sortable: true },
  { title: 'Decedent', key: 'decedent', sortable: true },
  { title: 'Total', key: 'total', sortable: true },
  { title: 'Status', key: 'status', sortable: true },
  { title: 'Created', key: 'createdAt', sortable: true },
  { title: 'Updated', key: 'updatedAt', sortable: true },
  { title: 'Actions', key: 'actions', sortable: false, align: 'end' },
] as const

const { data: contracts = [], isPending: isLoading } = useQuery({
  queryKey: contractsKeys.lists.all,
  queryFn: getContracts,
})

function getTotal(contract: Contract): number {
  return contract.services.lineItems.reduce((sum, line) => sum + line.total, 0)
}

function formatCurrency(amount: number): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
  }).format(amount)
}

function formatDate(dateString: string): string {
  if (!dateString) return 'N/A'
  const date = new Date(dateString)
  return date.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  })
}

function getStatusColor(status: string): string {
  switch (status) {
    case 'draft': {
      return 'grey'
    }
    case 'pending': {
      return 'warning'
    }
    case 'approved': {
      return 'success'
    }
    case 'cancelled': {
      return 'error'
    }
    default: {
      return 'grey'
    }
  }
}
</script>

<style scoped>
:deep(.v-data-table) {
  width: 100%;
}
</style>
