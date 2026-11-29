/** Product slugs that changed. The old URL 301-redirects straight to the current one (see next.config.ts). */
export const plantSlugRedirects:Record<string,string>={
 // The product is "ემონიმუსი" again; the short-lived "evonimusi" URL points back to it (one hop, no chain).
 'evonimusi-2ba345ba-3477-4c72-8416-a92f0d88555f':'emonimusi-2ba345ba-3477-4c72-8416-a92f0d88555f'
};
/** Before the database row is renamed, the current slug still finds the product under its previous slug. */
export const previousPlantSlug=(slug:string)=>Object.keys(plantSlugRedirects).find(old=>plantSlugRedirects[old]===slug);
