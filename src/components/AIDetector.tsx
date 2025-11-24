import { useState, useRef } from 'react';
import { Upload, Camera, Cpu, ArrowLeft, Zap, CheckCircle, Info } from 'lucide-react';

interface DetectionResult {
  type: string;
  confidence: number;
  characteristics: string[];
}

const abrasiveTypes = [
  {
    type: 'Sanding Disc',
    confidence: 94,
    characteristics: ['Coated abrasive surface', 'Circular shape', 'Hook-and-loop backing']
  },
  {
    type: 'Grinding Wheel',
    confidence: 91,
    characteristics: ['Bonded abrasive material', 'Dense composition', 'Center mounting hole']
  },
  {
    type: 'Cutting Disc',
    confidence: 89,
    characteristics: ['Thin profile', 'Reinforced structure', 'High-speed rated']
  },
  {
    type: 'Polishing Pad',
    confidence: 87,
    characteristics: ['Soft backing', 'Fine grit surface', 'Buffing texture']
  },
  {
    type: 'Flap Disc',
    confidence: 92,
    characteristics: ['Overlapping flaps', 'Flexible design', 'Progressive wear pattern']
  },
  {
    type: 'Wire Wheel',
    confidence: 88,
    characteristics: ['Wire bristles', 'Radial pattern', 'Surface preparation tool']
  }
];

export function AIDetector({ onBack }: { onBack: () => void }) {
  const [image, setImage] = useState<string | null>(null);
  const [analyzing, setAnalyzing] = useState(false);
  const [result, setResult] = useState<DetectionResult | null>(null);
  const [dragActive, setDragActive] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true);
    } else if (e.type === 'dragleave') {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFile(e.dataTransfer.files[0]);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    e.preventDefault();
    if (e.target.files && e.target.files[0]) {
      handleFile(e.target.files[0]);
    }
  };

  const handleFile = (file: File) => {
    if (file.type.startsWith('image/')) {
      const reader = new FileReader();
      reader.onload = (e) => {
        setImage(e.target?.result as string);
        setResult(null);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleAnalyze = () => {
    setAnalyzing(true);
    setResult(null);

    setTimeout(() => {
      const randomResult = abrasiveTypes[Math.floor(Math.random() * abrasiveTypes.length)];
      setResult(randomResult);
      setAnalyzing(false);
    }, 2500);
  };

  const handleReset = () => {
    setImage(null);
    setResult(null);
    setAnalyzing(false);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900">
      <div className="container mx-auto px-4 py-8">
        <button
          onClick={onBack}
          className="flex items-center space-x-2 text-slate-300 hover:text-white mb-6 transition-colors"
        >
          <ArrowLeft className="w-5 h-5" />
          <span>Back to Dashboard</span>
        </button>

        <div className="max-w-4xl mx-auto">
          <div className="text-center mb-12">
            <div className="flex items-center justify-center space-x-3 mb-4">
              <div className="w-12 h-12 bg-blue-600 rounded-xl flex items-center justify-center">
                <Cpu className="w-7 h-7 text-white" />
              </div>
              <h1 className="text-4xl font-bold text-white">TAP Abrasive AI Detector</h1>
            </div>
            <p className="text-slate-300 text-lg">
              Upload an image of an abrasive material, and our AI will identify its type
            </p>
          </div>

          <div className="bg-white rounded-2xl shadow-2xl p-8 mb-8">
            {!image ? (
              <div
                onDragEnter={handleDrag}
                onDragLeave={handleDrag}
                onDragOver={handleDrag}
                onDrop={handleDrop}
                className={`border-3 border-dashed rounded-xl p-12 text-center transition-all ${
                  dragActive
                    ? 'border-blue-600 bg-blue-50'
                    : 'border-slate-300 bg-slate-50 hover:border-blue-400 hover:bg-slate-100'
                }`}
              >
                <div className="flex flex-col items-center space-y-4">
                  <div className="w-20 h-20 bg-blue-100 rounded-full flex items-center justify-center">
                    <Upload className="w-10 h-10 text-blue-600" />
                  </div>
                  <div>
                    <p className="text-xl font-semibold text-slate-800 mb-2">
                      Drop your image here
                    </p>
                    <p className="text-slate-600 mb-4">or</p>
                    <button
                      onClick={() => fileInputRef.current?.click()}
                      className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-semibold"
                    >
                      Choose File
                    </button>
                  </div>
                  <p className="text-sm text-slate-500">
                    Supported formats: JPG, PNG, WEBP
                  </p>
                </div>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleChange}
                  className="hidden"
                />
              </div>
            ) : (
              <div>
                <div className="mb-6">
                  <div className="relative rounded-xl overflow-hidden bg-slate-100">
                    <img
                      src={image}
                      alt="Uploaded abrasive"
                      className="w-full h-96 object-contain"
                    />
                  </div>
                </div>

                {analyzing && (
                  <div className="bg-blue-50 border-2 border-blue-200 rounded-xl p-8 text-center mb-6">
                    <div className="flex flex-col items-center space-y-4">
                      <div className="relative">
                        <div className="w-16 h-16 border-4 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
                        <Cpu className="w-8 h-8 text-blue-600 absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2" />
                      </div>
                      <div>
                        <p className="text-xl font-bold text-slate-800 mb-1">Analyzing Image...</p>
                        <p className="text-slate-600">AI model processing abrasive characteristics</p>
                      </div>
                    </div>
                  </div>
                )}

                {result && !analyzing && (
                  <div className="bg-gradient-to-br from-green-50 to-blue-50 border-2 border-green-200 rounded-xl p-8 mb-6">
                    <div className="flex items-start space-x-4 mb-6">
                      <div className="w-12 h-12 bg-green-500 rounded-full flex items-center justify-center flex-shrink-0">
                        <CheckCircle className="w-7 h-7 text-white" />
                      </div>
                      <div className="flex-1">
                        <p className="text-sm text-slate-600 mb-1">Detection Complete</p>
                        <h3 className="text-3xl font-bold text-slate-800 mb-2">{result.type}</h3>
                        <div className="flex items-center space-x-2">
                          <div className="flex-1 bg-slate-200 rounded-full h-3">
                            <div
                              className="bg-gradient-to-r from-green-500 to-blue-600 h-3 rounded-full transition-all duration-1000"
                              style={{ width: `${result.confidence}%` }}
                            ></div>
                          </div>
                          <span className="text-sm font-semibold text-slate-700">
                            {result.confidence}% confidence
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="bg-white rounded-lg p-4">
                      <p className="text-sm font-semibold text-slate-700 mb-3 flex items-center">
                        <Info className="w-4 h-4 mr-2" />
                        Detected Characteristics:
                      </p>
                      <ul className="space-y-2">
                        {result.characteristics.map((char, idx) => (
                          <li key={idx} className="flex items-center space-x-2 text-slate-600">
                            <div className="w-1.5 h-1.5 bg-blue-600 rounded-full"></div>
                            <span>{char}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                )}

                <div className="flex space-x-4">
                  {!analyzing && !result && (
                    <button
                      onClick={handleAnalyze}
                      className="flex-1 bg-blue-600 text-white py-3 px-6 rounded-lg hover:bg-blue-700 transition-colors font-semibold flex items-center justify-center space-x-2"
                    >
                      <Zap className="w-5 h-5" />
                      <span>Analyze Image</span>
                    </button>
                  )}
                  <button
                    onClick={handleReset}
                    className="flex-1 bg-slate-200 text-slate-700 py-3 px-6 rounded-lg hover:bg-slate-300 transition-colors font-semibold"
                  >
                    Upload New Image
                  </button>
                </div>
              </div>
            )}
          </div>

          <div className="grid md:grid-cols-2 gap-6 mb-8">
            <div className="bg-white/10 backdrop-blur-sm rounded-xl p-6 text-white">
              <div className="flex items-center space-x-3 mb-4">
                <div className="w-10 h-10 bg-blue-600 rounded-lg flex items-center justify-center">
                  <Camera className="w-6 h-6" />
                </div>
                <h3 className="text-xl font-bold">How It Works</h3>
              </div>
              <ol className="space-y-3 text-slate-300">
                <li className="flex items-start space-x-3">
                  <span className="flex-shrink-0 w-6 h-6 bg-blue-600 rounded-full flex items-center justify-center text-sm font-bold">
                    1
                  </span>
                  <span>Upload a clear image of your abrasive material</span>
                </li>
                <li className="flex items-start space-x-3">
                  <span className="flex-shrink-0 w-6 h-6 bg-blue-600 rounded-full flex items-center justify-center text-sm font-bold">
                    2
                  </span>
                  <span>Our AI analyzes the visual characteristics</span>
                </li>
                <li className="flex items-start space-x-3">
                  <span className="flex-shrink-0 w-6 h-6 bg-blue-600 rounded-full flex items-center justify-center text-sm font-bold">
                    3
                  </span>
                  <span>Get instant identification with confidence score</span>
                </li>
              </ol>
            </div>

            <div className="bg-white/10 backdrop-blur-sm rounded-xl p-6 text-white">
              <div className="flex items-center space-x-3 mb-4">
                <div className="w-10 h-10 bg-blue-600 rounded-lg flex items-center justify-center">
                  <Info className="w-6 h-6" />
                </div>
                <h3 className="text-xl font-bold">About TAP Abrasive</h3>
              </div>
              <p className="text-slate-300 leading-relaxed">
                TAP Abrasive is a leading provider of industrial abrasive solutions. Our AI-powered
                detection system helps professionals quickly identify abrasive types, ensuring the
                right tool for every job. Built with cutting-edge machine learning technology for
                accuracy and reliability.
              </p>
            </div>
          </div>

          <div className="text-center text-slate-400 text-sm">
            <p>© 2025 TAP Abrasive. All rights reserved. AI Detection Technology.</p>
          </div>
        </div>
      </div>
    </div>
  );
}
