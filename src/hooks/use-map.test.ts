import { renderHook } from '@testing-library/react';
import { MutableRefObject } from 'react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { CITIES } from '../const';
import useMap from './use-map';

const leafletMocks = vi.hoisted(() => {
  const mapConstructor = vi.fn();
  const tileLayerConstructor = vi.fn();
  const addLayer = vi.fn();

  class MapMock {
    constructor(...args: unknown[]) {
      mapConstructor(...args);
    }

    addLayer(layer: unknown): void {
      addLayer(layer);
    }
  }

  class TileLayerMock {
    constructor(...args: unknown[]) {
      tileLayerConstructor(...args);
    }
  }

  return { mapConstructor, tileLayerConstructor, addLayer, MapMock, TileLayerMock };
});

vi.mock('leaflet', () => ({
  Map: leafletMocks.MapMock,
  TileLayer: leafletMocks.TileLayerMock,
}));

const createRef = (element: HTMLElement | null): MutableRefObject<HTMLElement | null> => ({
  current: element,
});

describe('Hook: useMap', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('should create a map with the city center and zoom', () => {
    const element = document.createElement('section');
    const ref = createRef(element);

    const { result } = renderHook(() => useMap(ref, CITIES[0]));

    expect(result.current).toBeInstanceOf(leafletMocks.MapMock);
    expect(leafletMocks.mapConstructor).toHaveBeenCalledTimes(1);
    expect(leafletMocks.mapConstructor).toHaveBeenCalledWith(element, {
      center: {
        lat: CITIES[0].location.latitude,
        lng: CITIES[0].location.longitude,
      },
      zoom: CITIES[0].location.zoom,
    });
  });

  it('should add the OpenStreetMap tile layer to the map', () => {
    const ref = createRef(document.createElement('section'));

    renderHook(() => useMap(ref, CITIES[0]));

    expect(leafletMocks.tileLayerConstructor).toHaveBeenCalledWith(
      'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png',
      expect.objectContaining({ attribution: expect.stringContaining('OpenStreetMap') as string })
    );
    expect(leafletMocks.addLayer).toHaveBeenCalledTimes(1);
  });

  it('should return null and create nothing when the ref is empty', () => {
    const ref = createRef(null);

    const { result } = renderHook(() => useMap(ref, CITIES[0]));

    expect(result.current).toBeNull();
    expect(leafletMocks.mapConstructor).not.toHaveBeenCalled();
  });

  it('should not create the map again when the city changes', () => {
    const ref = createRef(document.createElement('section'));

    const { result, rerender } = renderHook(({ city }) => useMap(ref, city), {
      initialProps: { city: CITIES[0] },
    });
    const firstMap = result.current;
    rerender({ city: CITIES[1] });

    expect(leafletMocks.mapConstructor).toHaveBeenCalledTimes(1);
    expect(result.current).toBe(firstMap);
  });
});
