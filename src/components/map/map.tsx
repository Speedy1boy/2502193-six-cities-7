import { useRef, useEffect, memo } from 'react';
import { Icon, Marker, layerGroup } from 'leaflet';
import { MarkerIconUrl, MarkerSize } from '../../const';
import useMap from '../../hooks/use-map';
import { City, Offer } from '../../types/offer';
import 'leaflet/dist/leaflet.css';

type MapProps = {
  city: City;
  offers: Offer[];
  selectedPoint: string | null;
  className?: string;
};

const createIcon = (iconUrl: string): Icon =>
  new Icon({
    iconUrl,
    iconSize: [MarkerSize.Width, MarkerSize.Height],
    iconAnchor: [MarkerSize.Width / 2, MarkerSize.Height],
  });

const defaultCustomIcon = createIcon(MarkerIconUrl.Default);
const currentCustomIcon = createIcon(MarkerIconUrl.Current);

function MapComponent({
  city,
  offers,
  selectedPoint,
  className = 'cities__map',
}: MapProps): JSX.Element {
  const mapRef = useRef(null);
  const map = useMap(mapRef, city);

  useEffect(() => {
    if (map) {
      map.setView([city.location.latitude, city.location.longitude], city.location.zoom);
    }
  }, [map, city]);

  useEffect(() => {
    if (map) {
      const markerLayer = layerGroup().addTo(map);

      offers.forEach((offer) => {
        const marker = new Marker({
          lat: offer.location.latitude,
          lng: offer.location.longitude,
        });

        marker
          .setIcon(
            selectedPoint !== null && offer.id === selectedPoint
              ? currentCustomIcon
              : defaultCustomIcon
          )
          .addTo(markerLayer);
      });

      return () => {
        map.removeLayer(markerLayer);
      };
    }
  }, [map, offers, selectedPoint]);

  return <section className={`${className} map`} ref={mapRef}></section>;
}

const Map = memo(MapComponent);

export default Map;
