import { station } from '@/lib/config';

/**
 * Replaces the old site's map, which was an iframe pointing at
 * weebly.com/weebly/apps/generateMap.php and dies with the platform.
 * The keyless Google Maps embed needs no account or API key.
 */
export function StationMap() {
  const { lat, lng } = station.coordinates;
  const src = `https://maps.google.com/maps?q=${lat},${lng}&z=16&output=embed`;

  return (
    <section className="mt-12">
      <h2 className="text-2xl font-bold tracking-tight">Find us</h2>
      <p className="mt-2 text-muted-foreground">
        {station.address.street}, {station.address.institution}
        <br />
        {station.address.city} {station.address.postal}
      </p>
      <iframe
        src={src}
        title={`Map showing ${station.name} at ${station.address.street}`}
        loading="lazy"
        referrerPolicy="no-referrer-when-downgrade"
        className="mt-5 h-96 w-full rounded-md border border-border"
      />
      <a
        href={`https://www.google.com/maps/search/?api=1&query=${lat},${lng}`}
        target="_blank"
        rel="noreferrer"
        className="mt-3 inline-block text-sm text-primary underline underline-offset-4"
      >
        Open in Google Maps
      </a>
    </section>
  );
}
