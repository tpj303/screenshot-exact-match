import { useState, useEffect, type FormEvent } from 'react';
import { Link, useNavigate } from '@tanstack/react-router';
import { ArrowRight, Eye, EyeOff, Plane } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { supabase } from '@/integrations/supabase/client';
import { postSignupDestination } from '@/lib/auth-flow';
import { useAccount } from './AuthProvider';
import { SiteHeader, SiteFooter } from './SiteHeader';
export function AuthForm({ signup = false }: { signup?: boolean }) {
 const navigate = useNavigate();
 const { user } = useAccount();
 const [email, setEmail] = useState(''); const [password, setPassword] = useState('');
 const [showPassword, setShowPassword] = useState(false); const [busy, setBusy] = useState(false);
 const [error, setError] = useState(''); const [confirmed, setConfirmed] = useState(false);
 useEffect(() => { if (user) void navigate({ to: '/app', replace: true }); }, [user, navigate]);
 async function submit(event: FormEvent<HTMLFormElement>) {
  event.preventDefault(); setBusy(true); setError('');
  try {
   const result = signup
    ? await supabase.auth.signUp({ email: email.trim(), password, options: { emailRedirectTo: window.location.origin } })
    : await supabase.auth.signInWithPassword({ email: email.trim(), password });
   if (result.error) { setError(result.error.message); return; }
   if (postSignupDestination(Boolean(result.data.session))) await navigate({ to: '/app', replace: true });
   else setConfirmed(true);
  } catch { setError('Unable to connect. Please try again.'); }
  finally { setBusy(false); }
 }
 return <><SiteHeader /><main className="auth-main"><div className="auth-panel enter">
 <span className="feature-icon"><Plane size={22} /></span>
 <p className="section-label">YOUR NEXT TRIP STARTS HERE</p>
 <h1>{signup ? 'Create your account' : 'Welcome back'}<br /><span className="text-muted-foreground text-xl">{signup ? '建立帳號' : '登入你的帳號'}</span></h1>
 <p className="auth-intro">{signup ? 'A better fare is worth waiting for. 讓下一趟旅行，更靠近你的預算。' : 'Good things come to those who wait. 下一趟旅行，從這裡開始。'}</p>
 {confirmed ? <p role="status" className="auth-intro">Check your email to confirm your account, then sign in. 請確認信箱中的驗證信後登入。</p> : <form className="auth-form" onSubmit={submit}>
 <div><label htmlFor="email">Email / 電子郵件</label><input className="auth-input" id="email" type="email" placeholder="you@example.com" autoComplete="email" required value={email} onChange={e => setEmail(e.target.value)} /></div>
 <div><label htmlFor="password">Password / 密碼</label><div className="password-field"><input className="auth-input" id="password" type={showPassword ? 'text' : 'password'} placeholder={signup ? 'At least 6 characters' : 'Enter your password'} minLength={signup ? 6 : undefined} autoComplete={signup ? 'new-password' : 'current-password'} required value={password} onChange={e => setPassword(e.target.value)} /><Button type="button" variant="ghost" size="icon" className="password-toggle" aria-label={showPassword ? 'Hide password' : 'Show password'} title={showPassword ? 'Hide password' : 'Show password'} onClick={() => setShowPassword(!showPassword)}>{showPassword ? <EyeOff /> : <Eye />}</Button></div></div>
 {error && <p role="alert" className="auth-error">{error}</p>}
 <Button className="hero-button w-full" disabled={busy} type="submit">{busy ? 'Please wait…' : signup ? 'Sign Up / 註冊' : 'Sign In / 登入'}<ArrowRight /></Button>
 </form>}
 <p className="auth-switch">{signup ? 'Already have an account?' : 'New here?'}<Link to={signup ? '/auth' : '/signup'}>{signup ? 'Sign in / 登入' : 'Sign up / 註冊'}<span aria-hidden="true"> ↗</span></Link></p>
 </div></main><SiteFooter /></>;
}
