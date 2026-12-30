import {test} from 'node:test';
import assert from 'node:assert/strict';
import {prioritizeReads,trackMarkdownReads} from '../src/read-priority';

class Adapter {
  promise:Promise<unknown>=Promise.resolve();
  fsPromises={readFile:()=>{}};
  order:string[]=[];
  queue(run:()=>unknown){return this.promise=this.promise.then(run,run);}
  read(path:string){return this.queue(()=>{this.order.push(path);if(path==='bad')throw Error('missing');return path;});}
  readBinary(path:string){return this.queue(()=>{this.order.push(path);return [path];});}
}
test('foreground reads pass only pending reads and keep results, errors and FIFO within priority',async()=>{
 const a=new Adapter(),undo=prioritizeReads(a,p=>p.startsWith('active'));
 const pending=[a.read('bad'),a.readBinary('b'),a.read('active1'),a.read('active2')];
 const result=await Promise.allSettled(pending);
 assert.deepEqual(a.order,['active1','active2','bad','b']);
 assert.equal(result[0].status,'rejected');
 assert.deepEqual(result.slice(1).map(x=>x.status==='fulfilled'&&x.value),[['b'],'active1','active2']);
 undo();assert.equal(a.queue,Adapter.prototype.queue);assert.equal(a.read,Adapter.prototype.read);
});

test('neither writes, watcher callbacks nor already-running reads can be overtaken',async()=>{
 const a=new Adapter(),undo=prioritizeReads(a,p=>p==='active');
 const first=a.read('started');await Promise.resolve();
 const pending=[first,a.read('a'),a.queue(()=>a.order.push('write')),a.read('b'),a.queue(()=>a.order.push('watch')),a.read('c'),a.read('active')];
 undo();await Promise.all(pending);
 assert.deepEqual(a.order,['started','a','write','b','watch','active','c']);
});

test('a read in progress keeps its result when a later note gets priority',async()=>{
 const a=new Adapter(),undo=prioritizeReads(a,p=>p==='active');
 const first=a.read('started');await Promise.resolve();
 assert.deepEqual(await Promise.all([first,a.read('b'),a.read('active')]),['started','b','active']);
 assert.deepEqual(a.order,['started','active','b']);undo();
});

test('a customized adapter falls back and an unverified adapter retains its native queue',async()=>{
 for(const customized of [true,false]){
  const adapter=new Adapter();if(customized)adapter.read=adapter.read.bind(adapter);
  const reads=trackMarkdownReads({adapter},customized,()=>''),finish=reads.track({},'active',false,true);
  await Promise.all([adapter.read('a'),adapter.read('active')]);finish();reads.dispose();
  assert.deepEqual(adapter.order,['a','active']);
 }
});

test('Android reads retain native barriers, including writes and deletion of the chosen file',async()=>{
 class Mobile {
  fs={read:()=>{}};
  promise:Promise<unknown>=Promise.resolve();
  text=new Map([['note','old']]);
  queue(run:()=>unknown){return this.promise=this.promise.then(run,run);}
  read(path:string){return this.queue(()=>this.text.get(path));}
  readBinary(path:string){return this.queue(()=>this.text.get(path));}
 }
 const adapter=new Mobile(),reads=trackMarkdownReads({adapter},true,()=>''),leaf={};
 const before=adapter.read('note'),write=adapter.queue(()=>adapter.text.set('note','new'));
 const finish=reads.track(leaf,'note',false,true);
 const after=adapter.read('note'),remove=adapter.queue(()=>adapter.text.delete('note')),missing=adapter.read('note');
 await Promise.all([before,write,after,remove,missing]);
 assert.equal(await before,'old');assert.equal(await after,'new');assert.equal(await missing,undefined);
 finish();reads.dispose();assert.equal(adapter.queue,Mobile.prototype.queue);
});

test('only an active open may advance, and a completed open loses priority',async()=>{
 const adapter=new Adapter(),reads=trackMarkdownReads({adapter},true,()=>''),leaf={};
 const release=reads.track(leaf,'active',false,true);
 reads.track({},'background',false,false);
 await Promise.all([adapter.read('first'),adapter.read('background'),adapter.read('active')]);
 release();await Promise.all([adapter.read('last'),adapter.read('active')]);
 assert.deepEqual(adapter.order,['active','first','background','last','active']);reads.dispose();
});

test('a selected note passes a large contiguous backlog without losing or mixing results',async()=>{
 const a=new Adapter(),undo=prioritizeReads(a,p=>p.startsWith('open'));
 const background=Array.from({length:2049},(_,i)=>String(i));
 const names=[...background,'open A','open B'];
 const jobs=names.map(path=>a.read(path));
 assert.deepEqual(await Promise.all(jobs),names);
 assert.deepEqual(a.order,['open A','open B',...background]);
 undo();
});
