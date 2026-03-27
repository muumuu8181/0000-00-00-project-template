import fs from 'fs';
import { Buffer } from 'buffer';

/**
 * Reads a file and returns its Base64 representation.
 * Throws error if file is larger than limit (default 50MB).
 */
export async function fileToBase64String(filePath: string, sizeLimitBytes: number = 50 * 1024 * 1024): Promise<string> {
  const stats = await fs.promises.stat(filePath);
  if (stats.size > sizeLimitBytes) {
    throw new Error(`File too large for memory conversion (max ${sizeLimitBytes / (1024 * 1024)}MB)`);
  }
  const buffer = await fs.promises.readFile(filePath);
  return buffer.toString('base64');
}

/**
 * Decodes a Base64 string and writes it to a file.
 */
export async function base64StringToFile(base64: string, outputPath: string): Promise<void> {
  const buffer = Buffer.from(base64, 'base64');
  await fs.promises.writeFile(outputPath, buffer);
}

/**
 * Streams a file, encodes it to Base64, and writes to an output file.
 * Handles large files by processing in chunks (multiples of 3 bytes).
 */
export async function streamFileToBase64File(inputPath: string, outputPath: string): Promise<void> {
  const input = fs.createReadStream(inputPath); // Binary read
  const output = fs.createWriteStream(outputPath, { encoding: 'utf8' });

  let remainder = Buffer.alloc(0);

  for await (const chunk of input) {
    // chunk is Buffer
    const buffer = Buffer.concat([remainder, chunk]);
    const length = buffer.length;
    const extra = length % 3;
    const toProcess = buffer.subarray(0, length - extra);
    remainder = buffer.subarray(length - extra);

    if (toProcess.length > 0) {
      // Write base64 string
      const canWrite = output.write(toProcess.toString('base64'));
      if (!canWrite) {
        await new Promise<void>((resolve) => output.once('drain', () => resolve()));
      }
    }
  }

  if (remainder.length > 0) {
    output.write(remainder.toString('base64'));
  }

  output.end();
}

/**
 * Streams a text file containing Base64, decodes it, and writes to an output file.
 * Handles large files by processing in chunks (multiples of 4 chars).
 * Strips whitespace to ensure correct chunk alignment.
 */
export async function streamBase64FileToFile(inputPath: string, outputPath: string): Promise<void> {
  const input = fs.createReadStream(inputPath, { encoding: 'utf8' });
  const output = fs.createWriteStream(outputPath); // Binary write

  let remainder = '';

  for await (const chunk of input) {
    // chunk is string
    // Strip whitespace to ensure we count valid base64 chars correctly
    const cleanChunk = chunk.replace(/\s/g, '');
    const text = remainder + cleanChunk;
    const length = text.length;
    const extra = length % 4;
    const toProcess = text.slice(0, length - extra);
    remainder = text.slice(length - extra);

    if (toProcess.length > 0) {
      const canWrite = output.write(Buffer.from(toProcess, 'base64'));
      if (!canWrite) {
                await new Promise<void>((resolve) => output.once('drain', () => resolve()));
      }
    }
  }

  if (remainder.length > 0) {
    output.write(Buffer.from(remainder, 'base64'));
  }

  output.end();
}
