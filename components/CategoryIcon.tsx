/*
 * Fine line icons for the category strip, the menu and the admin. All drawn on one 24px grid with the same
 * stroke, in the text colour (currentColor). Each category picks its icon in the admin; categories without one
 * fall back by slug, then to the tee.
 */
const TEE = 'M9.2 4.2c.5 1.1 1.5 1.8 2.8 1.8s2.3-.7 2.8-1.8l4.6 1.6 2.4 5-3 1.3-.8-1.3V20H6v-9.2l-.8 1.3-3-1.3 2.4-5 4.6-1.6z';
const TEE_SHORT = 'M9.2 4.2c.5 1.1 1.5 1.8 2.8 1.8s2.3-.7 2.8-1.8l4.6 1.6 2.4 5-3 1.3-.8-1.3v7.5H6v-7.5l-.8 1.3-3-1.3 2.4-5 4.6-1.6z';

export const ICONS = {
  tee: { label: 'טישרט', d: <><path d={TEE} /><path d="M10 4c.4.6 1.1 1 2 1s1.6-.4 2-1M6 10.8l-.5-4.4M18 10.8l.5-4.4" /></> },
  layered: { label: 'שני שרוולים', d: <><path d="M2.5 11.1l1 8.3h2.2l-.4-7.2M21.5 11.1l-1 8.3h-2.2l.4-7.2M3.4 18.3h2.3M18.3 18.3h2.3" /><path d={TEE} /><path d="M10 4c.4.6 1.1 1 2 1s1.6-.4 2-1" /></> },
  tzitzit: { label: 'ציצית', d: <><path d={TEE_SHORT} /><path d="M10 4c.4.6 1.1 1 2 1s1.6-.4 2-1M6.7 18.3c-.3 1.1.3 2.2 0 3.4M8 18.3c.2.9-.2 1.8 0 2.7M17.3 18.3c.3 1.1-.3 2.2 0 3.4M16 18.3c-.2.9.2 1.8 0 2.7" /></> },
  hoodie: { label: 'קפוצ׳ון', d: <><path d="M8.6 5.2C8.9 3.4 10.3 2.3 12 2.3s3.1 1.1 3.4 2.9l3.7 1.6 1.8 11.3-2.4.5-.6-1.6V21H6.1v-4l-.6 1.6-2.4-.5L4.9 6.8l3.7-1.6z" /><path d="M8.6 5.2c.4 2 1.8 3.4 3.4 3.4s3-1.4 3.4-3.4M11 8.5v3.2M13 8.5v3.2M8.6 14.2h6.8l1 3.6H7.6l1-3.6z" /></> },
  sweatshirt: { label: 'סווטשירט', d: <><path d="M9.3 4.3c.5 1 1.5 1.6 2.7 1.6s2.2-.6 2.7-1.6l4.3 1.8 1.9 12.2-2.4.4-1-5.2V20H6.5v-6.5l-1 5.2-2.4-.4L5 6.1l4.3-1.8z" /><path d="M10 4.1c.4.6 1.1.9 2 .9s1.6-.3 2-.9M6.5 18.6h11M3.2 17.2l2.4-.4M18.4 16.8l2.4.4" /></> },
  jacket: { label: 'ז׳קט', d: <><path d="M9 3.6l3 2.2 3-2.2 4.2 1.9 1.9 12.6-2.4.4-1-5.2V20.5H6.3v-7.2l-1 5.2-2.4-.4L4.8 5.5 9 3.6z" /><path d="M12 5.8v14.7M9 3.6l-.6 3.4L12 9.5M15 3.6l.6 3.4L12 9.5M8.2 14h2M13.8 14h2" /></> },
  pants: { label: 'מכנסיים', d: <><path d="M6.4 3h11.2l1.3 18h-4.8L12 9.8 9.9 21H5.1L6.4 3z" /><path d="M6.3 5.5h11.4M12 5.5v4.3M8.8 5.5c-.1 1.6-.8 2.6-2.2 3M15.2 5.5c.1 1.6.8 2.6 2.2 3" /></> },
  jeans: { label: 'ג׳ינס', d: <><path d="M6.4 3h11.2l1.4 18h-4.9L12 10.2 9.9 21H5l1.4-18z" /><path d="M6.3 5.6h11.4M12 5.6v4.6M7.2 5.6c.2 1.7 1 2.6 2.6 2.8M16.8 5.6c-.2 1.7-1 2.6-2.6 2.8M8.5 3v2.6M15.5 3v2.6M5.4 18.6h4.9M13.7 18.6h4.9" /><circle cx="9.8" cy="8.4" r=".25" /><circle cx="14.2" cy="8.4" r=".25" /></> },
  cap: { label: 'כובע מצחייה', d: <><path d="M3.8 14.4c0-4.8 3.5-8.3 8-8.3s7.7 3.3 7.9 7.9" /><path d="M3.8 14.4h12.4c2.6 0 4.9.6 5.8 1.7-1.6.8-4.2 1.1-6.6 1.1H5.4c-.9 0-1.6-.7-1.6-1.6v-1.2zM11.8 6.1V4.6M11.8 6.1c-1.7 2.1-2.4 5-2.2 8.3M11.8 6.1c1.9 1.9 3.1 4.7 3.4 8.3" /><circle cx="11.8" cy="4.2" r=".45" /></> },
  kippah: { label: 'כיפה', d: <><path d="M3.6 15.6C4.4 10.8 7.8 7.6 12 7.6s7.6 3.2 8.4 8c-2.6 1-5.4 1.5-8.4 1.5s-5.8-.5-8.4-1.5z" /><path d="M5.2 13.2c2.2.8 4.4 1.1 6.8 1.1s4.6-.3 6.8-1.1M7.4 10.4c1.5.5 3 .7 4.6.7s3.1-.2 4.6-.7" /><path d="M6.5 12.7l1-.9 1.1.9 1.1-.9 1.1.9 1.1-.9 1.1.9 1.1-.9 1.1.9 1.1-.9 1.1.9" /></> },
  sneaker: { label: 'נעל', d: <><path d="M2.8 17.6v-7c0-.6.5-1.1 1.1-1.1h2.6l2.1 2.6c2.8 1.1 6.5 1.7 9.6 2.3 1.8.4 2.9 1.4 3 2.8v.4H2.8z" /><path d="M2.8 17.6v1.6h18.4v-1.6M9.3 12.2l.9-1.4M11.3 12.9l.9-1.4M13.3 13.5l.9-1.4M6.5 9.5c.2 2.1 1.4 3.6 3.6 4.3M2.8 15.4h18" /></> },
  underwear: { label: 'תחתונים', d: <><path d="M4 6.2h16l-.3 3.6.8 8.2-6.2 1.1-2.3-5.4-2.3 5.4L3.5 18l.8-8.2L4 6.2z" /><path d="M4.2 8.5h15.6M12 13.7V8.5M10.2 8.5c0 2 .6 3.6 1.8 5.2" /></> },
  luggage: { label: 'מזוודה', d: <><rect x="6" y="7.5" width="12" height="12.6" rx="2" /><path d="M9.8 7.5V3.3h4.4v4.2M9.8 4.6h4.4M9.3 10.2v7.2M12 10.2v7.2M14.7 10.2v7.2" /><circle cx="8.3" cy="21.1" r="1" /><circle cx="15.7" cy="21.1" r="1" /></> },
} as const;

export type IconId = keyof typeof ICONS;
export const ICON_IDS = Object.keys(ICONS) as IconId[];

const BY_SLUG: Record<string, IconId> = {
  tees: 'tee', 't-shirts': 'tee', 'oversized-tees': 'tee', tzitzit: 'tzitzit', 'layered-tees': 'layered', hoodies: 'hoodie',
  outerwear: 'jacket', jackets: 'jacket', sweatshirts: 'sweatshirt', pants: 'pants', jeans: 'jeans', denim: 'jeans',
  hats: 'cap', caps: 'cap', kippot: 'kippah', shoes: 'sneaker', sneakers: 'sneaker', underwear: 'underwear', boxers: 'underwear',
  luggage: 'luggage', bags: 'luggage', suitcases: 'luggage',
};

export function iconFor(slug: string, icon?: string | null): IconId {
  if (icon && icon in ICONS) return icon as IconId;
  return BY_SLUG[slug] ?? 'tee';
}

export default function CategoryIcon({ slug = '', icon, size = 30 }: { slug?: string; icon?: string | null; size?: number }) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} fill="none" stroke="currentColor" strokeWidth="1.1" strokeLinejoin="round" strokeLinecap="round" aria-hidden="true">
      {ICONS[iconFor(slug, icon)].d}
    </svg>
  );
}
