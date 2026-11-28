/** Product slugs that were renamed. The old URL 301-redirects to the new one (see next.config.ts). */
export const plantSlugRedirects:Record<string,string>={
 'emonimusi-2ba345ba-3477-4c72-8416-a92f0d88555f':'evonimusi-2ba345ba-3477-4c72-8416-a92f0d88555f'
};
/** Before the database rename is applied, the new slug still finds the product under its old slug. */
export const previousPlantSlug=(slug:string)=>Object.keys(plantSlugRedirects).find(old=>plantSlugRedirects[old]===slug);
