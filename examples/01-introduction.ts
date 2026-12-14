import { exhibitInput, lookupExhibit } from '../src/catalog.js';

export function introduction(name = 'meteorite') {
  const request = exhibitInput.safeParse({ name });
  if (!request.success) return 'Choose telescope or meteorite.';
  const observation = lookupExhibit(request.data);
  return `${name}: ${observation.room}, closes at ${observation.closes}.`;
}
