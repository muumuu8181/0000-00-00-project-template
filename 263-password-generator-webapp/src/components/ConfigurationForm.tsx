'use client';
import { PasswordOptions } from '@/lib/password-generator';

interface ConfigurationFormProps {
  options: PasswordOptions;
  onChange: (options: PasswordOptions) => void;
}

export function ConfigurationForm({ options, onChange }: ConfigurationFormProps) {
  const handleChange = (key: keyof PasswordOptions, value: any) => {
    onChange({ ...options, [key]: value });
  };

  return (
    <div className="space-y-6 p-6 bg-white rounded-xl shadow-md border border-gray-100">
      <div className="space-y-2">
        <div className="flex justify-between items-center">
             <label className="text-sm font-medium text-gray-700">Length</label>
             <span className="text-sm font-bold text-blue-600 bg-blue-50 px-2 py-0.5 rounded min-w-[2rem] text-center">{options.length}</span>
        </div>
        <input
            type="range"
            min="4"
            max="64"
            value={options.length}
            onChange={(e) => handleChange('length', parseInt(e.target.value))}
            className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-blue-600"
        />
        <div className="flex justify-between text-xs text-gray-400 px-1">
            <span>4</span>
            <span>32</span>
            <span>64</span>
        </div>
      </div>

      <div className="space-y-3">
        <label className="text-sm font-medium text-gray-700 block border-b pb-2 mb-3">Character Sets</label>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
             <label className={`flex items-center gap-3 p-3 border rounded-lg cursor-pointer transition-colors ${options.useUppercase ? 'border-blue-500 bg-blue-50' : 'hover:bg-gray-50 border-gray-200'}`}>
                <input
                    type="checkbox"
                    checked={options.useUppercase}
                    onChange={(e) => handleChange('useUppercase', e.target.checked)}
                    className="w-4 h-4 text-blue-600 rounded focus:ring-blue-500 border-gray-300"
                />
                <div className="flex flex-col">
                    <span className="font-medium text-gray-900">Uppercase</span>
                    <span className="text-xs text-gray-500">A-Z</span>
                </div>
             </label>

             <label className={`flex items-center gap-3 p-3 border rounded-lg cursor-pointer transition-colors ${options.useLowercase ? 'border-blue-500 bg-blue-50' : 'hover:bg-gray-50 border-gray-200'} ${options.pronounceable ? 'opacity-50 cursor-not-allowed' : ''}`}>
                <input
                    type="checkbox"
                    checked={options.useLowercase}
                    onChange={(e) => handleChange('useLowercase', e.target.checked)}
                    disabled={options.pronounceable}
                    className="w-4 h-4 text-blue-600 rounded focus:ring-blue-500 border-gray-300"
                />
                <div className="flex flex-col">
                    <span className="font-medium text-gray-900">Lowercase</span>
                    <span className="text-xs text-gray-500">a-z</span>
                </div>
             </label>

             <label className={`flex items-center gap-3 p-3 border rounded-lg cursor-pointer transition-colors ${options.useNumbers ? 'border-blue-500 bg-blue-50' : 'hover:bg-gray-50 border-gray-200'}`}>
                <input
                    type="checkbox"
                    checked={options.useNumbers}
                    onChange={(e) => handleChange('useNumbers', e.target.checked)}
                    className="w-4 h-4 text-blue-600 rounded focus:ring-blue-500 border-gray-300"
                />
                <div className="flex flex-col">
                    <span className="font-medium text-gray-900">Numbers</span>
                    <span className="text-xs text-gray-500">0-9</span>
                </div>
             </label>

             <label className={`flex items-center gap-3 p-3 border rounded-lg cursor-pointer transition-colors ${options.useSymbols ? 'border-blue-500 bg-blue-50' : 'hover:bg-gray-50 border-gray-200'}`}>
                <input
                    type="checkbox"
                    checked={options.useSymbols}
                    onChange={(e) => handleChange('useSymbols', e.target.checked)}
                    className="w-4 h-4 text-blue-600 rounded focus:ring-blue-500 border-gray-300"
                />
                <div className="flex flex-col">
                    <span className="font-medium text-gray-900">Symbols</span>
                    <span className="text-xs text-gray-500">!@#$%^&*</span>
                </div>
             </label>
        </div>
      </div>

      <div className="pt-4 border-t">
        <label className="flex items-center justify-between cursor-pointer group">
            <div className="flex flex-col">
                <span className="font-medium text-gray-900 group-hover:text-blue-600 transition-colors">Pronounceable Mode</span>
                <span className="text-xs text-gray-500">Generate easier to remember passwords</span>
            </div>
            <div className="relative inline-flex items-center cursor-pointer">
                <input
                    type="checkbox"
                    checked={options.pronounceable}
                    onChange={(e) => handleChange('pronounceable', e.target.checked)}
                    className="sr-only peer"
                />
                <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 rounded-full peer peer-checked:after:translate-x-full rtl:peer-checked:after:-translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:start-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
            </div>
        </label>
      </div>
    </div>
  );
}
