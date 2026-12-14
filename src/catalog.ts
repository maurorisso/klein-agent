import { tool } from 'ai';
import { z } from 'zod';

const exhibits = {
  telescope: { room: 'North Gallery', closes: '17:00' },
  meteorite: { room: 'West Gallery', closes: '16:00' },
};

export const exhibitInput = z.object({ name: z.enum(['telescope', 'meteorite']) });

export function lookupExhibit({ name }: z.infer<typeof exhibitInput>) {
  return exhibits[name];
}

export const catalogTools = {
  lookup_exhibit: tool({
    description: 'Find the gallery and closing time for a museum exhibit.',
    inputSchema: exhibitInput,
    execute: async input => lookupExhibit(input),
  }),
};
