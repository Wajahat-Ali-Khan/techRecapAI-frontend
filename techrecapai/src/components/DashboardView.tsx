import { } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, FileAudio, Clock, Trash2 } from 'lucide-react';
import type { AudioNote } from '../types';

interface DashboardViewProps {
  notes: AudioNote[];
  searchQuery: string;
  setSearchQuery: (query: string) => void;
  onSelectNote: (note: AudioNote) => void;
  onDeleteNote: (id: string) => void;
  onProcessNote: (id: string) => void;
  darkMode: boolean;
  formatDate: (date: string) => string;
  formatTime: (seconds: number) => string;
}


function DashboardView({ notes, searchQuery, setSearchQuery, onSelectNote, onDeleteNote, onProcessNote, darkMode, formatDate, formatTime }: DashboardViewProps) {
  return (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }}>
      {/* Search Bar */}
      <div className="mb-8 w-full max-w-5xl mx-auto">
        <div className={`flex items-center gap-3 px-4 sm:px-6 py-3 sm:py-4 rounded-xl ${darkMode ? 'bg-gray-800' : 'bg-white'} shadow-lg`}>
          <Search className={`w-5 h-5 ${darkMode ? 'text-gray-400' : 'text-gray-500'}`} />
          <input
            type="text"
            placeholder="Search by filename, date, or keywords..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className={`flex-1 bg-transparent outline-none ${darkMode ? 'text-white placeholder-gray-400' : 'text-gray-900 placeholder-gray-500'}`}
          />
        </div>
      </div>

      {/* Notes Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6 w-full max-w-7xl mx-auto auto-rows-fr">
        <AnimatePresence>
          {notes.map((note: AudioNote) => (
            <motion.div key={note.id} initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.9 }} whileHover={{ y: -4 }} className={`p-4 sm:p-6 rounded-xl ${darkMode ? 'bg-gray-800' : 'bg-white'} shadow-lg hover:shadow-xl transition-all cursor-pointer flex flex-col h-full`} onClick={() => onSelectNote(note)}>
              <div className="flex items-start justify-between mb-4">
                <FileAudio className={`w-8 h-8 ${darkMode ? 'text-purple-400' : 'text-purple-600'}`} />
                <div className="flex gap-2">
                  {note.status === 'completed' ? (
                    <span className="px-2 py-1 text-xs rounded-full bg-green-500/20 text-green-400">Completed</span>
                  ) : (
                    <span className="px-2 py-1 text-xs rounded-full bg-yellow-500/20 text-yellow-400">Processing</span>
                  )}
                </div>
              </div>

              <h3 className={`font-semibold mb-2 break-words ${darkMode ? 'text-white' : 'text-gray-900'}`}>{note.filename}</h3>

              <div className={`space-y-2 text-sm ${darkMode ? 'text-gray-400' : 'text-gray-600'}`}>
                <div className="flex items-center gap-2">
                  <Clock className="w-4 h-4" />
                  {formatTime(note.duration)}
                </div>
                <div className="text-xs">{formatDate(note.uploadDate)}</div>
              </div>

              <div className="mt-4 flex gap-2">
                {note.status === 'pending' && (
                  <motion.button whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }} onClick={(e) => { e.stopPropagation(); onProcessNote(note.id); }} className="flex-1 py-2 rounded-lg bg-purple-500 text-white text-sm font-medium">Process</motion.button>
                )}
                <motion.button whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }} onClick={(e) => { e.stopPropagation(); onDeleteNote(note.id); }} className="p-2 rounded-lg bg-red-500/20 text-red-400 hover:bg-red-500/30"><Trash2 className="w-4 h-4" /></motion.button>
              </div>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      {notes.length === 0 && (
        <div className={`text-center py-16 ${darkMode ? 'text-gray-400' : 'text-gray-600'}`}>
          <FileAudio className="w-16 h-16 mx-auto mb-4 opacity-50" />
          <p className="text-lg">No voice notes yet</p>
          <p className="text-sm">Upload or record your first audio note to get started</p>
        </div>
      )}
    </motion.div>
  );
}

export default DashboardView;