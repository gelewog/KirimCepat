// hooks/camera/useVideoRecording.ts
// Hook untuk Video Recording - perekaman video sebagai bukti pengiriman

import { useState, useCallback, useRef } from 'react'

export interface UseVideoRecordingReturn {
  isRecording: boolean
  recordingTime: number
  recordedVideo: string | null
  recordedBlob: Blob | null
  startRecording: (stream: MediaStream | null) => void
  stopRecording: () => void
  saveRecording: () => { videoUrl: string; blob: Blob } | null
  clearRecording: () => void
  resetRecording: () => void
}

export function useVideoRecording(): UseVideoRecordingReturn {
  const [isRecording, setIsRecording] = useState(false)
  const [recordingTime, setRecordingTime] = useState(0)
  const [recordedVideo, setRecordedVideo] = useState<string | null>(null)
  const [recordedBlob, setRecordedBlob] = useState<Blob | null>(null)

  const mediaRecorderRef = useRef<MediaRecorder | null>(null)
  const videoChunksRef = useRef<Blob[]>([])
  const timerRef = useRef<NodeJS.Timeout | null>(null)
  const streamRef = useRef<MediaStream | null>(null)

  const startRecording = useCallback((stream: MediaStream | null) => {
    if (!stream) {
      console.error('No stream available for recording')
      return
    }

    streamRef.current = stream
    const mediaRecorder = new MediaRecorder(stream, {
      mimeType: 'video/webm;codecs=vp9'
    })

    mediaRecorderRef.current = mediaRecorder
    videoChunksRef.current = []

    mediaRecorder.ondataavailable = (event) => {
      if (event.data.size > 0) {
        videoChunksRef.current.push(event.data)
      }
    }

    mediaRecorder.onstop = () => {
      const videoBlob = new Blob(videoChunksRef.current, { type: 'video/webm' })
      const videoUrl = URL.createObjectURL(videoBlob)
      setRecordedVideo(videoUrl)
      setRecordedBlob(videoBlob)
    }

    mediaRecorder.start(1000) // Capture in 1-second chunks
    setIsRecording(true)
    setRecordingTime(0)

    // Start timer
    timerRef.current = setInterval(() => {
      setRecordingTime(prev => prev + 1)
    }, 1000)
  }, [])

  const stopRecording = useCallback(() => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop()
      setIsRecording(false)
      if (timerRef.current) {
        clearInterval(timerRef.current)
        timerRef.current = null
      }
    }
  }, [isRecording])

  const saveRecording = useCallback((): { videoUrl: string; blob: Blob } | null => {
    if (recordedVideo && recordedBlob) {
      return { videoUrl: recordedVideo, blob: recordedBlob }
    }
    return null
  }, [recordedVideo, recordedBlob])

  const clearRecording = useCallback(() => {
    if (recordedVideo) {
      URL.revokeObjectURL(recordedVideo)
    }
    setRecordedVideo(null)
    setRecordedBlob(null)
    videoChunksRef.current = []
  }, [recordedVideo])

  const resetRecording = useCallback(() => {
    stopRecording()
    clearRecording()
    setRecordingTime(0)
  }, [stopRecording, clearRecording])

  return {
    isRecording,
    recordingTime,
    recordedVideo,
    recordedBlob,
    startRecording,
    stopRecording,
    saveRecording,
    clearRecording,
    resetRecording
  }
}
