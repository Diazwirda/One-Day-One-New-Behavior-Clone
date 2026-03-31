import React, { useEffect, useMemo, useState } from 'react';
import { DEPARTMENTS, MONTH_OPTIONS, PERIODS } from '../shared/core';
import LeaderboardRow from '../components/common/LeaderboardRow';
import UserDetailModal from '../components/modals/UserDetailModal';

function LeaderboardPage({ api }) {
    const [period, setPeriod] = useState('all-time');
    const [department, setDepartment] = useState('all');
    const [scoreSort, setScoreSort] = useState('desc');
    const [rows, setRows] = useState([]);
    const [selectedLeader, setSelectedLeader] = useState(null);
    const [page, setPage] = useState(1);
    const [lastPage, setLastPage] = useState(1);
    const [total, setTotal] = useState(0);
    const [loading, setLoading] = useState(true);
    const [selectedDate, setSelectedDate] = useState(() => new Date().toISOString().slice(0, 10));
    const [selectedMonthPeriod, setSelectedMonthPeriod] = useState(() => new Date().toISOString().slice(0, 7));
    const [selectedMonth, setSelectedMonth] = useState(() => String(new Date().getMonth() + 1));
    const [selectedYear, setSelectedYear] = useState(() => String(new Date().getFullYear()));
    const [selectedWeek, setSelectedWeek] = useState(() => String(Math.min(5, Math.ceil(new Date().getDate() / 7))));

    const yearOptions = useMemo(() => {
        const currentYear = new Date().getFullYear();
        const startYear = currentYear - 5;
        const endYear = currentYear + 1;
        return Array.from({ length: (endYear - startYear) + 1 }, (_, index) => String(startYear + index));
    }, []);

    const weekOptions = useMemo(() => {
        const yearNum = Number(selectedYear);
        const monthNum = Number(selectedMonth);
        const safeYear = Number.isFinite(yearNum) ? yearNum : new Date().getFullYear();
        const safeMonth = Number.isFinite(monthNum) && monthNum >= 1 && monthNum <= 12 ? monthNum : (new Date().getMonth() + 1);
        const daysInMonth = new Date(safeYear, safeMonth, 0).getDate();
        const maxWeek = Math.ceil(daysInMonth / 7);

        return Array.from({ length: maxWeek }, (_, index) => {
            const week = index + 1;
            const start = (week - 1) * 7 + 1;
            const end = Math.min(start + 6, daysInMonth);
            return { value: String(week), label: `Minggu ${week} (${start}-${end})` };
        });
    }, [selectedMonth, selectedYear]);

    useEffect(() => {
        if (period !== 'weekly') return;
        if (weekOptions.some((opt) => opt.value === selectedWeek)) return;
        setSelectedWeek(weekOptions[weekOptions.length - 1]?.value || '1');
    }, [period, selectedWeek, weekOptions]);

    useEffect(() => {
        setPage(1);
    }, [period, department, scoreSort, selectedDate, selectedWeek, selectedMonth, selectedYear, selectedMonthPeriod]);

    useEffect(() => {
        const params = new URLSearchParams({
            period,
            department,
            sort: scoreSort,
            page: String(page),
            per_page: '10',
        });

        if (period === 'daily' && selectedDate) {
            params.set('date', selectedDate);
        }

        if (period === 'weekly') {
            params.set('week', selectedWeek);
            params.set('month', selectedMonth);
            params.set('year', selectedYear);
        }

        if (period === 'monthly' && selectedMonthPeriod) {
            params.set('month', selectedMonthPeriod);
        }

        if (period === 'yearly') {
            params.set('year', selectedYear);
        }

        const query = `/dashboard/leaderboard?${params.toString()}`;
        setLoading(true);
        api.get(query)
            .then((res) => {
                const payload = res.data || {};
                const items = Array.isArray(payload.data) ? payload.data : (Array.isArray(payload) ? payload : []);
                const maxPage = Math.max(1, Number(payload.last_page || 1));

                setRows(items);
                setLastPage(maxPage);
                setTotal(Number(payload.total || items.length));

                if (page > maxPage) {
                    setPage(maxPage);
                }
            })
            .finally(() => setLoading(false));
    }, [api, page, period, department, scoreSort, selectedDate, selectedWeek, selectedMonth, selectedYear, selectedMonthPeriod]);
    const openLeaderDetail = (user, rank) => setSelectedLeader({ ...user, rank });
    const closeLeaderDetail = () => setSelectedLeader(null);

    return (
        <div className="page-grid">
            <div className="card">
                <div className="card-header">
                    <h3 className="card-title">🏆 Leaderboard</h3>
                    <span className="tag">Total {total}</span>
                </div>
                <div className="filter-row leaderboard-filter-row">
                    <select value={period} onChange={(e) => setPeriod(e.target.value)}>
                        {PERIODS.map((opt) => (
                            <option key={opt.id} value={opt.id}>{opt.label}</option>
                        ))}
                    </select>
                    <select value={department} onChange={(e) => setDepartment(e.target.value)}>
                        <option value="all">Semua Departemen</option>
                        {DEPARTMENTS.filter((dep) => dep !== 'all').map((dep) => (
                            <option key={dep} value={dep}>{dep}</option>
                        ))}
                    </select>
                    <select value={scoreSort} onChange={(e) => setScoreSort(e.target.value)}>
                        <option value="desc">Nilai Terbanyak</option>
                        <option value="asc">Nilai Tersedikit</option>
                    </select>
                </div>
                {period === 'daily' && (
                    <div className="leaderboard-time-row single">
                        <input type="date" value={selectedDate} onChange={(e) => setSelectedDate(e.target.value)} />
                    </div>
                )}
                {period === 'monthly' && (
                    <div className="leaderboard-time-row single">
                        <input type="month" value={selectedMonthPeriod} onChange={(e) => setSelectedMonthPeriod(e.target.value)} />
                    </div>
                )}
                {period === 'weekly' && (
                    <div className="leaderboard-time-row weekly">
                        <select value={selectedWeek} onChange={(e) => setSelectedWeek(e.target.value)}>
                            {weekOptions.map((opt) => (
                                <option key={opt.value} value={opt.value}>{opt.label}</option>
                            ))}
                        </select>
                        <select value={selectedMonth} onChange={(e) => setSelectedMonth(e.target.value)}>
                            {MONTH_OPTIONS.map((opt) => (
                                <option key={opt.value} value={opt.value}>{opt.label}</option>
                            ))}
                        </select>
                        <select value={selectedYear} onChange={(e) => setSelectedYear(e.target.value)}>
                            {yearOptions.map((year) => (
                                <option key={year} value={year}>{year}</option>
                            ))}
                        </select>
                    </div>
                )}
                {period === 'yearly' && (
                    <div className="leaderboard-time-row single">
                        <select value={selectedYear} onChange={(e) => setSelectedYear(e.target.value)}>
                            {yearOptions.map((year) => (
                                <option key={year} value={year}>{year}</option>
                            ))}
                        </select>
                    </div>
                )}
                <div className="leaderboard-list">
                    {loading && [1, 2, 3].map((n) => <div key={n} className="skeleton h64" />)}
                    {!loading && rows.map((row, index) => (
                        <LeaderboardRow
                            key={row.id}
                            user={row}
                            rank={row.rank || (((page - 1) * 10) + index + 1)}
                            onClick={openLeaderDetail}
                        />
                    ))}
                    {!loading && rows.length === 0 && (
                        <div className="empty-state">
                            <span>📊</span>
                            <p>Belum ada data untuk filter ini</p>
                        </div>
                    )}
                </div>
                {!loading && lastPage > 1 && (
                    <div className="history-pagination">
                        <button
                            type="button"
                            className="history-page-btn"
                            onClick={() => setPage((prev) => Math.max(prev - 1, 1))}
                            disabled={page === 1}
                            aria-label="Halaman sebelumnya"
                        >
                            {'<'}
                        </button>
                        {Array.from({ length: lastPage }, (_, index) => {
                            const pageNo = index + 1;
                            return (
                                <button
                                    type="button"
                                    key={pageNo}
                                    className={`history-page-btn ${pageNo === page ? 'active' : ''}`}
                                    onClick={() => setPage(pageNo)}
                                >
                                    {pageNo}
                                </button>
                            );
                        })}
                        <button
                            type="button"
                            className="history-page-btn"
                            onClick={() => setPage((prev) => Math.min(prev + 1, lastPage))}
                            disabled={page === lastPage}
                            aria-label="Halaman berikutnya"
                        >
                            {'>'}
                        </button>
                    </div>
                )}
            </div>
            <UserDetailModal
                open={!!selectedLeader}
                user={selectedLeader}
                onClose={closeLeaderDetail}
            />
        </div>
    );
}

/* ————————————————————————————————————————————————————————————
    PROFILE PAGE
———————————————————————————————————————————————————————————— */

export default LeaderboardPage;
