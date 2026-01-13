
import React, { useState, useEffect, useRef } from 'react';
import { LogoIcon, SparklesIcon, HistoryIcon, TrashIcon, UploadIcon, ASPECT_RATIOS } from './constants.tsx';
import { GeneratedImage, AspectRatio, UploadedImage } from './types.ts';
import { Button } from './components/Button.tsx';
import { ImageCard } from './components/ImageCard.tsx';
import { LoadingSkeleton } from './components/LoadingSkeleton.tsx';
import { generateImage } from './services/imageService.ts';

const App: React.FC = () => {
  const [prompt, setPrompt] = useState('');
  const [aspectRatio, setAspectRatio] = useState<AspectRatio>('1:1');
  const [uploadedImages, setUploadedImages] = useState<UploadedImage[]>([]);
  const [images, setImages] = useState<GeneratedImage[]>([]);
  const [isGenerating, setIsGenerating] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [selectedPreview, setSelectedPreview] = useState<GeneratedImage | null>(null);
  const [lastGeneratedUrl, setLastGeneratedUrl] = useState<string | null>(null);
  
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const saved = localStorage.getItem('visionary_vault_gemini');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) setImages(parsed);
      } catch (e) {
        localStorage.removeItem('visionary_vault_gemini');
      }
    }
  }, []);

  useEffect(() => {
    localStorage.setItem('visionary_vault_gemini', JSON.stringify(images));
  }, [images]);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []) as File[];
    if (files.length === 0) return;

    const remainingSlots = 5 - uploadedImages.length;
    const filesToProcess = files.slice(0, remainingSlots);

    filesToProcess.forEach(file => {
      const reader = new FileReader();
      reader.onload = (ev) => {
        const dataUrl = ev.target?.result as string;
        const [header, base64] = dataUrl.split(',');
        const mimeType = header.match(/:(.*?);/)?.[1] || 'image/png';
        
        setUploadedImages(prev => [...prev, {
          id: crypto.randomUUID(),
          data: base64,
          mimeType: mimeType
        }]);
      };
      reader.readAsDataURL(file);
    });

    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const removeImage = (id: string) => {
    setUploadedImages(prev => prev.filter(img => img.id !== id));
  };

  const handleGenerate = async () => {
    const trimmedPrompt = prompt.trim();
    if (!trimmedPrompt) {
      setError("Provide a vision description to begin.");
      return;
    }

    setError(null);
    setIsGenerating(true);
    setLastGeneratedUrl(null);

    try {
      const imageUrl = await generateImage(trimmedPrompt, aspectRatio, uploadedImages);
      setLastGeneratedUrl(imageUrl);
      
      const newImage: GeneratedImage = {
        id: crypto.randomUUID(),
        url: imageUrl,
        prompt: trimmedPrompt,
        timestamp: Date.now(),
        aspectRatio: aspectRatio,
      };

      setImages(prev => [newImage, ...prev]);
    } catch (err: any) {
      setError(err.message || "Synthesis failed. Check your Gemini API connection.");
    } finally {
      setIsGenerating(false);
    }
  };

  const deleteImage = (id: string) => {
    setImages(prev => prev.filter(img => img.id !== id));
    if (selectedPreview?.id === id) setSelectedPreview(null);
  };

  const downloadImage = (url: string) => {
    const a = document.createElement('a');
    a.href = url;
    a.download = `Gemini_${Date.now()}.png`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  };

  return (
    <div className="min-h-screen bg-black text-white selection:bg-blue-500/30 overflow-x-hidden pb-20">
      <header className="sticky top-0 z-50 glass-panel border-b border-white/5 px-4 sm:px-8 py-4 flex items-center justify-between bg-black/80 backdrop-blur-xl">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-zinc-900 rounded-xl flex items-center justify-center border border-white/10">
            <LogoIcon />
          </div>
          <div>
            <h1 className="font-black uppercase tracking-tighter text-xl leading-none">Visionary <span className="text-blue-600">Studio</span></h1>
            <p className="text-[8px] uppercase tracking-[0.3em] text-zinc-500 font-bold mt-1">Gemini 2.5 Flash Image Engine</p>
          </div>
        </div>
      </header>

      <main className="max-w-[1400px] mx-auto px-4 sm:px-6 py-8 space-y-12">
        <section className="grid grid-cols-1 xl:grid-cols-12 gap-8">
          <div className="xl:col-span-7 space-y-6">
            <div className="space-y-4">
              <div className="flex items-center gap-3 px-2">
                <SparklesIcon />
                <h2 className="text-xs font-black uppercase tracking-[0.3em] text-zinc-600">Vision Prompt</h2>
              </div>
              <textarea
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                placeholder="Describe the image you want Gemini to synthesize..."
                className="w-full h-44 bg-zinc-900/40 border border-white/5 rounded-[2.5rem] p-8 text-base font-medium text-white placeholder:text-zinc-800 focus:outline-none focus:border-blue-600/50 transition-all resize-none shadow-2xl"
              />
            </div>

            <div className="space-y-4">
              <h2 className="text-xs font-black uppercase tracking-[0.3em] text-zinc-600 px-2">Aspect Ratio</h2>
              <div className="flex flex-wrap gap-2">
                {ASPECT_RATIOS.map((ratio) => (
                  <button
                    key={ratio.value}
                    onClick={() => setAspectRatio(ratio.value)}
                    className={`px-5 py-2.5 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all border ${
                      aspectRatio === ratio.value 
                      ? 'bg-blue-600 text-white border-blue-600 shadow-lg shadow-blue-600/20' 
                      : 'bg-zinc-900/50 text-zinc-500 border-white/5 hover:border-white/20 hover:text-white'
                    }`}
                  >
                    {ratio.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="xl:col-span-5 space-y-6">
            <div className="flex items-center justify-between px-2">
              <div className="flex items-center gap-3">
                <UploadIcon />
                <h2 className="text-xs font-black uppercase tracking-[0.3em] text-zinc-600">Image DNA</h2>
              </div>
            </div>

            {uploadedImages.length > 0 ? (
              <div className="grid grid-cols-3 gap-3">
                {uploadedImages.map((img) => (
                  <div key={img.id} className="relative aspect-square rounded-2xl overflow-hidden border border-white/10 group">
                    <img src={`data:${img.mimeType};base64,${img.data}`} className="w-full h-full object-cover" />
                    <button 
                      onClick={() => removeImage(img.id)}
                      className="absolute inset-0 bg-red-600/80 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity"
                    >
                      <TrashIcon />
                    </button>
                  </div>
                ))}
                {uploadedImages.length < 5 && (
                  <button 
                    onClick={() => fileInputRef.current?.click()}
                    className="aspect-square rounded-2xl border-2 border-dashed border-white/5 flex items-center justify-center hover:bg-white/5 transition-all"
                  >
                    <UploadIcon />
                  </button>
                )}
              </div>
            ) : (
              <div 
                className="h-[300px] w-full rounded-[3rem] border-2 border-dashed border-white/5 bg-zinc-900/20 hover:border-blue-600/30 cursor-pointer flex flex-col items-center justify-center text-center transition-all px-8"
                onClick={() => fileInputRef.current?.click()}
              >
                <UploadIcon />
                <p className="text-[10px] font-black uppercase tracking-[0.3em] text-zinc-500 mt-4">Optional Reference Images</p>
                <p className="text-[9px] text-zinc-700 mt-2">Guide the AI with style or content DNA</p>
              </div>
            )}
            <input type="file" ref={fileInputRef} onChange={handleFileUpload} accept="image/*" multiple className="hidden" />
          </div>
        </section>

        <div className="flex flex-col items-center gap-6 pt-8">
          {error && <p className="text-red-500 text-[10px] font-bold uppercase tracking-widest">{error}</p>}
          <Button
            onClick={handleGenerate}
            isLoading={isGenerating}
            size="lg"
            className="w-full max-w-lg py-7 rounded-[2.5rem] text-[12px] font-black uppercase tracking-[0.5em] shadow-2xl"
          >
            Run Gemini Synthesis
          </Button>
        </div>

        {isGenerating ? <LoadingSkeleton /> : lastGeneratedUrl && (
          <section className="pt-16 animate-in fade-in slide-in-from-bottom-8 duration-1000 flex flex-col items-center">
             <div className="max-w-3xl w-full rounded-[3.5rem] overflow-hidden border border-white/10 shadow-2xl">
               <img src={lastGeneratedUrl} className="w-full h-auto" alt="Latest Synthesis" />
             </div>
             <div className="mt-8 flex gap-4">
                <Button variant="secondary" onClick={() => downloadImage(lastGeneratedUrl)}>Download</Button>
                <Button variant="ghost" onClick={() => { setPrompt(''); setLastGeneratedUrl(null); }}>New Canvas</Button>
             </div>
          </section>
        )}

        {images.length > 0 && (
          <section className="pt-24 space-y-12">
            <div className="flex items-center justify-between border-b border-white/5 pb-8">
              <h2 className="text-2xl font-black uppercase tracking-tighter">Synthesis Vault</h2>
              <button onClick={() => setImages([])} className="p-3 hover:text-red-500 transition-colors"><TrashIcon /></button>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {images.map((img) => (
                <ImageCard 
                  key={img.id}
                  image={img}
                  onDelete={deleteImage}
                  onDownload={(url) => downloadImage(url)}
                  onSelect={setSelectedPreview}
                />
              ))}
            </div>
          </section>
        )}
      </main>

      {selectedPreview && (
        <div className="fixed inset-0 z-[100] bg-black/95 backdrop-blur-3xl flex items-center justify-center p-4" onClick={() => setSelectedPreview(null)}>
          <div className="max-w-5xl w-full max-h-[90vh] bg-zinc-950 rounded-[3rem] overflow-hidden border border-white/10" onClick={e => e.stopPropagation()}>
            <div className="h-[70vh] flex items-center justify-center bg-black">
              <img src={selectedPreview.url} className="max-w-full max-h-full object-contain" />
            </div>
            <div className="p-8 flex items-center justify-between bg-zinc-900/50">
              <p className="text-sm font-medium text-zinc-400 truncate max-w-md">{selectedPreview.prompt}</p>
              <Button onClick={() => downloadImage(selectedPreview.url)}>Download</Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default App;
