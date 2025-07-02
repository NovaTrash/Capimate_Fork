<template>
  <div
    class="uploader"
    @dragover.prevent="handleDragOver"
    @drop.prevent="handleDrop"
    @dragenter.prevent="handleDragEnter"
    @dragleave.prevent="handleDragLeave"
    :class="{ 'drag-over': isDragOver }"
  >
    <form @submit.prevent="uploadCSV" class="upload-form">
      <input type="file" ref="fileInput" @change="handleFile" accept=".csv" />
      <p>Oder zieh eine CSV-Datei hierher 📂</p>

      <button data-testid="csv_upload_button" type="submit" :disabled="!file">CSV hochladen</button>
    </form>

    <p v-if="message" :class="{ success: success, error: !success }">
      {{ message }}
    </p>

    <div v-if="preview.length > 0" class="preview">
      <h3>CSV Vorschau (erste 5 Zeilen):</h3>
      <table>
        <thead>
          <tr>
            <th v-for="(key, i) in Object.keys(preview[0])" :key="i">
              {{ key }}
            </th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="(row, rowIndex) in preview.slice(0, 5)" :key="rowIndex">
            <td v-for="(value, i) in row" :key="i">{{ value }}</td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue';
import Papa from 'papaparse';
import api from '@/services/api';

const file = ref<File | null>(null);
const message = ref<string | null>(null);
const success = ref<boolean>(false);
const preview = ref<Array<Record<string, string>>>([]);
const fileInput = ref<HTMLInputElement | null>(null);
const isDragOver = ref(false);

function handleFile(event: Event): void {
  const target = event.target as HTMLInputElement;
  if (target.files && target.files.length > 0) {
    setFile(target.files[0]);
  }
}

function handleDrop(event: DragEvent): void {
  const droppedFile = event.dataTransfer?.files?.[0];
  if (droppedFile) {
    setFile(droppedFile);
    if (fileInput.value) fileInput.value.value = '';
  }
}

function handleDragOver(event: DragEvent): void {
  isDragOver.value = true;
}

function handleDragEnter(event: DragEvent): void {
  isDragOver.value = true;
}

function handleDragLeave(event: DragEvent): void {
  isDragOver.value = false;
}

function setFile(selectedFile: File): void {
  if (selectedFile.type !== 'text/csv') {
    message.value = 'Bitte nur CSV-Dateien hochladen.';
    success.value = false;

    return;
  }

  file.value = selectedFile;
  parseCSVPreview(selectedFile);
}

function parseCSVPreview(selectedFile: File): void {
  Papa.parse<Record<string, string>>(selectedFile, {
    header: true,
    skipEmptyLines: true,
    complete(results) {
      preview.value = results.data;
    },
  });
}

async function uploadCSV(): Promise<void> {
  if (!file.value) {
    return;
  }

  try {
    // 1. CSV parsen
    const parsedData = await new Promise<Record<string, string>[]>((resolve, reject) => {
      Papa.parse(file.value as File, {
        header: true,
        skipEmptyLines: true,
        complete: (results) => resolve(results.data as Record<string, string>[]),
        error: (err) => reject(err),
      });
    });

    const transformedData = parsedData.map((row) => {
      return {
        amount: parseFloat(row.amount),
        transactionDate: new Date(row.transactionDate).getTime(),
        description: row.description,
      };
    });

    const accessToken = localStorage.getItem('accessToken');
    if (!accessToken) {
      throw new Error('Kein AccessToken gefunden.');
    }
    /*
    const res = await fetch('http://localhost:3000/csvupload', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${accessToken}`,
      },
      body: JSON.stringify(transformedData),
    });
*/
    const res = await api.post('/csvupload', JSON.stringify(transformedData));

    if (!res.status || res.status !== 201) {
      throw new Error('Fehler beim Hochladen.');
    }

    const data = await res.data;
    message.value = `Datei erfolgreich hochgeladen (${data.rows} Zeilen)`;
    success.value = true;
  } catch (error) {
    message.value = (error as Error).message;
    success.value = false;
  }
}
</script>

<style scoped>
.uploader {
  border: 2px dashed #ccc;
  height: 100%;
  text-align: center;
  border-radius: 8px;
  overflow: scroll;
  position: relative;
  transition: background-color 0.3s ease;
}

.upload-form {
  margin: 5px;
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
  align-items: center;
}

button {
  padding: 0.5rem 1rem;
  cursor: pointer;
}

.success {
  color: green;
}

.error {
  color: red;
}

.preview {
  margin-top: 1rem;
  overflow-y: auto;
  max-height: 250px;
}

table {
  width: 100%;
  border-collapse: collapse;
}

th,
td {
  border: 1px solid #ddd;
  padding: 0.5rem;
}

.uploader.drag-over {
  background-color: #f0f0f0; /* Dragover Zustand */
}
</style>
