<script lang="ts">
  let { size = 40, fill = 'var(--pink-deep)' }: { size?: number; fill?: string } = $props();
</script>

<svg width={size} height={size} viewBox="0 0 48 48" aria-hidden="true">
  <path
    d="M24 41 C 10 32, 4 24, 4 16 C 4 9, 9 5, 15 5 C 19 5, 22 7, 24 10 C 26 7, 29 5, 33 5 C 39 5, 44 9, 44 16 C 44 24, 38 32, 24 41 Z"
    {fill}
    stroke="var(--ink)"
    stroke-width="3.5"
    stroke-linejoin="round"
  />
  <ellipse cx="13" cy="14" rx="4" ry="2.5" fill="#fff" opacity=".65" transform="rotate(-40 13 14)" />
</svg>
