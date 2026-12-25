/** Plan of the property: two mirrored L blocks opening to the sea. */
export function Logo({ size = 34 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 40 40" aria-hidden fill="none">
      <path d="M6 5h27v8H14v5H6z" fill="#fff" />
      <path d="M6 35h27v-8H14v-5H6z" fill="#fff" />
      <path d="M19 17.500h13.500M19 22.500h13.500M37 6v28" stroke="#2ee6d0" strokeWidth="2.200" strokeLinecap="round" />
    </svg>
  )
}
