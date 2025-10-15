
import { useRef } from 'react';
import { motion } from 'framer-motion';
import { Mic, Upload, Pause } from 'lucide-react';

interface UploadViewProps {
  isRecording: boolean;
  recordingTime: number;
  uploadProgress: number;
  onStartRecording: () => void;
  onStopRecording: () => void;
  onFileUpload: (file: File) => void;
  darkMode: boolean;
  formatTime: (seconds: number) => string;
}


function UploadView({ isRecording, recordingTime, uploadProgress, onStartRecording, onStopRecording, onFileUpload, darkMode, formatTime }: UploadViewProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    const file = e.dataTransfer.files[0];
    if (file && (file.type.includes('audio') || file.name.match(/\.(mp3|wav|m4a|webm)$/))) {
      onFileUpload(file);
    }
  };

  return (
  <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }} className="w-full max-w-4xl mx-auto space-y-8">
      {/* Recording Section */}
      <div className={`p-6 sm:p-8 md:p-10 rounded-2xl ${darkMode ? 'bg-gray-800' : 'bg-white'} shadow-xl`}>
        <h2 className={`text-2xl font-bold mb-6 text-center ${darkMode ? 'text-white' : 'text-gray-900'}`}>
          Record Audio
        </h2>

  <div className="flex flex-col items-center">
          {isRecording && (
            <motion.div
              animate={{ scale: [1, 1.2, 1] }}
              transition={{ repeat: Infinity, duration: 1.5 }}
              className="mb-6"
            >
              <div className="w-24 h-24 rounded-full bg-red-500/20 flex items-center justify-center">
                <div className="w-16 h-16 rounded-full bg-red-500 flex items-center justify-center">
                  <Mic className="w-8 h-8 text-white" />
                </div>
              </div>
            </motion.div>
          )}

          {isRecording && (
            <div className={`text-3xl font-bold mb-6 ${darkMode ? 'text-white' : 'text-gray-900'}`}>
              {formatTime(recordingTime)}
            </div>
          )}

          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={isRecording ? onStopRecording : onStartRecording}
            className={`px-8 py-4 rounded-xl font-medium flex items-center gap-3 ${
              isRecording
                ? 'bg-red-500 hover:bg-red-600'
                : 'bg-gradient-to-r from-purple-500 to-pink-500 hover:shadow-lg'
            } text-white transition-all`}
          >
            {isRecording ? (
              <>
                <Pause className="w-5 h-5" />
                Stop Recording
              </>
            ) : (
              <>
                <Mic className="w-5 h-5" />
                Start Recording
              </>
            )}
          </motion.button>
        </div>
      </div>

      {/* Upload Section */}
      <div className={`p-6 sm:p-8 rounded-2xl ${darkMode ? 'bg-gray-800' : 'bg-white'} shadow-xl`}>
        <h2 className={`text-2xl font-bold mb-6 text-center ${darkMode ? 'text-white' : 'text-gray-900'}`}>Upload Audio File</h2>

        <div className="mx-auto w-full max-w-3xl">
          <div onDrop={handleDrop} onDragOver={(e) => e.preventDefault()} onClick={() => fileInputRef.current?.click()} className={`w-full mx-auto border-2 border-dashed rounded-xl p-8 sm:p-12 text-center cursor-pointer transition-all ${darkMode ? 'border-gray-600 hover:border-purple-500 hover:bg-gray-700/50' : 'border-gray-300 hover:border-purple-500 hover:bg-purple-50'} min-h-40 sm:min-h-48 flex items-center justify-center`}>
            <div className="flex flex-col items-center w-full">
              <Upload className={`w-16 h-16 mx-auto mb-4 ${darkMode ? 'text-gray-400' : 'text-gray-500'}`} />
              <p className={`text-lg mb-2 ${darkMode ? 'text-white' : 'text-gray-900'}`}>Drop your audio file here</p>
              <p className={`text-sm ${darkMode ? 'text-gray-400' : 'text-gray-600'}`}>or click to browse</p>
              <p className={`text-xs mt-2 ${darkMode ? 'text-gray-500' : 'text-gray-500'}`}>Supports: MP3, WAV, M4A, WEBM (max 30 minutes)</p>
              <input ref={fileInputRef} type="file" accept="audio/*,.mp3,.wav,.m4a,.webm" onChange={(e) => e.target.files?.[0] && onFileUpload(e.target.files[0])} className="hidden" />
            </div>
          </div>
        </div>

        {uploadProgress > 0 && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="mt-6"
          >
            <div className="flex items-center justify-between mb-2">
              <span className={`text-sm ${darkMode ? 'text-gray-400' : 'text-gray-600'}`}>
                Uploading...
              </span>
              <span className={`text-sm font-medium ${darkMode ? 'text-white' : 'text-gray-900'}`}>
                {uploadProgress}%
              </span>
            </div>
            <div className={`h-2 rounded-full overflow-hidden ${darkMode ? 'bg-gray-700' : 'bg-gray-200'}`}>
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${uploadProgress}%` }}
                className="h-full bg-gradient-to-r from-purple-500 to-pink-500"
              />
            </div>
          </motion.div>
        )}
      </div>
    </motion.div>
  );
}

export default UploadView;