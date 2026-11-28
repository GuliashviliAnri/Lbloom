"use client";
// Replaces the root layout when the layout itself fails, so it brings its own <html> and styles.
import './globals.css';
import ErrorContent from '@/components/error-content';
export default function GlobalError({reset}:{reset:()=>void}){return <html lang="ka"><body><title>საიტი რამდენიმე წუთით ისვენებს | Lbloom</title><meta name="robots" content="noindex"/><ErrorContent reset={reset}/></body></html>}
