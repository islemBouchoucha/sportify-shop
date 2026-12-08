import { Component, computed, input } from '@angular/core';

const ICONS: Record<string, string> = {
  truck: 'M10 17h4V5H2v12h3 M14 9h5l3 3.5V17h-2 M14 17h1 M5 17.5a2.5 2.5 0 1 0 5 0a2.5 2.5 0 1 0-5 0 M15.5 17.5a2.5 2.5 0 1 0 5 0a2.5 2.5 0 1 0-5 0',
  shield: 'M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z M9 12l2 2 4-4',
  refresh: 'M3 12a9 9 0 1 0 3-6.7L3 8 M3 3v5h5',
  chat: 'M21 11.5a8.4 8.4 0 0 1-9 8.4 8.5 8.5 0 0 1-3.8-.9L3 21l1.9-5.7A8.4 8.4 0 0 1 12 3a8.4 8.4 0 0 1 9 8.5z',
  dumbbell: 'M6.5 6.5v11 M17.5 6.5v11 M3.5 9v6 M20.5 9v6 M6.5 12h11',
  running: 'M22 12h-4l-3 9L9 3l-3 9H2',
  football: 'M12 2a10 10 0 1 0 0 20a10 10 0 1 0 0-20 M12 8l3.5 2.5-1.3 4H9.8l-1.3-4z M12 8V2 M15.5 10.5L21 9 M14.2 14.5l3.3 4.5 M9.8 14.5L6.5 19 M8.5 10.5L3 9',
  swim: 'M2 8c2 0 2-2 4-2s2 2 4 2 2-2 4-2 2 2 4 2 2-2 4-2 M2 14c2 0 2-2 4-2s2 2 4 2 2-2 4-2 2 2 4 2 2-2 4-2 M2 20c2 0 2-2 4-2s2 2 4 2 2-2 4-2 2 2 4 2 2-2 4-2',
  boxing: 'M7 10a5 5 0 0 1 10 0v6a4 4 0 0 1-4 4h-2a4 4 0 0 1-4-4z M8 20v2h8v-2 M9 13h6',
  search: 'M11 4a7 7 0 1 0 0 14a7 7 0 1 0 0-14 M20 20l-3.5-3.5',
  pin: 'M12 21s7-6.2 7-11a7 7 0 1 0-14 0c0 4.8 7 11 7 11z M12 7.5a2.5 2.5 0 1 0 0 5a2.5 2.5 0 1 0 0-5',
  clock: 'M12 3a9 9 0 1 0 0 18a9 9 0 1 0 0-18 M12 7v5l3 2',
  x: 'M18 6L6 18 M6 6l12 12',
  check: 'M20 6L9 17l-5-5',
  arrow: 'M5 12h14 M13 6l6 6-6 6',
  star: 'M12 2l3 6.9 7.5.7-5.7 5 1.7 7.4L12 18l-6.5 4 1.7-7.4-5.7-5 7.5-.7z',
  tag: 'M20.6 13.4l-7.2 7.2a2 2 0 0 1-2.8 0L3 13V3h10l7.6 7.6a2 2 0 0 1 0 2.8z M7.5 7.5h.01',
};

@Component({
  selector: 'app-icon',
  template: `
    <svg [attr.width]="size()" [attr.height]="size()" viewBox="0 0 24 24" fill="none"
         stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <path [attr.d]="path()" />
    </svg>`,
  styles: [`:host { display: inline-flex; line-height: 0; } svg { display: block; }`]
})
export class Icon {
  name = input.required<string>();
  size = input(22);
  path = computed(() => ICONS[this.name()] ?? '');
}
