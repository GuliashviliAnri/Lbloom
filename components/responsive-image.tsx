'use client';
/* eslint-disable @next/next/no-img-element -- Prebuilt responsive WebP assets also work in the Sites runtime. */
import {useEffect,useRef,useState,type ComponentProps} from 'react';
import manifest from '@/lib/image-assets.json';
import catalogManifest from '@/lib/catalog-image-assets.json';
const assets={...manifest,...catalogManifest} as Record<string,{src:string;srcSet:string;avifSrcSet?:string;width:number;height:number}>;
/**
 * Every image gets explicit width/height (prebuilt size, or the caller's hint) so the page never jumps,
 * and loads lazily unless it is marked as the first visible image (fetchPriority="high" or loading="eager").
 * If a photo is missing or cannot be decoded it is hidden, so the frame's placeholder (a light background
 * with a leaf, see .photo-frame rules in globals.css) shows instead of an empty white box.
 */

function storageSrcSet(src:unknown){
 if(typeof src!=='string')return undefined;
 const match=src.match(
  /^(https:\/\/sdmnhcjtppqkmdvkzocm\.supabase\.co\/storage\/v1\/object\/public\/product-images\/v2\/[a-f0-9-]+\/)([0-9-]+)\/([0-9]+)\.webp$/
 );
 if(!match)return undefined;
 return match[2].split('-')
  .map(width=>`${match[1]}${match[2]}/${width}.webp ${width}w`)
  .join(', ');
}

export default function ResponsiveImage({src,alt='',sizes='(max-width:767px) 72vw, (max-width:1023px) 46vw, 25vw',loading,fetchPriority,width=800,height=800,onError,ref:outerRef,...props}:ComponentProps<'img'>){
 const asset=typeof src==='string'?assets[src]:undefined;
 const [failed,setFailed]=useState(false);
 const ref=useRef<HTMLImageElement|null>(null);
 // Keep the caller's ref working (the product gallery reads its main photo through it).
 const setRef=(node:HTMLImageElement|null)=>{ref.current=node;if(typeof outerRef==='function')outerRef(node);else if(outerRef)outerRef.current=node;};
 // An image that already failed before the page became interactive never fires onError again.
 useEffect(()=>{const img=ref.current;if(img?.complete&&img.naturalWidth===0&&img.currentSrc)setFailed(true)},[src]);
 if(!src||failed)return null;
 const img = <img ref={setRef} decoding="async" loading={loading??(fetchPriority==='high'?'eager':'lazy')} fetchPriority={fetchPriority} width={asset?.width??width} height={asset?.height??height} {...props} src={asset?.src??src} alt={alt} srcSet={asset?.srcSet??storageSrcSet(src)} sizes={asset||storageSrcSet(src)?sizes:undefined} onError={event=>{setFailed(true);onError?.(event)}}/>;

 return asset?.avifSrcSet
  ? <picture style={{display:'contents'}}>
      <source
        type="image/avif"
        srcSet={asset.avifSrcSet}
        sizes={sizes}
      />
      {img}
    </picture>
  : img;
}
