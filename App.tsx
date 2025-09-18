import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';

type Page = 'login' | 'username' | 'chat';
type Role = 'user' | 'admin' | null;
type Message = { id: number; user: string; text: string; timestamp: string; };

const App: React.FC = () => {
  const [page, setPage] = useState<Page>('login');
  const [password, setPassword] = useState('');
  const [username, setUsername] = useState('');
  const [role, setRole] = useState<Role>(null);
  const [message, setMessage] = useState('');
  const [messages, setMessages] = useState<Message[]>([]);
  const [users, setUsers] = useState<Array<{name:string; role: Role; banned: boolean}>>([]);
  const [nextId, setNextId] = useState(1);

  const listRef = useRef<HTMLDivElement | null>(null);

  // ثابت داخل الكود كما طلبت (لا تعرض على الواجهة)
  const USER_PASSWORD = 'user123';
  const ADMIN_PASSWORD = 'admin123';

  useEffect(() => {
    listRef.current?.scrollTo({ top: listRef.current.scrollHeight, behavior: 'smooth' });
  }, [messages]);

  const handleLogin = () => {
    if (password === USER_PASSWORD) {
      setRole('user'); setPage('username');
    } else if (password === ADMIN_PASSWORD) {
      setRole('admin'); setPage('username');
    } else {
      alert('كلمة المرور غير صحيحة');
    }
    setPassword('');
  };

  const startChat = () => {
    if (!username.trim()) return;
    setUsers(prev => [...prev, { name: username, role, banned: false }]);
    setPage('chat');
  };

  const sendMessage = () => {
    if (!message.trim()) return;
    const newMsg: Message = { id: nextId, user: username, text: message, timestamp: new Date().toLocaleTimeString() };
    setNextId(id => id + 1);
    setMessages(prev => [...prev, newMsg]);
    setMessage('');
  };

  const ban = (name: string) => {
    if (role !== 'admin') return;
    setUsers(prev => prev.map(u => u.name === name ? { ...u, banned: true } : u));
  };
  const unban = (name: string) => {
    if (role !== 'admin') return;
    setUsers(prev => prev.map(u => u.name === name ? { ...u, banned: false } : u));
  };

  // Small decorative icons as inline SVGs
  const LockIcon = ({className}:{className?:string}) => (
    <svg className={className} width="28" height="28" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden>
      <path d="M12 15v2" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
      <rect x="3" y="9" width="18" height="11" rx="2" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round"/>
      <path d="M7 9V7a5 5 0 0 1 10 0v2" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
    </svg>
  );

  const UserIcon = ({className}:{className?:string}) => (
    <svg className={className} width="28" height="28" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden>
      <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
      <circle cx="12" cy="7" r="4" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round"/>
    </svg>
  );

  // Pages
  if (page === 'login') {
    return (
      <div className="min-h-screen flex items-center justify-center p-6 bg-gradient-to-br from-indigo-50 via-white to-cyan-50">
        <motion.div initial={{opacity:0, y:8}} animate={{opacity:1, y:0}} transition={{duration:0.35}} className="max-w-md w-full card p-8 rounded-2xl bg-animated">
          <div className="flex items-center gap-3 mb-6">
            <div className="p-3 rounded-full bg-white/60 card">
              <LockIcon className="text-indigo-600"/>
            </div>
            <div>
              <h1 className="text-2xl font-semibold text-gray-800">مرحبًا بعودتك</h1>
              <p className="text-sm text-gray-500">أدخل كلمة المرور للمتابعة</p>
            </div>
          </div>

          <div className="space-y-4">
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="أدخل كلمة المرور"
              onKeyDown={(e) => e.key === 'Enter' && handleLogin()}
              className="w-full px-4 py-3 rounded-lg border border-gray-200 focus:outline-none focus:ring-2 focus:ring-indigo-300"
            />

            <button onClick={handleLogin} className="w-full py-3 rounded-lg bg-gradient-to-r from-indigo-600 to-cyan-500 text-white font-semibold shadow hover:scale-[1.01] transition-transform">
              دخول
            </button>

            <div className="text-xs text-gray-400 text-center mt-1">
              {/* intentionally empty: passwords are kept internal */}
            </div>
          </div>
        </motion.div>
      </div>
    );
  }

  if (page === 'username') {
    return (
      <div className="min-h-screen flex items-center justify-center p-6 bg-gradient-to-br from-green-50 to-teal-50">
        <motion.div initial={{opacity:0, scale:0.99}} animate={{opacity:1, scale:1}} transition={{duration:0.35}} className="max-w-md w-full card p-8 rounded-2xl bg-white">
          <div className="flex items-center gap-3 mb-6">
            <div className="p-3 rounded-full bg-gradient-to-tr from-green-100 to-teal-100">
              <UserIcon className="text-green-700"/>
            </div>
            <div>
              <h2 className="text-xl font-semibold text-gray-800">اختر اسم العرض</h2>
              <p className="text-sm text-gray-500">الاسم سيظهر في غرفة الدردشة</p>
              {role === 'admin' && <div className="inline-block mt-2 px-3 py-1 text-sm bg-yellow-100 text-yellow-800 rounded-full">صلاحيات مدير</div>}
            </div>
          </div>

          <div className="space-y-4">
            <input
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="اسم المستخدم"
              onKeyDown={(e) => e.key === 'Enter' && startChat()}
              className="w-full px-4 py-3 rounded-lg border border-gray-200 focus:outline-none focus:ring-2 focus:ring-green-200"
            />
            <div className="flex gap-3">
              <button onClick={startChat} className="flex-1 py-3 rounded-lg bg-green-600 text-white font-semibold shadow hover:brightness-105 transition">بدء الدردشة</button>
              <button onClick={() => { setRole(null); setPage('login'); }} className="py-3 px-4 rounded-lg border">رجوع</button>
            </div>
          </div>
        </motion.div>
      </div>
    );
  }

  // Chat page
  return (
    <div className="min-h-screen flex flex-col bg-gray-50">
      <header className="p-4 border-b sticky top-0 bg-white/60 backdrop-blur z-10">
        <div className="max-w-6xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-gradient-to-tr from-indigo-600 to-cyan-500 text-white">
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none"><path d="M21 15a2 2 0 0 1-2 2H8l-5 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round"/></svg>
            </div>
            <div>
              <div className="text-lg font-semibold text-gray-800">غرفة الدردشة</div>
              <div className="text-sm text-gray-500">مرحبًا، <span className="font-medium">{username}</span></div>
            </div>
          </div>

          <div className="flex items-center gap-3 text-sm">
            {role === 'admin' && <div className="px-3 py-1 rounded-full bg-red-100 text-red-700">مدير</div>}
            <button onClick={() => { setPage('login'); setRole(null); setUsername(''); setUsers([]); setMessages([]); }} className="px-3 py-2 rounded-lg border">تسجيل خروج</button>
          </div>
        </div>
      </header>

      <div className="flex-1 max-w-6xl mx-auto w-full flex gap-6 p-6">
        {/* Sidebar admin */}
        {role === 'admin' && (
          <aside className="w-80 card p-4 rounded-2xl bg-white">
            <h4 className="font-semibold text-gray-800 mb-3">إدارة المستخدمين</h4>
            <div className="space-y-2">
              {users.map((u, i) => (
                <div key={i} className="flex items-center justify-between p-2 rounded-lg bg-gray-50">
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-md bg-indigo-50 flex items-center justify-center text-indigo-700 font-semibold">{u.name.slice(0,1)}</div>
                    <div>
                      <div className="font-medium text-sm">{u.name}</div>
                      <div className="text-xs text-gray-400">{u.role === 'admin' ? 'مدير' : 'مستخدم'}</div>
                    </div>
                  </div>
                  <div>
                    {u.name !== username && (
                      <button onClick={() => u.banned ? unban(u.name) : ban(u.name)} className={`px-3 py-1 rounded text-sm ${u.banned ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                        {u.banned ? 'فك الحظر' : 'حظر'}
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </aside>
        )}

        {/* Chat area */}
        <main className="flex-1 flex flex-col rounded-2xl overflow-hidden card bg-white">
          <div ref={listRef} className="flex-1 p-6 overflow-y-auto no-scrollbar space-y-4">
            <AnimatePresence initial={false}>
              {messages.map((m) => (
                <motion.div key={m.id} initial={{opacity:0, y:8}} animate={{opacity:1, y:0}} exit={{opacity:0, y:8}} transition={{duration:0.18}} className={`flex ${m.user === username ? 'justify-end' : 'justify-start'}`}>
                  <div className={`${m.user === username ? 'bg-gradient-to-tr from-indigo-600 to-cyan-500 text-white' : 'bg-gray-100 border border-gray-200 text-gray-800'} rounded-2xl px-4 py-2 max-w-[70%] msg-enter`}>
                    <div className="text-xs font-medium opacity-90 mb-1">{m.user}</div>
                    <div className="leading-relaxed">{m.text}</div>
                    <div className="text-[11px] mt-2 opacity-80 text-right">{m.timestamp}</div>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>

          <div className="p-4 border-t bg-white">
            <div className="max-w-6xl mx-auto flex gap-3">
              <input
                placeholder="اكتب رسالتك هنا..."
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && sendMessage()}
                className="flex-1 px-4 py-3 rounded-full border border-gray-200 focus:outline-none focus:ring-2 focus:ring-indigo-200"
              />
              <button onClick={sendMessage} className="px-5 py-3 rounded-full bg-indigo-600 text-white shadow hover:brightness-105 transition">إرسال</button>
            </div>
          </div>
        </main>
      </div>

    </div>
  );
};

export default App;
