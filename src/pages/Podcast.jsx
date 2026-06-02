import React, { useState, useRef, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import {
  Mic,
  Send,
  Loader2,
  Bot,
  User,
  ArrowLeft,
  Volume2,
  Download,
  Pencil,
  Pause,
  Play,
  Square,
} from "lucide-react";

const Podcast = () => {

  const navigate = useNavigate();

  const [topic, setTopic] = useState("");

  const [loading, setLoading] = useState(false);

  const [messages, setMessages] = useState([]);

  const [editingIndex, setEditingIndex] = useState(null);

  const [playingIndex, setPlayingIndex] = useState(null);

  const bottomRef = useRef(null);

  // AUTO SCROLL
  useEffect(() => {

    bottomRef.current?.scrollIntoView({
      behavior: "smooth",
    });

  }, [messages, loading]);

  // CLEAN SCRIPT FOR VOICE
  const cleanScriptForVoice = (text) => {

    return text
      .replace(/HOST:/g, "")
      .replace(/GUEST:/g, "")
      .replace(/\*/g, "")
      .trim();
  };

  // GENERATE PODCAST
  const generatePodcast = async () => {

    if (!topic.trim()) return;

    try {

      setLoading(true);

      const cleanTopic = topic.trim();

      // USER MESSAGE
      if (editingIndex === null) {

        const userMessage = {
          type: "user",
          text: cleanTopic,
        };

        setMessages((prev) => [...prev, userMessage]);
      }

      const response = await fetch("http://localhost:3000/podcast", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          topic: cleanTopic,
        }),
      });

      const data = await response.json();

      console.log(data);

      if (data.success) {

        const botMessage = {
          type: "bot",
          text: data.script,
        };

        // UPDATE EXISTING MESSAGE
        if (editingIndex !== null) {

          setMessages((prev) =>
            prev.map((msg, i) =>
              i === editingIndex
                ? { ...msg, text: data.script }
                : msg
            )
          );

          setEditingIndex(null);

        } else {

          setMessages((prev) => [...prev, botMessage]);
        }

      } else {

        alert(data.error);
      }

      setTopic("");

      setLoading(false);

    } catch (err) {

      console.log(err);

      setLoading(false);

      alert("Something went wrong");
    }
  };

  // EDIT SCRIPT
  const handleEdit = (text, index) => {

    setTopic(text);

    setEditingIndex(index);

    window.scrollTo({
      top: document.body.scrollHeight,
      behavior: "smooth",
    });
  };

  // GENERATE VOICE
  const generateVoice = (text, index) => {

    try {

      window.speechSynthesis.cancel();

      const cleanedText = cleanScriptForVoice(text);

      const speech = new SpeechSynthesisUtterance(cleanedText);

      speech.lang = "en-US";

      speech.rate = 1;

      speech.pitch = 1;

      speech.onend = () => {
        setPlayingIndex(null);
      };

      setPlayingIndex(index);

      window.speechSynthesis.speak(speech);

    } catch (err) {

      console.log(err);

      alert("Voice generation failed");
    }
  };

  // PAUSE AUDIO
  const pauseVoice = () => {

    window.speechSynthesis.pause();
  };

  // RESUME AUDIO
  const resumeVoice = () => {

    window.speechSynthesis.resume();
  };

  // STOP AUDIO
  const stopVoice = () => {

    window.speechSynthesis.cancel();

    setPlayingIndex(null);
  };

  // DOWNLOAD SCRIPT
  const downloadScript = (text) => {

    const blob = new Blob([text], {
      type: "text/plain",
    });

    const url = URL.createObjectURL(blob);

    const a = document.createElement("a");

    a.href = url;

    a.download = "podcast-script.txt";

    a.click();

    URL.revokeObjectURL(url);
  };

  return (
    <div className="flex flex-col h-screen bg-gradient-to-br from-gray-50 to-gray-100 overflow-hidden">

      {/* HEADER */}
      <div className="bg-white border-b border-gray-200 px-6 py-4 flex items-center justify-between shadow-sm">

        <div className="flex items-center gap-3">

          <button
            onClick={() => navigate("/chat")}
            className="p-2 rounded-lg hover:bg-gray-100 transition"
          >
            <ArrowLeft size={20} className="text-gray-700" />
          </button>

          <div className="w-11 h-11 rounded-xl bg-gradient-to-r from-[#FF6B35] to-[#FF8C42] flex items-center justify-center shadow-lg">

            <Mic className="text-white" size={20} />

          </div>

          <div>

            <h1 className="font-bold text-xl text-gray-800">
              Ayesha Podcast AI
            </h1>

            <p className="text-sm text-gray-500">
              Professional AI Podcast Generator
            </p>

          </div>
        </div>

        <div className="flex items-center gap-2 bg-green-50 px-3 py-1 rounded-full">

          <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>

          <span className="text-xs text-green-600 font-medium">
            Online
          </span>

        </div>
      </div>

      {/* CHAT AREA */}
      <div className="flex-1 overflow-y-auto custom-scrollbar p-5">

        {/* EMPTY SCREEN */}
        {messages.length === 0 && !loading && (

          <div className="flex flex-col items-center justify-center h-full text-center">

            <div className="w-24 h-24 rounded-full bg-gradient-to-r from-[#FF6B35]/20 to-[#FF8C42]/20 flex items-center justify-center mb-6">

              <Mic size={50} className="text-[#FF6B35]" />

            </div>

            <h1 className="text-4xl font-bold text-gray-800 mb-3">
              AI Podcast Generator
            </h1>

            <p className="text-gray-500 max-w-xl leading-relaxed">
              Generate beautiful AI podcast scripts with HOST and GUEST conversations.
            </p>

          </div>
        )}

        {/* CHAT MESSAGES */}
        <div className="max-w-5xl mx-auto">

          {messages.map((msg, index) => (

            <div key={index}>

              {/* USER MESSAGE */}
              {msg.type === "user" && (

                <div className="flex justify-end mb-5">

                  <div className="bg-gray-900 text-white px-5 py-4 rounded-2xl rounded-br-sm max-w-[75%] shadow-lg animate-fade-in-up">

                    <div className="flex items-center gap-2 mb-2">

                      <div className="w-8 h-8 rounded-full bg-white/20 flex items-center justify-center">

                        <User size={16} />

                      </div>

                      <div>

                        <h3 className="font-bold text-sm">
                          YOU
                        </h3>

                        <p className="text-xs text-gray-300">
                          User Prompt
                        </p>

                      </div>
                    </div>

                    <p className="leading-relaxed whitespace-pre-wrap">
                      {msg.text}
                    </p>

                  </div>
                </div>
              )}

              {/* AI MESSAGE */}
              {msg.type === "bot" && (

                <div className="flex justify-start mb-6">

                  <div className="bg-white border border-gray-200 shadow-lg rounded-2xl rounded-bl-sm px-5 py-4 max-w-[80%] animate-fade-in-up">

                    {/* HEADER */}
                    <div className="flex items-center gap-2 mb-4">

                      <div className="w-10 h-10 rounded-full bg-gradient-to-r from-[#FF6B35] to-[#FF8C42] flex items-center justify-center text-white shadow-md">

                        <Bot size={18} />

                      </div>

                      <div>

                        <h3 className="font-bold text-gray-800">
                         AI
                        </h3>

                        <p className="text-xs text-gray-400">
                          Podcast Script Writer
                        </p>

                      </div>
                    </div>

                    {/* SCRIPT */}
                    <div className="space-y-3">

                      {msg.text.split("\n").map((line, i) => (

                        <div key={i}>

                          {line.startsWith("HOST:") ? (

                            <div className="bg-gray-50 border border-gray-100 px-4 py-3 rounded-xl">

                              <p className="text-sm font-bold text-[#FF6B35] mb-1">
                                HOST
                              </p>

                              <p className="text-gray-700 leading-relaxed">
                                {line.replace("HOST:", "")}
                              </p>

                            </div>

                          ) : line.startsWith("GUEST:") ? (

                            <div className="bg-orange-50 border border-orange-100 px-4 py-3 rounded-xl">

                              <p className="text-sm font-bold text-orange-500 mb-1">
                                GUEST
                              </p>

                              <p className="text-gray-700 leading-relaxed">
                                {line.replace("GUEST:", "")}
                              </p>

                            </div>

                          ) : (

                            <p className="text-gray-500 text-center py-2">
                              {line}
                            </p>
                          )}

                        </div>
                      ))}

                    </div>

                    {/* ACTION BUTTONS */}
                    <div className="flex flex-wrap items-center gap-3 mt-5">

                      {/* EDIT */}
                      <button
                        onClick={() => handleEdit(msg.text, index)}
                        className="flex items-center gap-2 px-4 py-2 rounded-xl bg-gray-100 hover:bg-gray-200 transition text-gray-700"
                      >
                        <Pencil size={16} />

                        Edit
                      </button>

                      {/* GENERATE AUDIO */}
                      <button
                        onClick={() => generateVoice(msg.text, index)}
                        className="flex items-center gap-2 px-4 py-2 rounded-xl bg-gradient-to-r from-[#FF6B35] to-[#FF8C42] text-white shadow-md hover:shadow-lg transition"
                      >
                        <Volume2 size={16} />

                        Generate Audio
                      </button>

                      {/* DOWNLOAD SCRIPT */}
                      <button
                        onClick={() => downloadScript(msg.text)}
                        className="flex items-center gap-2 px-4 py-2 rounded-xl bg-black text-white hover:bg-gray-900 transition"
                      >
                        <Download size={16} />

                        Download Script
                      </button>

                    </div>

                    {/* AUDIO PLAYER */}
                    {playingIndex === index && (

                      <div className="mt-5 bg-gray-50 border border-gray-200 rounded-2xl p-4">

                        <div className="flex items-center justify-between mb-4">

                          <div>

                            <h3 className="font-semibold text-gray-800">
                              AI Audio Player
                            </h3>

                            <p className="text-sm text-gray-500">
                              Playing generated podcast audio
                            </p>

                          </div>

                          <button
                            onClick={() => {
                              alert(
                                "Browser Speech API downloadable mp3 support نہیں دیتی.\n\nFuture میں ElevenLabs/OpenAI TTS API use کریں۔"
                              );
                            }}
                            className="px-4 py-2 rounded-xl bg-black text-white text-sm"
                          >
                            Download Audio
                          </button>

                        </div>

                        {/* PLAYER CONTROLS */}
                        <div className="flex items-center gap-3">

                          <button
                            onClick={resumeVoice}
                            className="w-11 h-11 rounded-full bg-gradient-to-r from-[#FF6B35] to-[#FF8C42] text-white flex items-center justify-center shadow-md"
                          >
                            <Play size={18} />
                          </button>

                          <button
                            onClick={pauseVoice}
                            className="w-11 h-11 rounded-full bg-gray-200 text-gray-700 flex items-center justify-center"
                          >
                            <Pause size={18} />
                          </button>

                          <button
                            onClick={stopVoice}
                            className="w-11 h-11 rounded-full bg-red-500 text-white flex items-center justify-center"
                          >
                            <Square size={18} />
                          </button>

                          {/* AUDIO WAVE */}
                          <div className="flex items-end gap-1 ml-3">

                            <div className="w-1 h-5 bg-[#FF6B35] rounded animate-pulse"></div>
                            <div className="w-1 h-8 bg-[#FF8C42] rounded animate-pulse"></div>
                            <div className="w-1 h-4 bg-[#FF6B35] rounded animate-pulse"></div>
                            <div className="w-1 h-10 bg-[#FF8C42] rounded animate-pulse"></div>
                            <div className="w-1 h-6 bg-[#FF6B35] rounded animate-pulse"></div>

                          </div>

                        </div>

                      </div>
                    )}

                  </div>
                </div>
              )}

            </div>
          ))}

          {/* LOADING */}
          {loading && (

            <div className="flex justify-start mb-6">

              <div className="bg-white border border-gray-200 shadow-lg rounded-2xl rounded-bl-sm px-5 py-4 max-w-[80%]">

                <div className="flex items-center gap-3">

                  <Loader2
                    className="animate-spin text-[#FF6B35]"
                    size={24}
                  />

                  <div>

                    <h3 className="font-bold text-gray-800">
                      Generating Podcast...
                    </h3>

                    <p className="text-sm text-gray-500">
                     AI is writing your script
                    </p>

                  </div>
                </div>
              </div>
            </div>
          )}

          <div ref={bottomRef}></div>

        </div>
      </div>

      {/* INPUT */}
      <div className="bg-white border-t border-gray-200 p-4 shadow-lg">

        <div className="max-w-5xl mx-auto">

          <div className="flex items-end gap-3 bg-white border-2 border-gray-200 focus-within:border-[#FF6B35] rounded-2xl px-4 py-3 transition">

            <textarea
              rows="3"
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
              placeholder={
                editingIndex !== null
                  ? "Edit your podcast script..."
                  : "Enter podcast topic..."
              }
              className="flex-1 resize-none outline-none text-gray-800 placeholder-gray-400 bg-transparent max-h-52"
            />

            <button
              onClick={generatePodcast}
              disabled={loading}
              className={`p-3 rounded-xl transition-all ${
                loading
                  ? "bg-gray-200 text-gray-400"
                  : "bg-gradient-to-r from-[#FF6B35] to-[#FF8C42] text-white shadow-md hover:shadow-lg"
              }`}
            >
              {loading ? (
                <Loader2 className="animate-spin" size={20} />
              ) : (
                <Send size={20} />
              )}
            </button>

          </div>

          {/* FOOTER */}
          <div className="mt-2 flex justify-between text-xs text-gray-400 px-1">

            <span>
              🎙️ Generate professional podcasts with AI
            </span>

            <span>
              Powered by Ayesha AI
            </span>

          </div>

        </div>
      </div>

      {/* CUSTOM CSS */}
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
          animation: fadeInUp 0.4s ease-out forwards;
        }

      `}</style>

    </div>
  );
};

export default Podcast;