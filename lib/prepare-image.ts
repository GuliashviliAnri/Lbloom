export async function prepareImageVariants(file:File){
 const url=URL.createObjectURL(file);
 try{
  const image=new Image();
  image.src=url;
  await image.decode();

  const maxWidth=Math.max(1,Math.min(
   image.naturalWidth,
   Math.round(image.naturalWidth*1600/
    Math.max(image.naturalWidth,image.naturalHeight))
  ));

  const widths=[...new Set([480,960,maxWidth]
   .map(width=>Math.min(width,maxWidth)))];

  const variants:{width:number;file:File}[]=[];

  for(const width of widths){
   const canvas=document.createElement('canvas');
   canvas.width=width;
   canvas.height=Math.max(1,Math.round(
    image.naturalHeight*width/image.naturalWidth
   ));
   const context=canvas.getContext('2d');
   if(!context)throw new Error('Canvas unavailable');

   context.drawImage(image,0,0,canvas.width,canvas.height);

   const blob=await new Promise<Blob|null>(
    resolve=>canvas.toBlob(resolve,'image/webp',.84)
   );

   if(!blob||blob.type!=='image/webp')
    throw new Error('WebP encoding failed');

   variants.push({
    width,
    file:new File([blob],width+'.webp',{
     type:'image/webp',
     lastModified:file.lastModified
    })
   });
  }

  return variants;
 }finally{URL.revokeObjectURL(url)}
}
