// Coordinates use the documented frame, with y translated to the component.
export const organic = { width: 338, height: 157.03, artworkWidth: 129.3, artworkHeight: 189.79 };
export const actionCard = { width: 130, height: 149 };
export const actionArtwork = {
  income: { left: 28, top: -3.24, width: 80, height: 100.24 },
  expense: { left: 13.19, top: -8.56, width: 110.7, height: 117.73 },
  transfer: { left: 29, top: 4, width: 64, height: 83 },
};
export const dock = { width: 390, height: 102, fab: 74, overhang: 35, labelCenters: [43, 117, 268, 344] };

// Reconstruct the asymmetric contour from the measured anchors and controls.
export const organicContour =
  'M0 24.26 Q0 6.26 22 4.26 Q182 -4.74 315 5.26 Q338 7.26 338 28.26 ' +
  'V132.26 Q338 151.26 317 152.26 Q166 162.26 22 151.26 Q0 151.26 0 132.26Z';

export const actionContour =
  'M0 27 Q0 7 19 6 Q65 0 111 6 Q130 8 130 30 V124 Q130 148 107 149 H24 Q0 147 0 124Z';

export function dockContour(width: number, bottom: number) {
  const center = width / 2;
  // Pin the concavity around the fixed-size button while the outer shoulders stretch.
  return 'M0 21 Q0 0 18 0 ' +
    `L${center - 91} 2 Q${center - 62} 2 ${center - 41} 23 ` +
    `Q${center - 20} 48 ${center} 48 Q${center + 21} 48 ${center + 42} 23 ` +
    `Q${center + 64} 0 ${center + 89} 0 H${width - 17} ` +
    `Q${width} 0 ${width} 20 V${bottom} H0Z`;
}
