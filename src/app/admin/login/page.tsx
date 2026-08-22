'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Shield, Eye, EyeOff, Loader2 } from 'lucide-react';

export default function AdminLoginPage() {
  const router = useRouter();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const res = await fetch('/api/admin/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password }),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        // Hard redirect to ensure cookie is sent on next request
        window.location.href = '/admin';
        return;
      } else {
        setError(data.error || 'Credenciais invalidas');
      }
    } catch {
      setError('Erro de conexao');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-[#0a0a0a] flex items-center justify-center p-4 relative overflow-hidden">
      {/* Subtle orange glow */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-[#ff8608]/5 rounded-full blur-[120px] pointer-events-none" />

      <Card className="w-full max-w-md bg-[#111111]/80 backdrop-blur-xl border border-[#ff8608]/20 text-white relative z-10">
        <CardHeader className="text-center space-y-3">
          <div className="mx-auto w-16 h-16 bg-[#ff8608]/10 border border-[#ff8608]/20 rounded-2xl flex items-center justify-center">
            <Shield className="w-8 h-8 text-[#ff8608]" />
          </div>
          <CardTitle className="text-2xl font-bold text-white">Painel Administrativo</CardTitle>
          <div className="flex items-center justify-center gap-2">
            <CardDescription className="text-gray-400">
              Adriano Fiúza{' '}
              <span className="text-[#ff8608] font-semibold">5001</span>{' '}
              — PSOL-DF
            </CardDescription>
          </div>
          {/* 5001 Badge */}
          <div className="flex justify-center">
            <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-bold bg-[#ff8608]/15 text-[#ff8608] border border-[#ff8608]/25">
              5001
            </span>
          </div>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="username" className="text-gray-300">Usuário</Label>
              <Input
                id="username"
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="admin"
                className="bg-[#1a1a1a] border-[#333] text-white placeholder:text-gray-500 focus-visible:ring-[#ff8608]/50 focus-visible:border-[#ff8608]/50"
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="password" className="text-gray-300">Senha</Label>
              <div className="relative">
                <Input
                  id="password"
                  type={showPass ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="bg-[#1a1a1a] border-[#333] text-white placeholder:text-gray-500 pr-10 focus-visible:ring-[#ff8608]/50 focus-visible:border-[#ff8608]/50"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPass(!showPass)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-[#ff8608] transition-colors"
                >
                  {showPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>
            {error && (
              <p className="text-red-400 text-sm text-center bg-red-500/10 rounded-lg p-2">{error}</p>
            )}
            <Button
              type="submit"
              disabled={loading}
              className="w-full bg-gradient-to-r from-[#ff8608] to-[#e67600] hover:from-[#e67600] hover:to-[#cc6a00] text-white font-semibold shadow-lg shadow-[#ff8608]/20 transition-all"
            >
              {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Entrar'}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
