import {MapPin,Clock,Truck} from 'lucide-react';
/* eslint-disable @next/next/no-html-link-for-pages -- Native links preserve navigation in the Sites runtime. */
import type {Settings,GardenStory} from '@/lib/types';
import HeroSlideshow from './hero-slideshow';
import ResponsiveImage from './responsive-image';
import {georgianAddress} from '@/lib/shop';
// Real photo of the garden centre (from the "ელბლუმი" story). The owner can replace it in
// admin → საიტის ინფორმაცია → "მთავარი გვერდის ფოტო".
export const defaultHeroImage='https://sdmnhcjtppqkmdvkzocm.supabase.co/storage/v1/object/public/product-images/64124d2c-55b1-4f6a-aa54-d8b780e1648e.webp';
/** Home page top (lb-HeroStories.png, variant 1): H1, subtitle, two buttons and an info line;
 * on the right the 4 latest articles as a slideshow (the garden-centre photo only if there are none). */
export default function HomeHero({settings:s,stories=[]}:{settings:Settings;stories?:GardenStory[]}){
 const address=georgianAddress(s.address);
 const photo=s.hero_image_url?.trim()||defaultHeroImage;
 return <section className="container home-hero">
  <div className="home-hero-copy">
   <h1>Lbloom: საბაღე ცენტრი ელიავას ბაზრობაზე, თბილისი</h1>
   <p>მცენარეები, ეზოს ავეჯი და პროფესიონალური სერვისები ერთ სივრცეში.</p>
   <div className="home-hero-actions"><a className="button" href="/plants">მცენარეები</a><a className="button secondary" href="/furniture">ეზოს ავეჯი</a></div>
   <ul className="home-hero-info"><li><MapPin size={15} aria-hidden="true"/>{address}</li><li><Clock size={15} aria-hidden="true"/>ყოველდღე {s.working_hours}</li><li><Truck size={15} aria-hidden="true"/>მიტანა Yandex-ით</li></ul>
  </div>
  {stories.length?<HeroSlideshow stories={stories}/>:<div className="home-hero-photo"><ResponsiveImage src={photo} alt="Lbloom-ის საბაღე ცენტრი ელიავას ბაზრობაზე" width={1448} height={1086} sizes="(max-width:767px) 100vw, 50vw" fetchPriority="high"/></div>}
 </section>;
}
