import {
  ActionPanel,
  Action,
  Form,
  useNavigation,
  Detail,
  Icon,
  showToast,
  Toast,
} from '@raycast/api';
import { useState } from 'react';
import { generateText, Style, Unit } from './lib/generator';

export default function Command() {
  const [style, setStyle] = useState<Style>('classic');
  const [unit, setUnit] = useState<Unit>('paragraph');
  const [count, setCount] = useState<string>('3');
  const [customWords, setCustomWords] = useState<string>('');
  const { push } = useNavigation();

  function handleSubmit() {
    const countNum = parseInt(count, 10);

    if (isNaN(countNum) || countNum <= 0) {
      showToast({
        style: Toast.Style.Failure,
        title: 'Invalid Count',
        message: 'Please enter a valid positive number.',
      });
      return;
    }

    if (style === 'custom' && !customWords.trim()) {
      showToast({
        style: Toast.Style.Failure,
        title: 'Missing Custom Words',
        message: 'Please enter some words for the custom style.',
      });
      return;
    }

    const words = style === 'custom' ? customWords.trim().split(/\s+/) : undefined;
    const text = generateText(style, unit, countNum, words);

    push(<ResultView text={text} />);
  }

  return (
    <Form
      actions={
        <ActionPanel>
          <Action.SubmitForm title="Generate" onSubmit={handleSubmit} />
        </ActionPanel>
      }
    >
      <Form.Dropdown id="style" title="Style" value={style} onChange={(v) => setStyle(v as Style)}>
        <Form.Dropdown.Item value="classic" title="Classic Lorem Ipsum" icon={Icon.Text} />
        <Form.Dropdown.Item value="tech" title="Tech Jargon" icon={Icon.Terminal} />
        <Form.Dropdown.Item value="custom" title="Custom Words" icon={Icon.Pencil} />
      </Form.Dropdown>

      <Form.Dropdown id="unit" title="Unit" value={unit} onChange={(v) => setUnit(v as Unit)}>
        <Form.Dropdown.Item value="word" title="Words" />
        <Form.Dropdown.Item value="sentence" title="Sentences" />
        <Form.Dropdown.Item value="paragraph" title="Paragraphs" />
      </Form.Dropdown>

      <Form.TextField id="count" title="Count" value={count} onChange={setCount} placeholder="3" />

      {style === 'custom' && (
        <Form.TextArea
          id="customWords"
          title="Custom Words"
          value={customWords}
          onChange={setCustomWords}
          placeholder="Enter words separated by spaces..."
        />
      )}
    </Form>
  );
}

function ResultView({ text }: { text: string }) {
  return (
    <Detail
      markdown={text}
      actions={
        <ActionPanel>
          <Action.CopyToClipboard content={text} />
          <Action.Paste content={text} />
        </ActionPanel>
      }
    />
  );
}
