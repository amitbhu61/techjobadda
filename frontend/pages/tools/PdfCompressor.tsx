import { useState, useRef } from 'react';
import { Link } from 'react-router-dom';
import { PDFDocument } from 'pdf-lib';
import * as pdfjsLib from 'pdfjs-dist';
import pdfjsWorker from 'pdfjs-dist/build/pdf.worker.min.mjs?url';

// Set worker from the package itself
pdfjsLib.GlobalWorkerOptions.workerSrc = pdfjsWorker;

export default function PdfCompressor() {
  const [pdfFile, setPdfFile] = useState<File | null>(null);
  const [originalSize, setOriginalSize] = useState(0);
  const [compressedSize, setCompressedSize] = useState(0);
  const [loading, setLoading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [quality, setQuality] = useState<'low' | 'medium' | 'high'>('medium');
  const [compressedBlob, setCompressedBlob] = useState<Blob | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const formatBytes = (bytes: number) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || file.type !== 'application/pdf') return;
    
    setPdfFile(file);
    setOriginalSize(file.size);
    setCompressedBlob(null);
    setCompressedSize(0);
  };

  // Get quality settings based on compression level
  const getQualitySettings = () => {
    switch (quality) {
      case 'low': // Maximum compression
        return { scale: 1.0, imageQuality: 0.4 };
      case 'medium': // Balanced
        return { scale: 1.2, imageQuality: 0.6 };
      case 'high': // Minimum compression, best quality
        return { scale: 1.5, imageQuality: 0.8 };
      default:
        return { scale: 1.2, imageQuality: 0.6 };
    }
  };

  const compressPdf = async () => {
    if (!pdfFile) return;

    setLoading(true);
    setProgress(0);

    try {
      const arrayBuffer = await pdfFile.arrayBuffer();
      
      // Load PDF with PDF.js for rendering
      const pdfDoc = await pdfjsLib.getDocument({ data: arrayBuffer }).promise;
      const numPages = pdfDoc.numPages;
      
      // Create new PDF with pdf-lib
      const newPdf = await PDFDocument.create();
      const { scale, imageQuality } = getQualitySettings();

      // Create canvas dynamically
      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d')!;

      for (let i = 1; i <= numPages; i++) {
        const page = await pdfDoc.getPage(i);
        const viewport = page.getViewport({ scale });
        
        // Set canvas size
        canvas.width = viewport.width;
        canvas.height = viewport.height;

        // Clear canvas with white background
        ctx.fillStyle = 'white';
        ctx.fillRect(0, 0, canvas.width, canvas.height);

        // Render page to canvas
        await page.render({
          canvasContext: ctx,
          viewport,
          // @ts-ignore - pdfjs types issue
          canvas: canvas
        }).promise;

        // Convert canvas to JPEG with compression
        const imageData = canvas.toDataURL('image/jpeg', imageQuality);
        const base64Data = imageData.split(',')[1];
        const binaryString = atob(base64Data);
        const imageBytes = new Uint8Array(binaryString.length);
        for (let j = 0; j < binaryString.length; j++) {
          imageBytes[j] = binaryString.charCodeAt(j);
        }
        
        // Embed image in new PDF
        const jpgImage = await newPdf.embedJpg(imageBytes);
        
        // Get original page dimensions for proper sizing
        const originalViewport = page.getViewport({ scale: 1 });
        const pdfPage = newPdf.addPage([originalViewport.width, originalViewport.height]);
        
        // Draw image to fill entire page
        pdfPage.drawImage(jpgImage, {
          x: 0,
          y: 0,
          width: originalViewport.width,
          height: originalViewport.height
        });

        setProgress((i / numPages) * 100);
      }

      // Save compressed PDF
      const compressedBytes = await newPdf.save();
      const blob = new Blob([new Uint8Array(compressedBytes)], { type: 'application/pdf' });
      
      // Check if compression actually reduced size
      if (blob.size >= pdfFile.size) {
        // Compression increased size - PDF is already optimized
        // Return original file instead
        const originalBlob = new Blob([arrayBuffer], { type: 'application/pdf' });
        setCompressedBlob(originalBlob);
        setCompressedSize(pdfFile.size);
        alert('This PDF is already well-optimized. The image-based compression would increase file size, so the original file is preserved. This typically happens with text-heavy PDFs that have minimal images.');
      } else {
        setCompressedBlob(blob);
        setCompressedSize(blob.size);
      }
    } catch (error) {
      console.error('Error compressing PDF:', error);
      alert('Error compressing PDF. The file may be corrupted or encrypted.');
    } finally {
      setLoading(false);
      setProgress(0);
    }
  };

  const downloadCompressed = () => {
    if (!compressedBlob) return;
    
    const url = URL.createObjectURL(compressedBlob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `compressed_${pdfFile?.name || 'document.pdf'}`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const reduction = originalSize > 0 && compressedSize > 0 
    ? Math.round((1 - compressedSize / originalSize) * 100) 
    : 0;

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 py-6 sm:py-8 px-3 sm:px-4">
      <div className="max-w-2xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <Link to="/tools" className="inline-flex items-center text-gray-600 hover:text-gray-900 mb-4">
            <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
            </svg>
            Back to Tools
          </Link>
          <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 mb-2">PDF Compressor</h1>
          <p className="text-gray-600">Reduce the file size of your PDF documents</p>
        </div>

        {!pdfFile ? (
          /* Upload Area */
          <div 
            className="bg-white rounded-2xl shadow-lg p-6 sm:p-12 border-2 border-dashed border-gray-300 hover:border-purple-400 transition-colors cursor-pointer text-center"
            onClick={() => fileInputRef.current?.click()}
          >
            <div className="w-20 h-20 bg-purple-100 rounded-full flex items-center justify-center mx-auto mb-6">
              <svg className="w-10 h-10 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
              </svg>
            </div>
            <h3 className="text-lg sm:text-xl font-semibold text-gray-900 mb-2">Upload PDF to Compress</h3>
            <p className="text-gray-500">Click or drag and drop your PDF file here</p>
            <input
              ref={fileInputRef}
              type="file"
              accept=".pdf"
              onChange={handleFileUpload}
              className="hidden"
            />
          </div>
        ) : (
          <div className="space-y-6">
            {/* File Info */}
            <div className="bg-white rounded-xl shadow p-4 sm:p-6">
              <div className="flex items-center gap-4 mb-4">
                <div className="w-12 h-12 bg-red-100 rounded-lg flex items-center justify-center">
                  <svg className="w-6 h-6 text-red-600" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8l-6-6z" />
                  </svg>
                </div>
                <div className="flex-1">
                  <p className="font-medium text-gray-900 truncate">{pdfFile.name}</p>
                  <p className="text-sm text-gray-500">Original size: {formatBytes(originalSize)}</p>
                </div>
                <button
                  onClick={() => {
                    setPdfFile(null);
                    setCompressedBlob(null);
                    setOriginalSize(0);
                    setCompressedSize(0);
                  }}
                  className="text-red-600 hover:text-red-700"
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>
            </div>

            {/* Quality Selection */}
            <div className="bg-white rounded-xl shadow p-4 sm:p-6">
              <h3 className="font-semibold text-gray-900 mb-4">Compression Level</h3>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {[
                  { id: 'low', label: 'Maximum', desc: 'Smallest size', reduction: '50-70%', icon: '🔥' },
                  { id: 'medium', label: 'Balanced', desc: 'Good quality', reduction: '30-50%', icon: '⚖️' },
                  { id: 'high', label: 'Minimum', desc: 'Best quality', reduction: '15-30%', icon: '✨' }
                ].map(option => (
                  <button
                    key={option.id}
                    onClick={() => setQuality(option.id as typeof quality)}
                    disabled={loading}
                    className={`p-4 rounded-xl border-2 text-left transition-all ${
                      quality === option.id
                        ? 'border-purple-500 bg-purple-50'
                        : 'border-gray-200 hover:border-gray-300'
                    } ${loading ? 'opacity-50 cursor-not-allowed' : ''}`}
                  >
                    <span className="text-2xl mb-2 block">{option.icon}</span>
                    <p className="font-medium text-gray-900 text-sm">{option.label}</p>
                    <p className="text-xs text-gray-500">{option.desc}</p>
                    <p className="text-xs text-purple-600 font-medium mt-1">~{option.reduction}</p>
                  </button>
                ))}
              </div>
            </div>

            {/* Compress Button */}
            {!compressedBlob && (
              <button
                onClick={compressPdf}
                disabled={loading}
                className="w-full py-3 sm:py-4 bg-purple-600 text-white rounded-xl hover:bg-purple-700 transition-colors font-semibold text-base sm:text-lg shadow-lg disabled:opacity-50"
              >
                {loading ? (
                  <span className="flex flex-col items-center justify-center gap-2">
                    <span className="flex items-center gap-3">
                      <svg className="w-5 h-5 animate-spin" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"></path>
                      </svg>
                      Compressing... {Math.round(progress)}%
                    </span>
                    <div className="w-full bg-purple-400 rounded-full h-2 mt-2">
                      <div 
                        className="bg-white h-2 rounded-full transition-all duration-300" 
                        style={{ width: `${progress}%` }}
                      ></div>
                    </div>
                  </span>
                ) : (
                  'Compress PDF'
                )}
              </button>
            )}

            {/* Results */}
            {compressedBlob && (
              <div className="bg-white rounded-xl shadow-lg overflow-hidden">
                <div className={`p-6 text-white ${
                  reduction >= 30 
                    ? 'bg-gradient-to-r from-green-500 to-emerald-600' 
                    : reduction >= 10 
                      ? 'bg-gradient-to-r from-purple-500 to-indigo-600'
                      : reduction > 0
                        ? 'bg-gradient-to-r from-orange-500 to-amber-500'
                        : 'bg-gradient-to-r from-blue-500 to-cyan-600'
                }`}>
                  <div className="text-center">
                    <div className="text-4xl sm:text-5xl font-bold mb-2">
                      {reduction > 0 ? `-${reduction}%` : '✓'}
                    </div>
                    <p className="opacity-90">
                      {reduction >= 30 
                        ? '🎉 Excellent compression!' 
                        : reduction >= 10 
                          ? '👍 Good compression'
                          : reduction > 0
                            ? 'PDF was already well optimized'
                            : '📄 Already Optimized - No compression needed'}
                    </p>
                  </div>
                </div>
                <div className="p-4 sm:p-6">
                  <div className="flex flex-col sm:flex-row justify-between items-center mb-6 gap-3 sm:gap-0">
                    <div className="text-center flex-1">
                      <p className="text-sm text-gray-500 mb-1">Original</p>
                      <p className="text-lg font-semibold text-gray-700">{formatBytes(originalSize)}</p>
                    </div>
                    <div className="px-2 sm:px-4 rotate-90 sm:rotate-0">
                      <svg className="w-8 h-8 text-purple-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 8l4 4m0 0l-4 4m4-4H3" />
                      </svg>
                    </div>
                    <div className="text-center flex-1">
                      <p className="text-sm text-gray-500 mb-1">Compressed</p>
                      <p className="text-lg font-semibold text-green-600">{formatBytes(compressedSize)}</p>
                    </div>
                  </div>
                  
                  {/* Savings highlight */}
                  {reduction > 0 && (
                    <div className="bg-green-50 border border-green-200 rounded-lg p-3 mb-4 text-center">
                      <p className="text-green-700 font-medium">
                        You saved {formatBytes(originalSize - compressedSize)}!
                      </p>
                    </div>
                  )}
                  <button
                    onClick={downloadCompressed}
                    className="w-full py-3 bg-green-600 text-white rounded-xl hover:bg-green-700 transition-colors font-semibold flex items-center justify-center gap-2"
                  >
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                    </svg>
                    Download Compressed PDF
                  </button>
                  <button
                    onClick={() => {
                      setCompressedBlob(null);
                      setCompressedSize(0);
                    }}
                    className="w-full mt-3 py-3 border-2 border-purple-600 text-purple-600 rounded-xl hover:bg-purple-50 transition-colors font-semibold flex items-center justify-center gap-2"
                  >
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6V4m0 2a2 2 0 100 4m0-4a2 2 0 110 4m-6 8a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4m6 6v10m6-2a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4" />
                    </svg>
                    Try Different Compression Level
                  </button>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Note */}
        <div className="mt-8 bg-purple-50 rounded-xl p-6">
          <h3 className="font-semibold text-purple-900 mb-3">💡 How it works:</h3>
          <ul className="text-purple-800 space-y-2 text-sm list-disc list-inside">
            <li><strong>Maximum:</strong> Best for sharing via email - smallest file size (50-70% reduction)</li>
            <li><strong>Balanced:</strong> Good for general use - quality and size balance (30-50% reduction)</li>
            <li><strong>Minimum:</strong> Best for printing - preserves quality (15-30% reduction)</li>
            <li>All processing happens securely in your browser</li>
          </ul>
        </div>

        {/* Warning for text-heavy PDFs */}
        <div className="mt-4 bg-amber-50 border border-amber-200 rounded-xl p-4">
          <div className="flex gap-3">
            <svg className="w-5 h-5 text-amber-600 flex-shrink-0 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
            </svg>
            <div>
              <p className="text-amber-800 text-sm font-medium">Note</p>
              <p className="text-amber-700 text-xs mt-1">
                This compressor converts PDF pages to optimized images for maximum compression. 
                Text won't be selectable in the compressed file. Best for image-heavy PDFs, scanned documents, or files for sharing/printing.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
