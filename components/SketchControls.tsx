import React from 'react';
import { Sliders } from 'lucide-react';

interface SketchControlsProps {
  blurIntensity: number;
  setBlurIntensity: (val: number) => void;
  disabled: boolean;
}

const SketchControls: React.FC<SketchControlsProps> = ({ 
  blurIntensity, 
  setBlurIntensity,
  disabled
}) => {
  return (
    <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 mb-6">
      <div className="flex items-center gap-2 mb-4">
        <Sliders className="w-5 h-5 text-indigo-600" />
        <h3 className="font-semibold text-gray-800">Sketch Settings</h3>
      </div>
      
      <div className="space-y-4">
        <div>
          <label className="flex justify-between text-sm font-medium text-gray-700 mb-2">
            <span>Line Thickness (Blur Intensity)</span>
            <span className="text-indigo-600 bg-indigo-50 px-2 py-0.5 rounded text-xs">
              {blurIntensity}px
            </span>
          </label>
          <input
            type="range"
            min="11"
            max="101"
            step="2"
            value={blurIntensity}
            onChange={(e) => setBlurIntensity(Number(e.target.value))}
            disabled={disabled}
            className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-indigo-600 disabled:opacity-50"
          />
          <p className="text-xs text-gray-500 mt-2">
            Lower values create sharper, darker lines. Higher values create softer, lighter pencil strokes.
          </p>
        </div>
      </div>
    </div>
  );
};

export default SketchControls;