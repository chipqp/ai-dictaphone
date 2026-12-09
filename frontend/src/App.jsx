import { useState, useRef, useEffect, useLayoutEffect } from 'react'
import './App.css'
import TranscriptionResult from './components/TranscriptionResult'
import AudioUploader from './components/AudioUploader'

function getInitialTheme() {
  try {
    const savedTheme = localStorage.getItem('theme')
    if (savedTheme === 'light' || savedTheme === 'dark') return savedTheme
  } catch {
    // Use the system theme if storage is unavailable.
  }

  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
}

function App() {
  const [theme, setTheme] = useState(getInitialTheme)
  const [selectedFile, setSelectedFile] = useState(null)
  const [transcription, setTranscription] = useState(null)
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState(null)
  const audioRef = useRef(null)

  useLayoutEffect(() => {
    document.documentElement.dataset.theme = theme
  }, [theme])

  function toggleTheme() {
    const nextTheme = theme === 'light' ? 'dark' : 'light'
    setTheme(nextTheme)

    try {
      localStorage.setItem('theme', nextTheme)
    } catch {
      // The selected theme still applies for this visit.
    }
  }

  function handleSeek(seconds) {
    if (!audioRef.current) return

    audioRef.current.currentTime = seconds
  }

  useEffect(() => {
    const audio = audioRef.current
    if (!selectedFile || !audio) return

    const url = URL.createObjectURL(selectedFile)
    audio.src = url

    return () => URL.revokeObjectURL(url)
  }, [selectedFile])

  function handleFileChange(event) {
    const file = event.target.files[0] ?? null
    setSelectedFile(file)
    setTranscription(null)
    setError(null)
  }

  async function handleTranscribe() {
    if (!selectedFile) return

    setError(null)
    setTranscription(null)
    setIsLoading(true)

    const formData = new FormData()
    formData.append("file", selectedFile)

    const request = new Request("/api/transcription/", {
      method: "POST",
      body: formData
    })

    try {
      const response = await fetch(request)
      const result = await response.json().catch(() => null)

      if (!response.ok) {
        const detail = typeof result?.detail === 'string' ? result.detail.trim() : ''
        setError(detail || `Transcription failed (HTTP ${response.status}). Please try again.`)
        return
      }

      if (result === null) {
        setError('The server returned an unreadable response. Please try again.')
        return
      }

      setTranscription(result)
    } catch {
      setError('Could not reach the transcription server.')
    } finally {
      setIsLoading(false)
    }

  }

  return (
    <>
      <header className="app-header">
        <div>
          <strong>Audio Transcriber</strong>
          <button
            type="button"
            aria-label={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
            onClick={toggleTheme}
          >
            {theme === 'dark' ? '☾' : '☀︎'}
          </button>
        </div>
      </header>

      <main className="workspace">
        <header>
          <h1>Audio Transcriber</h1>
        </header>

        <div className="upload-panel">
          <AudioUploader
            selectedFile={selectedFile}
            onFileChange={handleFileChange}
            isLoading={isLoading}
            onTranscribe={handleTranscribe}
          />

          {selectedFile && <audio ref={audioRef} controls />}
          {error && <p>{error}</p>}
        </div>

        {transcription && (
          <TranscriptionResult
            transcription={transcription}
            onSeek={handleSeek}
          />
        )}
      </main>
    </>
  )
}

export default App
