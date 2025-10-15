import React, { useRef, useCallback } from 'react';
import { Icon } from './Icon';

interface ImageUploaderProps {
  label: string;
  image: string | null;
  onImageChange: (base64: string) => void;
  onImageRemove: () => void;
}

export const ImageUploader: React.FC<ImageUploaderProps> = ({ label, image, onImageChange, onImageRemove }) => {
  const inputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = useCallback((event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file && file.type.startsWith('image/')) {
      const reader = new FileReader();
      reader.onloadend = () => {
        onImageChange(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  }, [onImageChange]);

  const handleRemoveClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    e.preventDefault();
    onImageRemove();
    if (inputRef.current) {
        inputRef.current.value = "";
    }
  }

  return (
    <div className="w-full">
      <label className="block text-center text-gray-700 font-semibold mb-2">{label}</label>
      <div 
        className="relative w-full aspect-square bg-white/60 backdrop-blur-sm rounded-xl shadow-lg flex items-center justify-center border-2 border-dashed border-gray-300 hover:border-indigo-400 transition-colors duration-300 cursor-pointer group overflow-hidden"
        onClick={() => inputRef.current?.click()}
      >
        <input
          type="file"
          ref={inputRef}
          className="hidden"
          accept="image/*"
          onChange={handleFileChange}
        />
        {image ? (
          <>
            <img src={image} alt={label} className="w-full h-full object-cover" />
            <button
              onClick={handleRemoveClick}
              className="absolute top-2 right-2 bg-black/50 text-white rounded-full p-2 hover:bg-black/70 transition-opacity duration-300 opacity-0 group-hover:opacity-100"
              aria-label="Remove image"
            >
              <Icon name="close" className="w-4 h-4"/>
            </button>
          </>
        ) : (
          <div className="flex flex-col items-center text-gray-500">
            <Icon name="upload" className="w-12 h-12 mb-2 text-gray-400 group-hover:text-indigo-500 transition-colors"/>
            <span className="font-semibold">Click to upload</span>
            <span className="text-sm">PNG, JPG, WEBP</span>
          </div>
        )}
      </div>
    </div>
  );
};
