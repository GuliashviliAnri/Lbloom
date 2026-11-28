import type {Metadata} from 'next';
import type {Item,Service,Settings,GardenStory} from './types';
import {publicSiteOrigin} from './story-sharing';
import {hasDiscount} from './pricing';
import {itemVariants,cheapestVariant,variantPrice} from './variants';
import {heightInCentimeters} from './measurements';
import {fitDescription} from './seo-text';
export {fitDescription};
export const siteName='Lbloom საბაღე ცენტრი';
export function siteUrl(path='/'){
 let base='https://lbloom.ge';
 try{const candidate=new URL(publicSiteOrigin);if(['https:','http:'].includes(candidate.protocol))base=candidate.origin;}catch{}
 return new URL(path,base).href;
}
export const siteDescription='LBLOOM: საბაღე ცენტრი თბილისში. მცენარეები, ეზოს ავეჯი და რჩევები თქვენი ეზოსთვის. ნახეთ პროდუქცია, ფასები და დაგვიკავშირდით.';
export const brand='Lbloom';
function formatPrice(value:number){return Number.isInteger(value)?String(value):value.toFixed(2);}
/** Size and current price shown in product titles: the cheapest size when a product has several. */
export function productTitleParts(item:Item,furniture=false){
 const cheapest=cheapestVariant(itemVariants(item));
 const price=cheapest?variantPrice(cheapest):hasDiscount(item.price,item.sale_price)?item.sale_price:item.price;
 const details=furniture?(item.dimensions_or_set_details??'').trim():heightInCentimeters(item.height??'');
 const size=cheapest?cheapest.size:details.length<=30&&!/დაგვიკავშირდით/.test(details)?details:'';
 return {size,price:typeof price==='number'&&Number.isFinite(price)?price:null};
}
export function productTitle(item:Item,furniture=false){
 const {size,price}=productTitleParts(item,furniture);
 return [item.name,size].map(part=>part.replace(/\s+/g,' ').trim()).filter(Boolean).join(' ')+(price!==null?', '+formatPrice(price)+' ₾':'')+' | Lbloom';
}
export const categoryTitle=(category:string)=>category+': ფასები და ზომები | '+brand;
export const pageTitle=(title:string)=>title+' | '+brand;
export function summary(value:string,fallback=siteDescription){return value.replace(/\s+/g,' ').trim().slice(0,180)||fallback;}
export function safeImage(value:string){if(!value.trim())return undefined;try{const url=new URL(value,siteUrl());return ['https:','http:'].includes(url.protocol)?url.href:undefined;}catch{return undefined;}}
/** `title` is the complete <title>; the canonical URL is always the page's own absolute URL. */
// Placeholder share image (1200×630 JPG); replace the file with a real photo of the garden centre.
export const defaultOgImage={url:'/og/lbloom-default.jpg',width:1200,height:630};
/** Open Graph image: a page's own photo, or the default share image with its known size. */
export function ogImage(image:string|undefined,alt:string){
 const own=image?safeImage(image):undefined;
 return own?{url:own,alt}:{url:siteUrl(defaultOgImage.url),width:defaultOgImage.width,height:defaultOgImage.height,alt};
}
export function pageMetadata(title:string,description:string,path:string,image?:string,canonicalPath=path,type:'website'|'article'='website'):Metadata{
 const url=siteUrl(canonicalPath);const cover=ogImage(image,title);description=fitDescription(description);
 return {title:{absolute:title},description,alternates:{canonical:url},openGraph:{type,title,description,url,siteName,locale:'ka_GE',images:[cover]},twitter:{card:'summary_large_image',title,description,images:[cover]}};
}
export function productMetadata(item:Item,furniture=false){return pageMetadata(productTitle(item,furniture),summary(item.description,item.name+': '+(furniture?'ეზოს ავეჯი':'მცენარე')+' Lbloom-ის საბაღე ცენტრში. ნახეთ ფასი და პროდუქტის დეტალები.'),(furniture?'/furniture/':'/plants/')+encodeURIComponent(item.slug),item.image_url);}
export function serviceMetadata(service:Service){return pageMetadata(pageTitle(service.title),summary(service.description),'/services/'+encodeURIComponent(service.slug),service.image_url);}
export function breadcrumbData(entries:{name:string;path:string}[]){return {'@context':'https://schema.org','@type':'BreadcrumbList',itemListElement:entries.map((entry,index)=>({'@type':'ListItem',position:index+1,name:entry.name,item:siteUrl(entry.path)}))};}
// Fixed store details for the GardenStore schema on the home and contact pages.
export {phoneHref} from './phone';
export const store={name:brand,telephone:'+995574240286',streetAddress:'რაფიელ აგლაძის 16ა',addressLocality:'თბილისი',addressCountry:'GE',opens:'10:00',closes:'19:00'};
export function businessData(settings:Pick<Settings,'facebook_url'|'instagram_url'|'google_maps_url'>){
 // Same social profiles the footer links to.
 const sameAs=[settings.facebook_url,settings.instagram_url].filter(value=>/^https?:\/\//.test(value));
 return {'@context':'https://schema.org','@type':'GardenStore','@id':siteUrl('/#business'),name:store.name,alternateName:['LBLOOM','ელბლუმი','ლბლუმი'],url:siteUrl(),logo:siteUrl('/logo-mark.webp'),image:siteUrl('/logo-mark.webp'),description:siteDescription,telephone:store.telephone,
  address:{'@type':'PostalAddress',streetAddress:store.streetAddress,addressLocality:store.addressLocality,addressCountry:store.addressCountry},
  // Open every day.
  openingHoursSpecification:[{'@type':'OpeningHoursSpecification',dayOfWeek:['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday'],opens:store.opens,closes:store.closes}],
  // TODO(owner): add geo once the exact pin is confirmed, e.g. geo:{'@type':'GeoCoordinates',latitude:…,longitude:…}.
  sameAs:sameAs.length?sameAs:undefined,hasMap:settings.google_maps_url||undefined};
}
export function websiteData(){return {'@context':'https://schema.org','@type':'WebSite','@id':siteUrl('/#website'),name:siteName,alternateName:'LBLOOM',url:siteUrl(),inLanguage:'ka-GE',publisher:{'@id':siteUrl('/#business')}};}
export function productData(item:Item,furniture=false){
 const url=siteUrl((furniture?'/furniture/':'/plants/')+encodeURIComponent(item.slug));
 const {price}=productTitleParts(item,furniture);
 const images=[item.image_url,...item.gallery_images].filter(Boolean).map(safeImage).filter(Boolean);
 return {'@context':'https://schema.org','@type':'Product',name:item.name,description:summary(item.description),image:images.length?images:undefined,url,sku:item.id,
  // A request-only product has no invented price or availability promise.
  offers:typeof price==='number'&&Number.isFinite(price)&&price>=0?{'@type':'Offer',url,price:String(price),priceCurrency:'GEL',availability:item.is_in_stock?'https://schema.org/InStock':'https://schema.org/OutOfStock',seller:{'@id':siteUrl('/#business'),name:brand}}:undefined};
}
export function articleData(story:GardenStory){
 const date=(value?:string)=>value&&Number.isFinite(Date.parse(value))?new Date(value).toISOString():undefined;
 return {'@context':'https://schema.org','@type':'Article',headline:story.title,description:summary(story.excerpt||story.body),image:safeImage(story.image_url),datePublished:date(story.created_at),dateModified:date(story.updated_at),inLanguage:'ka-GE',mainEntityOfPage:siteUrl('/garden-stories/'+encodeURIComponent(story.slug)),author:{'@type':'Organization',name:'Lbloom',url:siteUrl()},publisher:{'@type':'Organization',name:siteName,url:siteUrl(),logo:{'@type':'ImageObject',url:siteUrl('/logo-mark.webp')}}};
}
export function serializeJsonLd(data:unknown){return JSON.stringify(data).replace(/</g,'\\u003c');}
