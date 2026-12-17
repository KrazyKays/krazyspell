# Bons et mauvais tests (Vitest)

Adapté de Matt Pocock (voir `.claude/CREDITS.md`).

## Bon : comportement observable
```ts
test('un sort de feu inflige le double à une cible gelée', () => {
  const cible = creerCible({ pv: 100, etat: 'gele' });
  expect(lancerSort(cible, sorts.feu).pv).toBe(80); // feu = 10, doublé
});
```
Interface publique uniquement, décrit le QUOI, une assertion logique.

## Mauvais : détail d'implémentation
```ts
test('lancerSort appelle calculerMultiplicateur', () => {
  const spy = vi.spyOn(interne, 'calculerMultiplicateur');
  lancerSort(cible, sorts.feu);
  expect(spy).toHaveBeenCalled();
});
```
Signaux : mock d'un module interne, nombre ou ordre d'appels, nom qui décrit le COMMENT.

## Mauvais : tautologique
```ts
test('le score additionne les points', () => {
  const points = [10, 5];
  expect(score(points)).toBe(points.reduce((a, b) => a + b, 0)); // recalcule comme le code
});
```
## Bon : attendu indépendant
```ts
test('le score additionne les points', () => {
  expect(score([10, 5])).toBe(15);
});
```

## Hasard et temps
Injecter un générateur à graine (`creerRng(42)`) et un `delta` explicite plutôt que `Math.random()` / l'horloge réelle : les tests restent déterministes.
