/**
 * Dashboard Page
 * Main overview with stats, map, and recent alerts
 */

import { useState } from 'react';
import {
    Activity,
    AlertTriangle,
    CheckCircle,
    TrendingUp,
    ArrowUpRight,
    ArrowDownRight
} from 'lucide-react';
import LiveMonitor from '../components/LiveMonitor';
import AlertModal from '../components/AlertModal';

// Sample data for demonstration
const sampleTransactions = [
    { id: 1, cardId: 'CARD_001', lat: 13.7563, lng: 100.5018, amount: 1500, riskLevel: 'low', isAnomaly: false },
    { id: 2, cardId: 'CARD_001', lat: 13.8, lng: 100.55, amount: 800, riskLevel: 'low', isAnomaly: false },
    { id: 3, cardId: 'CARD_002', lat: 1.3521, lng: 103.8198, amount: 5000, riskLevel: 'critical', isAnomaly: true, velocityKmh: 8500 },
    { id: 4, cardId: 'CARD_003', lat: 13.72, lng: 100.48, amount: 2500, riskLevel: 'medium', isAnomaly: false },
];

const statsCards = [
    {
        label: 'Total Transactions',
        value: '12,847',
        change: '+12.5%',
        isPositive: true,
        icon: Activity
    },
    {
        label: 'Anomalies Detected',
        value: '23',
        change: '-8.2%',
        isPositive: true,
        icon: AlertTriangle,
        highlight: true
    },
    {
        label: 'Safe Transactions',
        value: '12,824',
        change: '+13.1%',
        isPositive: true,
        icon: CheckCircle
    },
    {
        label: 'Detection Rate',
        value: '99.8%',
        change: '+0.2%',
        isPositive: true,
        icon: TrendingUp
    },
];

export default function Dashboard() {
    const [showAlert, setShowAlert] = useState(false);
    const [selectedAlert, setSelectedAlert] = useState(null);

    const handleAlertClick = (transaction) => {
        if (transaction.isAnomaly) {
            setSelectedAlert({
                transactionId: `TXN_${transaction.id}`,
                cardId: transaction.cardId,
                riskLevel: transaction.riskLevel,
                velocityKmh: transaction.velocityKmh,
                distanceKm: 850,
                timeDeltaSeconds: 360,
                message: 'Impossible velocity detected. Potential NFC relay attack.',
                location: {
                    from: 'Bangkok, Thailand',
                    to: 'Singapore',
                }
            });
            setShowAlert(true);
        }
    };

    return (
        <div className="space-y-6 animate-fade-in">
            {/* Page Header */}
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-bold text-text-primary">Dashboard</h1>
                    <p className="text-text-secondary">Real-time fraud detection overview</p>
                </div>
                <button
                    onClick={() => setShowAlert(true)}
                    className="px-4 py-2 bg-status-threat/20 text-status-threat border border-status-threat/30 rounded-xl hover:bg-status-threat/30 transition-colors flex items-center gap-2"
                >
                    <AlertTriangle className="w-4 h-4" />
                    Test Alert
                </button>
            </div>

            {/* Stats Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {statsCards.map((stat, idx) => (
                    <div
                        key={idx}
                        className={`
              p-5 rounded-xl border transition-all card-hover
              ${stat.highlight
                                ? 'bg-status-threat/10 border-status-threat/30'
                                : 'bg-primary-surface border-white/10'
                            }
            `}
                    >
                        <div className="flex items-start justify-between">
                            <div>
                                <p className="text-text-secondary text-sm">{stat.label}</p>
                                <p className={`text-2xl font-bold mt-1 ${stat.highlight ? 'text-status-threat' : 'text-text-primary'}`}>
                                    {stat.value}
                                </p>
                            </div>
                            <div className={`
                p-2 rounded-lg
                ${stat.highlight ? 'bg-status-threat/20' : 'bg-primary-hover'}
              `}>
                                <stat.icon className={`w-5 h-5 ${stat.highlight ? 'text-status-threat' : 'text-accent-blue'}`} />
                            </div>
                        </div>
                        <div className="flex items-center gap-1 mt-3">
                            {stat.isPositive ? (
                                <ArrowUpRight className="w-4 h-4 text-status-safe" />
                            ) : (
                                <ArrowDownRight className="w-4 h-4 text-status-threat" />
                            )}
                            <span className={`text-sm ${stat.isPositive ? 'text-status-safe' : 'text-status-threat'}`}>
                                {stat.change}
                            </span>
                            <span className="text-text-muted text-sm ml-1">vs last week</span>
                        </div>
                    </div>
                ))}
            </div>

            {/* Main Content Grid */}
            <div className="grid lg:grid-cols-3 gap-6">
                {/* Map Section */}
                <div className="lg:col-span-2 bg-primary-surface rounded-xl border border-white/10 p-4">
                    <h2 className="text-text-primary font-semibold mb-4">Live Transaction Map</h2>
                    <div className="h-[400px] relative">
                        <LiveMonitor transactions={sampleTransactions} />
                    </div>
                </div>

                {/* Recent Alerts */}
                <div className="bg-primary-surface rounded-xl border border-white/10 p-4">
                    <h2 className="text-text-primary font-semibold mb-4">Recent Alerts</h2>
                    <div className="space-y-3">
                        {sampleTransactions
                            .filter(tx => tx.isAnomaly || tx.riskLevel !== 'low')
                            .map(tx => (
                                <button
                                    key={tx.id}
                                    onClick={() => handleAlertClick(tx)}
                                    className="w-full p-3 bg-primary-bg rounded-xl text-left hover:bg-primary-hover transition-colors"
                                >
                                    <div className="flex items-center justify-between mb-2">
                                        <span className="text-text-primary font-medium">{tx.cardId}</span>
                                        <span className={`
                      px-2 py-1 text-xs rounded-full font-medium uppercase
                      ${tx.riskLevel === 'critical' ? 'badge-threat' : ''}
                      ${tx.riskLevel === 'high' ? 'badge-threat' : ''}
                      ${tx.riskLevel === 'medium' ? 'badge-warning' : ''}
                      ${tx.riskLevel === 'low' ? 'badge-safe' : ''}
                    `}>
                                            {tx.riskLevel}
                                        </span>
                                    </div>
                                    <div className="text-text-secondary text-sm">
                                        ${tx.amount.toLocaleString()}
                                        {tx.velocityKmh && (
                                            <span className="text-status-threat ml-2">
                                                • {tx.velocityKmh.toLocaleString()} km/h
                                            </span>
                                        )}
                                    </div>
                                </button>
                            ))}

                        {sampleTransactions.filter(tx => tx.isAnomaly || tx.riskLevel !== 'low').length === 0 && (
                            <div className="text-center py-8 text-text-secondary">
                                <CheckCircle className="w-12 h-12 mx-auto mb-2 text-status-safe" />
                                <p>No alerts at this time</p>
                            </div>
                        )}
                    </div>
                </div>
            </div>

            {/* Alert Modal */}
            <AlertModal
                isOpen={showAlert}
                onClose={() => setShowAlert(false)}
                alert={selectedAlert}
            />
        </div>
    );
}
