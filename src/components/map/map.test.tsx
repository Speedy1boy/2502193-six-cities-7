import { render } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { CITIES } from '../../const';
import { Offer } from '../../types/offer';
import { makeFakeOffer } from '../../utils/mocks';
import MapView from './map';

const mocks = vi.hoisted(() => {
  const layer = { addTo: vi.fn() };
  const markerConstructor = vi.fn();
  const markerSetIcon = vi.fn();
  const markerAddTo = vi.fn();
  const useMap = vi.fn();
  const layerGroup = vi.fn(() => layer);

  class IconMock {
    options: { iconUrl: string };

    constructor(options: { iconUrl: string }) {
      this.options = options;
    }
  }

  class MarkerMock {
    constructor(latLng: unknown) {
      markerConstructor(latLng);
    }

    setIcon(icon: unknown): this {
      markerSetIcon(icon);
      return this;
    }

    addTo(target: unknown): this {
      markerAddTo(target);
      return this;
    }
  }

  return {
    layer,
    markerConstructor,
    markerSetIcon,
    markerAddTo,
    useMap,
    layerGroup,
    IconMock,
    MarkerMock,
  };
});

vi.mock('leaflet', () => ({
  Icon: mocks.IconMock,
  Marker: mocks.MarkerMock,
  layerGroup: mocks.layerGroup,
}));

vi.mock('../../hooks/use-map', () => ({
  default: mocks.useMap,
}));

type MapProps = {
  offers?: Offer[];
  selectedPoint?: string | null;
  className?: string;
};

const mapElement = ({ offers = [], selectedPoint = null, className }: MapProps = {}) => (
  <MapView city={CITIES[0]} offers={offers} selectedPoint={selectedPoint} className={className} />
);

const getIconUrls = (): string[] =>
  mocks.markerSetIcon.mock.calls.map(
    ([icon]) => (icon as { options: { iconUrl: string } }).options.iconUrl
  );

describe('Component: Map', () => {
  const fakeMap = { setView: vi.fn(), removeLayer: vi.fn() };

  beforeEach(() => {
    vi.clearAllMocks();
    mocks.layer.addTo.mockReturnValue(mocks.layer);
    mocks.useMap.mockReturnValue(fakeMap);
  });

  it('should render a section with the default class name', () => {
    const { container } = render(mapElement());

    expect(container.querySelector('section.cities__map.map')).not.toBeNull();
  });

  it('should render a section with the passed class name', () => {
    const { container } = render(mapElement({ className: 'offer__map' }));

    expect(container.querySelector('section.offer__map.map')).not.toBeNull();
  });

  it('should center the map on the city', () => {
    render(mapElement());

    expect(fakeMap.setView).toHaveBeenCalledWith(
      [CITIES[0].location.latitude, CITIES[0].location.longitude],
      CITIES[0].location.zoom
    );
  });

  it('should create a marker with offer coordinates for every offer', () => {
    const offers = [
      makeFakeOffer({ id: '1', location: { latitude: 10, longitude: 20, zoom: 8 } }),
      makeFakeOffer({ id: '2', location: { latitude: 30, longitude: 40, zoom: 8 } }),
    ];

    render(mapElement({ offers }));

    expect(mocks.markerConstructor).toHaveBeenCalledTimes(2);
    expect(mocks.markerConstructor).toHaveBeenNthCalledWith(1, { lat: 10, lng: 20 });
    expect(mocks.markerConstructor).toHaveBeenNthCalledWith(2, { lat: 30, lng: 40 });
    expect(mocks.markerAddTo).toHaveBeenCalledWith(mocks.layer);
    expect(mocks.layer.addTo).toHaveBeenCalledWith(fakeMap);
  });

  it('should use the active icon only for the selected offer', () => {
    const offers = [makeFakeOffer({ id: '1' }), makeFakeOffer({ id: '2' })];

    render(mapElement({ offers, selectedPoint: '2' }));

    expect(getIconUrls()).toEqual(['img/pin.svg', 'img/pin-active.svg']);
  });

  it('should use the default icon for every offer when nothing is selected', () => {
    const offers = [makeFakeOffer({ id: '1' }), makeFakeOffer({ id: '2' })];

    render(mapElement({ offers, selectedPoint: null }));

    expect(getIconUrls()).toEqual(['img/pin.svg', 'img/pin.svg']);
  });

  it('should recreate markers and remove the old layer when the selected point changes', () => {
    const offers = [makeFakeOffer({ id: '1' })];
    const { rerender } = render(mapElement({ offers, selectedPoint: null }));

    rerender(mapElement({ offers, selectedPoint: '1' }));

    expect(fakeMap.removeLayer).toHaveBeenCalledTimes(1);
    expect(mocks.markerConstructor).toHaveBeenCalledTimes(2);
    expect(getIconUrls()).toEqual(['img/pin.svg', 'img/pin-active.svg']);
  });

  it('should remove the marker layer on unmount', () => {
    const { unmount } = render(mapElement({ offers: [makeFakeOffer()] }));

    unmount();

    expect(fakeMap.removeLayer).toHaveBeenCalledWith(mocks.layer);
  });

  it('should not create markers while the map is not ready', () => {
    mocks.useMap.mockReturnValue(null);

    render(mapElement({ offers: [makeFakeOffer()] }));

    expect(mocks.markerConstructor).not.toHaveBeenCalled();
    expect(fakeMap.setView).not.toHaveBeenCalled();
  });
});
