import {patchMethods} from './method-patch';
import {HostMethod,isMethod,record,UnknownRecord} from './runtime';

interface ReadJob {
  run:HostMethod;
  resolve:(value:unknown)=>void;
  reject:(reason:unknown)=>void;
  next?:ReadJob;
}
// Two FIFOs avoid moving a whole backlog when a note is selected. Unlink
// started jobs so a continuous stream retains only the outstanding work.
class ReadList {
  private head?:ReadJob;
  private last?:ReadJob;
  push(job:ReadJob):void{
    if(this.last)this.last.next=job;
    else this.head=job;
    this.last=job;
  }
  take():ReadJob|undefined{
    const job=this.head;
    if(job){
      this.head=job.next;
      job.next=undefined;
      if(!this.head)this.last=undefined;
    }
    return job;
  }
}

/** Obsidian 1.16.2 serializes adapter I/O. Keep every native queue slot and
 * its cancellation semantics. Only swap not-yet-started reads in the same
 * uninterrupted run. A write, watcher task or unrecognized call ends it. */
export function prioritizeReads(value:unknown,foreground:(path:string)=>boolean):()=>void {
  const adapter=record(value),queue=adapter.queue;
  const names=['read','readBinary'];
  const noop=()=>{};
  if(!isMethod(queue)||!(adapter.promise instanceof Promise)||(!isMethod(record(adapter.fsPromises).readFile)&&!isMethod(record(adapter.fs).read))||
    ['queue',...names].some(name=>Object.prototype.hasOwnProperty.call(adapter,name)||!isMethod(adapter[name])))return noop;
  let enabled=true,request:string|undefined,tail:unknown;
  let batch:{active:ReadList;background:ReadList}|undefined;
  const hooks=names.map(name=>{
    const read=adapter[name] as HostMethod;
    return {host:adapter,name,replacement:function(this:unknown,...args:unknown[]){
      if(!enabled||this!==adapter||args.length!==1||typeof args[0]!=='string')return read.apply(this,args);
      request=args[0];
      try{return read.apply(this,args);}finally{request=undefined;}
    }};
  });
  const dispatch=function(this:unknown,...args:unknown[]){
    const path=request,run=args[0];request=undefined;
    if(!enabled||this!==adapter||!path||args.length!==1||!isMethod(run)){
      batch=undefined;tail=undefined;return queue.apply(this,args);
    }
    if(adapter.promise!==tail)batch=undefined;
    const priority=foreground(path);
    return new Promise<unknown>((resolve,reject)=>{
      let job:ReadJob={run,resolve,reject};
      let pending:typeof batch;
      let started=false;
      const result=queue.call(adapter,()=>{
        started=true;
        if(pending)job=pending.active.take()??pending.background.take()!;
        return job.run.call(undefined);
      });
      if(!started&&result===adapter.promise&&result instanceof Promise){
        tail=result;
        batch??={active:new ReadList(),background:new ReadList()};
        pending=batch;
        (priority?pending.active:pending.background).push(job);
      }else{
        batch=undefined;tail=undefined;
      }
      const finish=()=>{
        if(result===tail){batch=undefined;tail=undefined;}
      };
      void Promise.resolve(result).then(data=>{finish();job.resolve(data);},error=>{finish();job.reject(error);});
    });
  };
  const undo=patchMethods([...hooks,{host:adapter,name:'queue',replacement:dispatch}]);
  return ()=>{enabled=false;batch=undefined;tail=undefined;undo?.();};
}

/** Track only native opens. Never cache a body or substitute a previous read. */
export function trackMarkdownReads(value:unknown,allowPriority:boolean,text:()=>string){
  const vault=record(value),read=vault.read;
  const pending=new Map<UnknownRecord,{path:string;blank:boolean;foreground:boolean;finish:()=>void;show:(file:unknown)=>void}>();
  const priority=allowPriority?prioritizeReads(vault.adapter,path=>{
    for(const item of pending.values())if(item.foreground&&item.path===path)return true;
    return false;
  }):()=>{};
  const track=(leaf:UnknownRecord,path:string,blank:boolean,foreground:boolean)=>{
    pending.get(leaf)?.finish();
    let timer:number|undefined,status:HTMLElement|undefined;
    const finish=()=>{
      if(timer!==undefined)window.clearTimeout(timer);
      status?.remove();
      if(pending.get(leaf)?.finish===finish)pending.delete(leaf);
    };
    const show=(file:unknown)=>{
      // A newly constructed MarkdownView starts with the native "No file"
      // header. Only touch it after Obsidian itself has resolved this TFile.
      const view=record(leaf.view),title=view.titleEl;
      if(!blank||view.file!==file||timer!==undefined||!(title instanceof HTMLElement)||
        !isMethod(view.getDisplayText)||!isMethod(view.getViewType)||view.getViewType()!=='markdown')return;
      const label:unknown=view.getDisplayText();
      if(typeof label!=='string'||!label||title.ownerDocument.activeElement===title)return;
      title.setText(label);
      const tab=leaf.tabHeaderInnerTitleEl;
      if(tab instanceof HTMLElement&&!tab.isContentEditable)tab.setText(label);
      timer=window.setTimeout(()=>{
        if(leaf.view!==view||view.file!==file||!title.isConnected||title.ownerDocument.activeElement===title)return;
        status=title.parentElement?.createSpan({cls:'boot-booster-opening-title',text:text(),attr:{role:'status'}});
      },120);
    };
    pending.set(leaf,{path,blank,foreground,finish,show});
    return finish;
  };
  const undo=isMethod(read)?patchMethods([{host:vault,name:'read',replacement:function(this:unknown,...args:unknown[]){
    if(this===vault&&pending.size){
      try{
        const file=args[0],path=record(file).path;
        for(const item of pending.values())if(item.path===path&&item.blank)item.show(file);
      }catch{/* Optional title feedback cannot block a native read. */}
    }
    return read.apply(this,args);
  }}]):null;
  return {track,dispose:()=>{priority();undo?.();for(const item of pending.values())item.finish();}};
}
