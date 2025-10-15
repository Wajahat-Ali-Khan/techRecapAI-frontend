import type { LoginResponse, AudioNote } from '../types';

const API_BASE = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8001/api';

class ApiService {
  async login(email: string, password: string): Promise<LoginResponse> {
    const response = await fetch(`${API_BASE}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password })
    });
    
    if (!response.ok) {
      throw new Error('Login failed');
    }
    return response.json();
  }

  async register(email: string, password: string, name: string): Promise<LoginResponse> {
    const response = await fetch(`${API_BASE}/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password, name })
    });
    
    if (!response.ok) {
      throw new Error('Registration failed');
    }
    
    return response.json();
  }

  async uploadAudio(file: File, token: string): Promise<AudioNote> {
    const formData = new FormData();
    formData.append('audio', file);
    
    const response = await fetch(`${API_BASE}/audio/upload`, {
      method: 'POST',
      headers: { 'Authorization': `Bearer ${token}` },
      body: formData
    });
    
    if (!response.ok) {
      throw new Error('Upload failed');
    }
    
    return response.json();
  }

  async getAudioNotes(token: string): Promise<AudioNote[]> {
    const response = await fetch(`${API_BASE}/audio/`, {
      headers: { 'Authorization': `Bearer ${token}` }
    });
    
    if (!response.ok) {
      throw new Error('Failed to fetch notes');
    }
    
    return response.json();
  }

  async getAudioNote(id: string, token: string): Promise<AudioNote> {
    const response = await fetch(`${API_BASE}/audio/${id}`, {
      headers: { 'Authorization': `Bearer ${token}` }
    });
    
    if (!response.ok) {
      throw new Error('Failed to fetch note');
    }
    
    return response.json();
  }

  async transcribeAudio(id: string, token: string): Promise<AudioNote> {
    const response = await fetch(`${API_BASE}/audio/${id}/transcribe`, {
      method: 'POST',
      headers: { 'Authorization': `Bearer ${token}` }
    });
    
    if (!response.ok) {
      throw new Error('Transcription failed');
    }
    
    return response.json();
  }

  async generateSummary(id: string, token: string): Promise<AudioNote> {
    const response = await fetch(`${API_BASE}/audio/${id}/summary`, {
      method: 'POST',
      headers: { 'Authorization': `Bearer ${token}` }
    });
    
    if (!response.ok) {
      throw new Error('Summary generation failed');
    }
    
    return response.json();
  }

  async generateMinutes(id: string, token: string): Promise<AudioNote> {
    const response = await fetch(`${API_BASE}/audio/${id}/minutes`, {
      method: 'POST',
      headers: { 'Authorization': `Bearer ${token}` }
    });
    
    if (!response.ok) {
      throw new Error('Minutes generation failed');
    }
    
    return response.json();
  }

  async deleteAudio(id: string, token: string): Promise<{ message: string }> {
    const response = await fetch(`${API_BASE}/audio/${id}`, {
      method: 'DELETE',
      headers: { 'Authorization': `Bearer ${token}` }
    });
    
    if (!response.ok) {
      throw new Error('Delete failed');
    }
    
    return response.json();
  }

  async exportPDF(id: string, token: string): Promise<Blob> {
    const response = await fetch(`${API_BASE}/audio/${id}/export/pdf`, {
      headers: { 'Authorization': `Bearer ${token}` }
    });
    
    if (!response.ok) {
      throw new Error('Export failed');
    }
    
    return response.blob();
  }

  async updateUser(updates: { name?: string; email?: string; password?: string }, token: string): Promise<any> {
    const response = await fetch(`${API_BASE}/user`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
      body: JSON.stringify(updates)
    });

    if (!response.ok) {
      throw new Error('Update user failed');
    }

    return response.json();
  }
}

export const apiService = new ApiService();