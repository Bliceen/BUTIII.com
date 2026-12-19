import type { SequenceId } from "./sequences.generated";
import type { PhotoId } from "./photos.generated";
import type { HubId } from "./map.generated";

/**
 * Product registry schema.
 *
 * A product is DATA: adding one means adding a config file, its frame folders
 * and a message namespace. Chapter components are chosen by `kind`, so no new
 * page code is needed for a new product with the same story shape.
 */

/** Where the object sits on the stage, in fractions of the viewport. */
export type StageKey = {
  /** 0..1 position inside the chapter's own scroll. */
  at: number;
  /** Horizontal offset from centre, -0.5 (left edge) .. 0.5 (right edge). Mirrored in RTL. */
  x: number;
  /** Vertical offset from centre, -0.5 (top) .. 0.5 (bottom). */
  y: number;
  /** 1 = fitted to the viewport (cover or contain, see `fit`). */
  scale: number;
  opacity?: number;
  /** 0 = hard frame edge, 1 = edges fully feathered into the stage colour. */
  feather?: number;
};

/** [chapter progress 0..1, frame index]. Interpolated by a monotone cubic, so slow zones ease in and out. */
export type Travel = readonly (readonly [number, number])[];

export type StageLayer = {
  sequence: SequenceId;
  fit: "cover" | "contain";
  travel: Travel;
  desktop: readonly StageKey[];
  mobile: readonly StageKey[];
  /** [progress, darkness 0..1]: a whole-frame veil, only where type must stay legible. */
  veil?: readonly (readonly [number, number])[];
  /** [progress, 0..1]: soft back-light behind the object, following it. */
  halo?: readonly (readonly [number, number])[];
};

/** Ambient layers drawn above the stage; values blend between neighbouring chapters. */
export type Atmosphere = {
  /** Gold dust motes, 0..1. */
  dust?: number;
  /** Ambient sound level multiplier, 0..1 (default 1). */
  sound?: number;
};

/** A viewport point as offsets from centre, in fractions of width / height (like StageKey). */
export type ViewPoint = readonly [x: number, y: number];

/**
 * A full-viewport scene drawn between the stage canvas and the copy.
 * Scrubbed by the chapter's own scroll progress; static (and crawlable) without JS
 * or with reduced motion.
 */
export type Scene =
  | {
      type: "map";
      hubs: readonly HubId[];
      /** Where the hub cluster sits on screen; the object shrinks into exactly this point. */
      anchor: { desktop: ViewPoint; mobile: ViewPoint };
      /** Map width at zoom 1, in viewport widths. */
      width: { desktop: number; mobile: number };
      /** Final zoom into the hubs. */
      zoom: { desktop: number; mobile: number };
      /** Faint, slow-drifting photo far behind the map. */
      backdrop?: PhotoId;
    }
  | {
      type: "flythrough";
      /**
       * Photo plates the camera flies through, nearest first. Caption key: chapters.<id>.plates.<caption>.
       * `hub` lights that district on the flight's inset map while the plate is in view.
       */
      plates: readonly { photo: PhotoId; caption: string; desktop: ViewPoint; mobile: ViewPoint; hub?: HubId }[];
    }
  | {
      type: "arc";
      /**
       * Collection hubs as photo cards on a slowly turning arc. As each card reaches the
       * top, a gold thread pins it to its district on the map. One card per hub.
       */
      hubs: readonly { hub: HubId; photo: PhotoId; /** object-position for the portrait crop. */ focus?: string }[];
    }
  | {
      type: "anatomy";
      /** Chapter progress range in which the split pieces hold still and the labels show. */
      window: readonly [number, number];
      parts: readonly AnatomyPart[];
      /**
       * Extra plates after the parts (whole piece, four sides). Text under chapters.<id>.extras.<id>.
       * They grow out of the whole held piece (`box`, frame coordinates) or out of their tile.
       */
      extras?: readonly { id: string; photo: PhotoId; box: readonly [number, number, number, number] }[];
    };

/** A labelled part of the held, split piece in the anatomy chapter. */
export type AnatomyPart = {
  /** Message key under chapters.<id>.hotspots (term) and <key>Note. */
  id: string;
  /** Where the leader line starts: a point on the part, in frame coordinates (0..1). */
  at: ViewPoint;
  /** Where the leader line ends and the label sits, in frame coordinates. */
  label: ViewPoint;
  /** Which side of the line end the label text goes. */
  place: "n" | "s" | "w" | "sw";
  /** The part's bounding box in frame coordinates [u0, v0, u1, v1]: the close-up grows out of it. */
  box: readonly [number, number, number, number];
  /** Close-up photo. */
  photo: PhotoId;
};

/** Extra in-copy features for story chapters. */
export type Feature = "names" | "calendar";

export type ChapterKind =
  | "film" // full-bleed scrubbed film (the find)
  | "hero" // persistent object + headline + CTA
  | "story" // object + chapter text, sides swap
  | "parallax" // depth layers (hubs, sourcing)
  | "lightbox" // specimen stage with close-ups (anatomy)
  | "specs" // tables, grades
  | "panel" // calm content (supply terms)
  | "timeline" // a scroll-drawn line through process steps (not pinned; as tall as its steps)
  | "trust" // years trading, the document set as a fan of papers, working principles
  | "registry" // Next from BUTIII
  | "quote" // RFQ + return of the object
  | "faq"; // questions buyers ask (in flow, after the quote)

/** Hand-off at a chapter's top edge: none, or a faint gold hairline. */
export type Wipe = "none" | "gold-bar";

export type Chapter = {
  /** Also the DOM id / URL hash. */
  id: string;
  kind: ChapterKind;
  /** Scroll length in viewport heights (desktop). Mobile uses `mobileLength` or 70% of this. */
  length: number;
  mobileLength?: number;
  /** Where the copy sits. Mirrored automatically for RTL locales. */
  side: "left" | "right" | "center";
  theme: "dark" | "light";
  wipeIn: Wipe;
  /** Chapter copy lives at `<product.messages>.chapters.<id>`. */
  layer?: StageLayer;
  /** Hidden from the chapter-dot nav (e.g. the intro film). */
  hideInNav?: boolean;
  atmosphere?: Atmosphere;
  scene?: Scene;
  feature?: Feature;
  /** Timeline chapters: the steps, in order. Text under chapters.<id>.steps.<id>. */
  steps?: readonly { id: string; photo: PhotoId }[];
  /**
   * Trust chapters: the documents, by group. Names and issuers under chapters.<id>.docs.<id>;
   * group titles under chapters.<id>.groups.<group>.
   */
  documents?: readonly { group: string; docs: readonly string[] }[];
  /** Trust chapters: figures that count up. Label under chapters.<id>.stats.<id>. */
  stats?: readonly { id: string; value: number; suffix?: string }[];
};

export type Confirmation = "confirmed" | "draft";

export type SpecRow = {
  /** Message key under `<product.messages>.specs.<key>` for label + value. */
  key: string;
  /** "draft" values are indicative and shown with a "confirmed on quotation" note. */
  status: Confirmation;
  /** Owner-review priority for translators (specs and claims are always high). */
  review: "high" | "normal";
};

export type Grade = {
  id: string;
  /** Message key under `<product.messages>.grades.<id>`. */
  availability: "core" | "seasonal";
  status: Confirmation;
  /** Which hero frame best represents the grade (grade swap in Phase 6). */
  heroFrame: number;
};

export type Accent = {
  /** Primary metal: buttons, rules, focus rings. */
  primary: string;
  /** Lighter tint for glows and light-bars. */
  glow: string;
  /** Depth colour for parallax layers. */
  deep: string;
};

type ProductBase = {
  id: string;
  slug: string;
  /** Root message namespace, e.g. "products.yarsa". */
  messages: string;
  accent: Accent;
  /** Order in the "Next from BUTIII" registry. */
  order: number;
};

export type LiveProduct = ProductBase & {
  status: "live";
  sequences: { intro?: SequenceId; hero: SequenceId; anatomy?: SequenceId };
  chapters: readonly Chapter[];
  specs: readonly SpecRow[];
  grades: readonly Grade[];
  /** Main harvest months (1 = January), from the owner. */
  season: { peak: readonly number[] };
  /** Smallest order, in grams; shown as a paid sample. */
  moqGrams: number;
};

export type LockedProduct = ProductBase & {
  status: "locked";
  /**
   * How much the teaser gives away:
   *  - "hint": a code name and a veiled outline (the species stays off the page);
   *  - "mystery": only its number and "upcoming".
   */
  reveal: "hint" | "mystery";
  /** Outline drawn on a hint card, until real teaser art exists. */
  outline?: "bud";
  /**
   * Launch week: the hint card unlocks once as the section arrives (lock opens, the veil lifts,
   * the outline fills with colour, "Coming soon"). The species stays hidden until it is live.
   * Preview it without setting this by adding #unveil to the page URL.
   */
  unveil?: boolean;
  /** Optional silhouette image (public path) once the owner supplies one. */
  silhouette?: string;
};

export type Product = LiveProduct | LockedProduct;
