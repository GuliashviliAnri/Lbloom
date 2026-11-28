import {pageMetadata,pageTitle,businessData} from '@/lib/seo';
import StructuredData from '@/components/structured-data';
import {catalog} from '@/lib/catalog';
import {Shell} from '@/components/site';
import ContactDetails from '@/components/contact-details';
export const revalidate=86400;
export const metadata=pageMetadata(pageTitle("კონტაქტი და ლოკაცია"), "Lbloom-ის საბაღე ცენტრი: რაფიელ აგლაძის 16ა, ელიავას ბაზრობა, თბილისი. ტელეფონი 574 240 286, ღიაა ყოველდღე 10:00–19:00. ნახეთ რუკა და მარშრუტი.", "/contact");

export default async function Page(){const d=await catalog('settings');return <Shell settings={d.settings}>{d.connected&&<StructuredData data={businessData(d.settings)}/>}<ContactDetails settings={d.settings}/></Shell>}
