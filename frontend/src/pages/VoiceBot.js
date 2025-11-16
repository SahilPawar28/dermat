import React, { useContext, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AuthContext } from '../App';
import axios from 'axios';
import { toast } from 'sonner';
import { FiMic, FiPlay, FiVolume2 } from 'react-icons/fi';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const VoiceBot = () => {
  const navigate = useNavigate();
  const { user, logout } = useContext(AuthContext);
  const [text, setText] = useState('');
  const [generating, setGenerating] = useState(false);
  const [audioData, setAudioData] = useState(null);
  const [playing, setPlaying] = useState(false);

  const generateVoice = async () => {
    if (!text.trim()) {
      toast.error('Please enter some text');
      return;
    }

    setGenerating(true);
    
    try {
      const response = await axios.post(`${API}/voice/generate`, {
        text: text
      });

      setAudioData(response.data.audio);
      toast.success('Voice generated successfully!');
    } catch (error) {
      toast.error('Failed to generate voice');
    } finally {
      setGenerating(false);
    }
  };

  const playAudio = () => {
    if (!audioData) return;

    const audio = new Audio(`data:audio/mp3;base64,${audioData}`);
    audio.play();
    setPlaying(true);
    
    audio.onended = () => {
      setPlaying(false);
    };
  };

  return (
    <div className="dashboard" data-testid="voice-bot-page">
      {/* Navbar */}
      <nav className="navbar">
        <div className="navbar-container">
          <a href="/" className="navbar-brand" data-testid="voice-brand">DermaCare</a>
          <div className="navbar-menu">
            <button onClick={() => navigate('/dashboard')} className="nav-link" data-testid="nav-dashboard">Dashboard</button>
            <button onClick={() => navigate('/voice-bot')} className="nav-link" data-testid="nav-voice">Voice Bot</button>
            <button onClick={logout} className="nav-btn" data-testid="nav-logout">Logout</button>
          </div>
        </div>
      </nav>

      <div className="dashboard-container">
        <h1 style={{fontSize: '2.5rem', marginBottom: '0.5rem', fontFamily: 'Spectral'}} data-testid="voice-title">
          Voice Assistant
        </h1>
        <p style={{color: '#718096', marginBottom: '2rem'}} data-testid="voice-subtitle">
          Convert text to natural-sounding speech
        </p>

        <div className="dashboard-card" style={{maxWidth: '800px', margin: '0 auto'}} data-testid="voice-container">
          {/* Text Input */}
          <div className="form-group">
            <label className="form-label" data-testid="text-label">Enter Text</label>
            <textarea
              className="form-input"
              rows={6}
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder="Enter the text you want to convert to speech..."
              data-testid="text-input"
            />
          </div>

          {/* Generate Button */}
          <button 
            onClick={generateVoice}
            disabled={generating || !text.trim()}
            className="btn-primary"
            style={{width: '100%', marginBottom: '2rem', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem'}}
            data-testid="generate-button"
          >
            <FiMic /> {generating ? 'Generating...' : 'Generate Voice'}
          </button>

          {/* Audio Player */}
          {audioData && (
            <div 
              style={{
                padding: '2rem',
                background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                borderRadius: '12px',
                textAlign: 'center',
                color: 'white'
              }}
              data-testid="audio-player"
            >
              <FiVolume2 size={48} style={{marginBottom: '1rem'}} />
              <h3 style={{marginBottom: '1rem', color: 'white'}}>Voice Ready!</h3>
              <button 
                onClick={playAudio}
                disabled={playing}
                style={{
                  padding: '1rem 2.5rem',
                  background: 'white',
                  color: '#667eea',
                  border: 'none',
                  borderRadius: '50px',
                  fontWeight: 600,
                  fontSize: '1.1rem',
                  cursor: 'pointer',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '0.5rem',
                  transition: 'all 0.3s ease'
                }}
                data-testid="play-button"
              >
                <FiPlay /> {playing ? 'Playing...' : 'Play Audio'}
              </button>
            </div>
          )}

          {/* Info */}
          <div style={{marginTop: '2rem', padding: '1rem', background: '#f7fafc', borderRadius: '8px'}} data-testid="voice-info">
            <h4 style={{marginBottom: '0.5rem'}}>How it works:</h4>
            <ul style={{color: '#718096', paddingLeft: '1.5rem'}}>
              <li>Enter any text you want to convert to speech</li>
              <li>Click "Generate Voice" to create audio</li>
              <li>Play the generated audio using the play button</li>
              <li>Powered by OpenAI's advanced text-to-speech technology</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
};

export default VoiceBot;
