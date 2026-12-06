import DirectionIcon from './direction-icon';

export function Button({href,children,secondary=false}:{href:string;children:React.ReactNode;secondary?:boolean}){return <a className={'button '+(secondary?'secondary':'')} href={href}>{children}</a>}

export function SectionHeader({title,link,label,level=2}:{title:string;link?:string;label?:string;level?:1|2}){const Heading=level===1?'h1':'h2';return <div className="section-heading"><Heading>{title}</Heading><span className="section-rule" aria-hidden="true"/>{link&&<a href={link}>{label??'ყველას ნახვა'}<DirectionIcon size={18}/></a>}</div>}
