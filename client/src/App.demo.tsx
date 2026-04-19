import { useState } from "react";
import { Router, Route, Switch } from "wouter";
import Layout from "./components/Layout";
import Home from "./pages/Home";
import Login from "./pages/Login.demo";
import AdminDashboard from "./pages/AdminDashboard";
import Gallery from "./pages/Gallery";
import GalleryManager from "./pages/GalleryManager";
import Announcements from "./pages/Announcements";
import Committee from "./pages/Committee";
import SchoolInfo from "./pages/SchoolInfo";
import ExamInfo from "./pages/ExamInfo";
import Resources from "./pages/Resources";
import ComponentShowcase from "./pages/ComponentShowcase";
import NotFound from "./pages/NotFound";

// 演示模式组件
function DemoModeBanner() {
  return (
    <div className="bg-yellow-100 border-l-4 border-yellow-500 text-yellow-700 p-4 mb-4">
      <div className="flex">
        <div className="flex-shrink-0">
          <svg className="h-5 w-5 text-yellow-400" viewBox="0 0 20 20" fill="currentColor">
            <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
          </svg>
        </div>
        <div className="ml-3">
          <p className="text-sm">
            <strong>演示模式</strong> - 這是一個靜態演示版本，所有功能都是模擬的。
            如需完整功能，請部署到服務器。
          </p>
        </div>
      </div>
    </div>
  );
}

// 演示模式的用户状态管理
function DemoApp() {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);

  const handleDemoLogin = (adminMode = false) => {
    setIsLoggedIn(true);
    setIsAdmin(adminMode);
  };

  const handleDemoLogout = () => {
    setIsLoggedIn(false);
    setIsAdmin(false);
  };

  return (
    <Router>
      <div className="min-h-screen bg-gray-50">
        <DemoModeBanner />

        <Switch>
          <Route path="/" component={() => (
            isLoggedIn ? <Home /> : <Login onDemoLogin={handleDemoLogin} />
          )} />

          <Route path="/home" component={Home} />
          <Route path="/login" component={() => <Login onDemoLogin={handleDemoLogin} />} />
          <Route path="/admin" component={() =>
            isAdmin ? <AdminDashboard /> : <Login onDemoLogin={handleDemoLogin} />
          } />
          <Route path="/gallery" component={Gallery} />
          <Route path="/gallery-manager" component={() =>
            isAdmin ? <GalleryManager /> : <Login onDemoLogin={handleDemoLogin} />
          } />
          <Route path="/announcements" component={Announcements} />
          <Route path="/committee" component={Committee} />
          <Route path="/school-info" component={SchoolInfo} />
          <Route path="/exam-info" component={ExamInfo} />
          <Route path="/resources" component={Resources} />
          <Route path="/component-showcase" component={ComponentShowcase} />

          <Route component={NotFound} />
        </Switch>

        {/* 演示控制面板 */}
        {isLoggedIn && (
          <div className="fixed bottom-4 right-4 bg-white border border-gray-300 rounded-lg shadow-lg p-4">
            <h3 className="text-sm font-semibold mb-2">演示控制</h3>
            <div className="space-y-2">
              <button
                onClick={() => setIsAdmin(!isAdmin)}
                className="w-full px-3 py-1 text-xs bg-blue-500 text-white rounded hover:bg-blue-600"
              >
                {isAdmin ? '切換到普通用戶' : '切換到管理員'}
              </button>
              <button
                onClick={handleDemoLogout}
                className="w-full px-3 py-1 text-xs bg-red-500 text-white rounded hover:bg-red-600"
              >
                登出
              </button>
            </div>
          </div>
        )}
      </div>
    </Router>
  );
}

export default function App() {
  // 检查是否为演示模式
  const isDemoMode = import.meta.env.MODE === 'demo' || import.meta.env.VITE_DEMO_MODE === 'true';

  if (isDemoMode) {
    return <DemoApp />;
  }

  // 正常模式 - 使用完整的应用
  return (
    <Router>
      <Layout>
        <Switch>
          <Route path="/" component={Home} />
          <Route path="/home" component={Home} />
          <Route path="/login" component={Login} />
          <Route path="/admin" component={AdminDashboard} />
          <Route path="/gallery" component={Gallery} />
          <Route path="/gallery-manager" component={GalleryManager} />
          <Route path="/announcements" component={Announcements} />
          <Route path="/committee" component={Committee} />
          <Route path="/school-info" component={SchoolInfo} />
          <Route path="/exam-info" component={ExamInfo} />
          <Route path="/resources" component={Resources} />
          <Route path="/component-showcase" component={ComponentShowcase} />

          <Route component={NotFound} />
        </Switch>
      </Layout>
    </Router>
  );
}