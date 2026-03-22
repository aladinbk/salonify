import React from 'react';

// Coordinates for 55 Avenue Habib Bougatfa, Manouba
const LAT = 36.8093835;
const LNG = 10.0754238;

export const MapSection = () => {
  // Using a standard Google Maps iframe embed which is free and doesn't require an API key
  const mapUrl = `https://maps.google.com/maps?q=${LAT},${LNG}&t=&z=15&ie=UTF8&iwloc=&output=embed`;

  return (
    <div className="h-[400px] w-full rounded-3xl overflow-hidden border border-white/10 shadow-2xl bg-zinc-900">
      <iframe
        title="Salonify Location"
        width="100%"
        height="100%"
        style={{ border: 0, filter: 'grayscale(0.5) invert(0.92) contrast(1.2)' }}
        src={mapUrl}
        allowFullScreen
        loading="lazy"
        referrerPolicy="no-referrer-when-downgrade"
      />
    </div>
  );
};
