import type { Gift } from "@/lib/site-config";

const paths: Record<Gift["icon"], React.ReactNode> = {
  espresso: (
    <>
      <rect x="6" y="2" width="12" height="20" rx="1" />
      <circle cx="12" cy="8" r="3" />
      <line x1="9" y1="16" x2="15" y2="16" />
      <line x1="9" y1="18" x2="15" y2="18" />
    </>
  ),
  mixer: (
    <>
      <path d="M6 3h9a4 4 0 0 1 4 4v3a4 4 0 0 1-4 4h-2" />
      <path d="M6 3v18" />
      <path d="M10 14v3a3 3 0 0 1-3 3" />
      <ellipse cx="14" cy="19" rx="5" ry="2.5" />
    </>
  ),
  blender: (
    <>
      <path d="M7 2h10l-1.5 11h-7L7 2Z" />
      <path d="M9 13v5a2 2 0 0 0 2 2h2a2 2 0 0 0 2-2v-5" />
      <line x1="9" y1="20" x2="15" y2="20" />
      <line x1="9" y1="6" x2="15" y2="6" />
    </>
  ),
  pitcher: (
    <>
      <path d="M6 5h10l-1 15a1 1 0 0 1-1 1H8a1 1 0 0 1-1-1L6 5Z" />
      <path d="M16 8h2a2 2 0 0 1 0 5h-2" />
      <path d="M5 5l1-2h10l1 2" />
      <line x1="7" y1="11" x2="15" y2="11" />
    </>
  ),
  gift: (
    <>
      <rect x="3" y="8" width="18" height="4" />
      <path d="M5 12v9h14v-9" />
      <line x1="12" y1="8" x2="12" y2="21" />
      <path d="M12 8C10 8 7 7 7 5a2 2 0 0 1 3.5-1.3C11.5 4.7 12 8 12 8Z" />
      <path d="M12 8c2 0 5-1 5-3a2 2 0 0 0-3.5-1.3C12.5 4.7 12 8 12 8Z" />
    </>
  ),
  towel: (
    <>
      <line x1="3" y1="4" x2="21" y2="4" />
      <path d="M6 4v15a2 2 0 0 0 2 2h8a2 2 0 0 0 2-2V4" />
      <line x1="6" y1="16" x2="18" y2="16" />
      <line x1="6" y1="18" x2="18" y2="18" />
    </>
  ),
};

export function GiftIcon({ name }: { name: Gift["icon"] }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1"
      className="size-12 text-mulberry"
      aria-hidden="true"
    >
      {paths[name]}
    </svg>
  );
}
