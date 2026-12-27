/* 순수 경영 규칙. 화면·3D와 무관하며 Node에서 그대로 검사한다. 금액 단위는 만원. */
(function(root){
const stores=[
{name:'내일 빵집',icon:'🥐',price:0,base:500,desc:'매일 아침, 골목을 깨우는 빵 냄새.',color:'#e7ad72'},
{name:'모레 카페',icon:'☕',price:1800,base:720,desc:'누구에게나 잠깐 쉴 자리가 필요하니까.',color:'#98b8a3'},
{name:'초록 마켓',icon:'🥬',price:3200,base:1100,desc:'좋은 물건을, 정직한 가격으로.',color:'#93b987'},
{name:'뚝딱 공방',icon:'🔨',price:5200,base:1700,desc:'고치는 즐거움, 만드는 보람.',color:'#aaa3ca'},
{name:'구름 연구소',icon:'🤖',price:8500,base:2600,desc:'사람을 돕는 작은 기술을 연구해요.',color:'#8eb7cd'}];
const people=[
['하루','제빵사','따끈한 빵처럼 믿음직한 동료예요.',[4,2,1],45,0],
['보리','매니저','손님의 이름을 기억하는 다정한 해결사예요.',[1,4,2],55,1],
['루루','판다 연구원','대나무보다 새로운 아이디어를 좋아해요.',[4,1,3],65,2],
['소담','홍보 담당','골목의 좋은 이야기를 세상에 전해요.',[1,2,5],70,3],
['컴보이64','자동화 설비','묵묵히 반복 업무를 처리하는 로봇이에요.',[5,1,1],50,4],
['도윤','회계 담당','작은 지출도 놓치지 않는 숫자 친구예요.',[2,4,2],60,5]];
const MAX_STAT=8,MAX_STAFF_LEVEL=5,LOAN_LIMIT=3000,FINDS=3;
const events=[
{title:'친환경 포장 제안',text:'분해되는 종이 포장으로 바꿔 볼까요?',cost:300,rep:8,xp:0},
{title:'동네 축제 초대',text:'빵과 음료를 이웃과 나누고 가게를 알려 봐요.',cost:200,rep:6,xp:0},
{title:'직원 학습 모임',text:'동료들이 함께 공부할 시간을 요청했어요.',cost:150,rep:0,xp:2}];
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const extras=()=>({avatar:null,best:{},quests:{},finds:{turn:0,n:0},plays:0});
const fresh=()=>({version:1,turn:0,cash:1500,debt:0,bank:0,stars:5,xp:0,rep:55,listed:false,stock:100,issued:false,staff:[{id:0,level:1,store:0}],stores:[{id:0,stats:[1,1,1],green:false}],history:[],log:['할머니가 물려준 빵집. 오늘부터 내가 사장이다!'],eventTurn:-1,won:false,...extras()});
const level=s=>Math.min(10,1+Math.floor(s.xp/3));
const net=s=>Math.round(s.cash+s.bank-s.debt+s.stores.reduce((a,b)=>a+800+stores[b.id].price+b.stats.reduce((x,y)=>x+y,0)*120,0));
/* 외관 단계: 연구 합계 8에서 2단계, 14에서 3단계 */
const STAGES=[8,14],points=b=>b.stats.reduce((x,y)=>x+y,0),stage=b=>1+STAGES.filter(n=>points(b)>=n).length,toNext=b=>stage(b)>2?0:STAGES[stage(b)-1]-points(b);
const wage=p=>people[p.id][4]*(1+(p.level-1)*.2);
const storeSales=(s,b,score=1)=>{const st=b.stats.slice();s.staff.filter(p=>p.store===b.id).forEach(p=>people[p.id][3].forEach((v,i)=>st[i]+=v*p.level*.22));return stores[b.id].base*(.8+st[0]*.13+st[1]*.09+st[2]*.1)*(.6+s.rep/100)*score;};
const forecast=(s,score=1)=>{let sales=0,overhead=0;for(const b of s.stores){sales+=storeSales(s,b,score);overhead+=stores[b.id].base*(b.green?.26:.34);}const salary=s.staff.reduce((a,p)=>a+wage(p),0),materials=sales*.32,interest=s.debt*.03,deposit=s.bank*.01;return{sales:Math.round(sales),materials:Math.round(materials),overhead:Math.round(overhead),salary:Math.round(salary),interest:Math.round(interest),deposit:Math.round(deposit),profit:Math.round(sales-materials-overhead-salary-interest+deposit)};};
const note=(s,t)=>{s.log.unshift(t);s.log=s.log.slice(0,30);};
function settle(s,score){score=clamp(score,.2,1.15);const r=forecast(s,score);s.cash+=r.profit;s.turn++;s.xp++;s.rep=clamp(s.rep+(score>=1?3:score<.5?-3:0),10,100);if(score>=1)s.stars++;s.stock=Math.max(10,Math.round(s.stock*(1+clamp(r.profit/10000,-.25,.2))));s.history.push({turn:s.turn,...r,score});s.history=s.history.slice(-20);note(s,`${s.turn}분기 결산 · 순이익 ${r.profit.toLocaleString('ko-KR')}만원`);return r;}
function spend(s,n){if(!Number.isFinite(n)||n<0||s.cash<n)return false;s.cash-=n;return true;}
/* 행동: 성공하면 {ok:true,msg}, 실패하면 상태를 바꾸지 않고 {ok:false,msg} */
const yes=msg=>({ok:true,msg}),no=msg=>({ok:false,msg}),poor=(s,n)=>no(`운영 자금이 ${Math.round(n-s.cash).toLocaleString('ko-KR')}만원 부족해요.`);
const own=(s,id)=>s.stores.find(b=>b.id===id),mate=(s,id)=>s.staff.find(p=>p.id===id);
const act={
upgrade(s,id,i){const b=own(s,id);if(!b||b.stats[i]>=MAX_STAT)return no('이미 최고 단계예요.');const c=b.stats[i]*180;if(!spend(s,c))return poor(s,c);const g=stage(b);b.stats[i]++;s.quests.research=true;return yes(stage(b)>g?`새 단장 완료! ${stores[id].name} 외관이 ${stage(b)}단계가 됐어요.`:`${['제품','서비스','홍보'][i]} 연구 완료! Lv.${b.stats[i]}이 됐어요.`);},
green(s,id){const b=own(s,id);if(!b||b.green)return no('이미 친환경 가게예요.');if(!spend(s,350))return poor(s,350);b.green=true;s.rep=Math.min(100,s.rep+3);return yes('친환경 가게로 바꿨어요. 관리비가 줄고 평판이 올랐어요.');},
buy(s,id){if(!stores[id]||own(s,id))return no('이미 우리 가게예요.');const c=stores[id].price;if(!spend(s,c))return poor(s,c);s.stores.push({id,stats:[1,1,1],green:false});s.xp+=2;s.quests.expand=true;note(s,`${stores[id].name} 개점! 새로운 동료를 기다려요.`);return yes(`${stores[id].name}, 오늘부터 우리 가게예요!`);},
sellValue(s,id){return Math.round(stores[id].price*.65+own(s,id).stats.reduce((a,c)=>a+c,0)*80);},
sell(s,id){if(id===0||!own(s,id))return no('본점은 팔 수 없어요.');const v=act.sellValue(s,id);s.cash+=v;s.stores=s.stores.filter(b=>b.id!==id);s.staff.forEach(p=>{if(p.store===id)p.store=0;});note(s,`${stores[id].name}을 매각했어요.`);return yes(`${v.toLocaleString('ko-KR')}만원을 받았어요. 직원은 빵집으로 옮겼어요.`);},
merge(s,id,target){const a=own(s,id),b=own(s,target);if(!a||!b||id===target||target===0)return no('합칠 수 없는 가게예요.');a.stats=a.stats.map((v,i)=>Math.min(MAX_STAT,v+Math.ceil(b.stats[i]/2)));s.staff.forEach(p=>{if(p.store===target)p.store=id;});s.stores=s.stores.filter(x=>x.id!==target);note(s,'가게 역량을 합쳐 더 단단해졌어요.');return yes('합병 완료! 연구 능력의 절반을 이어받았어요.');},
hire(s,id){if(!people[id]||mate(s,id))return no('이미 함께하는 동료예요.');if(s.staff.length>=s.stores.length*5)return no('자리가 부족해요. 가게를 늘려 주세요.');const c=people[id][4]*3;if(!spend(s,c))return poor(s,c);s.staff.push({id,level:1,store:s.stores[0].id});s.quests.team=true;note(s,`${people[id][0]} 합류! 함께 성장해요.`);return yes(`${people[id][0]}, 오늘부터 우리 팀이에요!`);},
train(s,id){const p=mate(s,id);if(!p||p.level>=MAX_STAFF_LEVEL)return no('더 배울 과정이 없어요.');const c=p.level*120;if(!spend(s,c))return poor(s,c);p.level++;s.xp++;s.quests.team=true;return yes(`교육 완료! ${people[id][0]} Lv.${p.level}. 능력과 급여가 함께 올랐어요.`);},
starTrain(s,id){const p=mate(s,id);if(!p||p.level>=MAX_STAFF_LEVEL)return no('더 배울 과정이 없어요.');if(s.stars<3)return no('성장의 별이 3개 필요해요.');s.stars-=3;p.level++;s.xp++;s.quests.team=true;return yes(`별 집중 연수 완료! ${people[id][0]} Lv.${p.level}`);},
assign(s,id,store){const p=mate(s,id);if(!p||!own(s,store))return no('배치할 수 없는 가게예요.');p.store=store;return yes(`${people[id][0]} → ${stores[store].name}`);},
fire(s,id){if(!mate(s,id))return no('우리 직원이 아니에요.');const c=people[id][4];if(!spend(s,c))return poor(s,c);s.staff=s.staff.filter(p=>p.id!==id);return yes('퇴직 위로금을 전하고 계약을 마쳤어요.');},
deposit(s,n){n=Math.round(n);if(!(n>0))return no('맡길 돈이 없어요.');if(!spend(s,n))return poor(s,n);s.bank+=n;return yes(`${n.toLocaleString('ko-KR')}만원을 맡겼어요.`);},
withdraw(s,n){n=Math.round(n);if(!(n>0)||s.bank<n)return no('예금 잔액이 부족해요.');s.bank-=n;s.cash+=n;return yes(`${n.toLocaleString('ko-KR')}만원을 찾았어요.`);},
loan(s,n){n=Math.round(n);if(!(n>0)||s.debt+n>LOAN_LIMIT)return no('대출 한도는 3,000만원이에요.');s.debt+=n;s.cash+=n;return yes(`${n.toLocaleString('ko-KR')}만원을 빌렸어요. 분기마다 3% 이자가 나가요.`);},
repay(s,n){n=Math.round(n);if(!(n>0)||s.debt<n)return no('갚을 대출이 없어요.');if(!spend(s,n))return poor(s,n);s.debt-=n;return yes(`${n.toLocaleString('ko-KR')}만원을 갚았어요.`);},
ready(s){return level(s)>=5&&net(s)>=20000&&s.rep>=65;},
list(s){if(s.listed||!act.ready(s))return no('아직 상장 조건을 채우지 못했어요.');if(!spend(s,500))return poor(s,500);s.listed=true;s.stars+=5;note(s,'기업공개 성공! 골목에서 시작한 꿈이 자랐어요.');return yes('상장 성공! 성장의 별 5개를 받았어요.');},
issue(s){if(!s.listed||s.issued)return no('유상증자는 한 번만 할 수 있어요.');s.issued=true;s.cash+=3000;s.stock=Math.round(s.stock*.8);return yes('3,000만원을 조달했어요. 주가는 20% 희석됐어요.');},
meeting(s,ok){if(!s.listed||s.meetingTurn===s.turn)return no('주주총회는 분기마다 한 번이에요.');s.meetingTurn=s.turn;s.rep=clamp(s.rep+(ok?5:-3),10,100);if(ok){s.stars+=2;s.stock+=15;}note(s,ok?'근거 있는 발표로 주주의 신뢰를 얻었어요.':'주주총회: 다음에는 숫자를 더 살펴봐요.');return ok?yes('설득 성공! 별 2개, 평판 +5'):no('아쉬워요. 매출과 현금 흐름은 달라요.');},
canRescue(s){return s.cash<0&&s.cash+s.bank+(LOAN_LIMIT-s.debt)<0;},
rescue(s){if(!act.canRescue(s))return no('예금 인출이나 대출로 먼저 해결할 수 있어요.');s.cash=500;s.bank=0;s.debt=LOAN_LIMIT;s.rep=Math.max(10,s.rep-15);note(s,'회생 지원으로 재출발. 부채 3,000만원을 안고 다시 시작해요.');return yes('회생 지원을 받았어요. 다시 시작해 봐요!');},
event(s){return s.turn>0&&s.turn%2===0&&s.eventTurn!==s.turn?events[Math.floor(s.turn/2-1)%events.length]:null;},
answerEvent(s,accept){const e=act.event(s);if(!e)return no('이미 결정했어요.');if(accept&&!spend(s,e.cost))return poor(s,e.cost);s.eventTurn=s.turn;if(!accept)return yes('다음 기회에 함께하기로 했어요.');s.rep=Math.min(100,s.rep+e.rep);s.xp+=e.xp;note(s,'이웃과 동료를 위한 선택이 가게의 내일을 바꿔요.');return yes(e.rep?`평판이 ${e.rep} 올랐어요!`:`경험이 ${e.xp} 올랐어요!`);},
win(s){if(s.won||net(s)<100000)return no('');s.won=true;s.stars+=10;return yes('10억 기업 달성!');},
find(s){if(s.finds.turn!==s.turn)s.finds={turn:s.turn,n:0};if(s.finds.n>=FINDS)return no('이번 분기에 찾을 건 다 찾았어요.');s.finds.n++;s.cash+=10;return yes(`나무에서 10만원어치 열매를 찾았어요! (${s.finds.n}/${FINDS})`);}
};
const int=(v,a,b)=>Number.isInteger(v)&&v>=a&&v<=b,fin=v=>Number.isFinite(v),uniq=a=>new Set(a).size===a.length;
const safeAvatar=a=>a&&['face','outfit','pet'].every(k=>int(a[k],0,7))?{face:a.face,outfit:a.outfit,pet:a.pet,name:String(a.name||'사장님').replace(/[<>&"']/g,'').slice(0,8)||'사장님',hat:a.hat!==false}:null;
/* 구버전 저장(2D판)도 같은 version 1이다. 검증 후 새 항목만 채운다. 잘못된 파일은 null. */
function load(v){try{
if(!v||v.version!==1||!fin(v.cash)||Math.abs(v.cash)>1e12||!int(v.turn,0,1e6)||!['debt','bank','stars','xp','rep','stock'].every(k=>fin(v[k])&&v[k]>=0))return null;
if(!Array.isArray(v.stores)||!v.stores.length||!v.stores.every(b=>int(b.id,0,4)&&Array.isArray(b.stats)&&b.stats.length===3&&b.stats.every(n=>int(n,1,MAX_STAT)))||!uniq(v.stores.map(b=>b.id))||!v.stores.some(b=>b.id===0))return null;
if(!Array.isArray(v.staff)||!v.staff.every(p=>int(p.id,0,5)&&int(p.level,1,MAX_STAFF_LEVEL)&&v.stores.some(b=>b.id===p.store))||!uniq(v.staff.map(p=>p.id)))return null;
if(!Array.isArray(v.history)||!v.history.every(r=>['profit','sales','score','turn'].every(k=>fin(r[k])))||!Array.isArray(v.log)||!v.log.every(t=>typeof t==='string'))return null;
const e=extras(),o={...fresh(),...v,avatar:safeAvatar(v.avatar)};
o.best={};for(let i=0;i<15;i++)if(fin(v.best?.[i]))o.best[i]=clamp(v.best[i],0,1.15);
o.quests=v.quests&&typeof v.quests==='object'?{...v.quests}:e.quests;o.finds=v.finds&&int(v.finds.n,0,FINDS)&&int(v.finds.turn,0,1e6)?{turn:v.finds.turn,n:v.finds.n}:e.finds;o.plays=int(v.plays,0,1e9)?v.plays:0;
if(v.turn>0)o.quests.work=true;if(v.stores.length>1)o.quests.expand=true;if(v.staff.length>1||v.staff.some(p=>p.level>1))o.quests.team=true;if(v.stores.some(b=>b.stats.some(n=>n>1)))o.quests.research=true;
return o;}catch{return null;}}
const quests=[
{id:'work',title:'첫 영업 시작하기',hint:'영업하기를 눌러 빵집 일 하나를 골라 보세요.',place:'work'},
{id:'research',title:'빵집 연구 한 번 하기',hint:'내일 빵집에 들러 제품 연구를 눌러 보세요.',place:'store0'},
{id:'team',title:'동료 채용하거나 교육하기',hint:'인재 사무소에서 함께할 동료를 만나 보세요.',place:'people'},
{id:'expand',title:'두 번째 가게 열기',hint:'부동산에서 모레 카페(1,800만)를 인수해 보세요.',place:'stores'},
{id:'listed',title:'주식시장에 상장하기',hint:'레벨 5 · 순자산 2억 · 평판 65를 채우면 돼요.',place:'stock',done:s=>s.listed},
{id:'won',title:'순자산 10억 기업 되기',hint:'가게를 늘리고 연구해서 큰 회사로 키워요.',place:'office',done:s=>s.won}];
const quest=s=>quests.find(q=>!(q.done?q.done(s):s.quests[q.id]))||null;
const grade=x=>x>1?['초월!','✨',3]:x>=1?['대성공!','🌟',3]:x>=.8?['성공!','🌿',2]:x>=.6?['괜찮아요','🙂',1]:x>=.4?['아쉬워요','🍂',0]:['다시 도전!','🌧',0];
const api={stores,people,events,fresh,level,stage,toNext,net,wage,storeSales,forecast,settle,spend,act,load,quests,quest,grade,safeAvatar,MAX_STAT,LOAN_LIMIT};if(typeof module!=='undefined')module.exports=api;else root.Boss=api;
})(typeof window==='undefined'?globalThis:window);
