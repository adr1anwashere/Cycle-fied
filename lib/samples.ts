export interface SamplePhoto {
  id: string;
  /** Path served from Next.js public folder */
  path: string;
  /** Short label shown under the thumbnail */
  label: string;
  /** Alt text for the thumbnail image */
  alt: string;
}

export const SAMPLES: SamplePhoto[] = [
  {
    id: "sample-1",
    path: "/samples/sample-1.jpg",
    label: "Sneakers",
    alt: "A pair of worn white suede sneakers on a tiled floor",
  },
  {
    id: "sample-2",
    path: "/samples/sample-2.jpg",
    label: "Glass jar",
    alt: "An empty clear glass jar against a plain background",
  },
  {
    id: "sample-3",
    path: "/samples/sample-3.jpg",
    label: "Frayed cable",
    alt: "A Lightning cable with badly frayed insulation near the connector",
  },
];
