import type { CSSProperties } from "react";

/*
 * Light gliding over the painted rivers of the desktop landing world.
 *
 * Each river is a masked box: the mask is the river's centreline (taken from
 * the design's flow lines) drawn as a soft, wide stroke, so the shimmer stays
 * inside the water and skips bridges and trees. Inside, two tiled layers of
 * small wavy highlights slide downstream at different speeds. Only
 * `transform` is animated, so the browser can move them without repainting.
 *
 * Each box spans only its river's own stretch, and each layer is just large
 * enough to cover that box while rotated and sliding (see `layerBox`), so the
 * composited layers stay small.
 */

type River = {
  /** Top of the box in world coordinates (the world is 1440px wide). */
  top: number;
  height: number;
  /** Average downstream slope, in degrees. */
  angle: number;
  /** Width of the lit band, a little narrower than the painted water. */
  width: number;
  /** Centreline segments in world coordinates; gaps are left unlit. */
  path: string;
  /** Glint positions in world coordinates. */
  glints: Array<[number, number]>;
};

const RIVERS: River[] = [
  // Under the castle; gaps for the bridge and the pink tree.
  {
    top: 700,
    height: 300,
    angle: 7,
    width: 22,
    path: "M-20 760L25 765L265 790L321 796L376 803L431 811L486 822L540 834L594 845L649 855L704 865L759 874L813 882L866 890L918 896L948 900M1206 931L1243 934L1284 937M1381 944L1422 947L1460 950",
    glints: [
      [140, 777],
      [520, 829],
      [760, 873],
      [1240, 934],
      [1425, 947],
    ],
  },
  // By the cottage: the steep run up to the bridge…
  {
    top: 1880,
    height: 110,
    angle: -20,
    width: 20,
    path: "M936 1952L948 1946L960 1940L971 1936L982 1933L999 1929",
    glints: [[968, 1939]],
  },
  // …and the gentler run after it.
  {
    top: 1840,
    height: 100,
    angle: -5,
    width: 20,
    path: "M1182 1904L1207 1900L1233 1897L1266 1893L1300 1891L1340 1888L1380 1884L1420 1882L1460 1879",
    glints: [
      [1230, 1897],
      [1400, 1883],
    ],
  },
  // Above the garden fence; a gap for the bridge.
  {
    top: 3400,
    height: 140,
    angle: 1,
    width: 30,
    path: "M-20 3460L32 3464L107 3470L191 3477L271 3480L345 3477L398 3470M600 3452L640 3453L680 3461L720 3467L760 3474L800 3480L840 3484L880 3483L920 3480L960 3479L1000 3481L1040 3478L1080 3472L1126 3466L1172 3461L1220 3460L1254 3461L1300 3463L1332 3466L1372 3470L1418 3476L1460 3480",
    glints: [
      [150, 3474],
      [300, 3479],
      [700, 3464],
      [900, 3482],
      [1180, 3461],
      [1380, 3471],
    ],
  },
];

const WORLD_WIDTH = 1440;
/** Clearance around the centreline for the stroke's half width and blur. */
const edge = (river: River) => river.width / 2 + 12;

/** Horizontal extent of the river's box, clamped to the world. */
function riverSpan(river: River) {
  const xs = (river.path.match(/[ML]-?[\d.]+/g) ?? []).map((point) =>
    Number(point.slice(1)),
  );
  const left = Math.max(0, Math.floor(Math.min(...xs) - edge(river)));
  const right = Math.min(WORLD_WIDTH, Math.ceil(Math.max(...xs) + edge(river)));
  return { left, width: right - left };
}

/**
 * Insets for a layer that, rotated by the river's angle about the box centre
 * and slid up to one tile upstream, still covers the whole box.
 */
function layerBox(width: number, height: number, angle: number, tile: number) {
  const rad = (Math.abs(angle) * Math.PI) / 180;
  const cos = Math.cos(rad);
  const sin = Math.sin(rad);
  const x = Math.ceil((width * cos + height * sin - width) / 2) + 4;
  const y = Math.ceil((width * sin + height * cos - height) / 2) + 4;
  return {
    top: -y,
    bottom: -y,
    left: -x,
    right: -(x + tile),
    transformOrigin: `${x + width / 2}px ${y + height / 2}px`,
  };
}

const LAYERS = [
  { tile: 300, duration: "6s" },
  { tile: 160, duration: "2.6s" },
] as const;

const svg = (body: string, attrs: string) =>
  `url("data:image/svg+xml,${encodeURIComponent(
    `<svg xmlns='http://www.w3.org/2000/svg' ${attrs}>${body}</svg>`,
  )}")`;

/** Crisp, quick ripples. */
const RIPPLES = svg(
  "<g fill='none' stroke='#fff' stroke-linecap='round'>" +
    "<path d='M6 8q6-3 12 0t12 0' stroke-width='2' opacity='.9'/>" +
    "<path d='M70 17q5-2.5 10 0t10 0t10 0' stroke-width='1.8' opacity='.75'/>" +
    "<path d='M122 5h16' stroke-width='1.6' opacity='.6'/>" +
    "<path d='M40 22h9' stroke-width='1.4' opacity='.5'/>" +
    "</g>",
  "width='160' height='26'",
);

/** Soft, slow sheen underneath. */
const SHEEN = svg(
  "<filter id='s'><feGaussianBlur stdDeviation='1.2'/></filter>" +
    "<g filter='url(#s)' fill='none' stroke='#fff' stroke-linecap='round' stroke-width='4' opacity='.45'>" +
    "<path d='M10 12q15-5 30 0t30 0'/>" +
    "<path d='M150 22q12-4 24 0t24 0'/>" +
    "<path d='M235 6q10-3 20 0'/>" +
    "</g>",
  "width='300' height='30'",
);

function riverMask(river: River, left: number, width: number) {
  return svg(
    "<filter id='b' x='-5%' y='-50%' width='110%' height='200%'><feGaussianBlur stdDeviation='3.5'/></filter>" +
      `<path d='${river.path}' fill='none' stroke='#fff' stroke-width='${river.width}' stroke-linecap='round' stroke-linejoin='round' filter='url(#b)'/>`,
    `viewBox='${left} ${river.top} ${width} ${river.height}' width='${width}' height='${river.height}' preserveAspectRatio='none'`,
  );
}

export function RiverShimmer() {
  return (
    <div className="tl-world" aria-hidden="true">
      {RIVERS.map((river) => {
        const { left, width } = riverSpan(river);
        const mask = riverMask(river, left, width);
        return (
          <div
            key={river.top}
            className="w-river"
            style={
              {
                top: river.top,
                height: river.height,
                width,
                marginLeft: left - WORLD_WIDTH / 2,
                maskImage: mask,
                WebkitMaskImage: mask,
                "--angle": `${river.angle}deg`,
              } as CSSProperties
            }
          >
            {LAYERS.map(({ tile, duration }) => (
              <span
                key={tile}
                className="w-river-layer"
                style={
                  {
                    ...layerBox(width, river.height, river.angle, tile),
                    backgroundImage: tile === 300 ? SHEEN : RIPPLES,
                    "--tile": `${tile}px`,
                    animationDuration: duration,
                  } as CSSProperties
                }
              />
            ))}
            {river.glints.map(([x, y], index) => (
              <span
                key={`${x}-${y}`}
                className="w-glint"
                style={{
                  left: x - left,
                  top: y - river.top,
                  animationDelay: `${index * -0.7}s`,
                }}
              />
            ))}
          </div>
        );
      })}
    </div>
  );
}
