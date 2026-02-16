import React, { useState } from 'react';
import ImageUploader from './components/ImageUploader';
import ResultEditor from './components/ResultEditor';
import ExportTools from './components/ExportTools';
import { recognizeText } from './utils/ocrWorker';
import { convertPdfToImages } from './utils/pdfProcessor';
import './index.css';

const App = () => {
  const [text, setText] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [progress, setProgress] = useState(0);
  const [language, setLanguage] = useState('eng'); // Default to English for broader initial compatibility
  const [error, setError] = useState(null);

  const handleUpload = async (file) => {
    setIsProcessing(true);
    setProgress(0);
    setError(null);
    setText('');

    try {
      let images = [];
      if (file.type === 'application/pdf') {
        setProgress(5); // Initial progress for PDF loading
        images = await convertPdfToImages(file);
      } else {
        images = [URL.createObjectURL(file)];
      }

      let fullText = '';
      for (let i = 0; i < images.length; i++) {
        const image = images[i];
        // Calculate progress based on page count
        // 10% reserved for setup, 90% for processing
        const rangeStart = 10 + (i / images.length) * 90;
        const rangeEnd = 10 + ((i + 1) / images.length) * 90;

        const pageText = await recognizeText(image, language, (p) => {
            // p is 0 to 1
            const currentTotal = rangeStart + (p * (rangeEnd - rangeStart));
            setProgress(Math.round(currentTotal));
        });

        if (images.length > 1) {
            fullText += `--- Page ${i + 1} ---\n${pageText}\n\n`;
        } else {
            fullText += pageText;
        }
      }

      setText(fullText);
      setProgress(100);
    } catch (err) {
      console.error(err);
      setError(`処理中にエラーが発生しました: ${err.message || '不明なエラー'}`);
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="ocr-app-container">
      <header className="app-header">
        <h1>文字認識 (OCR) ツール</h1>
        <p>画像やPDFから文字を抽出・編集・保存できます</p>
      </header>

      <div className="controls-section">
        <label htmlFor="language-select">認識言語:</label>
        <select
          id="language-select"
          value={language}
          onChange={(e) => setLanguage(e.target.value)}
          disabled={isProcessing}
          className="language-select"
        >
          <option value="eng">英語 (English)</option>
          <option value="jpn">日本語 (Japanese)</option>
          <option value="chi_sim">中国語 (Simplified)</option>
          <option value="kor">韓国語 (Korean)</option>
          <option value="fra">フランス語 (French)</option>
          <option value="deu">ドイツ語 (German)</option>
          <option value="spa">スペイン語 (Spanish)</option>
        </select>
        <span className="hint">※ 言語に合わせたモデルがダウンロードされます</span>
      </div>

      <div className="upload-section">
        <ImageUploader onUpload={handleUpload} isProcessing={isProcessing} />
      </div>

      {isProcessing && (
        <div className="progress-container">
          <div className="progress-bar">
            <div className="progress-fill" style={{ width: `${progress}%` }}></div>
          </div>
          <span className="progress-text">{progress}% 完了</span>
        </div>
      )}

      {error && <div className="error-message">{error}</div>}

      <div className="result-section">
        <ResultEditor text={text} onChange={setText} />
        <ExportTools text={text} />
      </div>
    </div>
  );
};

export default App;
