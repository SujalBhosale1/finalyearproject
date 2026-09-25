import React, { useState } from 'react';
import { useNavigate, NavLink } from 'react-router-dom';
import { Trees, Mail, Lock, User, ArrowRight, ShieldCheck, Github, Globe } from 'lucide-react';
import { Button } from '../components/ui/Button';
import { toast } from 'sonner';

export const AuthPage: React.FC = () => {
  const navigate = useNavigate();
  const [tab, setTab] = useState<'login' | 'signup' | 'forgot'>('login');
  const [email, setEmail] = useState('bhosale@forestguard.ai');
  const [password, setPassword] = useState('••••••••••••');
  const [name, setName] = useState('Dr. A. R. Bhosale');
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setTimeout(() => {
      setIsLoading(false);
      if (tab === 'forgot') {
        toast.success('Password reset link sent to your email');
        setTab('login');
      } else {
        toast.success(`Successfully authenticated as ${name || email}`);
        navigate('/dashboard');
      }
    }, 800);
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex items-center justify-center p-4 lg:p-8 font-sans">
      <div className="w-full max-w-5xl rounded-3xl bg-slate-900/80 backdrop-blur-2xl border border-slate-800 shadow-2xl overflow-hidden grid lg:grid-cols-2">
        {/* Left Side Illustration & Branding */}
        <div className="relative hidden lg:flex flex-col justify-between p-12 bg-gradient-to-br from-forest-900 via-slate-900 to-slate-950 overflow-hidden">
          <div className="absolute inset-0 -z-10 opacity-30">
            <img
              src="https://images.unsplash.com/photo-1516214104703-d870798883c5?auto=format&fit=crop&w=1200&q=80"
              alt="Forest Background"
              className="w-full h-full object-cover"
            />
          </div>

          <NavLink to="/landing" className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-emerald-500 text-white flex items-center justify-center shadow-lg shadow-emerald-500/30">
              <Trees className="w-6 h-6" />
            </div>
            <span className="font-poppins font-bold text-xl text-white">ForestGuard AI</span>
          </NavLink>

          <div className="space-y-4 my-auto">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/20 text-emerald-300 text-xs font-semibold">
              <ShieldCheck className="w-4 h-4" /> Enterprise Government Access
            </div>
            <h2 className="text-3xl font-poppins font-extrabold text-white leading-tight">
              Real-Time Fire Intelligence & Carbon Emissions Portal
            </h2>
            <p className="text-xs text-slate-300 leading-relaxed">
              Secure authentication for disaster management agencies, environmental researchers, and forest rangers.
            </p>
          </div>

          <div className="text-[11px] text-slate-400 border-t border-slate-800/80 pt-4">
            Protected by 256-bit AES Encryption & Multi-Factor Auth
          </div>
        </div>

        {/* Right Side Auth Form */}
        <div className="p-8 lg:p-12 flex flex-col justify-center">
          {/* Tabs */}
          <div className="flex p-1 rounded-2xl bg-slate-800/80 border border-slate-700/80 mb-8 text-xs font-semibold">
            <button
              onClick={() => setTab('login')}
              className={`flex-1 py-2 rounded-xl transition-all ${
                tab === 'login' ? 'bg-emerald-600 text-white shadow-md' : 'text-slate-400 hover:text-white'
              }`}
            >
              Sign In
            </button>
            <button
              onClick={() => setTab('signup')}
              className={`flex-1 py-2 rounded-xl transition-all ${
                tab === 'signup' ? 'bg-emerald-600 text-white shadow-md' : 'text-slate-400 hover:text-white'
              }`}
            >
              Create Account
            </button>
            <button
              onClick={() => setTab('forgot')}
              className={`flex-1 py-2 rounded-xl transition-all ${
                tab === 'forgot' ? 'bg-emerald-600 text-white shadow-md' : 'text-slate-400 hover:text-white'
              }`}
            >
              Reset
            </button>
          </div>

          <h3 className="text-xl font-bold font-poppins text-white mb-2">
            {tab === 'login' && 'Welcome Back'}
            {tab === 'signup' && 'Register Organization'}
            {tab === 'forgot' && 'Reset Password'}
          </h3>
          <p className="text-xs text-slate-400 mb-6">
            {tab === 'login' && 'Enter your credentials to access the ForestGuard AI platform.'}
            {tab === 'signup' && 'Join over 1,200 environmental researchers monitoring global forests.'}
            {tab === 'forgot' && 'We will send a password reset link to your registered email address.'}
          </p>

          <form onSubmit={handleSubmit} className="space-y-4">
            {tab === 'signup' && (
              <div className="space-y-1.5">
                <label className="text-xs font-medium text-slate-300">Full Name</label>
                <div className="relative">
                  <User className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                  <input
                    type="text"
                    value={name}
                    onChange={e => setName(e.target.value)}
                    required
                    className="w-full pl-10 pr-4 py-2.5 text-xs rounded-xl bg-slate-800 border border-slate-700 text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                    placeholder="Dr. Jane Doe"
                  />
                </div>
              </div>
            )}

            <div className="space-y-1.5">
              <label className="text-xs font-medium text-slate-300">Work Email</label>
              <div className="relative">
                <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                <input
                  type="email"
                  value={email}
                  onChange={e => setEmail(e.target.value)}
                  required
                  className="w-full pl-10 pr-4 py-2.5 text-xs rounded-xl bg-slate-800 border border-slate-700 text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  placeholder="name@organization.gov"
                />
              </div>
            </div>

            {tab !== 'forgot' && (
              <div className="space-y-1.5">
                <div className="flex justify-between items-center text-xs">
                  <label className="font-medium text-slate-300">Password</label>
                  {tab === 'login' && (
                    <button
                      type="button"
                      onClick={() => setTab('forgot')}
                      className="text-emerald-400 hover:underline"
                    >
                      Forgot?
                    </button>
                  )}
                </div>
                <div className="relative">
                  <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                  <input
                    type="password"
                    value={password}
                    onChange={e => setPassword(e.target.value)}
                    required
                    className="w-full pl-10 pr-4 py-2.5 text-xs rounded-xl bg-slate-800 border border-slate-700 text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  />
                </div>
              </div>
            )}

            <Button
              type="submit"
              variant="primary"
              size="lg"
              isLoading={isLoading}
              className="w-full mt-2"
              rightIcon={<ArrowRight className="w-4 h-4" />}
            >
              {tab === 'login' && 'Sign In to Dashboard'}
              {tab === 'signup' && 'Create Account'}
              {tab === 'forgot' && 'Send Reset Link'}
            </Button>
          </form>

          {/* Social Logins */}
          {tab !== 'forgot' && (
            <div className="mt-6 pt-6 border-t border-slate-800 text-center space-y-3">
              <span className="text-[11px] text-slate-500">Or continue with institutional OAuth</span>
              <div className="grid grid-cols-2 gap-3">
                <button
                  onClick={handleSubmit}
                  className="flex items-center justify-center gap-2 py-2 px-3 rounded-xl bg-slate-800 border border-slate-700 text-xs text-slate-200 hover:bg-slate-700 transition-colors"
                >
                  <Globe className="w-4 h-4 text-emerald-400" /> Gov SSO
                </button>
                <button
                  onClick={handleSubmit}
                  className="flex items-center justify-center gap-2 py-2 px-3 rounded-xl bg-slate-800 border border-slate-700 text-xs text-slate-200 hover:bg-slate-700 transition-colors"
                >
                  <Github className="w-4 h-4" /> GitHub
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
