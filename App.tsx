import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Upload, Download, Sparkles, Image as ImageIcon, Loader2, Github } from 'lucide-react';
import { ProcessingState } from './types';
import { processImageToSketch } from './services/imageProcessor';
import SketchControls from './components/SketchControls';
import { analyzeSketch } from './services/geminiService';

const App: React.FC = () => {
  // State
  const [originalImage, setOriginalImage] = useState<string | null>(null);
  const [sketchImage, setSketchImage] = useState<string | null>(null);
  const [blurIntensity, setBlurIntensity] = useState<number>(21);
  const [processingState, setProcessingState] = useState<ProcessingState>(ProcessingState.IDLE);
  const [activeTab, setActiveTab] = useState<'compare' | 'sketch'>('sketch');
  
  // AI Analysis State
  const [aiAnalysis, setAiAnalysis] = useState<string>('');
  const [isAnalyzing, setIsAnalyzing] = useState<boolean>(false);
  const [showAiPanel, setShowAiPanel] = useState<boolean>(false);

  // Process image when settings change
  useEffect(() => {
    if (originalImage) {
      handleProcess(originalImage, blurIntensity);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [blurIntensity]);

  const handleProcess = useCallback(async (src: string, blur: number) => {
    setProcessingState(ProcessingState.PROCESSING);
    try {
      const result = await processImageToSketch(src, blur);
      setSketchImage(result);
      setProcessingState(ProcessingState.COMPLETE);
    } catch (error) {
      console.error(error);
      setProcessingState(ProcessingState.ERROR);
    }
  }, []);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        const result = event.target?.result as string;
        setOriginalImage(result);
        setAiAnalysis(''); // Clear previous AI analysis
        handleProcess(result, blurIntensity);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleDownload = () => {
    if (sketchImage) {
      const link = document.createElement('a');
      link.download = 'insta-sketch.jpg';
      link.href = sketchImage;
      link.click();
    }
  };

  const handleAiAnalyze = async () => {
    if (!sketchImage) return;
    
    setIsAnalyzing(true);
    setShowAiPanel(true);
    try {
        const text = await analyzeSketch(sketchImage, "You are an art critic. Analyze this pencil sketch. Describe the style, lines, and shading. Give it a creative title.");
        setAiAnalysis(text);
    } catch (err) {
        setAiAnalysis("Could not connect to AI. Ensure API Key is configured.");
    } finally {
        setIsAnalyzing(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 text-gray-900 font-sans">
      {/* Header */}
      <header className="bg-white border-b border-gray-200 sticky top-0 z-10">
        <div className="max-w-6xl mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-indigo-600 rounded-lg flex items-center justify-center text-white shadow-lg shadow-indigo-200">
              <Sparkles size={20} />
            </div>
            <div>
              <h1 className="text-xl font-bold text-gray-900 leading-none">InstaSketch Pro</h1>
              <p className="text-xs text-gray-500 mt-1">Computer Vision & AI Artistry</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <a 
              href="https://opencv.org/" 
              target="_blank" 
              rel="noreferrer"
              className="hidden md:block text-xs font-medium text-gray-500 hover:text-indigo-600 transition-colors"
            >
              CV Algorithms
            </a>
            <div className="h-4 w-px bg-gray-300 hidden md:block"></div>
            <a 
              href="https://github.com" 
              target="_blank" 
              rel="noreferrer"
              className="flex items-center gap-2 text-gray-500 hover:text-gray-900 transition-colors p-2 rounded-md hover:bg-gray-100"
              title="View on GitHub"
            >
              <Github size={20} />
              <span className="text-xs font-medium hidden sm:inline">GitHub</span>
            </a>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          
          {/* Left Sidebar: Controls */}
          <div className="lg:col-span-4 space-y-6">
            {/* Upload Area */}
            <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
              <h3 className="font-semibold text-gray-800 mb-4 flex items-center gap-2">
                <Upload size={18} /> Source Image
              </h3>
              
              <label className="flex flex-col items-center justify-center w-full h-32 border-2 border-dashed border-indigo-200 rounded-lg cursor-pointer bg-indigo-50/50 hover:bg-indigo-50 transition-colors">
                <div className="flex flex-col items-center justify-center pt-5 pb-6">
                  <ImageIcon className="w-8 h-8 text-indigo-400 mb-2" />
                  <p className="text-sm text-gray-500 font-medium">Click to upload photo</p>
                  <p className="text-xs text-gray-400 mt-1">JPG, PNG supported</p>
                </div>
                <input type="file" className="hidden" accept="image/*" onChange={handleFileUpload} />
              </label>
            </div>

            {/* Algorithm Controls */}
            <SketchControls 
              blurIntensity={blurIntensity} 
              setBlurIntensity={setBlurIntensity}
              disabled={processingState === ProcessingState.PROCESSING || !originalImage}
            />

            {/* Actions */}
            <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
               <h3 className="font-semibold text-gray-800 mb-4">Actions</h3>
               <button
                  onClick={handleDownload}
                  disabled={!sketchImage}
                  className="w-full flex items-center justify-center gap-2 bg-gray-900 text-white py-3 rounded-lg hover:bg-gray-800 transition-all disabled:opacity-50 disabled:cursor-not-allowed mb-3"
                >
                  <Download size={18} />
                  Download Sketch
                </button>
                
                <button
                  onClick={handleAiAnalyze}
                  disabled={!sketchImage || isAnalyzing}
                  className="w-full flex items-center justify-center gap-2 bg-gradient-to-r from-indigo-600 to-violet-600 text-white py-3 rounded-lg hover:opacity-90 transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow-md shadow-indigo-200"
                >
                  {isAnalyzing ? <Loader2 className="animate-spin" size={18} /> : <Sparkles size={18} />}
                  Ask AI Artist
                </button>
            </div>
            
             {/* AI Result Panel */}
             {showAiPanel && (
              <div className="bg-white p-6 rounded-xl shadow-sm border border-indigo-100 animate-in fade-in slide-in-from-bottom-4">
                <h3 className="font-semibold text-indigo-900 mb-3 flex items-center gap-2">
                  <Sparkles size={16} className="text-indigo-500" /> AI Critique
                </h3>
                <div className="text-sm text-gray-600 leading-relaxed max-h-60 overflow-y-auto pr-2 scrollbar-thin">
                  {isAnalyzing ? (
                    <div className="flex flex-col items-center py-4">
                      <Loader2 className="animate-spin text-indigo-400 mb-2" />
                      <span className="text-xs text-gray-400">Consulting Gemini...</span>
                    </div>
                  ) : (
                    aiAnalysis || "Ready to analyze."
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Right Area: Preview */}
          <div className="lg:col-span-8">
            <div className="bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden min-h-[600px] flex flex-col">
              
              {/* Toolbar */}
              <div className="border-b border-gray-100 p-4 flex justify-between items-center bg-gray-50/50">
                <div className="flex bg-gray-200 p-1 rounded-lg">
                  <button
                    onClick={() => setActiveTab('sketch')}
                    className={`px-4 py-1.5 rounded-md text-sm font-medium transition-all ${activeTab === 'sketch' ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-500 hover:text-gray-700'}`}
                  >
                    Sketch Result
                  </button>
                  <button
                    onClick={() => setActiveTab('compare')}
                    className={`px-4 py-1.5 rounded-md text-sm font-medium transition-all ${activeTab === 'compare' ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-500 hover:text-gray-700'}`}
                  >
                    Compare
                  </button>
                </div>
                {processingState === ProcessingState.PROCESSING && (
                  <span className="text-xs font-medium text-indigo-600 flex items-center gap-1">
                    <Loader2 size={12} className="animate-spin" /> Processing Pixels...
                  </span>
                )}
              </div>

              {/* Canvas Area */}
              <div className="flex-1 p-6 flex items-center justify-center bg-gray-50 relative">
                {!originalImage ? (
                  <div className="text-center text-gray-400">
                    <div className="w-24 h-24 bg-gray-100 rounded-full mx-auto mb-4 flex items-center justify-center">
                      <ImageIcon size={32} className="opacity-50" />
                    </div>
                    <p>Upload an image to start sketching</p>
                  </div>
                ) : (
                  <div className="relative max-w-full max-h-[600px] shadow-xl rounded-lg overflow-hidden">
                    {activeTab === 'sketch' && sketchImage && (
                      <img 
                        src={sketchImage} 
                        alt="Sketch" 
                        className="max-w-full max-h-[600px] object-contain"
                      />
                    )}
                    
                    {activeTab === 'compare' && originalImage && sketchImage && (
                      <div className="relative group cursor-ew-resize">
                        {/* Comparison Slider Implementation would go here, for now simple stack */}
                        <div className="grid grid-cols-2 gap-0.5 bg-gray-300">
                           <img src={originalImage} alt="Original" className="max-w-full object-contain" />
                           <img src={sketchImage} alt="Sketch" className="max-w-full object-contain" />
                        </div>
                        <div className="absolute inset-0 flex items-center justify-center pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity bg-black/20">
                            <span className="bg-black/70 text-white px-3 py-1 rounded-full text-xs font-medium backdrop-blur-md">
                                Original vs Sketch
                            </span>
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>

              {/* Info Footer */}
              <div className="bg-white border-t border-gray-100 p-4 text-xs text-gray-500 flex justify-between">
                <span>Algorithm: Grayscale → Invert → Gaussian Blur → Color Dodge</span>
                <span>Rendered client-side</span>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};

export default App;