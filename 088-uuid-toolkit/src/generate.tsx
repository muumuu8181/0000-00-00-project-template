import {
  Action,
  ActionPanel,
  Form,
  showToast,
  Toast,
  Clipboard,
} from "@raycast/api";
import { useState } from "react";
import { generateIds, formatOutput, IdType } from "./utils/generators";

type FormValues = {
  type: string;
  count: string;
  uppercase: boolean;
  noDashes: boolean;
  asArray: boolean;
  namespace: string;
  name: string;
  nanoidLength: string;
};

export default function Command() {
  const [idType, setIdType] = useState<string>("uuidv4");

  async function handleSubmit(values: FormValues) {
    const {
      count,
      uppercase,
      noDashes,
      asArray,
      namespace,
      name,
      nanoidLength,
    } = values;

    try {
      const numCount = parseInt(count, 10);
      if (isNaN(numCount) || numCount < 1) {
        throw new Error("Count must be a positive number");
      }

      let numNanoidLength = undefined;
      if (idType === "nanoid" && nanoidLength) {
        numNanoidLength = parseInt(nanoidLength, 10);
        if (isNaN(numNanoidLength) || numNanoidLength < 1) {
          throw new Error("NanoID length must be a positive number");
        }
      }

      const generatedIds = generateIds({
        type: idType as IdType,
        count: numCount,
        uppercase,
        noDashes: idType.startsWith("uuid") ? noDashes : false,
        namespace,
        name,
        nanoidLength: numNanoidLength,
      });

      const output = formatOutput(generatedIds, asArray);

      await Clipboard.copy(output);
      await showToast({
        style: Toast.Style.Success,
        title: "Copied to Clipboard",
        message: `${numCount} ID${numCount > 1 ? "s" : ""} generated`,
      });
    } catch (error) {
      await showToast({
        style: Toast.Style.Failure,
        title: "Error",
        message: error instanceof Error ? error.message : "Unknown error",
      });
    }
  }

  return (
    <Form
      actions={
        <ActionPanel>
          <Action.SubmitForm
            title="Generate and Copy"
            onSubmit={handleSubmit}
          />
        </ActionPanel>
      }
    >
      <Form.Dropdown
        id="type"
        title="Type"
        value={idType}
        onChange={setIdType}
        storeValue
      >
        <Form.Dropdown.Item value="uuidv4" title="UUID v4 (Random)" />
        <Form.Dropdown.Item value="uuidv1" title="UUID v1 (Timestamp)" />
        <Form.Dropdown.Item value="uuidv5" title="UUID v5 (Namespace)" />
        <Form.Dropdown.Item value="uuidv7" title="UUID v7 (Time-ordered)" />
        <Form.Dropdown.Item value="nanoid" title="NanoID" />
        <Form.Dropdown.Item value="cuid" title="CUID" />
      </Form.Dropdown>

      <Form.TextField
        id="count"
        title="Count"
        placeholder="1"
        defaultValue="1"
      />

      <Form.Checkbox
        id="uppercase"
        label="Uppercase"
        defaultValue={false}
        storeValue
      />

      {idType.startsWith("uuid") && (
        <Form.Checkbox
          id="noDashes"
          label="No Dashes"
          defaultValue={false}
          storeValue
        />
      )}

      <Form.Checkbox
        id="asArray"
        label="Format as Array"
        defaultValue={false}
        storeValue
      />

      {idType === "uuidv5" && (
        <>
          <Form.Separator />
          <Form.Description text="UUID v5 requires a Namespace (valid UUID) and a Name." />
          <Form.TextField
            id="namespace"
            title="Namespace (UUID)"
            placeholder="e.g. 6ba7b810-9dad-11d1-80b4-00c04fd430c8"
          />
          <Form.TextField
            id="name"
            title="Name"
            placeholder="e.g. example.com"
          />
        </>
      )}

      {idType === "nanoid" && (
        <>
          <Form.Separator />
          <Form.TextField
            id="nanoidLength"
            title="Length"
            placeholder="21"
            defaultValue="21"
          />
        </>
      )}
    </Form>
  );
}
