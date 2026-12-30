import {IdleScheduler} from './scheduler';
import {supportsAndroidAdapter} from './compatibility';
import {record,isMethod,UnknownRecord,HostMethod} from './runtime';

/** Match the native DeferredView branch only for a new, hidden startup leaf.
 * Native restoration stores its state without reading the file. The eventual
 * rerender is not an empty leaf and must still pass foreground verification. */
export function defersInitialView(value:unknown,rawState:unknown,api:string,allowUnverified=false):boolean {
  const leaf=record(value),state=record(rawState),app=record(leaf.app),container=record(leaf.containerEl),registry=record(app.viewRegistry);
  if(!supportsAndroidAdapter(api,allowUnverified)||record(app.workspace).layoutReady!==false||!leaf._empty||leaf.view!==leaf._empty||
    state.type==='empty'||typeof state.type!=='string'||!state.icon||typeof state.title!=='string'||
    !isMethod(container.isShown)||!isMethod(registry.getViewCreatorByType))return false;
  try{return !container.isShown()&&!!registry.getViewCreatorByType(state.type);}catch{return false;}
}

/** A deferred view has no content while its file is being checked. Keep the
 * status inside that view, never inside an editor or the tab switcher. */
export function deferredStatus(text:()=>string){
  const pending=new Set<()=>void>();
  const show=(leaf:UnknownRecord)=>{
    const view=leaf.view,container=record(view).containerEl;
    if(!(container instanceof HTMLElement))return;
    let status:HTMLElement|undefined;
    const timer=window.setTimeout(()=>{
      if(leaf.view===view&&container.isConnected){
        status=container.createDiv({cls:'boot-booster-opening',text:text(),attr:{role:'status'}});
      }
    },120);
    const clear=()=>{window.clearTimeout(timer);status?.remove();pending.delete(clear);};
    pending.add(clear);return clear;
  };
  return {show,dispose:()=>{for(const clear of pending)clear();}};
}

/** Prevent automatic rerenders from overtaking a file check. Explicit
 * opens wait for our in-flight request instead of being discarded as busy. */
export function guardViewState(original:(...args:never[])=>unknown,port:{
  owns(leaf:UnknownRecord):boolean;scanning():boolean;
  deferOnly?(leaf:UnknownRecord,state:UnknownRecord):boolean;
  reading?(leaf:UnknownRecord,path:string,blank:boolean,foreground:boolean):()=>void;
  opening?(leaf:UnknownRecord):(()=>void)|undefined;
  ensure(path:string):Promise<void>;scheduler:IdleScheduler
}) {
  const preparing=new WeakMap<object,{promise:Promise<unknown>;native?:boolean;checkingPath?:string;deferredState?:UnknownRecord}>();
  const wrapped=function(this:object,rawState:unknown,...args:unknown[]):Promise<unknown>{
    const state=record(rawState),leaf=record(this);
    // Native setViewState returns a promise. Keep it verbatim in bypass paths.
    const invoke=()=>(original as HostMethod).apply(this,[rawState,...args]) as Promise<unknown>;
    if(!port.owns(leaf))return invoke();
    const pending=preparing.get(this);
    if(pending){
      if(pending.native&&(state.type!=='markdown'||typeof state.active!=='boolean'))return invoke();
      // Native DeferredView.rerender omits active. openFile always supplies a
      // boolean, including false when opening a tab without selecting it.
      // revealLeaf can ask for the same deferred tab twice before the stat
      // finishes. Both callers need the real completion. Never join a nested
      // rerender once native setViewState has started (it may await us).
      if(pending.checkingPath&&state.type==='markdown'&&typeof state.active!=='boolean'&&
        record(state.state).file===pending.checkingPath)return pending.promise;
      const deferred=pending.deferredState;
      const renderRestored=deferred&&state.type===deferred.type&&record(state.state).file===record(deferred.state).file;
      if(typeof state.active!=='boolean'&&!renderRestored)return Promise.resolve();

      const parent=leaf.parent,workspace=record(leaf.workspace),selected=workspace.activeLeaf;
      const retry=()=>{
        // A delayed open must not resurrect a closed tab or steal focus back.
        if(!port.owns(leaf)||parent&&leaf.parent!==parent)return;
        const background=state.active===true&&workspace.activeLeaf!==selected&&workspace.activeLeaf!==leaf;
        return wrapped.call(this,background?{...state,active:false}:rawState,...args);
      };
      return pending.promise.then(retry,retry);
    }
    if(leaf.working)return invoke();
    const blank=leaf.isDeferred===true||!!leaf._empty&&leaf.view===leaf._empty;
    const file=record(state.state).file,path=typeof file==='string'?file:undefined;
    const open=()=>{
      if(!path||state.type!=='markdown'||!port.reading)return invoke();
      const finish=port.reading(leaf,path,blank,state.active!==false);
      try{
        const result=invoke();
        void Promise.resolve(result).then(finish,finish);
        return result;
      }catch(error){finish();throw error;}
    };
    if(!port.scanning()){
      // Obsidian ignores a second setViewState while working. Observe only
      // native Markdown/empty transitions, without delaying the first call.
      if(state.type!=='markdown'&&state.type!=='empty')return invoke();
      const clear=blank&&state.type==='markdown'?port.opening?.(leaf):undefined;
      try{
        const result=open();
        if(!leaf.working){clear?.();return result;}
        const task=Promise.resolve(result);
        preparing.set(this,{promise:task,native:true});
        const finish=()=>{preparing.delete(this);clear?.();};
        void task.then(finish,finish);
        return result;
      }catch(error){clear?.();throw error;}
    }
    const deferred=port.deferOnly?.(leaf,state);
    const release=deferred?()=>{}:port.scheduler.beginForeground(path);
    if(!path||deferred){
      try{
        const result=invoke(),task=Promise.resolve(result);preparing.set(this,{promise:task,deferredState:deferred?state:undefined});
        const finish=()=>{preparing.delete(this);release();};
        void task.then(finish,finish);return result;
      }
      catch(error){release();throw error;}
    }
    const clear=blank&&state.type==='markdown'?port.opening?.(leaf):undefined;
    const parent=leaf.parent;
    const task:Promise<unknown>=Promise.resolve().then(()=>port.ensure(path)).then(()=>{
      entry.checkingPath=undefined;
      if(parent&&leaf.parent!==parent)return;
      return open();
    })
      .finally(()=>{preparing.delete(this);release();clear?.();});
    const entry={promise:task,checkingPath:leaf.isDeferred===true&&state.type==='markdown'?path:undefined};
    preparing.set(this,entry);return task;
  };
  return wrapped;
}
