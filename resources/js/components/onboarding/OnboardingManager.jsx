import React, { useCallback, useEffect, useState } from 'react';
import ConfirmTutorialModal from './ConfirmTutorialModal';
import TutorialModal from './TutorialModal';
import { TUTORIALS, TUTORIAL_KEYS } from './tutorialContent';

/**
 * Determines which tutorial page to show based on app state.
 *
 * Rules:
 * - "company" → user is on the room hub (not in a room experience)
 * - "user"    → user is in a room but NOT an admin
 * - "admin"   → user is in a room AND is an admin
 */
function resolvePageKey(inRoomExperience, isAdmin) {
    if (!inRoomExperience) return 'company';
    if (isAdmin) return 'admin';
    return 'user';
}

/**
 * OnboardingManager
 *
 * Sits at the AppShell level and decides when to show confirmation and tutorial modals.
 * Calls `api.post('/tutorial/complete', { key })` to persist status per user.
 *
 * Props:
 *   user             - authenticated user object (must include tutorial status fields)
 *   api              - axios instance from AppShell
 *   inRoomExperience - boolean, whether user is inside a room
 *   isAdmin          - boolean, whether user is admin of current room
 *   onUserUpdate     - callback to update user state in AppShell after status change
 */
function OnboardingManager({ user, api, inRoomExperience, isAdmin, onUserUpdate }) {
    const [phase, setPhase] = useState('idle'); // 'idle' | 'confirm' | 'tutorial'
    const [activeKey, setActiveKey] = useState(null);

    // Determine which tutorial should be shown for the current page
    const evaluateTutorial = useCallback(() => {
        if (!user) return;

        const pageKey = resolvePageKey(inRoomExperience, isAdmin);
        const dbKey = TUTORIAL_KEYS[pageKey];

        // Admin tutorial: only for admins
        if (pageKey === 'admin' && !isAdmin) return;

        // Already completed
        if (user[dbKey]) return;

        setActiveKey(pageKey);
        setPhase('confirm');
    }, [user, inRoomExperience, isAdmin]);

    // Re-evaluate whenever the user navigates between pages
    useEffect(() => {
        // Small delay to avoid showing modal before page transition animation finishes
        const timer = setTimeout(evaluateTutorial, 400);
        return () => clearTimeout(timer);
    }, [evaluateTutorial]);

    const markCompleted = useCallback(
        async (key) => {
            const dbKey = TUTORIAL_KEYS[key];
            try {
                await api.post('/tutorial/complete', { key: dbKey });
                // Optimistically update user state so tutorial doesn't re-trigger
                if (onUserUpdate) {
                    onUserUpdate((prev) => ({ ...prev, [dbKey]: true }));
                }
            } catch {
                // Silent fail — tutorial simply won't show on next page load either
                // because it was already hidden by local state update above
            }
        },
        [api, onUserUpdate],
    );

    const handleConfirm = () => {
        setPhase('tutorial');
    };

    const handleSkip = useCallback(async () => {
        const key = activeKey;
        setPhase('idle');
        setActiveKey(null);
        if (key) await markCompleted(key);
    }, [activeKey, markCompleted]);

    const handleFinish = useCallback(async () => {
        const key = activeKey;
        setPhase('idle');
        setActiveKey(null);
        if (key) await markCompleted(key);
    }, [activeKey, markCompleted]);

    const steps = activeKey ? TUTORIALS[activeKey] : [];

    return (
        <>
            <ConfirmTutorialModal
                open={phase === 'confirm'}
                onConfirm={handleConfirm}
                onSkip={handleSkip}
            />
            <TutorialModal
                open={phase === 'tutorial'}
                steps={steps}
                onFinish={handleFinish}
            />
        </>
    );
}

export default OnboardingManager;
