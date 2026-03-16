import { useState, useRef, useEffect } from 'react';
import { Link } from 'react-router-dom';
import * as pdfjsLib from 'pdfjs-dist';
import pdfjsWorker from 'pdfjs-dist/build/pdf.worker.min.mjs?url';

// Set worker from the package itself
pdfjsLib.GlobalWorkerOptions.workerSrc = pdfjsWorker;

interface ConvertedPage {
  pageNum: number;
  dataUrl: string;
  blob: Blob;
}

export default function PdfToImage() {
  const [pdfFile, setPdfFile] = useState<File | null>(null);
  const [totalPages, setTotalPages] = useState(0);
  const [convertedPages, setConvertedPages] = useState<ConvertedPage[]>([]);
  const [loading, setLoading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [quality, setQuality] = useState(2); // Scale factor
  const [format, setFormat] = useState<'png' | 'jpeg'>('png');
  const fileInputRef = useRef<HTMLInputElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || file.type !== 'application/pdf') return;
    
    setLoading(true);
    setConvertedPages([]);
    
    try {
      const arrayBuffer = await file.arrayBuffer();
      const pdf = await pdfjsLib.getDocument({ data: arrayBuffer }).promise;
      setTotalPages(pdf.numPages);
      setPdfFile(file);
    } catch (error) {
      console.error('Error loading PDF:', error);
      alert('Error loading PDF. Please try a different file.');
    } finally {
      setLoading(false);
    }
  };

  const convertToImages = async () => {
    if (!pdfFile) return;

    setLoading(true);
    setProgress(0);
    setConvertedPages([]);

    try {
      const arrayBuffer = await pdfFile.arrayBuffer();
      const pdf = await pdfjsLib.getDocument({ data: arrayBuffer }).promise;
      const pages: ConvertedPage[] = [];

      for (let i = 1; i <= pdf.numPages; i++) {
        const page = await pdf.getPage(i);
        const viewport = page.getViewport({ scale: quality });
        
        const canvas = canvasRef.current!;
        const ctx = canvas.getContext('2d')!;
        canvas.width = viewport.width;
        canvas.height = viewport.height;

        await page.render({
          canvasContext: ctx,
          viewport,
          // @ts-ignore - pdfjs-dist types issue
          canvas: canvas
        }).promise;

        const mimeType = format === 'png' ? 'image/png' : 'image/jpeg';
        const dataUrl = canvas.toDataURL(mimeType, 0.9);
        
        const response = await fetch(dataUrl);
        const blob = await response.blob();

        pages.push({
          pageNum: i,
          dataUrl,
          blob
        });

        setProgress((i / pdf.numPages) * 100);
      }

      setConvertedPages(pages);
    } catch (error) {
      console.error('Error converting PDF:', error);
      alert('Error converting PDF. Please try again.');
    } finally {
      setLoading(false);
      setProgress(0);
    }
  };

  const downloadImage = (page: ConvertedPage) => {
    const a = document.createElement('a');
    a.href = page.dataUrl;
    a.download = `page_${page.pageNum}.${format}`;
    a.click();
  };

  const downloadAll = () => {
    convertedPages.forEach((page, index) => {
      setTimeout(() => downloadImage(page), index * 200);
    });
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 py-6 sm:py-8 px-3 sm:px-4">
      <div className="max-w-4xl mx-auto">
        {/* Hidden canvas for rendering */}
        <canvas ref={canvasRef} style={{ display: 'none' }} />

        {/* Header */}
        <div className="mb-8">
          <Link to="/tools" className="inline-flex items-center text-gray-600 hover:text-gray-900 mb-4">
            <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
            </svg>
            Back to Tools
          </Link>
          <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 mb-2">PDF to Image</h1>
          <p className="text-gray-600">Convert PDF pages to high-quality images</p>
        </div>

        {!pdfFile ? (
          /* Upload Area */
          <div 
            className="bg-white rounded-2xl shadow-lg p-6 sm:p-12 border-2 border-dashed border-gray-300 hover:border-pink-400 transition-colors cursor-pointer text-center"
            onClick={() => fileInputRef.current?.click()}
          >
            <div className="w-20 h-20 bg-pink-100 rounded-full flex items-center justify-center mx-auto mb-6">
              <svg className="w-10 h-10 text-pink-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
            </div>
            <h3 className="text-lg sm:text-xl font-semibold text-gray-900 mb-2">Upload PDF</h3>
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
            <div className="bg-white rounded-xl shadow p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-0">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-red-100 rounded-lg flex items-center justify-center">
                  <svg className="w-6 h-6 text-red-600" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8l-6-6z" />
                  </svg>
                </div>
                <div>
                  <p className="font-medium text-gray-900">{pdfFile.name}</p>
                  <p className="text-sm text-gray-500">{totalPages} pages</p>
                </div>
              </div>
              <button
                onClick={() => {
                  setPdfFile(null);
                  setConvertedPages([]);
                  setTotalPages(0);
                }}
                className="text-red-600 hover:text-red-700 font-medium"
              >
                Remove
              </button>
            </div>

            {/* Options */}
            {convertedPages.length === 0 && (
              <div className="bg-white rounded-xl shadow p-4 sm:p-6">
                <h3 className="font-semibold text-gray-900 mb-4">Conversion Settings</h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-6">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Image Format</label>
                    <div className="flex gap-4">
                      {['png', 'jpeg'].map(f => (
                        <label key={f} className="flex items-center gap-2 cursor-pointer">
                          <input
                            type="radio"
                            name="format"
                            value={f}
                            checked={format === f}
                            onChange={e => setFormat(e.target.value as typeof format)}
                            className="w-4 h-4 text-pink-600"
                          />
                          <span className="text-gray-700 uppercase">{f}</span>
                        </label>
                      ))}
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Quality: {quality === 1 ? 'Normal' : quality === 2 ? 'High' : 'Ultra'}
                    </label>
                    <input
                      type="range"
                      min="1"
                      max="3"
                      step="1"
                      value={quality}
                      onChange={e => setQuality(parseInt(e.target.value))}
                      className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer"
                    />
                    <div className="flex justify-between text-xs text-gray-500 mt-1">
                      <span>Normal</span>
                      <span>High</span>
                      <span>Ultra</span>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Convert Button */}
            {convertedPages.length === 0 && (
              <button
                onClick={convertToImages}
                disabled={loading}
                className="w-full py-3 sm:py-4 bg-pink-600 text-white rounded-xl hover:bg-pink-700 transition-colors font-semibold text-base sm:text-lg shadow-lg disabled:opacity-50"
              >
                {loading ? (
                  <span className="flex items-center justify-center gap-3">
                    <svg className="w-5 h-5 animate-spin" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"></path>
                    </svg>
                    Converting... {Math.round(progress)}%
                  </span>
                ) : (
                  `Convert ${totalPages} Pages to ${format.toUpperCase()}`
                )}
              </button>
            )}

            {/* Results */}
            {convertedPages.length > 0 && (
              <div className="space-y-4">
                <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-3">
                  <h3 className="text-lg font-semibold text-gray-900">Converted Images</h3>
                  <button
                    onClick={downloadAll}
                    className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors font-medium flex items-center gap-2"
                  >
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                    </svg>
                    Download All
                  </button>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                  {convertedPages.map(page => (
                    <div key={page.pageNum} className="bg-white rounded-xl shadow overflow-hidden group">
                      <div className="relative aspect-[3/4] bg-gray-100">
                        <img
                          src={page.dataUrl}
                          alt={`Page ${page.pageNum}`}
                          className="w-full h-full object-contain"
                        />
                        <div className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-30 transition-all flex items-center justify-center">
                          <button
                            onClick={() => downloadImage(page)}
                            className="opacity-0 group-hover:opacity-100 px-4 py-2 bg-white rounded-lg font-medium shadow-lg transition-all transform scale-90 group-hover:scale-100"
                          >
                            Download
                          </button>
                        </div>
                      </div>
                      <div className="p-3 text-center border-t">
                        <span className="text-sm font-medium text-gray-700">Page {page.pageNum}</span>
                      </div>
                    </div>
                  ))}
                </div>
                
                {/* Convert Again */}
                <button
                  onClick={() => setConvertedPages([])}
                  className="w-full py-3 border-2 border-pink-600 text-pink-600 rounded-xl hover:bg-pink-50 transition-colors font-semibold"
                >
                  Convert Again with Different Settings
                </button>
              </div>
            )}
          </div>
        )}

        {/* Instructions */}
        <div className="mt-8 bg-pink-50 rounded-xl p-6">
          <h3 className="font-semibold text-pink-900 mb-3">How to use:</h3>
          <ol className="list-decimal list-inside text-pink-800 space-y-2 text-sm">
            <li>Upload your PDF file</li>
            <li>Choose image format (PNG or JPEG)</li>
            <li>Select quality level</li>
            <li>Click convert and download your images</li>
          </ol>
        </div>
      </div>
    </div>
  );
}
