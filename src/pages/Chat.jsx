// Chat.jsx
import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import io from 'socket.io-client';
import { 
  Send, Plus, Trash2, Mic, MicOff, Image, X, 
  ArrowLeft, Menu, MoreVertical, CheckCircle, Star,
  Bot, User, Clock, Loader2, Phone, Video, Search,
  Paperclip, Smile, CornerDownLeft, Volume2, VolumeX
} from 'lucide-react';
import { myAPI } from '../api';



const me = myAPI


// Connect to backend server
const socket = io(me, {
  transports: ['websocket', 'polling'],
  autoConnect: true
});

// Typing animation dots
const TypingIndicator = () => (
  <div className="flex items-center space-x-1.5 px-4 py-3 rounded-2xl bg-gradient-to-r from-gray-700 to-gray-800 text-white w-fit shadow-md">
    <div className="w-2 h-2 bg-[#FF6B35] rounded-full animate-bounce [animation-delay:-0.3s]"></div>
    <div className="w-2 h-2 bg-[#FF8C42] rounded-full animate-bounce [animation-delay:-0.15s]"></div>
    <div className="w-2 h-2 bg-[#FF6B35] rounded-full animate-bounce"></div>
    <span className="text-sm text-gray-300 ml-1">Ayesha AI is thinking</span>
  </div>
);

// Single Message Component
const Message = ({ message, isUser }) => {
  const isImage = message.type === 'image';
  const hasImagePreview = message.imageData;
  
  return (
    <div className={`flex ${isUser ? 'justify-end' : 'justify-start'} animate-fade-in-up`}>
      <div className={`max-w-[80%] md:max-w-[70%] lg:max-w-[60%] rounded-2xl px-4 py-3 shadow-lg transition-all duration-200 ${
        isUser 
          ? 'bg-gradient-to-r from-[#FF6B35] to-[#FF8C42] text-white rounded-br-sm' 
          : 'bg-white/95 backdrop-blur-sm text-gray-800 rounded-bl-sm border border-gray-100'
      }`}>
        {hasImagePreview && (
          <div className="mb-2">
            <img 
              src={message.imageData} 
              alt="Uploaded" 
              className="max-h-40 rounded-lg object-contain border border-gray-200"
            />
          </div>
        )}
        <p className="whitespace-pre-wrap break-words text-[15px] leading-relaxed">
          {message.text}
        </p>
        <span className={`text-[10px] mt-1 block ${isUser ? 'text-white/60' : 'text-gray-400'}`}>
          {new Date(message.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
        </span>
      </div>
    </div>
  );
};

// Sidebar Component with brand styling
const Sidebar = ({ chats, currentChatId, onNewChat, onSelectChat, onDeleteChat }) => {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  
  return (
    <>
      {/* Mobile menu button */}
      <button 
        onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
        className="lg:hidden fixed top-4 left-4 z-50 bg-[#FF6B35] text-white p-2 rounded-lg shadow-lg"
      >
        <Menu size={20} />
      </button>
      
      {/* Sidebar */}
      <div className={`
        fixed lg:relative z-40 w-72 h-screen bg-gradient-to-b from-gray-900 to-gray-800 
        flex flex-col shadow-2xl transition-transform duration-300 ease-in-out
        ${isMobileMenuOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}
      `}>
        {/* Brand Header */}
        <div className="p-4 border-b border-gray-700/50">
          <div className="flex items-center gap-2 mb-4">
            <div className="w-10 h-10 bg-gradient-to-r from-[#FF6B35] to-[#FF8C42] rounded-xl flex items-center justify-center shadow-lg">
              <svg className="w-5 h-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
              </svg>
            </div>
            <div>
              <span className="text-xl font-bold text-white">Ayesha</span>
              <span className="text-xl font-bold bg-gradient-to-r from-[#FF6B35] to-[#FF8C42] bg-clip-text text-transparent"> AI Chat</span>
              <p className="text-xs text-gray-400">Chat Assistant</p>
            </div>
          </div>
          
          <button
            onClick={onNewChat}
            className="w-full flex items-center justify-center gap-2 bg-gradient-to-r from-[#FF6B35] to-[#FF8C42] hover:shadow-lg transition-all duration-200 text-white rounded-xl px-4 py-3 shadow-md"
          >
            <Plus size={18} />
            <span className="font-medium text-sm">New Conversation</span>
          </button>
        </div>
        
        {/* Chat List */}
        <div className="flex-1 overflow-y-auto px-3 py-4 space-y-1.5 custom-scrollbar">
          {chats.length === 0 ? (
            <div className="text-center text-gray-500 text-sm mt-8 px-2">
              <Bot size={40} className="mx-auto mb-3 opacity-30" />
              No conversations yet
              <br />
              <span className="text-xs">Click "New Conversation" to start</span>
            </div>
          ) : (
            chats.map((chat) => (
              <div
                key={chat.id}
                className={`group relative flex items-center justify-between rounded-xl px-3 py-3 cursor-pointer transition-all duration-200 ${
                  currentChatId === chat.id 
                    ? 'bg-gradient-to-r from-[#FF6B35]/20 to-[#FF8C42]/20 border border-[#FF6B35]/30 shadow-md' 
                    : 'hover:bg-gray-700/50 text-gray-300'
                }`}
                onClick={() => onSelectChat(chat.id)}
              >
                <div className="flex items-center gap-2.5 truncate flex-1">
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center ${
                    currentChatId === chat.id ? 'bg-[#FF6B35] text-white' : 'bg-gray-700 text-gray-400'
                  }`}>
                    <Bot size={14} />
                  </div>
                  <div className="truncate flex-1">
                    <p className="truncate text-sm font-medium">{chat.title || 'New conversation'}</p>
                    <p className="text-xs text-gray-500">
                      {new Date(chat.createdAt).toLocaleDateString()}
                    </p>
                  </div>
                </div>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    onDeleteChat(chat.id);
                  }}
                  className="opacity-0 group-hover:opacity-100 hover:bg-red-500/20 p-2 rounded-lg transition-all"
                >
                  <Trash2 size={14} className="text-gray-400 hover:text-red-400" />
                </button>
              </div>
            ))
          )}
        </div>
        
        {/* Footer */}
        <div className="p-4 border-t border-gray-700/50">
          <div className="flex items-center gap-2 text-xs text-gray-500">
            <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
            <span>Connected to AI Server</span>
          </div>
        </div>
      </div>
      
      {/* Overlay for mobile */}
      {isMobileMenuOpen && (
        <div 
          className="fixed inset-0 bg-black/50 z-30 lg:hidden"
          onClick={() => setIsMobileMenuOpen(false)}
        />
      )}
    </>
  );
};

// Input Box Component with image & voice
const InputBox = ({ onSendMessage, isLoading, isListening, onToggleListening, onImageUpload, imagePreview, clearImagePreview }) => {
  const [inputValue, setInputValue] = useState('');
  const textareaRef = useRef(null);

  const handleSubmit = () => {
    if (inputValue.trim() === '' && !imagePreview) return;
    onSendMessage(inputValue, imagePreview);
    setInputValue('');
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit();
    }
  };

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file && file.type.startsWith('image/')) {
      const reader = new FileReader();
      reader.onloadend = () => {
        onImageUpload(reader.result);
      };
      reader.readAsDataURL(file);
    }
    e.target.value = '';
  };

  // Auto-resize textarea
  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      textareaRef.current.style.height = `${Math.min(textareaRef.current.scrollHeight, 120)}px`;
    }
  }, [inputValue]);

  return (
    <div className="border-t border-gray-200 bg-white/95 backdrop-blur-md p-4 shadow-lg">
      {imagePreview && (
        <div className="mb-3 flex items-center gap-2 max-w-fit bg-gradient-to-r from-gray-100 to-gray-50 rounded-xl p-2 border border-gray-200 shadow-sm">
          <img src={imagePreview} alt="Preview" className="h-12 w-12 object-cover rounded-lg" />
          <button
            onClick={clearImagePreview}
            className="text-gray-400 hover:text-red-500 transition p-1"
          >
            <X size={16} />
          </button>
        </div>
      )}
      
      <div className="flex items-end gap-2 bg-white rounded-xl border-2 border-gray-200 focus-within:border-[#FF6B35] transition-all shadow-sm">
        {/* Image Upload Button */}
        <label className="cursor-pointer p-3 text-gray-400 hover:text-[#FF6B35] transition-colors">
          <Image size={20} />
          <input type="file" accept="image/*" className="hidden" onChange={handleImageChange} disabled={isLoading} />
        </label>
        
        {/* Text Input */}
        <textarea
          ref={textareaRef}
          rows="1"
          value={inputValue}
          onChange={(e) => setInputValue(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Ask AI anything..."
          className="flex-1 bg-transparent text-gray-800 placeholder-gray-400 outline-none py-3 max-h-28 resize-none text-[15px]"
          disabled={isLoading}
        />
        
        {/* Voice Input Button */}
        <button
          onClick={onToggleListening}
          disabled={isLoading}
          className={`p-3 rounded-lg transition-all ${
            isListening ? 'text-red-500 bg-red-50' : 'text-gray-400 hover:text-[#FF6B35]'
          }`}
          title="Voice input"
        >
          {isListening ? <MicOff size={20} /> : <Mic size={20} />}
        </button>
        
        {/* Send Button */}
        <button
          onClick={handleSubmit}
          disabled={isLoading || (!inputValue.trim() && !imagePreview)}
          className={`p-3 rounded-lg transition-all ${
            isLoading || (!inputValue.trim() && !imagePreview)
              ? 'text-gray-300 cursor-not-allowed'
              : 'bg-gradient-to-r from-[#FF6B35] to-[#FF8C42] text-white shadow-md hover:shadow-lg'
          }`}
        >
          <Send size={18} />
        </button>
      </div>
      
      <div className="flex items-center justify-between text-xs text-gray-400 mt-2 px-1">
        <div className="flex items-center gap-3">
          <span>⌨️ Enter to send</span>
          <span>📎 Attach image</span>
          {isListening && <span className="text-red-500 animate-pulse">🎤 Listening...</span>}
        </div>
        <span>Powered by Ayesha AI</span>
      </div>
    </div>
  );
};

// Header Component for Chat Area
const ChatHeader = () => {
  const navigate = useNavigate();
  
  return (
    <div className="bg-white/95 backdrop-blur-md border-b border-gray-200 px-6 py-4 flex items-center justify-between shadow-sm">
      <div className="flex items-center gap-3">
        <button 
          onClick={() => navigate('/')}
          className="p-2 hover:bg-gray-100 rounded-lg transition text-gray-600"
          title="Back to Home"
        >
          <ArrowLeft size={20} />
        </button>
        <div className="w-10 h-10 bg-gradient-to-r from-[#FF6B35] to-[#FF8C42] rounded-xl flex items-center justify-center shadow-md">
          <Bot size={20} className="text-white" />
        </div>
        <div>
          <h1 className="font-bold text-gray-800">AI Chat Assistant</h1>
          <p className="text-xs text-gray-500">Always here to help</p>
        </div>
      </div>
      
      <div className="flex items-center gap-2">
        <div className="flex items-center gap-1.5 px-3 py-1.5 bg-green-50 rounded-full">
          <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
          <span className="text-xs text-green-600 font-medium">Online</span>
        </div>
      </div>
    </div>
  );
};

// Main Chat Area Component
const ChatArea = ({ messages, isLoading, typing }) => {
  const messagesEndRef = useRef(null);
  
  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };
  
  useEffect(() => {
    scrollToBottom();
  }, [messages, typing]);
  
  return (
    <div className="flex-1 overflow-y-auto bg-gradient-to-b from-gray-50 to-gray-100 custom-scrollbar">
      <div className="max-w-4xl mx-auto px-4 py-6 space-y-4">
        {messages.length === 0 && !typing && (
          <div className="flex flex-col items-center justify-center h-full min-h-[60vh] text-center">
            <div className="bg-gradient-to-r from-[#FF6B35]/10 to-[#FF8C42]/10 p-6 rounded-full mb-6">
              <Bot size={60} className="text-[#FF6B35]" />
            </div>
            <h2 className="text-3xl font-bold text-gray-800 mb-3">Welcome to AI Chat</h2>
            <p className="text-gray-500 max-w-md mb-8">
              Your intelligent AI assistant. Ask questions, share images, or use voice input. 
              I'm here to help you with anything you need.
            </p>
            <div className="flex flex-wrap gap-3 justify-center">
              <div className="bg-white rounded-xl px-4 py-2 shadow-sm text-sm text-gray-600 border border-gray-200">
                💡 Voice enabled
              </div>
              <div className="bg-white rounded-xl px-4 py-2 shadow-sm text-sm text-gray-600 border border-gray-200">
                🖼️ Image support
              </div>
              <div className="bg-white rounded-xl px-4 py-2 shadow-sm text-sm text-gray-600 border border-gray-200">
                ⚡ Real-time
              </div>
            </div>
          </div>
        )}
        
        {messages.map((msg, idx) => (
          <Message key={idx} message={msg} isUser={msg.sender === 'user'} />
        ))}
        
        {typing && (
          <div className="flex justify-start">
            <TypingIndicator />
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>
    </div>
  );
};

// Main Chat Component
const Chat = () => {
  const [chats, setChats] = useState(() => {
    const saved = localStorage.getItem('auregon_chat_history');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch(e) { return []; }
    }
    return [];
  });
  
  const [currentChatId, setCurrentChatId] = useState(() => {
    if (chats.length > 0) return chats[0].id;
    return null;
  });
  
  const [messages, setMessages] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [typing, setTyping] = useState(false);
  const [imagePreview, setImagePreview] = useState(null);
  const [isListening, setIsListening] = useState(false);
  const recognitionRef = useRef(null);
  
  // Get current chat messages
  const currentChat = chats.find(c => c.id === currentChatId);
  
  useEffect(() => {
    if (currentChat) {
      setMessages(currentChat.messages);
    } else if (chats.length === 0) {
      setMessages([]);
    } else if (!currentChatId && chats.length > 0) {
      setCurrentChatId(chats[0].id);
    }
  }, [currentChatId, chats]);
  
  // Save chats to localStorage
  useEffect(() => {
    localStorage.setItem('auregon_chat_history', JSON.stringify(chats));
  }, [chats]);
  
  // Socket event listeners
  useEffect(() => {
    const handleReply = (data) => {
      setTyping(false);
      setIsLoading(false);
      
      // Add AI response to current chat
      const aiMessage = {
        id: Date.now(),
        sender: 'ai',
        text: data,
        type: 'text',
        timestamp: new Date().toISOString()
      };
      
      setChats(prevChats => {
        return prevChats.map(chat => {
          if (chat.id === currentChatId) {
            return {
              ...chat,
              messages: [...chat.messages, aiMessage],
              title: chat.messages.length === 0 && chat.title === 'New conversation' 
                ? (data.slice(0, 30) + (data.length > 30 ? '...' : ''))
                : chat.title
            };
          }
          return chat;
        });
      });
      
      setMessages(prev => [...prev, aiMessage]);
    };
    
    socket.on('reply', handleReply);
    socket.on('connect', () => console.log('Socket connected to Auregon AI'));
    socket.on('connect_error', (err) => console.error('Socket error:', err));
    
    return () => {
      socket.off('reply', handleReply);
    };
  }, [currentChatId]);
  
  // Create new chat
  const handleNewChat = () => {
    const newChatId = Date.now().toString();
    const newChat = {
      id: newChatId,
      title: 'New conversation',
      messages: [],
      createdAt: new Date().toISOString()
    };
    setChats(prev => [newChat, ...prev]);
    setCurrentChatId(newChatId);
    setImagePreview(null);
  };
  
  // Delete chat
  const handleDeleteChat = (chatId) => {
    const updatedChats = chats.filter(c => c.id !== chatId);
    setChats(updatedChats);
    if (currentChatId === chatId) {
      if (updatedChats.length > 0) {
        setCurrentChatId(updatedChats[0].id);
      } else {
        setCurrentChatId(null);
        setMessages([]);
      }
    }
  };
  
  // Send message
  const handleSendMessage = async (text, imageDataUrl) => {
    if ((!text || text.trim() === '') && !imageDataUrl) return;
    if (isLoading) return;
    
    const userMessage = {
      id: Date.now(),
      sender: 'user',
      text: text || '📷 Image uploaded',
      type: imageDataUrl ? 'image' : 'text',
      imageData: imageDataUrl || null,
      timestamp: new Date().toISOString()
    };
    
    // Update current chat with user message
    let chatExists = false;
    setChats(prevChats => {
      const updated = prevChats.map(chat => {
        if (chat.id === currentChatId) {
          chatExists = true;
          return {
            ...chat,
            messages: [...chat.messages, userMessage],
            title: chat.messages.length === 0 && chat.title === 'New conversation'
              ? (text ? text.slice(0, 30) : 'Image message') + (text?.length > 30 ? '...' : '')
              : chat.title
          };
        }
        return chat;
      });
      
      // If no chat exists, create one automatically
      if (!chatExists && currentChatId === null) {
        const newChatId = Date.now().toString();
        const newChat = {
          id: newChatId,
          title: text ? text.slice(0, 30) : 'Image chat',
          messages: [userMessage],
          createdAt: new Date().toISOString()
        };
        setCurrentChatId(newChatId);
        return [newChat, ...updated];
      }
      return updated;
    });
    
    setMessages(prev => [...prev, userMessage]);
    setImagePreview(null);
    
    // Prepare data to send to backend
    let messageToSend = text;
    if (imageDataUrl && !text.trim()) {
      messageToSend = "[Image attached]";
    } else if (imageDataUrl && text) {
      messageToSend = `${text}\n[Image: ${imageDataUrl.slice(0, 50)}...]`;
    } else {
      messageToSend = text;
    }
    
    setIsLoading(true);
    setTyping(true);
    
    // Emit message to server
    socket.emit('message', {
      text: messageToSend,
      image: imageDataUrl || null,
      chatId: currentChatId
    });
    
    // Timeout fallback in case server doesn't respond
    setTimeout(() => {
      if (isLoading) {
        setTyping(false);
        setIsLoading(false);
      }
    }, 15000);
  };
  
  // Image upload handler
  const handleImageUpload = (dataUrl) => {
    setImagePreview(dataUrl);
  };
  
  // Voice recognition
  const toggleVoiceInput = () => {
    if (!('webkitSpeechRecognition' in window) && !('SpeechRecognition' in window)) {
      alert('Speech recognition is not supported in this browser. Please try Chrome, Edge, or Safari.');
      return;
    }
    
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    
    if (isListening) {
      recognitionRef.current?.stop();
      setIsListening(false);
      return;
    }
    
    const recognition = new SpeechRecognition();
    recognition.continuous = false;
    recognition.interimResults = false;
    recognition.lang = 'en-US';
    
    recognition.onstart = () => {
      setIsListening(true);
    };
    
    recognition.onresult = (event) => {
      const transcript = event.results[0][0].transcript;
      const customEvent = new CustomEvent('voiceInput', { detail: transcript });
      window.dispatchEvent(customEvent);
      setIsListening(false);
    };
    
    recognition.onerror = () => {
      setIsListening(false);
    };
    
    recognition.onend = () => {
      setIsListening(false);
    };
    
    recognitionRef.current = recognition;
    recognition.start();
  };
  
  // Listen for voice transcript events
  useEffect(() => {
    const handleVoice = (e) => {
      const text = e.detail;
      if (text && text.trim()) {
        const textarea = document.querySelector('textarea');
        if (textarea) {
          textarea.value = text;
          textarea.dispatchEvent(new Event('input', { bubbles: true }));
        }
      }
    };
    window.addEventListener('voiceInput', handleVoice);
    return () => window.removeEventListener('voiceInput', handleVoice);
  }, []);
  
  return (
    <div className="flex h-screen w-full bg-gradient-to-br from-gray-50 to-gray-100 overflow-hidden">
      <Sidebar 
        chats={chats}
        currentChatId={currentChatId}
        onNewChat={handleNewChat}
        onSelectChat={setCurrentChatId}
        onDeleteChat={handleDeleteChat}
      />
      
      <div className="flex-1 flex flex-col overflow-hidden">
        <ChatHeader />
        <ChatArea 
          messages={messages}
          isLoading={isLoading}
          typing={typing}
        />
        <InputBox 
          onSendMessage={handleSendMessage}
          isLoading={isLoading}
          isListening={isListening}
          onToggleListening={toggleVoiceInput}
          onImageUpload={handleImageUpload}
          imagePreview={imagePreview}
          clearImagePreview={() => setImagePreview(null)}
        />
      </div>
      
      <style>{`
        .custom-scrollbar::-webkit-scrollbar {
          width: 6px;
        }
        .custom-scrollbar::-webkit-scrollbar-track {
          background: #f1f1f1;
          border-radius: 10px;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb {
          background: #FF6B35;
          border-radius: 10px;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover {
          background: #E55A2B;
        }
        @keyframes fadeInUp {
          from {
            opacity: 0;
            transform: translateY(20px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
        .animate-fade-in-up {
          animation: fadeInUp 0.3s ease-out forwards;
        }
      `}</style>
    </div>
  );
};

export default Chat;