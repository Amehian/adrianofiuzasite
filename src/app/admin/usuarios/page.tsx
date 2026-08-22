'use client';

import { useState, useEffect, useCallback } from 'react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog';
import { Plus, Trash2, Edit, Loader2 } from 'lucide-react';
import { toast } from 'sonner';

interface UserItem {
  id: string;
  username: string;
  role: 'master' | 'editor' | 'viewer';
  createdAt: string;
}

const roleColors: Record<string, string> = {
  master: 'bg-[#ff8608]/15 text-[#ff8608] border-[#ff8608]/20',
  editor: 'bg-blue-500/15 text-blue-400 border-blue-500/20',
  viewer: 'bg-gray-500/15 text-gray-400 border-gray-500/20',
};

const roleLabels: Record<string, string> = {
  master: 'Master',
  editor: 'Editor',
  viewer: 'Visualizador',
};

const emptyForm = {
  username: '',
  password: '',
  role: 'editor' as 'master' | 'editor' | 'viewer',
};

export default function UsuariosPage() {
  const [users, setUsers] = useState<UserItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [currentUsername, setCurrentUsername] = useState('');
  const [currentRole, setCurrentRole] = useState('');
  const [isMaster, setIsMaster] = useState(false);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<UserItem | null>(null);
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState<string | null>(null);

  const loadCurrentUser = useCallback(async () => {
    try {
      const res = await fetch('/api/admin/auth/verify');
      if (res.ok) {
        const data = await res.json();
        setCurrentUsername(data.username || '');
      }
    } catch {
      // ignore
    }
  }, []);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/admin/users');
      const data = await res.json();
      setUsers(data.users || []);
      // Determine if current user is master
      const me = (data.users || []).find((u: UserItem) => u.username === currentUsername);
      if (me) {
        setCurrentRole(me.role);
        setIsMaster(me.role === 'master');
      }
    } catch {
      toast.error('Erro ao carregar usuários');
    } finally {
      setLoading(false);
    }
  }, [currentUsername]);

  useEffect(() => {
    loadCurrentUser();
  }, [loadCurrentUser]);

  useEffect(() => {
    if (currentUsername) load();
  }, [currentUsername, load]);

  function openNew() {
    setEditingItem(null);
    setForm(emptyForm);
    setDialogOpen(true);
  }

  function openEdit(item: UserItem) {
    setEditingItem(item);
    setForm({
      username: item.username,
      password: '',
      role: item.role,
    });
    setDialogOpen(true);
  }

  async function handleSave() {
    setSaving(true);
    try {
      const method = editingItem ? 'PUT' : 'POST';
      const body = editingItem
        ? { id: editingItem.id, username: form.username, role: form.role, ...(form.password ? { password: form.password } : {}) }
        : form;
      const res = await fetch('/api/admin/users', {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });
      if (res.ok) {
        toast.success(editingItem ? 'Usuário atualizado!' : 'Usuário criado!');
        setDialogOpen(false);
        load();
      } else {
        const data = await res.json();
        toast.error(data.error || 'Erro ao salvar');
      }
    } catch {
      toast.error('Erro de conexão');
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(id: string) {
    if (!confirm('Remover este usuário?')) return;
    setDeleting(id);
    try {
      const res = await fetch('/api/admin/users', {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id }),
      });
      if (res.ok) {
        toast.success('Usuário removido!');
        load();
      } else {
        const data = await res.json();
        toast.error(data.error || 'Erro ao remover');
      }
    } catch {
      toast.error('Erro de conexão');
    } finally {
      setDeleting(null);
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="w-8 h-8 animate-spin text-[#ff8608]" />
      </div>
    );
  }

  return (
    <div className="space-y-6 font-[family-name:var(--font-montserrat)]">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-white font-[family-name:var(--font-anton)] tracking-wide">
            USUÁRIOS
          </h2>
          <p className="text-gray-400 text-sm">Gerencie os usuários do painel admin</p>
          {currentRole && (
            <div className="mt-2">
              <Badge variant="secondary" className={roleColors[currentRole] || ''}>
                Seu papel: {roleLabels[currentRole] || currentRole}
              </Badge>
            </div>
          )}
        </div>
        {isMaster && (
          <Button size="sm" onClick={openNew} className="bg-[#ff8608] hover:bg-[#e67600] text-white">
            <Plus className="w-4 h-4 mr-1" /> Novo Usuário
          </Button>
        )}
      </div>

      {/* Table */}
      {users.length === 0 ? (
        <p className="text-center text-gray-500 py-12">Nenhum item ainda</p>
      ) : (
        <div className="rounded-xl bg-[#111] border border-[#ff8608]/10 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-gray-800">
                  <th className="text-left p-3 font-medium text-gray-400">Usuário</th>
                  <th className="text-left p-3 font-medium text-gray-400">Papel</th>
                  <th className="text-left p-3 font-medium text-gray-400">Criado em</th>
                  {isMaster && <th className="text-right p-3 font-medium text-gray-400">Ações</th>}
                </tr>
              </thead>
              <tbody>
                {users.map((user) => (
                  <tr
                    key={user.id}
                    className="border-b border-gray-800/50 last:border-0 hover:bg-white/5 transition-colors"
                  >
                    <td className="p-3">
                      <div className="flex items-center gap-2">
                        <span className="font-medium text-white">{user.username}</span>
                        {user.username === currentUsername && (
                          <span className="text-[10px] text-gray-500 bg-white/5 px-1.5 py-0.5 rounded">você</span>
                        )}
                      </div>
                    </td>
                    <td className="p-3">
                      <Badge variant="secondary" className={`text-xs ${roleColors[user.role] || ''}`}>
                        {roleLabels[user.role] || user.role}
                      </Badge>
                    </td>
                    <td className="p-3 text-gray-500">
                      {new Date(user.createdAt).toLocaleDateString('pt-BR')}
                    </td>
                    {isMaster && (
                      <td className="p-3">
                        <div className="flex justify-end gap-1">
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-8 w-8 text-gray-400 hover:text-white hover:bg-white/10"
                            onClick={() => openEdit(user)}
                          >
                            <Edit className="w-4 h-4" />
                          </Button>
                          {user.username !== currentUsername && (
                            <Button
                              variant="ghost"
                              size="icon"
                              className="h-8 w-8 text-red-400 hover:text-red-300 hover:bg-red-500/10"
                              onClick={() => handleDelete(user.id)}
                              disabled={deleting === user.id}
                            >
                              {deleting === user.id ? <Loader2 className="w-4 h-4 animate-spin" /> : <Trash2 className="w-4 h-4" />}
                            </Button>
                          )}
                        </div>
                      </td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Dialog */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="bg-[#1a1a1a] border-gray-700 text-white max-w-lg">
          <DialogHeader>
            <DialogTitle className="text-white">
              {editingItem ? 'Editar Usuário' : 'Novo Usuário'}
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <div className="space-y-1">
              <Label className="text-sm font-medium text-gray-300">Username</Label>
              <Input
                value={form.username}
                onChange={(e) => setForm({ ...form, username: e.target.value })}
                placeholder="nome_de_usuario"
                className="bg-[#111] border-gray-700 text-white placeholder:text-gray-500 focus:border-[#ff8608]"
              />
            </div>
            <div className="space-y-1">
              <Label className="text-sm font-medium text-gray-300">
                Senha{editingItem ? ' (deixe em branco para manter a atual)' : ''}
              </Label>
              <Input
                type="password"
                value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
                placeholder={editingItem ? '••••••••' : 'Senha segura'}
                className="bg-[#111] border-gray-700 text-white placeholder:text-gray-500 focus:border-[#ff8608]"
              />
            </div>
            <div className="space-y-1">
              <Label className="text-sm font-medium text-gray-300">Papel</Label>
              <select
                value={form.role}
                onChange={(e) => setForm({ ...form, role: e.target.value as UserItem['role'] })}
                className="w-full border border-gray-700 rounded-md px-3 py-2 text-sm bg-[#111] text-white focus:border-[#ff8608] focus:outline-none"
              >
                <option value="master" className="bg-[#111]">Master</option>
                <option value="editor" className="bg-[#111]">Editor</option>
                <option value="viewer" className="bg-[#111]">Visualizador</option>
              </select>
            </div>
          </div>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setDialogOpen(false)}
              className="border-gray-700 bg-white/5 text-gray-300 hover:bg-white/10 hover:text-white"
            >
              Cancelar
            </Button>
            <Button
              onClick={handleSave}
              disabled={saving}
              className="bg-[#ff8608] hover:bg-[#e67600] text-white"
            >
              {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : null}
              {editingItem ? 'Atualizar' : 'Criar'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
