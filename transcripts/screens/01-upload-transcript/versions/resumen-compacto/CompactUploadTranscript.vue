<template>
  <div>
    <div
      v-if="isUploading"
      class="tce-border-2 tce-h-64 tce-border-dashed tce-border-gray-400 tce-rounded-lg tce-p-10 tce-text-center
        tce-cursor-pointer tce-transition-all tce-duration-300 tce-mb-6 tce-flex tce-flex-col tce-items-center
        tce-justify-center"
    >
      <div class="tce-animate-spin tce-h-12 tce-w-12 tce-border-b-4 tce-border-blue-500 tce-mb-4" />
      <span class="tce-text-gray-800 tce-font-medium tce-mb-4">Uploading...</span>
      <button
        type="button"
        class="tce-text-blue-500 tce-font-bold tce-text-sm"
        @click="cancelUpload"
      >
        Cancel
      </button>
    </div>

    <slot v-if="!fileId && !isUploading" :upload-file="uploadFile">
      <div
        class="tce-border-2 tce-h-64 tce-border-dashed tce-border-gray-400 tce-rounded-lg tce-p-10 tce-text-center
          tce-cursor-pointer tce-transition-all tce-duration-300 tce-mb-6 hover:tce-bg-gray-50
          hover:tce-border-gray-200 tce-flex tce-flex-col tce-items-center tce-justify-center"
        :class="{ 'tce-bg-gray-200 tce-border-gray-500': isDragging }"
        @dragover.prevent="handleDragOver"
        @dragleave.prevent="handleDragLeave"
        @drop.prevent="handleDrop"
      >
        <i class="fas fa-file-medical tce-text-gray-600 tce-text-2xl" />
        <div class="tce-text-gray-500">
          <span class="tce-font-medium">Drop</span> your document here, or
          <span class="tce-text-blue-500 tce-cursor-pointer">
            <label for="uploadTranscript" class="tce-cursor-pointer tce-text-blue-500 tce-no-underline tce-font-bold">
              click to browse
            </label>
            <input
              id="uploadTranscript"
              type="file"
              accept="image/png, image/jpeg, application/pdf"
              data-testid="upload-input"
              @change="uploadFile"
            >
          </span>
        </div>
        <div class="tce-text-gray-400">{{ uploadHelperText }}</div>
      </div>
    </slot>

    <div v-if="fileModel && fileId && !isUploading" class="compact-summary tce-mb-4 tce-mt-4">
      <div
        class="compact-file tce-bg-white tce-border tce-border-gray-200 tce-rounded-lg tce-p-3
          tce-flex tce-items-center tce-gap-3 tce-h-14 tce-shadow-sm"
      >
        <i v-if="/pdf/.test(fileModel.type)" class="far fa-file-alt tce-text-gray-500 tce-text-lg" />
        <i
          v-else-if="/image|png|jpg|jpeg|gif|svg/.test(fileModel.type)"
          class="far fa-file-image tce-text-gray-500 tce-text-lg"
        />
        <span
          class="compact-file-name tce-text-sm tce-text-gray-800"
          :title="getFileName()"
        >{{ getFileName() }}</span>
      </div>

      <div class="compact-selects">
        <SelectList
          class="compact-select"
          data-testid="transcriptStatus"
          :options="statusOptions"
          :value-selected="value.transcriptStatus || ''"
          placeholder="Select status"
          @update:modelValue="$set(value, 'transcriptStatus', $event)"
        />
        <SelectList
          v-model="documentType"
          class="compact-select"
          data-testid="seeModel"
          :options="options"
          :value-selected="selectValue"
          :disabled="isProspectTranscriptType"
          placeholder="Select a type"
          empty-text="No Options Available"
          @update:modelValue="selectDocumentType"
        />
      </div>

      <div class="compact-actions">
        <button
          v-if="showPreviewToggle"
          type="button"
          data-testid="previewButton"
          :class="previewButtonClasses"
          :title="showPreview ? 'Hide Document' : 'View Document'"
          @click="toogleDocument"
        >
          <i :class="previewButtonIconClasses" />
        </button>
        <button
          type="button"
          data-testid="removeButton"
          class="tce-px-5 tce-bg-white tce-border tce-border-gray-200 tce-rounded-lg tce-h-14
            tce-flex tce-items-center tce-justify-center tce-text-red-500 tce-shadow-sm
            hover:tce-bg-red-50 hover:tce-border-red-200 hover:tce-text-red-600 hover:tce-shadow-md"
          title="Remove file"
          @click="removeFile"
        >
          <i class="fas fa-trash-alt" />
        </button>
      </div>
    </div>
  </div>
</template>

<script>
import UploadTranscript from '@plg/screens/UploadTranscript/uploadTranscript.vue';

const statusOptions = [
  { value: 'Official', label: 'Official' },
  { value: 'Unofficial', label: 'Unofficial' },
];

export default {
  name: 'CompactUploadTranscript',
  extends: UploadTranscript,
  data: () => ({ statusOptions }),
  methods: {
    removeFile() {
      UploadTranscript.methods.removeFile.call(this);
      this.$delete(this.value, 'transcriptStatus');
    },
  },
};
</script>

<style scoped>
input[type="file"] {
  display: none;
}

.compact-summary,
.compact-selects,
.compact-actions {
  display: flex;
  gap: .5rem;
}

.compact-summary {
  flex-wrap: wrap;
  align-items: center;
}

.compact-file {
  flex: 1 1 8rem;
  min-width: 0;
}

.compact-file-name {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.compact-selects {
  flex: 0 1 19rem;
  min-width: 0;
}

.compact-select {
  flex: 1 1 0;
  min-width: 0;
}

.compact-select :deep(.tce-w-80) {
  width: 100%;
  padding-inline: .65rem;
}

.compact-select :deep([role="menuitem"]) {
  text-decoration: none;
}
</style>
