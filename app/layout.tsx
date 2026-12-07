import WinterSnow from '@/components/winter-snow';
import {siteUrl,siteDescription,siteName} from '@/lib/seo';
import type {Metadata} from 'next';import './globals.css';
export const metadata:Metadata={title:{default:'Lbloom: საბაღე ცენტრი ელიავას ბაზრობაზე, თბილისი',template:'%s | Lbloom'},description:siteDescription,metadataBase:new URL(siteUrl()),applicationName:siteName,robots:{index:true,follow:true,googleBot:{index:true,follow:true,'max-image-preview':'large'}},verification:{google:process.env.GOOGLE_SITE_VERIFICATION||undefined},icons:{icon:{url:'/favicon-rounded.svg',type:'image/svg+xml'}}};
export default function RootLayout({children}:{children:React.ReactNode}){return <html lang="ka"><head><link rel="preload" href="/fonts/NotoSansGeorgian-Regular.woff2" as="font" type="font/woff2" crossOrigin=""/><link rel="preload" href="/fonts/NotoSansGeorgian-Bold.woff2" as="font" type="font/woff2" crossOrigin=""/></head><body>{children}<WinterSnow/></body></html>}
