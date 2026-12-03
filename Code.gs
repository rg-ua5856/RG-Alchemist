// 綁定試算表後，先執行 setup，再執行 hashPasswords。
const TTL=1800;
function setup(){const ss=SpreadsheetApp.getActiveSpreadsheet();PropertiesService.getScriptProperties().setProperty('SHEET_ID',ss.getId());for(const [name,headers] of [['users',['enabled','account','password']],['announcements',['enabled','title','content','image']]]){let s=ss.getSheetByName(name);if(!s)s=ss.insertSheet(name);if(!s.getLastRow())s.appendRow(headers);}}
function sheet(n){return SpreadsheetApp.openById(PropertiesService.getScriptProperties().getProperty('SHEET_ID')).getSheetByName(n)}
function rows(n){return sheet(n).getDataRange().getValues().slice(1)}
function enabled(v){return String(v).toUpperCase()==='TRUE'}
function hex(b){return b.map(x=>('0'+(x&255).toString(16)).slice(-2)).join('')}
function digest(s){return hex(Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256,s,Utilities.Charset.UTF_8))}
function hash(p,s){let h=p;for(let i=0;i<2000;i++)h=hex(Utilities.computeHmacSha256Signature(h,s));return 'v1$'+s+'$'+h}
function hashPasswords(){const s=sheet('users');rows('users').forEach((r,i)=>{const p=String(r[2]);if(p&&!p.startsWith('v1$'))s.getRange(i+2,3).setValue(hash(p,Utilities.getUuid()+Utilities.getUuid()))})}
function equal(a,b){let d=a.length^b.length;for(let i=0;i<Math.max(a.length,b.length);i++)d|=(a.charCodeAt(i)||0)^(b.charCodeAt(i)||0);return d===0}
function user(u){return rows('users').find(r=>String(r[1])===u)}
function fail(message){return {ok:false,message}}
function session(t){if(typeof t!=='string'||t.length>100)return null;const raw=CacheService.getScriptCache().get('s:'+digest(t));if(!raw)return null;const v=JSON.parse(raw),r=user(v.u);return r&&enabled(r[0])&&digest(String(r[2]))===v.p?v:null}
function login(d){const u=String(d.account||d.username||'').trim(),p=String(d.password||'');if(!u)return fail('請輸入帳號');if(!p)return fail('請輸入密碼');if(u.length>100||p.length>256)return fail('驗證失敗');const c=CacheService.getScriptCache(),k='l:'+digest(u),lock=LockService.getScriptLock();if(!lock.tryLock(5000))return fail('請稍後再試');try{const n=Number(c.get(k)||0),global=Number(c.get('globalAttempts')||0);if(n>=5||global>=100)return fail('登入次數過多，請稍後再試');c.put(k,String(n+1),600);c.put('globalAttempts',String(global+1),60)}finally{lock.releaseLock()}const r=user(u);if(!r)return fail('帳號不存在');if(!enabled(r[0]))return fail('此帳號已停用');const stored=String(r[2]),parts=stored.split('$');if(parts.length!==3||parts[0]!=='v1'||!equal(stored,hash(p,parts[1])))return fail('密碼錯誤');const t=Utilities.getUuid()+Utilities.getUuid();c.put('s:'+digest(t),JSON.stringify({u,p:digest(stored)}),TTL);c.remove(k);return {ok:true,token:t}}
function handle(d){if(d.action==='login')return login(d);if(!session(d.token))return fail('登入已失效，請重新登入');if(d.action==='session')return {ok:true};if(d.action==='logout'){CacheService.getScriptCache().remove('s:'+digest(d.token));return {ok:true}}if(d.action==='announcements')return {ok:true,items:rows('announcements').filter(r=>enabled(r[0])).map(r=>({title:String(r[1]),content:String(r[2]),image:String(r[3])}))};return fail('未知操作')}
function doPost(e){let r;try{r=handle(JSON.parse(e.postData.contents))}catch(err){r=fail('驗證失敗，請稍後再試')}return ContentService.createTextOutput(JSON.stringify(r)).setMimeType(ContentService.MimeType.JSON)}
