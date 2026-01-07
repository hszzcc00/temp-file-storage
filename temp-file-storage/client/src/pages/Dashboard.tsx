import { useState } from "react";
import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Download, Trash2, Share2, Copy } from "lucide-react";
import { toast } from "sonner";
import { trpc } from "@/lib/trpc";
import { format } from "date-fns";

export default function Dashboard() {
  const { user } = useAuth();
  const [shareDialogOpen, setShareDialogOpen] = useState(false);
  const [selectedFileId, setSelectedFileId] = useState<number | null>(null);
  const [shareExpiry, setShareExpiry] = useState<string>("24");
  const [shareMaxAccess, setShareMaxAccess] = useState<string>("");
  
  const { data: storageInfo } = trpc.files.getStorageInfo.useQuery();
  const { data: files = [] } = trpc.files.list.useQuery();
  const utils = trpc.useUtils();

  const deleteMutation = trpc.files.delete.useMutation({
    onSuccess: () => {
      toast.success("文件已删除");
      utils.files.list.invalidate();
      utils.files.getStorageInfo.invalidate();
    },
    onError: (error) => {
      toast.error(`删除失败: ${error.message}`);
    },
  });

  const createShareLinkMutation = trpc.files.createShareLink.useMutation({
    onSuccess: (data) => {
      navigator.clipboard.writeText(data.shareUrl);
      toast.success("分享链接已复制到剪贴板");
      setShareDialogOpen(false);
    },
    onError: (error) => {
      toast.error(`创建分享链接失败: ${error.message}`);
    },
  });

  const handleDelete = (fileId: number) => {
    if (confirm("确定要删除这个文件吗？")) {
      deleteMutation.mutate({ fileId });
    }
  };

  const handleShare = () => {
    if (!selectedFileId) return;
    
    createShareLinkMutation.mutate({
      fileId: selectedFileId,
      expiresInHours: shareExpiry ? parseInt(shareExpiry) : undefined,
      maxAccessCount: shareMaxAccess ? parseInt(shareMaxAccess) : undefined,
    });
  };

  const formatBytes = (bytes: number) => {
    if (bytes === 0) return "0 B";
    const k = 1024;
    const sizes = ["B", "KB", "MB", "GB"];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return `${(bytes / Math.pow(k, i)).toFixed(2)} ${sizes[i]}`;
  };

  return (
    <div className="min-h-screen py-12 relative overflow-hidden">
      {/* Memphis geometric background decorations */}
      <div className="absolute top-10 right-10 w-32 h-32 bg-secondary memphis-circle animate-float" />
      <div className="absolute top-1/3 left-5 w-24 h-24 bg-chart-3 rotate-12 animate-float-delayed" style={{ boxShadow: "5px 5px 0px rgba(0,0,0,0.15)" }} />
      <div className="absolute bottom-20 right-1/4 w-20 h-20 bg-chart-5 rounded-full memphis-circle animate-float" />
      <div className="memphis-dots absolute inset-0 opacity-30" />

      <div className="container relative z-10">
        <div className="max-w-6xl mx-auto">
          <div className="flex justify-between items-center mb-8">
            <div>
              <h1 className="mb-2">我的文件</h1>
              <p className="text-muted-foreground">欢迎回来，{user?.name || "用户"}</p>
            </div>
          </div>

          {/* Storage quota card */}
          {storageInfo && (
            <Card className="memphis-card mb-8">
              <h3 className="mb-4">存储空间</h3>
              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span>已使用</span>
                  <span className="font-bold">
                    {formatBytes(storageInfo.storageUsed)} / {formatBytes(storageInfo.storageQuota)}
                  </span>
                </div>
                <Progress value={storageInfo.usagePercentage} className="h-4" />
                <p className="text-xs text-muted-foreground text-right">
                  {storageInfo.usagePercentage.toFixed(1)}% 已使用
                </p>
              </div>
            </Card>
          )}

          {/* Files list */}
          <div className="space-y-4">
            {files.length === 0 ? (
              <Card className="memphis-card text-center py-12">
                <p className="text-muted-foreground">还没有上传任何文件</p>
              </Card>
            ) : (
              files.map((file) => (
                <Card key={file.id} className="memphis-card">
                  <div className="flex items-center justify-between">
                    <div className="flex-1 min-w-0">
                      <h3 className="text-lg truncate mb-1">{file.filename}</h3>
                      <div className="flex gap-4 text-sm text-muted-foreground">
                        <span>{formatBytes(file.fileSize)}</span>
                        <span>上传于 {format(new Date(file.uploadedAt), "yyyy-MM-dd HH:mm")}</span>
                        {file.expiresAt && (
                          <span>过期时间 {format(new Date(file.expiresAt), "yyyy-MM-dd")}</span>
                        )}
                      </div>
                    </div>
                    <div className="flex gap-2">
                      <Button
                        variant="outline"
                        size="icon"
                        onClick={() => window.open(file.url, "_blank")}
                        title="下载"
                      >
                        <Download className="w-4 h-4" />
                      </Button>
                      <Button
                        variant="outline"
                        size="icon"
                        onClick={() => {
                          setSelectedFileId(file.id);
                          setShareDialogOpen(true);
                        }}
                        title="分享"
                      >
                        <Share2 className="w-4 h-4" />
                      </Button>
                      <Button
                        variant="outline"
                        size="icon"
                        onClick={() => handleDelete(file.id)}
                        disabled={deleteMutation.isPending}
                        title="删除"
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                </Card>
              ))
            )}
          </div>
        </div>
      </div>

      {/* Share dialog */}
      <Dialog open={shareDialogOpen} onOpenChange={setShareDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>创建分享链接</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-bold mb-2">链接有效期</label>
              <Select value={shareExpiry} onValueChange={setShareExpiry}>
                <SelectTrigger>
                  <SelectValue placeholder="选择有效期" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="1">1小时</SelectItem>
                  <SelectItem value="24">24小时</SelectItem>
                  <SelectItem value="168">7天</SelectItem>
                  <SelectItem value="">永久有效</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <label className="block text-sm font-bold mb-2">最大访问次数（可选）</label>
              <Input
                type="number"
                placeholder="不限制"
                value={shareMaxAccess}
                onChange={(e) => setShareMaxAccess(e.target.value)}
                min="1"
              />
            </div>
            <Button
              onClick={handleShare}
              disabled={createShareLinkMutation.isPending}
              className="w-full font-bold uppercase"
            >
              创建并复制链接
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
