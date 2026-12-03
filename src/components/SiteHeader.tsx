import { Link, useNavigate } from 'react-router-dom';
import { useQueryClient } from '@tanstack/react-query';
import { Plane, ArrowUpRight, LogOut } from 'lucide-react';
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { useAccount } from './AuthProvider';
import { supabase } from '@/integrations/supabase/client';
export function SiteHeader({ dashboard = false }: { dashboard?: boolean }) {
 const { user, loading } = useAccount();
 const queryClient = useQueryClient();
 const navigate = useNavigate();
 const [busy, setBusy] = useState(false);
 const [error, setError] = useState('');
 async function signOut() {
  setBusy(true); setError('');
  await queryClient.cancelQueries(); queryClient.clear();
  const { error: failure } = await supabase.auth.signOut();
  if (failure) { setError(failure.message); setBusy(false); return; }
  await navigate('/auth', { replace: true }); setBusy(false);
 }
 return <header className="site-header site-width">
  <Link to="/" className="brand"><span className="brand-mark"><Plane size={19} /></span><span>Flight Price Notifier<div className="brand-subtitle">機票降價通知</div></span></Link>
  <div className="flex items-center gap-3">
  {error && <span role="alert" className="auth-error">{error}</span>}
  {user && dashboard ? <Button variant="outline" className="header-action" disabled={busy} onClick={signOut}><LogOut />{busy ? 'Signing out…' : 'Sign Out / 登出'}</Button> : <Button asChild variant="outline" className="header-action"><Link to={user ? '/app' : '/auth'}>{!loading && user ? 'Dashboard / 儀表板' : 'Sign in / 登入'}<ArrowUpRight /></Link></Button>}
  </div>
 </header>;
}
export function SiteFooter() {
 return <footer className="site-footer"><div className="site-width footer-inner"><span>© 2026 Flight Price Notifier</span><span className="footer-tagline"><Plane size={13} /> A little patience. A better fare.</span></div></footer>;
}
