import { useCallback, useEffect, useRef, useState } from 'react';
import { Mic, MicOff, Paperclip } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { WAVEFORM_BAR_COUNT, generateWaveformPattern } from './AudioWaveform';

const IDLE_WAVEFORM = generateWaveformPattern(3);

export function useComposerMedia() {
  const [files, setFiles] = useState<File[]>([]);
  const [recording, setRecording] = useState(false);
  const [recordingPaused, setRecordingPaused] = useState(false);
  const [recordSeconds, setRecordSeconds] = useState(0);
  const [waveformBars, setWaveformBars] = useState<number[]>(IDLE_WAVEFORM);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const recordChunksRef = useRef<Blob[]>([]);
  const recordTimerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const discardOnStopRef = useRef(false);
  const finishResolverRef = useRef<((file: File | null) => void) | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const audioContextRef = useRef<AudioContext | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const waveformRafRef = useRef<number | null>(null);

  const stopWaveformLoop = useCallback(() => {
    if (waveformRafRef.current != null) {
      cancelAnimationFrame(waveformRafRef.current);
      waveformRafRef.current = null;
    }
  }, []);

  const cleanupStream = useCallback(() => {
    stopWaveformLoop();
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    if (audioContextRef.current) {
      audioContextRef.current.close().catch(() => undefined);
      audioContextRef.current = null;
    }
    analyserRef.current = null;
  }, [stopWaveformLoop]);

  const startWaveformLoop = useCallback(() => {
    const analyser = analyserRef.current;
    if (!analyser) return;

    const data = new Uint8Array(analyser.frequencyBinCount);

    const tick = () => {
      analyser.getByteFrequencyData(data);
      const bars = Array.from({ length: WAVEFORM_BAR_COUNT }, (_, index) => {
        const sampleIndex = Math.floor((index / WAVEFORM_BAR_COUNT) * data.length);
        return Math.max(0.15, data[sampleIndex] / 255);
      });
      setWaveformBars(bars);
      waveformRafRef.current = requestAnimationFrame(tick);
    };

    stopWaveformLoop();
    waveformRafRef.current = requestAnimationFrame(tick);
  }, [stopWaveformLoop]);

  const addFiles = useCallback((incoming: File[]) => {
    if (!incoming.length) return;
    setFiles((prev) => [...prev, ...incoming]);
  }, []);

  const removeFile = useCallback((index: number) => {
    setFiles((prev) => prev.filter((_, i) => i !== index));
  }, []);

  const clearFiles = useCallback(() => {
    setFiles([]);
  }, []);

  const finalizeRecording = useCallback(
    (blob: Blob | null, mimeType: string) => {
      if (finishResolverRef.current) {
        const resolver = finishResolverRef.current;
        finishResolverRef.current = null;
        if (!discardOnStopRef.current && blob && blob.size > 0) {
          resolver(
            new File([blob], `voice-note-${Date.now()}.webm`, {
              type: mimeType,
            }),
          );
        } else {
          resolver(null);
        }
      } else if (!discardOnStopRef.current && blob && blob.size > 0) {
        const file = new File([blob], `voice-note-${Date.now()}.webm`, { type: mimeType });
        addFiles([file]);
      }

      discardOnStopRef.current = false;
      setRecording(false);
      setRecordingPaused(false);
      setRecordSeconds(0);
      setWaveformBars(IDLE_WAVEFORM);
      cleanupStream();
      mediaRecorderRef.current = null;
    },
    [addFiles, cleanupStream],
  );

  const stopRecordingInternal = useCallback(() => {
    if (recordTimerRef.current) {
      clearInterval(recordTimerRef.current);
      recordTimerRef.current = null;
    }
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      mediaRecorderRef.current.stop();
      return;
    }
    finalizeRecording(null, 'audio/webm');
  }, [finalizeRecording]);

  useEffect(() => {
    return () => {
      if (recordTimerRef.current) clearInterval(recordTimerRef.current);
      if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
        mediaRecorderRef.current.stop();
      }
      cleanupStream();
    };
  }, [cleanupStream]);

  const startRecording = async () => {
    if (recording) return;

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;

      const mimeType = MediaRecorder.isTypeSupported('audio/webm;codecs=opus')
        ? 'audio/webm;codecs=opus'
        : 'audio/webm';

      const audioContext = new AudioContext();
      const analyser = audioContext.createAnalyser();
      analyser.fftSize = 128;
      const source = audioContext.createMediaStreamSource(stream);
      source.connect(analyser);
      audioContextRef.current = audioContext;
      analyserRef.current = analyser;

      const recorder = new MediaRecorder(stream, { mimeType });
      recordChunksRef.current = [];
      discardOnStopRef.current = false;

      recorder.ondataavailable = (event) => {
        if (event.data.size > 0) recordChunksRef.current.push(event.data);
      };

      recorder.onstop = () => {
        const blob =
          recordChunksRef.current.length > 0
            ? new Blob(recordChunksRef.current, { type: mimeType })
            : null;
        finalizeRecording(blob, mimeType);
      };

      mediaRecorderRef.current = recorder;
      recorder.start();
      setRecording(true);
      setRecordingPaused(false);
      setRecordSeconds(0);
      startWaveformLoop();

      recordTimerRef.current = setInterval(() => {
        setRecordSeconds((s) => s + 1);
      }, 1000);
    } catch {
      cleanupStream();
      setRecording(false);
      setRecordingPaused(false);
    }
  };

  const cancelRecording = useCallback(() => {
    discardOnStopRef.current = true;
    finishResolverRef.current = null;
    stopRecordingInternal();
  }, [stopRecordingInternal]);

  const finishRecording = useCallback((): Promise<File | null> => {
    if (!recording) return Promise.resolve(null);

    return new Promise((resolve) => {
      finishResolverRef.current = resolve;
      discardOnStopRef.current = false;
      stopRecordingInternal();
    });
  }, [recording, stopRecordingInternal]);

  const toggleRecordingPause = useCallback(() => {
    const recorder = mediaRecorderRef.current;
    if (!recorder) return;

    if (recorder.state === 'recording') {
      if (typeof recorder.pause === 'function') {
        recorder.pause();
        setRecordingPaused(true);
        stopWaveformLoop();
      }
    } else if (recorder.state === 'paused') {
      if (typeof recorder.resume === 'function') {
        recorder.resume();
        setRecordingPaused(false);
        startWaveformLoop();
      }
    }
  }, [startWaveformLoop, stopWaveformLoop]);

  const toggleRecording = () => {
    if (recording) stopRecordingInternal();
    else startRecording();
  };

  const openFilePicker = () => fileInputRef.current?.click();

  const handlePaste = (event: React.ClipboardEvent) => {
    const pastedFiles = Array.from(event.clipboardData.files);
    if (pastedFiles.length) {
      event.preventDefault();
      addFiles(pastedFiles);
    }
  };

  return {
    files,
    addFiles,
    removeFile,
    clearFiles,
    recording,
    recordingPaused,
    recordSeconds,
    waveformBars,
    startRecording,
    cancelRecording,
    finishRecording,
    toggleRecordingPause,
    toggleRecording,
    openFilePicker,
    handlePaste,
    fileInputRef,
  };
}

export function ComposerMediaToolbar({
  media,
  disabled,
}: {
  media: ReturnType<typeof useComposerMedia>;
  disabled?: boolean;
}) {
  return (
    <>
      <input
        ref={media.fileInputRef}
        type="file"
        multiple
        className="hidden"
        onChange={(e) => {
          media.addFiles(Array.from(e.target.files ?? []));
          e.target.value = '';
        }}
      />
      <Button
        type="button"
        variant="ghost"
        size="icon"
        className="h-8 w-8"
        title="Attach file"
        disabled={disabled || media.recording}
        onClick={media.openFilePicker}
      >
        <Paperclip className="h-4 w-4" />
      </Button>
      <Button
        type="button"
        variant="ghost"
        size="icon"
        className={`h-8 w-8 ${media.recording ? 'text-red-600' : ''}`}
        title="Record voice note"
        disabled={disabled || media.recording}
        onClick={media.startRecording}
      >
        {media.recording ? <MicOff className="h-4 w-4" /> : <Mic className="h-4 w-4" />}
      </Button>
    </>
  );
}

export function PendingComposerFiles({
  media,
}: {
  media: ReturnType<typeof useComposerMedia>;
}) {
  if (!media.files.length) return null;

  return (
    <div className="flex flex-wrap gap-2">
      {media.files.map((file, index) => (
        <div
          key={`${file.name}-${index}`}
          className="rounded-md border border-border bg-muted/40 px-2 py-1 text-xs text-muted-foreground"
        >
          {file.type.startsWith('audio/') ? 'Voice note' : file.name}
          <button
            type="button"
            className="ml-1.5 text-muted-foreground hover:text-foreground"
            onClick={() => media.removeFile(index)}
          >
            ×
          </button>
        </div>
      ))}
    </div>
  );
}
