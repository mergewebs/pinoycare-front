import { mkdir, copyFile, cp, rm } from 'node:fs/promises';
import path from 'node:path';
const output = path.resolve('dist');
if (output !== path.join(process.cwd(),'dist')) throw new Error('Unexpected output directory');
await rm(output,{recursive:true,force:true});
await mkdir(output,{recursive:true});
for (const file of ['index.html','styles.css','branding.css','lady.css','app.js']) await copyFile(file,path.join(output,file));
await cp('assets',path.join(output,'assets'),{recursive:true,filter:source => !/reference-/.test(source)});
console.log('Static frontend built in dist/');
