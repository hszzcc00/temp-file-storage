import { useState } from "react";
import { useRoute } from "wouter";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Download, FileIcon, Copy, Check } from "lucide-react";
import { toast } from "sonner";
import { trpc } from "@/lib/trpc";
import { format, differenceInDays, differenceInHours, differenceInMinutes } from "date-fns";

export default function Share() {
  const [, params] = useRoute("/share/:token");
  const token = params?.token || "";
  const [downloading, setDownloading] = useState(false);
  const [copied, setCopied] = useState(false);

  const { data: fileInfo, isLoading, error } = trpc.share.getByToken.useQuery(
    { token },
    { enabled: !!token }
  );

  const downloadMutation = trpc.share.download.useMutation({
    onSuccess: (data) => {
      window.open(data.url, "_blank");
      toast.success("开始下载文件");
      setDownloading(false);
    },
    onError: (error) => {
      toast.error(`下载失败: ${error.message}`);
      setDownloading(false);
    },
  });

  const handleDownload = () => {
    setDownloading(true);
    downloadMutation.mutate({ token });
  };

  const handleCopyLink = () => {
    const link = window.location.href;
    navigator.clipboard.writeText(link);
    setCopied(true);
    toast.success("链接已复制");
    setTimeout(() => setCopied(false), 2000);
  };

  const formatBytes = (bytes: number) => {
    if (bytes === 0) return "0 B";
    const k = 1024;
    const sizes = ["B", "KB", "MB", "GB"];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return `${(bytes / Math.pow(k, i)).toFixed(2)} ${sizes[i]}`;
  };

  const getExpiryText = (expiresAt: Date | null) => {
    if (!expiresAt) return "永不过期";
    
    const now = new Date();
    const expiryDate = new Date(expiresAt);
    
    if (expiryDate < now) return "已过期";
    
    const days = differenceInDays(expiryDate, now);
    if (days > 0) return `${days}天后过期`;
    
    const hours = differenceInHours(expiryDate, now);
    if (hours > 0) return `${hours}小时后过期`;
    
    const minutes = differenceInMinutes(expiryDate, now);
    return `${minutes}分钟后过期`;
  };

  const getExpiryColor = (expiresAt: Date | null) => {
    if (!expiresAt) return "text-green-600";
    
    const now = new Date();
    const expiryDate = new Date(expiresAt);
    const days = differenceInDays(expiryDate, now);
    
    if (days < 0) return "text-destructive";
    if (days < 1) return "text-orange-600";
    return "text-green-600";
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-lg">加载中...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen py-12 relative overflow-hidden">
        <div className="absolute top-20 left-10 w-24 h-24 bg-destructive/30 rounded-full memphis-circle animate-float" />
        <div className="container relative z-10">
          <div className="max-w-2xl mx-auto">
            <Card className="memphis-card text-center py-12">
              <h2 className="mb-4">链接无效或已过期</h2>
              <p className="text-muted-foreground">{error.message}</p>
            </Card>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen py-12 relative overflow-hidden">
      {/* Memphis geometric background decorations */}
      <div className="absolute top-20 left-10 w-32 h-32 bg-secondary memphis-circle animate-float" />
      <div className="absolute top-40 right-20 w-24 h-24 bg-accent rotate-45 animate-float-delayed" style={{ boxShadow: "6px 6px 0px rgba(0,0,0,0.15)" }} />
      <div className="absolute bottom-32 left-1/4 w-20 h-20 bg-chart-4 rounded-full memphis-circle animate-float" />
      <div className="memphis-dots absolute inset-0 opacity-20" />

      <div className="container relative z-10">
        <div className="max-w-2xl mx-auto">
          <h1 className="text-center mb-2">文件分享</h1>
          <p className="text-center text-muted-foreground mb-8">有人分享了一个文件给你</p>

          {fileInfo && (
            <Card className="memphis-card">
              <div className="flex items-start gap-6">
                <div className="w-20 h-20 bg-secondary rounded-lg flex items-center justify-center flex-shrink-0">
                  <FileIcon className="w-10 h-10" />
                </div>
                <div className="flex-1 min-w-0">
                  <h2 className="text-2xl mb-3 truncate">{fileInfo.filename}</h2>
                  <div className="space-y-2 text-sm text-muted-foreground mb-6">
                    <p>文件大小: {formatBytes(fileInfo.fileSize)}</p>
                    {fileInfo.mimeType && <p>文件类型: {fileInfo.mimeType}</p>}
                    <p>上传时间: {format(new Date(fileInfo.uploadedAt), "yyyy-MM-dd HH:mm")}</p>
                    <p className={`font-semibold ${getExpiryColor(fileInfo.expiresAt)}`}>
                      有效期: {getExpiryText(fileInfo.expiresAt)}
                    </p>
                  </div>
                  
                  <div className="flex gap-3">
                    <Button
                      onClick={handleDownload}
                      disabled={downloading}
                      size="lg"
                      className="flex-1 font-bold uppercase"
                    >
                      <Download className="w-5 h-5 mr-2" />
                      {downloading ? "下载中..." : "下载文件"}
                    </Button>
                    <Button
                      onClick={handleCopyLink}
                      variant="outline"
                      size="lg"
                      className="font-bold uppercase"
                    >
                      {copied ? (
                        <Check className="w-5 h-5" />
                      ) : (
                        <Copy className="w-5 h-5" />
                      )}
                    </Button>
                  </div>
                </div>
              </div>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
