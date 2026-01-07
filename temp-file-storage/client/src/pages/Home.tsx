import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { getLoginUrl } from "@/const";
import { useLocation } from "wouter";
import { Upload as UploadIcon, Files, Share2, Clock } from "lucide-react";
import { useEffect } from "react";

export default function Home() {
  const { user, loading } = useAuth();
  const [, setLocation] = useLocation();

  useEffect(() => {
    if (user && !loading) {
      setLocation("/dashboard");
    }
  }, [user, loading, setLocation]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-lg">加载中...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen relative overflow-hidden">
      {/* Memphis geometric background decorations */}
      <div className="absolute top-20 left-10 w-32 h-32 bg-secondary memphis-circle animate-float" />
      <div className="absolute top-40 right-20 w-40 h-40 bg-accent rotate-45 animate-float-delayed" style={{ boxShadow: "8px 8px 0px rgba(0,0,0,0.15)" }} />
      <div className="absolute bottom-32 left-1/4 w-24 h-24 bg-chart-4 rounded-full memphis-circle animate-float" />
      <div className="absolute bottom-20 right-1/3 w-28 h-28 bg-chart-2 animate-float-delayed" style={{ clipPath: "polygon(50% 0%, 0% 100%, 100% 100%)" }} />
      <div className="absolute top-1/2 left-5 w-16 h-16 bg-chart-5 rounded-full memphis-circle animate-float" />
      <div className="memphis-dots absolute inset-0 opacity-30" />

      <div className="container relative z-10 py-20">
        {/* Hero section */}
        <div className="max-w-4xl mx-auto text-center mb-16">
          <h1 className="mb-6">临时文件存储</h1>
          <p className="text-xl md:text-2xl text-foreground/80 mb-8 max-w-2xl mx-auto">
            快速上传、安全分享、自动过期。<br />
            轻松管理你的临时文件，充满活力的存储体验。
          </p>
          <Button
            size="lg"
            className="font-bold uppercase text-lg px-8 py-6"
            onClick={() => window.location.href = getLoginUrl()}
          >
            立即开始
          </Button>
        </div>

        {/* Features grid */}
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6 max-w-6xl mx-auto">
          <div className="memphis-card text-center">
            <div className="w-16 h-16 bg-secondary rounded-full mx-auto mb-4 flex items-center justify-center memphis-circle">
              <UploadIcon className="w-8 h-8" />
            </div>
            <h3 className="text-lg mb-2">快速上传</h3>
            <p className="text-sm text-muted-foreground">
              拖拽上传，支持最大500MB文件
            </p>
          </div>

          <div className="memphis-card text-center">
            <div className="w-16 h-16 bg-accent rounded-full mx-auto mb-4 flex items-center justify-center memphis-circle">
              <Files className="w-8 h-8" />
            </div>
            <h3 className="text-lg mb-2">文件管理</h3>
            <p className="text-sm text-muted-foreground">
              轻松查看、下载和删除你的文件
            </p>
          </div>

          <div className="memphis-card text-center">
            <div className="w-16 h-16 bg-chart-4 rounded-full mx-auto mb-4 flex items-center justify-center memphis-circle">
              <Share2 className="w-8 h-8" />
            </div>
            <h3 className="text-lg mb-2">安全分享</h3>
            <p className="text-sm text-muted-foreground">
              生成临时链接，设置访问限制
            </p>
          </div>

          <div className="memphis-card text-center">
            <div className="w-16 h-16 bg-chart-2 rounded-full mx-auto mb-4 flex items-center justify-center memphis-circle">
              <Clock className="w-8 h-8" />
            </div>
            <h3 className="text-lg mb-2">自动过期</h3>
            <p className="text-sm text-muted-foreground">
              文件自动清理，节省存储空间
            </p>
          </div>
        </div>

        {/* CTA section */}
        <div className="max-w-3xl mx-auto mt-20 text-center">
          <div className="memphis-card bg-primary text-primary-foreground">
            <h2 className="mb-4">准备好了吗？</h2>
            <p className="text-lg mb-6 opacity-90">
              只需用户名即可登录，无需密码，立即开始使用
            </p>
            <Button
              size="lg"
              variant="secondary"
              className="font-bold uppercase text-lg px-8 py-6"
              onClick={() => window.location.href = getLoginUrl()}
            >
              免费使用
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
