"use client"

import { useState, useRef, DragEvent, ChangeEvent, useEffect } from "react"
import { useRouter } from "next/navigation"
import { useSession, signIn } from "next-auth/react"
import { UploadCloud, FileType, CheckCircle2, X } from "lucide-react"
import { Card, CardContent } from "@/components/ui/Card"
import { Button } from "@/components/ui/Button"
import { Badge } from "@/components/ui/Badge"
import { cn } from "@/lib/utils"
import { useAppStore } from "@/lib/store"

function formatBytes(bytes: number, decimals = 2) {
  if (!+bytes) return '0 Bytes'
  const k = 1024
  const dm = decimals < 0 ? 0 : decimals
  const sizes = ['Bytes', 'KB', 'MB', 'GB', 'TB', 'PB', 'EB', 'ZB', 'YB']
  const i = Math.floor(Math.log(bytes) / Math.log(k))
  return `${parseFloat((bytes / Math.pow(k, i)).toFixed(dm))} ${sizes[i]}`
}

export default function Home() {
  const { data: session } = useSession()
  const router = useRouter()
  const [files, setFiles] = useState<{name: string, size: string, file: File}[]>([])
  const [isDragging, setIsDragging] = useState(false)
  const [isExtracting, setIsExtracting] = useState(false)
  const [isSigningIn, setIsSigningIn] = useState(false)
  const [questionType, setQuestionType] = useState<string>("Auto Detect")
  const [analysisMode, setAnalysisMode] = useState<string>("deep")
  const [additionalPrompt, setAdditionalPrompt] = useState("")
  const fileInputRef = useRef<HTMLInputElement>(null)
  
  const setExtractedData = useAppStore(state => state.setExtractedData)

  useEffect(() => {
    const handlePaste = (e: ClipboardEvent) => {
      if (e.clipboardData && e.clipboardData.files && e.clipboardData.files.length > 0) {
        const pastedFiles = e.clipboardData.files;
        const validFiles = Array.from(pastedFiles).filter(file => 
          ['image/png', 'image/jpeg', 'image/webp', 'application/pdf'].includes(file.type)
        );
        
        if (validFiles.length > 0) {
          const fileData = validFiles.map(f => ({
            name: f.name || `Pasted Image ${new Date().getTime()}`,
            size: formatBytes(f.size),
            file: f
          }));
          setFiles(prev => [...prev, ...fileData]);
        }
      }
    };

    window.addEventListener('paste', handlePaste);
    return () => {
      window.removeEventListener('paste', handlePaste);
    };
  }, []);

  const handleDragOver = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault()
    e.stopPropagation()
    setIsDragging(true)
  }

  const handleDragLeave = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault()
    e.stopPropagation()
    setIsDragging(false)
  }

  const processFiles = (newFiles: FileList | File[]) => {
    const validFiles = Array.from(newFiles).filter(file => 
      ['image/png', 'image/jpeg', 'image/webp', 'application/pdf'].includes(file.type)
    )
    
    if (validFiles.length > 0) {
      const fileData = validFiles.map(f => ({
        name: f.name,
        size: formatBytes(f.size),
        file: f
      }))
      setFiles(prev => [...prev, ...fileData])
    }
  }

  const handleDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault()
    e.stopPropagation()
    setIsDragging(false)
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      processFiles(e.dataTransfer.files)
    }
  }

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      processFiles(e.target.files)
    }
  }

  const handleUploadClick = () => {
    fileInputRef.current?.click()
  }

  const removeFile = (index: number) => {
    setFiles(prev => prev.filter((_, i) => i !== index))
  }

  const handleAnalyze = async () => {
    if (files.length === 0 && additionalPrompt.trim().length === 0) return;
    
    setIsExtracting(true);
    
    try {
      const formData = new FormData();
      if (files.length > 0) {
        formData.append("file", files[0].file);
      }
      if (additionalPrompt.trim()) {
        formData.append("prompt", additionalPrompt.trim());
      }
      
      const response = await fetch("/api/extract", {
        method: "POST",
        body: formData,
      });
      
      if (!response.ok) {
        throw new Error("Extraction failed");
      }
      
      const result = await response.json();
      setExtractedData(result.data);
      
      router.push(`/analysis/new`);
    } catch (error) {
      console.error(error);
      alert("Failed to extract question from image.");
    } finally {
      setIsExtracting(false);
    }
  }

  return (
    <div className="mx-auto max-w-4xl p-6 md:p-12">
      <div className="mb-12 text-center">
        <h1 className="mb-4 text-4xl font-bold tracking-tight text-white">
          AI Question Analysis
        </h1>
        <p className="text-lg text-zinc-400">
          Upload a question and let multiple AI models solve, debate, verify, and explain it.
        </p>
      </div>

      <div className="space-y-8">
        {/* Upload Zone */}
        <Card 
          className={cn(
            "border-dashed border-zinc-700 bg-zinc-950/50 transition-colors",
            isDragging && "border-white bg-zinc-900/80",
            !session && "opacity-50 pointer-events-none"
          )}
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
        >
          <CardContent className="flex flex-col items-center justify-center p-12 text-center relative">
            {!session && (
              <div className="absolute inset-0 z-10 flex items-center justify-center bg-black/60 backdrop-blur-sm rounded-xl">
                <div className="text-center pointer-events-auto">
                  <h3 className="text-lg font-medium text-white mb-2">Authentication Required</h3>
                  <p className="text-sm text-zinc-400 mb-4">Please sign in to upload and analyze questions.</p>
                  <Button 
                    onClick={() => {
                      setIsSigningIn(true)
                      signIn("google")
                    }} 
                    disabled={isSigningIn}
                    className="bg-white text-black hover:bg-zinc-200"
                  >
                    {isSigningIn ? "Signing In..." : "Sign In with Google"}
                  </Button>
                </div>
              </div>
            )}
            
            {files.length === 0 ? (
              <>
                <div className={cn("mb-6 rounded-full bg-zinc-900 p-4 transition-transform", isDragging && "scale-110")}>
                  <UploadCloud className="h-8 w-8 text-zinc-400" />
                </div>
                <h3 className="mb-2 text-xl font-semibold text-white">Upload Question</h3>
                <p className="mb-6 text-sm text-zinc-400">Drag & drop files here or</p>
                <input 
                  type="file" 
                  ref={fileInputRef} 
                  onChange={handleFileChange} 
                  className="hidden" 
                  multiple 
                  accept="image/png, image/jpeg, image/webp, application/pdf" 
                />
                <Button onClick={handleUploadClick} variant="secondary">Browse Files</Button>
                <div className="mt-8 text-xs text-zinc-500">
                  PNG • JPG • WEBP • PDF<br />
                  Multiple files supported
                </div>
              </>
            ) : (
              <div className="w-full text-left">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-sm font-semibold text-zinc-400">UPLOADED FILES ({files.length})</h3>
                  <Button variant="ghost" size="sm" onClick={handleUploadClick} className="text-xs h-7">
                    + Add More
                  </Button>
                </div>
                <input 
                  type="file" 
                  ref={fileInputRef} 
                  onChange={handleFileChange} 
                  className="hidden" 
                  multiple 
                  accept="image/png, image/jpeg, image/webp, application/pdf" 
                />
                <div className="flex flex-col gap-4">
                  {files.map((f, i) => (
                    <Card key={i} className="flex flex-1 items-center justify-between p-4 bg-zinc-900 border-zinc-800">
                      <div className="flex items-center gap-4">
                        <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-zinc-800 text-zinc-400">
                          <FileType className="h-5 w-5" />
                        </div>
                        <div>
                          <p className="text-sm font-medium text-white">{f.name}</p>
                          <div className="flex items-center gap-2 text-xs text-zinc-400">
                            <span>{f.size}</span>
                            <span>•</span>
                            <span className="flex items-center text-green-400">
                              <CheckCircle2 className="mr-1 h-3 w-3" /> Ready
                            </span>
                          </div>
                        </div>
                      </div>
                      <button onClick={() => removeFile(i)} className="text-zinc-500 hover:text-white">
                        <X className="h-4 w-4" />
                      </button>
                    </Card>
                  ))}
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Additional Instructions */}
        <Card className="bg-zinc-950/50 border-zinc-800 focus-within:border-zinc-700 transition-colors">
          <CardContent className="p-4">
            <textarea
              className="w-full bg-transparent text-white text-sm placeholder-zinc-600 focus:outline-none resize-none min-h-[60px]"
              placeholder="Add additional instructions (e.g., 'Solve in Python', 'Use O(N) approach')..."
              value={additionalPrompt}
              onChange={(e) => setAdditionalPrompt(e.target.value)}
            />
          </CardContent>
        </Card>

        {/* Configuration Panel */}
        {(files.length > 0 || additionalPrompt.trim().length > 0) && (
          <div className="grid gap-6 md:grid-cols-2 animate-in fade-in slide-in-from-bottom-4 duration-500">
            <Card>
              <CardContent className="p-6">
                <h3 className="mb-4 text-sm font-semibold text-zinc-400 uppercase tracking-wider">Question Type</h3>
                <div className="flex flex-wrap gap-2">
                  {["Auto Detect", "DSA", "CS Fundamentals", "Aptitude", "SQL", "Coding"].map((type) => (
                    <Badge 
                      key={type}
                      variant={questionType === type ? "default" : "outline"} 
                      className="cursor-pointer hover:bg-zinc-800 transition-colors select-none"
                      onClick={() => setQuestionType(type)}
                    >
                      {type} {questionType === type && "✓"}
                    </Badge>
                  ))}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-6">
                <h3 className="mb-4 text-sm font-semibold text-zinc-400 uppercase tracking-wider">Analysis Mode</h3>
                <div className="flex flex-col gap-2">
                  <label className={cn(
                    "flex items-center gap-3 rounded-lg border p-3 cursor-pointer transition-colors",
                    analysisMode === "standard" ? "border-white/20 bg-zinc-900" : "border-zinc-800 hover:bg-zinc-900"
                  )}>
                    <input 
                      type="radio" 
                      name="mode" 
                      checked={analysisMode === "standard"} 
                      onChange={() => setAnalysisMode("standard")}
                      className="text-white bg-zinc-900 border-zinc-700 focus:ring-white" 
                    />
                    <div>
                      <p className="text-sm font-medium text-white">Standard Analysis</p>
                      <p className="text-xs text-zinc-400">Single model solving.</p>
                    </div>
                  </label>
                  <label className={cn(
                    "flex items-center gap-3 rounded-lg border p-3 cursor-pointer transition-colors",
                    analysisMode === "deep" ? "border-white/20 bg-zinc-900" : "border-zinc-800 hover:bg-zinc-900"
                  )}>
                    <input 
                      type="radio" 
                      name="mode" 
                      checked={analysisMode === "deep"} 
                      onChange={() => setAnalysisMode("deep")}
                      className="text-white bg-zinc-900 border-zinc-700 focus:ring-white" 
                    />
                    <div className="flex-1">
                      <div className="flex items-center justify-between">
                        <div className="text-sm font-medium text-white">Deep Analysis <Badge variant="secondary" className="ml-2 text-[10px]">Recommended</Badge></div>
                      </div>
                      <p className="text-xs text-zinc-400">Multi-model consensus and AI debate.</p>
                    </div>
                  </label>
                </div>
              </CardContent>
            </Card>
          </div>
        )}

        {/* Action Bar */}
        {(files.length > 0 || additionalPrompt.trim().length > 0) && (
          <div className="flex justify-end gap-4 animate-in fade-in duration-500">
            <Button variant="ghost" onClick={() => { setFiles([]); setAdditionalPrompt(""); }} disabled={isExtracting}>Clear</Button>
            <Button onClick={handleAnalyze} disabled={isExtracting} className="bg-white text-black hover:bg-zinc-200">
              {isExtracting ? "Extracting..." : "Start Analysis"}
            </Button>
          </div>
        )}
      </div>
    </div>
  )
}
