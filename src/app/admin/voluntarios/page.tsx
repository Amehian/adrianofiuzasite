'use client';

import { useState, useEffect, useCallback } from 'react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Download, Loader2, ChevronLeft, ChevronRight } from 'lucide-react';
import { useAdminTheme } from '@/lib/admin-theme';
import { AdminPageHeader } from '@/components/admin/AdminPageHeader';
import { AdminSearchBar } from '@/components/admin/AdminSearchBar';
import { AdminCard } from '@/components/admin/AdminCard';

interface Volunteer {
  id: string;
  nome: string;
  whatsapp: string;
  ra: string;
  area: string;
  createdAt: string;
}

export default function VoluntariosPage() {
  const { cls } = useAdminTheme();
  const [volunteers, setVolunteers] = useState<Volunteer[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [raFilter, setRaFilter] = useState('');
  const [areaFilter, setAreaFilter] = useState('');
  const [ras, setRas] = useState<{ra: string; count: number}[]>([]);
  const [areas, setAreas] = useState<{area: string; count: number}[]>([]);
  const [loading, setLoading] = useState(true);
  const [statsByRa, setStatsByRa] = useState<{ra: string; count: number}[]>([]);
  const [statsByArea, setStatsByArea] = useState<{area: string; count: number}[]>([]);
  const limit = 20;

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({
        page: String(page),
        limit: String(limit),
        ...(search && { search }),
        ...(raFilter && { ra: raFilter }),
        ...(areaFilter && { area: areaFilter }),
      });
      const res = await fetch(`/api/admin/volunteers?${params}`);
      const data = await res.json();
      setVolunteers(data.volunteers || []);
      setTotal(data.total || 0);
      setStatsByRa(data.stats?.byRA || []);
      setStatsByArea(data.stats?.byArea || []);

      // Load filter options (first page without filters)
      if (ras.length === 0) {
        const allRes = await fetch('/api/admin/volunteers?limit=1000');
        const allData = await allRes.json();
        setRas((allData.stats?.byRA || []).slice(0, 10));
        setAreas((allData.stats?.byArea || []).slice(0, 10));
      }
    } catch {
      // silent
    } finally {
      setLoading(false);
    }
  }, [page, search, raFilter, areaFilter, ras.length]);

  useEffect(() => { load(); }, [load]);

  function exportCSV() {
    const header = 'Nome,WhatsApp,RA,Area,Data\n';
    const rows = volunteers.map((v) =>
      `"${v.nome}","${v.whatsapp}","${v.ra}","${v.area}","${new Date(v.createdAt).toLocaleDateString('pt-BR')}"`
    ).join('\n');
    const blob = new Blob([header + rows], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `voluntarios-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  }

  const totalPages = Math.ceil(total / limit);

  return (
    <div className="space-y-6 font-[family-name:var(--font-montserrat)]">
      <AdminPageHeader
        emoji="🤝"
        title="VOLUNTÁRIOS"
        subtitle={`${total} inscritos no total`}
        action={
          <Button
            variant="outline"
            size="sm"
            onClick={exportCSV}
            className={cls.btnOutline}
          >
            <Download className="w-4 h-4 mr-2" /> Exportar CSV
          </Button>
        }
      />

      {/* Filters */}
      <div className="flex flex-wrap gap-3">
        <div className="relative flex-1 min-w-[200px]">
          <AdminSearchBar
            value={search}
            onChange={(v) => { setSearch(v); setPage(1); }}
            placeholder="Buscar por nome ou WhatsApp..."
          />
        </div>
        <select
          value={raFilter}
          onChange={(e) => { setRaFilter(e.target.value); setPage(1); }}
          className={`border ${cls.border} rounded-md px-3 py-2 text-sm ${cls.card} ${cls.label} focus:border-[#ff8608] focus:outline-none`}
        >
          <option value="" className={cls.card}>Todas as RAs</option>
          {ras.map((r) => (
            <option key={r.ra} value={r.ra} className={cls.card}>{r.ra} ({r.count})</option>
          ))}
        </select>
        <select
          value={areaFilter}
          onChange={(e) => { setAreaFilter(e.target.value); setPage(1); }}
          className={`border ${cls.border} rounded-md px-3 py-2 text-sm ${cls.card} ${cls.label} focus:border-[#ff8608] focus:outline-none`}
        >
          <option value="" className={cls.card}>Todas as Áreas</option>
          {areas.map((a) => (
            <option key={a.area} value={a.area} className={cls.card}>{a.area} ({a.count})</option>
          ))}
        </select>
      </div>

      {/* Table */}
      <AdminCard>
        {loading ? (
          <div className="flex items-center justify-center py-12">
            <Loader2 className="w-6 h-6 animate-spin text-[#ff8608]" />
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className={`border-b ${cls.border}`}>
                  <th className={`text-left p-3 font-medium ${cls.textSecondary}`}>Nome</th>
                  <th className={`text-left p-3 font-medium ${cls.textSecondary}`}>WhatsApp</th>
                  <th className={`text-left p-3 font-medium ${cls.textSecondary}`}>RA</th>
                  <th className={`text-left p-3 font-medium ${cls.textSecondary}`}>Área</th>
                  <th className={`text-left p-3 font-medium ${cls.textSecondary}`}>Data</th>
                </tr>
              </thead>
              <tbody>
                {volunteers.map((v) => (
                  <tr key={v.id} className={`border-b ${cls.border} last:border-0 ${cls.hover} transition-colors`}>
                    <td className={`p-3 font-medium ${cls.text}`}>{v.nome}</td>
                    <td className={`p-3 ${cls.label}`}>{v.whatsapp}</td>
                    <td className="p-3"><Badge variant="secondary" className={`${cls.badge} text-xs`}>{v.ra}</Badge></td>
                    <td className={`p-3 ${cls.label}`}>{v.area}</td>
                    <td className={`p-3 ${cls.textMuted}`}>
                      {new Date(v.createdAt).toLocaleDateString('pt-BR')}
                    </td>
                  </tr>
                ))}
                {volunteers.length === 0 && (
                  <tr><td colSpan={5} className={`p-8 text-center ${cls.emptyText}`}>Nenhum voluntário encontrado</td></tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </AdminCard>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-center gap-2">
          <Button variant="outline" size="sm" disabled={page <= 1} onClick={() => setPage(page - 1)} className={cls.btnOutline}>
            <ChevronLeft className="w-4 h-4" />
          </Button>
          <span className={`text-sm ${cls.textSecondary}`}>Página {page} de {totalPages}</span>
          <Button variant="outline" size="sm" disabled={page >= totalPages} onClick={() => setPage(page + 1)} className={cls.btnOutline}>
            <ChevronRight className="w-4 h-4" />
          </Button>
        </div>
      )}

      {/* Stats sidebar cards */}
      {(statsByRa.length > 0 || statsByArea.length > 0) && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {statsByRa.length > 0 && (
            <AdminCard>
              <div className="p-5 pb-3">
                <h3 className={`text-base font-semibold ${cls.text}`}>Por RA</h3>
              </div>
              <div className="px-5 pb-5 space-y-2">
                {statsByRa.slice(0, 8).map((s) => (
                  <div key={s.ra} className="flex justify-between text-sm">
                    <span className={cls.label}>{s.ra}</span>
                    <Badge variant="secondary" className={`${cls.badge} text-xs`}>{s.count}</Badge>
                  </div>
                ))}
              </div>
            </AdminCard>
          )}
          {statsByArea.length > 0 && (
            <AdminCard>
              <div className="p-5 pb-3">
                <h3 className={`text-base font-semibold ${cls.text}`}>Por Área</h3>
              </div>
              <div className="px-5 pb-5 space-y-2">
                {statsByArea.slice(0, 8).map((s) => (
                  <div key={s.area} className="flex justify-between text-sm">
                    <span className={cls.label}>{s.area}</span>
                    <Badge variant="secondary" className="bg-[#628706]/15 text-[#628706] border-[#628706]/20 text-xs">{s.count}</Badge>
                  </div>
                ))}
              </div>
            </AdminCard>
          )}
        </div>
      )}
    </div>
  );
}
