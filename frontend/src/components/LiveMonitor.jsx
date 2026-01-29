/**
 * LiveMonitor Component
 * Real-time transaction map visualization using Leaflet
 */

import { useEffect, useRef, useState } from 'react';
import { MapContainer, TileLayer, Marker, Popup, Polyline, useMap } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

// Fix for default marker icons in Leaflet with Webpack/Vite
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
    iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon-2x.png',
    iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon.png',
    shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png',
});

// Custom marker icons for different status
const createCustomIcon = (color) => {
    return L.divIcon({
        className: 'custom-marker',
        html: `
      <div style="
        width: 20px;
        height: 20px;
        background: ${color};
        border-radius: 50%;
        border: 3px solid white;
        box-shadow: 0 0 10px ${color}80;
      "></div>
    `,
        iconSize: [20, 20],
        iconAnchor: [10, 10],
    });
};

const threatIcon = createCustomIcon('#E31A1A');
const safeIcon = createCustomIcon('#01B574');
const warningIcon = createCustomIcon('#FFB547');

// Component to handle map center updates
function MapCenterUpdater({ center }) {
    const map = useMap();
    useEffect(() => {
        if (center) {
            map.setView(center, map.getZoom());
        }
    }, [center, map]);
    return null;
}

export default function LiveMonitor({ transactions = [], center = [13.7563, 100.5018], zoom = 10 }) {
    const [selectedTransaction, setSelectedTransaction] = useState(null);

    // Get icon based on risk level
    const getMarkerIcon = (riskLevel) => {
        switch (riskLevel) {
            case 'critical':
            case 'high':
                return threatIcon;
            case 'warning':
            case 'medium':
                return warningIcon;
            default:
                return safeIcon;
        }
    };

    // Create line connections between transactions
    const getConnections = () => {
        const connections = [];
        const groupedByCard = transactions.reduce((acc, tx) => {
            if (!acc[tx.cardId]) acc[tx.cardId] = [];
            acc[tx.cardId].push(tx);
            return acc;
        }, {});

        Object.values(groupedByCard).forEach(cardTxs => {
            for (let i = 0; i < cardTxs.length - 1; i++) {
                const from = cardTxs[i];
                const to = cardTxs[i + 1];
                const isAnomaly = to.isAnomaly;
                connections.push({
                    positions: [[from.lat, from.lng], [to.lat, to.lng]],
                    color: isAnomaly ? '#E31A1A' : '#01B574',
                    weight: isAnomaly ? 3 : 2,
                    dashArray: isAnomaly ? '10, 5' : null,
                });
            }
        });

        return connections;
    };

    return (
        <div className="w-full h-full rounded-xl overflow-hidden border border-white/10">
            <MapContainer
                center={center}
                zoom={zoom}
                className="w-full h-full"
                style={{ background: '#111C44' }}
            >
                {/* Dark mode map tiles */}
                <TileLayer
                    attribution='&copy; <a href="https://carto.com/">CARTO</a>'
                    url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
                />

                <MapCenterUpdater center={center} />

                {/* Connection lines */}
                {getConnections().map((conn, idx) => (
                    <Polyline
                        key={`line-${idx}`}
                        positions={conn.positions}
                        pathOptions={{
                            color: conn.color,
                            weight: conn.weight,
                            dashArray: conn.dashArray,
                        }}
                    />
                ))}

                {/* Transaction markers */}
                {transactions.map((tx, idx) => (
                    <Marker
                        key={`marker-${tx.id || idx}`}
                        position={[tx.lat, tx.lng]}
                        icon={getMarkerIcon(tx.riskLevel)}
                        eventHandlers={{
                            click: () => setSelectedTransaction(tx),
                        }}
                    >
                        <Popup>
                            <div className="text-sm">
                                <div className="font-semibold mb-1">Transaction #{tx.id}</div>
                                <div>Card: {tx.cardId}</div>
                                <div>Amount: ${tx.amount?.toFixed(2)}</div>
                                <div>Risk: <span className={
                                    tx.riskLevel === 'critical' || tx.riskLevel === 'high'
                                        ? 'text-red-500 font-bold'
                                        : tx.riskLevel === 'medium' || tx.riskLevel === 'warning'
                                            ? 'text-yellow-500'
                                            : 'text-green-500'
                                }>{tx.riskLevel?.toUpperCase()}</span></div>
                                {tx.velocityKmh && (
                                    <div>Velocity: {tx.velocityKmh.toFixed(1)} km/h</div>
                                )}
                            </div>
                        </Popup>
                    </Marker>
                ))}
            </MapContainer>

            {/* No data overlay */}
            {transactions.length === 0 && (
                <div className="absolute inset-0 flex items-center justify-center bg-primary-surface/80 backdrop-blur-sm rounded-xl">
                    <div className="text-center">
                        <div className="text-text-secondary text-lg mb-2">No Transactions</div>
                        <div className="text-text-muted text-sm">Upload data or wait for live feed</div>
                    </div>
                </div>
            )}
        </div>
    );
}
