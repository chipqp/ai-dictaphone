function AudioUploader({ selectedFile, onFileChange, isLoading, onTranscribe }) {
  return (
    <div>
      <h2><label htmlFor="audio-file">Upload file</label></h2>
      <p>WAV, MP3 or M4A. Up to 26 MB.</p>

      <input
        id="audio-file"
        type="file"
        accept=".mp3,.wav,.m4a"
        onChange={onFileChange}
        disabled={isLoading}
      />

      <button
        disabled={isLoading || !selectedFile}
        onClick={onTranscribe}>
        {isLoading ? "Processing..." : "Transcribe"}
      </button>

    </div>
    )
}

export default AudioUploader
