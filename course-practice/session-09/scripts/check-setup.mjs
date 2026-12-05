import {readFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {publicPaths} from '../public-paths.mjs';
if(process.versions.node!=='22.14.0')throw new Error('Use prepared Node 22.14.0. Ask the trainer; do not install packages.');
const root=new URL('../',import.meta.url);
for(const name of publicPaths)await readFile(new URL(name,root));
const bytes=await readFile(new URL('data/approved-rules.json',root));
if(createHash('sha256').update(bytes).digest('hex')!=='006d65c90b21621512481118e99e63b22a01835a8244c1951ab40e6deb20b50a')throw new Error('Approved source integrity failed.');
console.log(JSON.stringify({ready:true,node:process.version,dependencies:'none',server:'http://127.0.0.1:8798',speech:'Browser capability and real microphone/playback are separate manual checks',modelVision:'Separate learner-run authenticated ChatGPT observation; not performed by setup'}));
