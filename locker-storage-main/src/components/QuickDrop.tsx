import { useState, useRef } from "react";
import { Drawer, DrawerContent, DrawerHeader, DrawerTitle } from "@/components/ui/drawer";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Progress } from "@/components/ui/progress";
import { Clipboard, Upload, Camera, Mic, Loader2, Square } from "lucide-react";
import { addDrop, getFileType } from "@/lib/drops";
import { storeFile } from "@/lib/storage";
import { useToast } from "@/hooks/use-toast";
import { motion } from "framer-motion";

interface QuickDropProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onDropCreated: () => void;
}

const QuickDrop = ({ open, onOpenChange, onDropCreated }: QuickDropProps) => {
  const { toast } = useToast();
  const [textContent, setTextContent] = useState("");
  const [saving, setSaving] = useState(false);
  const [progress, setProgress] = useState(0);
  const [recording, setRecording] = useState(false);
  const [recordingTime, setRecordingTime] = useState(0);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const cameraInputRef = useRef<HTMLInputElement>(null);
  const recorderRef = useRef<MediaRecorder | null>(null);
  const timerRef = useRef<number | null>(null);
  const recordingTimeRef = useRef(0);

  const isUrl = (text: string) => {
    try { new URL(text); return true; } catch { return false; }
  };

  const handlePaste = async () => {
    try {
      const text = await navigator.clipboard.readText();
      if (text) {
        setTextContent(text);
        if (isUrl(text)) {
          addDrop({ type: "link", content: text, file_url: null, metadata: {} });
          onDropCreated();
          onOpenChange(false);
          setTextContent("");
        }
      }
    } catch {
      toast({ title: "Clipboard access denied", variant: "destructive" });
    }
  };

  const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setSaving(true);
    setProgress(0);
    try {
      const type = getFileType(file);
      const dropId = crypto.randomUUID();
      const fileUrl = await storeFile(file, dropId, setProgress);
      addDrop({
        type,
        content: file.name,
        file_url: fileUrl,
        metadata: { filename: file.name, size: file.size, mime: file.type },
      }, dropId);
      onDropCreated();
      onOpenChange(false);
    } catch (err) {
      toast({ title: "Upload failed", description: "Something went wrong storing the file.", variant: "destructive" });
    }
    setSaving(false);
    setProgress(0);
    e.target.value = "";
  };

  const handleSaveText = () => {
    if (!textContent.trim()) return;
    const type = isUrl(textContent.trim()) ? "link" as const : "text" as const;
    addDrop({ type, content: textContent.trim(), file_url: null, metadata: {} });
    onDropCreated();
    onOpenChange(false);
    setTextContent("");
  };

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mimeType = MediaRecorder.isTypeSupported("audio/mp4") ? "audio/mp4" : "audio/webm;codecs=opus";
      const recorder = new MediaRecorder(stream, { mimeType });
      const chunks: BlobPart[] = [];
      recorder.ondataavailable = (e) => {
        if (e.data.size > 0) chunks.push(e.data);
      };
      recorder.onstop = async () => {
        stream.getTracks().forEach((t) => t.stop());
        if (timerRef.current) clearInterval(timerRef.current);
        const duration = recordingTimeRef.current;
        setRecording(false);
        setRecordingTime(0);
        recordingTimeRef.current = 0;
        setSaving(true);
        setProgress(0);
        const ext = mimeType.includes("mp4") ? "mp4" : "webm";
        const blob = new Blob(chunks, { type: mimeType });
        const file = new File([blob], `voice-${Date.now()}.${ext}`, { type: mimeType });
        const dropId = crypto.randomUUID();
        const fileUrl = await storeFile(file, dropId, setProgress);
        addDrop({
          type: "audio",
          content: file.name,
          file_url: fileUrl,
          metadata: { filename: file.name, duration, mime: mimeType },
        }, dropId);
        onDropCreated();
        onOpenChange(false);
        setSaving(false);
        setProgress(0);
      };
      recorderRef.current = recorder;
      recorder.start(100);
      setRecording(true);
      setRecordingTime(0);
      recordingTimeRef.current = 0;
      timerRef.current = window.setInterval(() => {
        recordingTimeRef.current += 1;
        setRecordingTime((t) => t + 1);
      }, 1000);
    } catch {
      toast({ title: "Microphone access denied", variant: "destructive" });
    }
  };

  const stopRecording = () => {
    if (recorderRef.current && recorderRef.current.state === "recording") {
      recorderRef.current.stop();
    }
  };

  const formatTime = (s: number) => `${Math.floor(s / 60)}:${(s % 60).toString().padStart(2, "0")}`;

  return (
    <Drawer open={open} onOpenChange={(o) => { if (!recording) onOpenChange(o); }}>
      <DrawerContent className="pb-8">
        <DrawerHeader className="pb-2">
          <DrawerTitle className="text-center text-lg font-semibold">Quick Drop</DrawerTitle>
        </DrawerHeader>
        <div className="px-4 space-y-4">
          {recording ? (
            <div className="flex flex-col items-center gap-4 py-4">
              <motion.div
                animate={{ scale: [1, 1.15, 1] }}
                transition={{ duration: 1.2, repeat: Infinity }}
                className="flex h-20 w-20 items-center justify-center rounded-full bg-destructive/10"
              >
                <div className="h-4 w-4 rounded-full bg-destructive animate-pulse" />
              </motion.div>
              <p className="text-lg font-mono text-foreground">{formatTime(recordingTime)}</p>
              <Button variant="destructive" onClick={stopRecording} className="gap-2">
                <Square className="h-4 w-4" /> Stop Recording
              </Button>
            </div>
          ) : (
            <>
              <div className="grid grid-cols-4 gap-3">
                <button onClick={handlePaste} className="flex flex-col items-center gap-1.5 rounded-xl bg-muted p-3 hover:bg-muted/80 transition-colors">
                  <Clipboard className="h-5 w-5 text-foreground" /><span className="text-[11px] text-muted-foreground">Paste</span>
                </button>
                <button onClick={() => fileInputRef.current?.click()} className="flex flex-col items-center gap-1.5 rounded-xl bg-muted p-3 hover:bg-muted/80 transition-colors">
                  <Upload className="h-5 w-5 text-foreground" /><span className="text-[11px] text-muted-foreground">Upload</span>
                </button>
                <button onClick={() => cameraInputRef.current?.click()} className="flex flex-col items-center gap-1.5 rounded-xl bg-muted p-3 hover:bg-muted/80 transition-colors">
                  <Camera className="h-5 w-5 text-foreground" /><span className="text-[11px] text-muted-foreground">Photo</span>
                </button>
                <button onClick={startRecording} className="flex flex-col items-center gap-1.5 rounded-xl bg-muted p-3 hover:bg-muted/80 transition-colors">
                  <Mic className="h-5 w-5 text-foreground" /><span className="text-[11px] text-muted-foreground">Voice</span>
                </button>
              </div>

              {saving && (
                <div className="space-y-1">
                  <Progress value={progress} className="h-2" />
                  <p className="text-xs text-muted-foreground text-center">{progress}% processing...</p>
                </div>
              )}

              <div className="space-y-2">
                <Textarea placeholder="Type or paste anything..." value={textContent} onChange={(e) => setTextContent(e.target.value)} className="min-h-[80px] bg-muted border-0 resize-none" />
                {textContent.trim() && (
                  <Button onClick={handleSaveText} className="w-full" disabled={saving}>
                    {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : "Drop it"}
                  </Button>
                )}
              </div>
            </>
          )}
        </div>
        <input ref={fileInputRef} type="file" accept="image/*,video/*,audio/*,.pdf,.doc,.docx,.txt,.zip,.mp4,.mov,.avi,.mkv" className="hidden" onChange={handleFileSelect} />
        <input ref={cameraInputRef} type="file" accept="image/*,video/*" capture="environment" className="hidden" onChange={handleFileSelect} />
      </DrawerContent>
    </Drawer>
  );
};

export default QuickDrop;
