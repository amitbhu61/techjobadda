import { useState, useRef } from 'react';
import { Link } from 'react-router-dom';
import { PDFDocument } from 'pdf-lib';

interface PageSelection {
  pageNum: number;
  selected: boolean;
}

export default function PdfSplitter() {
  const [pdfFile, setPdfFile] = useState<File | null>(null);
  const [pdfDoc, setPdfDoc] = useState<PDFDocument | null>(null);
  const [pages, setPages] = useState<PageSelection[]>([]);
  const [loading, setLoading] = useState(false);
  const [splitMode, setSplitMode] = useState<'select' | 'range' | 'each'>('select');
  const [rangeStart, setRangeStart] = useState(1);
  const [rangeEnd, setRangeEnd] = useState(1);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || file.type !== 'application/pdf') return;

    setLoading(true);
    try {
      const arrayBuffer = await file.arrayBuffer();
      const pdf = await PDFDocument.load(arrayBuffer);
      const pageCount = pdf.getPageCount();
      
      setPdfFile(file);
      setPdfDoc(pdf);
      setPages(Array.from({ length: pageCount }, (_, i) => ({
        pageNum: i + 1,
        selected: false
      })));
      setRangeEnd(pageCount);
    } catch (error) {
      console.error('Error loading PDF:', error);
      alert('Error loading PDF. Please try a different file.');
    } finally {
      setLoading(false);
    }
  };

  const togglePage = (pageNum: number) => {
    setPages(pages.map(p => 
      p.pageNum === pageNum ? { ...p, selected: !p.selected } : p
    ));
  };

  const selectAll = () => {
    setPages(pages.map(p => ({ ...p, selected: true })));
  };

  const deselectAll = () => {
    setPages(pages.map(p => ({ ...p, selected: false })));
  };

  const extractPages = async () => {
    if (!pdfDoc || !pdfFile) return;

    setLoading(true);
    try {
      const originalBytes = await pdfFile.arrayBuffer();
      const originalPdf = await PDFDocument.load(originalBytes);

      if (splitMode === 'each') {
        // Extract each page as separate PDF
        for (let i = 0; i < originalPdf.getPageCount(); i++) {
          const newPdf = await PDFDocument.create();
          const [page] = await newPdf.copyPages(originalPdf, [i]);
          newPdf.addPage(page);
          
          const pdfBytes = await newPdf.save();
          const blob = new Blob([new Uint8Array(pdfBytes)], { type: 'application/pdf' });
          const url = URL.createObjectURL(blob);
          
          const a = document.createElement('a');
          a.href = url;
          a.download = `page_${i + 1}.pdf`;
          a.click();
          URL.revokeObjectURL(url);
        }
      } else {
        // Extract selected pages or range
        const pagesToExtract = splitMode === 'select'
          ? pages.filter(p => p.selected).map(p => p.pageNum - 1)
          : Array.from({ length: rangeEnd - rangeStart + 1 }, (_, i) => rangeStart - 1 + i);

        if (pagesToExtract.length === 0) {
          alert('Please select at least one page');
          return;
        }

        const newPdf = await PDFDocument.create();
        const copiedPages = await newPdf.copyPages(originalPdf, pagesToExtract);
        copiedPages.forEach(page => newPdf.addPage(page));

        const pdfBytes = await newPdf.save();
        const blob = new Blob([new Uint8Array(pdfBytes)], { type: 'application/pdf' });
        const url = URL.createObjectURL(blob);
        
        const a = document.createElement('a');
        a.href = url;
        a.download = 'extracted_pages.pdf';
        a.click();
        URL.revokeObjectURL(url);
      }
    } catch (error) {
      console.error('Error splitting PDF:', error);
      alert('Error splitting PDF. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const selectedCount = pages.filter(p => p.selected).length;

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 py-6 sm:py-8 px-3 sm:px-4">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <Link to="/tools" className="inline-flex items-center text-gray-600 hover:text-gray-900 mb-4">
            <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
            </svg>
            Back to Tools
          </Link>
          <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 mb-2">PDF Splitter</h1>
          <p className="text-gray-600">Extract specific pages from your PDF document</p>
        </div>

        {!pdfFile ? (
          /* Upload Area */
          <div 
            className="bg-white rounded-2xl shadow-lg p-6 sm:p-12 border-2 border-dashed border-gray-300 hover:border-orange-400 transition-colors cursor-pointer text-center"
            onClick={() => fileInputRef.current?.click()}
          >
            <div className="w-20 h-20 bg-orange-100 rounded-full flex items-center justify-center mx-auto mb-6">
              <svg className="w-10 h-10 text-orange-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
              </svg>
            </div>
            <h3 className="text-lg sm:text-xl font-semibold text-gray-900 mb-2">Upload PDF to Split</h3>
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
                  <p className="text-sm text-gray-500">{pages.length} pages</p>
                </div>
              </div>
              <button
                onClick={() => {
                  setPdfFile(null);
                  setPdfDoc(null);
                  setPages([]);
                }}
                className="text-red-600 hover:text-red-700 font-medium"
              >
                Remove
              </button>
            </div>

            {/* Split Mode Tabs */}
            <div className="bg-white rounded-xl shadow p-2 flex gap-2 overflow-x-auto">
              {[
                { id: 'select', label: 'Select Pages' },
                { id: 'range', label: 'Page Range' },
                { id: 'each', label: 'Split Each Page' }
              ].map(mode => (
                <button
                  key={mode.id}
                  onClick={() => setSplitMode(mode.id as typeof splitMode)}
                  className={`flex-1 min-w-[120px] py-3 px-4 rounded-lg font-medium transition-colors whitespace-nowrap ${
                    splitMode === mode.id
                      ? 'bg-orange-600 text-white'
                      : 'text-gray-600 hover:bg-gray-100'
                  }`}
                >
                  {mode.label}
                </button>
              ))}
            </div>

            {/* Mode Content */}
            {splitMode === 'select' && (
              <div className="bg-white rounded-xl shadow-lg p-6">
                <div className="flex justify-between items-center mb-4">
                  <span className="font-medium text-gray-700">
                    {selectedCount} of {pages.length} pages selected
                  </span>
                  <div className="flex gap-2">
                    <button onClick={selectAll} className="text-orange-600 hover:text-orange-700 text-sm font-medium">
                      Select All
                    </button>
                    <span className="text-gray-300">|</span>
                    <button onClick={deselectAll} className="text-gray-600 hover:text-gray-700 text-sm font-medium">
                      Deselect All
                    </button>
                  </div>
                </div>
                <div className="grid grid-cols-4 sm:grid-cols-6 md:grid-cols-8 lg:grid-cols-10 gap-2">
                  {pages.map(page => (
                    <button
                      key={page.pageNum}
                      onClick={() => togglePage(page.pageNum)}
                      className={`aspect-[3/4] rounded-lg border-2 flex items-center justify-center font-medium transition-all ${
                        page.selected
                          ? 'border-orange-500 bg-orange-50 text-orange-700'
                          : 'border-gray-200 hover:border-gray-300 text-gray-600'
                      }`}
                    >
                      {page.pageNum}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {splitMode === 'range' && (
              <div className="bg-white rounded-xl shadow-lg p-6">
                <div className="flex flex-col sm:flex-row items-center gap-4 justify-center">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">From Page</label>
                    <input
                      type="number"
                      min={1}
                      max={pages.length}
                      value={rangeStart}
                      onChange={e => setRangeStart(Math.max(1, Math.min(pages.length, parseInt(e.target.value) || 1)))}
                      className="w-20 sm:w-24 px-3 sm:px-4 py-2 border rounded-lg text-center text-base sm:text-lg"
                    />
                  </div>
                  <span className="text-gray-400 mt-6">to</span>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">To Page</label>
                    <input
                      type="number"
                      min={rangeStart}
                      max={pages.length}
                      value={rangeEnd}
                      onChange={e => setRangeEnd(Math.max(rangeStart, Math.min(pages.length, parseInt(e.target.value) || 1)))}
                      className="w-20 sm:w-24 px-3 sm:px-4 py-2 border rounded-lg text-center text-base sm:text-lg"
                    />
                  </div>
                </div>
                <p className="text-center text-gray-500 mt-4">
                  {rangeEnd - rangeStart + 1} page(s) will be extracted
                </p>
              </div>
            )}

            {splitMode === 'each' && (
              <div className="bg-white rounded-xl shadow-lg p-6 text-center">
                <div className="w-16 h-16 bg-orange-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <svg className="w-8 h-8 text-orange-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7v8a2 2 0 002 2h6M8 7V5a2 2 0 012-2h4.586a1 1 0 01.707.293l4.414 4.414a1 1 0 01.293.707V15a2 2 0 01-2 2h-2M8 7H6a2 2 0 00-2 2v10a2 2 0 002 2h8a2 2 0 002-2v-2" />
                  </svg>
                </div>
                <h3 className="text-lg font-semibold text-gray-900 mb-2">Split Every Page</h3>
                <p className="text-gray-600">
                  Each page will be saved as a separate PDF file ({pages.length} files)
                </p>
              </div>
            )}

            {/* Extract Button */}
            <button
              onClick={extractPages}
              disabled={loading || (splitMode === 'select' && selectedCount === 0)}
              className="w-full py-3 sm:py-4 bg-orange-600 text-white rounded-xl hover:bg-orange-700 transition-colors font-semibold text-base sm:text-lg shadow-lg disabled:opacity-50"
            >
              {loading ? (
                <span className="flex items-center justify-center gap-3">
                  <svg className="w-5 h-5 animate-spin" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"></path>
                  </svg>
                  Processing...
                </span>
              ) : splitMode === 'each' ? (
                `Split into ${pages.length} PDFs`
              ) : splitMode === 'range' ? (
                `Extract Pages ${rangeStart} - ${rangeEnd}`
              ) : (
                `Extract ${selectedCount} Page${selectedCount !== 1 ? 's' : ''}`
              )}
            </button>
          </div>
        )}

        {/* Instructions */}
        <div className="mt-8 bg-orange-50 rounded-xl p-6">
          <h3 className="font-semibold text-orange-900 mb-3">How to use:</h3>
          <ol className="list-decimal list-inside text-orange-800 space-y-2 text-sm">
            <li>Upload your PDF file</li>
            <li>Choose split mode: select pages, page range, or split each</li>
            <li>Select the pages you want to extract</li>
            <li>Click extract to download your new PDF</li>
          </ol>
        </div>
      </div>
    </div>
  );
}
