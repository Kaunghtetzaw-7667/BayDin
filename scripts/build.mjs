import { cp, mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import { browserModule, browserModules } from './browser-modules.mjs';

const dist = new URL('../dist/',import.meta.url);
await rm(dist,{recursive:true,force:true});
await cp(new URL('../public/',import.meta.url),dist,{recursive:true});
await mkdir(new URL('lib/',dist),{recursive:true});

await Promise.all(browserModules.map(async name => {
  const source = await readFile(new URL('../lib/' + name + '.ts',import.meta.url),'utf8');
  await writeFile(new URL('lib/' + name + '.js',dist),browserModule(source));
}));
