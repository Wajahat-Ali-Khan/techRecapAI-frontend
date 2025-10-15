
import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Clock, Download, Trash2, FileText, CheckSquare, MessageSquare } from 'lucide-react';
import type { AudioNote } from '../types';

interface DetailViewProps {
  note: AudioNote;
  onBack: () => void;
  onExport: () => void;
  onDelete: () => void;
  darkMode: boolean;
  formatDate: (date: string) => string;
  formatTime: (seconds: number) => string;
}

function DetailView({  note, onBack, onExport, onDelete, darkMode, formatDate, formatTime }: DetailViewProps) {
  const [activeTab, setActiveTab] = useState<'transcript' | 'summary' | 'minutes'>('transcript');

  return (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }}>
      {/* Header */}
      <div className={`p-4 sm:p-6 md:p-8 rounded-2xl ${darkMode ? 'bg-gray-800' : 'bg-white'} shadow-xl mb-6 w-full max-w-5xl mx-auto`}>
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between mb-4 gap-4 w-full">
          <div>
            <h2 className={`text-2xl font-bold mb-2 ${darkMode ? 'text-white' : 'text-gray-900'}`}>{note.filename}</h2>
            <div className={`flex items-center gap-4 text-sm ${darkMode ? 'text-gray-400' : 'text-gray-600'}`}>
              <span className="flex items-center gap-1">
                <Clock className="w-4 h-4" />
                {formatTime(note.duration)}
              </span>
              <span>{formatDate(note.uploadDate)}</span>
            </div>
          </div>

          <div className="flex gap-2">
            <motion.button whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }} onClick={onExport} className="px-4 py-2 rounded-lg bg-purple-500 text-white flex items-center gap-2">
              <Download className="w-4 h-4" />
              Export PDF
            </motion.button>
            <motion.button whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }} onClick={onDelete} className="px-4 py-2 rounded-lg bg-red-500/20 text-red-400 hover:bg-red-500/30">
              <Trash2 className="w-4 h-4" />
            </motion.button>
          </div>
        </div>

        <motion.button whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }} onClick={onBack} className={`text-sm flex items-center gap-2 ${darkMode ? 'text-gray-400 hover:text-white' : 'text-gray-600 hover:text-gray-900'}`}>
          ← Back to Dashboard
        </motion.button>
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap gap-2 mb-6 w-full max-w-5xl mx-auto">
        {['transcript', 'summary', 'minutes'].map((tab) => (
          <motion.button key={tab} whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }} onClick={() => setActiveTab(tab as any)} className={`px-6 py-3 rounded-xl font-medium capitalize transition-all ${activeTab === tab ? 'bg-gradient-to-r from-purple-500 to-pink-500 text-white shadow-lg' : `${darkMode ? 'bg-gray-800 text-gray-300' : 'bg-white text-gray-700'} hover:shadow-md`}`}>
            {tab}
          </motion.button>
        ))}
      </div>

      {/* Content */}
      <AnimatePresence mode="wait">
        {activeTab === 'transcript' && (
          <motion.div key="transcript" initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 20 }} className={`p-4 sm:p-6 md:p-8 rounded-2xl ${darkMode ? 'bg-gray-800' : 'bg-white'} shadow-xl w-full max-w-5xl mx-auto`}>
            <div className="flex items-center gap-3 mb-6">
              <FileText className={`w-6 h-6 ${darkMode ? 'text-purple-400' : 'text-purple-600'}`} />
              <h3 className={`text-xl font-bold ${darkMode ? 'text-white' : 'text-gray-900'}`}>Full Transcript</h3>
            </div>
            <div className={`prose max-w-none ${darkMode ? 'text-gray-300' : 'text-gray-700'} whitespace-pre-wrap break-words`}>
              {note.transcript && note.transcript.trim() !== '' ? note.transcript : 'Transcript not available yet. Processing...'}
            </div>
          </motion.div>
        )}

        {activeTab === 'summary' && (
          <motion.div
            key="summary"
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 20 }}
            className={`p-8 rounded-2xl ${darkMode ? 'bg-gray-800' : 'bg-white'} shadow-xl`}
          >
            <div className="flex items-center gap-3 mb-6">
              <MessageSquare className={`w-6 h-6 ${darkMode ? 'text-purple-400' : 'text-purple-600'}`} />
              <h3 className={`text-xl font-bold ${darkMode ? 'text-white' : 'text-gray-900'}`}>
                Summary
              </h3>
            </div>
            <div className={`${darkMode ? 'text-gray-300' : 'text-gray-700'} leading-relaxed`}>
              {note.summary || 'Summary not available yet. Processing...'}
            </div>

            {note.topics && note.topics.length > 0 && (
              <div className="mt-8">
                <h4 className={`text-lg font-semibold mb-4 ${darkMode ? 'text-white' : 'text-gray-900'}`}>
                  Discussion Topics
                </h4>
                <div className="flex flex-wrap gap-2">
                  {note.topics.map((topic: string, index: number) => (
                    <span
                      key={index}
                      className="px-3 py-1 rounded-full bg-purple-500/20 text-purple-400 text-sm"
                    >
                      {topic}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </motion.div>
        )}

        {activeTab === 'minutes' && (
          <motion.div key="minutes" initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 20 }} className="space-y-6 max-w-7xl mx-auto">
            {/* If the backend uses a 'minutes' or 'meetingMinutes' field, prefer it. Otherwise fall back to actionItems/decisions */}
            {((note as any).minutes && (note as any).minutes.trim && (note as any).minutes.trim() !== '') ? (
              <div className={`p-6 sm:p-8 rounded-2xl ${darkMode ? 'bg-gray-800' : 'bg-white'} shadow-xl`}>
                <div className="flex items-center gap-3 mb-4">
                  <CheckSquare className={`w-6 h-6 ${darkMode ? 'text-green-400' : 'text-green-600'}`} />
                  <h3 className={`text-xl font-bold ${darkMode ? 'text-white' : 'text-gray-900'}`}>Meeting Minutes</h3>
                </div>
                <div className={`${darkMode ? 'text-gray-300' : 'text-gray-700'} leading-relaxed whitespace-pre-wrap`}>{(note as any).minutes}</div>
              </div>
            ) : ((note as any).meetingMinutes && (note as any).meetingMinutes.trim && (note as any).meetingMinutes.trim() !== '') ? (
              <div className={`p-6 sm:p-8 rounded-2xl ${darkMode ? 'bg-gray-800' : 'bg-white'} shadow-xl`}>
                <div className="flex items-center gap-3 mb-4">
                  <CheckSquare className={`w-6 h-6 ${darkMode ? 'text-green-400' : 'text-green-600'}`} />
                  <h3 className={`text-xl font-bold ${darkMode ? 'text-white' : 'text-gray-900'}`}>Meeting Minutes</h3>
                </div>
                <div className={`${darkMode ? 'text-gray-300' : 'text-gray-700'} leading-relaxed whitespace-pre-wrap`}>{(note as any).meetingMinutes}</div>
              </div>
            ) : ((note.actionItems && note.actionItems.length > 0) || (note.decisions && note.decisions.length > 0)) ? (
              <div className={`p-6 sm:p-8 rounded-2xl ${darkMode ? 'bg-gray-800' : 'bg-white'} shadow-xl`}> 
                {note.actionItems && note.actionItems.length > 0 && (
                  <div className="mb-6">
                    <h4 className={`text-lg font-semibold mb-3 ${darkMode ? 'text-white' : 'text-gray-900'}`}>Action Items</h4>
                    <ul className="list-disc list-inside space-y-2 text-sm">
                      {note.actionItems.map((item: string, index: number) => (
                        <li key={index} className={darkMode ? 'text-gray-300' : 'text-gray-700'}>{item}</li>
                      ))}
                    </ul>
                  </div>
                )}

                {note.decisions && note.decisions.length > 0 && (
                  <div>
                    <h4 className={`text-lg font-semibold mb-3 ${darkMode ? 'text-white' : 'text-gray-900'}`}>Decisions</h4>
                    <ul className="list-disc list-inside space-y-2 text-sm">
                      {note.decisions.map((decision: string, index: number) => (
                        <li key={index} className={darkMode ? 'text-gray-300' : 'text-gray-700'}>{decision}</li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            ) : (
              <div className={`p-6 sm:p-8 rounded-2xl ${darkMode ? 'bg-gray-800' : 'bg-white'} shadow-xl text-center`}>
                <p className={darkMode ? 'text-gray-400' : 'text-gray-600'}>Meeting minutes not available yet. Processing...</p>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}

export default DetailView;