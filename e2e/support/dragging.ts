import { expect, type Locator, type Page } from '@playwright/test';

import { type Status } from '@/features/tasks';

import { cardOf, columnOf } from './app';

export interface Point {
  x: number;
  y: number;
}

export function handleOf(page: Page, title: string): Locator {
  return page.getByRole('button', { name: `Move ${title}`, exact: true });
}

export async function centreOf(locator: Locator): Promise<Point> {
  const box = await locator.boundingBox();
  if (!box) throw new Error('This element is not on the page.');
  return { x: box.x + box.width / 2, y: box.y + box.height / 2 };
}

/** A point on the grip of a card, in its upper or lower part, for a card held by its handle. */
export async function besideCard(page: Page, title: string, side: 'above' | 'below') {
  const card = await cardOf(page, title).boundingBox();
  const grip = await centreOf(handleOf(page, title));
  if (!card) throw new Error(`There is no card called ${title}.`);
  const offset = side === 'above' ? -card.height / 4 : (card.height * 3) / 4;
  return { x: grip.x, y: grip.y + offset };
}

/** Picks a card up with the mouse. */
export async function pickUp(page: Page, title: string) {
  const start = await centreOf(handleOf(page, title));
  await page.mouse.move(start.x, start.y);
  await page.mouse.down();
  await page.mouse.move(start.x + 8, start.y, { steps: 2 });
  await expect(announcement(page)).toContainText(title);
}

/** Picks a card up with the keyboard. */
export async function pickUpByKey(page: Page, title: string) {
  await handleOf(page, title).focus();
  await page.keyboard.press('Space');
  await expect(announcement(page)).toContainText(`Picked up ${title}`);
  // dnd-kit announces the card first, and listens for the arrow keys from a timer it has already set.
  // This timer comes after that one. A person cannot press a key in between, but a test can.
  await page.evaluate(() => new Promise((resolve) => setTimeout(resolve)));
}

export async function dragTo(page: Page, point: Point) {
  await page.mouse.move(point.x, point.y, { steps: 10 });
}

/** Lets go of a card, and waits until it has settled in its place. Until then the other cards move too. */
export async function drop(page: Page, title: string) {
  await page.mouse.up();
  // While the held copy slides into place, the title is on the page twice.
  await expect(page.getByRole('heading', { level: 3, name: title, exact: true })).toHaveCount(1);
}

export async function centreOfColumn(page: Page, status: Status): Promise<Point> {
  return centreOf(columnOf(page, status));
}

/** What a screen reader was last told about a drag. */
export function announcement(page: Page): Locator {
  return page.locator('[id^="DndLiveRegion"]');
}

/** Moves a finger over the screen. Playwright has no call for this, so it uses the browser's own. */
export async function swipe(page: Page, from: Point, to: Point) {
  const client = await page.context().newCDPSession(page);
  const send = (type: 'touchStart' | 'touchMove' | 'touchEnd', points: Point[]) =>
    client.send('Input.dispatchTouchEvent', { type, touchPoints: points });
  const steps = 12;
  await send('touchStart', [from]);
  for (let step = 1; step <= steps; step += 1) {
    const part = step / steps;
    await send('touchMove', [
      { x: from.x + (to.x - from.x) * part, y: from.y + (to.y - from.y) * part },
    ]);
  }
  await send('touchEnd', []);
  await client.detach();
}
