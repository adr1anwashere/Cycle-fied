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
    label: "Worn sneakers",
    alt: "A pair of worn white suede sneakers on a tiled floor",
  },
  {
    id: "sample-2",
    path: "/samples/sample-2.jpg",
    label: "Fallen leaf",
    alt: "A red autumn maple leaf lying on stone pavement",
  },
  {
    id: "sample-3",
    path: "/samples/sample-3.jpg",
    label: "Frayed cable",
    alt: "A Lightning cable with badly frayed insulation near the connector",
  },
];
