<script lang="ts">
  let { size = 40 }: { size?: number } = $props();
</script>

<svg width={size} height={size} viewBox="0 0 48 48" aria-hidden="true">
  <circle cx="24" cy="26" r="19" fill="var(--coin-deep)" stroke="var(--ink)" stroke-width="3.5" />
  <circle cx="24" cy="23" r="19" fill="var(--coin)" stroke="var(--ink)" stroke-width="3.5" />
  <circle cx="24" cy="23" r="12.5" fill="none" stroke="var(--coin-deep)" stroke-width="3" />
  <path d="M24 16 l2.2 4.6 5 .6 -3.7 3.4 1 5 -4.5 -2.5 -4.5 2.5 1 -5 -3.7 -3.4 5 -.6z" fill="#fff3c4" stroke-linejoin="round" />
  <ellipse cx="15" cy="15" rx="3.5" ry="2" fill="#fff" opacity=".7" transform="rotate(-35 15 15)" />
</svg>
