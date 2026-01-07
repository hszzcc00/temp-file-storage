import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/NotFound";
import { Route, Switch, useLocation } from "wouter";
import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { LogOut, Upload as UploadIcon, LayoutDashboard } from "lucide-react";
import ErrorBoundary from "./components/ErrorBoundary";
import { ThemeProvider } from "./contexts/ThemeContext";
import Home from "./pages/Home";
import Dashboard from "./pages/Dashboard";
import Upload from "./pages/Upload";
import Share from "./pages/Share";
import { trpc } from "./lib/trpc";

function Navigation() {
  const { user, isAuthenticated } = useAuth();
  const [, setLocation] = useLocation();
  const logoutMutation = trpc.auth.logout.useMutation({
    onSuccess: () => {
      window.location.href = "/";
    },
  });

  if (!isAuthenticated) return null;

  return (
    <nav className="bg-white border-b-4 border-primary sticky top-0 z-50" style={{ boxShadow: "0 4px 0px rgba(0,0,0,0.1)" }}>
      <div className="container">
        <div className="flex items-center justify-between h-16">
          <button
            onClick={() => setLocation("/dashboard")}
            className="text-xl font-bold uppercase tracking-wide bg-transparent border-none cursor-pointer hover:opacity-80 transition-opacity"
          >
            文件存储
          </button>
          <div className="flex items-center gap-4">
            <Button
              variant="ghost"
              onClick={() => setLocation("/dashboard")}
              className="font-bold uppercase"
            >
              <LayoutDashboard className="w-4 h-4 mr-2" />
              仪表盘
            </Button>
            <Button
              variant="ghost"
              onClick={() => setLocation("/upload")}
              className="font-bold uppercase"
            >
              <UploadIcon className="w-4 h-4 mr-2" />
              上传
            </Button>
            <Button
              variant="outline"
              onClick={() => logoutMutation.mutate()}
              disabled={logoutMutation.isPending}
              className="font-bold uppercase"
            >
              <LogOut className="w-4 h-4 mr-2" />
              退出
            </Button>
          </div>
        </div>
      </div>
    </nav>
  );
}

function Router() {
  return (
    <>
      <Navigation />
      <Switch>
        <Route path="/" component={Home} />
        <Route path="/dashboard" component={Dashboard} />
        <Route path="/upload" component={Upload} />
        <Route path="/share/:token" component={Share} />
        <Route path="/404" component={NotFound} />
        <Route component={NotFound} />
      </Switch>
    </>
  );
}

function App() {
  return (
    <ErrorBoundary>
      <ThemeProvider defaultTheme="light">
        <TooltipProvider>
          <Toaster />
          <Router />
        </TooltipProvider>
      </ThemeProvider>
    </ErrorBoundary>
  );
}

export default App;
