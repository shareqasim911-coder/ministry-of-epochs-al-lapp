import React, { useEffect, useRef, useState } from 'react';
import {
  Check,
  Copy,
  Download,
  FileAudio,
  Languages,
  Mic,
  MicOff,
  Square,
  Upload,
  Volume2,
  VolumeX,
} from 'lucide-react';

// 70+ supported international languages for Gemini Live Translate
const TRANSLATE_LANGUAGES: { code: string; name: string }[] = [
  { code: 'ar', name: 'Arabic' },
  { code: 'es', name: 'Spanish' },
  { code: 'ur', name: 'Urdu' },
  { code: 'fr', name: 'French' },
  { code: 'de', name: 'German' },
  { code: 'zh', name: 'Chinese (Mandarin)' },
  { code: 'ja', name: 'Japanese' },
  { code: 'ko', name: 'Korean' },
  { code: 'tr', name: 'Turkish' },
  { code: 'pt', name: 'Portuguese' },
  { code: 'hi', name: 'Hindi' },
  { code: 'bn', name: 'Bengali' },
  { code: 'fa', name: 'Persian (Farsi)' },
  { code: 'ru', name: 'Russian' },
  { code: 'it', name: 'Italian' },
  { code: 'id', name: 'Indonesian' },
  { code: 'ms', name: 'Malay' },
  { code: 'sw', name: 'Swahili' },
  { code: 'nl', name: 'Dutch' },
  { code: 'pl', name: 'Polish' },
  { code: 'uk', name: 'Ukrainian' },
  { code: 'vi', name: 'Vietnamese' },
  { code: 'th', name: 'Thai' },
  { code: 'el', name: 'Greek' },
  { code: 'sv', name: 'Swedish' },
  { code: 'no', name: 'Norwegian' },
  { code: 'da', name: 'Danish' },
  { code: 'fi', name: 'Finnish' },
  { code: 'cs', name: 'Czech' },
  { code: 'hu', name: 'Hungarian' },
  { code: 'ro', name: 'Romanian' },
  { code: 'bg', name: 'Bulgarian' },
  { code: 'hr', name: 'Croatian' },
  { code: 'sr', name: 'Serbian' },
  { code: 'sk', name: 'Slovak' },
  { code: 'sl', name: 'Slovenian' },
  { code: 'lt', name: 'Lithuanian' },
  { code: 'lv', name: 'Latvian' },
  { code: 'et', name: 'Estonian' },
  { code: 'ca', name: 'Catalan' },
  { code: 'eu', name: 'Basque' },
  { code: 'gl', name: 'Galician' },
  { code: 'ga', name: 'Irish' },
  { code: 'cy', name: 'Welsh' },
  { code: 'is', name: 'Icelandic' },
  { code: 'sq', name: 'Albanian' },
  { code: 'mk', name: 'Macedonian' },
  { code: 'bs', name: 'Bosnian' },
  { code: 'ka', name: 'Georgian' },
  { code: 'hy', name: 'Armenian' },
  { code: 'az', name: 'Azerbaijani' },
  { code: 'kk', name: 'Kazakh' },
  { code: 'uz', name: 'Uzbek' },
  { code: 'ta', name: 'Tamil' },
  { code: 'te', name: 'Telugu' },
  { code: 'mr', name: 'Marathi' },
  { code: 'gu', name: 'Gujarati' },
  { code: 'kn', name: 'Kannada' },
  { code: 'ml', name: 'Malayalam' },
  { code: 'pa', name: 'Punjabi' },
  { code: 'ne', name: 'Nepali' },
  { code: 'si', name: 'Sinhala' },
  { code: 'my', name: 'Burmese' },
  { code: 'km', name: 'Khmer' },
  { code: 'lo', name: 'Lao' },
  { code: 'tl', name: 'Filipino (Tagalog)' },
  { code: 'am', name: 'Amharic' },
  { code: 'ha', name: 'Hausa' },
  { code: 'yo', name: 'Yoruba' },
  { code: 'ig', name: 'Igbo' },
  { code: 'zu', name: 'Zulu' },
  { code: 'af', name: 'Afrikaans' },
  { code: 'en', name: 'English' },
];

const PRESET_VOICES = [
  { id: '', label: 'Mirror Speaker (Default)' },
  { id: 'Zephyr', label: 'Zephyr (Clear Neutral)' },
  { id: 'Kore', label: 'Kore (Warm Studio)' },
  { id: 'Puck', label: 'Puck (Brisk Presenter)' },
  { id: 'Charon', label: 'Charon (Deep Documentary)' },
  { id: 'Fenrir', label: 'Fenrir (Bold Narrative)' },
];

function float32ToBase64Pcm16(float32: Float32Array): string {
  const buffer = new ArrayBuffer(float32.length * 2);
  const view = new DataView(buffer);
  for (let i = 0; i < float32.length; i++) {
    const clamped = Math.max(-1, Math.min(1, float32[i]));
    view.setInt16(i * 2, clamped < 0 ? clamped * 0x8000 : clamped * 0x7fff, true);
  }
  const bytes = new Uint8Array(buffer);
  let binary = '';
  const chunkSize = 0x8000;
  for (let i = 0; i < bytes.length; i += chunkSize) {
    binary += String.fromCharCode(...bytes.subarray(i, i + chunkSize));
  }
  return btoa(binary);
}

function base64Pcm24ToFloat32(base64: string): Float32Array<ArrayBuffer> {
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  const view = new DataView(bytes.buffer);
  const sampleCount = Math.floor(bytes.byteLength / 2);
  const float32 = new Float32Array(new ArrayBuffer(sampleCount * 4));
  for (let i = 0; i < sampleCount; i++) {
    float32[i] = view.getInt16(i * 2, true) / 32768;
  }
  return float32;
}

export const VoiceAudioStudioScreen: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'translate' | 'transcribe'>('translate');

  // Live Translation State
  const [targetLang, setTargetLang] = useState('es');
  const [voiceName, setVoiceName] = useState('');
  const [muteOutputAudio, setMuteOutputAudio] = useState(false);
  const [translateActive, setTranslateActive] = useState(false);
  const [translateStatus, setTranslateStatus] = useState<string>('Ready');
  const [translateError, setTranslateError] = useState<string | null>(null);
  const [inputTranscripts, setInputTranscripts] = useState<string[]>([]);
  const [outputTranscripts, setOutputTranscripts] = useState<string[]>([]);

  // Live & File Audio Transcription State
  const [liveTranscribeActive, setLiveTranscribeActive] = useState(false);
  const [liveTranscribeStatus, setLiveTranscribeStatus] = useState('Ready');
  const [liveTranscribeError, setLiveTranscribeError] = useState<string | null>(null);
  const [interimText, setInterimText] = useState('');
  const [finalTranscripts, setFinalTranscripts] = useState<string[]>([]);
  const [includeSpeakers, setIncludeSpeakers] = useState(true);
  const [isRecordingClip, setIsRecordingClip] = useState(false);
  const [fileBusy, setFileBusy] = useState(false);
  const [fileError, setFileError] = useState<string | null>(null);
  const [fileTranscript, setFileTranscript] = useState('');
  const [copied, setCopied] = useState(false);

  // Refs for clean teardown and non-stale audio callbacks
  const wsRef = useRef<WebSocket | null>(null);
  const inputCtxRef = useRef<AudioContext | null>(null);
  const outputCtxRef = useRef<AudioContext | null>(null);
  const micStreamRef = useRef<MediaStream | null>(null);
  const processorRef = useRef<ScriptProcessorNode | null>(null);
  const nextStartTimeRef = useRef<number>(0);
  const activeSourcesRef = useRef<AudioBufferSourceNode[]>([]);
  const muteOutputRef = useRef(muteOutputAudio);
  muteOutputRef.current = muteOutputAudio;

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const recordedChunksRef = useRef<Blob[]>([]);

  const stopAllLiveAudio = () => {
    try {
      processorRef.current?.disconnect();
    } catch {
      // ignore
    }
    processorRef.current = null;

    if (micStreamRef.current) {
      for (const t of micStreamRef.current.getTracks()) {
        t.stop();
      }
      micStreamRef.current = null;
    }

    if (wsRef.current) {
      try {
        wsRef.current.close();
      } catch {
        // ignore
      }
      wsRef.current = null;
    }

    for (const src of activeSourcesRef.current) {
      try {
        src.stop();
      } catch {
        // ignore
      }
    }
    activeSourcesRef.current = [];
    nextStartTimeRef.current = 0;

    if (inputCtxRef.current) {
      void inputCtxRef.current.close().catch(() => undefined);
      inputCtxRef.current = null;
    }
    if (outputCtxRef.current) {
      void outputCtxRef.current.close().catch(() => undefined);
      outputCtxRef.current = null;
    }

    setTranslateActive(false);
    setLiveTranscribeActive(false);
  };

  useEffect(() => {
    return () => {
      stopAllLiveAudio();
      if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
        try {
          mediaRecorderRef.current.stop();
        } catch {
          // ignore
        }
      }
    };
  }, []);

  const schedulePcmPlayback = (base64Audio: string) => {
    if (muteOutputRef.current) return;
    const ctx = outputCtxRef.current;
    if (!ctx) return;

    const float32 = base64Pcm24ToFloat32(base64Audio);
    if (float32.length === 0) return;

    const audioBuffer = ctx.createBuffer(1, float32.length, 24000);
    audioBuffer.copyToChannel(float32, 0);

    const source = ctx.createBufferSource();
    source.buffer = audioBuffer;
    source.connect(ctx.destination);

    const startTime = Math.max(ctx.currentTime + 0.02, nextStartTimeRef.current);
    source.start(startTime);
    nextStartTimeRef.current = startTime + audioBuffer.duration;
    activeSourcesRef.current.push(source);
    source.onended = () => {
      activeSourcesRef.current = activeSourcesRef.current.filter((s) => s !== source);
    };
  };

  const startLiveSession = async (kind: 'translate' | 'transcribe') => {
    stopAllLiveAudio();

    if (kind === 'translate') {
      setTranslateError(null);
      setTranslateStatus('Connecting microphone and Live Translate...');
    } else {
      setLiveTranscribeError(null);
      setLiveTranscribeStatus('Connecting microphone and Live Transcribe...');
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      micStreamRef.current = stream;

      const inputCtx = new AudioContext({ sampleRate: 16000 });
      inputCtxRef.current = inputCtx;

      if (kind === 'translate') {
        outputCtxRef.current = new AudioContext({ sampleRate: 24000 });
        nextStartTimeRef.current = 0;
      }

      const proto = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
      const wsPath =
        kind === 'translate'
          ? `/ws/live-translate?targetLanguage=${encodeURIComponent(targetLang)}&voiceName=${encodeURIComponent(voiceName)}`
          : `/ws/live-transcribe`;
      const ws = new WebSocket(`${proto}//${window.location.host}${wsPath}`);
      wsRef.current = ws;

      ws.onopen = () => {
        if (kind === 'translate') {
          setTranslateActive(true);
          setTranslateStatus(`Listening & translating to ${TRANSLATE_LANGUAGES.find((l) => l.code === targetLang)?.name || targetLang}`);
        } else {
          setLiveTranscribeActive(true);
          setLiveTranscribeStatus('Listening · Auto-detecting spoken language');
        }

        const source = inputCtx.createMediaStreamSource(stream);
        const processor = inputCtx.createScriptProcessor(4096, 1, 1);
        processorRef.current = processor;

        processor.onaudioprocess = (e) => {
          const activeWs = wsRef.current;
          if (!activeWs || activeWs.readyState !== WebSocket.OPEN) return;
          const base64 = float32ToBase64Pcm16(e.inputBuffer.getChannelData(0));
          activeWs.send(JSON.stringify({ audio: base64 }));
        };

        source.connect(processor);
        processor.connect(inputCtx.destination);
      };

      ws.onmessage = (event) => {
        try {
          const msg = JSON.parse(String(event.data)) as {
            inputTranscript?: string;
            outputTranscript?: string;
            interimTranscript?: string;
            transcript?: string;
            audio?: string;
            interrupted?: boolean;
            error?: string;
          };

          if (msg.error) {
            if (kind === 'translate') setTranslateError(msg.error);
            else setLiveTranscribeError(msg.error);
            stopAllLiveAudio();
            return;
          }

          if (kind === 'translate') {
            if (msg.inputTranscript) {
              setInputTranscripts((prev) => [...prev.slice(-24), msg.inputTranscript!]);
            }
            if (msg.outputTranscript) {
              setOutputTranscripts((prev) => [...prev.slice(-24), msg.outputTranscript!]);
            }
            if (msg.audio) {
              schedulePcmPlayback(msg.audio);
            }
            if (msg.interrupted) {
              for (const s of activeSourcesRef.current) {
                try {
                  s.stop();
                } catch {
                  // ignore
                }
              }
              activeSourcesRef.current = [];
              nextStartTimeRef.current = 0;
            }
          } else {
            if (msg.interimTranscript) {
              setInterimText(msg.interimTranscript);
            }
            if (msg.transcript) {
              setInterimText('');
              setFinalTranscripts((prev) => [...prev.slice(-50), msg.transcript!]);
            }
          }
        } catch {
          // ignore unparseable frame
        }
      };

      ws.onerror = () => {
        const errMsg = 'Live session connection could not be established or free-tier quota was reached.';
        if (kind === 'translate') setTranslateError(errMsg);
        else setLiveTranscribeError(errMsg);
        stopAllLiveAudio();
      };

      ws.onclose = () => {
        if (kind === 'translate') setTranslateStatus('Stopped');
        else setLiveTranscribeStatus('Stopped');
        setTranslateActive(false);
        setLiveTranscribeActive(false);
      };
    } catch (err: unknown) {
      const msg =
        err instanceof Error && /Permission|NotAllowed|denied/i.test(err.message)
          ? 'Microphone permission was denied. Allow microphone access in browser settings to use live voice features.'
          : err instanceof Error
            ? err.message
            : 'Microphone unavailable in this browser.';
      if (kind === 'translate') {
        setTranslateError(msg);
        setTranslateStatus('Stopped');
      } else {
        setLiveTranscribeError(msg);
        setLiveTranscribeStatus('Stopped');
      }
      stopAllLiveAudio();
    }
  };

  const transcribeAudioBlob = async (blob: Blob, mimeType: string) => {
    setFileBusy(true);
    setFileError(null);
    try {
      if (blob.size > 10 * 1024 * 1024) {
        throw new Error('Audio file exceeds the 10 MB free-tier upload limit. Please use a shorter clip.');
      }
      const arrayBuf = await blob.arrayBuffer();
      const bytes = new Uint8Array(arrayBuf);
      let binary = '';
      const chunkSize = 0x8000;
      for (let i = 0; i < bytes.length; i += chunkSize) {
        binary += String.fromCharCode(...bytes.subarray(i, i + chunkSize));
      }
      const audioBase64 = btoa(binary);

      const res = await fetch('/api/audio/transcribe', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          audioBase64,
          mimeType: mimeType || 'audio/webm',
          includeSpeakers,
        }),
      });
      const json = (await res.json()) as { transcript?: string; error?: string };
      if (!res.ok || !json.transcript) {
        throw new Error(json.error || 'Audio transcription failed.');
      }
      setFileTranscript(json.transcript);
    } catch (err: unknown) {
      setFileError(err instanceof Error ? err.message : 'Unable to transcribe audio file.');
    } finally {
      setFileBusy(false);
    }
  };

  const toggleClipRecording = async () => {
    if (isRecordingClip && mediaRecorderRef.current) {
      mediaRecorderRef.current.stop();
      setIsRecordingClip(false);
      return;
    }

    setFileError(null);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      recordedChunksRef.current = [];
      const recorder = new MediaRecorder(stream);
      mediaRecorderRef.current = recorder;

      recorder.ondataavailable = (e) => {
        if (e.data.size > 0) recordedChunksRef.current.push(e.data);
      };
      recorder.onstop = () => {
        for (const t of stream.getTracks()) t.stop();
        const mime = recorder.mimeType || 'audio/webm';
        const blob = new Blob(recordedChunksRef.current, { type: mime });
        void transcribeAudioBlob(blob, mime);
      };

      recorder.start();
      setIsRecordingClip(true);
    } catch {
      setFileError('Microphone permission denied or MediaRecorder unsupported in this browser.');
    }
  };

  const combinedTranscript = [
    ...finalTranscripts,
    ...(fileTranscript ? [fileTranscript] : []),
  ].join('\n');

  const handleCopyTranscript = async () => {
    if (!combinedTranscript) return;
    await navigator.clipboard.writeText(combinedTranscript);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 2000);
  };

  const handleDownloadTranscript = () => {
    if (!combinedTranscript) return;
    const blob = new Blob([combinedTranscript], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `ministry-of-epochs-transcript-${new Date().toISOString().slice(0, 10)}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      {/* Studio Banner */}
      <section className="rounded-3xl bg-[#07142B] text-white p-6 sm:p-8 border border-[#D4AF37]/25 shadow-md space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="text-xs font-semibold text-[#E7C86E] flex items-center gap-2">
            <Languages className="w-4 h-4" aria-hidden="true" />
            <span>Free-Tier Voice & Language Studio</span>
          </p>
          <div className="inline-flex rounded-xl border border-white/15 bg-[#0C1D3D] p-1">
            <button
              type="button"
              onClick={() => {
                stopAllLiveAudio();
                setActiveTab('translate');
              }}
              className={`px-3.5 py-1.5 min-h-[36px] rounded-lg text-xs font-semibold transition-colors ${
                activeTab === 'translate' ? 'bg-[#D4AF37] text-[#07142B]' : 'text-slate-200 hover:text-white'
              }`}
            >
              Live Language Translator
            </button>
            <button
              type="button"
              onClick={() => {
                stopAllLiveAudio();
                setActiveTab('transcribe');
              }}
              className={`px-3.5 py-1.5 min-h-[36px] rounded-lg text-xs font-semibold transition-colors ${
                activeTab === 'transcribe' ? 'bg-[#D4AF37] text-[#07142B]' : 'text-slate-200 hover:text-white'
              }`}
            >
              Audio Transcription Studio
            </button>
          </div>
        </div>

        <h1 className="font-serif-editorial text-3xl sm:text-4xl font-bold">
          {activeTab === 'translate'
            ? 'Live Speech-to-Speech Translator'
            : 'Audio Transcription Studio'}
        </h1>
        <p className="text-sm text-slate-300 max-w-3xl leading-relaxed">
          {activeTab === 'translate'
            ? 'Speak in any supported language and hear near-real-time speech translation across 70+ languages using free-tier Gemini Live Translate (gemini-4-live-translate).'
            : 'Transcribe live microphone streams (gemini-3.5-transcribe-live) or recorded/uploaded audio files (gemini-3.5-transcribe) with automatic language detection and instant text export.'}
        </p>
      </section>

      {/* TAB 1: LIVE TRANSLATOR */}
      {activeTab === 'translate' && (
        <section className="rounded-2xl border border-slate-200 bg-white text-[#0A1628] p-5 sm:p-6 shadow-xs space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label htmlFor="target-lang" className="block text-xs font-semibold text-slate-600 mb-1">
                Translate Speech Into (70+ Languages)
              </label>
              <select
                id="target-lang"
                disabled={translateActive}
                value={targetLang}
                onChange={(e) => setTargetLang(e.target.value)}
                className="w-full min-h-[44px] rounded-xl border border-slate-300 bg-white px-3 text-sm text-[#07142B] disabled:opacity-60"
              >
                {TRANSLATE_LANGUAGES.map((l) => (
                  <option key={l.code} value={l.code}>
                    {l.name} ({l.code})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="voice-preset" className="block text-xs font-semibold text-slate-600 mb-1">
                Output Voice
              </label>
              <select
                id="voice-preset"
                disabled={translateActive}
                value={voiceName}
                onChange={(e) => setVoiceName(e.target.value)}
                className="w-full min-h-[44px] rounded-xl border border-slate-300 bg-white px-3 text-sm text-[#07142B] disabled:opacity-60"
              >
                {PRESET_VOICES.map((v) => (
                  <option key={v.id || 'mirror'} value={v.id}>
                    {v.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex items-end gap-2">
              {!translateActive ? (
                <button
                  type="button"
                  onClick={() => {
                    void startLiveSession('translate');
                  }}
                  className="flex-1 inline-flex items-center justify-center gap-2 rounded-xl bg-[#07142B] px-4 py-2.5 min-h-[44px] text-sm font-semibold text-[#E7C86E] hover:bg-[#142F5C]"
                >
                  <Mic className="w-4 h-4" aria-hidden="true" />
                  <span>Start Live Translation</span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={stopAllLiveAudio}
                  className="flex-1 inline-flex items-center justify-center gap-2 rounded-xl bg-[#9E2A2B] px-4 py-2.5 min-h-[44px] text-sm font-semibold text-white hover:opacity-90"
                >
                  <MicOff className="w-4 h-4" aria-hidden="true" />
                  <span>Stop Translator</span>
                </button>
              )}

              <button
                type="button"
                onClick={() => setMuteOutputAudio((m) => !m)}
                className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl border border-slate-300 bg-slate-50 text-[#07142B] hover:border-[#C99A2E]"
                aria-label={muteOutputAudio ? 'Unmute translated speech' : 'Mute translated speech'}
                title={muteOutputAudio ? 'Unmute audio playback' : 'Mute audio playback'}
              >
                {muteOutputAudio ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
              </button>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 border-y border-slate-100 py-2.5">
            <span>Status: <strong className="text-[#07142B]">{translateStatus}</strong></span>
            <span>16kHz PCM mic input · 24kHz PCM spoken output · Free-tier quotas apply</span>
          </div>

          {translateError && (
            <div role="alert" className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-900">
              {translateError}
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 min-h-[200px] space-y-2">
              <p className="text-xs font-semibold text-slate-500">Original Spoken Input</p>
              {inputTranscripts.length === 0 ? (
                <p className="text-xs text-slate-400">
                  Press Start Live Translation and speak clearly into your microphone.
                </p>
              ) : (
                <div className="space-y-1.5 text-sm text-[#07142B]">
                  {inputTranscripts.map((line, i) => (
                    <p key={i}>{line}</p>
                  ))}
                </div>
              )}
            </div>

            <div className="rounded-xl border border-[#C99A2E]/35 bg-[#FFFBEB]/60 p-4 min-h-[200px] space-y-2">
              <p className="text-xs font-semibold text-[#926B13]">
                Translated Speech ({TRANSLATE_LANGUAGES.find((l) => l.code === targetLang)?.name})
              </p>
              {outputTranscripts.length === 0 ? (
                <p className="text-xs text-slate-500">
                  Translated text and synthesized speech audio will appear here in real time.
                </p>
              ) : (
                <div className="space-y-1.5 text-sm font-medium text-[#07142B]">
                  {outputTranscripts.map((line, i) => (
                    <p key={i}>{line}</p>
                  ))}
                </div>
              )}
            </div>
          </div>
        </section>
      )}

      {/* TAB 2: AUDIO TRANSCRIPTION STUDIO */}
      {activeTab === 'transcribe' && (
        <div className="space-y-5">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            {/* Live Streaming Transcription */}
            <section className="rounded-2xl border border-slate-200 bg-white text-[#0A1628] p-5 shadow-xs space-y-4">
              <div className="flex items-center justify-between gap-2">
                <div>
                  <h2 className="font-serif-editorial text-2xl font-bold text-[#07142B]">
                    Live Microphone Stream
                  </h2>
                  <p className="text-xs text-slate-500">
                    Automatic language detection via `gemini-3.5-transcribe-live`
                  </p>
                </div>
                {!liveTranscribeActive ? (
                  <button
                    type="button"
                    onClick={() => {
                      void startLiveSession('transcribe');
                    }}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-[#07142B] px-4 py-2.5 min-h-[44px] text-xs font-semibold text-[#E7C86E]"
                  >
                    <Mic className="w-4 h-4" aria-hidden="true" />
                    <span>Start Stream</span>
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={stopAllLiveAudio}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-[#9E2A2B] px-4 py-2.5 min-h-[44px] text-xs font-semibold text-white"
                  >
                    <Square className="w-3.5 h-3.5 fill-current" aria-hidden="true" />
                    <span>Stop</span>
                  </button>
                )}
              </div>

              <p className="text-xs text-slate-500">Status: <strong className="text-[#07142B]">{liveTranscribeStatus}</strong></p>

              {liveTranscribeError && (
                <div role="alert" className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs text-rose-900">
                  {liveTranscribeError}
                </div>
              )}

              <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 min-h-[160px] text-sm text-[#07142B] space-y-1.5">
                {finalTranscripts.map((t, i) => (
                  <p key={i}>{t}</p>
                ))}
                {interimText && <p className="italic text-slate-500">{interimText}</p>}
                {finalTranscripts.length === 0 && !interimText && (
                  <p className="text-xs text-slate-400">
                    Click Start Stream to transcribe spoken notes in real time.
                  </p>
                )}
              </div>
            </section>

            {/* File Upload & Recorded Clip */}
            <section className="rounded-2xl border border-slate-200 bg-white text-[#0A1628] p-5 shadow-xs space-y-4">
              <div>
                <h2 className="font-serif-editorial text-2xl font-bold text-[#07142B]">
                  Upload or Record Audio Clip
                </h2>
                <p className="text-xs text-slate-500">
                  Pre-recorded files up to 10 MB (.mp3, .wav, .webm, .m4a, .ogg) via `gemini-3.5-transcribe`
                </p>
              </div>

              <label className="flex items-center gap-2 text-xs text-slate-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={includeSpeakers}
                  onChange={(e) => setIncludeSpeakers(e.target.checked)}
                  className="rounded border-slate-300"
                />
                <span>Label distinguishable speaker changes when audible</span>
              </label>

              <div className="flex flex-wrap gap-2.5">
                <button
                  type="button"
                  disabled={fileBusy}
                  onClick={() => {
                    void toggleClipRecording();
                  }}
                  className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 min-h-[44px] text-xs font-semibold ${
                    isRecordingClip
                      ? 'bg-[#9E2A2B] text-white'
                      : 'bg-[#07142B] text-[#E7C86E] hover:bg-[#142F5C]'
                  }`}
                >
                  {isRecordingClip ? <Square className="w-3.5 h-3.5 fill-current" /> : <Mic className="w-4 h-4" />}
                  <span>{isRecordingClip ? 'Stop & Transcribe Clip' : 'Record Voice Clip'}</span>
                </button>

                <label className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-2.5 min-h-[44px] text-xs font-semibold text-[#07142B] hover:border-[#C99A2E] cursor-pointer">
                  <Upload className="w-4 h-4 text-[#C99A2E]" aria-hidden="true" />
                  <span>{fileBusy ? 'Transcribing...' : 'Upload Audio File'}</span>
                  <input
                    type="file"
                    accept="audio/*"
                    disabled={fileBusy}
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (file) void transcribeAudioBlob(file, file.type);
                      e.target.value = '';
                    }}
                    className="sr-only"
                  />
                </label>
              </div>

              {fileError && (
                <div role="alert" className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs text-rose-900">
                  {fileError}
                </div>
              )}

              <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 min-h-[160px] text-sm text-[#07142B] whitespace-pre-wrap">
                {fileBusy ? (
                  <p className="text-xs text-slate-500">Transcribing uploaded audio...</p>
                ) : fileTranscript ? (
                  fileTranscript
                ) : (
                  <p className="text-xs text-slate-400 flex items-center gap-1.5">
                    <FileAudio className="w-4 h-4 shrink-0" aria-hidden="true" />
                    <span>Recorded or uploaded audio transcripts appear here.</span>
                  </p>
                )}
              </div>
            </section>
          </div>

          {/* Transcript Export Bar */}
          {combinedTranscript && (
            <div className="rounded-2xl border border-slate-200 bg-white text-[#0A1628] px-5 py-3.5 flex flex-wrap items-center justify-between gap-3 shadow-xs">
              <span className="text-xs font-medium text-slate-600">
                Combined transcript ready ({combinedTranscript.length.toLocaleString()} characters)
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    void handleCopyTranscript();
                  }}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 px-3.5 py-2 min-h-[40px] text-xs font-semibold text-[#07142B] hover:border-[#C99A2E]"
                >
                  {copied ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{copied ? 'Copied' : 'Copy Text'}</span>
                </button>
                <button
                  type="button"
                  onClick={handleDownloadTranscript}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-[#07142B] px-3.5 py-2 min-h-[40px] text-xs font-semibold text-[#E7C86E]"
                >
                  <Download className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Export .TXT</span>
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
