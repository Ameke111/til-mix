import http from 'k6/http';
import {check} from 'k6';
export const options={vus:2,iterations:4,thresholds:{http_req_failed:['rate==0'],http_req_duration:['p(95)<1200'],checks:['rate==1']}};
const base=__ENV.TIL_BASE_URL||'http://host.docker.internal:4181';
const headers={'Content-Type':'application/json',Origin:'http://127.0.0.1:4181'};
export function setup(){
 const login='k6_'+Date.now();const password='synthetic-load-passphrase';
 const response=http.post(base+'/api/register',JSON.stringify({login,password,name:'Synthetic load check',accept:true}),{headers});
 if(response.status!==201)throw Error('Could not create disposable load-test account');
 return{login,password,cookie:response.headers['Set-Cookie'].split(';')[0]};
}
export default function(data){
 const response=http.post(base+'/api/login',JSON.stringify({login:data.login,password:data.password}),{headers});
 check(response,{'login succeeds':r=>r.status===200});
}
export function teardown(data){
 const response=http.del(base+'/api/account',JSON.stringify({password:data.password}),{headers:{...headers,Cookie:data.cookie}});
 check(response,{'disposable account removed':r=>r.status===200});
}
