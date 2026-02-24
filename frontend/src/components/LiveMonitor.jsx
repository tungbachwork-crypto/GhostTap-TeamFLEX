import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet'
import 'leaflet/dist/leaflet.css'

// TODO: Implement Leaflet Map for real-time transaction monitoring
// TODO: Display transaction markers on map with color coding (green=safe, red=fraud)
// TODO: Add clustering for multiple transactions in same area
// TODO: Show transaction details on marker click
// TODO: Animate new transactions appearing on map

function LiveMonitor() {
    // TODO: Setup state for map center, zoom, and transaction markers
    // const [center, setCenter] = useState([0, 0])
    // const [zoom, setZoom] = useState(2)
    // const [markers, setMarkers] = useState([])

    // TODO: Subscribe to real-time transaction updates
    // useEffect(() => {
    //   // Listen for new transactions and add markers
    // }, [])

    // TODO: Implement marker color based on fraud status
    // const getMarkerColor = (isFraud) => {
    //   return isFraud ? 'red' : 'green'
    // }

    return (
        <div className="bg-slate-800 rounded-lg p-6 border border-slate-700">
            <h2 className="text-xl font-bold mb-4">Live Transaction Monitor</h2>

            {/* TODO: Implement Leaflet Map */}
            <div className="h-96 bg-slate-900 rounded-lg flex items-center justify-center">
                <p className="text-slate-500">
                    TODO: Implement Leaflet Map here
                    <br />
                    <span className="text-sm">
                        Display real-time transactions on world map with markers
                    </span>
                </p>
            </div>

            {/* TODO: Add map legend */}
            {/* <div className="mt-4 flex gap-4">
        <div className="flex items-center gap-2">
          <div className="w-4 h-4 bg-green-500 rounded-full"></div>
          <span className="text-sm">Safe Transaction</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-4 h-4 bg-red-500 rounded-full"></div>
          <span className="text-sm">Fraudulent</span>
        </div>
      </div> */}
        </div>
    )
}

export default LiveMonitor
