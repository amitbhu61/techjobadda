import { useState, useRef, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import * as pdfjsLib from 'pdfjs-dist';
import pdfjsWorker from 'pdfjs-dist/build/pdf.worker.min.mjs?url';

// Set worker from the package itself
pdfjsLib.GlobalWorkerOptions.workerSrc = pdfjsWorker;

interface TextBox {
  id: string;
  x: number;
  y: number;
  text: string;
  fontSize: number;
  color: string;
  page: number;
}

interface Drawing {
  id: string;
  type: 'freehand' | 'highlight' | 'underline' | 'whiteout';
  points: { x: number; y: number }[];
  color: string;
  width: number;
  page: number;
}

interface ImageItem {
  id: string;
  x: number;
  y: number;
  width: number;
  height: number;
  src: string;
  page: number;
}

type Tool = 'select' | 'text' | 'draw' | 'highlight' | 'underline' | 'whiteout' | 'image' | 'signature';

export default function PdfEditor() {
  const [pdfFile, setPdfFile] = useState<File | null>(null);
  const [pdfDoc, setPdfDoc] = useState<pdfjsLib.PDFDocumentProxy | null>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(0);
  const [scale, setScale] = useState(1.5);
  const [activeTool, setActiveTool] = useState<Tool>('select');
  const [textBoxes, setTextBoxes] = useState<TextBox[]>([]);
  const [drawings, setDrawings] = useState<Drawing[]>([]);
  const [images, setImages] = useState<ImageItem[]>([]);
  const [isDrawing, setIsDrawing] = useState(false);
  const [currentDrawing, setCurrentDrawing] = useState<Drawing | null>(null);
  const [selectedColor, setSelectedColor] = useState('#000000');
  const [fontSize, setFontSize] = useState(16);
  const [brushSize, setBrushSize] = useState(3);
  const [loading, setLoading] = useState(false);
  const [editingTextId, setEditingTextId] = useState<string | null>(null);

  const canvasRef = useRef<HTMLCanvasElement>(null);
  const overlayCanvasRef = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const imageInputRef = useRef<HTMLInputElement>(null);

  // Load PDF
  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || file.type !== 'application/pdf') {
      alert('Please select a valid PDF file');
      return;
    }

    setLoading(true);
    setPdfFile(file);
    
    try {
      const arrayBuffer = await file.arrayBuffer();
      const pdf = await pdfjsLib.getDocument({ data: arrayBuffer }).promise;
      setPdfDoc(pdf);
      setTotalPages(pdf.numPages);
      setCurrentPage(1);
      // Clear previous edits
      setTextBoxes([]);
      setDrawings([]);
      setImages([]);
    } catch (error) {
      console.error('Error loading PDF:', error);
      alert('Error loading PDF. Please try another file.');
    } finally {
      setLoading(false);
    }
  };

  // Render PDF page
  const renderPage = useCallback(async () => {
    if (!pdfDoc || !canvasRef.current) return;

    const page = await pdfDoc.getPage(currentPage);
    const viewport = page.getViewport({ scale });
    const canvas = canvasRef.current;
    const context = canvas.getContext('2d');
    
    if (!context) return;

    canvas.height = viewport.height;
    canvas.width = viewport.width;

    // Also resize overlay canvas
    if (overlayCanvasRef.current) {
      overlayCanvasRef.current.height = viewport.height;
      overlayCanvasRef.current.width = viewport.width;
    }

    await page.render({
      canvasContext: context,
      viewport: viewport,
      // @ts-ignore - pdfjs-dist types issue
      canvas: canvas
    }).promise;

    // Render drawings for current page
    renderDrawings();
  }, [pdfDoc, currentPage, scale]);

  useEffect(() => {
    renderPage();
  }, [renderPage]);

  // Render drawings on overlay canvas
  const renderDrawings = useCallback(() => {
    const canvas = overlayCanvasRef.current;
    if (!canvas) return;
    
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Draw all drawings for current page
    drawings.filter(d => d.page === currentPage).forEach(drawing => {
      ctx.beginPath();
      ctx.strokeStyle = drawing.color;
      ctx.lineWidth = drawing.width;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';

      if (drawing.type === 'whiteout') {
        ctx.fillStyle = '#ffffff';
        if (drawing.points.length > 1) {
          ctx.moveTo(drawing.points[0].x, drawing.points[0].y);
          drawing.points.forEach(point => {
            ctx.lineTo(point.x, point.y);
          });
          ctx.stroke();
        }
      } else if (drawing.type === 'highlight') {
        ctx.globalAlpha = 0.3;
        ctx.strokeStyle = drawing.color;
        if (drawing.points.length > 1) {
          ctx.moveTo(drawing.points[0].x, drawing.points[0].y);
          drawing.points.forEach(point => {
            ctx.lineTo(point.x, point.y);
          });
          ctx.stroke();
        }
        ctx.globalAlpha = 1;
      } else {
        if (drawing.points.length > 1) {
          ctx.moveTo(drawing.points[0].x, drawing.points[0].y);
          drawing.points.forEach(point => {
            ctx.lineTo(point.x, point.y);
          });
          ctx.stroke();
        }
      }
    });
  }, [drawings, currentPage]);

  useEffect(() => {
    renderDrawings();
  }, [renderDrawings]);

  // Handle canvas mouse events
  const getCanvasCoords = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = overlayCanvasRef.current;
    if (!canvas) return { x: 0, y: 0 };
    
    const rect = canvas.getBoundingClientRect();
    return {
      x: e.clientX - rect.left,
      y: e.clientY - rect.top
    };
  };

  const handleCanvasMouseDown = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const coords = getCanvasCoords(e);

    if (activeTool === 'text') {
      const newTextBox: TextBox = {
        id: Date.now().toString(),
        x: coords.x,
        y: coords.y,
        text: '',
        fontSize: fontSize,
        color: selectedColor,
        page: currentPage
      };
      setTextBoxes([...textBoxes, newTextBox]);
      setEditingTextId(newTextBox.id);
    } else if (['draw', 'highlight', 'underline', 'whiteout'].includes(activeTool)) {
      setIsDrawing(true);
      const newDrawing: Drawing = {
        id: Date.now().toString(),
        type: activeTool as 'freehand' | 'highlight' | 'underline' | 'whiteout',
        points: [coords],
        color: activeTool === 'highlight' ? '#FFFF00' : 
               activeTool === 'whiteout' ? '#FFFFFF' : selectedColor,
        width: activeTool === 'highlight' ? 20 : 
               activeTool === 'whiteout' ? 25 : brushSize,
        page: currentPage
      };
      setCurrentDrawing(newDrawing);
    }
  };

  const handleCanvasMouseMove = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (!isDrawing || !currentDrawing) return;
    
    const coords = getCanvasCoords(e);
    setCurrentDrawing({
      ...currentDrawing,
      points: [...currentDrawing.points, coords]
    });

    // Live drawing preview
    const canvas = overlayCanvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (ctx && currentDrawing.points.length > 0) {
      ctx.beginPath();
      ctx.strokeStyle = currentDrawing.color;
      ctx.lineWidth = currentDrawing.width;
      ctx.lineCap = 'round';
      
      if (currentDrawing.type === 'highlight') {
        ctx.globalAlpha = 0.3;
      } else if (currentDrawing.type === 'whiteout') {
        ctx.strokeStyle = '#FFFFFF';
      }
      
      const lastPoint = currentDrawing.points[currentDrawing.points.length - 1];
      ctx.moveTo(lastPoint.x, lastPoint.y);
      ctx.lineTo(coords.x, coords.y);
      ctx.stroke();
      ctx.globalAlpha = 1;
    }
  };

  const handleCanvasMouseUp = () => {
    if (isDrawing && currentDrawing) {
      setDrawings([...drawings, currentDrawing]);
      setCurrentDrawing(null);
    }
    setIsDrawing(false);
  };

  // Handle image upload
  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const img = new Image();
      img.onload = () => {
        const newImage: ImageItem = {
          id: Date.now().toString(),
          x: 100,
          y: 100,
          width: Math.min(img.width, 200),
          height: Math.min(img.height, 200),
          src: event.target?.result as string,
          page: currentPage
        };
        setImages([...images, newImage]);
      };
      img.src = event.target?.result as string;
    };
    reader.readAsDataURL(file);
  };

  // Handle signature (same as image for now)
  const handleSignature = () => {
    imageInputRef.current?.click();
  };

  // Download edited PDF
  const handleDownload = async () => {
    if (!pdfDoc || !canvasRef.current) return;

    setLoading(true);
    try {
      // For now, we'll export as image-based PDF
      // A full implementation would use pdf-lib to properly embed edits
      const { PDFDocument, rgb } = await import('pdf-lib');
      
      const newPdf = await PDFDocument.create();

      for (let pageNum = 1; pageNum <= totalPages; pageNum++) {
        setCurrentPage(pageNum);
        await new Promise(resolve => setTimeout(resolve, 100)); // Wait for render
        
        const page = await pdfDoc.getPage(pageNum);
        const viewport = page.getViewport({ scale });
        
        // Create a combined canvas
        const combinedCanvas = document.createElement('canvas');
        combinedCanvas.width = viewport.width;
        combinedCanvas.height = viewport.height;
        const ctx = combinedCanvas.getContext('2d');
        
        if (ctx && canvasRef.current && overlayCanvasRef.current) {
          // Draw PDF
          ctx.drawImage(canvasRef.current, 0, 0);
          // Draw overlay (drawings)
          ctx.drawImage(overlayCanvasRef.current, 0, 0);
          
          // Draw text boxes
          textBoxes.filter(t => t.page === pageNum).forEach(textBox => {
            ctx.font = `${textBox.fontSize}px Arial`;
            ctx.fillStyle = textBox.color;
            ctx.fillText(textBox.text, textBox.x, textBox.y);
          });
          
          // Draw images
          await Promise.all(images.filter(img => img.page === pageNum).map(imgItem => {
            return new Promise<void>((resolve) => {
              const img = new Image();
              img.onload = () => {
                ctx.drawImage(img, imgItem.x, imgItem.y, imgItem.width, imgItem.height);
                resolve();
              };
              img.src = imgItem.src;
            });
          }));
        }
        
        const imgData = combinedCanvas.toDataURL('image/png');
        const img = await newPdf.embedPng(imgData);
        const pdfPage = newPdf.addPage([viewport.width, viewport.height]);
        pdfPage.drawImage(img, {
          x: 0,
          y: 0,
          width: viewport.width,
          height: viewport.height
        });
      }

      const pdfBytes = await newPdf.save();
      const blob = new Blob([new Uint8Array(pdfBytes)], { type: 'application/pdf' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `edited_${pdfFile?.name || 'document.pdf'}`;
      a.click();
      URL.revokeObjectURL(url);
    } catch (error) {
      console.error('Error downloading PDF:', error);
      alert('Error creating PDF. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  // Undo last action
  const handleUndo = () => {
    if (drawings.length > 0) {
      setDrawings(drawings.slice(0, -1));
    } else if (textBoxes.length > 0) {
      setTextBoxes(textBoxes.slice(0, -1));
    } else if (images.length > 0) {
      setImages(images.slice(0, -1));
    }
  };

  // Clear all edits
  const handleClearAll = () => {
    if (confirm('Are you sure you want to clear all edits?')) {
      setDrawings([]);
      setTextBoxes([]);
      setImages([]);
      renderPage();
    }
  };

  const tools: { id: Tool; name: string; icon: React.ReactNode }[] = [
    { id: 'select', name: 'Select', icon: <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 15l-2 5L9 9l11 4-5 2zm0 0l5 5M7.188 2.239l.777 2.897M5.136 7.965l-2.898-.777M13.95 4.05l-2.122 2.122m-5.657 5.656l-2.12 2.122" /></svg> },
    { id: 'text', name: 'Add Text', icon: <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" /></svg> },
    { id: 'draw', name: 'Draw', icon: <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" /></svg> },
    { id: 'highlight', name: 'Highlight', icon: <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24"><path d="M15.243 4.515l-6.738 6.737-.707 2.121-1.04 1.041 2.828 2.829 1.04-1.041 2.122-.707 6.737-6.738-4.242-4.242zm6.364 3.536a1 1 0 010 1.414l-7.778 7.778-2.122.707L10 19.243l-1.414 1.414-4.243-4.243L5.757 15l1.293-1.293.707-2.121 7.778-7.778a1 1 0 011.414 0l4.658 4.658z" /></svg> },
    { id: 'underline', name: 'Underline', icon: <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 20h16M7 8v4a5 5 0 0010 0V8" /></svg> },
    { id: 'whiteout', name: 'Whiteout', icon: <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg> },
    { id: 'image', name: 'Image', icon: <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg> },
    { id: 'signature', name: 'Signature', icon: <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" /></svg> }
  ];

  return (
    <div className="min-h-screen bg-gray-100">
      {/* Header */}
      <div className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Link to="/tools" className="text-gray-600 hover:text-gray-900">
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
                </svg>
              </Link>
              <h1 className="text-xl font-bold text-gray-900">PDF Editor</h1>
            </div>
            {pdfFile && (
              <div className="flex items-center gap-3">
                <button
                  onClick={handleUndo}
                  className="px-4 py-2 text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded-lg transition-colors"
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 10h10a8 8 0 018 8v2M3 10l6 6m-6-6l6-6" />
                  </svg>
                </button>
                <button
                  onClick={handleClearAll}
                  className="px-4 py-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors text-sm font-medium"
                >
                  Clear All
                </button>
                <button
                  onClick={handleDownload}
                  disabled={loading}
                  className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium disabled:opacity-50"
                >
                  {loading ? 'Processing...' : 'Download PDF'}
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {!pdfFile ? (
        /* Upload Area */
        <div className="max-w-2xl mx-auto mt-10 sm:mt-20 px-3 sm:px-4">
          <div 
            className="border-2 border-dashed border-gray-300 rounded-2xl p-6 sm:p-12 text-center hover:border-blue-400 transition-colors cursor-pointer bg-white"
            onClick={() => fileInputRef.current?.click()}
          >
            <div className="w-20 h-20 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-6">
              <svg className="w-10 h-10 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
              </svg>
            </div>
            <h2 className="text-xl sm:text-2xl font-bold text-gray-900 mb-2">Upload PDF to Edit</h2>
            <p className="text-gray-600 mb-6">Drag and drop or click to select a PDF file</p>
            <button className="px-8 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium">
              Select PDF File
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept=".pdf"
              onChange={handleFileUpload}
              className="hidden"
            />
          </div>
        </div>
      ) : (
        <div className="flex flex-col md:flex-row md:h-[calc(100vh-73px)]">
          {/* Left Toolbar */}
          <div className="w-full md:w-16 bg-white border-b md:border-b-0 md:border-r flex flex-row md:flex-col items-center py-2 md:py-4 px-2 md:px-0 gap-2 overflow-x-auto">
            {tools.map(tool => (
              <button
                key={tool.id}
                onClick={() => {
                  setActiveTool(tool.id);
                  if (tool.id === 'image' || tool.id === 'signature') {
                    imageInputRef.current?.click();
                  }
                }}
                className={`w-10 h-10 md:w-12 md:h-12 rounded-lg flex items-center justify-center transition-colors flex-shrink-0 ${
                  activeTool === tool.id 
                    ? 'bg-blue-100 text-blue-600' 
                    : 'text-gray-600 hover:bg-gray-100'
                }`}
                title={tool.name}
              >
                {tool.icon}
              </button>
            ))}
            <input
              ref={imageInputRef}
              type="file"
              accept="image/*"
              onChange={handleImageUpload}
              className="hidden"
            />
          </div>

          {/* Tool Options Bar */}
          <div className="w-full md:w-64 bg-white border-b md:border-b-0 md:border-r p-4 overflow-y-auto max-h-64 md:max-h-none">
            <h3 className="font-semibold text-gray-900 mb-4">Tool Options</h3>
            
            {/* Color Picker */}
            <div className="mb-4">
              <label className="block text-sm font-medium text-gray-700 mb-2">Color</label>
              <div className="flex flex-wrap gap-2">
                {['#000000', '#FF0000', '#0000FF', '#00FF00', '#FFFF00', '#FF00FF', '#00FFFF', '#FFA500'].map(color => (
                  <button
                    key={color}
                    onClick={() => setSelectedColor(color)}
                    className={`w-8 h-8 rounded-full border-2 ${selectedColor === color ? 'border-gray-900' : 'border-transparent'}`}
                    style={{ backgroundColor: color }}
                  />
                ))}
              </div>
            </div>

            {/* Font Size */}
            {activeTool === 'text' && (
              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Font Size: {fontSize}px
                </label>
                <input
                  type="range"
                  min="8"
                  max="72"
                  value={fontSize}
                  onChange={(e) => setFontSize(Number(e.target.value))}
                  className="w-full"
                />
              </div>
            )}

            {/* Brush Size */}
            {['draw', 'underline'].includes(activeTool) && (
              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Brush Size: {brushSize}px
                </label>
                <input
                  type="range"
                  min="1"
                  max="20"
                  value={brushSize}
                  onChange={(e) => setBrushSize(Number(e.target.value))}
                  className="w-full"
                />
              </div>
            )}

            {/* Page Navigation */}
            <div className="mt-8 pt-4 border-t">
              <h4 className="font-medium text-gray-900 mb-3">Pages</h4>
              <div className="flex items-center justify-between">
                <button
                  onClick={() => setCurrentPage(Math.max(1, currentPage - 1))}
                  disabled={currentPage <= 1}
                  className="p-2 rounded hover:bg-gray-100 disabled:opacity-50"
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                  </svg>
                </button>
                <span className="text-sm font-medium">
                  {currentPage} / {totalPages}
                </span>
                <button
                  onClick={() => setCurrentPage(Math.min(totalPages, currentPage + 1))}
                  disabled={currentPage >= totalPages}
                  className="p-2 rounded hover:bg-gray-100 disabled:opacity-50"
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                  </svg>
                </button>
              </div>
            </div>

            {/* Zoom */}
            <div className="mt-4">
              <h4 className="font-medium text-gray-900 mb-3">Zoom</h4>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setScale(Math.max(0.5, scale - 0.25))}
                  className="p-2 rounded hover:bg-gray-100"
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 12H4" />
                  </svg>
                </button>
                <span className="text-sm font-medium flex-1 text-center">
                  {Math.round(scale * 100)}%
                </span>
                <button
                  onClick={() => setScale(Math.min(3, scale + 0.25))}
                  className="p-2 rounded hover:bg-gray-100"
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                  </svg>
                </button>
              </div>
            </div>
          </div>

          {/* Canvas Area */}
          <div 
            ref={containerRef}
            className="flex-1 overflow-auto bg-gray-200 p-3 sm:p-8"
          >
            <div className="relative inline-block shadow-2xl">
              <canvas ref={canvasRef} className="bg-white" />
              <canvas
                ref={overlayCanvasRef}
                className="absolute top-0 left-0"
                style={{ cursor: activeTool === 'text' ? 'text' : activeTool === 'select' ? 'default' : 'crosshair' }}
                onMouseDown={handleCanvasMouseDown}
                onMouseMove={handleCanvasMouseMove}
                onMouseUp={handleCanvasMouseUp}
                onMouseLeave={handleCanvasMouseUp}
              />
              
              {/* Render Text Boxes */}
              {textBoxes.filter(t => t.page === currentPage).map(textBox => (
                <div
                  key={textBox.id}
                  className="absolute"
                  style={{ left: textBox.x, top: textBox.y - textBox.fontSize }}
                >
                  {editingTextId === textBox.id ? (
                    <input
                      type="text"
                      autoFocus
                      value={textBox.text}
                      onChange={(e) => {
                        setTextBoxes(textBoxes.map(t => 
                          t.id === textBox.id ? { ...t, text: e.target.value } : t
                        ));
                      }}
                      onBlur={() => setEditingTextId(null)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') setEditingTextId(null);
                      }}
                      style={{
                        fontSize: textBox.fontSize,
                        color: textBox.color,
                        background: 'transparent',
                        border: '1px dashed #3B82F6',
                        outline: 'none',
                        minWidth: '100px'
                      }}
                    />
                  ) : (
                    <span
                      style={{
                        fontSize: textBox.fontSize,
                        color: textBox.color,
                        cursor: 'pointer'
                      }}
                      onClick={() => setEditingTextId(textBox.id)}
                    >
                      {textBox.text || 'Click to type...'}
                    </span>
                  )}
                </div>
              ))}

              {/* Render Images */}
              {images.filter(img => img.page === currentPage).map(imgItem => (
                <img
                  key={imgItem.id}
                  src={imgItem.src}
                  alt="Inserted"
                  className="absolute cursor-move"
                  style={{
                    left: imgItem.x,
                    top: imgItem.y,
                    width: imgItem.width,
                    height: imgItem.height
                  }}
                  draggable={false}
                />
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Loading Overlay */}
      {loading && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-2xl p-8 text-center">
            <div className="w-16 h-16 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
            <p className="text-gray-700 font-medium">Processing PDF...</p>
          </div>
        </div>
      )}
    </div>
  );
}
