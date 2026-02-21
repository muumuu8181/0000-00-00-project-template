import { Form, ActionPanel, Action, Clipboard, showToast, Toast, showHUD } from '@raycast/api';
import { useState } from 'react';
import { generateIds, formatOutput, NAMESPACES, IDType } from './lib/generator';

interface FormValues {
  type: string;
  count: string;
  uppercase: boolean;
  noDashes: boolean;
  asArray: boolean;
  namespace?: string;
  name?: string;
}

export default function Command() {
  const [selectedType, setSelectedType] = useState<string>('uuid-v4');

  async function handleGenerate(values: FormValues, action: 'copy' | 'paste') {
    try {
      const count = parseInt(values.count, 10);
      if (isNaN(count) || count < 1) {
        throw new Error('Count must be a positive number');
      }

      const generated = generateIds({
        type: values.type as IDType,
        count,
        uppercase: values.uppercase,
        noDashes: values.noDashes,
        namespace: values.namespace,
        name: values.name,
      });

      const formatted = formatOutput(generated, values.asArray);

      if (action === 'copy') {
        await Clipboard.copy(formatted);
        await showHUD(`Copied ${count} ID${count !== 1 ? 's' : ''} to Clipboard`);
      } else {
        await Clipboard.paste(formatted);
        await showHUD(`Pasted ${count} ID${count !== 1 ? 's' : ''}`);
      }
    } catch (error) {
      await showToast({
        style: Toast.Style.Failure,
        title: 'Failed to generate',
        message: error instanceof Error ? error.message : String(error),
      });
    }
  }

  return (
    <Form
      actions={
        <ActionPanel>
          <Action.SubmitForm
            title="Copy to Clipboard"
            onSubmit={(values) => handleGenerate(values as FormValues, 'copy')}
          />
          <Action.SubmitForm
            title="Paste to Active App"
            onSubmit={(values) => handleGenerate(values as FormValues, 'paste')}
            shortcut={{ modifiers: ['cmd'], key: 'enter' }}
          />
        </ActionPanel>
      }
    >
      <Form.Dropdown id="type" title="Type" value={selectedType} onChange={setSelectedType}>
        <Form.Dropdown.Item value="uuid-v4" title="UUID v4 (Random)" />
        <Form.Dropdown.Item value="uuid-v1" title="UUID v1 (Time-based)" />
        <Form.Dropdown.Item value="uuid-v7" title="UUID v7 (Time-ordered)" />
        <Form.Dropdown.Item value="uuid-v5" title="UUID v5 (Namespace)" />
        <Form.Dropdown.Item value="nanoid" title="NanoID" />
        <Form.Dropdown.Item value="cuid" title="CUID" />
      </Form.Dropdown>

      <Form.TextField
        id="count"
        title="Count"
        defaultValue="1"
        placeholder="Number of IDs to generate"
      />

      <Form.Separator />

      <Form.Checkbox id="uppercase" label="Uppercase" defaultValue={false} />

      {selectedType.startsWith('uuid') && (
        <Form.Checkbox id="noDashes" label="No Dashes" defaultValue={false} />
      )}

      <Form.Checkbox id="asArray" label="Output as JSON Array" defaultValue={false} />

      {selectedType === 'uuid-v5' && (
        <>
          <Form.Separator />
          <Form.Description text="UUID v5 requires a Namespace and a Name." />
          <Form.Dropdown id="namespace" title="Namespace" defaultValue="URL">
            {Object.keys(NAMESPACES).map((ns) => (
              <Form.Dropdown.Item key={ns} value={ns} title={ns} />
            ))}
          </Form.Dropdown>
          <Form.TextField id="name" title="Name" placeholder="e.g. www.example.com" />
        </>
      )}
    </Form>
  );
}
