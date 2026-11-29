import {pageMetadata,pageTitle,breadcrumbData} from '@/lib/seo';
import StructuredData from '@/components/structured-data';
import {catalog} from '@/lib/catalog';
import {Shell} from '@/components/site';
export const revalidate=86400;
export const metadata=pageMetadata(pageTitle('კონფიდენციალურობა'),'როგორ მუშაობს Lbloom-ის საიტი თქვენს მონაცემებთან: ჩემი ეზოს სია ინახება მხოლოდ თქვენს ბრაუზერში, შეკვეთა WhatsApp-ით ხდება, ანგარიში საჭირო არ არის.','/privacy');
// Plain facts about what the site does; the owner should review this text.
export default async function Page(){const d=await catalog('settings');return <Shell settings={d.settings}>{d.connected&&<StructuredData data={breadcrumbData([{name:'მთავარი',path:'/'},{name:'კონფიდენციალურობა',path:'/privacy'}])}/>}
 <section className="container section page-section privacy-page">
  <h1>კონფიდენციალურობა</h1>
  <p>Lbloom-ის საიტზე ანგარიშის შექმნა საჭირო არ არის და ჩვენ არ ვითხოვთ თქვენს პირად მონაცემებს.</p>
  <h2>ჩემი ეზოს სია და ნახაზი</h2>
  <p>„ჩემი ეზოს“ სია და ეზოს ნახაზი ინახება მხოლოდ თქვენი ბრაუზერის მეხსიერებაში (localStorage). ისინი ჩვენს სერვერზე არ იგზავნება და შეგიძლიათ წაშალოთ ბრაუზერის მონაცემების გასუფთავებით.</p>
  <h2>შეკვეთა და კონტაქტი</h2>
  <p>შეკვეთა და კითხვები მოდის WhatsApp-ით, Messenger-ით ან ტელეფონით. ამ შემთხვევაში თქვენს მონაცემებს ამუშავებს შესაბამისი სერვისი და ჩვენ ვხედავთ მხოლოდ იმას, რასაც თავად მოგვწერთ.</p>
  <h2>სტატისტიკა და გარე სერვისები</h2>
  <p>სტატიების ნახვების რაოდენობას ვითვლით ანონიმურად. საიტზე გამოიყენება top.ge-ს მრიცხველი და Google Maps-ის რუკა, რომლებსაც საკუთარი წესები აქვთ.</p>
  <h2>კითხვები</h2>
  <p>თუ კითხვა გაქვთ, დაგვირეკეთ: {d.settings.phone}.</p>
 </section>
</Shell>}
