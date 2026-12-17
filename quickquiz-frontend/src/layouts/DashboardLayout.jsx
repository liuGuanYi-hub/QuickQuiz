import { useState } from 'react';
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import {
  BarChart3,
  BookOpen,
  BookX,
  CheckSquare,
  ClipboardCheck,
  FileCheck2,
  LogOut,
  Menu,
  Search,
  Sparkles,
  Target,
  UploadCloud,
  X,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const navItems = [
  { to: '/analytics', icon: BarChart3, label: '数据分析', short: '看板' },
  { to: '/questions', icon: BookOpen, label: '题库中心', short: '题库' },
  { to: '/import', icon: UploadCloud, label: '智能录入', short: '录入' },
  { to: '/review', icon: BookX, label: '错题复习', short: '错题本' },
  { to: '/exam', icon: Target, label: '模拟考场', short: '模拟考' },
  { to: '/web-exam', icon: CheckSquare, label: 'Web前端考试', short: 'Web卷' },
  { to: '/project-management-exam', icon: ClipboardCheck, label: '项目管理考试', short: '管理卷' },
  { to: '/software-testing-exam', icon: FileCheck2, label: '软件测试考试', short: '测试卷' },
];

const Sidebar = ({ open, onClose }) => {
  const navigate = useNavigate();
  const location = useLocation();
  const { logout } = useAuth();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <>
      {open && (
        <button
          type="button"
          aria-label="关闭导航遮罩"
          onClick={onClose}
          className="fixed inset-0 z-30 bg-[#151514]/30 backdrop-blur-[2px] lg:hidden"
        />
      )}

      <aside
        data-testid="sidebar"
        className={`fixed inset-y-0 left-0 z-40 flex w-68 flex-col bg-[#F7F6F3] px-4 py-5 transition-transform duration-300 lg:static lg:z-auto lg:w-[92px] lg:shrink-0 lg:translate-x-0 lg:bg-transparent lg:px-0 lg:py-2 ${
          open ? 'translate-x-0 shadow-2xl' : '-translate-x-full'
        }`}
      >
        <div className="mb-5 flex items-center justify-between px-1 lg:hidden">
          <div className="sf-brand">
            <span className="sf-brand-mark">
              <Sparkles className="h-4 w-4" />
            </span>
            <span>QuickQuiz</span>
          </div>
          <button
            type="button"
            data-action="close-sidebar"
            aria-label="关闭导航"
            title="关闭导航"
            onClick={onClose}
            className="sf-ic-btn"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <nav className="flex flex-1 flex-col gap-1.5 overflow-y-auto lg:items-center lg:gap-3">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isExactOrSub =
              location.pathname === item.to ||
              (item.to !== '/' && location.pathname.startsWith(`${item.to}/`)) ||
              (item.to === '/review' && location.pathname === '/error-vault');

            return (
              <NavLink
                key={item.to}
                to={item.to}
                data-nav-path={item.to}
                onClick={onClose}
                title={item.label}
                className="group flex items-center gap-3 rounded-2xl px-2.5 py-2 text-sm font-medium text-[#5E5C57] transition hover:bg-[#EFECE7] hover:text-[#151514] lg:flex-col lg:gap-1.5 lg:rounded-none lg:px-0 lg:py-0 lg:hover:bg-transparent"
              >
                <span className={`sf-nav-ic ${isExactOrSub ? 'is-on' : ''}`}>
                  <Icon className="h-[18px] w-[18px]" strokeWidth={isExactOrSub ? 2 : 1.75} />
                </span>
                <span className="lg:hidden">{item.label}</span>
                <span
                  className={`hidden text-[11px] leading-tight lg:block ${
                    isExactOrSub ? 'font-semibold text-[#151514]' : 'font-medium text-[#8E8B84] group-hover:text-[#151514]'
                  }`}
                >
                  {item.short}
                </span>
              </NavLink>
            );
          })}
        </nav>

        <div className="mt-4 border-t border-[rgba(21,21,20,0.065)] pt-4 lg:flex lg:justify-center lg:border-t-0 lg:pt-2">
          <button
            type="button"
            onClick={handleLogout}
            title="退出登录"
            className="flex w-full items-center gap-3 rounded-2xl px-3 py-2.5 text-sm font-medium text-[#A35433] transition hover:bg-[#FCECE4] lg:w-auto lg:flex-col lg:gap-1 lg:px-0 lg:py-0 lg:hover:bg-transparent"
          >
            <span className="sf-ic-btn hover:bg-[#FCECE4] hover:text-[#A35433]">
              <LogOut className="h-4 w-4" />
            </span>
            <span className="lg:hidden">退出登录</span>
            <span className="hidden text-[11px] text-[#8E8B84] lg:block">退出</span>
          </button>
        </div>
      </aside>
    </>
  );
};

const DashboardLayout = () => {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [quickQuery, setQuickQuery] = useState('');
  const navigate = useNavigate();
  const { user } = useAuth();

  const handleGlobalSearch = (event) => {
    event.preventDefault();
    const q = quickQuery.trim();
    navigate(q ? `/questions?q=${encodeURIComponent(q)}` : '/questions');
  };

  const userInitial = (user?.username || 'Q').slice(0, 1).toUpperCase();

  return (
    <div className="min-h-screen bg-[#F7F6F3] text-[#151514]">
      <div className="mx-auto flex min-h-screen max-w-[1440px] flex-col px-3 pb-8 pt-3 sm:px-6 lg:px-7">
        {/* Studioform Global Top Bar */}
        <header className="sf-top mb-3">
          <div className="flex min-w-0 items-center gap-3 sm:gap-6">
            <button
              type="button"
              data-action="open-sidebar"
              aria-label="打开导航"
              title="打开导航"
              onClick={() => setSidebarOpen(true)}
              className="sf-ic-btn shrink-0 lg:hidden"
            >
              <Menu className="h-4 w-4" />
            </button>

            <button
              type="button"
              onClick={() => navigate('/')}
              className="sf-brand shrink-0"
            >
              <span className="sf-brand-mark">
                <Sparkles className="h-4 w-4" />
              </span>
              <span>QuickQuiz</span>
            </button>

            <form onSubmit={handleGlobalSearch} className="sf-search-pill hidden w-72 md:flex lg:w-80">
              <Search className="h-4 w-4 shrink-0 text-[#8E8B84]" />
              <input
                type="search"
                value={quickQuery}
                onChange={(e) => setQuickQuery(e.target.value)}
                placeholder="搜索题干、考点或专项试卷…"
                className="w-full bg-transparent text-[13px] text-[#151514] placeholder-[#8E8B84] focus:outline-none"
              />
            </form>
          </div>

          <div className="flex shrink-0 items-center gap-2 sm:gap-2.5">
            {user?.isDemo ? (
              <span className="sf-pill is-amber is-sm hidden sm:inline-flex">
                <span className="h-1.5 w-1.5 rounded-full bg-[#E0A21B]" />
                本地演示模式
              </span>
            ) : (
              <span className="sf-pill is-sage is-sm hidden sm:inline-flex">
                <span className="h-1.5 w-1.5 rounded-full bg-[#356336]" />
                云端题库同步
              </span>
            )}

            <button
              type="button"
              onClick={() => navigate('/exam')}
              className="sf-btn-dark h-9 px-4 text-xs sm:text-[13px]"
            >
              <Target className="h-3.5 w-3.5" />
              <span>发起模拟考</span>
            </button>

            <div
              title={user?.username || '学习者'}
              className="flex h-9 w-9 items-center justify-center rounded-full bg-[#FDF4DC] text-sm font-bold text-[#5C4308] ring-2 ring-white shadow-sm"
            >
              {userInitial}
            </div>
          </div>
        </header>

        {/* Studioform Body: Left Circular Icon Rail + Porcelain Main Workspace */}
        <div className="flex min-w-0 flex-1 gap-5 lg:gap-7">
          <Sidebar open={sidebarOpen} onClose={() => setSidebarOpen(false)} />
          <main className="min-w-0 flex-1">
            <Outlet />
          </main>
        </div>
      </div>
    </div>
  );
};

export default DashboardLayout;
