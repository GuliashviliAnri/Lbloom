/* eslint-disable @next/next/no-img-element -- Prebuilt responsive WebP assets also work in the Sites runtime. */
import type {ComponentProps} from 'react';
import manifest from '@/lib/image-assets.json';
const assets=manifest as Record<string,{src:string;srcSet:string;width:number;height:number}>;
/**
 * Every image gets explicit width/height (prebuilt size, or the caller's hint) so the page never jumps,
 * and loads lazily unless it is marked as the first visible image (fetchPriority="high" or loading="eager").
 */
export default function ResponsiveImage({src,alt='',sizes='(max-width:767px) 72vw, (max-width:1023px) 46vw, 25vw',loading,fetchPriority,width=800,height=800,...props}:ComponentProps<'img'>){
 const asset=typeof src==='string'?assets[src]:undefined;
 return <img decoding="async" loading={loading??(fetchPriority==='high'?'eager':'lazy')} fetchPriority={fetchPriority} width={asset?.width??width} height={asset?.height??height} {...props} src={asset?.src??src} alt={alt} srcSet={asset?.srcSet} sizes={asset?sizes:undefined}/>;
}
