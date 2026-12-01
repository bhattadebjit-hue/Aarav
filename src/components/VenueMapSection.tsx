import React, { useState, useCallback } from 'react';
import {
  APIProvider,
  Map as GoogleMap,
  AdvancedMarker,
  Pin,
  InfoWindow,
  useAdvancedMarkerRef,
} from '@vis.gl/react-google-maps';
import { MapPin, Navigation, Phone } from 'lucide-react';
import { AlpanaLotusDivider } from './AlpanaOrnaments';

// Resolved venue from https://share.google/aCTFOBxApEzixlC7l
const VENUE_DETAILS = {
  name: 'Ruchi Realty Active Acres',
  addressLine1: 'D.C. Dey Road, Tangra',
  addressLine2: 'Off E.M. Bypass, Kolkata – 700015, West Bengal',
  landmark: 'Near ITC Sonar & JW Marriott, Kolkata',
  coordinates: { lat: 22.5555, lng: 88.3893 },
  sharedUrl: 'https://share.google/aCTFOBxApEzixlC7l',
  embedUrl:
    'https://maps.google.com/maps?q=Ruchi+Realty+Active+Acres,+Tangra,+Kolkata+700015&t=&z=15&ie=UTF8&iwloc=&output=embed',
  phoneDisplay: '+91 79805 29310',
  phoneHref: 'tel:+917980529310',
};

function InteractiveVenueMarker() {
  const [markerRef, marker] = useAdvancedMarkerRef();
  const [infoWindowOpen, setInfoWindowOpen] = useState(true);

  const handleClose = useCallback(() => {
    setInfoWindowOpen(false);
  }, []);

  return (
    <>
      <AdvancedMarker
        ref={markerRef}
        position={VENUE_DETAILS.coordinates}
        onClick={() => setInfoWindowOpen((prev) => !prev)}
        title={VENUE_DETAILS.name}
      >
        <Pin
          background="#234E70"
          borderColor="#B89352"
          glyphColor="#FAFBFD"
          scale={1.25}
        />
      </AdvancedMarker>
      {infoWindowOpen && marker && (
        <InfoWindow anchor={marker} onCloseClick={handleClose} maxWidth={260}>
          <div className="p-1 text-[#172A3A]">
            <p className="font-serif text-base font-semibold leading-snug">
              {VENUE_DETAILS.name}
            </p>
            <p className="mt-1 text-xs text-[#475D70] leading-relaxed">
              {VENUE_DETAILS.addressLine1}, {VENUE_DETAILS.addressLine2}
            </p>
            <a
              href={VENUE_DETAILS.sharedUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-2 inline-block text-xs font-semibold text-[#234E70] underline underline-offset-2"
            >
              Open in Google Maps
            </a>
          </div>
        </InfoWindow>
      )}
    </>
  );
}

export function VenueMapSection() {
  const apiKey = import.meta.env.VITE_GOOGLE_MAPS_API_KEY as string | undefined;
  const hasApiKey = Boolean(apiKey && apiKey.trim().length > 0);

  return (
    <section
      id="venue"
      className="py-20 sm:py-28 px-4 sm:px-6 lg:px-8 bg-[#FAFBFD] border-t border-[#B89352]/15"
    >
      <div className="mx-auto max-w-6xl">
        <div className="text-center max-w-2xl mx-auto">
          <p className="text-xs font-medium tracking-[0.22em] uppercase text-[#8F6F36]">
            Celebration Venue &amp; Directions
          </p>
          <h2 className="mt-3 font-serif text-3xl sm:text-4xl md:text-5xl font-semibold text-[#172A3A] text-balance">
            Join Us in Kolkata
          </h2>
          <AlpanaLotusDivider className="mt-5" />
        </div>

        <div className="mt-12 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-stretch">
          {/* Interactive Map Column */}
          <div className="lg:col-span-7 rounded-2xl overflow-hidden border border-[#B89352]/30 bg-[#EBF2FA] shadow-[0_12px_36px_rgba(23,42,58,0.06)] flex flex-col">
            <div className="relative w-full h-[380px] sm:h-[460px] flex-1">
              {hasApiKey ? (
                <APIProvider apiKey={apiKey!} language="en" region="IN">
                  <GoogleMap
                    mapId="DEMO_MAP_ID"
                    defaultCenter={VENUE_DETAILS.coordinates}
                    defaultZoom={15}
                    gestureHandling="cooperative"
                    internalUsageAttributionIds={['gmp_mcp_codeassist_v1_aistudio']}
                    style={{ width: '100%', height: '100%' }}
                  >
                    <InteractiveVenueMarker />
                  </GoogleMap>
                </APIProvider>
              ) : (
                <iframe
                  title="Event Venue Map – Ruchi Realty Active Acres, Kolkata"
                  src={VENUE_DETAILS.embedUrl}
                  className="w-full h-full border-0"
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                  allowFullScreen
                />
              )}
            </div>
          </div>

          {/* Venue Details & Location Assistance Column */}
          <div className="lg:col-span-5 flex flex-col justify-between rounded-2xl border border-[#B89352]/30 bg-gradient-to-b from-white to-[#F9F6F0] p-6 sm:p-8 shadow-[0_12px_36px_rgba(23,42,58,0.04)]">
            <div>
              <div className="flex items-center gap-2.5 text-xs font-medium tracking-[0.18em] uppercase text-[#8F6F36]">
                <MapPin className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>Event Location</span>
              </div>

              <h3 className="mt-3 font-serif text-2xl sm:text-3xl font-semibold text-[#172A3A]">
                {VENUE_DETAILS.name}
              </h3>

              <div className="mt-4 space-y-1.5 text-sm sm:text-base text-[#415668] leading-relaxed">
                <p>{VENUE_DETAILS.addressLine1}</p>
                <p>{VENUE_DETAILS.addressLine2}</p>
                <p className="text-xs sm:text-sm text-[#5A6D7E] pt-1">
                  {VENUE_DETAILS.landmark}
                </p>
              </div>

              <div className="mt-6 pt-6 border-t border-[#B89352]/20">
                <a
                  href={VENUE_DETAILS.sharedUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex w-full items-center justify-center gap-2.5 rounded-xl bg-[#234E70] px-6 py-3.5 text-sm font-medium tracking-wide text-white shadow-sm hover:bg-[#1A3B56] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#234E70] transition-colors whitespace-nowrap"
                >
                  <Navigation className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>GET DIRECTIONS</span>
                </a>
              </div>
            </div>

            {/* Location Assistance */}
            <div className="mt-8 pt-6 border-t border-[#B89352]/20">
              <p className="text-xs font-medium tracking-[0.18em] uppercase text-[#8F6F36]">
                Location Assistance
              </p>
              <p className="mt-2 text-sm text-[#415668] leading-relaxed">
                If you need help finding the venue or require route guidance on the evening of the celebration, please reach out directly:
              </p>

              <div className="mt-4 space-y-3">
                <div className="text-sm text-[#172A3A]">
                  <span className="text-[#5A6D7E]">Papa&apos;s Contact Number:</span>{' '}
                  <span className="font-semibold tabular-nums tracking-wide">
                    {VENUE_DETAILS.phoneDisplay}
                  </span>
                </div>

                <a
                  href={VENUE_DETAILS.phoneHref}
                  className="inline-flex w-full items-center justify-center gap-2.5 rounded-xl border border-[#B89352]/60 bg-[#FAFBFD] px-6 py-3.5 text-sm font-medium tracking-wide text-[#172A3A] hover:bg-[#EBF2FA] hover:border-[#234E70]/40 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#234E70] transition-colors whitespace-nowrap"
                >
                  <Phone className="w-4 h-4 text-[#234E70] shrink-0" aria-hidden="true" />
                  <span>CALL FOR LOCATION GUIDANCE</span>
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
