import React, { useState, useEffect, useRef } from 'react';
import { Mic, Send, Loader2, Languages } from 'lucide-react';
import { useSpeech } from './hooks/useSpeech';
import { processInput } from './utils/brain';

function App() {
  const [language, setLanguage] = useState('en-US'); // 'en-US' or 'hi-IN'
  const { isListening, isSpeaking, transcript, startListening, speak, setTranscript } = useSpeech(language);
  const [messages, setMessages] = useState([
    { type: 'ai', text: "Hello! I am your AI assistant. How can I help you today?" }
  ]);
  const [inputText, setInputText] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  // Update initial greeting when language changes
  useEffect(() => {
    // Clear existing messages and add new greeting
    setMessages([]); // Clear previous messages
    if (language === 'hi-IN') {
      setMessages(prev => [...prev, { type: 'ai', text: "Namaste! Main aapka AI assistant hoon. Main aapki kya madad kar sakta hoon?" }]);
    } else {
      setMessages(prev => [...prev, { type: 'ai', text: "Hello! I am your AI assistant. How can I help you today?" }]);
    }
  }, [language]);

  // Handle voice transcript updates
  useEffect(() => {
    if (transcript) {
      setInputText(transcript);
      handleSubmission(transcript);
    }
  }, [transcript]);

  const handleSubmission = async (text) => {
    if (!text.trim()) return;

    // Add user message
    setMessages(prev => [...prev, { type: 'user', text: text }]);
    setInputText('');
    setIsProcessing(true);

    // Process response
    try {
      const responseText = await processInput(text, language);

      // Add AI message
      setMessages(prev => [...prev, { type: 'ai', text: responseText }]);

      // Speak response
      speak(responseText);
    } catch (error) {
      console.error("Error processing:", error);
      const errorMsg = language === 'hi-IN' ? "Maaf kijiye, kuch gadbad ho gayi." : "Sorry, I encountered an error.";
      setMessages(prev => [...prev, { type: 'ai', text: errorMsg }]);
      speak(errorMsg);
    } finally {
      setIsProcessing(false);
      // Clear transcript so we don't re-trigger on same text if hook doesn't clear it
      setTranscript('');
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmission(inputText);
    }
  };

  const toggleLanguage = () => {
    setLanguage(prev => prev === 'en-US' ? 'hi-IN' : 'en-US');
  };

  return (
    <div className="main-container glass-panel">

      {/* Language Toggle */}
      <button
        onClick={toggleLanguage}
        className="language-toggle hover:bg-white/10"
      >
        <Languages size={18} />
        {language === 'en-US' ? 'English' : 'हिंदी'}
      </button>

      {/* Visualizer / Orb */}
      <div className="orb-wrapper">
        <div className={`orb ${isListening ? 'listening' : ''} ${isSpeaking ? 'speaking' : ''}`}></div>
        <div className="orb-glow"></div>
      </div>

      {/* Status Text */}
      <div className="status-text">
        {isListening && (language === 'hi-IN' ? "Sun raha hoon..." : "Listening...")}
        {isProcessing && (language === 'hi-IN' ? "Soch raha hoon..." : "Thinking...")}
        {isSpeaking && (language === 'hi-IN' ? "Bol raha hoon..." : "Speaking...")}
        {!isListening && !isProcessing && !isSpeaking && (language === 'hi-IN' ? "Main taiyaar hoon" : "Ready")}
      </div>

      {/* Chat Area */}
      <div className="chat-container">
        {messages.map((msg, index) => (
          <div key={index} className={`message ${msg.type}`}>
            {msg.text}
          </div>
        ))}
        <div ref={messagesEndRef} />
      </div>

      {/* Input Area */}
      <div className="input-area">
        <button
          className={`mic-button ${isListening ? 'active' : ''}`}
          onClick={startListening}
          title={language === 'hi-IN' ? "Boliye" : "Speak"}
        >
          {isListening ? <Loader2 className="animate-spin" /> : <Mic />}
        </button>

        <input
          type="text"
          className="text-input"
          placeholder={language === 'hi-IN' ? "Likhein ya bolein..." : "Type or speak..."}
          value={inputText}
          onChange={(e) => setInputText(e.target.value)}
          onKeyDown={handleKeyDown}
        />

        <button
          className="send-button"
          onClick={() => handleSubmission(inputText)}
          disabled={!inputText.trim() || isProcessing}
        >
          <Send size={20} />
        </button>
      </div>
    </div>
  );
}

export default App;
