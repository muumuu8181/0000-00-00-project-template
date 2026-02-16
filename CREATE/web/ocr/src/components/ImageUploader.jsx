import React, { useCallback } from 'react';
import { useDropzone } from 'react-dropzone';

const ImageUploader = ({ onUpload, isProcessing }) => {
  const onDrop = useCallback((acceptedFiles) => {
    if (acceptedFiles.length > 0) {
      onUpload(acceptedFiles[0]);
    }
  }, [onUpload]);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'image/*': ['.jpeg', '.png', '.jpg', '.bmp', '.webp'],
      'application/pdf': ['.pdf']
    },
    multiple: false,
    disabled: isProcessing
  });

  return (
    <div
      {...getRootProps()}
      className={`dropzone ${isDragActive ? 'active' : ''} ${isProcessing ? 'disabled' : ''}`}
      style={{
        border: '2px dashed #cccccc',
        borderRadius: '10px',
        padding: '40px',
        textAlign: 'center',
        cursor: isProcessing ? 'not-allowed' : 'pointer',
        backgroundColor: isDragActive ? '#eef' : '#fafafa',
        transition: 'all 0.3s ease'
      }}
    >
      <input {...getInputProps()} />
      {isProcessing ? (
        <p>処理中...お待ちください</p>
      ) : isDragActive ? (
        <p>ファイルをここにドロップ...</p>
      ) : (
        <div>
          <p>ここに画像またはPDFをドラッグ＆ドロップ</p>
          <p style={{ fontSize: '0.8em', color: '#666' }}>またはクリックしてファイルを選択</p>
          <p style={{ fontSize: '0.8em', color: '#888' }}>(対応形式: JPG, PNG, PDF)</p>
        </div>
      )}
    </div>
  );
};

export default ImageUploader;
