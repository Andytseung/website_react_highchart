import React, { useEffect, useState } from 'react';
import {ECMWFStation,selectModel} from './StationLocation'
import { MapContainer, TileLayer, useMap } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import { brotliDecompress } from 'zlib';

const minimapStyle: React.CSSProperties = {
  width: 300,
  height: 200,
  position: 'relative',
};

const positions = ECMWFStation

interface MapButtonsProps {
  
  positions: typeof positions;
  onLabelSelect: (label: string) => void;
  fontsize: number;
}

const MapButtons: React.FC<MapButtonsProps> = ({ positions, onLabelSelect, fontsize  }) => {
  const map = useMap();
  const [buttonPositions, setButtonPositions] = useState<{ left: number; top: number }[]>([]);

  useEffect(() => {
    const updatePositions = () => {
      const newPositions = positions.map(pos => {
        const point = map.latLngToContainerPoint([pos.lat, pos.lng]);
        return { left: point.x, top: point.y };
      });
      setButtonPositions(newPositions);
    };

    updatePositions();

    map.on('move', updatePositions);
    map.on('zoom', updatePositions);

    return () => {
      map.off('move', updatePositions);
      map.off('zoom', updatePositions);
    };
  }, [map, positions]);

  return (
    <>
      {buttonPositions.map((pos, idx) => {
        const position = positions[idx];
        if (!position) {
          console.warn(`Position at index ${idx} is undefined.`);
          return null; 
        }

        return (
          <button
            key={idx}
            style={{
              position: 'absolute',
              left: pos.left - 15,
              top: pos.top - 15,
              zIndex: 1000,
              width: '25px',
              height: '25px',
              padding: 0,
              cursor: 'pointer',
              backgroundColor: 'rgba(0,0,0,0.3)',
              color: 'black',
              border: 'none',
              borderRadius: 4,
              userSelect: 'none',
              fontSize: fontsize,
              fontStyle : 'bold',
              
            }}
            onClick={() => onLabelSelect(`${position.value}`)}
            title={`Click to select station ${position.label}`}
            type="button"
          >
            {position.label}
          </button>
        );
      })}
    </>
  );
};

interface MiniMapProps {
  model:string
  positions: typeof positions; 
  onLabelSelect: (label: string) => void;
}

const MiniMap: React.FC<MiniMapProps> = ({model,positions, onLabelSelect   }) => {
  const modelPositions = selectModel(model) 
  
  let center,zoom,fontsize;

  if (model === 'ECMWFNEI' ) {
      center = [23.5, 115.5];
      zoom = 5
      fontsize = 12
  }
  else if (model === 'JM25NEI' ) {
      center = [23.5, 115.5];
      zoom = 5
      fontsize = 12
  }
   else {
      center = [22.35, 114.15];
      zoom = 9
      fontsize = 12
  }
  console.log(model)
  return (

    <div style={minimapStyle}>
      <MapContainer
        center={[center[0], center[1]]}
        zoom={zoom}
        style={{ width: '100%', height: '100%' }}
        scrollWheelZoom={false}
        zoomControl={false}
        doubleClickZoom={false}
        dragging={false} // Add this line to disable dragging

      >
        <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
        <MapButtons positions={modelPositions} onLabelSelect={onLabelSelect} fontsize={fontsize} />
      </MapContainer>
    </div>
  );
};

export default MiniMap;
