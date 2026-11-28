// Sentences added to a short description so every page lands in the 140-160 character range.
const descriptionFillers=['Lbloom: საბაღე ცენტრი ელიავას ბაზრობაზე, თბილისი.','მცენარეები, ეზოს ავეჯი და საბაღე სერვისები ერთ სივრცეში.','გვეწვიეთ ყოველდღე 10:00-19:00.','ტელ.: 574 240 286.'];
/** Search-result description: no emojis, at least 140 and at most 160 characters. */
export function fitDescription(text:string,min=140,max=160){
 let out=text.replace(/[\p{Extended_Pictographic}\u{FE0F}\u{200D}]/gu,'').replace(/\s+/g,' ').trim();
 for(const filler of descriptionFillers){if(out.length>=min)break;if(out.includes(filler))continue;out=(out?(/[.!?…]$/.test(out)?out:out+'.')+' ':'')+filler;}
 if(out.length<=max)return out;
 // Cut at a word boundary when that still leaves enough text; the ellipsis takes the last character.
 const cut=out.slice(0,max-1);const space=cut.lastIndexOf(' ');
 const atWord=space>0?cut.slice(0,space).replace(/[\s.,;:\u2013\u2014-]+$/,''):'';
 return (atWord.length>=min-1?atWord:cut.trimEnd())+'…';
}
