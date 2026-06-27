"use client"
import React, { useState, useEffect, useRef } from "react"

const VoiceCommand = () => {
  const [isRecording, setIsRecording] = useState(false)
  const [transcript, setTranscript] = useState("")
  const [response, setResponse] = useState("")
  const recognitionRef = useRef<any>(null)

  useEffect(() => {
    if (typeof window !== "undefined" && ("SpeechRecognition" in window || "webkitSpeechRecognition" in window)) {
      const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition
      recognitionRef.current = new SpeechRecognition()
      recognitionRef.current.continuous = false
      recognitionRef.current.interimResults = false
      recognitionRef.current.lang = navigator.language

      recognitionRef.current.onresult = (event: any) => {
        const text = event.results[0][0].transcript
        setTranscript(text)
        handleVoiceCommand(text)
      }

      recognitionRef.current.onerror = (event: any) => {
        console.error("Speech recognition error", event.error)
        setIsRecording(false)
      }

      recognitionRef.current.onend = () => {
        setIsRecording(false)
      }
    }
  }, [])

  const handleVoiceCommand = async (text: string) => {
    setResponse("Processing...")
    try {
      const res = await fetch("http://localhost:9000/store/orchestrator/voice-command", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ 
          command: text, 
          language: navigator.language 
        })
      })
      const data = await res.json()
      
      setResponse(data.reply || "Command executed.")
      speak(data.reply || "Command executed.")
    } catch (e) {
      console.error(e)
      setResponse("Failed to connect to backend.")
      speak("Error connecting to backend.")
    }
  }

  const speak = (text: string) => {
    if ("speechSynthesis" in window) {
      const utterance = new SpeechSynthesisUtterance(text)
      utterance.lang = navigator.language
      window.speechSynthesis.speak(utterance)
    }
  }

  const toggleRecording = () => {
    if (isRecording) {
      recognitionRef.current?.stop()
    } else {
      setTranscript("")
      setResponse("")
      try {
        recognitionRef.current?.start()
        setIsRecording(true)
      } catch (e) {
        console.error("Could not start recording", e)
      }
    }
  }

  return (
    <div className="fixed bottom-24 right-6 z-50 flex flex-col items-end gap-2">
      {transcript && (
        <div className="bg-gray-900 text-white p-4 rounded-xl shadow-2xl border border-gray-700 max-w-sm text-sm transition-all">
          <p className="opacity-60 text-xs mb-1 uppercase tracking-wider">Voice Command</p>
          <p className="font-medium text-lg leading-tight mb-2">"{transcript}"</p>
          {response && (
            <div className="flex items-center gap-2 text-cyan-400 bg-gray-800 p-2 rounded-lg">
              <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" viewBox="0 0 16 16">
                <path d="M8 15A7 7 0 1 1 8 1a7 7 0 0 1 0 14zm0 1A8 8 0 1 0 8 0a8 8 0 0 0 0 16z"/>
                <path d="M10.97 4.97a.235.235 0 0 0-.02.022L7.477 9.417 5.384 7.323a.75.75 0 0 0-1.06 1.06L6.97 11.03a.75.75 0 0 0 1.079-.02l3.992-4.99a.75.75 0 0 0-1.071-1.05z"/>
              </svg>
              <span className="font-semibold">{response}</span>
            </div>
          )}
        </div>
      )}
      <button 
        onClick={toggleRecording}
        className={`p-4 rounded-full shadow-2xl transition-all duration-300 transform hover:scale-110 ${
          isRecording ? "bg-red-500 animate-pulse ring-4 ring-red-500/30" : "bg-cyan-600 hover:bg-cyan-500 hover:shadow-cyan-500/50"
        } text-white focus:outline-none`}
        aria-label="Voice Command"
      >
        <svg xmlns="http://www.w3.org/2000/svg" width="28" height="28" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z" />
        </svg>
      </button>
    </div>
  )
}

export default VoiceCommand
