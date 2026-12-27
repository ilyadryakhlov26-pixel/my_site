/// <reference types="google.maps" />
import { Component, useEffect, useRef, useState, type ReactNode } from 'react';
import {
  APIProvider,
  AdvancedMarker,
  InfoWindow,
  Map as GoogleMap,
  Pin,
  useAdvancedMarkerRef,
  useMap,
  useMapsLibrary,
} from '@vis.gl/react-google-maps';
import { ExternalLink, MapPin } from 'lucide-react';
import { CLINIC_INFO } from '../data/clinicData';

interface ClinicMapProps {
  quotaExceeded: boolean;
}

interface ErrorBoundaryProps {
  fallback: ReactNode;
  children: ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
}

class MapErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  state: ErrorBoundaryState = { hasError: false };

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  componentDidCatch(): void {
    // Fallback UI handles unavailable Maps rendering gracefully.
  }

  render() {
    if (this.state.hasError) {
      return this.props.fallback;
    }
    return this.props.children;
  }
}

function getDirectionsUrl(): string {
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
    CLINIC_INFO.fullAddress
  )}`;
}

function MapFallbackCard() {
  return (
    <div className="flex h-full w-full flex-col items-center justify-center gap-3 bg-gradient-to-br from-mint-subtle to-mint-bg p-6 text-center">
      <div className="flex h-11 w-11 items-center justify-center rounded-[12px] bg-white text-teal-accent shadow-[0_2px_8px_rgba(29,38,41,0.06)]">
        <MapPin className="h-5 w-5 stroke-[1.7]" aria-hidden="true" />
      </div>
      <div>
        <p className="text-[16px] font-medium text-graphite">{CLINIC_INFO.brand}</p>
        <p className="mt-1 text-[14px] text-graphite-soft">{CLINIC_INFO.fullAddress}</p>
        <p className="mt-0.5 text-[13px] text-graphite-muted">{CLINIC_INFO.metro}</p>
      </div>
      <a
        href={getDirectionsUrl()}
        target="_blank"
        rel="noopener noreferrer"
        className="mt-1 inline-flex min-h-[42px] items-center gap-1.5 whitespace-nowrap rounded-[12px] border border-mint-line bg-white px-4 text-[14px] font-medium text-graphite transition-colors hover:border-teal-accent hover:text-teal-accent"
      >
        <span>Открыть в Google Картах</span>
        <ExternalLink className="h-3.5 w-3.5 stroke-[1.75]" aria-hidden="true" />
      </a>
    </div>
  );
}

// Single-shot clinic pin resolver using Places API (New) with zero retry loops.
let cachedResolvedCoords: google.maps.LatLngLiteral | null = null;
let lookupAttemptedKey: string | null = null;

function ClinicMarkerLayer() {
  const map = useMap();
  const placesLibrary = useMapsLibrary('places');
  const [markerRef, marker] = useAdvancedMarkerRef();
  const [position, setPosition] = useState<google.maps.LatLngLiteral>(
    cachedResolvedCoords ?? CLINIC_INFO.initialCenter
  );
  const [infoOpen, setInfoOpen] = useState(false);
  const mapRef = useRef(map);
  mapRef.current = map;

  const queryKey = CLINIC_INFO.fullAddress;

  useEffect(() => {
    if (!placesLibrary || cachedResolvedCoords || lookupAttemptedKey === queryKey) {
      return;
    }

    lookupAttemptedKey = queryKey;
    let cancelled = false;

    const resolveAddress = async () => {
      try {
        const response = await placesLibrary.Place.searchByText({
          textQuery: queryKey,
          fields: ['location', 'formattedAddress'],
          maxResultCount: 1,
        });

        if (cancelled) return;
        const firstPlace = response.places?.[0];
        const loc = firstPlace?.location;
        if (!loc) return;

        const nextCoords: google.maps.LatLngLiteral = {
          lat: typeof loc.lat === 'function' ? loc.lat() : (loc.lat as unknown as number),
          lng: typeof loc.lng === 'function' ? loc.lng() : (loc.lng as unknown as number),
        };

        if (Number.isFinite(nextCoords.lat) && Number.isFinite(nextCoords.lng)) {
          cachedResolvedCoords = nextCoords;
          setPosition(nextCoords);
          mapRef.current?.panTo(nextCoords);
        }
      } catch (error) {
        const text = String(error);
        if (
          text.includes('429') ||
          text.includes('RESOURCE_EXHAUSTED') ||
          text.includes('OVER_QUERY_LIMIT') ||
          text.includes('QuotaExceeded')
        ) {
          window.dispatchEvent(new CustomEvent('gmp-quota-exceeded'));
        }
      }
    };

    void resolveAddress();

    return () => {
      cancelled = true;
    };
  }, [placesLibrary, queryKey]);

  return (
    <>
      <AdvancedMarker
        ref={markerRef}
        position={position}
        title={`${CLINIC_INFO.brand} — ${CLINIC_INFO.address}`}
        onClick={() => setInfoOpen((prev) => !prev)}
      >
        <Pin
          background="#0b7c75"
          borderColor="#064f4a"
          glyphColor="#ffffff"
          scale={1.15}
        />
      </AdvancedMarker>

      {infoOpen && marker && (
        <InfoWindow
          anchor={marker}
          maxWidth={240}
          onCloseClick={() => setInfoOpen(false)}
        >
          <div className="pr-1 font-sans text-graphite">
            <p className="text-[14px] font-semibold text-graphite">{CLINIC_INFO.brand}</p>
            <p className="mt-1 text-[13px] leading-snug text-graphite-soft">
              {CLINIC_INFO.address}
            </p>
            <p className="mt-0.5 text-[13px] text-graphite-muted">{CLINIC_INFO.hours}</p>
            <a
              href={getDirectionsUrl()}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-2 inline-flex items-center gap-1 text-[13px] font-medium text-teal-accent underline underline-offset-2"
            >
              <span>Построить маршрут</span>
              <ExternalLink className="h-3 w-3" aria-hidden="true" />
            </a>
          </div>
        </InfoWindow>
      )}
    </>
  );
}

export function ClinicMap({ quotaExceeded }: ClinicMapProps) {
  const apiKey = import.meta.env.VITE_GOOGLE_MAPS_API_KEY as string | undefined;
  const [loadError, setLoadError] = useState(false);
  const hasKey = Boolean(apiKey && apiKey.trim().length > 0 && apiKey !== 'MY_GOOGLE_MAPS_API_KEY');

  return (
    <div className="h-[320px] w-full overflow-hidden rounded-[16px] border border-line-light bg-mint-subtle sm:h-[360px]">
      {!hasKey || quotaExceeded || loadError ? (
        <MapFallbackCard />
      ) : (
        <MapErrorBoundary fallback={<MapFallbackCard />}>
          <APIProvider
            apiKey={apiKey!}
            libraries={['marker', 'places']}
            language="ru"
            region="RU"
            onError={() => setLoadError(true)}
          >
            <GoogleMap
              className="h-full w-full"
              mapId="DEMO_MAP_ID"
              defaultCenter={CLINIC_INFO.initialCenter}
              defaultZoom={16}
              gestureHandling="cooperative"
              mapTypeControl={false}
              streetViewControl={false}
              fullscreenControl={false}
              internalUsageAttributionIds={['gmp_mcp_codeassist_v1_aistudio']}
            >
              <ClinicMarkerLayer />
            </GoogleMap>
          </APIProvider>
        </MapErrorBoundary>
      )}
    </div>
  );
}
