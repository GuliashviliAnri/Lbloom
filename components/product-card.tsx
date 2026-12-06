"use client";

import {GardenAddButton} from './garden-list';
import {itemVariants} from '@/lib/variants';
import ResponsiveImage from './responsive-image';
import DirectionIcon from './direction-icon';
import Price from './price';
import {hasDiscount} from '@/lib/pricing';
import {heightInCentimeters} from '@/lib/measurements';
import {Flame} from 'lucide-react';
import type {Item} from '@/lib/types';

export function ProductCard({item,furniture=false,priority}:{item:Item;furniture?:boolean;priority?:'high'|'eager'}){return <div className="garden-product-shell"><a className={'product-card '+(furniture?'furniture-card':'plant-card')} href={(furniture?'/furniture/':'/plants/')+item.slug}><div className="product-image"><ResponsiveImage src={item.image_url} alt={item.name} width={600} height={600} loading={priority?'eager':'lazy'} fetchPriority={priority==='high'?'high':undefined}/>{hasDiscount(item.price,item.sale_price)&&<span className="discount-badge"><span className="discount-badge-label"><Flame size={16} fill="currentColor" aria-hidden="true"/>ფასდაკლება</span>{Math.floor((item.price!-item.sale_price!)/item.price!*100)>=1&&<strong className="discount-badge-percent">−{Math.floor((item.price!-item.sale_price!)/item.price!*100)}%</strong>}</span>}</div><div className="product-body"><h3>{item.name}</h3>{furniture?<p>{item.dimensions_or_set_details}</p>:<><p className="product-description">{item.description.split(/(?<=[.!?])\s+/)[0]}</p>{itemVariants(item).length>0?<p className="product-height"><span>ზომები:</span> {itemVariants(item).map(v=>v.size).join(' · ')}</p>:<p className="product-height"><span>სიმაღლე:</span> {heightInCentimeters(item.height??'')}</p>}</>}<div className="product-bottom"><Price price={item.price} salePrice={item.sale_price} from={itemVariants(item).length>1}/><span className="view">ნახვა <DirectionIcon/></span></div></div></a><GardenAddButton item={item} furniture={furniture} compact/></div>}

export function FurnitureCard({item,priority}:{item:Item;priority?:'high'|'eager'}){return <ProductCard item={item} furniture priority={priority}/>}
