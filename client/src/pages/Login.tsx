import { useState, useEffect } from "react";
import { useLocation } from "wouter";
import type { Auth } from "firebase/auth";
import {
  signInWithEmailAndPassword,
  signOut,
  onAuthStateChanged,
  initializeAuth,
  browserLocalPersistence,
  setPersistence,
} from "firebase/auth";
import { initializeApp, getApps, getApp } from "firebase/app";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Loader2 } from "lucide-react";

// Firebase 配置
const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
  ...(import.meta.env.VITE_FIREBASE_MEASUREMENT_ID && { 
    measurementId: import.meta.env.VITE_FIREBASE_MEASUREMENT_ID 
  }),
};

// 驗證 Firebase 配置
const requiredFields = ['apiKey', 'authDomain', 'projectId', 'appId'];
for (const field of requiredFields) {
  if (!firebaseConfig[field as keyof typeof firebaseConfig]) {
    console.error(`[Firebase] Missing required field: ${field}`);
  }
}

// 初始化 Firebase
const firebaseApp = getApps().length ? getApp() : initializeApp(firebaseConfig);
const auth: Auth = initializeAuth(firebaseApp, {
  persistence: browserLocalPersistence,
});

export default function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [checkingAuth, setCheckingAuth] = useState(true);
  const [, navigate] = useLocation();

  // Get return URL from query parameter
  const getReturnUrl = () => {
    const params = new URLSearchParams(window.location.search);
    const returnUrl = params.get("return");
    // Only allow safe return URLs (starting with /)
    return returnUrl && returnUrl.startsWith("/") ? returnUrl : "/home";
  };

  useEffect(() => {
    // 檢查用戶是否已登入
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      if (user) {
        // 用戶已登入，重定向到首頁或返回 URL
        const returnUrl = getReturnUrl();
        navigate(returnUrl);
      }
      setCheckingAuth(false);
    });

    return () => unsubscribe();
  }, [navigate]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      // 設置持久化
      await setPersistence(auth, browserLocalPersistence);
      
      // 登入
      await signInWithEmailAndPassword(auth, email, password);
      
      // 登入成功，重定向到首頁或返回 URL
      const returnUrl = getReturnUrl();
      navigate(returnUrl);
    } catch (err: any) {
      console.error("[Login] Error:", err);
      
      // 根據錯誤代碼顯示相應訊息
      switch (err.code) {
        case "auth/user-not-found":
          setError("帳號不存在");
          break;
        case "auth/wrong-password":
          setError("密碼錯誤");
          break;
        case "auth/invalid-credential":
          setError("帳號或密碼不正確");
          break;
        case "auth/invalid-email":
          setError("電郵格式不正確");
          break;
        case "auth/user-disabled":
          setError("帳號已被停用");
          break;
        case "auth/too-many-requests":
          setError("登入嘗試過多，請稍後再試");
          break;
        default:
          setError(err.message || "登入失敗，請稍後再試");
      }
    } finally {
      setLoading(false);
    }
  };

  if (checkingAuth) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-blue-100">
        <div className="flex flex-col items-center gap-4">
          <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
          <p className="text-gray-600">正在載入...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-blue-100 px-4">
      <Card className="w-full max-w-md shadow-lg">
        <CardHeader className="space-y-2 text-center">
          <div className="flex justify-center mb-4">
            <div className="w-12 h-12 bg-blue-600 rounded-lg flex items-center justify-center">
              <span className="text-white font-bold text-xl">3D</span>
            </div>
          </div>
          <CardTitle className="text-2xl">KYWC 3D班網</CardTitle>
          <CardDescription>班級資訊管理系統</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            {error && (
              <div className="bg-red-50 border border-red-200 rounded-lg p-3">
                <p className="text-sm text-red-700">{error}</p>
              </div>
            )}

            <div className="space-y-2">
              <label className="text-sm font-medium text-gray-700">電郵</label>
              <Input
                type="email"
                placeholder="your@email.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                disabled={loading}
                required
              />
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium text-gray-700">密碼</label>
              <Input
                type="password"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                disabled={loading}
                required
              />
            </div>

            <Button
              type="submit"
              className="w-full bg-blue-600 hover:bg-blue-700"
              disabled={loading}
              size="lg"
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

          <div className="mt-4 pt-4 border-t text-xs text-gray-500 text-center">
            <p>首次登入時請聯絡班主任建立帳號</p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
