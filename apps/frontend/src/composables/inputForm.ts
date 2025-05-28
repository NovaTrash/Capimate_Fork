import { ref, Ref } from 'vue';

interface InputFormOptions<T> {
  requiredFields: Ref<any>[];
  onSubmit: () => Promise<T>;
  resetForm: () => void;
}

export function inputForm<T>({ requiredFields, onSubmit, resetForm }: InputFormOptions<T>) {
  const hiddenSubmitButton = ref(false);
  const submitMessage = ref('');

  async function handleSubmit() {
    if (!checkInputIsPresent()) {
      return;
    }

    try {
      hiddenSubmitButton.value = true;
      await onSubmit();
      submitMessage.value = '✅ Erfolgreich übertragen!';
    } catch (error) {
      console.error('Fehler beim Submit:', error);
      submitMessage.value = '❌ Übertragung fehlgeschlagen.';
    } finally {
      setTimeout(() => {
        submitMessage.value = '';
        hiddenSubmitButton.value = false;
        resetForm();
      }, 1000);
    }
  }

  function checkInputIsPresent(): boolean {
    return requiredFields.every((field) => field.value !== undefined && field.value !== '');
  }

  return {
    hiddenSubmitButton,
    submitMessage,
    handleSubmit,
  };
}
