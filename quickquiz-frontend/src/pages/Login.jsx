import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { ArrowRight, Lock, Play, Sparkles, User } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { SixDotOrbit } from '../components/StudioMotion';

const Login = () => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const { login, enterDemoMode } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const from = location.state?.from?.pathname || '/analytics';

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      await login(username, password);
      navigate(from, { replace: true });
    } catch (err) {
      const data = err.response?.data;
      if (data?.fields && typeof data.fields === 'object') {
        setError(Object.values(data.fields).join(' '));
      } else if (data?.message) {
        setError(data.message);
      } else {
        setError('登录失败，请检查用户名与密码，或点击下方「本地演示预览」。');
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handleDemoLogin = () => {
    enterDemoMode();
    navigate(from === '/' ? '/analytics' : from, { replace: true });
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#F7F6F3] px-4 py-10">
      <div className="w-full max-w-md space-y-4">
        <div className="flex items-center justify-between px-1">
          <Link to="/" className="sf-brand">
            <span className="sf-brand-mark">
              <Sparkles className="h-4 w-4" />
            </span>
            <span>QuickQuiz</span>
          </Link>
          <span className="sf-pill is-amber is-sm">Studioform 工坊</span>
        </div>

        <div className="sf-card overflow-hidden">
          <div className="border-b border-[rgba(21,21,20,0.065)] bg-[#FDF4DC] px-7 py-6">
            <h1 className="text-2xl font-bold tracking-tight text-[#151514]">欢迎回到学习工坊</h1>
            <p className="mt-1 text-sm text-[#5C4308]">登录以同步个人题库、模拟成绩与错题复习进度。</p>
          </div>

          <div className="p-7">
            {error && (
              <div className="mb-4 rounded-2xl bg-[#FCECE4] px-4 py-3 text-xs font-medium text-[#A35433]">
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-[#5E5C57]">用户名</label>
                <div className="relative">
                  <User className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#8E8B84]" />
                  <input
                    type="text"
                    className="sf-input pl-10"
                    placeholder="输入账号名称"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    required
                  />
                </div>
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-semibold text-[#5E5C57]">密码</label>
                <div className="relative">
                  <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#8E8B84]" />
                  <input
                    type="password"
                    className="sf-input pl-10"
                    placeholder="输入登录密码"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                  />
                </div>
              </div>

              <button type="submit" disabled={submitting} className="sf-btn-dark w-full">
                {submitting ? (
                  <SixDotOrbit size="sm" />
                ) : (
                  <>
                    <span>登录工坊</span>
                    <ArrowRight className="h-4 w-4" />
                  </>
                )}
              </button>
            </form>

            <div className="my-5 flex items-center gap-3 text-xs text-[#8E8B84]">
              <span className="h-px flex-1 bg-[rgba(21,21,20,0.08)]" />
              <span>或者直接试玩</span>
              <span className="h-px flex-1 bg-[rgba(21,21,20,0.08)]" />
            </div>

            <button
              type="button"
              onClick={handleDemoLogin}
              className="sf-btn-amber w-full"
            >
              <Play className="h-4 w-4" />
              本地演示预览（免后端）
            </button>

            <div className="mt-5 text-center text-sm text-[#5E5C57]">
              还没有账号？{' '}
              <Link to="/register" className="font-semibold text-[#151514] underline decoration-[#F4BF3A] decoration-2 underline-offset-4">
                立即注册
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;
