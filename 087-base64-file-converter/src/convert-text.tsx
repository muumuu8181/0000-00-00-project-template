import { Form, ActionPanel, Action } from '@raycast/api';
import { useState, useEffect } from 'react';
import { encodeText, decodeText, TextEncoding } from './utils/text-converter';

export default function Command() {
  const [input, setInput] = useState('');
  const [operation, setOperation] = useState('encode');
  const [format, setFormat] = useState<TextEncoding>(TextEncoding.Base64);
  const [output, setOutput] = useState('');
  const [error, setError] = useState<string | undefined>();

  useEffect(() => {
    try {
      setError(undefined);
      if (!input) {
        setOutput('');
        return;
      }

      let result = '';
      if (operation === 'encode') {
        result = encodeText(input, format);
      } else {
        result = decodeText(input, format);
      }
      setOutput(result);
    } catch (e) {
      // Don't clear output, just show error on the field
      if (e instanceof Error) {
        setError(e.message);
      } else {
        setError('Unknown error');
      }
    }
  }, [input, operation, format]);

  return (
    <Form
      actions={
        <ActionPanel>
          <Action.CopyToClipboard content={output} />
          <Action title="Clear Input" onAction={() => setInput('')} />
        </ActionPanel>
      }
    >
      <Form.TextArea
        id="input"
        title="Input"
        placeholder="Enter text to convert..."
        value={input}
        onChange={setInput}
      />
      <Form.Dropdown id="operation" title="Operation" value={operation} onChange={setOperation}>
        <Form.Dropdown.Item value="encode" title="Encode" />
        <Form.Dropdown.Item value="decode" title="Decode" />
      </Form.Dropdown>
      <Form.Dropdown id="format" title="Format" value={format} onChange={(v) => setFormat(v as TextEncoding)}>
        <Form.Dropdown.Item value={TextEncoding.Base64} title="Base64" />
        <Form.Dropdown.Item value={TextEncoding.Hex} title="Hex" />
        <Form.Dropdown.Item value={TextEncoding.URL} title="URL" />
      </Form.Dropdown>
      <Form.TextArea
        id="output"
        title="Output"
        value={output}
        placeholder="Result will appear here..."
        onChange={(newValue) => {
          // Allow manual edits or just ignore?
          // If we ignore, user can't type.
          // But we want it to be output.
          // Let's just update output state, but it will be overwritten if input changes.
          setOutput(newValue);
        }}
        error={error}
      />
    </Form>
  );
}
