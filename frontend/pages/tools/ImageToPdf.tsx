import { useState, useRef } from 'react';
import { Link } from 'react-router-dom';
import { PDFDocument } from 'pdf-lib';

interface ImageFile {
  id: string;
  file: File;
  preview: string;
  name: string;
}

export default function ImageToPdf() {
  const [images, setImages] = useState<ImageFile[]>([]);
  const [loading, setLoading] = useState(false);
  const [pageSize, setPageSize] = useState<'fit' | 'a4' | 'letter'>('a4');
  const [margin, setMargin] = useState(20);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files) return;

    const newImages: ImageFile[] = [];
    
    for (let i = 0; i < files.length; i++) {
      const file = files[i];
      if (!file.type.startsWith('image/')) continue;
      
      const preview = URL.createObjectURL(file);
      newImages.push({
        id: Date.now().toString() + i,
        file,
        preview,
        name: file.name
      });
    }

    setImages([...images, ...newImages]);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const removeImage = (id: string) => {
    const image = images.find(img => img.id === id);
    if (image) URL.revokeObjectURL(image.preview);
    setImages(images.filter(img => img.id !== id));
  };

  const moveUp = (index: number) => {
    if (index === 0) return;
    const newImages = [...images];
    [newImages[index - 1], newImages[index]] = [newImages[index], newImages[index - 1]];
    setImages(newImages);
  };

  const moveDown = (index: number) => {
    if (index === images.length - 1) return;
    const newImages = [...images];
    [newImages[index], newImages[index + 1]] = [newImages[index + 1], newImages[index]];
    setImages(newImages);
  };

  const getPageDimensions = () => {
    switch (pageSize) {
      case 'a4': return { width: 595, height: 842 };
      case 'letter': return { width: 612, height: 792 };
      default: return null;
    }
  };

  const convertToPdf = async () => {
    if (images.length === 0) return;

    setLoading(true);
    try {
      const pdf = await PDFDocument.create();

      for (const img of images) {
        const arrayBuffer = await img.file.arrayBuffer();
        const uint8Array = new Uint8Array(arrayBuffer);
        
        let image;
        if (img.file.type === 'image/jpeg' || img.file.type === 'image/jpg') {
          image = await pdf.embedJpg(uint8Array);
        } else if (img.file.type === 'image/png') {
          image = await pdf.embedPng(uint8Array);
        } else {
          // For other formats, convert to PNG via canvas
          const canvas = document.createElement('canvas');
          const ctx = canvas.getContext('2d')!;
          const imgEl = new Image();
          
          await new Promise<void>((resolve) => {
            imgEl.onload = () => {
              canvas.width = imgEl.width;
              canvas.height = imgEl.height;
              ctx.drawImage(imgEl, 0, 0);
              resolve();
            };
            imgEl.src = img.preview;
          });
          
          const pngData = canvas.toDataURL('image/png');
          const pngBytes = Uint8Array.from(atob(pngData.split(',')[1]), c => c.charCodeAt(0));
          image = await pdf.embedPng(pngBytes);
        }

        const pageDims = getPageDimensions();
        
        if (pageDims) {
          // Fixed page size
          const page = pdf.addPage([pageDims.width, pageDims.height]);
          const availableWidth = pageDims.width - margin * 2;
          const availableHeight = pageDims.height - margin * 2;
          
          const scale = Math.min(availableWidth / image.width, availableHeight / image.height);
          const scaledWidth = image.width * scale;
          const scaledHeight = image.height * scale;
          
          const x = (pageDims.width - scaledWidth) / 2;
          const y = (pageDims.height - scaledHeight) / 2;
          
          page.drawImage(image, { x, y, width: scaledWidth, height: scaledHeight });
        } else {
          // Fit to image
          const page = pdf.addPage([image.width, image.height]);
          page.drawImage(image, { x: 0, y: 0, width: image.width, height: image.height });
        }
      }

      const pdfBytes = await pdf.save();
      const blob = new Blob([new Uint8Array(pdfBytes)], { type: 'application/pdf' });
      const url = URL.createObjectURL(blob);
      
      const a = document.createElement('a');
      a.href = url;
      a.download = 'images_to_pdf.pdf';
      a.click();
      URL.revokeObjectURL(url);
    } catch (error) {
      console.error('Error creating PDF:', error);
      alert('Error creating PDF. Please try again.');
    } finally {
      setLoading(false);
    }
  };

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
          <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 mb-2">Image to PDF</h1>
          <p className="text-gray-600">Convert your images to PDF format</p>
        </div>

        {/* Upload Area */}
        <div 
          className="bg-white rounded-2xl shadow-lg p-6 sm:p-8 mb-6 border-2 border-dashed border-gray-300 hover:border-teal-400 transition-colors cursor-pointer text-center"
          onClick={() => fileInputRef.current?.click()}
        >
          <div className="w-16 h-16 bg-teal-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <svg className="w-8 h-8 text-teal-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
            </svg>
          </div>
          <h3 className="text-lg font-semibold text-gray-900 mb-2">Add Images</h3>
          <p className="text-gray-500 text-sm">Click or drag images here (JPG, PNG, WebP, GIF)</p>
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            multiple
            onChange={handleFileUpload}
            className="hidden"
          />
        </div>

        {/* Image List */}
        {images.length > 0 && (
          <>
            <div className="bg-white rounded-2xl shadow-lg overflow-hidden mb-6">
              <div className="p-4 border-b bg-gray-50 flex flex-col sm:flex-row sm:justify-between sm:items-center gap-2">
                <span className="font-medium text-gray-700">{images.length} image(s)</span>
                <button
                  onClick={() => {
                    images.forEach(img => URL.revokeObjectURL(img.preview));
                    setImages([]);
                  }}
                  className="text-red-600 hover:text-red-700 text-sm font-medium"
                >
                  Clear All
                </button>
              </div>
              <div className="divide-y max-h-96 overflow-y-auto">
                {images.map((img, index) => (
                  <div key={img.id} className="p-4 flex items-center gap-4 hover:bg-gray-50">
                    <div className="flex flex-col gap-1">
                      <button
                        onClick={() => moveUp(index)}
                        disabled={index === 0}
                        className="p-1 hover:bg-gray-200 rounded disabled:opacity-30"
                      >
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 15l7-7 7 7" />
                        </svg>
                      </button>
                      <button
                        onClick={() => moveDown(index)}
                        disabled={index === images.length - 1}
                        className="p-1 hover:bg-gray-200 rounded disabled:opacity-30"
                      >
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                        </svg>
                      </button>
                    </div>
                    <img
                      src={img.preview}
                      alt={img.name}
                      className="w-16 h-16 object-cover rounded-lg"
                    />
                    <div className="flex-1 min-w-0">
                      <p className="font-medium text-gray-900 truncate">{img.name}</p>
                      <p className="text-sm text-gray-500">Page {index + 1}</p>
                    </div>
                    <button
                      onClick={() => removeImage(img.id)}
                      className="p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                    >
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                      </svg>
                    </button>
                  </div>
                ))}
              </div>
            </div>

            {/* Options */}
              <div className="bg-white rounded-xl shadow p-4 sm:p-6 mb-6">
              <h3 className="font-semibold text-gray-900 mb-4">Page Settings</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Page Size</label>
                  <select
                    value={pageSize}
                    onChange={e => setPageSize(e.target.value as typeof pageSize)}
                    className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-teal-500"
                  >
                    <option value="a4">A4 (210 × 297 mm)</option>
                    <option value="letter">Letter (8.5 × 11 in)</option>
                    <option value="fit">Fit to Image</option>
                  </select>
                </div>
                {pageSize !== 'fit' && (
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Margin: {margin}px</label>
                    <input
                      type="range"
                      min="0"
                      max="100"
                      value={margin}
                      onChange={e => setMargin(parseInt(e.target.value))}
                      className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer"
                    />
                  </div>
                )}
              </div>
            </div>

            {/* Convert Button */}
            <button
              onClick={convertToPdf}
              disabled={loading}
              className="w-full py-3 sm:py-4 bg-teal-600 text-white rounded-xl hover:bg-teal-700 transition-colors font-semibold text-base sm:text-lg shadow-lg disabled:opacity-50"
            >
              {loading ? (
                <span className="flex items-center justify-center gap-3">
                  <svg className="w-5 h-5 animate-spin" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"></path>
                  </svg>
                  Converting...
                </span>
              ) : (
                `Convert ${images.length} Image${images.length !== 1 ? 's' : ''} to PDF`
              )}
            </button>
          </>
        )}

        {/* Instructions */}
        <div className="mt-8 bg-teal-50 rounded-xl p-6">
          <h3 className="font-semibold text-teal-900 mb-3">How to use:</h3>
          <ol className="list-decimal list-inside text-teal-800 space-y-2 text-sm">
            <li>Click to add images or drag and drop</li>
            <li>Reorder images using up/down arrows</li>
            <li>Choose page size and margins</li>
            <li>Click convert to create your PDF</li>
          </ol>
        </div>
      </div>
    </div>
  );
}
