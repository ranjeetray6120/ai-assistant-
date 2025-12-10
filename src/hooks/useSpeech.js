import { useState, useEffect, useRef } from 'react';

export const useSpeech = (language = 'en-US') => {
    const [isListening, setIsListening] = useState(false);
    const [isSpeaking, setIsSpeaking] = useState(false);
    const [transcript, setTranscript] = useState('');
    const recognitionRef = useRef(null);
    const synth = window.speechSynthesis;

    useEffect(() => {
        // Initialize Speech Recognition
        const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;

        if (SpeechRecognition) {
            recognitionRef.current = new SpeechRecognition();
            recognitionRef.current.continuous = false;
            recognitionRef.current.interimResults = false;
            recognitionRef.current.lang = language;

            recognitionRef.current.onstart = () => {
                setIsListening(true);
            };

            recognitionRef.current.onend = () => {
                setIsListening(false);
            };

            recognitionRef.current.onresult = (event) => {
                const current = event.resultIndex;
                const resultTranscript = event.results[current][0].transcript;
                setTranscript(resultTranscript);
            };

            recognitionRef.current.onerror = (event) => {
                console.error('Speech recognition error', event.error);
                setIsListening(false);
            };
        } else {
            console.warn("Browser does not support Speech Recognition");
        }

        return () => {
            if (recognitionRef.current) {
                recognitionRef.current.stop();
            }
        };
    }, [language]);

    const startListening = () => {
        if (recognitionRef.current && !isListening) {
            try {
                setTranscript(''); // Clear previous
                recognitionRef.current.lang = language; // Ensure lang is set
                recognitionRef.current.start();
            } catch (e) {
                console.error("Error starting recognition:", e);
            }
        }
    };

    const stopListening = () => {
        if (recognitionRef.current && isListening) {
            recognitionRef.current.stop();
        }
    };

    const speak = (text) => {
        if (synth.speaking) {
            console.error('speechSynthesis.speaking');
            return;
        }

        if (text !== '') {
            const utterThis = new SpeechSynthesisUtterance(text);

            utterThis.onstart = () => setIsSpeaking(true);
            utterThis.onend = () => setIsSpeaking(false);
            utterThis.onerror = () => setIsSpeaking(false);

            // Select voice based on language
            const voices = synth.getVoices();
            let preferredVoice;

            if (language === 'hi-IN') {
                preferredVoice = voices.find(v => v.lang === 'hi-IN' || v.name.includes('Hindi'));
            } else {
                preferredVoice = voices.find(v => v.name.includes('Google US English') || v.lang === 'en-US');
            }

            if (preferredVoice) utterThis.voice = preferredVoice;
            utterThis.lang = language;

            synth.speak(utterThis);
        }
    };

    return {
        isListening,
        isSpeaking,
        transcript,
        startListening,
        stopListening,
        speak,
        setTranscript
    };
};
