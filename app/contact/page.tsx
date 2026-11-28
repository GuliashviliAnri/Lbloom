import {pageMetadata,pageTitle,businessData} from '@/lib/seo';
import StructuredData from '@/components/structured-data';
import {catalog} from '@/lib/catalog';
import {georgianAddress} from '@/lib/shop';
import {Shell,LocationSection} from '@/components/site';
export const revalidate=86400;
export const metadata=pageMetadata(pageTitle("კონტაქტი და ლოკაცია"), "Lbloom-ის საბაღე ცენტრი: რაფიელ აგლაძის 16ა, ელიავას ბაზრობა, თბილისი. ტელეფონი 574 240 286, ღიაა ყოველდღე 10:00-19:00. ნახეთ რუკა და მარშრუტი.", "/contact");
// Same contact block and map as on the home page (lb-ContactV2.png), with an H1 above it.
export default async function Page(){const d=await catalog('settings');const settings={...d.settings,address:georgianAddress(d.settings.address)};return <Shell settings={settings}>{d.connected&&<StructuredData data={businessData(d.settings)}/>}<section className="container section contact-page"><h1>კონტაქტი</h1><p className="contact-intro">ელიავას ბაზრობაზე ვართ. დაგვირეკე, მოგვწერე ან მოდი და ნახე ცოცხლად.</p><LocationSection settings={settings} variant="page"/></section></Shell>}
