import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';

import { showcaseLabels as L } from './labels';

// Vitest runs from the project root.
const read = (path: string) => readFileSync(resolve(process.cwd(), path), 'utf8');

/**
 * The animation types and clicks real texts. These checks fail when a screen
 * is renamed, so the showcase never shows something the system does not say.
 */
describe('showcase labels match the real screens', () => {
  const cases: [string, string, string[]][] = [
    [
      'packages page',
      'src/features/packages/packages-page.tsx',
      [
        L.packages.open,
        L.packages.dialog,
        L.packages.descriptionField,
        L.packages.unitField,
        L.packages.submit,
        L.packages.rowAction,
        L.packages.pickUpAction,
        L.packages.confirmTitle,
        L.packages.confirm,
      ],
    ],
    [
      'reservations page',
      'src/features/reservations/reservations-page.tsx',
      [
        L.reservations.open,
        L.reservations.dialog,
        L.reservations.spaceField,
        L.reservations.dateField,
        L.reservations.startField,
        L.reservations.endField,
        L.reservations.submit,
      ],
    ],
    [
      'visitors page',
      'src/features/visitors/visitors-page.tsx',
      [
        L.visitors.open,
        L.visitors.dialog,
        L.visitors.nameField,
        L.visitors.unitField,
        L.visitors.submit,
        L.visitors.rowAction,
        L.visitors.exitAction,
        L.visitors.exitTitle,
      ],
    ],
    [
      'notices page',
      'src/features/notices/notices-page.tsx',
      [
        L.notices.open,
        L.notices.dialog,
        L.notices.titleField,
        L.notices.categoryField,
        L.notices.statusField,
        L.notices.bodyField,
        L.notices.submit,
      ],
    ],
    [
      'status labels',
      'src/lib/format.ts',
      [
        L.packages.waiting,
        L.packages.pickedUp,
        L.reservations.confirmed,
        L.visitors.inside,
        L.visitors.closed,
        L.notices.status,
      ],
    ],
    [
      'navigation',
      'src/app/navigation.tsx',
      [L.packages.nav, L.reservations.nav, L.visitors.nav, L.notices.nav],
    ],
    ['reservation rules', 'backend/app/services/reservations.py', [L.reservations.conflict]],
    ['demo data', 'backend/app/bootstrap.py', [L.reservations.space]],
  ];

  for (const [name, path, labels] of cases) {
    it(`${name} contains every label the animation uses`, () => {
      const source = read(path);
      for (const label of labels) {
        expect(source, `"${label}" missing in ${path}`).toContain(label);
      }
    });
  }
});
