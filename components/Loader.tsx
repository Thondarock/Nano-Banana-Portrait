import React from 'react';
import { Icon } from './Icon';

export const Loader: React.FC = () => {
  return (
    <div className="flex flex-col items-center justify-center p-8 bg-white/60 backdrop-blur-sm rounded-xl shadow-lg animate-fade-in">
      <Icon name="loader" className="w-16 h-16 text-indigo-500 animate-spin mb-6" />
      <h2 className="text-xl font-semibold text-gray-700 mb-2">Generating Your Portrait...</h2>
      <p className="text-gray-600 text-center">Nano Banana is working its magic. <br/> This may take a moment.</p>
    </div>
  );
};
