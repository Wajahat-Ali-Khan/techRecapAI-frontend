import { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Mic, Upload, Sun, Moon, LogOut, User, Home } from 'lucide-react';

// Import types
import type { AudioNote, AuthUser } from './types';

// Import API service
import { apiService } from './services/api';

// Import components
import AuthScreen from './components/AuthScreen';
import AuthContext from './contexts/AuthContext';
import DashboardView from './components/DashboardView';
import UploadView from './components/UploadView';
import DetailView from './components/DetailView';
import ProfileSettings from './components/ProfileSettings';

function App() {
  const [darkMode, setDarkMode] = useState(true);
  const [user, setUser] = useState<AuthUser | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [currentView, setCurrentView] = useState<'dashboard' | 'upload' | 'detail' | 'profile'>('dashboard');
  const [audioNotes, setAudioNotes] = useState<AudioNote[]>([]);
  const [selectedNote, setSelectedNote] = useState<AudioNote | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [isRecording, setIsRecording] = useState(false);
  const [recordingTime, setRecordingTime] = useState(0);
  const [uploadProgress, setUploadProgress] = useState(0);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    const savedToken = sessionStorage.getItem('token');
    const savedUser = sessionStorage.getItem('user');
    console.log("Saved Token:", savedToken);
    if (savedToken && savedUser) {
      setToken(savedToken);
      setUser(JSON.parse(savedUser));
      loadAudioNotes(savedToken);
    }
  }, []);

  const loadAudioNotes = async (authToken: string) => {
    try {
      console.log("Loading notes with token:", authToken);
      const notes = await apiService.getAudioNotes(authToken);
      setAudioNotes(notes);
    } catch (error) {
      console.error('Failed to load notes:', error);
    }
  };

  const updateUser = async (updates: { name?: string; email?: string; password?: string }) => {
    if (!token) return;
    try {
      const updated = await apiService.updateUser(updates, token);
      setUser(updated);
      sessionStorage.setItem('user', JSON.stringify(updated));
      return updated;
    } catch (error) {
      console.error('Update user failed:', error);
      throw error;
    }
  };

  const login = async (email: string, password: string) => {
    try {
      const response = await apiService.login(email, password);
      console.log("================",response.access_token)
      setToken(response.access_token);
      setUser(response.user);
      sessionStorage.setItem('token', response.access_token);
      sessionStorage.setItem('user', JSON.stringify(response.user));
      await loadAudioNotes(response.access_token);
    } catch (error) {
      throw new Error('Login failed');
    }
  };

  const register = async (email: string, password: string, name: string) => {
    try {
      const response = await apiService.register(email, password, name);
      setToken(response.access_token);
      setUser(response.user);
      sessionStorage.setItem('token', response.access_token);
      sessionStorage.setItem('user', JSON.stringify(response.user));
    } catch (error) {
      throw new Error('Registration failed');
    }
  };

  const logout = () => {
    setUser(null);
    setToken(null);
    sessionStorage.removeItem('token');
    sessionStorage.removeItem('user');
    setAudioNotes([]);
    setCurrentView('dashboard');
  };

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mediaRecorder = new MediaRecorder(stream);
      mediaRecorderRef.current = mediaRecorder;
      audioChunksRef.current = [];

      mediaRecorder.ondataavailable = (event) => {
        audioChunksRef.current.push(event.data);
      };

      mediaRecorder.onstop = async () => {
        const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/webm' });
        const file = new File([audioBlob], `recording-${Date.now()}.webm`, { type: 'audio/webm' });
        await handleFileUpload(file);
        stream.getTracks().forEach(track => track.stop());
      };

      mediaRecorder.start();
      setIsRecording(true);
      setRecordingTime(0);
      
      timerRef.current = setInterval(() => {
        setRecordingTime(prev => prev + 1);
      }, 1000);
    } catch (error) {
      console.error('Failed to start recording:', error);
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
      if (timerRef.current) {
        clearInterval(timerRef.current);
      }
    }
  };

  const handleFileUpload = async (file: File) => {
    if (!token) return;

    try {
      setUploadProgress(0);
      const interval = setInterval(() => {
        setUploadProgress(prev => Math.min(prev + 10, 90));
      }, 200);

  await apiService.uploadAudio(file, token);
      clearInterval(interval);
      setUploadProgress(100);

      await loadAudioNotes(token);
      setTimeout(() => {
        setUploadProgress(0);
        setCurrentView('dashboard');
      }, 1000);
    } catch (error) {
      console.error('Upload failed:', error);
      setUploadProgress(0);
    }
  };

  const processAudio = async (noteId: string) => {
    if (!token) return;

    try {
      await apiService.transcribeAudio(noteId, token);
      await apiService.generateSummary(noteId, token);
      await apiService.generateMinutes(noteId, token);
      await loadAudioNotes(token);
      
      const updatedNote = await apiService.getAudioNote(noteId, token);
      setSelectedNote(updatedNote);
    } catch (error) {
      console.error('Processing failed:', error);
    }
  };

  const exportToPDF = async (noteId: string) => {
    if (!token) return;

    try {
      const blob = await apiService.exportPDF(noteId, token);
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `meeting-minutes-${noteId}.pdf`;
      a.click();
    } catch (error) {
      console.error('Export failed:', error);
    }
  };

  const deleteNote = async (noteId: string) => {
    if (!token) return;

    try {
      await apiService.deleteAudio(noteId, token);
      await loadAudioNotes(token);
      if (selectedNote?.id === noteId) {
        setSelectedNote(null);
        setCurrentView('dashboard');
      }
    } catch (error) {
      console.error('Delete failed:', error);
    }
  };

  const filteredNotes = audioNotes.filter(note =>
    note.filename.toLowerCase().includes(searchQuery.toLowerCase()) ||
    note.transcript?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const formatDate = (dateString: string) => {
    if (!dateString) return 'Unknown date';
    const d = new Date(dateString);
    if (isNaN(d.getTime())) return 'Unknown date';
    return d.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  if (!user || !token) {
    return <AuthScreen onLogin={login} onRegister={register} darkMode={darkMode} setDarkMode={setDarkMode} />;
  }

  return (
    <AuthContext.Provider value={{ user, token, login, register, logout }}>
      <div className={`min-h-screen ${darkMode ? 'bg-gradient-to-br from-gray-900 via-purple-900 to-gray-900' : 'bg-gradient-to-br from-blue-50 via-purple-50 to-pink-50'} transition-colors duration-500`}>
        {/* Header */}
        <motion.header
          initial={{ y: -100 }}
          animate={{ y: 0 }}
          className={`${darkMode ? 'bg-gray-800/50' : 'bg-white/80'} backdrop-blur-lg border-b ${darkMode ? 'border-gray-700' : 'border-gray-200'} sticky top-0 z-50 h-16 sm:h-20 w-full`}
        >
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-full flex items-center justify-between">
            <div className="flex items-center justify-between w-full">
              <div className="flex items-center gap-3">
                <motion.div
                  whileHover={{ rotate: 360 }}
                  transition={{ duration: 0.5 }}
                  className="bg-gradient-to-r from-purple-500 to-pink-500 p-2 rounded-xl"
                >
                  <Mic className="w-6 h-6 text-white" />
                </motion.div>
                <h1 className={`text-2xl font-bold bg-gradient-to-r from-purple-400 to-pink-400 bg-clip-text text-transparent`}>
                  VoiceNotes AI
                </h1>
              </div>

              <div className="flex items-center gap-4">
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => setDarkMode(!darkMode)}
                  className={`p-2 rounded-lg ${darkMode ? 'bg-gray-700 text-yellow-400' : 'bg-gray-200 text-gray-700'}`}
                >
                  {darkMode ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
                </motion.button>

                <button onClick={() => setCurrentView('profile')} className={`flex items-center gap-2 px-3 py-2 rounded-lg ${darkMode ? 'bg-gray-700' : 'bg-gray-200'}`}>
                  <User className={`w-4 h-4 ${darkMode ? 'text-gray-400' : 'text-gray-600'}`} />
                  <span className={`text-sm ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>{user.name}</span>
                </button>

                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={logout}
                  className="p-2 rounded-lg bg-red-500/20 text-red-400 hover:bg-red-500/30"
                >
                  <LogOut className="w-5 h-5" />
                </motion.button>
              </div>
            </div>
          </div>
        </motion.header>

  {/* Main Content (add top padding to avoid sticky header overlap) */}
        <div className="container max-w-5xl mx-auto px-4 sm:px-6 py-8 pt-16 sm:pt-20 lg:pt-24 space-y-6">
          {/* Navigation */}
          <div className="flex gap-4 mb-8">
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => setCurrentView('dashboard')}
              className={`flex items-center gap-2 px-6 py-3 rounded-xl font-medium transition-all ${
                currentView === 'dashboard'
                  ? 'bg-gradient-to-r from-purple-500 to-pink-500 text-white shadow-lg'
                  : `${darkMode ? 'bg-gray-800 text-gray-300' : 'bg-white text-gray-700'} hover:shadow-md`
              }`}
            >
              <Home className="w-5 h-5" />
              Dashboard
            </motion.button>

            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => setCurrentView('upload')}
              className={`flex items-center gap-2 px-6 py-3 rounded-xl font-medium transition-all ${
                currentView === 'upload'
                  ? 'bg-gradient-to-r from-purple-500 to-pink-500 text-white shadow-lg'
                  : `${darkMode ? 'bg-gray-800 text-gray-300' : 'bg-white text-gray-700'} hover:shadow-md`
              }`}
            >
              <Upload className="w-5 h-5" />
              Upload
            </motion.button>
          </div>

          <AnimatePresence mode="wait">
            {currentView === 'dashboard' && (
              <DashboardView
                notes={filteredNotes}
                searchQuery={searchQuery}
                setSearchQuery={setSearchQuery}
                onSelectNote={async (note: AudioNote) => {
                  // fetch full note before navigating to ensure transcript/summary/minutes are present
                  try {
                    if (token) {
                      const full = await apiService.getAudioNote(note.id, token);
                      setSelectedNote(full);
                    } else {
                      setSelectedNote(note);
                    }
                  } catch (err) {
                    console.error('Failed to fetch full note:', err);
                    setSelectedNote(note);
                  }
                  setCurrentView('detail');
                }}
                onDeleteNote={deleteNote}
                onProcessNote={processAudio}
                darkMode={darkMode}
                formatDate={formatDate}
                formatTime={formatTime}
              />
            )}

            {currentView === 'upload' && (
              <UploadView
                isRecording={isRecording}
                recordingTime={recordingTime}
                uploadProgress={uploadProgress}
                onStartRecording={startRecording}
                onStopRecording={stopRecording}
                onFileUpload={handleFileUpload}
                darkMode={darkMode}
                formatTime={formatTime}
              />
            )}

            {currentView === 'detail' && selectedNote && (
              <DetailView
                note={selectedNote}
                onBack={() => setCurrentView('dashboard')}
                onExport={() => exportToPDF(selectedNote.id)}
                onDelete={() => deleteNote(selectedNote.id)}
                darkMode={darkMode}
                formatDate={formatDate}
                formatTime={formatTime}
              />
            )}
            {currentView === 'profile' && (
              <ProfileSettings
                user={user}
                onUpdate={async (updates: any) => {
                  try {
                    await updateUser(updates);
                  } catch (err) {
                    throw err;
                  }
                }}
                onBack={() => setCurrentView('dashboard')}
                darkMode={darkMode}
              />
            )}
          </AnimatePresence>
        </div>
      </div>
    </AuthContext.Provider>
  );
}

export default App;