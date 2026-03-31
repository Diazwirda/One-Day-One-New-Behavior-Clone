import React, { useEffect, useState } from 'react';
import { Avatar, IconMore, storageUrl } from '../shared/core';
import RoomSettingsModal from '../components/rooms/RoomSettingsModal';
import RoomDeleteConfirmModal from '../components/rooms/RoomDeleteConfirmModal';

function RoomHubPage({ api, user, rooms, roomsLoading, activeRoom, onRoomSelected, onRoomsChange, onReloadRooms, onToast }) {
    const [savingSettings, setSavingSettings] = useState(false);
    const [settingsRoom, setSettingsRoom] = useState(null);
    const [roomMenuOpenId, setRoomMenuOpenId] = useState(null);
    const [deleteRoomTarget, setDeleteRoomTarget] = useState(null);
    const [deletingRoom, setDeletingRoom] = useState(false);
    const [settingsForm, setSettingsForm] = useState({
        name: '',
        description: '',
        photo: null,
        photoPreview: '',
        remove_photo: false,
        invite_code_type: 'generated',
        invite_code_enabled: true,
        invite_code: '',
    });

    useEffect(() => {
        if (!settingsRoom) {
            setSettingsForm({
                name: '',
                description: '',
                photo: null,
                photoPreview: '',
                remove_photo: false,
                invite_code_type: 'generated',
                invite_code_enabled: true,
                invite_code: '',
            });
            return;
        }

        setSettingsForm({
            name: settingsRoom.name || '',
            description: settingsRoom.description || '',
            photo: null,
            photoPreview: settingsRoom.photo ? storageUrl(settingsRoom.photo) : '',
            remove_photo: false,
            invite_code_type: settingsRoom.invite_code_type || 'generated',
            invite_code_enabled: Boolean(settingsRoom.invite_code_enabled),
            invite_code: settingsRoom.invite_code || '',
        });
    }, [settingsRoom]);

    useEffect(() => {
        return () => {
            if (settingsForm.photoPreview?.startsWith('blob:')) {
                URL.revokeObjectURL(settingsForm.photoPreview);
            }
        };
    }, [settingsForm.photoPreview]);

    useEffect(() => {
        if (!roomMenuOpenId) return undefined;

        const handlePointerDown = (event) => {
            if (event.target instanceof Element && event.target.closest('.room-card-menu')) {
                return;
            }
            setRoomMenuOpenId(null);
        };
        const onKeyDown = (event) => {
            if (event.key === 'Escape') setRoomMenuOpenId(null);
        };

        document.addEventListener('mousedown', handlePointerDown);
        document.addEventListener('touchstart', handlePointerDown);
        document.addEventListener('keydown', onKeyDown);

        return () => {
            document.removeEventListener('mousedown', handlePointerDown);
            document.removeEventListener('touchstart', handlePointerDown);
            document.removeEventListener('keydown', onKeyDown);
        };
    }, [roomMenuOpenId]);

    const submitSettings = async (event, extraPayload = {}) => {
        event?.preventDefault?.();
        if (!settingsRoom || savingSettings) return;

        setSavingSettings(true);
        try {
            const payload = new FormData();
            payload.append('name', settingsForm.name.trim());
            payload.append('description', settingsForm.description.trim() || '');
            payload.append('invite_code_enabled', settingsForm.invite_code_enabled ? '1' : '0');
            payload.append('invite_code_type', settingsForm.invite_code_type);
            payload.append('invite_code', settingsForm.invite_code_type === 'manual' ? settingsForm.invite_code.trim() : '');
            if (settingsForm.photo) {
                payload.append('photo', settingsForm.photo);
            }
            if (settingsForm.remove_photo) {
                payload.append('remove_photo', '1');
            }
            if (extraPayload.regenerate_invite_code) {
                payload.append('regenerate_invite_code', '1');
            }

            await api.post(`/rooms/${settingsRoom.id}?_method=PATCH`, payload, {
                headers: { 'Content-Type': 'multipart/form-data' },
            });

            const updatedRooms = await onReloadRooms?.(settingsRoom.id);
            onRoomsChange?.(updatedRooms, settingsRoom.id);
            onToast?.(extraPayload.regenerate_invite_code ? 'Kode undangan berhasil diganti' : 'Pengaturan room berhasil disimpan');
            const refreshedRoom = Array.isArray(updatedRooms)
                ? updatedRooms.find((room) => room.id === settingsRoom.id) || null
                : null;

            if (extraPayload.regenerate_invite_code && refreshedRoom) {
                setSettingsRoom(refreshedRoom);
            } else if (!extraPayload.regenerate_invite_code) {
                setSettingsRoom(null);
            }
            if (!extraPayload.regenerate_invite_code) {
                setRoomMenuOpenId(null);
            }
        } catch (error) {
            onToast?.(error?.response?.data?.message || 'Gagal menyimpan pengaturan room', 'error');
        } finally {
            setSavingSettings(false);
        }
    };

    const closeDeleteModal = () => {
        if (deletingRoom) return;
        setDeleteRoomTarget(null);
    };

    const confirmDeleteRoom = async () => {
        if (!deleteRoomTarget || deletingRoom) return;

        setDeletingRoom(true);
        try {
            await api.delete(`/rooms/${deleteRoomTarget.id}`);
            onToast?.('Room berhasil dihapus');
            const preferredRoomId = activeRoom?.id === deleteRoomTarget.id ? null : activeRoom?.id || null;
            const updatedRooms = await onReloadRooms?.(preferredRoomId);
            onRoomsChange?.(updatedRooms, preferredRoomId);
            setDeleteRoomTarget(null);
        } catch (error) {
            onToast?.(error?.response?.data?.message || 'Gagal menghapus room', 'error');
        } finally {
            setDeletingRoom(false);
        }
    };

    const roomFallbackPalette = ['#82EDA6', '#ABF0F9', '#F9C9DB'];
    const getRoomFallbackColor = (room) => {
        const key = String(room?.id ?? room?.name ?? '0');
        let hash = 0;
        for (let i = 0; i < key.length; i += 1) {
            hash = (hash * 31 + key.charCodeAt(i)) % roomFallbackPalette.length;
        }
        return roomFallbackPalette[hash];
    };

    return (
        <div className="page-grid">
            <div className="room-hero-card">
                <div>
                    <h2 className="admin-hero-title">Pilih ruang Ruangan yang ingin Anda masuki</h2>
                    <p className="admin-hero-desc">
                        Gunakan tombol plus di navbar untuk gabung room atau membuat room baru. Setelah masuk,
                        Anda bisa langsung berpindah ke modul 1D1NB di room tersebut.
                    </p>
                </div>
            </div>

            <div className="card">
                <div className="card-header">
                    <h3 className="card-title">🗂️ Room Saya</h3>
                    <span className="tag">{rooms.length}</span>
                </div>
                <div className={`room-card-grid ${rooms.length === 1 ? 'single-room' : ''}`}>
                    {roomsLoading && [1, 2, 3].map((n) => <div key={n} className="skeleton h64" />)}
                    {!roomsLoading && rooms.map((room) => (
                        <div key={room.id} className={`room-card ${activeRoom?.id === room.id ? 'active' : ''}`}>
                            <div className="room-card-cover">
                                {room.photo ? (
                                    <img src={storageUrl(room.photo)} alt={room.name} className="room-card-cover-img" />
                                ) : (
                                    <div
                                        className="room-card-cover-fallback"
                                        style={{
                                            background: getRoomFallbackColor(room),
                                            color: '#ffffff',
                                        }}
                                    >
                                        <span>{room.name?.slice(0, 1)?.toUpperCase() || 'R'}</span>
                                    </div>
                                )}
                                <div className="room-card-cover-overlay" />
                            </div>
                            <div className="room-card-top">
                                <div>
                                    <strong>{room.name}</strong>
                                    <small>{room.description || 'Tanpa keterangan room'}</small>
                                </div>
                                <div className="room-card-actions">
                                    <span className="tag">{room.membership_role}</span>
                                    {room.can_manage && (
                                        <div className="room-card-menu">
                                            <button
                                                type="button"
                                                className="room-card-menu-btn"
                                                aria-label={`Aksi untuk ${room.name}`}
                                                aria-expanded={roomMenuOpenId === room.id}
                                                onClick={(event) => {
                                                    event.stopPropagation();
                                                    setRoomMenuOpenId((prev) => (prev === room.id ? null : room.id));
                                                }}
                                            >
                                                <IconMore />
                                            </button>
                                            {roomMenuOpenId === room.id && (
                                                <div className="room-card-dropdown" onClick={(event) => event.stopPropagation()}>
                                                    <button
                                                        type="button"
                                                        className="room-card-dropdown-item"
                                                        onClick={() => {
                                                            setRoomMenuOpenId(null);
                                                            setSettingsRoom(room);
                                                        }}
                                                    >
                                                        Pengaturan
                                                    </button>
                                                    <button
                                                        type="button"
                                                        className="room-card-dropdown-item"
                                                        onClick={() => {
                                                            setRoomMenuOpenId(null);
                                                            setDeleteRoomTarget(room);
                                                        }}
                                                    >
                                                        Hapus Room
                                                    </button>
                                                </div>
                                            )}
                                        </div>
                                    )}
                                </div>
                            </div>
                            <div className="room-card-meta">
                                <span>Kode: {room.invite_code || '-'}</span>
                                <span>{room.invite_code_enabled ? 'Invite aktif' : 'Invite nonaktif'}</span>
                            </div>
                            <div className="report-actions">
                                <button
                                    type="button"
                                    className={`verify-btn room-action-btn ${activeRoom?.id === room.id ? 'room-action-btn--active' : 'room-action-btn--enter'}`}
                                    onClick={() => onRoomSelected(room)}
                                >
                                    Masuk Room
                                </button>
                            </div>
                        </div>
                    ))}
                    {!roomsLoading && rooms.length === 0 && (
                        <div className="empty-state">
                            <span>🚪</span>
                            <p>Belum ada room. Gabung dengan kode atau buat room baru jika kamu admin.</p>
                        </div>
                    )}
                </div>
            </div>
            <RoomSettingsModal
                open={Boolean(settingsRoom)}
                room={settingsRoom}
                settingsForm={settingsForm}
                savingSettings={savingSettings}
                onClose={() => {
                    if (savingSettings) return;
                    setSettingsRoom(null);
                }}
                onChange={setSettingsForm}
                onSubmit={submitSettings}
            />
            <RoomDeleteConfirmModal
                open={Boolean(deleteRoomTarget)}
                room={deleteRoomTarget}
                deleting={deletingRoom}
                onClose={closeDeleteModal}
                onConfirm={confirmDeleteRoom}
            />
        </div>
    );
}

export default RoomHubPage;
