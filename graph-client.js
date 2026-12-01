let worker, serial=0;
const pending=new Map();
function getWorker(){
  if(worker)return worker;
  worker=new Worker(new URL('./relate-worker.js',import.meta.url),{type:'module'});
  worker.onmessage=({data})=>{
    const job=pending.get(data.id);if(!job)return;
    clearTimeout(job.timeout);pending.delete(data.id);
    data.error?job.reject(new Error(data.error)):job.resolve(data.result);
  };
  worker.onerror=()=>{
    for(const job of pending.values()){clearTimeout(job.timeout);job.reject(new Error('Relate worker could not start. Reload and try again.'));}
    pending.clear();worker.terminate();worker=null;
  };
  return worker;
}
export function graphRequest(action,data){
  return new Promise((resolve,reject)=>{
    const id=++serial;
    const timeout=setTimeout(()=>{
      for(const job of pending.values()){clearTimeout(job.timeout);job.reject(new Error('Graph operation timed out. Reload to restart the engine.'));}
      pending.clear();worker?.terminate();worker=null;
    },30000);
    pending.set(id,{resolve,reject,timeout});
    getWorker().postMessage({id,action,data});
  });
}
