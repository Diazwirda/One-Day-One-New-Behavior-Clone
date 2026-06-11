import React, { useEffect, useState } from 'react';
import TutorialIllustration from './TutorialIllustration';

/**
 * Step-by-step tutorial modal with Previous / Next / Finish navigation.
 */
function TutorialModal({ open, steps, onFinish }) {
    const [currentIndex, setCurrentIndex] = useState(0);

    // Reset to first step whenever the modal opens
    useEffect(() => {
        if (open) setCurrentIndex(0);
    }, [open]);

    useEffect(() => {
        if (!open) return undefined;

        const handleKeyDown = (e) => {
            if (e.key === 'ArrowRight' || e.key === 'ArrowDown') handleNext();
            if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') handlePrev();
        };

        document.addEventListener('keydown', handleKeyDown);
        return () => document.removeEventListener('keydown', handleKeyDown);
    });

    if (!open || !steps || steps.length === 0) return null;

    const total = steps.length;
    const step = steps[currentIndex];
    const isFirst = currentIndex === 0;
    const isLast = currentIndex === total - 1;

    const handlePrev = () => {
        if (!isFirst) setCurrentIndex((i) => i - 1);
    };

    const handleNext = () => {
        if (!isLast) setCurrentIndex((i) => i + 1);
    };

    return (
        <div
            className="modal-overlay tutorial-overlay"
            role="dialog"
            aria-modal="true"
            aria-labelledby="tutorial-step-title"
        >
            <div
                className="modal-card tutorial-card"
                onClick={(e) => e.stopPropagation()}
            >
                {/* Progress dots */}
                <div className="tutorial-progress-bar" role="list" aria-label="Progress tutorial">
                    {steps.map((s, i) => (
                        <button
                            key={s.id}
                            type="button"
                            role="listitem"
                            className={`tutorial-dot ${i === currentIndex ? 'active' : ''} ${i < currentIndex ? 'done' : ''}`}
                            onClick={() => setCurrentIndex(i)}
                            aria-label={`Langkah ${i + 1} dari ${total}`}
                            aria-current={i === currentIndex ? 'step' : undefined}
                        />
                    ))}
                </div>

                {/* Step counter */}
                <p className="tutorial-step-counter" aria-live="polite">
                    Langkah {currentIndex + 1} dari {total}
                </p>

                {/* Illustration */}
                <TutorialIllustration name={step.illustration} />

                {/* Content */}
                <div className="tutorial-content">
                    <h3 id="tutorial-step-title" className="tutorial-step-title">
                        {step.title}
                    </h3>
                    <p className="tutorial-step-desc">
                        {step.description}
                    </p>
                </div>

                {/* Navigation */}
                <div className="tutorial-nav">
                    <button
                        type="button"
                        className="tutorial-btn tutorial-btn-secondary"
                        onClick={handlePrev}
                        disabled={isFirst}
                        aria-disabled={isFirst}
                    >
                        Sebelumnya
                    </button>

                    {isLast ? (
                        <button
                            type="button"
                            className="tutorial-btn tutorial-btn-primary"
                            onClick={onFinish}
                            autoFocus
                        >
                            Selesai
                        </button>
                    ) : (
                        <button
                            type="button"
                            className="tutorial-btn tutorial-btn-primary"
                            onClick={handleNext}
                            autoFocus={isFirst}
                        >
                            Selanjutnya
                        </button>
                    )}
                </div>
            </div>
        </div>
    );
}

export default TutorialModal;
