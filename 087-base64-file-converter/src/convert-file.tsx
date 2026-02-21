import { Form, ActionPanel, Action, showToast, Toast, Clipboard } from '@raycast/api';
import { useState } from 'react';
import path from 'path';
import { fileToBase64String, streamFileToBase64File, streamBase64FileToFile } from './utils/file-converter';

export default function Command() {
  const [inputFiles, setInputFiles] = useState<string[]>([]);
  const [destinationFolder, setDestinationFolder] = useState<string[]>([]);
  const [operation, setOperation] = useState('encode');
  const [copyToClipboard, setCopyToClipboard] = useState(true);
  const [isLoading, setIsLoading] = useState(false);

  async function handleSubmit() {
    if (inputFiles.length === 0) {
      await showToast(Toast.Style.Failure, 'Please select an input file');
      return;
    }

    const inputFile = inputFiles[0];

    if (operation === 'encode' && copyToClipboard) {
      setIsLoading(true);
      try {
        // Try memory conversion first for clipboard
        const base64 = await fileToBase64String(inputFile);
        await Clipboard.copy(base64);
        await showToast(Toast.Style.Success, 'Copied to Clipboard');
      } catch (e) {
        if (e instanceof Error) {
          await showToast(Toast.Style.Failure, 'Failed to copy', e.message);
        } else {
          await showToast(Toast.Style.Failure, 'Failed to copy', String(e));
        }
      } finally {
        setIsLoading(false);
      }
      return;
    }

    // File to File
    if (destinationFolder.length === 0) {
      await showToast(Toast.Style.Failure, 'Please select a destination folder');
      return;
    }

    const destDir = destinationFolder[0];
    const originalName = path.basename(inputFile);
    let destPath = '';

    setIsLoading(true);
    try {
      if (operation === 'encode') {
        destPath = path.join(destDir, `${originalName}.b64.txt`);
        await streamFileToBase64File(inputFile, destPath);
        await showToast(Toast.Style.Success, 'Encoded to file', destPath);
      } else {
        // Decode
        // Try to strip .b64 or .txt if present
        let newName = originalName
          .replace(/\.b64\.txt$/, '')
          .replace(/\.b64$/, '')
          .replace(/\.txt$/, '');
        if (newName === originalName) {
          newName = `decoded-${originalName}`;
        }
        destPath = path.join(destDir, newName);
        await streamBase64FileToFile(inputFile, destPath);
        await showToast(Toast.Style.Success, 'Decoded to file', destPath);
      }
    } catch (e) {
      if (e instanceof Error) {
        await showToast(Toast.Style.Failure, 'Conversion failed', e.message);
      } else {
        await showToast(Toast.Style.Failure, 'Conversion failed', String(e));
      }
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <Form
      isLoading={isLoading}
      actions={
        <ActionPanel>
          <Action.SubmitForm title="Convert" onSubmit={handleSubmit} />
        </ActionPanel>
      }
    >
      <Form.Dropdown id="operation" title="Operation" value={operation} onChange={setOperation}>
        <Form.Dropdown.Item value="encode" title="Encode (File to Base64)" />
        <Form.Dropdown.Item value="decode" title="Decode (Base64 File to File)" />
      </Form.Dropdown>

      <Form.FilePicker
        id="inputFiles"
        title="Input File"
        allowMultipleSelection={false}
        value={inputFiles}
        onChange={setInputFiles}
      />

      {operation === 'encode' && (
        <Form.Checkbox
          id="copyToClipboard"
          label="Copy to Clipboard"
          value={copyToClipboard}
          onChange={setCopyToClipboard}
        />
      )}

      {(!copyToClipboard || operation === 'decode') && (
        <Form.FilePicker
          id="destinationFolder"
          title="Destination Folder"
          allowMultipleSelection={false}
          canChooseDirectories={true}
          canChooseFiles={false}
          value={destinationFolder}
          onChange={setDestinationFolder}
        />
      )}
    </Form>
  );
}
