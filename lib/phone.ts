/** Every phone link points at the shop's number in international format, e.g. tel:+995574240286. */
export function phoneHref(phone:string){const digits=phone.replace(/\D/g,'');return 'tel:+'+(digits.startsWith('995')?digits:'995'+digits);}
