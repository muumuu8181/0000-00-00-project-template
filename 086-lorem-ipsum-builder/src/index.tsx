import {
  Form,
  ActionPanel,
  Action,
  showToast,
  Toast,
  Clipboard,
} from "@raycast/api";
import { useState } from "react";
import { generateLoremIpsum, LoremStyle, LoremUnit } from "./utils/lorem";

interface FormValues {
  style: string;
  unit: string;
  count: string;
  customWords?: string;
}

export default function Command() {
  const [style, setStyle] = useState<LoremStyle>("classic");

  function handleSubmit(values: FormValues) {
    const count = parseInt(values.count);
    if (isNaN(count) || count <= 0) {
      showToast({
        style: Toast.Style.Failure,
        title: "Invalid Count",
        message: "Please enter a positive number",
      });
      return;
    }

    const customWords = values.customWords
      ? values.customWords.split(/[\s,]+/).filter((w) => w.length > 0)
      : undefined;

    const text = generateLoremIpsum({
      style: values.style as LoremStyle,
      unit: values.unit as LoremUnit,
      count: count,
      customWords: customWords,
    });

    Clipboard.copy(text);
    showToast({
      style: Toast.Style.Success,
      title: "Generated & Copied",
      message: `${count} ${values.unit} generated`,
    });
  }

  return (
    <Form
      actions={
        <ActionPanel>
          <Action.SubmitForm title="Generate & Copy" onSubmit={handleSubmit} />
        </ActionPanel>
      }
    >
      <Form.Dropdown
        id="style"
        title="Style"
        value={style}
        onChange={(newValue) => setStyle(newValue as LoremStyle)}
      >
        <Form.Dropdown.Item value="classic" title="Classic Lorem Ipsum" />
        <Form.Dropdown.Item value="tech" title="Tech Jargon" />
        <Form.Dropdown.Item value="custom" title="Custom Words" />
      </Form.Dropdown>

      {style === "custom" && (
        <Form.TextArea
          id="customWords"
          title="Custom Words"
          placeholder="Enter words separated by spaces or commas"
        />
      )}

      <Form.Dropdown id="unit" title="Unit" defaultValue="paragraphs">
        <Form.Dropdown.Item value="words" title="Words" />
        <Form.Dropdown.Item value="sentences" title="Sentences" />
        <Form.Dropdown.Item value="paragraphs" title="Paragraphs" />
      </Form.Dropdown>

      <Form.TextField
        id="count"
        title="Count"
        placeholder="5"
        defaultValue="5"
      />
    </Form>
  );
}
