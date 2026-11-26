/**
 * Ingredient spellings that must still find the allergen.
 *
 * Modelled on the captured label corpus. A miss here renders "not found" for
 * someone who listed that allergen, which is the worst failure this app has.
 */
import { beforeEach, describe, expect, it } from 'vitest';
import type { Db } from '../../src/lib/server/db/driver.ts';
import { createMemoryDb } from '../../src/lib/server/db/index.ts';
import { matchIngredients } from '../../src/lib/server/allergens/match.ts';

let db: Db;
beforeEach(() => {
	db = createMemoryDb();
});

const slugs = (text: string) => matchIngredients(db, text).map((m) => m.slug);

describe('multi-word aliases tolerate the separator upstream happened to use', () => {
	it.each([
		['pine-nut', 'Pesto Sauce (Basil, Canola Oil, PINE-NUTS, Parmesan Cheese)'],
		['pine-nut', 'Basil, PINE\u00a0NUTS, Garlic'],
		['pine-nut', 'Basil, PINE  NUTS, Garlic'],
		['brazil-nut', 'Peanuts, Brazil-Nuts, Cashews, Almonds, Peanut Oil, Salt.'],
		['tree-nuts', 'Trail Mix (Raisins, TREE-NUTS, Salt)'],
		['mustard', 'VINEGAR, MUSTARD-SEED, TURMERIC.']
	])('finds %s in %j', (slug, text) => {
		expect(slugs(text)).toContain(slug);
	});
});
