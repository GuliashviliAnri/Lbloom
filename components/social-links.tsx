import {BrandIcon} from './brand-icons';
import type {Settings} from '@/lib/types';
export function FacebookIcon(){return <BrandIcon brand="facebook"/>}
function InstagramIcon(){return <BrandIcon brand="instagram"/>}
export default function SocialLinks({settings,compact=false}:{settings:Pick<Settings,'facebook_url'|'instagram_url'>;compact?:boolean}){
 const networks=[{name:'Facebook',url:settings.facebook_url,icon:<FacebookIcon/>,pending:'Facebook-ის ბმული მალე დაემატება'},{name:'Instagram',url:settings.instagram_url,icon:<InstagramIcon/>,pending:'Instagram-ის ბმული მალე დაემატება'}];
 return <div className={'social-links'+(compact?' social-links-compact':'')} aria-label="სოციალური ქსელები">{networks.map(network=>network.url?<a className={"social-"+network.name.toLowerCase()} key={network.name} href={network.url} target="_blank" rel="noopener noreferrer" aria-label={network.name+': LBLOOM'} title={network.name}>{network.icon}<span>{network.name}</span></a>:<span key={network.name} className="social-link-pending" aria-disabled="true" title={network.pending}>{network.icon}<span>{network.name}</span></span>)}</div>;
}
