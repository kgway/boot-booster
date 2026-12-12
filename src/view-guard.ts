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
    },200);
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
  opening?(leaf:UnknownRecord):(()=>void)|undefined;
  ensure(path:string):Promise<void>;scheduler:IdleScheduler
}) {
  const preparing=new WeakMap<object,{promise:Promise<unknown>;deferredState?:UnknownRecord}>();
  const wrapped=function(this:object,rawState:unknown,...args:unknown[]):Promise<unknown>{
    const state=record(rawState),leaf=record(this);
    // Native setViewState returns a promise. Keep it verbatim in bypass paths.
    const invoke=()=>(original as HostMethod).apply(this,[rawState,...args]) as Promise<unknown>;
    if(!port.owns(leaf))return invoke();
    const pending=preparing.get(this);
    if(pending){
      // Native DeferredView.rerender omits active. openFile always supplies a
      // boolean, including false when opening a tab without selecting it.
      const deferred=pending.deferredState;
      const renderRestored=deferred&&state.type===deferred.type&&record(state.state).file===record(deferred.state).file;
      if(typeof state.active!=='boolean'&&!renderRestored)return Promise.resolve();
      const retry=()=>wrapped.call(this,rawState,...args);
      return pending.promise.then(retry,retry);
    }
    if(!port.scanning()||leaf.working)return invoke();
    const deferred=port.deferOnly?.(leaf,state);
    const file=record(state.state).file,path=typeof file==='string'?file:undefined;
    const release=deferred?()=>{}:port.scheduler.beginForeground(path);
    if(!path||deferred){
      try{
        const result=invoke(),task=Promise.resolve(result);preparing.set(this,{promise:task,deferredState:deferred?state:undefined});
        const finish=()=>{preparing.delete(this);release();};
        void task.then(finish,finish);return result;
      }
      catch(error){release();throw error;}
    }
    const clear=leaf.isDeferred===true&&state.type==='markdown'?port.opening?.(leaf):undefined;
    const task=Promise.resolve().then(()=>port.ensure(path)).then(invoke)
      .finally(()=>{preparing.delete(this);release();clear?.();});
    preparing.set(this,{promise:task});return task;
  };
  return wrapped;
}
