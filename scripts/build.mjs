import { mkdir, copyFile, cp, rm } from 'node:fs/promises';
import path from 'node:path';
import {generatePages} from './pages.mjs';
const pages = await generatePages();
const output = path.resolve('dist');
if (output !== path.join(process.cwd(),'dist')) throw new Error('Unexpected output directory');
await rm(output,{recursive:true,force:true});
await mkdir(output,{recursive:true});
for (const file of [...pages,'styles.css','branding.css','lady.css','experience.css','enquiry.css','pages.css','services.css','contact.css','jobs.css','jobs.js','app.js','navigation.js','site-data.js']) await copyFile(file,path.join(output,file));
// Copy only public asset formats; keep logs, references, and hidden files out of uploads.
await cp('assets',path.join(output,'assets'),{recursive:true,filter:source => {
  if (source === 'assets') return true;
  const name = path.basename(source);
  return !name.startsWith('.') && !name.startsWith('reference-') && /\.(?:css|png|jpe?g|svg|webp|avif|gif|ico|ttf|woff2?)$/i.test(name);
}});
console.log(`Static frontend built in dist/ with ${pages.length} independent HTML pages.`);
