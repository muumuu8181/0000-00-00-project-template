import { CLASSIC_WORDS, TECH_WORDS } from './dictionaries';

export type Style = 'classic' | 'tech' | 'custom';
export type Unit = 'word' | 'sentence' | 'paragraph';

function getRandomInt(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function getRandomWord(dictionary: string[]): string {
  if (dictionary.length === 0) return '';
  return dictionary[getRandomInt(0, dictionary.length - 1)];
}

export function generateWords(dictionary: string[], count: number): string {
  if (count <= 0 || dictionary.length === 0) return '';
  const words: string[] = [];
  for (let i = 0; i < count; i++) {
    words.push(getRandomWord(dictionary));
  }
  return words.join(' ');
}

export function generateSentences(dictionary: string[], count: number): string {
  if (count <= 0 || dictionary.length === 0) return '';
  const sentences: string[] = [];
  for (let i = 0; i < count; i++) {
    const wordCount = getRandomInt(8, 15);
    const words = generateWords(dictionary, wordCount);
    if (words.length > 0) {
      const sentence = words.charAt(0).toUpperCase() + words.slice(1) + '.';
      sentences.push(sentence);
    }
  }
  return sentences.join(' ');
}

export function generateParagraphs(dictionary: string[], count: number): string {
  if (count <= 0 || dictionary.length === 0) return '';
  const paragraphs: string[] = [];
  for (let i = 0; i < count; i++) {
    const sentenceCount = getRandomInt(3, 7);
    const paragraph = generateSentences(dictionary, sentenceCount);
    paragraphs.push(paragraph);
  }
  return paragraphs.join('\n\n');
}

export function generateText(
  style: Style,
  unit: Unit,
  count: number,
  customWords?: string[],
): string {
  let dictionary: string[] = [];

  switch (style) {
    case 'classic':
      dictionary = CLASSIC_WORDS;
      break;
    case 'tech':
      dictionary = TECH_WORDS;
      break;
    case 'custom':
      if (customWords && customWords.length > 0) {
        dictionary = customWords;
      } else {
        return '';
      }
      break;
    default:
      return '';
  }

  switch (unit) {
    case 'word':
      return generateWords(dictionary, count);
    case 'sentence':
      return generateSentences(dictionary, count);
    case 'paragraph':
      return generateParagraphs(dictionary, count);
    default:
      return '';
  }
}
