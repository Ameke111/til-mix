// Run inside the app container after copying the public synthetic case file to /tmp.
import {readFile,writeFile} from 'node:fs/promises';
import {resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
const {modelMessages,modelSettings}=await import(pathToFileURL(resolve('assistant-model.js')).href);
const input=JSON.parse(await readFile(process.argv[2],'utf8'));
const settings=modelSettings();
if(!settings)throw new Error('Model is not configured');
const results=[];
for(const item of input.cases){
 const start=performance.now();
 try{
  const response=await fetch(settings.url,{method:'POST',headers:{'Content-Type':'application/json',Authorization:'Bearer '+settings.key},body:JSON.stringify({model:settings.model,messages:modelMessages({language:item.language,lesson:item.lesson,messages:[{role:'user',content:item.prompt}]}),temperature:0,max_tokens:180,seed:42,stream:false}),signal:AbortSignal.timeout(120000)});
  const data=await response.json();
  results.push({...item,status:response.status,text:data.choices?.[0]?.message?.content||'',finish_reason:data.choices?.[0]?.finish_reason,usage:data.usage,latency_ms:Math.round(performance.now()-start)});
 }catch(error){results.push({...item,error:error.name,latency_ms:Math.round(performance.now()-start)});}
 console.log(item.id,'complete');
}
await writeFile(process.argv[3],JSON.stringify({captured_utc:new Date().toISOString(),configuration:{model:settings.model,temperature:0,max_tokens:180,seed:42},note:'Offline evaluation bypasses app HTTP rate limits by calling the private model from the authorized app container. No secrets or account data are passed to the model.',results},null,2));
