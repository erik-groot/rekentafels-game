<svelte:options namespace="svg" />

<script lang="ts">
  const star = (x: number, y: number, r: number) =>
    Array.from({ length: 10 }, (_, i) => {
      const a = (Math.PI / 5) * i - Math.PI / 2;
      const rr = i % 2 ? r * 0.45 : r;
      return `${i ? 'L' : 'M'}${(x + rr * Math.cos(a)).toFixed(1)} ${(y + rr * Math.sin(a)).toFixed(1)}`;
    }).join(' ') + ' Z';
</script>

<!-- Koelkast, 240 × 420 -->
<g stroke="#5B6B7F" stroke-width="4" stroke-linejoin="round">
  <rect x="40" y="400" width="20" height="18" rx="4" fill="#5B6B7F" />
  <rect x="180" y="400" width="20" height="18" rx="4" fill="#5B6B7F" />
  <rect x="14" y="6" width="212" height="398" rx="24" fill="#CDE7DD" />
  <path d="M14 150 H226" />
</g>
<g stroke="#5B6B7F" stroke-width="10" stroke-linecap="round">
  <path d="M196 60 V112 M196 186 V270" />
</g>
<path d="M34 30 Q34 20 46 20" stroke="#fff" stroke-width="7" fill="none" stroke-linecap="round" opacity=".8" />
<!-- tekening en magneetjes -->
<rect x="44" y="190" width="92" height="110" fill="#FFFCF6" stroke="#8C7B68" stroke-width="2.5" transform="rotate(-4 90 245)" />
<circle cx="90" cy="194" r="8" fill="#E07A5F" stroke="#5B4636" stroke-width="2" />
<path d="M56 290 Q90 240 126 286" stroke="#81B29A" stroke-width="6" fill="none" stroke-linecap="round" />
<circle cx="72" cy="234" r="13" fill="#F2C14E" />
<path d="M110 236 C 98 226 100 214 110 220 C 120 214 122 226 110 236 Z" fill="#E07A5F" />
<g stroke="#5B4636" stroke-width="2.5">
  <rect x="50" y="60" width="26" height="26" rx="6" fill="#B5A0D4" />
  <circle cx="120" cy="90" r="13" fill="#F4A6B8" />
  <path d={star(150, 336, 16)} fill="#F2C14E" stroke-linejoin="round" />
</g>
