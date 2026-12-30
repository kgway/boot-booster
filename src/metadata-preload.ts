import {desktopPreloadSupported,supportsAndroidAdapter} from './compatibility';
import {isMethod,isThenable,record} from './runtime';

/** Start Obsidian's memoized cache read while community plugins initialize.
 * Its normal preload/initialize calls still own completion and error handling. */
export function startMetadataPreload(value:unknown,api:string,allowUnverified=false,windows=false):boolean {
  const cache=record(value);
  const supported=windows?desktopPreloadSupported(api):supportsAndroidAdapter(api,allowUnverified);
  if(!supported||cache?.initialized===true||
    !isMethod(cache.preload)||!isMethod(cache._preload)||
    !cache.fileCache||!cache.metadataCache)return false;
  try {
    const result=cache.preload();
    // Observing a rejection must not replace the promise that initialize awaits.
    if(isThenable(result))void Promise.resolve(result).catch(()=>{});
    return isThenable(result);
  }catch{return false;}
}
