<svelte:options namespace="svg" />

<script lang="ts">
  const star = (x: number, y: number, r: number) =>
    Array.from({ length: 10 }, (_, i) => {
      const a = (Math.PI / 5) * i - Math.PI / 2;
      const rr = i % 2 ? r * 0.45 : r;
      return `${i ? 'L' : 'M'}${(x + rr * Math.cos(a)).toFixed(1)} ${(y + rr * Math.sin(a)).toFixed(1)}`;
    }).join(' ') + ' Z';
</script>

<!-- Maan en sterren, 300 × 220 -->
<g stroke="#9A7D4B" stroke-width="2">
  <path d="M206 0 V40 M262 0 V104 M230 0 V150" />
</g>
<path d="M150 24 A90 90 0 1 0 150 196 A100 100 0 0 1 150 24 Z" fill="#F2CC8F" stroke="#C9A24A" stroke-width="5" stroke-linejoin="round" />
<path d="M68 98 q10 10 20 0" stroke="#8C6A2E" stroke-width="4" fill="none" stroke-linecap="round" />
<circle cx="70" cy="124" r="9" fill="#F4A6B8" opacity=".7" />
<path d="M88 150 q10 6 18 -2" stroke="#8C6A2E" stroke-width="4" fill="none" stroke-linecap="round" />
<g fill="#FBE7A6" stroke="#C9A24A" stroke-width="3" stroke-linejoin="round">
  <path d={star(206, 56, 20)} />
  <path d={star(262, 122, 24)} />
  <path d={star(230, 168, 18)} />
</g>
