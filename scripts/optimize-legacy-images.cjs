const sharp = require('sharp');
const fs = require('node:fs/promises');
const path = require('node:path');
const {createClient} = require('@supabase/supabase-js');

const host = 'sdmnhcjtppqkmdvkzocm.supabase.co';
const base = 'https://' + host;

const supabase = createClient(
  base,
  'sb_publishable_cfYrbvrSyLHwhW4FbhPg1Q_W_D9PprU'
);

const prefix = base +
  '/storage/v1/object/public/product-images/';

const output = 'public/images/catalog-optimized';
const manifest = {};

const tables = [
  'products',
  'furniture',
  'garden_stories',
  'services',
  'site_settings',
  'advertisements'
];

const urls = new Set();

function collect(value) {
  if (typeof value === 'string') {
    if (
      value.startsWith(prefix) &&
      /^[a-f0-9-]+\.(webp|jpeg|jpg|png)$/i
        .test(value.slice(prefix.length))
    ) urls.add(value);
  } else if (Array.isArray(value)) {
    value.forEach(collect);
  } else if (value && typeof value === 'object') {
    Object.values(value).forEach(collect);
  }
}

async function main() {
  for (const table of tables) {
    const {data,error} = await supabase
      .from(table).select('*');

    if (error) throw new Error(
      table + ': ' + error.message
    );

    collect(data);
  }

  console.log('Public catalog images:', urls.size);

  await fs.mkdir(output, {recursive:true});

  let originals = 0;
  let optimized = 0;
  let count = 0;

  for (const url of urls) {
    const response = await fetch(url);

    if (!response.ok) {
      throw new Error('Download failed: ' + url);
    }

    const buffer = Buffer.from(
      await response.arrayBuffer()
    );

    const meta = await sharp(buffer).metadata();
    const rotated = [5,6,7,8].includes(meta.orientation);
    const width = rotated ? meta.height : meta.width;
    const height = rotated ? meta.width : meta.height;
    const name = path.parse(url).name;

    const variants = [];
    originals += buffer.length;

    for (const target of [480,960]) {
      if (target >= width) continue;

      const {data,info} = await sharp(buffer)
        .autoOrient()
        .resize({width:target,withoutEnlargement:true})
        .webp({quality:84})
        .toBuffer({resolveWithObject:true});

      if (data.length >= buffer.length) continue;

      const filename = name + '-' + info.width + '.webp';

      await fs.writeFile(
        path.join(output,filename),data
      );

      variants.push({
        url:'/images/catalog-optimized/' + filename,
        width:info.width
      });

      optimized += data.length;
    }

    if (variants.length) {
      manifest[url] = {
        src:variants[variants.length-1].url,
        srcSet:[
          ...variants.map(v=>v.url+' '+v.width+'w'),
          url+' '+width+'w'
        ].join(', '),
        originalSrc:url,
        width,
        height
      };
    }

    console.log(++count + '/' + urls.size, name);
  }

  await fs.writeFile(
    'lib/catalog-image-assets.json',
    JSON.stringify(manifest,null,2)+'\n'
  );

  console.log('\n=== RESULTS ===');
  console.log('Processed:',count);
  console.log('Optimized:',Object.keys(manifest).length);
  console.log('Original MB:',(originals/1048576).toFixed(2));
  console.log('Generated MB:',(optimized/1048576).toFixed(2));
}

main().catch(error=>{
  console.error(error.message);
  process.exitCode=1;
});
