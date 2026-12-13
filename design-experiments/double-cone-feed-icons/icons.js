const itemIcons={
 Person:'<circle cx="12" cy="8" r="4"/><path d="M4 21v-2a8 8 0 0 1 16 0v2"/>',
 Paper:'<path d="M5 26V3h19"/><path class="formula-mark" d="M13 7c-3-1-3 2-3 5s0 6-3 5M15 10h5M15 13h5"/><path d="M8 21h12"/>',
 Event:'<circle cx="8" cy="10" r="3"/><path d="M1 24v-4a7 7 0 0 1 14 0v4"/><path d="M14 1h8a1 1 0 0 1 1 1v6a1 1 0 0 1-1 1h-4l-4 3V9h-1V2a1 1 0 0 1 1-1Z"/>',
 Job:'<rect x="3" y="7" width="18" height="14" rx="2"/><path d="M8 7V4h8v3M3 12c5 4 13 4 18 0M10 14h4"/>'
};
let typeIconSequence=0;
function itemType(type){const clipId=`type-cone-${++typeIconSequence}`;return `<span class="type item-type item-type-${type.toLowerCase()}"><svg viewBox="0 0 40 40" aria-hidden="true" focusable="false"><defs><clipPath id="${clipId}"><path d="M20 3 37 20 20 37 3 20Z"/></clipPath></defs><g clip-path="url(#${clipId})"><g class="type-glyph" transform="translate(8 13)">${itemIcons[type]||''}</g></g><path class="cone-frame" d="M20 2 38 20 20 38 2 20Z"/></svg><span>${escapeText(type)}</span></span>`}

