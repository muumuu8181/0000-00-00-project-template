import { showToast, Toast } from '@raycast/api';
import { SnippetForm } from './components/SnippetForm';
import { addSnippet } from './utils/storage';
import { SnippetFormValues } from './types';
import { v4 as uuidv4 } from 'uuid';

export default function CreateSnippet() {
  const handleSubmit = async (values: SnippetFormValues) => {
    try {
      const id = uuidv4();
      await addSnippet({
        ...values,
        id,
        createdAt: Date.now(),
        updatedAt: Date.now(),
      });
      await showToast({ style: Toast.Style.Success, title: 'Snippet Created' });
    } catch (error) {
      await showToast({ style: Toast.Style.Failure, title: 'Failed to create snippet' });
    }
  };

  return <SnippetForm onSubmit={handleSubmit} />;
}
