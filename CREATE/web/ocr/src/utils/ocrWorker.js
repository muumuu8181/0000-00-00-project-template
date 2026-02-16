import Tesseract from 'tesseract.js';

export async function recognizeText(image, language = 'eng', onProgress = () => {}) {
  try {
    const result = await Tesseract.recognize(
      image,
      language,
      {
        logger: m => {
            // console.log(m);
            if (m.status === 'recognizing text') {
                onProgress(m.progress);
            }
        }
      }
    );
    return result.data.text;
  } catch (error) {
    console.error("OCR Error:", error);
    throw error;
  }
}
