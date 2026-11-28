/* eslint-disable @next/next/no-html-link-for-pages -- Native links preserve navigation in the Sites runtime. */
import {Search} from 'lucide-react';
import type {Metadata} from 'next';
import {StatusPage} from '@/components/status-page';
// Next.js answers unknown URLs and notFound() with HTTP 404 and this page; it must not be indexed.
export const metadata:Metadata={title:{absolute:'გვერდი ვერ მოიძებნა | Lbloom'},robots:{index:false,follow:true}};
export default function NotFound(){
 return <>
  <StatusPage title="ეს გვერდი ჩვენთან ვერ გაიზარდა" text="შეიძლება ბმული შეიცვალა ან პროდუქტი აღარ გვაქვს. სცადე ძიება ან აირჩიე კატეგორია.">
   <form className="status-search" action="/plants" method="get" role="search">
    <label className="sr-only" htmlFor="status-search">მცენარის ან ავეჯის ძიება</label>
    <Search size={20} aria-hidden="true"/>
    <input id="status-search" name="q" type="search" placeholder="მოძებნე მცენარე ან ავეჯი" enterKeyHint="search"/>
    <button type="submit">ძიება</button>
   </form>
   <nav className="status-links" aria-label="სწრაფი ბმულები"><a className="button" href="/">მთავარ გვერდზე</a><a className="button secondary" href="/plants">მცენარეები</a><a className="button secondary" href="/furniture">ეზოს ავეჯი</a><a className="button secondary" href="/contact">კონტაქტი</a></nav>
  </StatusPage>
 </>;
}
