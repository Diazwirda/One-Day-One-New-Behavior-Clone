import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
    Avatar,
    PAGE_SIZE,
    PaginationControls,
} from '../shared/core';
import StatCard from '../components/common/StatCard';
import SearchableSelect from '../components/spotting/SearchableSelect';
import RuleDeleteConfirmModal from '../components/modals/RuleDeleteConfirmModal';

function AdminPage({ api, onToast }) {
    const [users, setUsers] = useState([]);
    const [usersPage, setUsersPage] = useState(1);
    const [usersLastPage, setUsersLastPage] = useState(1);
    const [usersTotal, setUsersTotal] = useState(0);
    const [usersLoading, setUsersLoading] = useState(true);

    const [rules, setRules] = useState([]);
    const [rulesPage, setRulesPage] = useState(1);
    const [rulesLastPage, setRulesLastPage] = useState(1);
    const [rulesTotal, setRulesTotal] = useState(0);
    const [rulesLoading, setRulesLoading] = useState(true);

    const [deletedRules, setDeletedRules] = useState([]);
    const [deletedRulesPage, setDeletedRulesPage] = useState(1);
    const [deletedRulesLastPage, setDeletedRulesLastPage] = useState(1);
    const [deletedRulesTotal, setDeletedRulesTotal] = useState(0);
    const [deletedRulesLoading, setDeletedRulesLoading] = useState(true);

    const [ruleForm, setRuleForm] = useState({ name: '', description: '', category: 'Internal Behavior' });
    const [editingRuleId, setEditingRuleId] = useState(null);

    const [ruleToDelete, setRuleToDelete] = useState(null);
    const [deletingRule, setDeletingRule] = useState(false);
    const ruleFormRef = useRef(null);
    const ruleNameInputRef = useRef(null);
    const [pointTargetUsers, setPointTargetUsers] = useState([]);
    const [pointTargetLoading, setPointTargetLoading] = useState(true);
    const [manualPointSubmitting, setManualPointSubmitting] = useState(false);
    const [manualPointForm, setManualPointForm] = useState({
        userId: '',
        points: '',
        note: '',
        evidence: null,
        evidencePreview: '',
    });

    /* â”€â”€ Report Download State â”€â”€ */
    const [reportPeriod, setReportPeriod] = useState('monthly');
    const [reportMonth, setReportMonth] = useState(() => new Date().toISOString().slice(0, 7));
    const [reportYear, setReportYear] = useState(() => String(new Date().getFullYear()));
    const [reportSummary, setReportSummary] = useState(null);
    const [reportLoading, setReportLoading] = useState(true);
    const [downloading, setDownloading] = useState(null); // 'excel' | 'pdf' | null

    const loadUsers = (targetPage = usersPage) => {
        setUsersLoading(true);
        return api.get('/admin/users', {
            params: {
                paginate: 1,
                per_page: PAGE_SIZE,
                page: targetPage,
            },
        })
            .then((res) => {
                const payload = res.data || {};
                const items = Array.isArray(payload.data) ? payload.data : [];
                const maxPage = Math.max(1, Number(payload.last_page || 1));

                setUsers(items);
                setUsersLastPage(maxPage);
                setUsersTotal(Number(payload.total || items.length));

                if (targetPage > maxPage) {
                    setUsersPage(maxPage);
                }
            })
            .catch(() => {
                setUsers([]);
                setUsersLastPage(1);
                setUsersTotal(0);
            })
            .finally(() => setUsersLoading(false));
    };

    const loadRules = (targetPage = rulesPage) => {
        setRulesLoading(true);
        return api.get('/rules', {
            params: {
                paginate: 1,
                per_page: PAGE_SIZE,
                page: targetPage,
            },
        })
            .then((res) => {
                const payload = res.data || {};
                const items = Array.isArray(payload.data) ? payload.data : [];
                const maxPage = Math.max(1, Number(payload.last_page || 1));

                setRules(items);
                setRulesLastPage(maxPage);
                setRulesTotal(Number(payload.total || items.length));

                if (targetPage > maxPage) {
                    setRulesPage(maxPage);
                }
            })
            .catch(() => {
                setRules([]);
                setRulesLastPage(1);
                setRulesTotal(0);
            })
            .finally(() => setRulesLoading(false));
    };

    const loadDeletedRules = (targetPage = deletedRulesPage) => {
        setDeletedRulesLoading(true);
        return api.get('/admin/rules/deleted', {
            params: {
                paginate: 1,
                per_page: PAGE_SIZE,
                page: targetPage,
            },
        })
            .then((res) => {
                const payload = res.data || {};
                const items = Array.isArray(payload.data) ? payload.data : [];
                const maxPage = Math.max(1, Number(payload.last_page || 1));

                setDeletedRules(items);
                setDeletedRulesLastPage(maxPage);
                setDeletedRulesTotal(Number(payload.total || items.length));

                if (targetPage > maxPage) {
                    setDeletedRulesPage(maxPage);
                }
            })
            .catch(() => {
                setDeletedRules([]);
                setDeletedRulesLastPage(1);
                setDeletedRulesTotal(0);
            })
            .finally(() => setDeletedRulesLoading(false));
    };

    useEffect(() => {
        loadUsers(usersPage);
    }, [api, usersPage]);

    useEffect(() => {
        let active = true;
        setPointTargetLoading(true);

        api.get('/users')
            .then((res) => {
                if (!active) return;
                const items = Array.isArray(res.data) ? res.data : [];
                setPointTargetUsers(items);

                setManualPointForm((prev) => {
                    if (prev.userId) return prev;
                    return {
                        ...prev,
                        userId: items[0]?.id ? String(items[0].id) : '',
                    };
                });
            })
            .catch(() => {
                if (!active) return;
                setPointTargetUsers([]);
            })
            .finally(() => {
                if (active) setPointTargetLoading(false);
            });

        return () => {
            active = false;
        };
    }, [api]);

    useEffect(() => {
        loadRules(rulesPage);
    }, [api, rulesPage]);

    useEffect(() => {
        loadDeletedRules(deletedRulesPage);
    }, [api, deletedRulesPage]);

    useEffect(() => {
        return () => {
            if (manualPointForm.evidencePreview?.startsWith('blob:')) {
                URL.revokeObjectURL(manualPointForm.evidencePreview);
            }
        };
    }, [manualPointForm.evidencePreview]);

    useEffect(() => {
        if (!editingRuleId) return undefined;

        ruleFormRef.current?.scrollIntoView({
            behavior: 'smooth',
            block: 'start',
        });

        const timer = window.setTimeout(() => {
            ruleNameInputRef.current?.focus();
            ruleNameInputRef.current?.select();
        }, 300);

        return () => window.clearTimeout(timer);
    }, [editingRuleId]);

    const reportParams = useMemo(() => {
        const params = { period: reportPeriod };
        if (reportPeriod === 'monthly') {
            params.month = reportMonth;
        } else {
            params.year = reportYear;
        }

        return params;
    }, [reportMonth, reportPeriod, reportYear]);

    useEffect(() => {
        let active = true;
        setReportLoading(true);

        api.get('/admin/report-summary', { params: reportParams })
            .then((res) => {
                if (!active) return;
                setReportSummary(res.data || null);
            })
            .catch(() => {
                if (!active) return;
                setReportSummary(null);
            })
            .finally(() => {
                if (active) setReportLoading(false);
            });

        return () => {
            active = false;
        };
    }, [api, reportParams]);

    const resetRuleForm = () => {
        setRuleForm({ name: '', description: '', category: 'Internal Behavior' });
        setEditingRuleId(null);
    };

    const normalizeRulePayload = () => {
        const name = ruleForm.name.trim();
        if (!name) return null;

        return {
            name,
            category: ruleForm.category.trim() || null,
            description: ruleForm.description.trim() || null,
        };
    };

    const beginEditRule = (rule) => {
        setEditingRuleId(rule.id);
        setRuleForm({
            name: rule.name || '',
            category: rule.category || '',
            description: rule.description || '',
        });
    };

    const submitRule = async (event) => {
        event.preventDefault();
        const payload = normalizeRulePayload();
        if (!payload) {
            onToast('Nama rule wajib diisi', 'error');
            return;
        }

        try {
            if (editingRuleId) {
                await api.put(`/admin/rules/${editingRuleId}`, payload);
                onToast('Rule berhasil diperbarui');
            } else {
                await api.post('/admin/rules', payload);
                onToast('Rule berhasil ditambahkan');
            }

            resetRuleForm();
            await loadRules(rulesPage);
        } catch (error) {
            onToast(error?.response?.data?.message || (editingRuleId ? 'Gagal memperbarui rule' : 'Gagal menambahkan rule'), 'error');
        }
    };

    const formatDateTime = (value) => {
        if (!value) return '-';
        return new Date(value).toLocaleString('id-ID', {
            year: 'numeric',
            month: 'short',
            day: '2-digit',
            hour: '2-digit',
            minute: '2-digit',
        });
    };

    const deleteRule = (rule) => {
        setRuleToDelete(rule);
    };

    const confirmDeleteRule = async () => {
        if (!ruleToDelete) return;
        setDeletingRule(true);
        try {
            const { data } = await api.delete(`/admin/rules/${ruleToDelete.id}`);
            if (editingRuleId === ruleToDelete.id) {
                resetRuleForm();
            }
            onToast(data?.message || 'Rule dipindahkan ke arsip');
            setRuleToDelete(null);
            await Promise.all([
                loadRules(rulesPage),
                loadDeletedRules(deletedRulesPage),
            ]);
        } catch (error) {
            onToast(error?.response?.data?.message || 'Gagal menghapus rule', 'error');
        } finally {
            setDeletingRule(false);
        }
    };

    const restoreRule = async (ruleId) => {
        try {
            const { data } = await api.patch(`/admin/rules/${ruleId}/restore`);
            onToast(data?.message || 'Rule berhasil dipulihkan');
            await Promise.all([
                loadRules(rulesPage),
                loadDeletedRules(deletedRulesPage),
            ]);
        } catch (error) {
            onToast(error?.response?.data?.message || 'Gagal memulihkan rule', 'error');
        }
    };

    /* â”€â”€ Download Handler â”€â”€ */
    const formatCount = (value) => Number(value || 0).toLocaleString('id-ID');

    const downloadReport = async (format) => {
        if (downloading) return;
        setDownloading(format);

        const endpoint = format === 'excel' ? '/admin/export/excel' : '/admin/export/pdf';
        const ext = format === 'excel' ? 'xlsx' : 'pdf';
        const label = reportPeriod === 'monthly' ? reportMonth : reportYear;

        try {
            const res = await api.get(endpoint, { params: reportParams, responseType: 'blob' });
            const url = URL.createObjectURL(res.data);
            const a = document.createElement('a');
            a.href = url;
            a.download = `laporan-aktivitas-admin-${reportPeriod}-${label}.${ext}`;
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);
            URL.revokeObjectURL(url);
            onToast(`Laporan ${format.toUpperCase()} berhasil didownload`);
        } catch {
            onToast('Gagal mendownload laporan', 'error');
        } finally {
            setDownloading(null);
        }
    };

    const submitManualPoint = async (event) => {
        event.preventDefault();
        if (manualPointSubmitting) return;

        const userId = Number(manualPointForm.userId);
        const points = Number(manualPointForm.points);
        const note = manualPointForm.note.trim();

        if (!userId) {
            onToast('Pilih user dulu', 'error');
            return;
        }

        if (!Number.isInteger(points) || points === 0) {
            onToast('Poin harus angka bulat dan tidak boleh 0', 'error');
            return;
        }

        setManualPointSubmitting(true);
        try {
            const payload = new FormData();
            payload.append('points', String(points));
            if (note) payload.append('note', note);
            if (manualPointForm.evidence) {
                payload.append('evidence', manualPointForm.evidence);
            }

            await api.post(`/admin/users/${userId}/points`, payload, {
                headers: { 'Content-Type': 'multipart/form-data' },
            });

            if (manualPointForm.evidencePreview?.startsWith('blob:')) {
                URL.revokeObjectURL(manualPointForm.evidencePreview);
            }

            setManualPointForm((prev) => ({
                ...prev,
                points: '',
                note: '',
                evidence: null,
                evidencePreview: '',
            }));
            onToast('Poin manual berhasil ditambahkan');
            await loadUsers(usersPage);
        } catch (error) {
            onToast(error?.response?.data?.message || 'Gagal menambahkan poin manual', 'error');
        } finally {
            setManualPointSubmitting(false);
        }
    };

    return (
        <>
        <div className="page-grid">
            <div className="card">
                <div className="card-header">
                    <h3 className="card-title">➕ Input Poin Manual</h3>
                    <span className="tag">Admin Only</span>
                </div>
                <form className="spot-form" onSubmit={submitManualPoint}>
                    <div className="report-filter-row manual-point-row">
                        <div className="field-group">
                            <label>User Tujuan</label>
                            <SearchableSelect
                                value={manualPointForm.userId}
                                onChange={(value) => setManualPointForm({ ...manualPointForm, userId: value })}
                                options={pointTargetUsers.map((u) => ({
                                    value: String(u.id),
                                    label: `${u.name} (${u.department || '-'})`,
                                }))}
                                placeholder={pointTargetLoading ? 'Memuat user...' : 'Pilih user'}
                                searchPlaceholder="Cari user..."
                                emptyText={pointTargetLoading ? 'Memuat data...' : 'User tidak ditemukan.'}
                                disabled={pointTargetLoading || manualPointSubmitting}
                            />
                        </div>
                        <div className="field-group">
                            <label>Jumlah Poin (+/-)</label>
                            <input
                                type="number"
                                value={manualPointForm.points}
                                onChange={(e) => setManualPointForm({ ...manualPointForm, points: e.target.value })}
                                placeholder="Contoh: 5 atau -2"
                                min="-100"
                                max="100"
                                step="1"
                                disabled={manualPointSubmitting}
                            />
                        </div>
                    </div>
                    <div className="field-group">
                        <label>Catatan (opsional)</label>
                        <textarea
                            placeholder="Contoh: Akumulasi poin sebelum aplikasi berjalan"
                            value={manualPointForm.note}
                            onChange={(e) => setManualPointForm({ ...manualPointForm, note: e.target.value })}
                            disabled={manualPointSubmitting}
                        />
                    </div>
                    <div className="field-group">
                        <label>Evidence / Bukti (opsional)</label>
                        <div className="manual-point-evidence-field">
                            {manualPointForm.evidencePreview ? (
                                <div className="manual-point-evidence-preview">
                                    <img src={manualPointForm.evidencePreview} alt="Preview bukti poin manual" />
                                </div>
                            ) : (
                                <div className="manual-point-evidence-empty">
                                    Upload gambar bukti jika diperlukan
                                </div>
                            )}
                            <div className="manual-point-evidence-actions">
                                <label className="room-photo-upload-btn">
                                    Pilih Gambar
                                    <input
                                        type="file"
                                        accept="image/png,image/jpeg,image/jpg,image/webp"
                                        hidden
                                        disabled={manualPointSubmitting}
                                        onChange={(event) => {
                                            const file = event.target.files?.[0] || null;
                                            if (!file) return;
                                            if (!file.type.startsWith('image/')) {
                                                onToast('File bukti harus berupa gambar', 'error');
                                                event.target.value = '';
                                                return;
                                            }

                                            setManualPointForm((prev) => {
                                                if (prev.evidencePreview?.startsWith('blob:')) {
                                                    URL.revokeObjectURL(prev.evidencePreview);
                                                }
                                                return {
                                                    ...prev,
                                                    evidence: file,
                                                    evidencePreview: URL.createObjectURL(file),
                                                };
                                            });
                                            event.target.value = '';
                                        }}
                                    />
                                </label>
                                {manualPointForm.evidencePreview && (
                                    <button
                                        type="button"
                                        className="room-photo-delete-btn"
                                        disabled={manualPointSubmitting}
                                        onClick={() => {
                                            setManualPointForm((prev) => {
                                                if (prev.evidencePreview?.startsWith('blob:')) {
                                                    URL.revokeObjectURL(prev.evidencePreview);
                                                }
                                                return {
                                                    ...prev,
                                                    evidence: null,
                                                    evidencePreview: '',
                                                };
                                            });
                                        }}
                                    >
                                        Hapus Bukti
                                    </button>
                                )}
                            </div>
                            <small className="manual-point-evidence-hint">
                                Format: JPG, JPEG, PNG, atau WEBP. Maksimal 3 MB.
                            </small>
                        </div>
                    </div>
                    <button
                        type="submit"
                        className="primary-btn"
                        disabled={manualPointSubmitting || pointTargetUsers.length === 0}
                    >
                        {manualPointSubmitting ? 'Menyimpan...' : 'Simpan Poin Manual'}
                    </button>
                </form>
            </div>

            {/* User Management */}
            <div className="card">
                <div className="card-header">
                    <h3 className="card-title">👥 Manajemen User</h3>
                    <span className="tag">Total {usersTotal}</span>
                </div>
                <div className="history-list">
                    {usersLoading && [1, 2, 3].map((n) => <div key={n} className="skeleton h64" />)}
                    {!usersLoading && users.map((u) => (
                        <div key={u.id} className="history-item">
                            <div className="between">
                                <div className="user-row">
                                    <Avatar user={u} size={36} />
                                    <div>
                                        <strong>{u.name}</strong>
                                        <small style={{ display: 'block', color: 'var(--muted)' }}>{u.department || '-'} - {u.role}</small>
                                    </div>
                                </div>
                                <span className="point-chip">{u.points} pts</span>
                            </div>
                        </div>
                    ))}
                    {!usersLoading && users.length === 0 && (
                        <div className="empty-state">
                            <span>👥</span>
                            <p>Belum ada data user</p>
                        </div>
                    )}
                </div>
                {!usersLoading && (
                    <PaginationControls
                        page={usersPage}
                        lastPage={usersLastPage}
                        onPageChange={setUsersPage}
                    />
                )}
            </div>

            {/* â”€â”€ Laporan Aktivitas Admin â”€â”€ */}
            <div className="card report-panel">
                <div className="card-header">
                    <h3 className="card-title">📊 Laporan Aktivitas Admin</h3>
                </div>
                <div className="report-body">
                    <p className="report-hint">Laporan menampilkan jumlah spotting tervalidasi dan user baru yang bergabung pada periode yang dipilih.</p>

                    {/* Filter Row */}
                    <div className="report-filter-row">
                        {/* Period Selector */}
                        <div className="field-group">
                            <label>Periode</label>
                            <select value={reportPeriod} onChange={(e) => setReportPeriod(e.target.value)}>
                                <option value="monthly">Bulanan</option>
                                <option value="yearly">Tahunan</option>
                            </select>
                        </div>

                        <div className="field-group">
                            <label>{reportPeriod === 'monthly' ? 'Bulan' : 'Tahun'}</label>
                            {reportPeriod === 'monthly' ? (
                                <input type="month" value={reportMonth} onChange={(e) => setReportMonth(e.target.value)} />
                            ) : (
                                <input
                                    type="number"
                                    value={reportYear}
                                    min="2020"
                                    max="2035"
                                    onChange={(e) => setReportYear(e.target.value)}
                                    placeholder="Contoh: 2026"
                                />
                            )}
                        </div>
                    </div>

                    <div className="report-summary-grid">
                        <StatCard
                            label="Total spotting tervalidasi"
                            value={reportSummary?.summary?.total_spotting ?? 0}
                            emoji="📌"
                            color="blue"
                        />
                        <StatCard
                            label="User baru bergabung"
                            value={reportSummary?.summary?.total_new_users ?? 0}
                            emoji="👥"
                            color="purple"
                        />
                    </div>

                    <div className="report-breakdown">
                        <div className="report-breakdown-header">
                            <strong>Rincian {reportSummary?.period === 'yearly' ? 'per bulan' : 'per tanggal'}</strong>
                            {reportSummary?.label ? <span>{reportSummary.label}</span> : null}
                        </div>
                        {reportLoading && [1, 2, 3].map((item) => (
                            <div key={item} className="skeleton h64" />
                        ))}
                        {!reportLoading && reportSummary?.breakdown?.map((item) => (
                            <div key={item.label} className="report-breakdown-row">
                                <div>
                                    <strong>{item.label}</strong>
                                    <small>{formatCount(item.spotting_count)} spotting</small>
                                </div>
                                <span>{formatCount(item.new_user_count)} user baru</span>
                            </div>
                        ))}
                        {!reportLoading && !reportSummary?.breakdown?.length && (
                            <div className="empty-state">
                                <span>📄</span>
                                <p>Belum ada data pada periode ini.</p>
                            </div>
                        )}
                    </div>

                    {/* Download Buttons */}
                    <div className="report-dl-row">
                        {/* Excel */}
                        <button
                            className="dl-btn dl-btn-excel"
                            onClick={() => downloadReport('excel')}
                            disabled={!!downloading}
                            title="Download sebagai Excel (.xlsx)"
                        >
                            {downloading === 'excel' ? (
                                <span className="btn-spinner" />
                            ) : (
                                <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                                    <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                                    <polyline points="14 2 14 8 20 8" />
                                    <line x1="8" y1="13" x2="16" y2="13" />
                                    <line x1="8" y1="17" x2="16" y2="17" />
                                    <polyline points="10 9 9 9 8 9" />
                                </svg>
                            )}
                            {downloading === 'excel' ? 'Memproses...' : 'Download Excel (.xlsx)'}
                        </button>

                        {/* PDF */}
                        <button
                            className="dl-btn dl-btn-pdf"
                            onClick={() => downloadReport('pdf')}
                            disabled={!!downloading}
                            title="Download sebagai PDF"
                        >
                            {downloading === 'pdf' ? (
                                <span className="btn-spinner" />
                            ) : (
                                <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                                    <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                                    <polyline points="14 2 14 8 20 8" />
                                    <line x1="9" y1="15" x2="15" y2="15" />
                                </svg>
                            )}
                            {downloading === 'pdf' ? 'Memproses...' : 'Download PDF'}
                        </button>
                    </div>

                    <p className="report-note">
                        Catatan: spotting dihitung dari laporan yang sudah <strong>diverifikasi</strong>, sedangkan user baru dihitung dari tanggal bergabung di perusahaan admin saat ini.
                    </p>
                </div>
            </div>

            {/* Rules CRUD */}
            <div className="card">
                <div className="card-header">
                    <h3 className="card-title">📋 Master Rules</h3>
                    <span className="tag">Total {rulesTotal}</span>
                </div>
                <form ref={ruleFormRef} className="spot-form" onSubmit={submitRule}>
                    <div className="field-group">
                        <label>Nama Rule</label>
                        <input ref={ruleNameInputRef} required placeholder="Nama rule" value={ruleForm.name} onChange={(e) => setRuleForm({ ...ruleForm, name: e.target.value })} />
                    </div>
                    <div className="field-group">
                        <label>Kategori</label>
                        <input placeholder="Kategori" value={ruleForm.category} onChange={(e) => setRuleForm({ ...ruleForm, category: e.target.value })} />
                    </div>
                    <div className="field-group">
                        <label>Deskripsi</label>
                        <textarea placeholder="Deskripsi rule" value={ruleForm.description} onChange={(e) => setRuleForm({ ...ruleForm, description: e.target.value })} />
                    </div>
                    <div className="rule-form-actions">
                        <button type="submit" className="primary-btn">
                            {editingRuleId ? 'Simpan Perubahan Rule' : '+ Tambah Rule'}
                        </button>
                        {editingRuleId && (
                            <button
                                type="button"
                                className="rule-cancel-btn"
                                onClick={resetRuleForm}
                            >
                                Batal Edit
                            </button>
                        )}
                    </div>
                    {editingRuleId && (
                        <small className="rule-edit-hint">
                            Mode edit aktif. Simpan perubahan atau klik Batal Edit untuk menambah rule baru.
                        </small>
                    )}
                </form>

                <p className="rule-softdelete-note">
                    Rule yang dihapus tidak langsung hilang dari database dan bisa di-restore dalam 30 hari.
                    Setelah lebih dari 30 hari, rule otomatis dihapus permanen.
                </p>

                <div className="history-list" style={{ marginTop: 8 }}>
                    {rulesLoading && [1, 2, 3].map((n) => <div key={n} className="skeleton h64" />)}
                    {!rulesLoading && rules.map((rule) => (
                        <div key={rule.id} className="history-item">
                            <div className="between">
                                <div className="rule-row-content">
                                    <strong>{rule.name}</strong>
                                    <small className="rule-row-meta">{rule.category || '-'}</small>
                                    <small className="rule-row-meta rule-row-description">{rule.description || '-'}</small>
                                </div>
                                <div className="rule-row-actions">
                                    <button
                                        type="button"
                                        className="edit-btn"
                                        onClick={() => beginEditRule(rule)}
                                        disabled={editingRuleId === rule.id}
                                    >
                                        {editingRuleId === rule.id ? 'Sedang Diedit' : 'Edit'}
                                    </button>
                                    <button
                                        type="button"
                                        className="reject-btn"
                                        onClick={() => deleteRule(rule)}
                                    >
                                        Hapus
                                    </button>
                                </div>
                            </div>
                        </div>
                    ))}
                    {!rulesLoading && rules.length === 0 && (
                        <div className="empty-state">
                            <span>📋</span>
                            <p>Belum ada rule aktif</p>
                        </div>
                    )}
                </div>
                {!rulesLoading && (
                    <PaginationControls
                        page={rulesPage}
                        lastPage={rulesLastPage}
                        onPageChange={setRulesPage}
                    />
                )}
            </div>

            <div className="card">
                <div className="card-header">
                    <h3 className="card-title">♻️ Restore Rules</h3>
                    <span className="tag">{deletedRulesTotal}</span>
                </div>
                <div className="history-list">
                    {deletedRulesLoading && [1, 2, 3].map((n) => <div key={n} className="skeleton h64" />)}
                    {!deletedRulesLoading && deletedRules.map((rule) => (
                        <div key={rule.id} className="history-item">
                            <div className="between">
                                <div>
                                    <strong>{rule.name}</strong>
                                    <small className="deleted-rule-meta">
                                        {rule.category || '-'} - Dihapus {formatDateTime(rule.deleted_at)}
                                    </small>
                                    <small className="deleted-rule-meta">
                                        Sisa waktu restore: {rule.days_left} hari
                                    </small>
                                </div>
                                <button
                                    type="button"
                                    className="verify-btn"
                                    onClick={() => restoreRule(rule.id)}
                                >
                                    Restore
                                </button>
                            </div>
                        </div>
                    ))}
                    {!deletedRulesLoading && deletedRules.length === 0 && (
                        <div className="empty-state">
                            <span>♻️</span>
                            <p>Tidak ada rule terhapus. Data yang lebih dari 30 hari akan hilang otomatis.</p>
                        </div>
                    )}
                </div>
                {!deletedRulesLoading && (
                    <PaginationControls
                        page={deletedRulesPage}
                        lastPage={deletedRulesLastPage}
                        onPageChange={setDeletedRulesPage}
                    />
                )}
            </div>
        </div>

        {/* Rule Delete Confirmation Modal */}
        <RuleDeleteConfirmModal
            open={Boolean(ruleToDelete)}
            rule={ruleToDelete}
            deleting={deletingRule}
            onClose={() => !deletingRule && setRuleToDelete(null)}
            onConfirm={confirmDeleteRule}
        />
    </>
    );
}

export default AdminPage;
