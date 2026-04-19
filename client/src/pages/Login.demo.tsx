import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Loader2 } from "lucide-react";

interface LoginProps {
  onDemoLogin?: (adminMode?: boolean) => void;
}

export default function Login({ onDemoLogin }: LoginProps) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleDemoLogin = async (adminMode = false) => {
    setLoading(true);
    setError("");

    // 模拟登录延迟
    await new Promise(resolve => setTimeout(resolve, 1000));

    // 演示模式下的简单验证
    if (adminMode) {
      if (email === "admin@demo.com" && password === "admin123") {
        onDemoLogin?.(true);
        return;
      }
    } else {
      if (email.includes("@") && password.length >= 6) {
        onDemoLogin?.(false);
        return;
      }
    }

    setError(adminMode ? "管理員帳號或密碼錯誤" : "帳號或密碼錯誤");
    setLoading(false);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await handleDemoLogin(false);
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full space-y-8">
        <div>
          <h2 className="mt-6 text-center text-3xl font-extrabold text-gray-900">
            KYWC 3D班網
          </h2>
          <p className="mt-2 text-center text-sm text-gray-600">
            演示版本 - 無需真實帳號即可體驗
          </p>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>登入</CardTitle>
            <CardDescription>
              輸入任意電郵和密碼即可登入體驗
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label htmlFor="email" className="block text-sm font-medium text-gray-700">
                  電郵地址
                </label>
                <Input
                  id="email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="輸入任意電郵地址"
                  className="mt-1"
                />
              </div>

              <div>
                <label htmlFor="password" className="block text-sm font-medium text-gray-700">
                  密碼
                </label>
                <Input
                  id="password"
                  name="password"
                  type="password"
                  autoComplete="current-password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="輸入至少6位密碼"
                  className="mt-1"
                />
              </div>

              {error && (
                <div className="text-red-600 text-sm text-center">
                  {error}
                </div>
              )}

              <Button
                type="submit"
                className="w-full"
                disabled={loading}
              >
                {loading ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    登入中...
                  </>
                ) : (
                  "登入"
                )}
              </Button>
            </form>

            <div className="mt-6">
              <div className="relative">
                <div className="absolute inset-0 flex items-center">
                  <div className="w-full border-t border-gray-300" />
                </div>
                <div className="relative flex justify-center text-sm">
                  <span className="px-2 bg-white text-gray-500">演示帳號</span>
                </div>
              </div>

              <div className="mt-6 grid grid-cols-1 gap-3">
                <Button
                  variant="outline"
                  onClick={() => handleDemoLogin(false)}
                  disabled={loading}
                  className="w-full"
                >
                  普通學生登入
                </Button>
                <Button
                  variant="outline"
                  onClick={() => {
                    setEmail("admin@demo.com");
                    setPassword("admin123");
                  }}
                  disabled={loading}
                  className="w-full"
                >
                  管理員演示帳號
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>

        <div className="text-center">
          <p className="text-sm text-gray-600">
            這是靜態演示版本。如需完整功能，請參閱{" "}
            <a
              href="https://github.com/g2wchs5q87-cpu/kywc-3d-independent"
              target="_blank"
              rel="noopener noreferrer"
              className="text-blue-600 hover:text-blue-500"
            >
              GitHub 倉庫
            </a>
          </p>
        </div>
      </div>
    </div>
  );
}