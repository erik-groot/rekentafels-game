<svelte:options namespace="svg" />

<script lang="ts">
  const tulips = [
    { x: 36, y: 64, c: '#E07A5F' },
    { x: 76, y: 38, c: '#F2CC8F' },
    { x: 116, y: 60, c: '#F4A6B8' },
  ];
</script>

<!-- Bloemenvaas, 150 × 260 -->
<g stroke="#4E7563" stroke-width="4" stroke-linecap="round" fill="none">
  <path d="M75 150 Q60 100 36 60 M75 150 Q78 90 76 34 M75 150 Q96 100 116 56" />
</g>
<g fill="#6E9F63" stroke="#4E7563" stroke-width="2.5">
  <path d="M56 112 Q30 104 28 84 Q50 90 56 112 Z" /><path d="M94 116 Q120 108 124 88 Q100 94 94 116 Z" />
</g>
{#each tulips as t, i (i)}
  <path d="M{t.x - 16} {t.y} Q{t.x - 18} {t.y - 26} {t.x - 8} {t.y - 32} L{t.x} {t.y - 18} L{t.x + 8} {t.y - 32} Q{t.x + 18} {t.y - 26} {t.x + 16} {t.y} Q{t.x} {t.y + 14} {t.x - 16} {t.y} Z" fill={t.c} stroke="#8C4F3A" stroke-width="3" stroke-linejoin="round" />
{/each}
<path d="M40 152 Q20 200 46 252 H104 Q130 200 110 152 Z" fill="#81B29A" stroke="#4E7563" stroke-width="4" stroke-linejoin="round" />
<rect x="36" y="142" width="78" height="16" rx="7" fill="#93C2AA" stroke="#4E7563" stroke-width="4" />
<path d="M48 180 Q40 210 54 236" stroke="#CDE7DD" stroke-width="6" fill="none" stroke-linecap="round" />
