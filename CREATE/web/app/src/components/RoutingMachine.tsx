import { useEffect } from 'react';
import L from 'leaflet';
import 'leaflet-routing-machine';
import 'leaflet-routing-machine/dist/leaflet-routing-machine.css';
import { useMap } from 'react-leaflet';

const RoutingMachine = () => {
  const map = useMap();

  useEffect(() => {
    if (!map) return;

    // @ts-ignore: leaflet-routing-machine types might not be perfectly integrated
    const routingControl = L.Routing.control({
      waypoints: [
        L.latLng(35.6895, 139.6917), // Tokyo
        L.latLng(35.6586, 139.7454)  // Tokyo Tower
      ],
      routeWhileDragging: true,
      show: true,
      addWaypoints: true,
      draggableWaypoints: true,
      fitSelectedRoutes: true,
      showAlternatives: false,
    });

    routingControl.addTo(map);

    return () => {
      map.removeControl(routingControl);
    };
  }, [map]);

  return null;
};

export default RoutingMachine;