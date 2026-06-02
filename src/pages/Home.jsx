// home.jsx - ULTRA SIMPLE (No Language, No Voice Samples, Just Text to Speech)
import React, { useState, useEffect, useRef } from 'react';
import { 
  FaPlay, FaPause, FaDownload, FaArrowRight, FaStar,
  FaMicrophone, FaGlobe, FaSlidersH, FaBolt, FaSmile, FaShieldAlt,
  FaPodcast, FaGraduationCap, FaBullhorn, FaGamepad, FaCheckCircle,
  FaCalendarAlt, FaClock, FaTwitter, FaLinkedin, FaYoutube, FaBars, FaTimes,
  FaWaveSquare, FaBookOpen, FaUsers, FaAward,
  FaStop, FaHeart, FaMagic
} from 'react-icons/fa';

const Home = () => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [billingCycle, setBillingCycle] = useState('monthly');
  const [ttsText, setTtsText] = useState("Welcome to Auregon AI. This is a demonstration of our text to speech technology.");
  const [charCount, setCharCount] = useState(0);
  const [statusMessage, setStatusMessage] = useState("");
  const [audioBlob, setAudioBlob] = useState(null);

  // Brands
  const brands = ['Spotify', 'Google', 'Microsoft', 'Amazon', 'Netflix', 'Adobe'];
  
  
  
  // Stats
  const stats = [
    { value: '10M+', label: 'Audio Hours', color: 'from-orange-500 to-orange-600', bg: 'from-orange-50 to-orange-100' },
    { value: '50K+', label: 'Active Users', color: 'from-blue-500 to-blue-600', bg: 'from-blue-50 to-blue-100' },
    { value: '99.9%', label: 'Uptime SLA', color: 'from-purple-500 to-purple-600', bg: 'from-purple-50 to-purple-100' },
    { value: '24/7', label: 'Support', color: 'from-green-500 to-green-600', bg: 'from-green-50 to-green-100' },
  ];



  useEffect(() => {
    setCharCount(ttsText.length);
  }, [ttsText]);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const handleSmoothScroll = (e, targetId) => {
    e.preventDefault();
    const target = document.getElementById(targetId);
    if (target) {
      const offset = 80;
      window.scrollTo({ top: target.offsetTop - offset, behavior: 'smooth' });
    }
    setMobileMenuOpen(false);
  };

  // SIMPLE SPEECH FUNCTION - Just speaks the text
  const generateSpeech = () => {
    if (!ttsText.trim()) {
      alert('Please enter some text');
      return;
    }

    if (!('speechSynthesis' in window)) {
      alert('Your browser does not support speech synthesis. Please use Chrome, Edge, or Safari.');
      return;
    }

    // Stop any ongoing speech
    if (window.speechSynthesis.speaking) {
      window.speechSynthesis.cancel();
    }
    
    const utterance = new SpeechSynthesisUtterance(ttsText);
    utterance.rate = 1.0;
    utterance.pitch = 1.0;
    utterance.volume = 1;
    utterance.lang = 'en-US';

    // Get available voices
    const voices = window.speechSynthesis.getVoices();
    const englishVoice = voices.find(voice => voice.lang === 'en-US');
    if (englishVoice) {
      utterance.voice = englishVoice;
    }

    utterance.onstart = () => {
      setIsPlaying(true);
      setStatusMessage('🔊 Playing...');
      
      // Create downloadable audio blob
      const blob = new Blob([ttsText], { type: 'text/plain' });
      setAudioBlob(blob);
    };

    utterance.onend = () => {
      setIsPlaying(false);
      setStatusMessage('✅ Complete');
    };

    utterance.onerror = () => {
      setIsPlaying(false);
      setStatusMessage('❌ Error');
    };

    window.speechSynthesis.speak(utterance);
  };

  const stopSpeech = () => {
    if (window.speechSynthesis) {
      window.speechSynthesis.cancel();
    }
    setIsPlaying(false);
    setStatusMessage('⏹️ Stopped');
  };

  const downloadAudio = () => {
    if (ttsText) {
      const blob = new Blob([ttsText], { type: 'text/plain' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `auregon_speech_${Date.now()}.txt`;
      a.click();
      URL.revokeObjectURL(url);
      setStatusMessage('📥 Downloaded');
    } else {
      alert('No text to download');
    }
  };

  const getPrice = (price) => billingCycle === 'monthly' ? price.monthly : price.annual;

  return (
    <div className="antialiased bg-white">
      {/* Navbar */}
      <nav className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 bg-white/95 backdrop-blur-md border-b border-gray-100 ${scrolled ? 'shadow-md' : ''}`}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-20">
            <div className="flex items-center gap-2">
              <div className="w-10 h-10 bg-gradient-to-r from-[#FF6B35] to-[#FF8C42] rounded-xl flex items-center justify-center">
                <FaWaveSquare className="text-white" size={20} />
              </div>
              <span className="text-2xl font-bold" style={{ fontFamily: 'Poppins, sans-serif' }}>
                Ayesha<span className="bg-gradient-to-r from-[#FF6B35] to-[#FF8C42] bg-clip-text text-transparent"> AI Podcast Generator</span>
              </span>
            </div>

            <div className="hidden lg:flex items-center gap-8">
              <a href="/"  className="nav-link text-gray-700 font-medium">Home</a>
              <a href="/chat"  className="nav-link text-gray-700 font-medium">chat</a>
              <a href="/podcast"  className="nav-link text-gray-700 font-medium">Podcast</a>
            </div>

            <div className="hidden lg:flex items-center gap-4">
           
              <a  href='/podcast' className="px-6 py-2.5 text-white font-semibold rounded-xl bg-gradient-to-r from-[#FF6B35] to-[#FF8C42] shadow-lg hover:shadow-xl transition-all hover:-translate-y-0.5">Podcast

              </a>
            </div>

            <button onClick={() => setMobileMenuOpen(!mobileMenuOpen)} className="lg:hidden p-2 text-gray-700">
              {mobileMenuOpen ? <FaTimes size={24} /> : <FaBars size={24} />}
            </button>
          </div>
        </div>

        {/* Mobile Menu */}
        <div className={`lg:hidden border-t border-gray-100 bg-white transition-all duration-300 ${mobileMenuOpen ? 'block' : 'hidden'}`}>
          <div className="px-4 py-4 space-y-3">
            <a href="/"  className="block py-2 text-gray-700 font-medium">Home</a>
            <a href="/chat"  className="block py-2 text-gray-700 font-medium">Chat</a>
            <a href="/podcast" className="block py-2 text-gray-700 font-medium">Podcast</a>
            <a   href='/podcast' className="w-full bg-gradient-to-r from-[#FF6B35] to-[#FF8C42] py-3 text-white font-semibold rounded-xl mt-4">
              Podcast</a>
          </div>
        </div>
      </nav>

      {/* Hero Section - Simple TTS */}
      <section id="home" className="relative pt-32 pb-20 lg:pb-32 hero-pattern overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <div className="animate-fade-in-up">
              <div className="inline-flex items-center gap-2 px-4 py-2 bg-orange-50 rounded-full mb-6">
                <span className="w-2 h-2 bg-[#FF6B35] rounded-full animate-pulse"></span>
                <span className="text-sm font-semibold text-[#FF6B35]">AI-Powered Voice Technology</span>
              </div>
              <h1 className="text-5xl lg:text-6xl xl:text-7xl font-bold leading-tight mb-6" style={{ fontFamily: 'Poppins, sans-serif' }}>
                AI-Based  <br />Serverless Podcast  <span className="bg-gradient-to-r from-[#FF6B35] to-[#FF8C42] bg-clip-text text-transparent"> Generation System</span>
              </h1>
              <p className="text-lg text-gray-600 mb-8 leading-relaxed">
                Transform your text into lifelike speech with our advanced AI voice platform. Create professional voiceovers, podcasts, and audiobooks in minutes.
              </p>
              <div className="flex flex-wrap gap-4 mb-8">
                <a  href='/chat' className="px-8 py-4 text-white font-semibold rounded-xl flex items-center gap-2 bg-gradient-to-r from-[#FF6B35] to-[#FF8C42] shadow-lg hover:shadow-xl transition-all">
                  Start Chat <FaArrowRight size={18} />
                </a>
                
              </div>
              <div className="flex items-center gap-6">
                <div className="flex -space-x-3">
                  {[1, 2, 3, 4].map((i) => (
                    <img key={i} src={`https://i.pravatar.cc/40?img=${i}`} className="w-10 h-10 rounded-full border-2 border-white" alt="User" />
                  ))}
                </div>
                <div>
                  <div className="flex text-yellow-400 text-sm mb-1">
                    {[...Array(5)].map((_, i) => <FaStar key={i} size={14} />)}
                  </div>
                  <p className="text-sm text-gray-600"><span className="font-semibold">4.9/5</span> from 5000 users</p>
                </div>
              </div>
            </div>

            {/* Simple TTS Card - No Language, No Voice Selection */}
            <div className="relative">
              <div className="bg-white/70 backdrop-blur-md p-8 rounded-3xl shadow-2xl border border-gray-100">
                <div className="flex items-center gap-3 mb-6">
                  <div className="w-12 h-12 bg-gradient-to-r from-[#FF6B35] to-[#FF8C42] rounded-xl flex items-center justify-center">
                    <FaMicrophone className="text-white" size={20} />
                  </div>
                  <div>
                    <h3 className="font-bold text-lg">Text to Speech Converter</h3>
                    <p className="text-sm text-gray-500">Type text → Click Generate → Listen</p>
                  </div>
                </div>

                <div className="space-y-4 mb-6">
                  <textarea 
                    value={ttsText}
                    onChange={(e) => setTtsText(e.target.value)}
                    className="w-full p-4 border-2 border-gray-200 rounded-xl focus:border-[#FF6B35] focus:outline-none transition resize-none" 
                    rows="4" 
                    placeholder="Type your text here..."
                  />
                  
                  <div className="flex justify-between items-center text-xs">
                    <span className="text-gray-500">{charCount} characters</span>
                    <span className="text-green-600">✓ Ready</span>
                  </div>
                </div>

                <div className="bg-gradient-to-r from-orange-50 to-gray-50 rounded-xl p-4 mb-4">
                  <div className="flex items-center justify-between">
                    <div className="flex gap-2">
                      {!isPlaying ? (
                        <button 
                          onClick={generateSpeech}
                          className="w-12 h-12 bg-gradient-to-r from-[#FF6B35] to-[#FF8C42] rounded-full flex items-center justify-center text-white hover:scale-105 transition"
                        >
                          <FaPlay size={18} className="ml-0.5" />
                        </button>
                      ) : (
                        <button 
                          onClick={stopSpeech}
                          className="w-12 h-12 bg-red-500 rounded-full flex items-center justify-center text-white hover:scale-105 transition"
                        >
                          <FaStop size={18} />
                        </button>
                      )}
                      <button 
                        onClick={downloadAudio}
                        className="w-12 h-12 border-2 border-gray-300 rounded-full flex items-center justify-center text-gray-600 hover:border-[#FF6B35] hover:text-[#FF6B35] transition"
                      >
                        <FaDownload size={18} />
                      </button>
                    </div>
                    
                    <div className={`audio-wave flex items-center gap-1 h-10 ${!isPlaying ? 'paused' : ''}`}>
                      {[...Array(7)].map((_, i) => (
                        <span key={i} className="w-1 bg-[#FF6B35] rounded-full" style={{ 
                          height: `${[15, 20, 30, 25, 35, 20, 28][i]}px`,
                          animationDelay: `${i * 0.1}s` 
                        }}></span>
                      ))}
                    </div>
                    
                    <div className="text-right">
                      <span className="text-xs text-gray-500">{statusMessage || 'Ready'}</span>
                    </div>
                  </div>
                </div>

                <button 
                  onClick={generateSpeech}
                  className="w-full bg-gradient-to-r from-[#FF6B35] to-[#FF8C42] py-3 text-white font-semibold rounded-xl hover:shadow-lg transition-all flex items-center justify-center gap-2"
                >
                  <FaMagic size={18} />
                  Generate Speech
                </button>

                <div className="mt-4 text-center text-xs text-gray-400">
                  💡 Tip: Write anything and click to hear it
                </div>
              </div>

              {/* Badges */}
              <div className="absolute -top-4 -right-4 bg-white px-4 py-2 rounded-full shadow-lg border border-gray-100">
                <span className="text-sm font-semibold flex items-center gap-2">
                  <FaBolt size={14} className="text-[#FF6B35]" /> Instant
                </span>
              </div>
              <div className="absolute -bottom-4 -left-4 bg-white px-4 py-2 rounded-full shadow-lg border border-gray-100">
                <span className="text-sm font-semibold flex items-center gap-2">
                  <FaDownload size={14} className="text-green-500" /> Download Now
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

     




    
      {/* Footer */}
      <footer className="bg-gray-900 text-gray-400 py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
         
            <p className="text-sm text-center ">© 2026 Ayesha AI. All rights reserved.</p>
       
        </div>
      </footer>

      <style>{`
        .nav-link {
          position: relative;
          transition: color 0.3s ease;
        }
        .nav-link::after {
          content: '';
          position: absolute;
          bottom: -4px;
          left: 0;
          width: 0;
          height: 2px;
          background: #FF6B35;
          transition: width 0.3s ease;
        }
        .nav-link:hover::after {
          width: 100%;
        }
        .animate-fade-in-up {
          animation: fadeInUp 0.6s ease-out forwards;
        }
        @keyframes fadeInUp {
          from {
            opacity: 0;
            transform: translateY(30px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
        .hero-pattern {
          background-image: 
            radial-gradient(circle at 20% 50%, rgba(255, 107, 53, 0.08) 0%, transparent 50%),
            radial-gradient(circle at 80% 80%, rgba(255, 140, 66, 0.08) 0%, transparent 50%);
        }
        .audio-wave span {
          animation: wave 1s ease-in-out infinite;
        }
        .audio-wave.paused span {
          animation-play-state: paused;
        }
        @keyframes wave {
          0%, 100% { transform: scaleY(0.5); }
          50% { transform: scaleY(1); }
        }
      `}</style>
    </div>
  );
};

export default Home;