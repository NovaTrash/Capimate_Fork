<template>
  <div data-testid="dashboard" class="dashboard-wrapper page-content-wrapper">
    <div data-testid="recommendations" class="recommendation-wrapper data-wrapper">
      <Recommendations />
    </div>

    <div class="chart-wrapper data-wrapper">
      <DoughnutChart :transactions="result" :transactionTypes="transactionTypes" :isExpense="true" title="💸 Ausgaben" />
    </div>

    <div class="chart-wrapper data-wrapper">
      <BarChart :dataMap="barDataMap" title="📈 Bilanz" :timeUnit="appliedTimeUnit" :timeDuration="appliedTimeDuration" />

      <div class="time-input-wrapper">
        <div data-testid="time_unit_input">
          <label for="time-unit">Zeiteinheit</label>
          <select id="time-unit-selector" v-model="timeUnit">
            <option v-for="unit in timeUnitOptions" :key="unit" :value="unit">
              {{ unit }}
            </option>
          </select>
        </div>

        <div data-testid="time_duration_input">
          <label for="time-duration">Zeitraum</label>
          <select id="time-duration-selector" v-model="timeDuration">
            <option v-for="duration in getTimeDurationOptions" :key="duration" :value="duration">
              {{ duration }}
            </option>
          </select>
        </div>

        <div class="submit-button-wrapper">
          <button data-testid="submit_time_duration_selection_button" @click="updateData">Anwenden</button>
        </div>
      </div>
    </div>

    <div class="chart-wrapper data-wrapper">
      <DoughnutChart :transactions="result" :transactionTypes="transactionTypes" :isExpense="false" title="💰 Einnahmen" />
    </div>

    <PopupModal v-if="popupVisible" @close="popupVisible = false">
      <TransactionEdit v-if="selectedTransaction" :transaction="selectedTransaction" @updated="handleUpdate" @cancel="popupVisible = false" />
    </PopupModal>

    <ConfirmDeletionPopupModal v-if="confirmTransactionDeleteVisible" @confirm="executeTransactionDelete" @cancel="cancelTransactionDelete">
      <template #header> Löschbestätigung </template>
      Möchtest du die Transaktion '{{ transactionToDelete?.description }}' wirklich löschen?
    </ConfirmDeletionPopupModal>

    <div class="transaction-actions-container data-wrapper">
      <label> 💵 Transaktionen </label>

      <div class="filter-input-container">
        <select data-testid="transaction_filter_type" v-model="filterTypeString" @change="queryString = null">
          <option>Beschreibung</option>
          <option>Datum</option>
          <option>Betrag</option>
        </select>

        <input
          v-if="filterTypeString === 'Beschreibung'"
          type="text"
          data-testid="transaction_string_query_input"
          :placeholder="`Filtere nach ${filterTypeString}...`"
          v-model="queryString"
        />
        <input v-if="filterTypeString === 'Datum'" type="date" id="transaction-date-query-input" v-model="queryString" />
        <input
          v-if="filterTypeString === 'Betrag'"
          type="number"
          data-testid="transaction_number_query_input"
          v-model="queryString"
          :placeholder="`Filtere nach ${filterTypeString}...`"
        />

        <button data-testid="submit_filter_query" @click="onSubmitFilterQuery">Anwenden</button>
      </div>

      <div class="transaction-container">
        <div class="no-items-hint-wrapper" v-if="result.length === 0">
          <p data-testid="paragraph_notransaction" >Keine Transaktionen gefunden. Bitte füge welche hinzu.</p>
        </div>
        <div v-else>
          <ul>
            <li v-for="transaction in filteredTransactions" :key="transaction.id">
              <div class="transaction-item-container">
                <span class="transaction-description transaction-data-item">{{ transaction.description }}</span>
                <span
                  class="transaction-amount transaction-data-item"
                  :style="{ color: parseFloat(transaction.amount) < 0 ? 'red' : 'var(--capimate-green)' }"
                  >{{ transaction.amount }} €
                </span>
                <span class="transaction-date transaction-data-item">{{ getDisplayDate(transaction.transactionDate) }}</span>
                <button data-testid="edit_transaction_button" title="Bearbeiten" @click="openEditModal(transaction)">✏️</button>
                <button data-testid="delete_transaction_button" title="Löschen" @click="confirmDeleteTransaction(transaction)">🗑️</button>
              </div>
            </li>
          </ul>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, computed } from 'vue';
import api from '../../services/api';
import DoughnutChart from '../Charts/DoughnutChart.vue';
import BarChart from '../Charts/BarChart.vue';
import Recommendations from '../Recommendations.vue';
import PopupModal from '@/components/Modals/PopupModal.vue';
import TransactionEdit from '@/components/TransactionEdit.vue';
import ConfirmDeletionPopupModal from '@/components/Modals/ConfirmDeletionPopupModal.vue';

interface TransactionData {
  id: string;
  userId: string;
  amount: string;
  transactionDate: string;
  description: string;
  transactionTypeId: string;
}

export interface TransactionType {
  id: string;
  name: string;
}

const MILLISECONDS_IN_A_DAY = 24 * 60 * 60 * 1000;
const TIME_UNIT_OPTIONS = ['months', 'weeks', 'days'];
const TIME_UNIT_DEFAULT = 'months';
const TIME_DURATION_OPTIONS = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11];

const result = ref<TransactionData[]>([]);
const transactionTypes = ref<TransactionType[]>([]);
const barDataMap = ref<Map<string, number>>(new Map());
const timeUnit = ref<string>(TIME_UNIT_DEFAULT);
const timeUnitOptions = ref<string[]>(TIME_UNIT_OPTIONS);
const timeDuration = ref<number>(TIME_DURATION_OPTIONS[5]);
const appliedTimeUnit = ref<string>(TIME_UNIT_DEFAULT);
const appliedTimeDuration = ref<number>(TIME_DURATION_OPTIONS[5]);
const filterTypeString = ref<string>('Beschreibung');
const queryString = ref<string | null>(null);
const popupVisible = ref(false);
const selectedTransaction = ref<TransactionData | null>(null);
const filteredTransactions = ref<TransactionData[]>([]);
const confirmTransactionDeleteVisible = ref(false);
const transactionToDelete = ref<TransactionData | null>(null);

const getTimeDurationOptions = computed(() => {
  const timeDurationOptionsMap: Record<string, number[]> = {
    months: TIME_DURATION_OPTIONS,
    weeks: TIME_DURATION_OPTIONS,
    days: TIME_DURATION_OPTIONS,
  };

  return timeDurationOptionsMap[timeUnit.value];
});

onMounted(async () => {
  try {
    result.value = await loadTransactions();
    filteredTransactions.value = result.value;
    transactionTypes.value = await loadTransactionTypes();
    barDataMap.value = await getSumTransactionPastMonths(timeDuration.value, timeUnit.value);
    filterTypeString.value = 'Beschreibung';
  } catch (error) {
    console.error('Fehler beim Laden der Dashboard-Daten:', error);
  }
});

async function loadTransactions(): Promise<TransactionData[]> {
  const response = await api.get<TransactionData[]>('/transaction');

  return response.data;
}

async function loadTransactionTypes(): Promise<TransactionType[]> {
  const response = await api.get<{ id: string; name: string }[]>('/transaction-types');

  return response.data.map((item) => ({
    id: item.id,
    name: item.name,
  }));
}

const updateData = async () => {
  appliedTimeUnit.value = timeUnit.value;
  appliedTimeDuration.value = timeDuration.value;
  barDataMap.value = await getSumTransactionPastMonths(appliedTimeDuration.value, appliedTimeUnit.value);
};

async function getSumTransactionPastMonths(numberOfMonths: number, timeUnit: string): Promise<Map<string, number>> {
  const transactions = await api.get<TransactionData[]>(
    `/transaction/transactionsForTimePeriod?timeUnitCount=${numberOfMonths}&timeUnit=${timeUnit}`
  );
  const monthSums = new Map<string, number>();

  transactions.data.forEach((transaction) => {
    const key = formatDate(parseFloat(transaction.transactionDate), timeUnit);
    const currentSum = monthSums.get(key) || 0;
    monthSums.set(key, currentSum + parseFloat(transaction.amount));
  });

  return monthSums;
}

function formatDate(utcTimestamp: number, timeUnit: string): string {
  const date = new Date(utcTimestamp);
  const year = date.getUTCFullYear();
  const formatter = timeUnitFormatterMap.get(timeUnit);

  return formatter ? formatter(date, year) : '';
}

type TimeFormatter = (date: Date, year: number) => string;

const timeUnitFormatterMap = new Map<string, TimeFormatter>([
  ['months', (date, year) => getPastMonths(date, year)],
  ['weeks', (date, year) => getPastWeeks(date, year)],
  ['days', (date, year) => getPastDays(date, year)],
]);

const getPastDays = (date: Date, year: number) => {
  const month = date.getUTCMonth() + 1;
  const day = date.getUTCDate();

  return `${year}-${month.toString().padStart(2, '0')}-${day.toString().padStart(2, '0')}`;
};

const getPastWeeks = (date: Date, year: number) => {
  const firstDayOfYear = new Date(Date.UTC(year, 0, 1));
  const pastDaysOfYear = Math.floor((date.getTime() - firstDayOfYear.getTime()) / MILLISECONDS_IN_A_DAY);
  const weekNumber = Math.ceil((pastDaysOfYear + firstDayOfYear.getUTCDay() + 1) / 7);

  return `${year}-${weekNumber.toString().padStart(2, '0')}`;
};

const getPastMonths = (date: Date, year: number) => {
  const month = date.getUTCMonth() + 1;

  return `${year}-${month.toString().padStart(2, '0')}`;
};

const getDisplayDate = (timestamp: string): string => {
  const date = new Date(parseFloat(timestamp));
  return date.toLocaleDateString('de-DE', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  });
};

function confirmDeleteTransaction(transaction: TransactionData): void {
  transactionToDelete.value = transaction;
  confirmTransactionDeleteVisible.value = true;
}

async function executeTransactionDelete() {
  if (!transactionToDelete.value) return;
  try {
    await api.delete(`/transaction/${transactionToDelete.value.id}`);
    result.value = result.value.filter((transaction) => transaction.id !== transactionToDelete.value?.id);
    filteredTransactions.value = filteredTransactions.value.filter((transaction) => transaction.id !== transactionToDelete.value?.id);
  } catch (error) {
    console.error('Fehler beim Löschen der Transaktion:', error);
  } finally {
    confirmTransactionDeleteVisible.value = false;
    transactionToDelete.value = null;
  }
}

function cancelTransactionDelete() {
  confirmTransactionDeleteVisible.value = false;
  transactionToDelete.value = null;
}

const deleteTransaction = async (transactionId: string) => {
  try {
    await api.delete(`/transaction/${transactionId}`);
    result.value = result.value.filter((transaction) => transaction.id !== transactionId);
    filteredTransactions.value = filteredTransactions.value.filter((transaction) => transaction.id !== transactionId);
  } catch (error) {
    console.error('Fehler beim Löschen der Transaktion:', error);
  }
};

function openEditModal(transaction: TransactionData) {
  selectedTransaction.value = transaction;
  popupVisible.value = true;
}

async function handleUpdate() {
  popupVisible.value = false;
  selectedTransaction.value = null;
  window.location.reload();
}

const onSubmitFilterQuery = async () => {
  if (!queryString.value) {
    filteredTransactions.value = await loadTransactions();

    return;
  }

  const response = await api.get<TransactionData[]>(`/transaction/filtersearch?${getFilterQueryString()}`);
  filteredTransactions.value = response.data;
};

function getFilterQueryString(): string {
  const filterMap: Record<string, () => string> = {
    Beschreibung: () => `description=${queryString.value}`,
    Datum: () => `transactionDate=${queryString.value ? new Date(queryString.value).getTime() : ''}`,
    Betrag: () => `amount=${queryString.value ? parseFloat(queryString.value) : ''}`,
  };
  return filterMap[filterTypeString.value]?.() || '';
}
</script>

<style scoped>
.data-wrapper {
  flex: 1 1 calc(50% - 1rem);
  min-width: 200px;
  min-height: 40vh;
  padding: 0.5rem;
  background-color: #ffffff;
  border-radius: 10px;
  box-shadow: 0 4px 10px rgba(0, 0, 0, 0.1);
}

.no-items-hint-wrapper p {
  text-align: center;
  font-size: 1.2rem;
  color: #000000;
}

.time-input-wrapper {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-evenly;
  align-items: center;
  margin: 1rem;

  .submit-button-wrapper {
    padding-top: 1rem;

    button {
      height: 2rem;
      font-size: small;
      padding: 0.5rem;
    }
  }

  select {
    margin-left: 1rem;
    font-size: medium;
  }
}

.transaction-actions-container {
  display: flex;
  flex-direction: column;
  padding: 1rem;

  .filter-input-container {
    flex-wrap: wrap;
    justify-content: space-between;
    margin-bottom: 1rem;
    padding-left: 1rem;

    select {
      max-width: 300px;
      margin-right: 1rem;
      padding: 0.5rem;
      font-size: medium;
      border-radius: 5px;
      border: 1px solid var(--capimate-green);
    }

    input {
      width: 100%;
      max-width: 300px;
      padding: 0.5rem;
      font-size: medium;
      border-radius: 5px;
      border: 1px solid var(--capimate-green);
    }

    button {
      margin-left: 0.5rem;
    }
  }

  label {
    display: flex;
    justify-content: center;
    font-size: large;
    font-weight: bold;
    margin-bottom: 1rem;
  }
}

.transaction-container {
  max-height: 40vh;
  overflow: auto;

  ul {
    list-style-type: none;
    padding: 0;
    margin: 0;
  }

  .transaction-item-container {
    display: flex;
    flex-wrap: wrap;
    justify-content: space-between;
    padding: 0.5rem;
    margin: 1rem;
    border: 1px dashed var(--capimate-green);
    border-radius: 10px;

    .transaction-data-item {
      flex: 1;
      margin-right: 1rem;
      align-self: center;
      font-size: medium;
    }

    .transaction-date {
      color: gray;
    }

    button {
      background-color: transparent;
      border: none;
      cursor: pointer;
      font-size: 0.8rem;
      color: gray;
    }
  }
}
</style>
