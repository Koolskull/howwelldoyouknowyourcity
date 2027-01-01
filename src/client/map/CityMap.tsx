import L from "leaflet";
import { useEffect, useRef } from "react";
import type { CityPack } from "../../cities/types";
import type { MapMark } from "../../shared/marks";
import "leaflet/dist/leaflet.css";

const TILES = "https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png";

const checkIcon = L.divIcon({
  className: "check-icon",
  html: `<span class="check-pop"><svg viewBox="0 0 32 32" aria-hidden="true"><circle cx="16" cy="16" r="13"/><path d="M9 16.6 13.2 21 23 11"/></svg></span>`,
  iconSize: [40, 40],
  iconAnchor: [20, 20],
});

export function CityMap({
  pack,
  marks,
  focusId,
  pulse,
  reducedMotion,
}: {
  pack: CityPack;
  marks: MapMark[];
  focusId?: string;
  pulse: number;
  reducedMotion: boolean;
}) {
  const node = useRef<HTMLDivElement>(null);
  const mapRef = useRef<L.Map | null>(null);
  const groupRef = useRef<L.LayerGroup | null>(null);

  useEffect(() => {
    const el = node.current;
    if (!el) return;
    const map = L.map(el, { zoomControl: true }).setView([pack.center.lat, pack.center.lng], 11);
    L.tileLayer(TILES, {
      subdomains: "abcd",
      maxZoom: 19,
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> &copy; <a href="https://carto.com/attributions">CARTO</a>',
    }).addTo(map);
    groupRef.current = L.layerGroup().addTo(map);
    mapRef.current = map;
    const fit = () => map.invalidateSize();
    requestAnimationFrame(fit);
    window.addEventListener("resize", fit);
    return () => {
      window.removeEventListener("resize", fit);
      map.remove();
      mapRef.current = null;
      groupRef.current = null;
    };
  }, [pack]);

  useEffect(() => {
    const map = mapRef.current;
    const group = groupRef.current;
    if (!map || !group) return;
    group.clearLayers();
    for (const place of pack.landmarks) {
      const mark = marks.find((item) => item.landmarkId === place.id);
      if (mark?.state === "wrong") {
        L.circle([place.lat, place.lng], {
          radius: 850,
          color: "#4a4a4a",
          weight: 1,
          fillColor: "#9a9a9a",
          fillOpacity: 0.62,
          className: "miss-shade",
        }).addTo(group);
      }
      if (mark?.state === "right") {
        L.marker([place.lat, place.lng], { icon: checkIcon, title: `${place.name}: correct`, keyboard: true, zIndexOffset: 500 })
          .bindTooltip(`${place.name} — correct`, { direction: "top" })
          .addTo(group);
      } else {
        L.circleMarker([place.lat, place.lng], {
          radius: mark?.state === "wrong" ? 4 : 5,
          color: "#161616",
          weight: 1,
          fillColor: mark?.state === "wrong" ? "#c8c8c8" : "#ffffff",
          fillOpacity: 1,
        })
          .bindTooltip(mark?.state === "wrong" ? `${place.name} — missed` : place.name, { direction: "top" })
          .addTo(group);
      }
    }
    const focus = pack.landmarks.find((place) => place.id === focusId);
    if (!focus) return;
    const nextZoom = 14;
    if (reducedMotion) map.setView([focus.lat, focus.lng], nextZoom, { animate: false });
    else map.flyTo([focus.lat, focus.lng], nextZoom, { duration: 0.7 });
  }, [marks, focusId, pulse, pack, reducedMotion]);

  return <div ref={node} className="city-map" role="region" aria-label="City map" />;
}
