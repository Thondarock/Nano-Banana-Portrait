import React, { useState, useCallback } from 'react';
import { ImageUploader } from './components/ImageUploader';
import { Button } from './components/Button';
import { Loader } from './components/Loader';
import { generatePortrait } from './services/geminiService';
import { AppState } from './types';
import { Icon } from './components/Icon';

const App: React.FC = () => {
  const [manImage, setManImage] = useState<string | null>(null);
  const [womanImage, setWomanImage] = useState<string | null>(null);
  const [generatedImage, setGeneratedImage] = useState<string | null>(null);
  const [appState, setAppState] = useState<AppState>(AppState.INITIAL);
  const [error, setError] = useState<string | null>(null);

  const handleGenerate = useCallback(async () => {
    if (!manImage || !womanImage) {
      setError('Please upload both a man\'s and a woman\'s photo.');
      return;
    }
    setError(null);
    setAppState(AppState.GENERATING);
    setGeneratedImage(null);

    try {
      const result = await generatePortrait(manImage, womanImage);
      if (result) {
        setGeneratedImage(result);
        setAppState(AppState.RESULT);
      } else {
        throw new Error('The AI model did not return an image. Please try again.');
      }
    } catch (err) {
      console.error(err);
      setError(err instanceof Error ? err.message : 'An unknown error occurred.');
      setAppState(AppState.INITIAL);
    }
  }, [manImage, womanImage]);

  const handleReset = () => {
    setManImage(null);
    setWomanImage(null);
    setGeneratedImage(null);
    setError(null);
    setAppState(AppState.INITIAL);
  };
  
  const handleDownload = () => {
    if (!generatedImage) return;
    const link = document.createElement('a');
    link.href = generatedImage;
    link.download = 'nano-banana-portrait.png';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const renderContent = () => {
    switch (appState) {
      case AppState.GENERATING:
        return <Loader />;
      case AppState.RESULT:
        return (
          <div className="w-full max-w-md mx-auto flex flex-col items-center gap-6 animate-fade-in">
            {generatedImage && (
              <div className="bg-white/60 backdrop-blur-sm rounded-xl shadow-lg p-4">
                <img src={generatedImage} alt="Generated Portrait" className="rounded-lg w-full aspect-[9/16] object-cover" />
              </div>
            )}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 w-full">
              <Button onClick={handleDownload} variant="secondary">
                <Icon name="download" className="w-5 h-5 mr-2" />
                Download
              </Button>
              <Button onClick={handleGenerate} variant="secondary">
                 <Icon name="regenerate" className="w-5 h-5 mr-2" />
                Regenerate
              </Button>
              <Button onClick={handleReset} variant="secondary">
                <Icon name="back" className="w-5 h-5 mr-2" />
                Try Another
              </Button>
            </div>
          </div>
        );
      case AppState.INITIAL:
      default:
        return (
          <div className="w-full flex flex-col items-center gap-8 animate-fade-in">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 w-full max-w-4xl">
              <ImageUploader
                label="Upload Man Photo"
                image={manImage}
                onImageChange={setManImage}
                onImageRemove={() => setManImage(null)}
              />
              <ImageUploader
                label="Upload Woman Photo"
                image={womanImage}
                onImageChange={setWomanImage}
                onImageRemove={() => setWomanImage(null)}
              />
            </div>
            {error && <p className="text-red-500 bg-red-100/80 px-4 py-2 rounded-lg text-center">{error}</p>}
            <Button onClick={handleGenerate} disabled={!manImage || !womanImage}>
              Generate
            </Button>
             <p className="text-center text-gray-600 max-w-md text-sm italic mt-4 bg-white/50 px-4 py-2 rounded-lg">
                <Icon name="info" className="w-4 h-4 inline-block mr-2 align-text-bottom text-indigo-500" />
                Facial features remain unchanged — only background and outfits are updated using Nano Banana AI.
            </p>
          </div>
        );
    }
  };

  return (
    <div className="min-h-screen w-full bg-gradient-to-br from-indigo-100 via-purple-100 to-pink-100 flex flex-col items-center justify-center p-4 sm:p-8 transition-all duration-500">
      <main className="w-full max-w-5xl mx-auto flex flex-col items-center">
        <h1 className="text-4xl sm:text-5xl font-bold text-gray-800 mb-2 text-center">
          Nano Banana Portrait Builder
        </h1>
        <p className="text-gray-600 mb-12 text-center">Combine two photos into one beautiful portrait.</p>
        {renderContent()}
      </main>
    </div>
  );
};

export default App;
