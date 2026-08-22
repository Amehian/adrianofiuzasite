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
  DialogDescription,
} from '@/components/ui/dialog';
import { Plus, Trash2, Edit, Loader2, Eye, Shield, Clock, MapPin } from 'lucide-react';
import { toast } from 'sonner';
import { useAdminTheme } from '@/lib/admin-theme';

interface UserItem {
  id: string;
  username: string;
  firstName: string;
  lastName: string;
  role: 'master' | 'editor' | 'viewer';
  lastIp: string;
  lastLoginAt: string | null;
  createdAt: string;
}

interface EditLogItem {
  id: string;
  username: string;
  action: string;
  resource: string;
  resourceId: string;
  details: string;
  ip: string;
  createdAt: string;
}

const roleColors: Record<string, string> = {
  master: 'bg-red-500/15 text-red-400 border-red-500/20',
  editor: 'bg-[#ff8608]/15 text-[#ff8608] border-[#ff8608]/20',
  viewer: 'bg-blue-500/15 text-blue-400 border-blue-500/20',
};

const roleLabels: Record<string, string> = {
  master: '👑 Master',
  editor: '✏️ Editor',
  viewer: '👁️ Visualizador',
};

const roleEmojis: Record<string, string> = {
  master: '👑',
  editor: '✏️',
  viewer: '👁️',
};

const actionLabels: Record<string, string> = {
  create: '✅ Criou',
  update: '🔄 Editou',
  delete: '🗑️ Excluiu',
};

const emptyForm = {
  username: '',
  password: '',
  role: 'editor' as 'master' | 'editor' | 'viewer',
  firstName: '',
  lastName: '',
};

export default function UsuariosPage() {
  const { cls } = useAdminTheme();
  const [users, setUsers] = useState<UserItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [currentUsername, setCurrentUsername] = useState('');
  const [currentRole, setCurrentRole] = useState('');
  const [isMaster, setIsMaster] = useState(false);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [logsDialogOpen, setLogsDialogOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<UserItem | null>(null);
  const [logsUser, setLogsUser] = useState<UserItem | null>(null);
  const [editLogs, setEditLogs] = useState<EditLogItem[]>([]);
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
    } catch { /* ignore */ }
  }, []);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/admin/users');
      const data = await res.json();
      setUsers(data.users || []);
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

  useEffect(() => { loadCurrentUser(); }, [loadCurrentUser]);
  useEffect(() => { if (currentUsername) load(); }, [currentUsername, load]);

  async function loadLogs(userId: string) {
    try {
      const res = await fetch(`/api/admin/edit-log?userId=${userId}&limit=50`);
      const data = await res.json();
      setEditLogs(data.logs || []);
    } catch {
      toast.error('Erro ao carregar logs');
    }
  }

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
      firstName: item.firstName || '',
      lastName: item.lastName || '',
    });
    setDialogOpen(true);
  }

  async function openLogs(item: UserItem) {
    setLogsUser(item);
    setLogsDialogOpen(true);
    await loadLogs(item.id);
  }

  function maskIp(ip: string) {
    if (!ip) return '—';
    const parts = ip.split('.');
    if (parts.length === 4) return `${parts[0]}.***.***.${parts[3]}`;
    return ip;
  }

  async function handleSave() {
    setSaving(true);
    try {
      const method = editingItem ? 'PUT' : 'POST';
      const body = editingItem
        ? { id: editingItem.id, username: form.username, role: form.role, firstName: form.firstName, lastName: form.lastName, ...(form.password ? { password: form.password } : {}) }
        : form;
      const res = await fetch('/api/admin/users', {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });
      if (res.ok) {
        toast.success(editingItem ? '✅ Usuário atualizado!' : '✅ Usuário criado!');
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
        toast.success('🗑️ Usuário removido!');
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

  const fullName = (u: UserItem) => [u.firstName, u.lastName].filter(Boolean).join(' ') || '—';

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className={`text-2xl font-bold ${cls.headerTitle}`}>🔐 USUÁRIOS</h2>
          <p className={`${cls.headerSub} text-sm`}>Gerencie os colaboradores do painel</p>
          {currentRole && (
            <div className="mt-2">
              <Badge variant="secondary" className={roleColors[currentRole] || ''}>
                {roleLabels[currentRole] || currentRole}
              </Badge>
            </div>
          )}
        </div>
        {isMaster && (
          <Button size="sm" onClick={openNew} className="bg-[#ff8608] hover:bg-[#e67600] text-white">
            <Plus className="w-4 h-4 mr-1" /> 👤 Novo Usuário
          </Button>
        )}
      </div>

      {users.length === 0 ? (
        <p className={`text-center ${cls.emptyText} py-12`}>🚫 Nenhum usuário cadastrado</p>
      ) : (
        <div className="space-y-3">
          {users.map((user) => (
            <div key={user.id} className={`rounded-xl ${cls.card} border ${cls.cardBorder} overflow-hidden`}>
              <div className="p-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-10 h-10 rounded-full bg-[#ff8608]/10 flex items-center justify-center flex-shrink-0 text-lg">
                      {roleEmojis[user.role] || '👤'}
                    </div>
                    <div className="min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className={`font-semibold ${cls.text}`}>{user.username}</span>
                        {user.username === currentUsername && (
                          <span className={`text-[10px] ${cls.textMuted} ${cls.hover} px-1.5 py-0.5 rounded`}>você</span>
                        )}
                        <Badge variant="secondary" className={`text-[10px] ${roleColors[user.role] || ''}`}>
                          {roleLabels[user.role] || user.role}
                        </Badge>
                      </div>
                      <div className={`text-xs ${cls.textMuted} mt-0.5 space-x-3`}>
                        <span className="inline-flex items-center gap-1"><MapPin className="w-3 h-3" /> IP: {maskIp(user.lastIp)}</span>
                        <span className="inline-flex items-center gap-1"><Shield className="w-3 h-3" /> Login: {user.username}</span>
                        <span className="inline-flex items-center gap-1"><Clock className="w-3 h-3" /> {new Date(user.createdAt).toLocaleDateString('pt-BR')}</span>
                      </div>
                      {fullName(user) !== '—' && (
                        <p className={`text-xs ${cls.textSecondary} mt-0.5`}>🏷️ Nome: {fullName(user)}</p>
                      )}
                    </div>
                  </div>
                  <div className="flex items-center gap-1 shrink-0">
                    <Button variant="ghost" size="sm" className={`h-8 text-xs ${cls.textSecondary} ${cls.hover}`} onClick={() => openLogs(user)}>
                      <Eye className="w-3.5 h-3.5 mr-1" /> 📋 Logs
                    </Button>
                    {isMaster && (
                      <>
                        <Button variant="ghost" size="icon" className={`h-8 w-8 ${cls.textSecondary} ${cls.hover}`} onClick={() => openEdit(user)}>
                          <Edit className="w-4 h-4" />
                        </Button>
                        {user.username !== currentUsername && (
                          <Button variant="ghost" size="icon" className="h-8 w-8 text-red-400 hover:text-red-300 hover:bg-red-500/10" onClick={() => handleDelete(user.id)} disabled={deleting === user.id}>
                            {deleting === user.id ? <Loader2 className="w-4 h-4 animate-spin" /> : <Trash2 className="w-4 h-4" />}
                          </Button>
                        )}
                      </>
                    )}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Create/Edit Dialog */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className={`${cls.dialogBg} border ${cls.dialogBorder} text-white max-w-lg`}>
          <DialogHeader>
            <DialogTitle className={cls.text}>
              {editingItem ? '✏️ Editar Usuário' : '👤 Novo Usuário'}
            </DialogTitle>
            <DialogDescription className={cls.textMuted}>
              {editingItem ? 'Altere os dados do colaborador.' : 'Preencha os dados do novo colaborador.'}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1">
                <Label className={`text-sm font-medium ${cls.label}`}>🏷️ Nome</Label>
                <Input value={form.firstName} onChange={(e) => setForm({ ...form, firstName: e.target.value })} placeholder="Nome" className={cls.input} />
              </div>
              <div className="space-y-1">
                <Label className={`text-sm font-medium ${cls.label}`}>🏷️ Sobrenome</Label>
                <Input value={form.lastName} onChange={(e) => setForm({ ...form, lastName: e.target.value })} placeholder="Sobrenome" className={cls.input} />
              </div>
            </div>
            <div className="space-y-1">
              <Label className={`text-sm font-medium ${cls.label}`}>🔑 Username</Label>
              <Input value={form.username} onChange={(e) => setForm({ ...form, username: e.target.value })} placeholder="nome_de_usuario" className={cls.input} />
            </div>
            <div className="space-y-1">
              <Label className={`text-sm font-medium ${cls.label}`}>🔒 Senha{editingItem ? ' (vazio = manter)' : ''}</Label>
              <Input type="password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} placeholder={editingItem ? '••••••••' : 'Senha segura'} className={cls.input} />
            </div>
            <div className="space-y-1">
              <Label className={`text-sm font-medium ${cls.label}`}>🎭 Papel</Label>
              <select value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value as UserItem['role'] })} className={`w-full border rounded-md px-3 py-2 text-sm ${cls.input}`} style={{borderColor: undefined}}>
                <option value="master">👑 Master</option>
                <option value="editor">✏️ Editor</option>
                <option value="viewer">👁️ Visualizador</option>
              </select>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDialogOpen(false)} className={cls.btnOutline}>❌ Cancelar</Button>
            <Button onClick={handleSave} disabled={saving} className="bg-[#ff8608] hover:bg-[#e67600] text-white">
              {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : null}
              {editingItem ? '💾 Atualizar' : '✨ Criar'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Logs Dialog */}
      <Dialog open={logsDialogOpen} onOpenChange={setLogsDialogOpen}>
        <DialogContent className={`${cls.dialogBg} border ${cls.dialogBorder} text-white max-w-2xl max-h-[80vh] overflow-y-auto`}>
          <DialogHeader>
            <DialogTitle className={cls.text}>📋 Histórico de Edições</DialogTitle>
            <DialogDescription className={cls.textMuted}>
              Atividades de {logsUser ? `@${logsUser.username}` : 'usuário'} no painel
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-2 py-2">
            {editLogs.length === 0 ? (
              <p className={`text-center ${cls.emptyText} py-8`}>📭 Nenhuma atividade registrada</p>
            ) : (
              editLogs.map((log) => {
                let details = '';
                try { details = log.details ? JSON.stringify(JSON.parse(log.details), null, 2) : ''; } catch { details = log.details; }
                return (
                  <div key={log.id} className={`rounded-lg p-3 ${cls.hover} border ${cls.border}`}>
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2 min-w-0">
                        <span className={`text-xs font-medium ${cls.badge} px-1.5 py-0.5 rounded`}>
                          {actionLabels[log.action] || log.action}
                        </span>
                        <span className={`text-xs ${cls.textSecondary}`}>{log.resource}</span>
                      </div>
                      <span className={`text-[10px] ${cls.textMuted} shrink-0 flex items-center gap-1`}>
                        <MapPin className="w-3 h-3" /> {maskIp(log.ip)}
                      </span>
                    </div>
                    {details && details !== '{}' && details !== '""' && (
                      <pre className={`text-[10px] ${cls.textMuted} mt-2 p-2 rounded ${cls.card} border ${cls.border} overflow-x-auto whitespace-pre-wrap`}>{details}</pre>
                    )}
                    <p className={`text-[10px] ${cls.textMuted} mt-1`}>🕐 {new Date(log.createdAt).toLocaleString('pt-BR')}</p>
                  </div>
                );
              })
            )}
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
