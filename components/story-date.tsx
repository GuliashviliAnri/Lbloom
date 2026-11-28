import {CalendarDays} from 'lucide-react';
import {formatStoryDate} from '@/lib/display-format';
export default function StoryDate({value}:{value?:string}){
 const date=formatStoryDate(value);if(!date)return null;
 return <time className="story-date" dateTime={date.dateTime}><CalendarDays size={13} aria-hidden="true"/><span className="sr-only">დადების თარიღი: </span>{date.label}</time>;
}
