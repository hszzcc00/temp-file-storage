import { useState, useRef } from "react";
import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Upload as UploadIcon, File, X } from "lucide-react";
import { toast } from "sonner";
import { trpc } from "@/lib/trpc";
import axios from "axios";

const MAX_FILE_SIZE = 500 * 1024 * 1024; // 500MB

export default function Upload() {
  const { user } = useAuth();
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [expiresInDays, setExpiresInDays] = useState<string>("7");
  const [isDragging, setIsDragging] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const utils = trpc.useUtils();

  const uploadMutation = trpc.files.upload.useMutation({
    onSuccess: () => {
      toast.success("文件上传成功！");
      setSelectedFile(null);
      setUploadProgress(0);
      utils.files.list.invalidate();
      utils.files.getStorageInfo.invalidate();
    },
    onError: (error) => {
      toast.error(`上传失败: ${error.message}`);
    },
  });

  const handleFileSelect = (file: File) => {
    if (file.size > MAX_FILE_SIZE) {
      toast.error("文件大小超过500MB限制");
      return;
    }
    setSelectedFile(file);
    setUploadProgress(0);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files[0];
    if (file) handleFileSelect(file);
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const handleUpload = async () => {
    if (!selectedFile) return;

    setUploading(true);
    try {
      // Generate unique file key
      const timestamp = Date.now();
      const randomSuffix = Math.random().toString(36).substring(2, 8);
      const fileKey = `${user?.id}-files/${timestamp}-${randomSuffix}-${selectedFile.name}`;

      // Upload to S3 via backend
      const formData = new FormData();
      formData.append("file", selectedFile);

      const uploadResponse = await axios.post(
        `/api/storage/upload?path=${encodeURIComponent(fileKey)}`,
        formData,
        {
          headers: {
            "Content-Type": "multipart/form-data",
          },
          onUploadProgress: (progressEvent) => {
            const progress = progressEvent.total
              ? Math.round((progressEvent.loaded * 100) / progressEvent.total)
              : 0;
            setUploadProgress(progress);
          },
        }
      );

      const { url } = uploadResponse.data;

      // Save metadata to database
      await uploadMutation.mutateAsync({
        filename: selectedFile.name,
        fileSize: selectedFile.size,
        mimeType: selectedFile.type,
        fileKey,
        url,
        expiresInDays: expiresInDays ? parseInt(expiresInDays) : undefined,
      });
    } catch (error) {
      console.error("Upload error:", error);
      toast.error("上传失败，请重试");
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="min-h-screen py-12 relative overflow-hidden">
      {/* Memphis geometric background decorations */}
      <div className="absolute top-20 left-10 w-24 h-24 bg-secondary rounded-full memphis-circle animate-float" />
      <div className="absolute top-40 right-20 w-32 h-32 bg-accent rotate-45 animate-float-delayed" style={{ boxShadow: "6px 6px 0px rgba(0,0,0,0.15)" }} />
      <div className="absolute bottom-32 left-1/4 w-20 h-20 bg-chart-4 rounded-full memphis-circle animate-float" />
      <div className="absolute bottom-20 right-1/3 w-16 h-16 bg-chart-2 animate-float-delayed" style={{ clipPath: "polygon(50% 0%, 0% 100%, 100% 100%)" }} />
      
      <div className="container relative z-10">
        <div className="max-w-3xl mx-auto">
          <h1 className="text-center mb-2">上传文件</h1>
          <p className="text-center text-muted-foreground mb-8">拖拽文件或点击选择，最大500MB</p>

          <Card className="memphis-card mb-6">
            <div
              className={`border-4 border-dashed rounded-lg p-12 text-center transition-colors ${
                isDragging ? "border-primary bg-secondary/20" : "border-border"
              }`}
              onDrop={handleDrop}
              onDragOver={handleDragOver}
              onDragLeave={handleDragLeave}
              onClick={() => fileInputRef.current?.click()}
            >
              <input
                ref={fileInputRef}
                type="file"
                className="hidden"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) handleFileSelect(file);
                }}
              />

              {selectedFile ? (
                <div className="flex items-center justify-center gap-4">
                  <File className="w-12 h-12" />
                  <div className="text-left flex-1">
                    <p className="font-bold">{selectedFile.name}</p>
                    <p className="text-sm text-muted-foreground">
                      {(selectedFile.size / 1024 / 1024).toFixed(2)} MB
                    </p>
                  </div>
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={(e) => {
                      e.stopPropagation();
                      setSelectedFile(null);
                      setUploadProgress(0);
                    }}
                  >
                    <X className="w-5 h-5" />
                  </Button>
                </div>
              ) : (
                <div>
                  <UploadIcon className="w-16 h-16 mx-auto mb-4 text-muted-foreground" />
                  <p className="text-lg font-bold mb-2">拖拽文件到这里</p>
                  <p className="text-muted-foreground">或点击选择文件</p>
                </div>
              )}
            </div>

            {selectedFile && (
              <div className="mt-6 space-y-4">
                <div>
                  <label className="block text-sm font-bold mb-2">过期时间</label>
                  <Select value={expiresInDays} onValueChange={setExpiresInDays}>
                    <SelectTrigger>
                      <SelectValue placeholder="选择过期时间" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="7">7天后过期</SelectItem>
                      <SelectItem value="30">30天后过期</SelectItem>
                      <SelectItem value="90">90天后过期</SelectItem>
                      <SelectItem value="">永不过期</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                {uploading && (
                  <div>
                    <div className="flex justify-between text-sm mb-2">
                      <span>上传进度</span>
                      <span className="font-bold">{uploadProgress}%</span>
                    </div>
                    <Progress value={uploadProgress} className="h-3" />
                  </div>
                )}

                <Button
                  onClick={handleUpload}
                  disabled={uploading}
                  className="w-full font-bold uppercase"
                  size="lg"
                >
                  {uploading ? "上传中..." : "开始上传"}
                </Button>
              </div>
            )}
          </Card>
        </div>
      </div>
    </div>
  );
}
