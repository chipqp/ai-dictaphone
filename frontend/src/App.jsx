import { useState, useRef, useEffect } from 'react'
import './App.css'
import TranscriptionResult from './components/TranscriptionResult'
import AudioUploader from './components/AudioUploader'

function App() {
  const [selectedFile, setSelectedFile] = useState(null)
  const [transcription, setTranscription] = useState(null)
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState(null)
  const audioRef = useRef(null)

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

    const request = new Request("/api/transcriptions/", {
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
      <section id="center">
        <h1>Audio Transcriber</h1>

        <AudioUploader
          selectedFile={selectedFile}
          onFileChange={handleFileChange}
          isLoading={isLoading}
          onTranscribe={handleTranscribe}
        />

        {selectedFile && (
          <audio ref={audioRef} controls />
        )}

        {transcription && (
          <TranscriptionResult 
            transcription={transcription}
            onSeek={handleSeek}
          />
        )}

        {error && <p>{error}</p>}
      </section>
    </>
  )
}

export default App
