export type LoremStyle = "classic" | "tech" | "custom";
export type LoremUnit = "words" | "sentences" | "paragraphs";

export interface LoremOptions {
  style: LoremStyle;
  unit: LoremUnit;
  count: number;
  customWords?: string[];
}

const CLASSIC_WORDS = [
  "lorem",
  "ipsum",
  "dolor",
  "sit",
  "amet",
  "consectetur",
  "adipiscing",
  "elit",
  "sed",
  "do",
  "eiusmod",
  "tempor",
  "incididunt",
  "ut",
  "labore",
  "et",
  "dolore",
  "magna",
  "aliqua",
  "ut",
  "enim",
  "ad",
  "minim",
  "veniam",
  "quis",
  "nostrud",
  "exercitation",
  "ullamco",
  "laboris",
  "nisi",
  "ut",
  "aliquip",
  "ex",
  "ea",
  "commodo",
  "consequat",
  "duis",
  "aute",
  "irure",
  "dolor",
  "in",
  "reprehenderit",
  "in",
  "voluptate",
  "velit",
  "esse",
  "cillum",
  "dolore",
  "eu",
  "fugiat",
  "nulla",
  "pariatur",
  "excepteur",
  "sint",
  "occaecat",
  "cupidatat",
  "non",
  "proident",
  "sunt",
  "in",
  "culpa",
  "qui",
  "officia",
  "deserunt",
  "mollit",
  "anim",
  "id",
  "est",
  "laborum",
];

const TECH_WORDS = [
  "api",
  "backend",
  "frontend",
  "fullstack",
  "devops",
  "cloud",
  "serverless",
  "docker",
  "kubernetes",
  "typescript",
  "javascript",
  "python",
  "rust",
  "go",
  "database",
  "sql",
  "nosql",
  "graph",
  "rest",
  "graphql",
  "grpc",
  "microservices",
  "agile",
  "scrum",
  "kanban",
  "ci/cd",
  "git",
  "github",
  "gitlab",
  "bitbucket",
  "aws",
  "azure",
  "gcp",
  "linux",
  "unix",
  "bash",
  "shell",
  "terminal",
  "vim",
  "vscode",
  "intellij",
  "debugger",
  "profiler",
  "memory",
  "cpu",
  "disk",
  "network",
  "http",
  "https",
  "tcp",
  "udp",
  "ip",
  "dns",
  "ssl",
  "tls",
  "encryption",
  "authentication",
  "authorization",
  "jwt",
  "oauth",
  "sso",
  "saas",
  "paas",
  "iaas",
];

function getRandomWord(words: string[]): string {
  return words[Math.floor(Math.random() * words.length)];
}

function capitalize(str: string): string {
  if (!str) return "";
  return str.charAt(0).toUpperCase() + str.slice(1);
}

function generateSentence(
  words: string[],
  minLength = 5,
  maxLength = 15,
): string {
  const length =
    Math.floor(Math.random() * (maxLength - minLength + 1)) + minLength;
  const sentenceWords: string[] = [];
  for (let i = 0; i < length; i++) {
    sentenceWords.push(getRandomWord(words));
  }
  return capitalize(sentenceWords.join(" ")) + ".";
}

function generateParagraph(
  words: string[],
  minSentences = 3,
  maxSentences = 7,
): string {
  const length =
    Math.floor(Math.random() * (maxSentences - minSentences + 1)) +
    minSentences;
  const sentences: string[] = [];
  for (let i = 0; i < length; i++) {
    sentences.push(generateSentence(words));
  }
  return sentences.join(" ");
}

export function generateLoremIpsum(options: LoremOptions): string {
  const { style, unit, count, customWords } = options;
  let wordList = CLASSIC_WORDS;

  if (style === "tech") {
    wordList = TECH_WORDS;
  } else if (style === "custom" && customWords && customWords.length > 0) {
    wordList = customWords;
  }

  if (count <= 0) {
    return "";
  }

  if (unit === "words") {
    const words: string[] = [];
    for (let i = 0; i < count; i++) {
      words.push(getRandomWord(wordList));
    }
    return words.join(" ");
  } else if (unit === "sentences") {
    const sentences: string[] = [];
    for (let i = 0; i < count; i++) {
      sentences.push(generateSentence(wordList));
    }
    return sentences.join(" ");
  } else if (unit === "paragraphs") {
    const paragraphs: string[] = [];
    for (let i = 0; i < count; i++) {
      paragraphs.push(generateParagraph(wordList));
    }
    return paragraphs.join("\n\n");
  }

  return "";
}
