'use client'

import { useState, useCallback, useRef, useEffect } from 'react'

interface VoiceGuidanceOptions {
  lang?: string
  rate?: number
  pitch?: number
  volume?: number
}

export function useVoiceGuidance(options: VoiceGuidanceOptions = {}) {
  const { lang = 'id-ID', rate = 1, pitch = 1, volume = 1 } = options
  
  const [isEnabled, setIsEnabled] = useState(false)
  const [isSpeaking, setIsSpeaking] = useState(false)
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([])
  const synthRef = useRef<SpeechSynthesis | null>(null)
  const utteranceRef = useRef<SpeechSynthesisUtterance | null>(null)

  // Initialize speech synthesis
  useEffect(() => {
    if (typeof window === 'undefined') return
    
    synthRef.current = window.speechSynthesis
    
    // Load available voices
    const loadVoices = () => {
      const availableVoices = synthRef.current?.getVoices() || []
      setVoices(availableVoices)
    }
    
    loadVoices()
    
    // Chrome loads voices asynchronously
    if (synthRef.current?.onvoiceschanged !== undefined) {
      synthRef.current.onvoiceschanged = loadVoices
    }

    return () => {
      if (synthRef.current) {
        synthRef.current.cancel()
      }
    }
  }, [])

  // Find best voice for Indonesian
  const getBestVoice = useCallback(() => {
    // Prefer Indonesian voices
    const indonesianVoice = voices.find(v => v.lang.includes('id') || v.lang.includes('ID'))
    if (indonesianVoice) return indonesianVoice
    
    // Fallback to any voice
    return voices[0] || null
  }, [voices])

  const speak = useCallback((text: string) => {
    if (!synthRef.current || !isEnabled) return

    // Cancel any ongoing speech
    synthRef.current.cancel()

    const utterance = new SpeechSynthesisUtterance(text)
    utterance.lang = lang
    utterance.rate = rate
    utterance.pitch = pitch
    utterance.volume = volume

    const voice = getBestVoice()
    if (voice) {
      utterance.voice = voice
    }

    utterance.onstart = () => setIsSpeaking(true)
    utterance.onend = () => setIsSpeaking(false)
    utterance.onerror = () => setIsSpeaking(false)

    utteranceRef.current = utterance
    synthRef.current.speak(utterance)
  }, [isEnabled, lang, rate, pitch, volume, getBestVoice])

  const stop = useCallback(() => {
    if (synthRef.current) {
      synthRef.current.cancel()
      setIsSpeaking(false)
    }
  }, [])

  const toggle = useCallback(() => {
    setIsEnabled(prev => {
      const newValue = !prev
      if (!newValue) {
        stop()
      }
      return newValue
    })
  }, [stop])

  const enable = useCallback(() => setIsEnabled(true), [])
  const disable = useCallback(() => {
    setIsEnabled(false)
    stop()
  }, [stop])

  // Predefined guidance messages
  const announceTurn = useCallback((direction: string, streetName?: string) => {
    const message = streetName 
      ? `Belok ${direction} ke ${streetName}`
      : `Belok ${direction}`
    speak(message)
  }, [speak])

  const announceArrival = useCallback((destination?: string) => {
    const message = destination
      ? `Anda telah sampai di ${destination}`
      : 'Anda telah sampai di tujuan'
    speak(message)
  }, [speak])

  const announceDistance = useCallback((distance: number, unit: 'meter' | 'kilometer' = 'meter') => {
    const message = `Tujuan berjarak ${distance} ${unit} lagi`
    speak(message)
  }, [speak])

  const announceTraffic = useCallback((condition: 'lancar' | 'padat' | 'macet') => {
    const messages = {
      lancar: 'Lalu lintas lancar di depan',
      padat: 'Lalu lintas padat di depan, hati-hati',
      macet: 'Macet parah di depan, pertimbangkan rute alternatif'
    }
    speak(messages[condition])
  }, [speak])

  return {
    isEnabled,
    isSpeaking,
    voices,
    speak,
    stop,
    toggle,
    enable,
    disable,
    announceTurn,
    announceArrival,
    announceDistance,
    announceTraffic
  }
}

export default useVoiceGuidance
