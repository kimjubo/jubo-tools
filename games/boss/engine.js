/* 순수 경영 규칙. 화면·3D와 무관하며 Node에서 그대로 검사한다. 금액 단위는 만원. */
(function(root){
/* 금액 표기: 10650 → 1억 650만원, 20000 → 2억원 */
const won=n=>{n=Math.round(n)||0;const a=Math.abs(n),e=Math.floor(a/10000),m=a%10000,f=v=>v.toLocaleString('ko-KR');return(n<0?'-':'')+(e?f(e)+'억':'')+(e&&m?' ':'')+(m||!e?f(m)+'만':'')+'원';};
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
['도윤','회계 담당','작은 지출도 놓치지 않는 숫자 친구예요.',[2,4,2],60,5],
['미소','바리스타','컵마다 작은 그림을 그려 드려요.',[3,4,1],55,6],
['단비','배달 담당','지름길을 모두 아는 동네 길잡이예요.',[2,3,3],50,7],
['태오','목수','말수는 적지만 솜씨는 확실해요.',[5,2,1],65,8],
['나래','디자이너','간판 글씨 하나도 허투루 두지 않아요.',[2,1,5],65,9],
['호두','반려견 마스코트','가게 앞을 지키는 꼬리 흔들기 선수예요.',[1,3,3],30,10],
['은결','신입 사원','“뭐든 시키면 중간은 해요!” 잡일에 능해요.',[2,2,2],30,11],
['초롱','상담사','화난 손님도 웃으며 돌아가게 해요.',[1,5,1],55,12],
['가람','영업 담당','한 번 만난 사람은 꼭 단골로 만들어요.',[1,3,5],75,13],
['두리','수리 기사','고장 난 것만 보면 눈이 반짝여요.',[4,3,1],60,14],
['보배','품질 검사원','빵 부스러기 하나도 그냥 넘기지 않아요.',[4,2,4],75,15]];
const CREW=3,KEEP_MAX=10,WAIT=-1;
/* 저장마다 다른 씨앗에서 늘 같은 값이 나오는 난수. 새로고침으로 결과를 바꿀 수 없다. */
const hash=(a,b)=>{let h=(Math.imul(a|0,2654435761)^Math.imul((b|0)+1,40503))>>>0;h=Math.imul(h^h>>>15,2246822519)>>>0;h=Math.imul(h^h>>>13,3266489917)>>>0;return(h^h>>>16)>>>0;},shuffleBy=(n,seed)=>Array.from({length:n},(_,i)=>i).sort((a,b)=>hash(seed,a)-hash(seed,b));
const MAX_STAT=8,MAX_STAFF_LEVEL=5,LOAN_LIMIT=3000,FINDS=3;
const events=[
{title:'친환경 포장 제안',text:'분해되는 종이 포장으로 바꿔 볼까요?',cost:300,rep:8,xp:0},
{title:'동네 축제 초대',text:'빵과 음료를 이웃과 나누고 가게를 알려 봐요.',cost:200,rep:6,xp:0},
{title:'직원 학습 모임',text:'동료들이 함께 공부할 시간을 요청했어요.',cost:150,rep:0,xp:2}];
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
/* 사장님 성향: 질서·중립·혼돈 × 선·중립·악. 영업 중 사건에서 고른 답으로 움직인다. */
const NATURES=[['질서 · 선','모범 사장님'],['질서 · 중립','원칙 사장님'],['질서 · 악','깐깐한 사장님'],['중립 · 선','다정한 사장님'],['중립 · 중립','균형 잡힌 사장님'],['중립 · 악','실속파 사장님'],['혼돈 · 선','마음 넓은 괴짜'],['혼돈 · 중립','자유로운 영혼'],['혼돈 · 악','승부사 사장님']];
const LAW_SHOP=[2,1,4],GOOD_SHOP=[0,3,null],side=v=>v>=3?0:v<=-3?2:1,TRAIT_MAX=8;
const nature=s=>{const l=side(s.trait.law),g=side(s.trait.good);return{id:l*3+g,axis:NATURES[l*3+g][0],name:NATURES[l*3+g][1],shops:[LAW_SHOP[l],GOOD_SHOP[g]].filter(v=>v!==null),thrift:g===2};};
const PAYS=[[0,1],[30,1],[60,3],[100,5]],SELF_MAX=5;
const extras=()=>({seed:0,uid:'',company:'',resumes:[],board:[],read:[],exams:{},trait:{law:0,good:0},wallet:0,pay:30,self:[0,0,0],rivals:[],beat:{},incidentTurn:-1,avatar:null,best:{},quests:{},finds:{turn:0,n:0},plays:0});
const newBoard=s=>{s.board=shuffleBy(people.length,s.seed+s.turn*97).filter(id=>!s.staff.some(p=>p.id===id)&&!s.resumes.includes(id)).slice(0,4);return s;};
const fresh=(seed=0,uid='')=>newBoard({version:1,turn:0,cash:1500,debt:0,bank:0,stars:5,xp:0,rep:55,listed:false,stock:100,issued:false,staff:[{id:0,level:1,store:0}],stores:[{id:0,stats:[1,1,1],green:false}],history:[],log:['할머니가 물려준 빵집. 오늘부터 내가 사장이다!'],eventTurn:-1,won:false,...extras(),seed,uid});
/* 이력서에서는 능력 하나가 가려져 있고, 실제 값은 이력서와 1까지 다를 수 있다. */
const hidden=(s,id)=>({hid:hash(s.seed+11,id)%3,adj:hash(s.seed+7,id)%3-1}),skills=p=>people[p.id][3].map((v,i)=>i===p.hid?clamp(v+p.adj,1,5):v),applicants=s=>s.board.filter(id=>!s.staff.some(p=>p.id===id)&&!s.resumes.includes(id));
const crew=(s,id)=>s.staff.filter(p=>p.store===id),capacity=s=>s.stores.length*CREW;
/* 자리가 없는 직원은 빈 가게로, 그것도 없으면 대기(-1)로 옮긴다. */
const seat=(s,p,want)=>{const b=[want,...s.stores.map(b=>b.id)].find(id=>s.stores.some(b=>b.id===id)&&s.staff.filter(q=>q!==p&&q.store===id).length<CREW);p.store=b===undefined?WAIT:b;};
/* 레벨마다 호칭 하나. 경험 3마다 레벨이 오른다. */
const TITLES=['새내기 점주','성실한 점주','골목 사장님','단골 부자','골목대장','소문난 경영인','마을의 자랑','장사의 달인','경영 명장','전설의 사장님'],LEVEL_XP=3,level=s=>Math.min(TITLES.length,1+Math.floor(s.xp/LEVEL_XP)),title=lv=>TITLES[lv-1];
const net=s=>Math.round(s.cash+s.bank-s.debt+s.stores.reduce((a,b)=>a+800+stores[b.id].price+b.stats.reduce((x,y)=>x+y,0)*120,0));
/* 외관 단계: 연구 합계 8에서 2단계, 14에서 3단계 */
const STAGES=[8,14],points=b=>b.stats.reduce((x,y)=>x+y,0),stage=b=>1+STAGES.filter(n=>points(b)>=n).length,toNext=b=>stage(b)>2?0:STAGES[stage(b)-1]-points(b);
const wage=p=>people[p.id][4]*(1+(p.level-1)*.2);
const storeSales=(s,b,score=1)=>{const st=b.stats.slice();s.staff.filter(p=>p.store===b.id).forEach(p=>skills(p).forEach((v,i)=>st[i]+=v*p.level*.22));s.self.forEach((v,i)=>st[i]+=v*.25);return(1+.08*nature(s).shops.filter(x=>x===b.id).length)*stores[b.id].base*(.8+st[0]*.13+st[1]*.09+st[2]*.1)*(.6+s.rep/100)*score;};
const forecast=(s,score=1)=>{let sales=0,overhead=0;for(const b of s.stores){sales+=storeSales(s,b,score);overhead+=stores[b.id].base*(b.green?.26:.34);}const salary=s.staff.reduce((a,p)=>a+wage(p),0),materials=sales*.32,interest=s.debt*.03,deposit=s.bank*.01,pay=s.pay;if(nature(s).thrift)overhead*=.92;return{pay,sales:Math.round(sales),materials:Math.round(materials),overhead:Math.round(overhead),salary:Math.round(salary),interest:Math.round(interest),deposit:Math.round(deposit),profit:Math.round(sales-materials-overhead-salary-pay-interest+deposit)};};
const note=(s,t)=>{s.log.unshift(t);s.log=s.log.slice(0,30);};
function settle(s,score){score=clamp(score,.2,1.15);const r=forecast(s,score);s.cash+=r.profit;s.wallet+=r.pay;s.turn++;s.xp++;s.rep=clamp(s.rep+(score>=1?3:score<.5?-3:0),10,100);if(score>=1)s.stars++;s.stock=Math.max(10,Math.round(s.stock*(1+clamp(r.profit/10000,-.25,.2))));s.history.push({turn:s.turn,...r,score,stock:s.stock});s.history=s.history.slice(-20);note(s,`${s.turn}분기 결산 · 순이익 ${won(r.profit)}`);newBoard(s);return r;}
function spend(s,n){if(!Number.isFinite(n)||n<0||s.cash<n)return false;s.cash-=n;return true;}
/* 행동: 성공하면 {ok:true,msg}, 실패하면 상태를 바꾸지 않고 {ok:false,msg} */
const yes=msg=>({ok:true,msg}),no=msg=>({ok:false,msg}),poor=(s,n)=>no(`운영 자금이 ${won(n-s.cash)} 부족해요.`);
const own=(s,id)=>s.stores.find(b=>b.id===id),mate=(s,id)=>s.staff.find(p=>p.id===id);
const act={
upgrade(s,id,i){const b=own(s,id);if(!b||b.stats[i]>=MAX_STAT)return no('이미 최고 단계예요.');const c=b.stats[i]*180;if(!spend(s,c))return poor(s,c);const g=stage(b);b.stats[i]++;s.quests.research=true;return yes(stage(b)>g?`새 단장 완료! ${stores[id].name} 외관이 ${stage(b)}단계가 됐어요.`:`${['제품','서비스','홍보'][i]} 연구 완료! Lv.${b.stats[i]}이 됐어요.`);},
green(s,id){const b=own(s,id);if(!b||b.green)return no('이미 친환경 가게예요.');if(!spend(s,350))return poor(s,350);b.green=true;s.rep=Math.min(100,s.rep+3);return yes('친환경 가게로 바꿨어요. 관리비가 줄고 평판이 올랐어요.');},
buy(s,id){if(!stores[id]||own(s,id))return no('이미 우리 가게예요.');const c=stores[id].price;if(!spend(s,c))return poor(s,c);s.stores.push({id,stats:[1,1,1],green:false});s.xp+=2;s.quests.expand=true;note(s,`${stores[id].name} 개점! 새로운 동료를 기다려요.`);return yes(`${stores[id].name}, 오늘부터 우리 가게예요!`);},
sellValue(s,id){return Math.round(stores[id].price*.65+own(s,id).stats.reduce((a,c)=>a+c,0)*80);},
sell(s,id){if(id===0||!own(s,id))return no('본점은 팔 수 없어요.');const v=act.sellValue(s,id);s.cash+=v;const out=crew(s,id);s.stores=s.stores.filter(b=>b.id!==id);out.forEach(p=>seat(s,p,0));note(s,`${stores[id].name}을 매각했어요.`);return yes(`${won(v)}을 받았어요. 직원은 자리가 있는 가게로 옮겼어요.`);},
merge(s,id,target){const a=own(s,id),b=own(s,target);if(!a||!b||id===target||target===0)return no('합칠 수 없는 가게예요.');a.stats=a.stats.map((v,i)=>Math.min(MAX_STAT,v+Math.ceil(b.stats[i]/2)));const out=crew(s,target);s.stores=s.stores.filter(x=>x.id!==target);out.forEach(p=>seat(s,p,id));note(s,'가게 역량을 합쳐 더 단단해졌어요.');return yes('합병 완료! 연구 능력의 절반을 이어받았어요.');},
hire(s,id){if(!people[id]||mate(s,id))return no('이미 함께하는 동료예요.');if(!s.resumes.includes(id)&&!s.board.includes(id))return no('이번 분기에는 지원하지 않았어요.');if(s.staff.length>=capacity(s))return no('한 가게에 3명까지예요. 가게를 늘려 주세요.');const c=people[id][4]*3;if(!spend(s,c))return poor(s,c);const h=hidden(s,id),p={id,level:1,store:WAIT,...h};s.staff.push(p);seat(s,p,s.stores[0].id);s.resumes=s.resumes.filter(x=>x!==id);s.quests.team=true;note(s,`${people[id][0]} 합류! 함께 성장해요.`);return yes(`${people[id][0]} 합류! 가려져 있던 ${['제품','서비스','홍보'][h.hid]} 능력은 ${skills(p)[h.hid]}${h.adj>0?', 이력서보다 뛰어나요!':h.adj<0?', 기대보단 조금 낮아요.':'이에요.'}`);},
keep(s,id){if(!applicants(s).includes(id))return no('보관할 수 없는 이력서예요.');if(s.resumes.length>=KEEP_MAX)return no('이력서는 10명까지 보관할 수 있어요.');s.resumes.push(id);return yes(`${people[id][0]}의 이력서를 보관했어요. (${s.resumes.length}/${KEEP_MAX})`);},
drop(s,id){if(!s.resumes.includes(id))return no('보관하지 않은 이력서예요.');s.resumes=s.resumes.filter(x=>x!==id);return yes('이력서를 돌려보냈어요.');},
train(s,id){const p=mate(s,id);if(!p||p.level>=MAX_STAFF_LEVEL)return no('더 배울 과정이 없어요.');const c=p.level*120;if(!spend(s,c))return poor(s,c);p.level++;s.xp++;s.quests.team=true;return yes(`교육 완료! ${people[id][0]} Lv.${p.level}. 능력과 급여가 함께 올랐어요.`);},
starTrain(s,id){const p=mate(s,id);if(!p||p.level>=MAX_STAFF_LEVEL)return no('더 배울 과정이 없어요.');if(s.stars<3)return no('성장의 별이 3개 필요해요.');s.stars-=3;p.level++;s.xp++;s.quests.team=true;return yes(`별 집중 연수 완료! ${people[id][0]} Lv.${p.level}`);},
assign(s,id,store){const p=mate(s,id);if(!p||store!==WAIT&&!own(s,store))return no('배치할 수 없는 가게예요.');if(store===WAIT){p.store=WAIT;return yes(`${people[id][0]}, 잠시 대기해요. 급여는 그대로 나가요.`);}if(p.store!==store&&crew(s,store).length>=CREW)return no('한 가게에는 3명까지 일할 수 있어요.');p.store=store;return yes(`${people[id][0]} → ${stores[store].name}`);},
fire(s,id){if(!mate(s,id))return no('우리 직원이 아니에요.');const c=people[id][4];if(!spend(s,c))return poor(s,c);s.staff=s.staff.filter(p=>p.id!==id);return yes('퇴직 위로금을 전하고 계약을 마쳤어요.');},
deposit(s,n){n=Math.round(n);if(!(n>0))return no('맡길 돈이 없어요.');if(!spend(s,n))return poor(s,n);s.bank+=n;return yes(`${won(n)}을 맡겼어요.`);},
withdraw(s,n){n=Math.round(n);if(!(n>0)||s.bank<n)return no('예금 잔액이 부족해요.');s.bank-=n;s.cash+=n;return yes(`${won(n)}을 찾았어요.`);},
loan(s,n){n=Math.round(n);if(!(n>0)||s.debt+n>LOAN_LIMIT)return no('대출 한도는 3,000만원이에요.');s.debt+=n;s.cash+=n;return yes(`${won(n)}을 빌렸어요. 분기마다 3% 이자가 나가요.`);},
repay(s,n){n=Math.round(n);if(!(n>0)||s.debt<n)return no('갚을 대출이 없어요.');if(!spend(s,n))return poor(s,n);s.debt-=n;return yes(`${won(n)}을 갚았어요.`);},
ready(s){return level(s)>=5&&net(s)>=20000&&s.rep>=65;},
list(s){if(s.listed||!act.ready(s))return no('아직 상장 조건을 채우지 못했어요.');if(!spend(s,500))return poor(s,500);s.listed=true;s.stars+=5;note(s,'기업공개 성공! 골목에서 시작한 꿈이 자랐어요.');return yes('상장 성공! 성장의 별 5개를 받았어요.');},
issue(s){if(!s.listed||s.issued)return no('유상증자는 한 번만 할 수 있어요.');s.issued=true;s.cash+=3000;s.stock=Math.round(s.stock*.8);return yes('3,000만원을 조달했어요. 주가는 20% 희석됐어요.');},
/* 발표자의 가장 높은 능력이 발표 기술이 된다: 제품 → 오답 하나 지우기, 서비스 → 실패해도 평판 유지, 홍보 → 성공 때 평판 +3 */
speech(s,who){const p=mate(s,who);if(!p)return'boss';const k=skills(p);return['proof','calm','charm'][k.indexOf(Math.max(...k))];},
meeting(s,ok,who){const skill=act.speech(s,who);if(!s.listed||s.meetingTurn===s.turn)return no('주주총회는 분기마다 한 번이에요.');s.meetingTurn=s.turn;s.rep=clamp(s.rep+(ok?skill==='charm'?8:5:skill==='calm'?0:-3),10,100);if(ok&&skill==='boss')s.xp++;if(ok){s.stars+=2;s.stock+=15;}note(s,ok?'근거 있는 발표로 주주의 신뢰를 얻었어요.':'주주총회: 다음에는 숫자를 더 살펴봐요.');return ok?yes(`설득 성공! 별 2개, 평판 +${skill==='charm'?8:5}${skill==='boss'?', 경험 +1':''}`):no('아쉬워요. 매출과 현금 흐름은 달라요.');},
canRescue(s){return s.cash<0&&s.cash+s.bank+(LOAN_LIMIT-s.debt)<0;},
rescue(s){if(!act.canRescue(s))return no('예금 인출이나 대출로 먼저 해결할 수 있어요.');s.cash=500;s.bank=0;s.debt=LOAN_LIMIT;s.rep=Math.max(10,s.rep-15);note(s,'회생 지원으로 재출발. 부채 3,000만원을 안고 다시 시작해요.');return yes('회생 지원을 받았어요. 다시 시작해 봐요!');},
event(s){return s.turn>0&&s.turn%2===0&&s.eventTurn!==s.turn?events[Math.floor(s.turn/2-1)%events.length]:null;},
answerEvent(s,accept){const e=act.event(s);if(!e)return no('이미 결정했어요.');if(accept&&!spend(s,e.cost))return poor(s,e.cost);s.eventTurn=s.turn;if(!accept)return yes('다음 기회에 함께하기로 했어요.');s.rep=Math.min(100,s.rep+e.rep);s.xp+=e.xp;shift(s,0,1);note(s,'이웃과 동료를 위한 선택이 가게의 내일을 바꿔요.');return yes(e.rep?`평판이 ${e.rep} 올랐어요!`:`경험이 ${e.xp} 올랐어요!`);},
setPay(s,n){const o=PAYS.find(x=>x[0]===n);if(!o||s.pay===n)return no('고를 수 없는 월급이에요.');if(level(s)<o[1])return no(`사장님 레벨 ${o[1]}부터 받을 수 있어요.`);s.pay=n;return yes(n?`이제 분기마다 ${won(n)}을 월급으로 받아요.`:'당분간 월급을 받지 않아요.');},
study(s,i){if(!int(i,0,2)||s.self[i]>=SELF_MAX)return no('이미 최고 단계예요.');const c=act.studyCost(s,i);if(s.wallet<c)return no(`개인 통장에 ${won(c-s.wallet)}이 더 필요해요.`);s.wallet-=c;s.self[i]++;return yes(`${['제품','서비스','홍보'][i]} 공부 완료! 모든 가게에 도움이 돼요.`);},
studyCost:(s,i)=>(s.self[i]+1)*60,
read(s,i){if(!int(i,0,issues(s)-1))return no('아직 나오지 않은 호예요.');if(!s.read.includes(i))s.read.push(i);return yes('');},
examOpen:(s,k)=>[0,1,2].every(i=>s.read.includes(k*3+i)),
exam(s,k,score){if(!int(k,0,EXAMS-1)||!act.examOpen(s,k)||!int(score,0,100))return no('아직 볼 수 없는 시험이에요.');const old=s.exams[k],gain=Math.max(0,medal(score)-medal(old)),first=medal(score)&&!medal(old);if(old===undefined||score>old)s.exams[k]=score;s.stars+=gain;if(first){s.rep=Math.min(100,s.rep+2);s.xp++;note(s,'사장님이 자격증 시험에 합격했어요!');}return{ok:true,pass:!!medal(score),gain,first:!!first,msg:medal(score)?gain?`합격! 별 ${gain}개를 받았어요.`:'합격! 지난번 점수를 넘으면 별을 더 받아요.':'80점부터 합격이에요. 다시 도전해 봐요!'};},
incident(s){if(s.turn<3||s.turn%2===0||s.incidentTurn===s.turn)return null;const n=(s.turn-3)/2,L=incidents.length,e=incidents[shuffleBy(L,s.seed+Math.floor(n/L)*31+3)[n%L]],p=s.staff.filter(p=>p.store>=0),q=p.length?p[hash(s.seed,s.turn)%p.length]:null,sales=forecast(s).sales,fill=t=>t.replaceAll('{who}',q?people[q.id][0]:'우리 직원');return{...e,text:fill(e.text),who:q?q.id:null,picks:e.picks.map(x=>({...x,say:fill(x.say),cash:Math.round(sales*x.cash/10)*10}))};},
answerIncident(s,i){const e=act.incident(s),x=e&&e.picks[i];if(!x)return no('이미 지나간 일이에요.');s.incidentTurn=s.turn;s.cash+=x.cash;s.rep=clamp(s.rep+x.rep,10,100);const b=nature(s).id;shift(s,x.law,x.good);note(s,`${e.title}: ${x.t}`);return{ok:true,msg:'',pick:x,turned:nature(s).id!==b};},
addRival(s,r){r=safeRival(r);if(!r)return no('회사 카드를 읽을 수 없어요. 링크를 다시 받아 주세요.');if(r.u===s.uid)return no('우리 회사 카드예요. 친구에게 보내 주세요!');const i=s.rivals.findIndex(x=>x.u===r.u);if(i<0&&s.rivals.length>=RIVAL_MAX)return no('경쟁 기업은 12곳까지 등록할 수 있어요.');if(i<0){s.rivals.push(r);if(r.w<net(s))s.beat[r.u]=true;}else s.rivals[i]=r;return yes(`${r.c}${i<0?', 새 경쟁 기업으로 등록했어요!':'의 새 소식을 받았어요!'}`);},
dropRival(s,u){if(!s.rivals.some(r=>r.u===u))return no('등록하지 않은 회사예요.');s.rivals=s.rivals.filter(r=>r.u!==u);return yes('경쟁 기업에서 뺐어요.');},
/* 순자산으로 앞지른 회사마다 한 번만 별을 준다 */
overtake(s){const n=net(s),won=ranking(s,'net').filter(r=>!r.me&&r.net<n&&!s.beat[r.u]);won.forEach(r=>{s.beat[r.u]=true;s.stars++;});return won.map(r=>r.name);},
setCompany(s,t){s.company=cleanName(t,12);return yes('회사 이름을 정했어요.');},
win(s){if(s.won||net(s)<100000)return no('');s.won=true;s.stars+=10;return yes('10억 기업 달성!');},
find(s){if(s.finds.turn!==s.turn)s.finds={turn:s.turn,n:0};if(s.finds.n>=FINDS)return no('이번 분기에 찾을 건 다 찾았어요.');s.finds.n++;s.cash+=10;return yes(`나무에서 10만원어치 열매를 찾았어요! (${s.finds.n}/${FINDS})`);}
};
const cleanName=(t,n)=>String(t??'').replace(/[<>&"'\u0000-\u001f\u202a-\u202e\u2066-\u2069]/g,'').trim().slice(0,n);
/* 경쟁 기업: 마을의 가상 회사 다섯 곳과, 링크로 받은 다른 사용자의 회사 */
const RIVAL_MAX=12,ais=[['ai0','솜사탕 제과',2900,260,96,3],['ai1','또박또박 문구',6000,420,110,5],['ai2','숲속 가구',14000,700,124,7],['ai3','별똥별 전자',32000,1300,150,4],['ai4','고래 해운',70000,2100,190,6]];
const aiAt=(k,t)=>{const[u,name,n0,g,p0,w]=ais[k],q=Math.min(t,400),wave=Math.sin(q/w+k)*.09+(hash(k+50,q)%100/100-.5)*.06;return{u,name,ai:true,turn:t,net:Math.round(n0+g*q),stock:Math.max(10,Math.round(p0*(1+q*.018)*(1+wave))),listed:true};};
const companyName=s=>s.company||((s.avatar?.name||'사장님')+'네 회사');
const trend=s=>s.history.map(h=>h.stock).filter(fin).slice(-8);
function ranking(s,by){const rows=[{u:s.uid,me:true,name:companyName(s),boss:s.avatar,turn:s.turn,net:net(s),stock:s.stock,listed:s.listed,trend:trend(s)},...ais.map((_,k)=>({...aiAt(k,s.turn),trend:Array.from({length:8},(_,i)=>s.turn-7+i).filter(t=>t>=0).map(t=>aiAt(k,t).stock)})),...s.rivals.map(r=>({u:r.u,name:r.c,boss:r.a,friend:true,turn:r.t,net:r.w,stock:r.p,listed:r.l,level:r.e,rep:r.r,shops:r.s,trend:r.h}))];return(by==='stock'?rows.filter(r=>r.listed):rows).sort((a,b)=>by==='stock'?b.stock-a.stock:b.net-a.net);}
/* 회사 카드: 게임 속 숫자와 모습만 담는다. 서버 없이 링크 하나로 주고받는다. */
const card=s=>({v:1,u:s.uid,c:companyName(s),a:s.avatar,t:s.turn,w:net(s),p:s.stock,l:s.listed,e:level(s),r:s.rep,s:s.stores.map(b=>[b.id,stage(b)]),h:trend(s)});
function safeRival(v){try{if(!v||v.v!==1||typeof v.u!=='string'||!/^[a-z0-9]{8,16}$/.test(v.u)||!int(v.t,0,1e6)||!fin(v.w)||Math.abs(v.w)>1e12||!fin(v.p)||v.p<0||v.p>1e9||!int(v.e,1,10)||!fin(v.r)||v.r<0||v.r>100||!Array.isArray(v.s)||!v.s.length||v.s.length>5||!v.s.every(x=>Array.isArray(x)&&int(x[0],0,4)&&int(x[1],1,3))||!uniq(v.s.map(x=>x[0]))||!Array.isArray(v.h)||v.h.length>8||!v.h.every(x=>fin(x)&&x>=0&&x<=1e9))return null;const a=safeAvatar(v.a);return a?{v:1,u:v.u,c:cleanName(v.c,14)||a.name+'네 회사',a,t:v.t,w:Math.round(v.w),p:Math.round(v.p),l:v.l===true,e:v.e,r:Math.round(v.r),s:v.s.map(x=>[x[0],x[1]]),h:v.h.map(Math.round)}:null;}catch{return null;}}
const pack=s=>btoa(String.fromCharCode(...new TextEncoder().encode(JSON.stringify(card(s))))).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');
/* 링크 전체를 붙여 넣어도, 코드만 붙여 넣어도 읽는다. */
const unpack=t=>{try{const m=String(t).trim().match(/(?:rival=)?([A-Za-z0-9_-]{40,2400})\s*$/);return m?safeRival(JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(m[1].replace(/-/g,'+').replace(/_/g,'/')),c=>c.charCodeAt(0))))):null;}catch{return null;}};
const ISSUES=15,EXAMS=5,issues=s=>Math.min(ISSUES,s.turn),medal=x=>x>=100?3:x>=90?2:x>=80?1:0;
const shift=(s,l,g)=>{s.trait.law=clamp(s.trait.law+l,-TRAIT_MAX,TRAIT_MAX);s.trait.good=clamp(s.trait.good+g,-TRAIT_MAX,TRAIT_MAX);};
const int=(v,a,b)=>Number.isInteger(v)&&v>=a&&v<=b,fin=v=>Number.isFinite(v),uniq=a=>new Set(a).size===a.length;
const safeAvatar=a=>a&&['face','outfit','pet'].every(k=>int(a[k],0,7))?{face:a.face,outfit:a.outfit,pet:a.pet,name:String(a.name||'사장님').replace(/[<>&"']/g,'').slice(0,8)||'사장님',hat:a.hat!==false}:null;
/* 구버전 저장(2D판)도 같은 version 1이다. 검증 후 새 항목만 채운다. 잘못된 파일은 null. */
function load(v){try{
if(!v||v.version!==1||!fin(v.cash)||Math.abs(v.cash)>1e12||!int(v.turn,0,1e6)||!['debt','bank','stars','xp','rep','stock'].every(k=>fin(v[k])&&v[k]>=0))return null;
if(!Array.isArray(v.stores)||!v.stores.length||!v.stores.every(b=>int(b.id,0,4)&&Array.isArray(b.stats)&&b.stats.length===3&&b.stats.every(n=>int(n,1,MAX_STAT)))||!uniq(v.stores.map(b=>b.id))||!v.stores.some(b=>b.id===0))return null;
if(!Array.isArray(v.staff)||!v.staff.every(p=>int(p.id,0,people.length-1)&&int(p.level,1,MAX_STAFF_LEVEL)&&(p.store===WAIT||v.stores.some(b=>b.id===p.store)))||!uniq(v.staff.map(p=>p.id)))return null;
if(!Array.isArray(v.history)||!v.history.every(r=>['profit','sales','score','turn'].every(k=>fin(r[k])))||!Array.isArray(v.log)||!v.log.every(t=>typeof t==='string'))return null;
const e=extras(),o={...fresh(),...v,avatar:safeAvatar(v.avatar)};
o.staff=v.staff.map(p=>({id:p.id,level:p.level,store:p.store,...(int(p.hid,0,2)&&int(p.adj,-1,1)?{hid:p.hid,adj:p.adj}:{})}));o.stores=v.stores.map(b=>({id:b.id,stats:[...b.stats],green:b.green===true}));
for(const b of o.stores)crew(o,b.id).slice(CREW).forEach(p=>{p.store=WAIT;seat(o,p,WAIT);});
o.seed=int(v.seed,0,2**31)?v.seed:0;o.uid=typeof v.uid==='string'&&/^[a-z0-9]{8,16}$/.test(v.uid)?v.uid:'';o.company=cleanName(v.company,12);
const ids=(a,m,n)=>Array.isArray(a)?[...new Set(a.filter(x=>int(x,0,m-1)))].slice(0,n):[];o.resumes=ids(v.resumes,people.length,KEEP_MAX).filter(id=>!mate(o,id));o.read=ids(v.read,ISSUES,ISSUES);
o.exams={};for(let i=0;i<EXAMS;i++)if(int(v.exams?.[i],0,100))o.exams[i]=v.exams[i];o.trait={law:int(v.trait?.law,-TRAIT_MAX,TRAIT_MAX)?v.trait.law:0,good:int(v.trait?.good,-TRAIT_MAX,TRAIT_MAX)?v.trait.good:0};
o.wallet=fin(v.wallet)&&v.wallet>=0?v.wallet:0;o.pay=PAYS.some(x=>x[0]===v.pay)?v.pay:30;o.self=Array.isArray(v.self)&&v.self.length===3&&v.self.every(x=>int(x,0,SELF_MAX))?[...v.self]:[0,0,0];o.incidentTurn=int(v.incidentTurn,-1,1e6)?v.incidentTurn:-1;
o.rivals=(Array.isArray(v.rivals)?v.rivals:[]).map(safeRival).filter((r,i,a)=>r&&a.findIndex(x=>x&&x.u===r.u)===i).slice(0,RIVAL_MAX);
if(v.beat&&typeof v.beat==='object')o.beat=Object.fromEntries(Object.keys(v.beat).filter(k=>/^[a-z0-9]{3,16}$/.test(k)).slice(0,500).map(k=>[k,true]));else{o.beat={};ais.forEach((_,k)=>{const r=aiAt(k,o.turn);if(r.net<net(o))o.beat[r.u]=true;});}
o.board=Array.isArray(v.board)?ids(v.board,people.length,4):newBoard(o).board;
o.best={};for(let i=0;i<15;i++)if(fin(v.best?.[i]))o.best[i]=clamp(v.best[i],0,1.15);
o.quests=v.quests&&typeof v.quests==='object'?{...v.quests}:e.quests;o.finds=v.finds&&int(v.finds.n,0,FINDS)&&int(v.finds.turn,0,1e6)?{turn:v.finds.turn,n:v.finds.n}:e.finds;o.plays=int(v.plays,0,1e9)?v.plays:0;
if(v.turn>0)o.quests.work=true;if(v.stores.length>1)o.quests.expand=true;if(v.staff.length>1||v.staff.some(p=>p.level>1))o.quests.team=true;if(v.stores.some(b=>b.stats.some(n=>n>1)))o.quests.research=true;
return o;}catch{return null;}}
/* 영업 중 사건. cash는 분기 매출에 대한 비율, law와 good은 성향을 움직인다. */
const P=(t,say,cash,rep,law,good)=>({t,say,cash,rep,law,good});
const incidents=[
{title:'나쁜 고객: 고함과 반말',icon:'😤',text:'손님 한 분이 {who}에게 소리를 질러요. “야! 내가 누군 줄 알아? 빨리 안 가져와?”',picks:[
P('차분히 선을 긋고 자리를 바꿔 준다','직원을 먼저 보호했어요. 응대할 사람을 바꾸고 “소리를 지르시면 도와드리기 어려워요”라고 말한 게 좋았어요.',0,4,1,1),P('똑같이 소리친다','속은 시원했지만, 지켜보던 다른 손님들이 발길을 돌렸어요.',0,-4,-2,0),P('무조건 공짜로 드린다','조용해지긴 했지만 다음에도 소리치면 된다고 배웠을지 몰라요.',-.04,0,-1,1)]},
{title:'나쁜 고객: 거짓 환불',icon:'🧾',text:'다른 가게 물건을 들고 와서 돈으로 바꿔 달라고 해요. “여기서 산 거 맞다니까요!”',picks:[
P('판매 기록을 함께 확인한다','기록을 보여 드리니 손님도 착각을 인정했어요. 기록은 가게를 지켜 주는 친구예요.',0,2,2,0),P('귀찮으니 그냥 환불한다','돈이 나갔어요. 소문이 나면 같은 일이 또 생길 수 있어요.',-.05,0,-1,1),P('얼굴 사진을 가게에 붙인다','허락 없이 얼굴을 공개하면 오히려 우리가 책임을 질 수 있어요. 동네 분위기도 싸늘해졌어요.',0,-5,-1,-3)]},
{title:'나쁜 고객: 별점 협박',icon:'⭐',text:'“서비스 안 주면 별점 1점 줄 거예요.” 손님이 휴대폰을 흔들어요.',picks:[
P('정중히 거절하고 대화를 기록한다','원칙을 지켰어요. 솔직한 답글을 본 이웃들이 오히려 응원해 줬어요.',0,3,2,0),P('달라는 대로 준다','별점은 지켰지만 비용이 나갔어요. 공정한 기준이 있으면 덜 흔들려요.',-.06,0,-1,0),P('가짜 별점으로 맞선다','가짜 후기는 손님을 속이는 일이에요. 들통나서 신뢰를 크게 잃었어요.',0,-6,-1,-3)]},
{title:'인기 점원',icon:'💫',text:'{who}의 인기가 대단해요! 만나러 온 손님들이 가게 밖까지 줄을 섰어요.',picks:[
P('이름을 딴 특별 상품을 낸다','깜짝 상품이 하루 만에 다 팔렸어요!',.12,2,-2,0),P('쉬는 시간을 챙기고 성과를 나눈다','{who}의 얼굴이 환해졌어요. 잘되는 만큼 함께 나누면 오래 함께할 수 있어요.',.05,4,0,2),P('쉬는 날 없이 일하게 한다','매출은 올랐지만 {who}가 지쳐 버렸어요. 쉬지 못하면 실수도 늘어요.',.18,-4,0,-3)]},
{title:'배달 중 교통사고',icon:'🛵',text:'배달을 나간 {who}에게서 전화가 왔어요. 골목에서 가볍게 부딪혔대요.',picks:[
P('다친 사람부터 살피고 보험에 알린다','사람이 먼저, 그다음이 기록과 보험이에요. 모두 무사하다니 다행이에요.',-.05,4,1,2),P('현금으로 얼른 마무리한다','기록이 없어서 나중에 다른 말이 나왔고, 돈이 더 들었어요.',-.1,-1,-2,0),P('직원에게 알아서 하라고 한다','일하다 난 사고를 혼자 떠안게 하면 안 돼요. 동료들의 마음이 멀어졌어요.',0,-7,0,-3)]},
{title:'광고 실패',icon:'📣',text:'전단지에 “반값”이라고 쓸 것을 “공짜”라고 인쇄했어요. 손님들이 몰려와요!',picks:[
P('오늘 하루는 약속을 지킨다','돈은 들었지만 “약속을 지키는 가게”라는 소문이 났어요.',-.08,7,0,2),P('사과문을 붙이고 할인권을 드린다','실수를 바로 인정하고 대안을 준비했어요. 대부분 이해해 줬어요.',-.03,2,1,0),P('모른 척한다','손님들이 속았다고 느꼈어요. 잃은 신뢰는 광고로도 못 사요.',0,-7,-1,-2)]},
{title:'가게 도난',icon:'🔍',text:'문을 닫고 세어 보니 진열대 물건이 여러 개 비어요.',picks:[
P('신고하고 거울과 안내문을 설치한다','비용이 조금 들었지만, 눈에 잘 보이는 매장은 도난을 줄여 줘요.',-.04,2,2,0),P('잃어버린 셈 친다','마음은 편하지만 이유를 모르면 또 생길 수 있어요.',-.06,0,-1,0),P('직원 월급에서 뺀다','잃어버린 물건값을 급여에서 마음대로 빼면 안 돼요. 급여는 전부 주는 게 원칙이에요.',0,-6,-1,-3)]},
{title:'방송에 나온 우리 가게',icon:'🎬',text:'동네 방송에서 우리 가게를 소개하고 싶대요. 어떻게 보여 줄까요?',picks:[
P('평소 모습 그대로 보여 준다','꾸미지 않은 모습이 마음을 움직였어요. 방송을 보고 온 손님도 실망하지 않았죠.',.08,5,0,1),P('깜짝 잔치를 연다','온 골목이 들썩였어요! 준비비를 쓰고도 남는 장사였어요.',.05,6,-2,0),P('직원을 손님처럼 꾸며 앉힌다','잠깐은 북적였지만, 알아본 이웃이 고개를 저었어요.',.14,-6,0,-2)]},
{title:'냉장고 고장',icon:'🧊',text:'밤새 냉장고가 멈췄어요. 안에 있던 재료가 미지근해요.',picks:[
P('재료를 버리고 바로 수리한다','아깝지만 옳은 선택이에요. 식중독이 한 번 나면 손해는 비교할 수 없이 커요.',-.07,4,1,1),P('이웃 가게에 부탁해 새 재료를 빌린다','평소 쌓은 정이 힘이 됐어요. 빌린 만큼 꼭 갚기로 했어요.',-.03,3,-2,1),P('티가 안 나니 그냥 쓴다','배탈 난 손님이 나왔어요. 겉으로 멀쩡해 보여도 세균은 눈에 보이지 않아요.',0,-9,0,-4)]},
{title:'갑작스러운 단체 주문',icon:'📦',text:'“내일 아침까지 이백 개, 되죠?” 큰 주문이 들어왔어요.',picks:[
P('만들 수 있는 만큼만 약속한다','지킬 수 있는 약속을 했어요. 손님은 다음 행사도 맡기겠대요.',.07,4,2,0),P('수당을 더 주고 다 함께 도전한다','모두 힘을 모아 해냈어요! 늦게까지 일한 만큼 수당도 챙겼어요.',.09,2,-1,1),P('일단 받고 본다','절반밖에 못 만들었어요. 약속을 어기면 다음 주문도 사라져요.',.04,-7,-2,-1)]},
{title:'위생 점검 나온 날',icon:'📋',text:'구청에서 위생 점검을 나왔어요. 청소 기록장에 빈칸이 하나 있네요.',picks:[
P('있는 그대로 보여 주고 바로잡는다','점검은 혼내려는 게 아니라 고치려는 거예요. 솔직해서 좋다고 하셨어요.',-.02,4,2,1),P('농담으로 분위기를 풀어 본다','담당자는 웃었지만, 빈칸은 다음 점검 때 다시 보겠대요.',0,0,-2,0),P('빈칸을 지어내서 채운다','거짓 기록은 빈칸보다 훨씬 큰 잘못이에요.',0,-6,-1,-3)]},
{title:'단골손님의 편지',icon:'💌',text:'“힘든 날마다 이 가게 덕분에 웃었어요.” 단골 할머니가 편지를 놓고 가셨어요.',picks:[
P('손으로 답장을 써 드린다','할머니가 이웃들에게 답장을 자랑하고 다니신대요.',0,5,0,2),P('할머니 이름을 딴 메뉴를 만든다','허락을 받고 만든 메뉴가 뜻밖의 인기 상품이 됐어요!',.06,2,-2,0),P('기록장에 붙이고 일로 돌아간다','하루의 할 일을 끝까지 마쳤어요. 편지는 힘들 때 꺼내 볼 거예요.',.02,1,2,0)]}];
const quests=[
{id:'work',title:'첫 영업 시작하기',hint:'영업하기를 눌러 빵집 일 하나를 골라 보세요.',place:'work'},
{id:'research',title:'빵집 연구 한 번 하기',hint:'내일 빵집에 들러 제품 연구를 눌러 보세요.',place:'store0'},
{id:'team',title:'동료 채용하거나 교육하기',hint:'인재 사무소에서 함께할 동료를 만나 보세요.',place:'people'},
{id:'expand',title:'두 번째 가게 열기',hint:'부동산에서 모레 카페(1,800만)를 인수해 보세요.',place:'stores'},
{id:'listed',title:'주식시장에 상장하기',hint:'레벨 5 · 순자산 2억 · 평판 65를 채우면 돼요.',place:'stock',done:s=>s.listed},
{id:'won',title:'순자산 10억 기업 되기',hint:'가게를 늘리고 연구해서 큰 회사로 키워요.',place:'office',done:s=>s.won}];
const quest=s=>quests.find(q=>!(q.done?q.done(s):s.quests[q.id]))||null;
const grade=x=>x>1?['초월!','✨',3]:x>=1?['대성공!','🌟',3]:x>=.8?['성공!','🌿',2]:x>=.6?['괜찮아요','🙂',1]:x>=.4?['아쉬워요','🍂',0]:['다시 도전!','🌧',0];
const api={won,TITLES,LEVEL_XP,title,stores,CREW,KEEP_MAX,WAIT,PAYS,SELF_MAX,ISSUES,EXAMS,RIVAL_MAX,TRAIT_MAX,NATURES,incidents,nature,skills,hidden,applicants,crew,capacity,issues,medal,ranking,card,pack,unpack,companyName,newBoard,people,events,fresh,level,stage,toNext,net,wage,storeSales,forecast,settle,spend,act,load,quests,quest,grade,safeAvatar,MAX_STAT,LOAN_LIMIT};if(typeof module!=='undefined')module.exports=api;else root.Boss=api;
})(typeof window==='undefined'?globalThis:window);
