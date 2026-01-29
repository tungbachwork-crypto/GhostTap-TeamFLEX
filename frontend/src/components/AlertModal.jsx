/**
 * AlertModal Component
 * Threat warning modal with pulse animation
 */

import { useEffect } from 'react';
import { AlertTriangle, X, MapPin, Clock, Gauge, CreditCard } from 'lucide-react';

export default function AlertModal({
    isOpen,
    onClose,
    alert = null
}) {
    // Close on Escape key
    useEffect(() => {
        const handleEsc = (e) => {
            if (e.key === 'Escape') onClose();
        };
        if (isOpen) {
            window.addEventListener('keydown', handleEsc);
            return () => window.removeEventListener('keydown', handleEsc);
        }
    }, [isOpen, onClose]);

    // Prevent body scroll when modal is open
    useEffect(() => {
        if (isOpen) {
            document.body.style.overflow = 'hidden';
        } else {
            document.body.style.overflow = 'unset';
        }
        return () => {
            document.body.style.overflow = 'unset';
        };
    }, [isOpen]);

    if (!isOpen) return null;

    const defaultAlert = {
        transactionId: 'TXN_20260129_001',
        cardId: 'CARD_***1234',
        riskLevel: 'critical',
        velocityKmh: 8500,
        distanceKm: 850,
        timeDeltaSeconds: 360,
        message: 'Impossible velocity detected. Potential NFC relay attack.',
        timestamp: new Date().toISOString(),
        location: {
            from: 'Bangkok, Thailand',
            to: 'Singapore',
        }
    };

    const data = alert || defaultAlert;

    return (
        <div
            className="fixed inset-0 z-50 flex items-center justify-center p-4"
            onClick={onClose}
        >
            {/* Backdrop */}
            <div className="absolute inset-0 bg-black/70 backdrop-blur-sm animate-fade-in" />

            {/* Modal */}
            <div
                className="relative w-full max-w-lg bg-primary-surface border-2 border-status-threat rounded-2xl shadow-glow-red overflow-hidden animate-slide-up threat-indicator"
                onClick={(e) => e.stopPropagation()}
            >
                {/* Red pulsing header */}
                <div className="bg-gradient-to-r from-status-threat to-red-800 p-4">
                    <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                            <div className="p-2 bg-white/20 rounded-lg">
                                <AlertTriangle className="w-6 h-6 text-white" />
                            </div>
                            <div>
                                <h2 className="text-white font-bold text-lg">
                                    ⚠️ THREAT DETECTED
                                </h2>
                                <p className="text-white/80 text-sm">
                                    NFC Relay Attack Suspected
                                </p>
                            </div>
                        </div>
                        <button
                            onClick={onClose}
                            className="p-2 hover:bg-white/20 rounded-lg transition-colors"
                        >
                            <X className="w-5 h-5 text-white" />
                        </button>
                    </div>
                </div>

                {/* Content */}
                <div className="p-6 space-y-4">
                    {/* Risk Level Badge */}
                    <div className="flex items-center justify-between">
                        <span className="text-text-secondary text-sm">Risk Level</span>
                        <span className="px-3 py-1 bg-status-threat/20 text-status-threat border border-status-threat/30 rounded-full text-sm font-bold uppercase">
                            {data.riskLevel}
                        </span>
                    </div>

                    {/* Message */}
                    <div className="p-4 bg-primary-bg rounded-xl border border-white/10">
                        <p className="text-text-primary">{data.message}</p>
                    </div>

                    {/* Details Grid */}
                    <div className="grid grid-cols-2 gap-4">
                        <div className="p-3 bg-primary-bg rounded-xl">
                            <div className="flex items-center gap-2 text-text-secondary text-sm mb-1">
                                <CreditCard className="w-4 h-4" />
                                Card ID
                            </div>
                            <div className="text-text-primary font-mono">{data.cardId}</div>
                        </div>

                        <div className="p-3 bg-primary-bg rounded-xl">
                            <div className="flex items-center gap-2 text-text-secondary text-sm mb-1">
                                <Gauge className="w-4 h-4" />
                                Velocity
                            </div>
                            <div className="text-status-threat font-bold">
                                {data.velocityKmh?.toLocaleString()} km/h
                            </div>
                        </div>

                        <div className="p-3 bg-primary-bg rounded-xl">
                            <div className="flex items-center gap-2 text-text-secondary text-sm mb-1">
                                <MapPin className="w-4 h-4" />
                                Distance
                            </div>
                            <div className="text-text-primary">{data.distanceKm} km</div>
                        </div>

                        <div className="p-3 bg-primary-bg rounded-xl">
                            <div className="flex items-center gap-2 text-text-secondary text-sm mb-1">
                                <Clock className="w-4 h-4" />
                                Time Delta
                            </div>
                            <div className="text-text-primary">{data.timeDeltaSeconds}s</div>
                        </div>
                    </div>

                    {/* Location Path */}
                    {data.location && (
                        <div className="p-4 bg-primary-bg rounded-xl border border-status-threat/30">
                            <div className="flex items-center justify-between text-sm">
                                <div>
                                    <div className="text-text-secondary">From</div>
                                    <div className="text-text-primary">{data.location.from}</div>
                                </div>
                                <div className="text-status-threat">→</div>
                                <div className="text-right">
                                    <div className="text-text-secondary">To</div>
                                    <div className="text-text-primary">{data.location.to}</div>
                                </div>
                            </div>
                        </div>
                    )}

                    {/* Action Buttons */}
                    <div className="flex gap-3 pt-2">
                        <button
                            onClick={onClose}
                            className="flex-1 py-3 px-4 bg-primary-hover text-text-primary rounded-xl font-medium hover:bg-primary-hover/80 transition-colors"
                        >
                            Dismiss
                        </button>
                        <button
                            className="flex-1 py-3 px-4 bg-status-threat text-white rounded-xl font-medium hover:bg-status-threat/80 transition-colors"
                        >
                            Block Card
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
}
