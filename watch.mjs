import {spawn} from 'node:child_process';
console.log('《高専術師學生證》Claude 即時進度（關掉這個視窗不會中斷製作）\n');
const t=spawn('tail',['-n','+1','-F','claude-run.log'],{stdio:['ignore','pipe','ignore']});
let b='',last=0;
const now=()=>new Date().toLocaleTimeString('zh-TW',{hour12:false});
t.stdout.on('data',d=>{b+=d;const l=b.split('\n');b=l.pop();for(const x of l){let j;try{j=JSON.parse(x)}catch{continue}
 if(j.subtype==='thinking_tokens'){if(j.estimated_tokens-last>=1000||j.estimated_tokens<last){last=j.estimated_tokens;console.log(`  思考中… 約 ${last} tokens`)}}
 if(j.type==='assistant')for(const c of j.message?.content||[]){
  if(c.type==='text')console.log(`\n[${now()}] ${c.text}`);
  if(c.type==='tool_use'){const i=c.input||{};console.log(`[${now()}] ${c.name}: ${String(i.file_path||i.description||i.command||i.pattern||'').slice(0,140)}`)}}
 if(j.type==='result')console.log(`\n=== Claude 已停下：${j.subtype} ===\n${j.result||''}`)}});
