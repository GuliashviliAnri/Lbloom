/* eslint-disable @next/next/no-html-link-for-pages -- Native links preserve navigation in the Sites runtime. */
import type {ReactNode} from 'react';
/** Decorative pot plant for the 404 and error pages (the only illustration on the site). */
export function PotPlant(){
 return <svg className="status-plant" viewBox="0 0 240 280" aria-hidden="true" focusable="false">
  <path d="M120 170 C118 130 110 100 84 78" fill="none" stroke="#7d9a6a" strokeWidth="7" strokeLinecap="round"/>
  <path d="M121 170 C124 128 140 104 176 92" fill="none" stroke="#7d9a6a" strokeWidth="7" strokeLinecap="round"/>
  <path d="M84 78 C70 62 50 62 38 70 C52 82 68 84 84 78Z" fill="#a9b98d"/>
  <path d="M176 92 C190 80 210 78 222 86 C206 98 190 100 176 92Z" fill="#a9b98d"/>
  <path d="M104 116 C88 120 76 140 78 162 C92 150 102 136 104 116Z" fill="#c9b783"/>
  <rect x="58" y="170" width="124" height="22" rx="5" fill="#d97c4f"/>
  <path d="M68 192 H172 L160 278 H80 Z" fill="#c9683f"/>
 </svg>;
}
/** Shared layout of the 404 and error pages (lb-Error404.png / lb-Error500.png). */
export function StatusPage({title,text,children}:{title:string;text:string;children:ReactNode}){
 return <div className="status-page">
  <header className="container status-brand"><a href="/" className="status-logo">LBLOOM</a></header>
  <main id="main" className="container status-main"><PotPlant/><div className="status-copy"><h1>{title}</h1><p>{text}</p>{children}</div></main>
 </div>;
}
