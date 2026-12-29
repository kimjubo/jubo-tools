/* 순수 경영 규칙. 화면·3D와 무관하며 Node에서 그대로 검사한다. 금액 단위는 만원. */
(function(root){
/* 금액 표기: 10650 → 1억 650만원, 20000 → 2억원 */
const won=n=>{n=Math.round(n)||0;const a=Math.abs(n),e=Math.floor(a/10000),m=a%10000,f=v=>v.toLocaleString('ko-KR');return(n<0?'-':'')+(e?f(e)+'억':'')+(e&&m?' ':'')+(m||!e?f(m)+'만':'')+'원';};
/* 마을 네 곳. 가게 번호는 마을×5+종류(0 빵집, 1 카페, 2 마켓, 3 공방, 4 전자)이다. 마을의 가게 다섯 곳을 모두 가지면 다음 마을이 열린다. */
const KINDS=5,towns=[
{name:'햇살 마을',icon:'🌻',desc:'모든 이야기가 시작된 볕 좋은 골목이에요.',cost:1,sales:1},
{name:'파도 마을',icon:'⚓',desc:'등대와 야자수가 반기는 바닷가 마을이에요.',cost:2.2,sales:1.5},
{name:'단풍 마을',icon:'🍁',desc:'산 아래, 나무 향이 가득한 마을이에요.',cost:4,sales:2.1},
{name:'별빛 시내',icon:'🌃',desc:'높은 건물 사이로 손님이 쏟아지는 큰 동네예요.',cost:7,sales:2.9}],kindOf=id=>id%KINDS,townOf=id=>Math.floor(id/KINDS),townShops=t=>Array.from({length:KINDS},(_,i)=>t*KINDS+i);
const first=[
{name:'내일 빵집',icon:'🥐',price:0,base:500,desc:'매일 아침, 골목을 깨우는 빵 냄새.',color:'#e7ad72'},
{name:'모레 카페',icon:'☕',price:1800,base:720,desc:'누구에게나 잠깐 쉴 자리가 필요하니까.',color:'#98b8a3'},
{name:'초록 마켓',icon:'🥬',price:3200,base:1100,desc:'좋은 물건을, 정직한 가격으로.',color:'#93b987'},
{name:'뚝딱 공방',icon:'🔨',price:5200,base:1700,desc:'고치는 즐거움, 만드는 보람.',color:'#aaa3ca'},
{name:'구름 전자',icon:'🤖',price:8500,base:2600,desc:'사람을 돕는 작은 기술을 연구해요.',color:'#8eb7cd'}];
const BRANCH=[[],
[['등대 빵집','뱃고동 소리에 맞춰 갓 구운 빵이 나와요.'],['갈매기 카페','창가 자리에 앉으면 바다가 한눈에 보여요.'],['포구 마켓','아침 배가 들어오면 진열대가 가득 차요.'],['돛단배 공방','젓가락부터 돛대까지 무엇이든 깎아 드려요.'],['물결 전자','파도 소리를 배우는 똑똑한 기계를 만들어요.']],
[['도토리 빵집','고소한 견과 빵으로 등산객을 맞아요.'],['산바람 카페','따뜻한 차 한 잔에 산이 통째로 담겨요.'],['텃밭 마켓','오늘 아침에 뽑은 채소만 팔아요.'],['통나무 공방','나이테를 살려 오래 쓰는 가구를 만들어요.'],['메아리 전자','산 너머까지 또렷한 소리를 전해요.']],
[['별사탕 빵집','늦은 밤에도 불이 꺼지지 않는 빵집이에요.'],['달무리 카페','퇴근길 손님이 하루를 내려놓고 가요.'],['은하 마켓','없는 게 없다는 소문이 난 큰 마켓이에요.'],['초승달 공방','도시의 고장 난 것들이 모두 모여요.'],['혜성 전자','내일의 물건을 오늘 보여 드려요.']]];
const stores=towns.flatMap((t,k)=>first.map((d,i)=>k?{...d,name:BRANCH[k][i][0],desc:BRANCH[k][i][1],price:Math.round((d.price||1000)*t.cost/100)*100,base:Math.round(d.base*t.sales/10)*10}:d));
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
/* 직원마다 잘 맞는 가게 하나, 가게마다 중요한 능력이 다르다(제품·서비스·홍보 순). */
/* 이름난 열여섯 명 다음은 마을에 사는 이웃이다. 첫 마을에 38명, 마을이 열릴 때마다 30명씩 는다. 자리(60)와 이력서 보관(10)을 다 채워도 지원자가 남는다. */
const NAMED=people.length,poolSize=towns=>Math.min(people.length,NAMED+8+30*towns);
{const names='가온 나린 다온 라온 마루 바다 새봄 아라 자람 찬솔 하람 해든 고운 누리 달래 로운 모아 별하 솔잎 우주 이든 조이 초록 토리 푸름 한결 햇님 겨울 노을 도담 레오 미르 버들 산들 여름 온유 재롱 차돌 콩알 튼튼 포도 하늬 감자 구슬 꽃님 냇가 동동 두부 만두 망고 머루 메밀 모찌 몽실 무지 밤톨 방울 보름 봉봉 뽀미 사탕 살구 상추 소라 송이 수박 쑥쑥 아롱 앵두 연두 오름 옥수 자두 조약 참깨 체리 쿠키 탱자 하루방 호박 가지 귤이 깨비 꼬미 나비 낮달 노리 다람 달콩 도토리 동백 두루 라임 레몬 매실 모과 무무 물결 미나리 바람 반디 버섯 별님 복실 비파 새싹 샛별 서리 솜이 수련 알밤 오디 완두 유자 은하 이슬 잎새 작약 잔디 제비 진주 찹쌀 참새 콩이 키위 타래 풀잎 호롱'.split(' '),
jobs=[['제과사','반죽의 숨소리를 들을 줄 알아요.'],['카페 매니저','단골의 첫 주문을 모두 기억해요.'],['진열 담당','눈에 잘 띄는 자리를 한눈에 찾아요.'],['공예가','작은 틈도 사포로 매끈하게 다듬어요.'],['개발자','안 되는 이유보다 되는 방법을 찾아요.'],['포장 담당','리본 하나에도 정성을 담아요.'],['접객 담당','문이 열리면 가장 먼저 인사해요.'],['구매 담당','좋은 재료를 찾아 새벽부터 움직여요.'],['설계사','그리기 전에 두 번 재 보는 편이에요.'],['기술 상담사','어려운 말을 쉬운 말로 바꿔 드려요.']],
kinds=[[4,2,1],[1,4,2],[2,1,4],[3,3,1],[2,3,3],[4,1,3],[1,4,3],[3,2,4],[5,2,1],[2,5,1],[1,3,5],[4,3,2],[2,2,3],[3,4,2],[3,1,2],[2,2,2]];
names.forEach((n,i)=>{const [job,say]=jobs[i%10],v=kinds[(i*7+Math.floor(i/16))%16];people.push([n,job,say,v,v[0]*10+v[1]*10+v[2]*10-20,NAMED+i]);});}
const FIT=[0,1,4,2,4,2,1,0,3,3,1,2,4,2,3,0,...people.slice(NAMED).map((_,i)=>i%5)],FIT_BONUS=1.3,KEY=stores.map((_,id)=>[[.15,.09,.08],[.08,.15,.09],[.08,.09,.15],[.14,.12,.06],[.13,.06,.13]][kindOf(id)]),COST=stores.map((_,id)=>[1,1.3,1.7,2.4,3.3][kindOf(id)]*towns[townOf(id)].sales),fits=(id,store)=>store>=0&&FIT[id]===kindOf(store);
const CREW=3,KEEP_MAX=10,WAIT=-1;
/* 저장마다 다른 씨앗에서 늘 같은 값이 나오는 난수. 새로고침으로 결과를 바꿀 수 없다. */
const hash=(a,b)=>{let h=(Math.imul(a|0,2654435761)^Math.imul((b|0)+1,40503))>>>0;h=Math.imul(h^h>>>15,2246822519)>>>0;h=Math.imul(h^h>>>13,3266489917)>>>0;return(h^h>>>16)>>>0;},shuffleBy=(n,seed)=>Array.from({length:n},(_,i)=>i).sort((a,b)=>hash(seed,a)-hash(seed,b));
const ABILITY=['제품','서비스','홍보'],MAX_STAT=8,MAX_STAFF_LEVEL=5,LOAN_LIMIT=3000,FINDS=3;
const EVENTS=[
{kind:'good',title:'친환경 포장 제안',text:'분해되는 종이 포장으로 바꿔 볼까요?',cost:300,rep:8,xp:0},
{kind:'ad',title:'동네 방송 광고',text:'“이번 철에 우리 방송에 광고를 내 보세요!” 광고비가 꽤 들지만 손님이 늘 거예요.',rate:.2},
{kind:'deal',title:'분식집 투자 제안',text:'“튀김기를 한 대 더 놓고 싶어요. 지난 1년 장부를 보여 드릴게요. 절반은 제가 낼게요.”',rate:.25,odds:90,win:1.4,lose:.6},
{kind:'good',title:'동네 축제 초대',text:'빵과 음료를 이웃과 나누고 가게를 알려 봐요.',cost:200,rep:6,xp:0},
{kind:'deal',title:'두 배 보장 투자',text:'“무조건 두 배예요! 장부요? 그런 건 나중에요. 오늘 안에 정하셔야 해요.”',rate:.25,odds:8,win:2,lose:0},
{kind:'ad',title:'버스 옆면 광고',text:'“마을버스에 가게 이름을 크게 붙여 드려요!” 광고비가 꽤 들지만 손님이 늘 거예요.',rate:.2},
{kind:'good',title:'직원 학습 모임',text:'동료들이 함께 공부할 시간을 요청했어요.',cost:150,rep:0,xp:2,mood:15},
{kind:'deal',title:'계절 간식 수레',text:'“날씨만 좋으면 크게 벌어요. 비가 오면 본전도 어렵고요. 그건 솔직히 말씀드릴게요.”',rate:.25,odds:60,win:1.9,lose:.4},
{kind:'deal',title:'소문난 비밀 투자',text:'“유명한 분도 넣었대요. 누구냐고요? 이름은 말 못 해요. 원금은 제가 보장할게요!”',rate:.25,odds:8,win:1.7,lose:0}];
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
/* 사장님 성향: 질서·중립·혼돈 × 선·중립·악. 영업 중 사건에서 고른 답으로 움직인다. */
const NATURES=[['질서 · 선','모범 사장님'],['질서 · 중립','원칙 사장님'],['질서 · 악','깐깐한 사장님'],['중립 · 선','다정한 사장님'],['중립 · 중립','균형 잡힌 사장님'],['중립 · 악','실속파 사장님'],['혼돈 · 선','마음 넓은 괴짜'],['혼돈 · 중립','자유로운 영혼'],['혼돈 · 악','승부사 사장님']];
const LAW_SHOP=[2,1,4],GOOD_SHOP=[0,3,null],side=v=>v>=3?0:v<=-3?2:1,TRAIT_MAX=8;
const nature=s=>{const l=side(s.trait.law),g=side(s.trait.good);return{id:l*3+g,axis:NATURES[l*3+g][0],name:NATURES[l*3+g][1],shops:[LAW_SHOP[l],GOOD_SHOP[g]].filter(v=>v!==null),thrift:g===2};};
const PAYS=[[0,1],[30,1],[60,3],[100,5]],SELF_MAX=5;
const extras=()=>({trip:null,me:{keep:[],fx:{}},wear:-1,goods:[],port:{},seed:0,uid:'',company:'',resumes:[],board:[],calls:0,read:[],exams:{},trait:{law:0,good:0},wallet:0,pay:30,self:[0,0,0],off:[],looks:{},lookLv:1,shown:[],rivals:[],beat:{},incidentTurn:-1,rules:2,trust:0,hallYear:-1,plan:null,care:false,partyTurn:-1,ad:-1,deal:null,towns:1,town:0,held:{},offerTurn:-1,raised:-1,visit:{0:0},avatar:null,best:{},signs:{},quests:{},finds:{turn:0,n:0},plays:0});
/* 앞지른 가상 회사마다 혜택 하나와 마을 장식 하나가 열린다. */
/* 가게마다 파는 사장님 물건: [그림, 이름, 값, 효과 글, {효과}]. 순서는 가게 번호와 같다. 그 가게를 가져야 살 수 있고, 한 번 사면 계속 쓴다.
   walk 이동 속도(가장 빠른 것 하나), late 비워도 괜찮은 분기 수, 나머지는 더한다. */
const GOODS=[
['🚲','빵 배달 자전거',300,'빵 바구니를 단 자전거. 마을에서 1.4배 빨리 다녀요',{walk:1.4}],
['☕','카페 커피 머신',700,'휴게실에서도 내려 마셔요. 직원 컨디션이 분기마다 2 덜 내려가요',{care:2}],
['🧺','산지 직송 장바구니',1200,'농장에서 바로 받아요. 재료비가 4% 줄어요',{stuff:4}],
['🛵','공방표 오토바이',1500,'공방에서 직접 조립했어요. 마을에서 1.9배 빨리 다니고, 가게를 1분기 더 비워도 성과가 그대로예요',{walk:1.9,late:1}],
['💻','연구용 컴퓨터',2500,'계산이 빨라져요. 연구비가 8% 줄어요',{study:8}],
['🥪','잔칫날 샌드위치',1500,'넉넉하게 구워 와요. 회식비가 절반으로 줄어요',{party:50}],
['🫖','바다 전망 찻자리',2000,'주주에게 차를 대접해요. 연말 총회를 지지율 +5로 시작해요',{hall:5}],
['🧊','생선 냉장고',4000,'재료를 덜 버려요. 재료비가 4% 줄어요',{stuff:4}],
['🪁','손수 깎은 간판 연',4000,'하늘에 가게 이름을 띄워요. 동네 평판(❤️)이 분기마다 1 올라요',{rep:1}],
['⌚','똑똑한 손목시계',3500,'남은 시간을 알려 줘요. 시간제한이 있는 일을 5초 더 해요',{time:5}],
['🎂','생일 케이크 정기권',3000,'직원 생일마다 구워 줘요. 직원 컨디션이 분기마다 2 덜 내려가요',{care:2}],
['📚','북카페 책장',4000,'차를 마시며 공부해요. 직원 교육비가 20% 줄어요',{train:20}],
['🥬','텃밭 채소 꾸러미',8000,'단골에게 덤으로 드려요. 모든 가게 매출이 3% 올라요',{all:3}],
['🪑','통나무 가구',8000,'고장 나지 않고 오래 가요. 모든 가게 관리비가 5% 줄어요',{keep:5}],
['📻','마을 방송 스피커',9000,'산 너머까지 소식이 들려요. 모든 가게 매출이 3% 올라요',{all:3}],
['👨‍🍳','밤샘 제빵 로봇',8000,'밤새 반죽을 해 둬요. 모든 빵집 매출이 10% 올라요',{k0:10}],
['🎹','카페 피아노',9000,'저녁마다 연주해요. 모든 카페 매출이 10% 올라요',{k1:10}],
['🚗','장보기 자동차',10000,'짐칸이 넓어요. 마을에서 2.4배 빨리 다니고, 가게를 2분기 더 비워도 성과가 그대로예요',{walk:2.4,late:2}],
['🧰','장인의 공구함',10000,'없는 공구가 없어요. 연구비가 12% 줄어요',{study:12}],
['🛰️','매출 예측 인공지능',20000,'내일 팔릴 만큼 알려 줘요. 모든 가게 매출이 5% 올라요',{all:5}]],
/* 산 아이템 가운데 낀 것만 효과가 난다. 탈것은 한 번에 하나만 탄다. */
worn=s=>s.goods.filter(i=>!s.off.includes(i)),RIDES=GOODS.map((g,i)=>g[4].walk?i:-1).filter(i=>i>=0),
gear=(s,k)=>worn(s).reduce((a,i)=>k==='walk'?Math.max(a,GOODS[i][4].walk||1):a+(GOODS[i][4][k]||0),k==='walk'?1:0),tire=s=>Math.max(1,(s.care?3:9)-gear(s,'care')),late=(s,id)=>Math.max(0,away(s,id)-gear(s,'late'));
/* 휴가지 세 곳: [그림, 이름, 한 사람 여비, 소개] */
/* 몸에 걸치는 기념품: 꽃목걸이, 눈꽃 목도리, 별빛 메달 */
const WEARS=[3,8,13];
const TRIPS=[['🏝️','산호섬 해변',40,'따뜻한 바다와 하얀 모래밭'],['♨️','눈꽃 온천 마을',100,'눈 내리는 산속의 뜨끈한 온천'],['🎡','별빛 놀이공원',200,'밤새 반짝이는 놀이 기구']],TRIP_MAX=4,TRIP_MOOD=30;
/* 휴가지에서만 살 수 있는 것: [휴가지, 그림, 이름, 한 사람 값, [제품, 서비스, 홍보] 능력, 이어지는 분기 수(0이면 계속)]. 휴가 간 사람 모두에게 적용된다. */
const TREATS=[
[0,'🍧','산호 빙수',40,[0,1,0],2],[0,'🤿','바닷속 구경',70,[1.5,0,0],2],[0,'🏄','파도타기',90,[0,0,1.5],3],[0,'🌺','꽃목걸이',200,[0,.4,0],0],[0,'🐚','소라 나팔',220,[0,0,.4],0],
[1,'🥚','온천 달걀',90,[0,2,0],2],[1,'♨️','노천 온천',160,[1,1,1],3],[1,'🛷','눈썰매',150,[0,0,2],3],[1,'🧣','눈꽃 목도리',500,[.6,0,0],0],[1,'🍵','장인의 찻잔',450,[0,.6,0],0],
[2,'🍭','구름 솜사탕',150,[0,0,2.5],2],[2,'🎢','로켓 열차',280,[1.5,1.5,1.5],3],[2,'🎪','마술 공연',240,[3,0,0],3],[2,'🏅','별빛 메달',1200,[.5,.5,.5],0],[2,'🪄','마술 지팡이',800,[0,0,.9],0]];
/* 휴가에서 얻은 능력의 합. w는 직원 한 명이거나 사장님(s.me)이다. */
const holiday=w=>{const a=[0,0,0];for(const i of [...(w?.keep||[]),...Object.keys(w?.fx||{})])TREATS[i][4].forEach((v,k)=>{a[k]+=v;});return a;};
/* 회사가 클수록 씀씀이도 커진다: 가게 한 곳이면 1배, 다섯 곳이면 3배 */
const tripRate=s=>(s.stores.length+1)/2,tripCost=(s,v)=>Math.round(v*tripRate(s)/10)*10;
const tripOn=s=>!!s.trip&&s.trip.turn===s.turn&&!s.trip.done,tripMates=s=>tripOn(s)?s.trip.crew.map(id=>mate(s,id)).filter(Boolean):[],tripLack=(s,i)=>[s.me,...tripMates(s)].filter(w=>TREATS[i][5]||!w.keep?.includes(i));
const PERKS=[['🍭','솜사탕 수레','지원자가 분기마다 5명 찾아와요'],['✏️','커다란 연필','연구비가 5% 줄어요'],['🏡','숲속 정자','대출 한도가 5,000만원이 돼요'],['🌟','별 조명탑','모든 가게 관리비가 5% 줄어요'],['🐋','고래 동상','연말 총회를 지지율 +10으로 시작해요']],perk=(s,k)=>!!s.beat['ai'+k];
const CALL=50,newBoard=s=>{const was=s.calls?s.board:[],L=shuffleBy(poolSize(s.towns),s.seed+s.turn*97+s.calls*7919).filter(id=>!s.staff.some(p=>p.id===id)&&!s.resumes.includes(id)&&!was.includes(id)),n=perk(s,0)?7:6,a=L.filter(id=>id<NAMED).slice(0,2);s.board=[...a,...L.filter(id=>!a.includes(id))].slice(0,n);return s;};
/* 시작 가게(본점). 빵집이 아니면 그 가게 값만큼 대출을 안고 시작해 순자산은 모두 같다. 첫 동료는 그 가게에 잘 맞는 사람이다. */
const STARTERS=[0,1,3,8,2],BAKERY=1000,/* 다른 회사에 판 가게를 되찾으려면 웃돈 30%가 든다. */
price=(s,id)=>Math.round((id===0&&s.home?BAKERY:stores[id].price)*(s.held?.[id]===undefined?1:1.3)/10)*10;
/* 꾸민 간판: 모르는 값이 하나라도 있으면 원래 간판을 쓴다. js/kit.js의 G.signBoard가 그린다. */
const safeSign=d=>{if(!d||typeof d!=='object')return null;const k=[['bg',0,11],['fg',0,11],['frame',0,11],['pic',-1,5],['ps',1,3],['ts',1,3],['sub',0,3]],o={};for(const [n,a,b] of k){if(!Number.isInteger(d[n])||d[n]<a||d[n]>b)return null;o[n]=d[n];}for(const n of ['px','py','tx','ty']){if(!Number.isFinite(d[n])||d[n]<0||d[n]>1)return null;o[n]=Math.round(d[n]*1000)/1000;}return o;};
const fresh=(seed=0,uid='',home=0)=>newBoard({version:1,turn:0,cash:1500,bank:0,stars:5,xp:0,rep:55,listed:false,stock:100,issued:false,staff:[{id:STARTERS[home],level:1,store:home,mood:80,work:0,rank:0}],stores:[{id:home,stats:[1,1,1],green:false}],history:[],log:[home?`${stores[home].name}. 대출을 안고 문을 열었다. 오늘부터 내가 사장이다!`:'할머니가 물려준 빵집. 오늘부터 내가 사장이다!'],eventTurn:-1,won:false,...extras(),seed,uid,home,visit:{[home]:0},debt:stores[home].price});
/* 이력서에서는 능력 하나가 가려져 있고, 실제 값은 이력서와 1까지 다를 수 있다. */
const hidden=(s,id)=>({hid:hash(s.seed+11,id)%3,adj:hash(s.seed+7,id)%3-1}),skills=p=>people[p.id][3].map((v,i)=>i===p.hid?clamp(v+p.adj,1,5):v),/* 마을에 사는 이웃: 그 마을 사람 가운데 아직 우리 직원이 아닌 사람. 언제든 말을 걸어 뽑을 수 있고, 뽑으면 다른 이웃이 이사 온다. */
RESIDENTS=14,residents=(s,t=s.town)=>{if(t>=s.towns)return [];const a=t?poolSize(t):NAMED,b=poolSize(t+1),all=Array.from({length:poolSize(s.towns)-NAMED},(_,i)=>i+NAMED).filter(id=>!s.staff.some(p=>p.id===id)).sort((x,y)=>hash(s.seed+31,x)-hash(s.seed+31,y)||x-y),mine=id=>id>=a&&id<b;return [...all.filter(mine),...all.filter(id=>!mine(id))].slice(0,RESIDENTS);},applicants=s=>s.board.filter(id=>!s.staff.some(p=>p.id===id)&&!s.resumes.includes(id));
const crew=(s,id)=>s.staff.filter(p=>p.store===id),capacity=s=>s.stores.length*CREW;
/* 자리가 없는 직원은 빈 가게로, 그것도 없으면 대기(-1)로 옮긴다. */
const seat=(s,p,want)=>{const b=[want,...s.stores.map(b=>b.id)].find(id=>s.stores.some(b=>b.id===id)&&s.staff.filter(q=>q!==p&&q.store===id).length<CREW);p.store=b===undefined?WAIT:b;};
/* 레벨마다 호칭 하나. 레벨이 오를수록 경험이 더 많이 필요하다. */
const TITLES=['새내기 점주','성실한 점주','골목 사장님','단골 부자','골목대장','소문난 경영인','마을의 자랑','장사의 달인','경영 명장','전설의 사장님'],LEVELS=[0,3,7,12,18,25,33,42,52,63],level=s=>LEVELS.filter(n=>s.xp>=n).length,toLevel=s=>level(s)<LEVELS.length?LEVELS[level(s)]-s.xp:0,title=lv=>TITLES[lv-1];
const net=s=>Math.round(s.cash+s.bank-s.debt+stockValue(s)+s.stores.reduce((a,b)=>a+800+price(s,b.id)+b.stats.reduce((x,y)=>x+y,0)*120,0));
/* 외관 단계: 연구 합계 8에서 2단계, 14에서 3단계 */
const STAGES=[8,14],points=b=>b.stats.reduce((x,y)=>x+y,0),stage=b=>1+STAGES.filter(n=>points(b)>=n).length,toNext=b=>stage(b)>2?0:STAGES[stage(b)-1]-points(b);
/* 직급: 교육 레벨과 일한 분기 수를 채우면 승진시킬 수 있다. 승진할 때마다 그때 가장 낮은 능력이 1 오르고, 급여는 +10%. */
/* 연말에 컨디션이 이 값 이하면 레벨이 1 내려간다. */
const TIRED=30;
const RANKS=[['사원',1,0],['대리',2,2],['과장',3,5],['차장',4,9],['부장',5,14]],rankOf=p=>p.rank||0,workOf=p=>p.work||0,skill=p=>1+(p.level-1)*.2;
const weak=v=>v.indexOf(Math.min(...v)),grown=p=>{const v=[...skills(p)];for(let i=0;i<rankOf(p);i++)v[weak(v)]++;return v;};
const nextRank=p=>{const n=RANKS[rankOf(p)+1];return n?{name:n[0],level:n[1],work:n[2],up:weak(grown(p)),ok:p.level>=n[1]&&workOf(p)>=n[2]}:null;},lead=(s,store)=>crew(s,store).slice().sort((a,b)=>rankOf(b)-rankOf(a)||b.level-a.level||workOf(b)-workOf(a))[0]||null;
const wage=p=>people[p.id][4]*(1+(p.level-1)*.2)*(1+rankOf(p)*.1);
/* 컨디션: 70 이상이면 능력 +10%, 40 아래면 −25% */
const moodRate=p=>p.mood>=70?1.1:p.mood>=40?1:.75,working=p=>p.store>=0&&!p.rest;
/* 그 가게에서 실제로 내는 능력 [제품,서비스,홍보]. 화면에는 10배 한 정수로 보여 준다. */
const ability=(p,store=p.store)=>{const x=holiday(p);return grown(p).map((v,i)=>(v*skill(p)*(fits(p.id,store)?FIT_BONUS:1)+x[i])*moodRate(p));};
/* 그 가게에서 일하는 사람들의 능력 합계. 사장님이 공부한 것도 모든 가게에 더해진다. */
const power=(s,b)=>{const c=s.staff.filter(p=>p.store===b.id&&!p.rest).map(p=>ability(p));const x=holiday(s.me);return[0,1,2].map(i=>s.self[i]*.6+x[i]+c.reduce((a,v)=>a+v[i],0));};
/* 가게 능력 막대. 연구 한 단계가 STEP만큼 채우고(8단계면 가득), 빈 곳은 직원 능력이 그대로 메꾼다. 가득 찬 뒤에 넘친 능력은 버리지 않고 보너스로 매출에 더한다. */
const STEP=5,FULL=MAX_STAT*STEP,/* 합병: 합쳐지는 가게가 가진 능력(연구 + 전에 합병으로 받은 것)의 25%를 받는다. b.plus에 쌓이고 최대치를 넘으면 보너스가 된다. */
MERGE=.25,strength=b=>b.stats.map((v,i)=>v*STEP+(b.plus?.[i]||0)),inherit=v=>v.map(x=>Math.round(x*MERGE*100)/100),absorb=(b,add)=>{b.plus=[0,1,2].map(i=>Math.round(((b.plus?.[i]||0)+add[i])*100)/100);},
gauge=(s,b)=>power(s,b).map((team,i)=>{const own=strength(b)[i],sum=own+team;return{own,team,sum,lack:Math.max(0,FULL-sum),bonus:Math.max(0,sum-FULL)};});
/* 해마다 바뀌는 시장: 뜨는 가게와 주춤한 가게, 3년마다 불황 */
/* 날짜는 장사를 시작한 해를 1년으로 센다. */
const yearOf=t=>Math.floor(t/4),when=t=>`${yearOf(t)+1}년 ${t%4+1}분기`,market=(s,y=yearOf(s.turn))=>{if(y<1)return{hot:-1,cold:-1,slump:false};const hot=hash(s.seed+501,y)%5;return{hot,cold:(hot+1+hash(s.seed+502,y)%4)%5,slump:y%3===0};},demand=(s,id)=>{const m=market(s),k=kindOf(id);return(m.hot===k?1.2:m.cold===k?.85:1)*(m.slump?.85:1);};
/* 평판에는 끝이 없다. 100까지는 그대로, 그 뒤로는 효과가 천천히 커진다. */
const fame=s=>s.rep<=100?s.rep:100+8*Math.log2(1+(s.rep-100)/50);
const storeSales=(s,b,score=1)=>{const k=KEY[b.id],m=gauge(s,b).reduce((a,x,i)=>a+k[i]*x.sum/STEP,.8);return(1+(gear(s,'all')+gear(s,'k'+kindOf(b.id)))/100)*(1+.08*nature(s).shops.filter(x=>x===kindOf(b.id)).length)*stores[b.id].base*m*(.6+fame(s)/100)*demand(s,b.id)*(1+s.trust/100)*(s.ad>=s.turn?1.15:1)*score;};
/* 사장님이 직접 일한 가게만 그 성과를 그대로 받는다. 오래 들르지 않은 가게는 성과가 조금씩 떨어진다. */
const away=(s,id)=>Math.max(0,s.turn-(s.visit[id]??s.turn)),scoreAt=(s,b,score,shop)=>shop===undefined||shop===b.id?score:clamp(.85-.05*late(s,b.id)+(score-.8)*.2,.5,1);
/* 합병한 가게는 약속한 때까지 매출의 일부를 파트너 회사와 나눈다. */
const joint=(s,b)=>b.joint&&b.joint.until>s.turn?b.joint:null;
const CARE=15;
const forecast=(s,score=1,shop)=>{let sales=0,overhead=0,share=0;for(const b of s.stores){const x=storeSales(s,b,scoreAt(s,b,score,shop)),j=joint(s,b);sales+=x;if(j)share+=x*j.share/100;overhead+=stores[b.id].base*((b.green?.26:.34)+(points(b)-3)*.03);}const salary=s.staff.reduce((a,p)=>a+wage(p),0),materials=sales*.32*(1-gear(s,'stuff')/100),interest=s.debt*.03,deposit=s.bank*.01,pay=s.pay,care=s.care?s.staff.length*CARE:0;if(nature(s).thrift)overhead*=.92;if(perk(s,3))overhead*=.95;overhead*=1-gear(s,'keep')/100;return{pay,care,share:Math.round(share),sales:Math.round(sales),materials:Math.round(materials),overhead:Math.round(overhead),salary:Math.round(salary),interest:Math.round(interest),deposit:Math.round(deposit),profit:Math.round(sales-materials-overhead-salary-pay-care-share-interest+deposit)};};
const note=(s,t)=>{s.log.unshift(t);s.log=s.log.slice(0,30);};
function settle(s,score,shop){score=clamp(score,.2,1.15);const r=forecast(s,score,shop),news=[];s.cash+=r.profit;s.wallet+=r.pay;
if(s.deal){const d=s.deal;s.deal=null;s.cash+=d.back;news.push(d.back>d.cost?`💰 ${d.name}: 투자가 잘됐어요! ${won(d.back)}이 돌아왔어요.`:d.back?`💸 ${d.name}: 기대에 못 미쳐 ${won(d.back)}만 돌아왔어요.`:`💸 ${d.name}: 연락이 끊겼어요. 넣은 돈을 모두 잃었어요.`);note(s,news.at(-1));}
for(const p of s.staff){const tired=working(p);p.mood=clamp(p.mood+(tired?-tire(s):p.rest?45:25),0,100);p.rest=false;if(tired){const had=nextRank(p)?.ok;p.work=workOf(p)+1;if(!had&&nextRank(p)?.ok)news.push(`🎖️ ${people[p.id][0]}: ${nextRank(p).name} 승진 조건을 채웠어요. 직원 메뉴에서 승진시켜 주세요!`);}if(tired&&p.mood<15){p.rest=true;s.rep=Math.max(10,s.rep-1);news.push(`🤒 ${people[p.id][0]}: 너무 지쳐서 다음 분기는 쉬어야 해요.`);}}
{let end=0;for(const w of [s.me,...s.staff])for(const i of Object.keys(w.fx||{}))if(--w.fx[i]<=0){delete w.fx[i];end++;}if(end)news.push('🏖️ 휴가지에서 얻은 기운 중 일부가 다했어요. 또 쉬러 갈 때가 됐나 봐요.');}const held=stockValue(s);if(shop!==undefined)s.visit[shop]=s.turn+1;s.turn++;if(held){const d=stockValue(s)-held;news.push(d?`${d>0?'📈':'📉'} 가진 주식의 값이 ${won(Math.abs(d))} ${d>0?'올랐어요':'내렸어요'}. 지금 ${won(held+d)}이에요.`:'📊 가진 주식의 값은 그대로예요.');}if(s.turn%4===0)for(const p of s.staff)if(p.mood<=TIRED&&p.level>1){p.level--;news.push(`📉 ${people[p.id][0]}: 지친 채로 해를 넘겨 Lv.${p.level}로 내려갔어요.`);}for(const b of s.stores)if(b.joint&&b.joint.until<=s.turn){news.push(`🤝 ${stores[b.id].name}: ${b.joint.name}에 매출을 나눠 주기로 한 기간이 끝났어요. 이제 모두 우리 몫이에요!`);delete b.joint;}s.xp++;{const lv=level(s),open=LOOKS.filter(l=>l.lv>s.lookLv&&l.lv<=lv);if(open.length)news.push(`👕 꾸밈방에서 새로 살 수 있어요: ${open.map(l=>l.name).join(', ')}`);s.lookLv=Math.max(s.lookLv,lv);}const up=score>=1?s.rep>=90?1:s.rep>=75?2:3:score<.5?-3:0;s.rep=Math.max(10,s.rep+up+gear(s,'rep'));if(score>=1)s.stars++;s.stock=Math.max(10,Math.round(s.stock*(1+clamp(r.profit/10000,-.25,.2))));s.history.push({turn:s.turn,...r,score,stock:s.stock});s.history=s.history.slice(-20);note(s,`${when(s.turn-1)} 결산 · 순이익 ${won(r.profit)}`);newBoard(s);return{...r,news,rep:up+gear(s,'rep')};}
const loanLimit=s=>(perk(s,2)?5000:LOAN_LIMIT)*s.towns;
function spend(s,n){if(!Number.isFinite(n)||n<0||s.cash<n)return false;s.cash-=n;return true;}
/* 행동: 성공하면 {ok:true,msg}, 실패하면 상태를 바꾸지 않고 {ok:false,msg} */
const yes=msg=>({ok:true,msg}),no=msg=>({ok:false,msg}),poor=(s,n)=>no(`운영 자금이 ${won(n-s.cash)} 부족해요.`);
const own=(s,id)=>s.stores.find(b=>b.id===id),mate=(s,id)=>s.staff.find(p=>p.id===id);
const putOn=(s,i)=>{if(RIDES.includes(i))for(const j of RIDES)if(j!==i&&s.goods.includes(j)&&!s.off.includes(j))s.off.push(j);s.off=s.off.filter(j=>j!==i);};
const act={
upgradeCost:(s,id,i)=>Math.round(own(s,id).stats[i]*180*COST[id]*(perk(s,1)?.95:1)*(1-gear(s,'study')/100)/10)*10,
upgrade(s,id,i){const b=own(s,id);if(!b||b.stats[i]>=MAX_STAT)return no('이미 최고 단계예요.');const c=act.upgradeCost(s,id,i);if(!spend(s,c))return poor(s,c);const g=stage(b);b.stats[i]++;s.quests.research=true;return yes(stage(b)>g?`새 단장 완료! ${stores[id].name} 외관이 ${stage(b)}단계가 됐어요.`:`${ABILITY[i]} 연구 완료! ${gauge(s,b)[i].bonus>0?'꽉 찬 막대에 보너스가 더 쌓였어요.':'막대가 한 칸 더 찼어요.'}`);},
green(s,id){const b=own(s,id);if(!b||b.green)return no('이미 친환경 가게예요.');if(!spend(s,350))return poor(s,350);b.green=true;s.rep+=3;return yes('친환경 가게로 바꿨어요. 관리비가 줄고 평판(❤️)이 3 올랐어요.');},
buy(s,id){if(!stores[id]||own(s,id))return no('이미 우리 가게예요.');if(townOf(id)>=s.towns)return no('아직 열리지 않은 마을이에요.');const c=price(s,id);if(!spend(s,c))return poor(s,c);s.stores.push({id,stats:[1,1,1],green:false});delete s.held[id];s.visit[id]=s.turn;s.xp+=2;s.quests.expand=true;note(s,`${stores[id].name} 개점! 새로운 동료를 기다려요.`);return yes(`${stores[id].name}, 오늘부터 우리 가게예요!`);},
sellValue(s,id){return Math.round(price(s,id)*.65+own(s,id).stats.reduce((a,c)=>a+c,0)*80);},
sell(s,id){if(id===s.home||!own(s,id))return no('본점은 팔 수 없어요.');const v=act.sellValue(s,id);s.cash+=v;const out=crew(s,id);s.stores=s.stores.filter(b=>b.id!==id);out.forEach(p=>seat(s,p,s.home));note(s,`${stores[id].name} 매각을 마쳤어요.`);return yes(`${won(v)}을 받았어요. 직원은 자리가 있는 가게로 옮겼어요.`);},
merge(s,id,target){const a=own(s,id),b=own(s,target);if(!a||!b||id===target||target===s.home)return no('합칠 수 없는 가게예요.');absorb(a,inherit(strength(b)));const out=crew(s,target);s.stores=s.stores.filter(x=>x.id!==target);out.forEach(p=>seat(s,p,id));note(s,'가게 역량을 합쳐 더 단단해졌어요.');return yes('합병 완료! 합친 가게 능력의 25%를 이어받았어요.');},
hire(s,id){if(!people[id]||mate(s,id))return no('이미 함께하는 동료예요.');if(!s.resumes.includes(id)&&!s.board.includes(id)&&!towns.some((_,t)=>residents(s,t).includes(id)))return no('이번 분기에는 지원하지 않았어요.');if(s.staff.length>=capacity(s))return no('한 가게에 3명까지예요. 가게를 늘려 주세요.');const c=people[id][4]*3;if(!spend(s,c))return poor(s,c);const h=hidden(s,id),p={id,level:1,store:WAIT,mood:80,work:0,rank:0,...h};s.staff.push(p);seat(s,p,s.stores[0].id);s.resumes=s.resumes.filter(x=>x!==id);s.quests.team=true;note(s,`${people[id][0]} 합류! 함께 성장해요.`);return yes(`${people[id][0]} 합류! 가려져 있던 ${ABILITY[h.hid]} 능력은 ${h.adj>0?'이력서보다 뛰어나요!':h.adj<0?'기대보단 조금 낮아요.':'이력서에 적힌 그대로예요.'}`);},
sign(s,id,d){const q=safeSign(d);if(!q||!s.stores.some(b=>b.id===id))return no('바꿀 수 없는 간판이에요.');s.signs[id]=q;return yes(`${stores[id].name}의 간판이 바뀌었어요!`);},
recruit(s){if(!spend(s,CALL))return poor(s,CALL);s.calls++;newBoard(s);return yes(`모집 공고를 새로 냈어요. ${s.board.length}명이 찾아왔어요!`);},
keep(s,id){if(!applicants(s).includes(id))return no('보관할 수 없는 이력서예요.');if(s.resumes.length>=KEEP_MAX)return no('이력서는 10명까지 보관할 수 있어요.');s.resumes.push(id);return yes(`${people[id][0]}의 이력서를 보관했어요. (${s.resumes.length}/${KEEP_MAX})`);},
drop(s,id){if(!s.resumes.includes(id))return no('보관하지 않은 이력서예요.');s.resumes=s.resumes.filter(x=>x!==id);return yes('이력서를 돌려보냈어요.');},
train(s,id){const p=mate(s,id);if(!p||p.level>=MAX_STAFF_LEVEL)return no('더 배울 과정이 없어요.');const c=act.trainCost(s,p);if(!spend(s,c))return poor(s,c);p.level++;s.quests.team=true;return yes(`교육 완료! ${people[id][0]} Lv.${p.level}. 능력과 급여가 함께 올랐어요.`);},
starTrain(s,id){const p=mate(s,id);if(!p||p.level>=MAX_STAFF_LEVEL)return no('더 배울 과정이 없어요.');if(s.stars<3)return no('성장의 별이 3개 필요해요.');s.stars-=3;p.level++;s.quests.team=true;return yes(`별 집중 연수 완료! ${people[id][0]} Lv.${p.level}`);},
promote(s,id){const p=mate(s,id),n=p&&nextRank(p);if(!n)return no('더 오를 직급이 없어요.');if(!n.ok)return no(`${n.name} 승진에는 Lv.${n.level}과 근무 ${n.work}분기가 필요해요.`);p.rank=rankOf(p)+1;p.mood=clamp(p.mood+20,0,100);note(s,`${people[id][0]}, ${n.name} 승진!`);return yes(`${people[id][0]} ${n.name}, 승진을 축하해요!`);},
rest(s,id){const p=mate(s,id);if(!p)return no('우리 직원이 아니에요.');p.rest=!p.rest;return yes(p.rest?`${people[id][0]}, 이번 분기는 푹 쉬어요. 컨디션이 45 올라요.`:`${people[id][0]}, 다시 일하기로 했어요.`);},
tripWhy:s=>tripOn(s)?'':s.trip?.turn===s.turn?'휴가는 한 분기에 한 번이에요. 영업을 하고 나면 또 갈 수 있어요.':'',
goTrip(s,k,ids){const t=TRIPS[k],list=[...new Set(ids||[])],w=act.tripWhy(s);if(!t||list.length>TRIP_MAX||!list.every(id=>mate(s,id)))return no(`직원은 ${TRIP_MAX}명까지 함께 갈 수 있어요.`);if(w)return no(w);if(tripOn(s))return no('이미 휴가지에 와 있어요.');const c=act.fare(s,k)*(list.length+1);if(!spend(s,c))return poor(s,c);s.trip={turn:s.turn,place:k,crew:list,got:[],done:false};for(const p of tripMates(s)){p.mood=Math.min(100,p.mood+TRIP_MOOD);}note(s,list.length?`${list.map(id=>people[id][0]).join(', ')}와 함께 간 ${t[1]}. 일 이야기는 하지 않기로 했다.`:`혼자 떠난 ${t[1]}. 오랜만에 푹 쉬었다.`);return yes(`${t[1]}에 도착했어요!`);},
fare:(s,k)=>tripCost(s,TRIPS[k][2]),
treatCost:(s,i)=>tripCost(s,TREATS[i][3])*tripLack(s,i).length,
buyTreat(s,i){const t=TREATS[i];if(!tripOn(s)||!t||t[0]!==s.trip.place)return no('휴가지에서만 살 수 있어요.');if(s.trip.got.includes(i))return no('이번 휴가에 이미 즐겼어요.');const who=tripLack(s,i),c=act.treatCost(s,i);if(!who.length)return no('모두 가지고 있어요.');if(!spend(s,c))return poor(s,c);s.trip.got.push(i);for(const w of who){if(t[5]){w.fx=w.fx||{};w.fx[i]=t[5];}else{w.keep=[...(w.keep||[]),i];if(w===s.me&&WEARS.includes(i))s.wear=i;}}return yes(`${t[2]}, ${t[5]?`${t[5]}분기 동안 힘이 나요!`:'평생 간직할게요!'}`);},
endTrip(s){if(tripOn(s))s.trip.done=true;return yes('');},
putOn(s,i){if(i!==-1&&!(WEARS.includes(i)&&s.me.keep.includes(i)))return no('아직 없는 기념품이에요.');s.wear=i;return yes('');},
partyCost:s=>Math.round(s.staff.length*30*(1-gear(s,'party')/100)),
trainCost:(s,p)=>Math.round(p.level*150*(1-gear(s,'train')/100)),
buyGoods(s,i){const g=GOODS[i];if(!g||s.goods.includes(i))return no('이미 가지고 있어요.');if(!own(s,i))return no(`${stores[i].name}의 사장님이 되면 살 수 있어요.`);if(!spend(s,g[2]))return poor(s,g[2]);s.goods.push(i);putOn(s,i);note(s,`${g[1]} 구입`);return yes(`${g[1]} 구입! 바로 끼웠어요.`);},
wearGoods(s,i,on){if(!s.goods.includes(i))return no('아직 없는 아이템이에요.');const g=GOODS[i];if(on)putOn(s,i);else if(!s.off.includes(i))s.off.push(i);return yes(`${g[1]}: ${RIDES.includes(i)?on?'이제 타고 다녀요':'내렸어요':on?'끼웠어요':'뺐어요'}.`);},
party(s){if(!s.staff.length)return no('함께할 동료가 없어요.');if(s.partyTurn===s.turn)return no('회식은 분기마다 한 번이에요.');const c=act.partyCost(s);if(!spend(s,c))return poor(s,c);s.partyTurn=s.turn;for(const p of s.staff)p.mood=Math.min(100,p.mood+20);return yes('맛있게 먹고 많이 웃었어요! 모두 컨디션 +20');},
setCare(s){s.care=!s.care;return yes(s.care?'이제 분기마다 간식과 휴게실을 챙겨요. 동료들이 덜 지쳐요.':'직원 돌봄을 멈췄어요.');},
assign(s,id,store){const p=mate(s,id);if(!p||store!==WAIT&&!own(s,store))return no('배치할 수 없는 가게예요.');if(store===WAIT){p.store=WAIT;return yes(`${people[id][0]}, 잠시 대기해요. 급여는 그대로 나가요.`);}if(p.store!==store&&crew(s,store).length>=CREW)return no('한 가게에는 3명까지 일할 수 있어요.');const b=own(s,store),was=gauge(s,b);p.store=store;const now=gauge(s,b),list=f=>[0,1,2].filter(f).map(i=>ABILITY[i]).join('·'),extra=list(i=>now[i].bonus-was[i].bonus>.5),fill=list(i=>was[i].lack-now[i].lack>.5&&now[i].lack>0);return yes(`${people[id][0]} → ${stores[store].name}${fill?`, ${fill} 메꾸기`:''}${extra?`, ${extra} 보너스`:''}${fill||extra?'!':''}`);},
fire(s,id){if(!mate(s,id))return no('우리 직원이 아니에요.');const c=people[id][4];if(!spend(s,c))return poor(s,c);s.staff=s.staff.filter(p=>p.id!==id);return yes('퇴직 위로금을 전하고 계약을 마쳤어요.');},
deposit(s,n){n=Math.round(n);if(!(n>0))return no('맡길 돈이 없어요.');if(!spend(s,n))return poor(s,n);s.bank+=n;return yes(`${won(n)}을 맡겼어요.`);},
withdraw(s,n){n=Math.round(n);if(!(n>0)||s.bank<n)return no('예금 잔액이 부족해요.');s.bank-=n;s.cash+=n;return yes(`${won(n)}을 찾았어요.`);},
loan(s,n){n=Math.round(n);if(!(n>0)||s.debt+n>loanLimit(s))return no(`대출 한도는 ${won(loanLimit(s))}이에요.`);s.debt+=n;s.cash+=n;return yes(`${won(n)}을 빌렸어요. 분기마다 3% 이자가 나가요.`);},
repay(s,n){n=Math.round(n);if(!(n>0)||s.debt<n)return no('갚을 대출이 없어요.');if(!spend(s,n))return poor(s,n);s.debt-=n;return yes(`${won(n)}을 갚았어요.`);},
ready(s){return level(s)>=5&&net(s)>=20000&&s.rep>=65;},
list(s){if(s.listed||!act.ready(s))return no('아직 상장 조건을 채우지 못했어요.');if(!spend(s,500))return poor(s,500);s.listed=true;s.stars+=5;note(s,'기업공개 성공! 골목에서 시작한 꿈이 자랐어요.');return yes('상장 성공! 성장의 별 5개를 받았어요.');},
issue(s){if(!s.listed||s.issued)return no('유상증자는 한 번만 할 수 있어요.');s.issued=true;s.cash+=3000;s.stock=Math.round(s.stock*.8);return yes('3,000만원을 조달했어요. 주가는 20% 희석됐어요.');},
/* 발표자의 가장 높은 능력이 발표 기술이 된다: 제품 → 오답 하나 지우기, 서비스 → 틀려도 지지율 유지, 홍보 → 맞히면 지지율 +3 */
speech(s,who){const p=mate(s,who);if(!p)return'boss';const k=grown(p);return['proof','calm','charm'][k.indexOf(Math.max(...k))];},
/* 올해 목표: 한 해가 시작될 때 하나를 고르고 연말 총회에서 평가받는다. */
setPlan(s,k){const p=plans(s).find(x=>x.k===k);if(!p||!planDue(s))return no('지금은 목표를 정할 때가 아니에요.');s.plan={k,y:yearOf(s.turn),turn:s.turn,base:p.base,target:p.target};return yes('올해 목표를 정했어요!');},
/* 총회 결과를 회사에 반영한다. how: 2 모두 설득, 1 과반 지지, 0 실패 */
closeHall(s,h){if(!hallDue(s)||h.y!==yearOf(s.turn)-1)return no('이미 끝난 총회예요.');const how=h.rows.every(r=>r.doubt<=0)?2:h.support>=50?1:0,goal=h.goal,boss=how&&h.used.includes(null)?1:0,x={how,goal,trust:[-5,5,8][how],rep:[-4,4,6][how],stars:[0,2,3][how]+(goal?2:0),xp:[0,2,3][how]+boss,stock:s.listed?[-8,8,15][how]:0};s.hallYear=h.y;s.trust=x.trust;s.rep=Math.max(10,s.rep+x.rep);s.stars+=x.stars;s.xp+=x.xp;s.stock=Math.max(10,Math.round(s.stock*(1+x.stock/100)));note(s,`${h.y+1}년째 연말 ${s.listed?'주주총회':'이웃 보고회'}: ${['아쉬운 결과였어요.','과반의 지지를 얻었어요.','모두를 설득했어요!'][how]}`);return{ok:true,msg:'',...x};},
rescueDebt:s=>s.debt>5000?s.debt:LOAN_LIMIT,
buyStock(s,k,n){if(!ais[k]||!int(n,1,HOLD_MAX))return no('몇 주를 살지 다시 골라 주세요.');const c=company(s,k);if(c.n+n>HOLD_MAX)return no(`한 회사 주식은 ${HOLD_MAX}주까지 살 수 있어요.`);if(!spend(s,c.price*n))return poor(s,c.price*n);s.port[k]={n:c.n+n,cost:c.cost+c.price*n};return yes(`${c.name} 주식 ${n}주를 샀어요.`);},
sellStock(s,k,n){const c=ais[k]&&company(s,k);if(!c||!int(n,1,HOLD_MAX)||c.n<n)return no('팔 주식이 모자라요.');const paid=Math.round(c.cost*n/c.n),got=c.price*n,d=got-paid;s.cash+=got;if(c.n===n)delete s.port[k];else s.port[k]={n:c.n-n,cost:c.cost-paid};note(s,`${c.name} 주식 ${n}주를 팔아 ${won(Math.abs(d))} ${d<0?'손해':'이익'}`);return yes(`${c.name} ${n}주를 팔았어요. ${d?won(Math.abs(d))+(d<0?' 손해예요.':' 이익이에요!'):'산 값 그대로예요.'}`);},
canRescue(s){return s.cash<0&&s.cash+s.bank+stockValue(s)+(loanLimit(s)-s.debt)<0;},
rescue(s){if(!act.canRescue(s))return no('예금, 주식, 대출로 먼저 해결할 수 있어요.');s.cash=500;s.bank=0;s.port={};s.debt=act.rescueDebt(s);s.rep=Math.max(10,s.rep-15);note(s,`회생 지원으로 재출발. 대출 ${won(s.debt)}을 안고 다시 시작해요.`);return yes('회생 지원을 받았어요. 다시 시작해 봐요!');},
event(s){if(s.turn%4!==2||s.eventTurn===s.turn)return null;const n=(s.turn-2)/4,e=EVENTS[n%EVENTS.length],sales=forecast(s,.8).sales;return e.kind==='good'?e:{...e,cost:Math.max(50,Math.round(sales*e.rate/10)*10)};},
answerEvent(s,accept){const e=act.event(s);if(!e)return no('이미 결정했어요.');if(accept&&!spend(s,e.cost))return poor(s,e.cost);s.eventTurn=s.turn;if(!accept)return yes(e.kind==='deal'?'이번에는 투자하지 않기로 했어요.':'다음 기회에 함께하기로 했어요.');
if(e.kind==='ad'){s.ad=s.turn+2;return yes('광고 시작! 세 분기 동안 모든 가게 매출이 15% 올라요.');}
if(e.kind==='deal'){const ok=hash(s.seed+77,s.turn)%100<e.odds;s.deal={name:e.title,cost:e.cost,back:Math.round(e.cost*(ok?e.win:e.lose)/10)*10};return yes(`${won(e.cost)}을 투자했어요. 다음 결산 때 결과가 나와요.`);}
s.rep+=e.rep;s.xp+=e.xp;if(e.mood)s.staff.forEach(p=>{p.mood=Math.min(100,p.mood+e.mood);});shift(s,0,1);note(s,'이웃과 동료를 위한 선택이 가게의 내일을 바꿔요.');return yes(e.rep?`평판(❤️)이 ${e.rep} 올랐어요!`:`경험이 ${e.xp} 오르고 동료들의 컨디션이 좋아졌어요!`);},
setPay(s,n){const o=PAYS.find(x=>x[0]===n);if(!o||s.pay===n)return no('고를 수 없는 월급이에요.');if(level(s)<o[1])return no(`사장님 레벨 ${o[1]}부터 받을 수 있어요.`);s.pay=n;return yes(n?`이제 분기마다 ${won(n)}을 월급으로 받아요.`:'당분간 월급을 받지 않아요.');},
study(s,i){if(!int(i,0,2)||s.self[i]>=SELF_MAX)return no('이미 최고 단계예요.');const c=act.studyCost(s,i);if(s.wallet<c)return no(`개인 통장에 ${won(c-s.wallet)}이 더 필요해요.`);s.wallet-=c;s.self[i]++;return yes(`${['제품','서비스','홍보'][i]} 공부 완료! 모든 가게에 도움이 돼요.`);},
buyLooks(s,a){const c=lookCart(s,a),lock=c.find(q=>level(s)<q.lv),sum=c.reduce((t,q)=>t+q.cost,0);if(!c.length)return no('새로 살 것이 없어요.');if(lock)return no(`${lookOf(lock.k).name}: 사장님 레벨 ${lock.lv}부터 살 수 있어요.`);if(s.wallet<sum)return no(`개인 통장에 ${won(sum-s.wallet)}이 더 필요해요.`);s.wallet-=sum;for(const q of c)(s.looks[q.k]??=[]).push(q.i);return yes(c.length>1?`${c.length}가지를 샀어요. 잘 어울려요!`:`${c[0].name}, 잘 어울려요!`);},
studyCost:(s,i)=>(s.self[i]+1)*60,
read(s,i){if(!int(i,0,ISSUES-1)||!issueOpen(s,i))return no('아직 나오지 않은 호예요.');if(!s.read.includes(i))s.read.push(i);return yes('');},
examOpen:(s,k)=>[0,1,2].every(i=>s.read.includes(k*3+i)),
exam(s,k,score){if(!int(k,0,EXAMS-1)||!act.examOpen(s,k)||!int(score,0,100))return no('아직 볼 수 없는 시험이에요.');const old=s.exams[k],gain=Math.max(0,medal(score)-medal(old)),first=medal(score)&&!medal(old);if(old===undefined||score>old)s.exams[k]=score;s.stars+=gain;if(first){s.rep+=2;s.xp++;note(s,'사장님이 자격증 시험에 합격했어요!');}return{ok:true,pass:!!medal(score),gain,first:!!first,msg:medal(score)?gain?`합격! 별 ${gain}개를 받았어요.`:'합격! 지난번 점수를 넘으면 별을 더 받아요.':'80점부터 합격이에요. 다시 도전해 봐요!'};},
incident(s){if(s.turn<3||s.turn%2===0||s.incidentTurn===s.turn)return null;const n=(s.turn-3)/2,L=incidents.length,e=incidents[shuffleBy(L,s.seed+Math.floor(n/L)*31+3)[n%L]],p=s.staff.filter(p=>p.store>=0),q=p.length?p[hash(s.seed,s.turn)%p.length]:null,sales=forecast(s).sales,fill=t=>t.replaceAll('{who}',q?people[q.id][0]:'우리 직원');return{...e,text:fill(e.text),who:q?q.id:null,picks:e.picks.map(x=>({...x,say:fill(x.say),cash:x.cash?(Math.round(sales*x.cash/10)*10||Math.sign(x.cash)*10):0}))};},
answerIncident(s,i){const e=act.incident(s),x=e&&e.picks[i];if(!x)return no('이미 지나간 일이에요.');s.incidentTurn=s.turn;s.cash+=x.cash;s.rep=Math.max(10,s.rep+x.rep);const b=nature(s).id;shift(s,x.law,x.good);note(s,`${e.title}: ${x.t}`);return{ok:true,msg:'',pick:x,turned:nature(s).id!==b};},
addRival(s,r){r=safeRival(r);if(!r)return no('회사 카드를 읽을 수 없어요. 링크를 다시 받아 주세요.');if(r.u===s.uid)return no('우리 회사 카드예요. 친구에게 보내 주세요!');const i=s.rivals.findIndex(x=>x.u===r.u);if(i<0&&s.rivals.length>=RIVAL_MAX)return no('경쟁 기업은 12곳까지 등록할 수 있어요.');if(i<0){s.rivals.push(r);if(r.w<net(s))s.beat[r.u]=true;}else s.rivals[i]=r;return yes(`${r.c}${i<0?', 새 경쟁 기업으로 등록했어요!':'의 새 소식을 받았어요!'}`);},
dropRival(s,u){if(!s.rivals.some(r=>r.u===u))return no('등록하지 않은 회사예요.');s.rivals=s.rivals.filter(r=>r.u!==u);return yes('경쟁 기업에서 뺐어요.');},
/* 순자산으로 앞지른 회사마다 한 번만 별을 준다 */
overtake(s){const n=net(s),won=ranking(s,'net').filter(r=>!r.me&&r.net<n&&!s.beat[r.u]);won.forEach(r=>{s.beat[r.u]=true;s.stars++;});return won.map(r=>r.name);},
/* ── 새 마을 ── 마지막으로 열린 마을의 가게를 모두 가지면 다음 마을이 하나 열린다. 한 번 열린 마을은 닫히지 않는다. */
openTown(s){if(s.towns>=towns.length||!townShops(s.towns-1).every(id=>own(s,id)))return no('');const t=towns[s.towns];s.towns++;s.stars+=3;note(s,`${t.name} 가는 길이 열렸다!`);return{ok:true,msg:'',town:s.towns-1};},
travel(s,t){if(!int(t,0,s.towns-1))return no('아직 열리지 않은 마을이에요.');s.town=t;return yes('');},
/* ── 인수·합병 제안 ── 해마다 둘째 분기에 다른 회사가 찾아온다. 본점은 팔라고 하지 않고 합병만 제안한다. */
offer(s){if(s.turn<5||s.turn%4!==1||s.offerTurn===s.turn)return null;const pool=s.stores.filter(b=>!joint(s,b));if(!pool.length)return null;
const h=n=>hash(s.seed+n,s.turn),free=pool.filter(b=>b.id!==s.home),sell=free.length>0&&h(601)%3>0,b=(sell?free:pool)[h(602)%(sell?free:pool).length],k=h(603)%ais.length,raised=s.raised===s.turn;
return{kind:sell?'buy':'join',ai:k,who:ais[k][1],id:b.id,shop:stores[b.id].name,raised,odds:clamp(35+(Math.round(fame(s))-50)+level(s)*3,20,85),...(sell?{pay:Math.round(act.sellValue(s,b.id)*(1.5+h(604)%5/10)*(raised?1.25:1)/10)*10,base:act.sellValue(s,b.id)}:{share:raised?12:20,years:2,gain:inherit([0,1,2].map(i=>(6+h(611+i)%5)*STEP))})};},
answerOffer(s,how){const o=act.offer(s);if(!o)return no('이미 끝난 이야기예요.');const b=own(s,o.id);
if(how==='haggle'){if(o.raised)return no('조건은 한 번만 올릴 수 있어요.');if(hash(s.seed+605,s.turn)%100<o.odds){s.raised=s.turn;return{ok:true,how:'raised',msg:''};}s.offerTurn=s.turn;note(s,`${o.who}: 조건이 맞지 않아 돌아갔다.`);return{ok:true,how:'left',msg:''};}
s.offerTurn=s.turn;
if(how!=='yes'){s.rep+=2;crew(s,o.id).forEach(p=>{p.mood=Math.min(100,p.mood+10);});note(s,`${o.who}의 제안을 거절했다. ${o.shop}, 우리가 지킨다!`);return{ok:true,how:'kept',msg:''};}
if(o.kind==='buy'){const out=crew(s,o.id);s.cash+=o.pay;s.stores=s.stores.filter(x=>x!==b);s.held[o.id]=o.ai;out.forEach(p=>seat(s,p,s.home));note(s,`${o.shop}, ${o.who}에 ${won(o.pay)}에 넘겼다.`);return{ok:true,how:'sold',msg:''};}
absorb(b,o.gain);b.joint={ai:o.ai,name:o.who,share:o.share,until:s.turn+o.years*4};s.xp++;note(s,`${o.shop}, ${o.who}의 가게와 하나로 합쳤다.`);return{ok:true,how:'joined',msg:''};},
setCompany(s,t){s.company=cleanName(t,12);return yes('회사 이름을 정했어요.');},
win(s){if(s.won||net(s)<100000)return no('');s.won=true;s.stars+=10;return yes('10억 기업 달성!');},
find(s){if(s.finds.turn!==s.turn)s.finds={turn:s.turn,n:0};if(s.finds.n>=FINDS)return no('이번 분기에 찾을 건 다 찾았어요.');s.finds.n++;s.cash+=10;return yes(`나무에서 10만원어치 열매를 찾았어요! (${s.finds.n}/${FINDS})`);}
};
/* ── 한 해의 흐름 ── 네 분기가 한 해다. 겨울 결산 뒤 연말 총회를 열고, 새해에 목표를 고른다. */
const hallDue=s=>s.turn>0&&s.turn%4===0&&s.hallYear<yearOf(s.turn)-1,planDue=s=>s.turn>0&&!hallDue(s)&&s.plan?.y!==yearOf(s.turn),growth=s=>s.stores.reduce((a,b)=>a+points(b)+3,0)+s.staff.reduce((a,p)=>a+p.level,0),room=s=>s.stores.reduce((a,b)=>a+24-points(b),0)+s.staff.reduce((a,p)=>a+5-p.level,0);
const plans=s=>{const q=4-s.turn%4,profit=Math.max(100,Math.round(forecast(s,.8).profit*q*1.15/50)*50),grow=Math.min(room(s),q*(1+s.stores.length));return[{k:'profit',icon:'💰',name:'알찬 장사',text:`연말까지 순이익을 모두 더해 ${won(profit)} 벌기`,base:0,target:profit},{k:'good',icon:'🌟',name:'정성 가득 영업',text:`성과 80% 이상을 ${Math.max(1,q-1)}번 내기`,base:0,target:Math.max(1,q-1)},...(grow>1?[{k:'grow',icon:'🌱',name:'자라는 회사',text:`연구·교육·채용·인수로 성장 점수 ${grow}점 모으기`,base:growth(s),target:grow}]:[])];};
const planNow=s=>{const p=s.plan;if(!p)return null;const h=s.history.filter(x=>x.turn>p.turn),v=p.k==='profit'?h.reduce((a,x)=>a+x.profit,0):p.k==='good'?h.filter(x=>x.score>=.8).length:growth(s)-p.base;return{k:p.k,now:v,target:p.target,done:v>=p.target};};
/* 총회: 걱정은 세 가지(0 품질 → 제품, 1 사람 → 서비스, 2 앞날 → 홍보). 같은 해에는 늘 같은 질문이 나온다. */
const BREATH=2,talent=(s,id)=>{if(id===null){const x=holiday(s.me);return s.self.map((v,i)=>2+level(s)*.2+v*.5+x[i]);}const p=mate(s,id),x=holiday(p);return grown(p).map((v,i)=>(v*skill(p)+x[i])*moodRate(p));};
const hallBase=s=>{const y=yearOf(s.turn)-1,sum=k=>s.history.filter(h=>h.turn>k*4&&h.turn<=k*4+4).reduce((a,h)=>a+h.profit,0),now=sum(y),old=sum(y-1),goal=s.plan?.y===y?planNow(s).done:null,why=[['기본 지지율',45]];if(goal!==null)why.push([goal?'올해 목표를 이뤘어요':'올해 목표를 못 이뤘어요',goal?15:-8]);why.push(now<0?['올해는 적자였어요',-12]:now>old?['지난해보다 많이 벌었어요',8]:['지난해보다 덜 벌었어요',-3]);const r=Math.round((fame(s)-50)/5);if(r)why.push([`동네 평판(❤️) ${s.rep}`,r]);if(perk(s,4))why.push(['고래 동상의 응원',10]);if(gear(s,'hall'))why.push(['바다 전망 찻자리',gear(s,'hall')]);return{y,profit:now,last:old,goal:!!goal,why,support:clamp(why.reduce((a,x)=>a+x[1],0),15,70)};};
const hallStart=(s,team)=>{const b=hallBase(s),n=s.listed?net(s)>=50000?5:4:3,used=[0,0,0],g=shuffleBy(8,s.seed+b.y*13+5);const h={y:b.y,support:b.support,goal:b.goal,round:1,rounds:n+2,boss:talent(s,null),used:[],seed:s.seed,nth:used,team:team.map(id=>({id,breath:BREATH,power:talent(s,id),skill:act.speech(s,id)})),rows:Array.from({length:n},(_,i)=>{const d=40+Math.min(b.y,10)*4+(s.listed?12:0)+hash(s.seed+b.y,i+60)%12;return{who:g[i],doubt:d,max:d,kind:(hash(s.seed,b.y*9)+i)%3,q:0};})};h.rows.forEach(r=>ask(h,r));return h;};
/* 종류마다 질문 10개를 섞어 차례로 묻는다. 한 해에 종류마다 네 개까지 쓰므로 해마다 네 칸씩 건너뛴다. */
const ask=(h,r)=>{r.q=shuffleBy(10,h.seed+r.kind*7+1)[(h.y*4+h.nth[r.kind]++)%10];},hit=(m,kind)=>Math.round(16+m.power[kind]*7.5),hallOver=h=>h.round>h.rounds||h.rows.every(r=>r.doubt<=0);
const pass=h=>{h.support=clamp(h.support-h.rows.filter(r=>r.doubt>0).length,0,100);h.round++;};
const hallSay=(h,i,m,ok)=>{const r=h.rows[i],p=h.team[m];if(!p||p.breath<1||hallOver(h)||!r||r.doubt<=0)return null;p.breath--;if(!h.used.includes(p.id))h.used.push(p.id);return reply(h,i,p,ok);};
const reply=(h,i,p,ok)=>{const r=h.rows[i];const was=h.support,n=ok?hit(p,r.kind):0;r.doubt=Math.max(0,r.doubt-n);let d=ok?Math.round(n/10)+(p.skill==='charm'?3:0):p.skill==='calm'?0:-6;const won=ok&&r.doubt<=0;if(won)d+=6;h.support=clamp(h.support+d,0,100);const x={hit:n,won,support:h.support-was};pass(h);if(r.doubt>0){r.kind=(r.kind+1+(h.y+i)%2)%3;ask(h,r);}return x;};
/* 사장이 직접 나서요: 총회마다 한 번, 고른 질문에 정답을 말한다. 함께 나온 사람 가운데 가장 센 설득 힘을 쓰고 💬는 쓰지 않는다. */
const hallBoss=(h,i)=>{const r=h.rows[i];if(!h.boss||hallOver(h)||!r||r.doubt<=0)return null;const power=h.boss.map((v,k)=>Math.max(v,...h.team.map(p=>p.power[k])));h.boss=null;return reply(h,i,{power,skill:'boss'},true);};
const cleanName=(t,n)=>String(t??'').replace(/[<>&"'\u0000-\u001f\u202a-\u202e\u2066-\u2069]/g,'').trim().slice(0,n);
/* 경쟁 기업: 마을의 가상 회사 다섯 곳과, 링크로 받은 다른 사용자의 회사 */
const RIVAL_MAX=12,ais=[['ai0','솜사탕 제과',2900,260,96,3],['ai1','또박또박 문구',6000,420,110,5],['ai2','숲속 가구',14000,700,124,7],['ai3','별똥별 전자',32000,1300,150,4],['ai4','고래 해운',70000,2100,190,6]];
const aiAt=(k,t)=>{const[u,name,n0,g,p0,w]=ais[k],q=Math.min(t,400),wave=Math.sin(q/w+k)*.09+(hash(k+50,q)%100/100-.5)*.06;return{u,name,ai:true,turn:t,net:Math.round(n0+g*q),stock:Math.max(10,Math.round(p0*(1+q*.018)*(1+wave))),listed:true};};
const companyName=s=>s.company||((s.avatar?.name||'사장님')+'네 회사');
const trend=s=>s.history.map(h=>h.stock).filter(fin).slice(-8);
/* 주식시장: 회사 다섯 곳의 매출·이익·빚과 주가를 게임 씨앗과 분기만으로 정한다(저장할 것은 가진 주식뿐).
   주가는 늘 ‘한 해 이익 × 15’ 쪽으로 조금씩 움직인다. 회사의 기세는 해마다 이어지는 편이고, 불경기에는 빚이 많은 회사가 더 힘들다. 그래서 지표를 잘 읽으면 유리하다. */
const FAIR=15,MARKET_FROM=-8,HOLD_MAX=100,mkCache=new Map();
function marketRun(seed,k,t){const key=seed+':'+k;let m=mkCache.get(key);const r=(n,q)=>hash(seed+700+n*13+k*101,q+50)%1000/500-1;
if(!m){if(mkCache.size>40)mkCache.clear();m={rows:[],dev:0,q:r(1,-3),margin:.1,p:0};mkCache.set(key,m);}
const[,,n0,,p0]=ais[k];while(m.rows.length<=t-MARKET_FROM){const q=MARKET_FROM+m.rows.length,y=yearOf(q);if(!m.rows.length||q%4===0)m.q=clamp(m.q*.55+r(2,y)*.75,-1,1);
const debt=clamp(Math.round(90+75*r(3,Math.floor(y/2))+15*r(4,q)),10,190),slump=y>=1&&y%3===0;m.dev=m.dev*.96+.04*m.q-(slump?.03*debt/100:0);
const sales=n0*.3*(1+Math.max(0,q+8)*.016)*Math.exp(m.dev)*(1+.015*r(5,q)),aim=.1+.045*m.q-(slump?.03*debt/100:0);m.margin+=(aim-m.margin)*.5;const profit=sales*Math.max(.012,m.margin),fair=p0*profit/(n0*.3*.1);
m.p=m.p?m.p*Math.pow(fair/m.p,.18)*Math.exp(.065*r(6,q)):fair*(1+.3*r(7,0));m.rows.push({sales,profit,debt,price:Math.max(10,Math.round(m.p)),per:m.p/fair*FAIR});}
return m.rows;}
/* 한 회사의 지금 지표. grow: 1년 전 같은 분기보다 매출이 는 비율(%), margin: 이익률(%), debt: 빚 비율(%), per: 주가가 한 해 이익의 몇 배인지 */
function company(s,k){const t=Math.min(s.turn,400),rows=marketRun(s.seed,k,t),i=t-MARKET_FROM,a=rows[i],b=rows[i-4],own=s.port[k]||{n:0,cost:0};return{k,name:ais[k][1],price:a.price,move:(a.price/rows[i-1].price-1)*100,trend:rows.slice(i-7,i+1).map(x=>x.price),sales:Math.round(a.sales),grow:Math.round((a.sales/b.sales-1)*100),margin:Math.round(a.profit/a.sales*100),debt:a.debt,per:Math.round(a.per),n:own.n,cost:own.cost,value:own.n*a.price};}
const companies=s=>ais.map((_,k)=>company(s,k)),stockValue=s=>Object.keys(s.port).reduce((a,k)=>a+company(s,+k).value,0);
function ranking(s,by){const rows=[{u:s.uid,me:true,name:companyName(s),boss:s.avatar,turn:s.turn,net:net(s),stock:s.stock,listed:s.listed,trend:trend(s)},...ais.map((_,k)=>{const c=company(s,k);return{...aiAt(k,s.turn),stock:c.price,trend:c.trend};}),...s.rivals.map(r=>({u:r.u,name:r.c,boss:r.a,friend:true,turn:r.t,net:r.w,stock:r.p,listed:r.l,level:r.e,rep:r.r,shops:r.s,trend:r.h}))];return(by==='stock'?rows.filter(r=>r.listed):rows).sort((a,b)=>by==='stock'?b.stock-a.stock:b.net-a.net);}
/* 회사 카드: 게임 속 숫자와 모습만 담는다. 서버 없이 링크 하나로 주고받는다. */
const card=s=>({v:1,u:s.uid,c:companyName(s),a:s.avatar,t:s.turn,w:net(s),p:s.stock,l:s.listed,e:level(s),r:s.rep,s:s.stores.map(b=>[b.id,stage(b)]),h:trend(s)});
function safeRival(v){try{if(!v||v.v!==1||typeof v.u!=='string'||!/^[a-z0-9]{8,16}$/.test(v.u)||!int(v.t,0,1e6)||!fin(v.w)||Math.abs(v.w)>1e12||!fin(v.p)||v.p<0||v.p>1e9||!int(v.e,1,10)||!fin(v.r)||v.r<0||v.r>1e6||!Array.isArray(v.s)||!v.s.length||v.s.length>stores.length||!v.s.every(x=>Array.isArray(x)&&int(x[0],0,stores.length-1)&&int(x[1],1,3))||!uniq(v.s.map(x=>x[0]))||!Array.isArray(v.h)||v.h.length>8||!v.h.every(x=>fin(x)&&x>=0&&x<=1e9))return null;const a=safeAvatar(v.a);return a?{v:1,u:v.u,c:cleanName(v.c,14)||a.name+'네 회사',a,t:v.t,w:Math.round(v.w),p:Math.round(v.p),l:v.l===true,e:v.e,r:Math.round(v.r),s:v.s.map(x=>[x[0],x[1]]),h:v.h.map(Math.round)}:null;}catch{return null;}}
const pack=s=>btoa(String.fromCharCode(...new TextEncoder().encode(JSON.stringify(card(s))))).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');
/* 링크 전체를 붙여 넣어도, 코드만 붙여 넣어도 읽는다. */
const unpack=t=>{try{const m=String(t).trim().match(/(?:rival=)?([A-Za-z0-9_-]{40,2400})\s*$/);return m?safeRival(JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(m[1].replace(/-/g,'+').replace(/_/g,'/')),c=>c.charCodeAt(0))))):null;}catch{return null;}};
/* 신문 1~15호는 분기마다 하나씩, 그다음은 새 마을이 열릴 때마다 여섯 호와 시험 두 과목이 함께 나온다. */
const FIRST=15,PER_TOWN=6,ISSUES=FIRST+PER_TOWN*(towns.length-1),EXAMS=ISSUES/3,JOBS=15*towns.length,issueTown=i=>i<FIRST?0:1+Math.floor((i-FIRST)/PER_TOWN),issueOpen=(s,i)=>i<FIRST?i<s.turn:issueTown(i)<s.towns,issues=s=>Array.from({length:ISSUES},(_,i)=>i).filter(i=>issueOpen(s,i)),medal=x=>x>=100?3:x>=90?2:x>=80?1:0;
const shift=(s,l,g)=>{s.trait.law=clamp(s.trait.law+l,-TRAIT_MAX,TRAIT_MAX);s.trait.good=clamp(s.trait.good+g,-TRAIT_MAX,TRAIT_MAX);};
const int=(v,a,b)=>Number.isInteger(v)&&v>=a&&v<=b,fin=v=>Number.isFinite(v),uniq=a=>new Set(a).size===a.length;
/* 세부 꾸미기: 부위마다 열리는 레벨과 [이름, 값]. 모양은 js/looks.js에 같은 순서로 있다. 값은 사장님 개인 통장에서 낸다. */
const LOOKS=[
{k:'skin',name:'피부색',icon:'🎨',lv:2,list:[['우유빛',30],['복숭아빛',30],['살구빛',30],['벌꿀빛',30],['구릿빛',30],['밤빛',30],['코코아빛',30],['초콜릿빛',30],['민트빛',80],['라일락빛',80]]},
{k:'hue',name:'머리 색',icon:'🖌️',lv:2,list:[['검정',30],['짙은 갈색',30],['밤색',30],['금빛',40],['당근색',40],['빨강',40],['은빛',40],['분홍',60],['하늘',60],['보라',60],['연두',60],['바다색',60]]},
{k:'eye',name:'눈',icon:'👀',lv:3,list:[['동그란 눈',60],['길쭉한 눈',60],['반짝이는 눈',80],['속눈썹 눈',80],['고양이 눈',80],['여우 눈',80],['졸린 눈',60],['웃는 눈',60],['콩알 눈',60],['별 눈',150],['하트 눈',150]]},
{k:'iris',name:'눈동자 색',icon:'🔵',lv:3,list:[['갈색',40],['호박색',40],['초록',40],['하늘',40],['바다색',40],['보라',40],['분홍',40],['잿빛',40]]},
{k:'brow',name:'눈썹',icon:'〰️',lv:3,list:[['얇은 눈썹',40],['굵은 눈썹',40],['순한 눈썹',40],['당찬 눈썹',40],['콩 눈썹',40],['눈썹 없이',40]]},
{k:'mouth',name:'입',icon:'👄',lv:3,list:[['빙그레',60],['활짝',60],['작은 입',60],['씩 웃는 입',60],['고양이 입',80],['덧니',80],['메롱',80],['도톰한 입술',80]]},
{k:'nose',name:'코',icon:'👃',lv:4,list:[['콩알 코',60],['복코',60],['오뚝한 코',60],['긴 코',80],['납작한 코',60],['발그레한 코',60],['빨간 코',120],['강아지 코',120]]},
{k:'cheek',name:'볼',icon:'😊',lv:4,list:[['맨 볼',40],['진한 홍조',50],['주근깨',50],['하트 볼',80],['별 스티커',80],['매력점',50],['반창고',80],['수줍은 볼',50]]},
{k:'shape',name:'얼굴형',icon:'🥚',lv:5,list:[['동그란 얼굴',150],['갸름한 얼굴',150],['네모난 얼굴',150],['하트 얼굴',150],['통통한 볼',150]]},
{k:'style',name:'머리 모양',icon:'💇',lv:5,list:[['햇살 단발',150],['깔끔한 가르마',150],['몽글 곱슬',150],['양갈래 땋기',180],['비녀 쪽머리',180],['올백 머리',150],['높은 포니테일',180],['삐죽 머리',180],['동글 단발',150],['당고 머리',180],['옆 포니테일',180],['까치집 머리',150],['긴 생머리',200],['민머리',100]]},
{k:'top',name:'옷차림',icon:'👕',lv:6,list:[['주말 줄무늬',200],['가죽 재킷',300],['포근한 니트',200],['꽃무늬 원피스',300],['달리기 운동복',200],['반짝 턱시도',400],['우주복',500],['임금님 망토',600]]},
{k:'hat',name:'모자',icon:'🎩',lv:7,list:[['요리사 모자',120],['실크해트',150],['베레모',120],['안전모',120],['족두리',150],['헤드폰',150],['비 모자',120],['밀짚모자',120],['황금 왕관',500],['마법사 모자',300],['야구 모자',150],['방울 털모자',150],['곰 귀 머리띠',200],['토끼 귀 머리띠',200],['꽃 화관',250],['졸업 모자',250]]},
{k:'acc',name:'얼굴 장식',icon:'👓',lv:8,list:[['둥근 안경',80],['네모 안경',80],['선글라스',150],['분홍 선글라스',150],['외알 안경',200],['금 귀걸이',150],['꽃 머리핀',100],['리본 머리핀',100],['콧수염',120],['턱수염',120]]}];
const lookOf=k=>LOOKS.find(l=>l.k===k),safeLook=x=>{const o={};if(x&&typeof x==='object')for(const l of LOOKS)if(int(x[l.k],0,l.list.length-1))o[l.k]=x[l.k];return Object.keys(o).length?{x:o}:{};};
/* 입어 본 것 가운데 아직 사지 않은 것 */
const lookCart=(s,a)=>LOOKS.filter(l=>int(a?.x?.[l.k],0,l.list.length-1)&&!s.looks[l.k]?.includes(a.x[l.k])).map(l=>({k:l.k,i:a.x[l.k],name:l.list[a.x[l.k]][0],cost:l.list[a.x[l.k]][1],lv:l.lv}));
const safeAvatar=a=>a&&['face','outfit','pet'].every(k=>int(a[k],0,7))?{face:a.face,outfit:a.outfit,pet:a.pet,name:String(a.name||'사장님').replace(/[<>&"']/g,'').slice(0,8)||'사장님',hat:a.hat!==false,...safeLook(a.x)}:null;
/* 구버전 저장(2D판)도 같은 version 1이다. 검증 후 새 항목만 채운다. 잘못된 파일은 null. */
const fun=w=>{const keep=Array.isArray(w?.keep)?[...new Set(w.keep.filter(i=>int(i,0,TREATS.length-1)&&!TREATS[i][5]))]:[],fx={};TREATS.forEach((t,i)=>{if(t[5]&&int(w?.fx?.[i],1,t[5]))fx[i]=w.fx[i];});return{...(keep.length?{keep}:{}),...(Object.keys(fx).length?{fx}:{})};};
function load(v){try{
if(!v||v.version!==1||!fin(v.cash)||Math.abs(v.cash)>1e12||!int(v.turn,0,1e6)||!['debt','bank','stars','xp','rep','stock'].every(k=>fin(v[k])&&v[k]>=0))return null;
if(!Array.isArray(v.stores)||!v.stores.length||!v.stores.every(b=>int(b.id,0,stores.length-1)&&Array.isArray(b.stats)&&b.stats.length===3&&b.stats.every(n=>int(n,1,MAX_STAT)))||!uniq(v.stores.map(b=>b.id))||!int(v.home??0,0,KINDS-1)||!v.stores.some(b=>b.id===(v.home??0)))return null;
if(!Array.isArray(v.staff)||!v.staff.every(p=>int(p.id,0,people.length-1)&&int(p.level,1,MAX_STAFF_LEVEL)&&(p.store===WAIT||v.stores.some(b=>b.id===p.store)))||!uniq(v.staff.map(p=>p.id)))return null;
if(!Array.isArray(v.history)||!v.history.every(r=>['profit','sales','score','turn'].every(k=>fin(r[k])))||!Array.isArray(v.log)||!v.log.every(t=>typeof t==='string'))return null;
const e=extras(),o={...fresh(),...v,home:v.home??0,avatar:safeAvatar(v.avatar)};
o.staff=v.staff.map(p=>({id:p.id,level:p.level,store:p.store,...(int(p.hid,0,2)&&int(p.adj,-1,1)?{hid:p.hid,adj:p.adj}:{}),mood:fin(p.mood)?clamp(Math.round(p.mood),0,100):80,rank:int(p.rank,0,RANKS.length-1)?p.rank:0,work:int(p.work,0,1e6)?p.work:Math.min(int(v.turn,0,1e6)?v.turn:0,RANKS[p.level-1][2]),...(p.rest===true?{rest:true}:{}),...fun(p)}));o.me={keep:[],fx:{},...fun(v.me)};o.wear=WEARS.includes(v.wear)&&o.me.keep.includes(v.wear)?v.wear:-1;{const t=v.trip,ok=t&&int(t.turn,0,1e6)&&int(t.place,0,TRIPS.length-1)&&Array.isArray(t.crew)&&Array.isArray(t.got);o.trip=ok?{turn:t.turn,place:t.place,crew:[...new Set(t.crew)].filter(id=>o.staff.some(p=>p.id===id)).slice(0,TRIP_MAX),got:[...new Set(t.got)].filter(i=>int(i,0,TREATS.length-1)),done:t.done===true}:null;}o.stores=v.stores.map(b=>({id:b.id,stats:[...b.stats],green:b.green===true,...(Array.isArray(b.plus)&&b.plus.length===3&&b.plus.every(x=>fin(x)&&x>=0&&x<=1e3)?{plus:[...b.plus]}:{}),...(b.joint&&int(b.joint.ai,0,ais.length-1)&&int(b.joint.share,1,50)&&int(b.joint.until,0,1e6)?{joint:{ai:b.joint.ai,name:ais[b.joint.ai][1],share:b.joint.share,until:b.joint.until}}:{})}));
/* 가진 가게가 있는 마을은 늘 열려 있다. */
o.towns=Math.max(int(v.towns,1,towns.length)?v.towns:1,...o.stores.map(b=>townOf(b.id)+1));o.town=int(v.town,0,o.towns-1)?v.town:0;o.held={};for(const b of stores.keys())if(int(v.held?.[b],0,ais.length-1)&&!own(o,b))o.held[b]=v.held[b];o.offerTurn=int(v.offerTurn,-1,1e6)?v.offerTurn:-1;o.raised=int(v.raised,-1,1e6)?v.raised:-1;
for(const b of o.stores)crew(o,b.id).slice(CREW).forEach(p=>{p.store=WAIT;seat(o,p,WAIT);});
o.seed=int(v.seed,0,2**31)?v.seed:0;o.uid=typeof v.uid==='string'&&/^[a-z0-9]{8,16}$/.test(v.uid)?v.uid:'';o.company=cleanName(v.company,12);
const ids=(a,m,n)=>Array.isArray(a)?[...new Set(a.filter(x=>int(x,0,m-1)))].slice(0,n):[];o.resumes=ids(v.resumes,people.length,KEEP_MAX).filter(id=>!mate(o,id));o.read=ids(v.read,ISSUES,ISSUES);o.shown=Array.isArray(v.shown)?ids(v.shown,ISSUES,ISSUES):issues(o);
o.exams={};for(let i=0;i<EXAMS;i++)if(int(v.exams?.[i],0,100))o.exams[i]=v.exams[i];o.trait={law:int(v.trait?.law,-TRAIT_MAX,TRAIT_MAX)?v.trait.law:0,good:int(v.trait?.good,-TRAIT_MAX,TRAIT_MAX)?v.trait.good:0};
o.looks={};for(const l of LOOKS){const a=Array.isArray(v.looks?.[l.k])?[...new Set(v.looks[l.k].filter(i=>int(i,0,l.list.length-1)))]:[];if(a.length)o.looks[l.k]=a;}o.lookLv=int(v.lookLv,1,LEVELS.length)?v.lookLv:1;if(o.avatar?.x){for(const q of lookCart(o,o.avatar))delete o.avatar.x[q.k];if(!Object.keys(o.avatar.x).length)delete o.avatar.x;}
o.wallet=fin(v.wallet)&&v.wallet>=0?v.wallet:0;o.pay=PAYS.some(x=>x[0]===v.pay)?v.pay:30;o.self=Array.isArray(v.self)&&v.self.length===3&&v.self.every(x=>int(x,0,SELF_MAX))?[...v.self]:[0,0,0];o.incidentTurn=int(v.incidentTurn,-1,1e6)?v.incidentTurn:-1;
o.goods=ids(v.goods,GOODS.length,GOODS.length);o.off=ids(v.off,GOODS.length,GOODS.length).filter(i=>o.goods.includes(i));{const r=RIDES.filter(i=>o.goods.includes(i)&&!o.off.includes(i));if(r.length>1)putOn(o,r.at(-1));}o.port={};for(let k=0;k<ais.length;k++){const h=v.port?.[k];if(h&&int(h.n,1,HOLD_MAX)&&fin(h.cost)&&h.cost>=0)o.port[k]={n:h.n,cost:h.cost};}
o.rivals=(Array.isArray(v.rivals)?v.rivals:[]).map(safeRival).filter((r,i,a)=>r&&a.findIndex(x=>x&&x.u===r.u)===i).slice(0,RIVAL_MAX);
if(v.beat&&typeof v.beat==='object')o.beat=Object.fromEntries(Object.keys(v.beat).filter(k=>/^[a-z0-9]{3,16}$/.test(k)).slice(0,500).map(k=>[k,true]));else{o.beat={};ais.forEach((_,k)=>{const r=aiAt(k,o.turn);if(r.net<net(o))o.beat[r.u]=true;});}
o.calls=int(v.calls,0,1e6)?v.calls:0;o.board=Array.isArray(v.board)?ids(v.board,people.length,7):newBoard(o).board;
o.trust=int(v.trust,-5,8)?v.trust:0;o.hallYear=int(v.hallYear,-1,1e6)?v.hallYear:v.rules===2?-1:yearOf(v.turn)-1;o.care=v.care===true;o.partyTurn=int(v.partyTurn,-1,1e6)?v.partyTurn:-1;o.ad=int(v.ad,-1,1e6)?v.ad:-1;
o.plan=v.plan&&['profit','good','grow'].includes(v.plan.k)&&['y','turn','base','target'].every(k=>int(v.plan[k],0,1e12))?{k:v.plan.k,y:v.plan.y,turn:v.plan.turn,base:v.plan.base,target:v.plan.target}:null;o.deal=v.deal&&fin(v.deal.cost)&&fin(v.deal.back)&&v.deal.back>=0?{name:cleanName(v.deal.name,20),cost:v.deal.cost,back:v.deal.back}:null;
o.visit={};for(const b of o.stores)o.visit[b.id]=int(v.visit?.[b.id],0,o.turn)?v.visit[b.id]:o.turn;
/* 예전 규칙(경험 3마다 레벨 1)의 저장은 레벨이 내려가지 않게 경험을 옮긴다. */
if(v.rules!==2){const lv=Math.min(LEVELS.length,1+Math.floor(v.xp/3));o.xp=Math.max(v.xp,LEVELS[lv-1]+(lv<LEVELS.length?v.xp%3:0));}o.rules=2;
/* 예전 소식에 남은 10000만원, 10,650만원 같은 표기를 1억원으로 바꾼다. */
o.log=v.log.map(t=>t.replaceAll('구름 연구소','구름 전자').replace(/^(\d+)분기 결산/,(m,n)=>+n?when(n-1)+' 결산':m).replace(/(-?\d[\d,]*)만원/g,(m,n)=>{const x=+n.replaceAll(',','');return Math.abs(x)>=10000?won(x):m;}));
o.best={};for(let i=0;i<JOBS;i++)if(fin(v.best?.[i]))o.best[i]=clamp(v.best[i],0,1.15);
o.signs={};for(const b of o.stores){const d=safeSign(v.signs?.[b.id]);if(d)o.signs[b.id]=d;}
o.quests=v.quests&&typeof v.quests==='object'?{...v.quests}:e.quests;o.finds=v.finds&&int(v.finds.n,0,FINDS)&&int(v.finds.turn,0,1e6)?{turn:v.finds.turn,n:v.finds.n}:e.finds;o.plays=int(v.plays,0,1e9)?v.plays:0;
if(v.turn>0)o.quests.work=true;if(v.stores.length>1)o.quests.expand=true;if(v.staff.length>1||v.staff.some(p=>p.level>1))o.quests.team=true;if(v.stores.some(b=>b.stats.some(n=>n>1)))o.quests.research=true;
return o;}catch{return null;}}
/* 영업 중 사건. cash는 분기 매출에 대한 비율, law와 good은 성향을 움직인다. */
const P=(t,say,cash,rep,law,good)=>({t,say,cash,rep,law,good});
const incidents=[
{title:'나쁜 고객: 고함과 반말',icon:'😤',text:'손님 한 분이 {who}에게 소리를 질러요. “야! 내가 누군 줄 알아? 빨리 안 가져와?”',picks:[
P('내가 대신 나서서 끝까지 응대한다','{who}는 숨을 돌렸고 동료들이 고마워했어요. 그동안 다른 일이 조금 밀렸어요.',-.04,3,0,2),P('규칙을 말하고 오늘은 돌려보낸다','가게 분위기를 지켰어요. 대신 그 손님 일행의 주문은 놓쳤어요.',-.02,2,2,0),P('먼저 빨리 내드려 조용히 넘긴다','줄이 밀리지 않아 매출을 지켰어요. 그런데 {who}가 조금 서운해했어요.',.06,0,-1,-1)]},
{title:'나쁜 고객: 거짓 환불',icon:'🧾',text:'다른 가게 물건을 들고 와서 돈으로 바꿔 달라고 해요. “여기서 산 거 맞다니까요!”',picks:[
P('판매 기록을 끝까지 함께 찾아본다','손님도 착각을 인정했어요. 시간은 걸렸지만 기록이 가게를 지켜 줬어요.',0,2,2,0),P('이번만 우리 물건으로 바꿔 드린다','손님이 미안해하며 이웃에게 칭찬을 하고 다녀요. 물건값은 우리가 냈어요.',-.06,4,-1,2),P('영수증 없이는 안 된다고 짧게 끝낸다','일이 밀리지 않아 매출을 지켰어요. 말투가 차가웠다는 이야기가 들려요.',.08,-1,1,-1)]},
{title:'나쁜 고객: 별점 협박',icon:'⭐',text:'“서비스 안 주면 별점 1점 줄 거예요.” 손님이 휴대폰을 흔들어요.',picks:[
P('거절하고, 솔직한 답글을 남긴다','답글을 읽은 이웃들이 응원해 줬어요. 답글 쓰느라 저녁이 다 갔어요.',0,2,2,0),P('불편했던 점을 듣고 작은 선물을 드린다','알고 보니 정말 불편한 점이 있었어요. 고친 뒤로 단골이 됐어요.',-.06,4,-1,1),P('대꾸하지 않고 하던 일을 계속한다','일은 하나도 밀리지 않았지만 별점 하나가 깎였어요.',.08,-1,0,-1)]},
{title:'인기 점원',icon:'💫',text:'{who}의 인기가 대단해요! 만나러 온 손님들이 가게 밖까지 줄을 섰어요.',picks:[
P('이름을 딴 한정 상품을 낸다','하루 만에 다 팔렸어요! 못 산 손님들은 많이 아쉬워했어요.',.12,-2,-2,0),P('쉬는 시간을 늘리고 성과를 나눈다','{who}의 얼굴이 환해졌어요. 나눈 만큼 이번 이익은 줄었어요.',-.08,5,0,2),P('번호표를 나눠 주고 차례로 맞는다','조금 덜 팔았지만 줄이 짧아져 이웃 가게도 좋아했어요.',.02,1,2,0)]},
{title:'배달 중 교통사고',icon:'🛵',text:'배달을 나간 {who}에게서 전화가 왔어요. 골목에서 가볍게 부딪혔대요. 다행히 다친 사람은 없어요.',picks:[
P('가게 문을 잠시 닫고 바로 달려간다','{who}가 눈물을 글썽였어요. 닫은 동안의 매출은 포기했어요.',-.1,5,0,2),P('전화로 챙기며 보험 절차를 밟는다','기록과 사진을 남겨 깔끔하게 마무리했어요. 보험료가 조금 나갔어요.',-.04,3,2,0),P('남은 배달부터 다른 동료에게 맡긴다','약속한 배달을 모두 지켰어요. {who}는 병원에 혼자 다녀왔어요.',.05,0,1,-2)]},
{title:'광고 실패',icon:'📣',text:'전단지에 “반값”이라고 쓸 것을 “공짜”라고 인쇄했어요. 손님들이 몰려와요!',picks:[
P('오늘 하루는 정말 공짜로 드린다','돈은 많이 들었지만 “약속을 지키는 가게”라는 소문이 났어요.',-.14,7,0,2),P('사과문을 붙이고 할인권을 드린다','실수를 바로 인정했어요. 대부분 이해하고 할인권을 챙겨 가셨어요.',-.05,3,1,0),P('먼저 온 열 분만 공짜로 드린다','북적인 덕분에 다른 물건도 많이 팔렸어요. 못 받은 손님은 투덜거렸어요.',.1,-2,-1,0)]},
{title:'가게 도난',icon:'🔍',text:'문을 닫고 세어 보니 진열대 물건이 여러 개 비어요.',picks:[
P('신고하고 거울과 안내문을 설치한다','돈은 들었지만 구석까지 잘 보여 손님도 안심해요.',-.05,3,2,0),P('이웃 가게들과 서로 봐 주기로 한다','골목이 더 가까워졌어요. 대신 저녁마다 순서대로 돌아봐야 해요.',0,1,-1,1),P('비싼 물건을 잠긴 진열장에 넣는다','잃어버리는 물건이 확 줄었어요. 구경하기 불편하다는 손님도 있어요.',.07,-1,1,-1)]},
{title:'방송에 나온 우리 가게',icon:'🎬',text:'동네 방송에서 우리 가게를 소개하고 싶대요. 어떻게 보여 줄까요?',picks:[
P('평소 모습 그대로 보여 준다','꾸미지 않은 모습이 마음을 움직였어요. 보고 온 손님도 실망하지 않았죠.',.04,3,1,1),P('온 골목을 불러 잔치를 연다','모두가 우리 가게 이야기를 해요! 잔치 비용은 남은 것보다 컸어요.',-.05,6,-2,0),P('가장 비싼 신제품만 크게 보여 준다','신제품이 불티나게 팔렸어요. 광고 같았다는 말도 들었어요.',.18,-2,0,-1)]},
{title:'냉장고 고장',icon:'🧊',text:'밤새 냉장고가 멈췄어요. 미지근해진 재료는 모두 버렸어요. 오늘 장사는 어떻게 할까요?',picks:[
P('하루 문을 닫고 새 냉장고를 들인다','돈은 많이 들었지만 “재료를 아끼지 않는 가게”로 소문났어요.',-.12,5,2,0),P('이웃 가게에서 재료를 빌려 문을 연다','평소 쌓은 정이 힘이 됐어요. 빌린 것보다 넉넉히 갚기로 했어요.',-.05,3,-1,1),P('차갑지 않아도 되는 메뉴만 판다','손해를 거의 메웠어요. 찾던 메뉴가 없어 돌아간 손님도 있어요.',.04,0,0,-1)]},
{title:'갑작스러운 단체 주문',icon:'📦',text:'“내일 아침까지 이백 개, 되죠?” 큰 주문이 들어왔어요.',picks:[
P('만들 수 있는 만큼만 약속한다','약속을 지켜서 다음 행사도 맡기로 했어요. 나머지 주문은 다른 가게로 갔어요.',.06,3,2,0),P('수당을 두둑이 주고 다 함께 도전한다','모두 힘을 모아 해냈어요! 번 돈은 거의 수당으로 나눴어요.',0,5,-1,2),P('단골 예약을 미루고 전부 받는다','크게 벌었어요. 하지만 예약을 미룬 단골들이 서운해해요.',.18,-2,-1,-2)]},
{title:'위생 점검 나온 날',icon:'📋',text:'구청에서 위생 점검을 나왔어요. 청소 기록장에 빈칸이 하나 있어서 솔직히 말씀드렸어요. 그다음은?',picks:[
P('오늘 영업을 줄이고 대청소를 한다','담당자가 감탄했어요. 반짝이는 가게를 보고 이웃도 좋아해요.',-.06,4,2,0),P('기록을 쉽게 쓰는 방법을 여쭤본다','친절하게 알려 주셨어요. 배운 대로 표를 새로 만들었어요.',-.02,2,1,1),P('빈칸만 고치고 영업을 이어 간다','하루 매출을 지켰어요. 다음 점검 때 다시 보겠다고 하셨어요.',.05,0,-1,-1)]},
{title:'단골손님의 편지',icon:'💌',text:'“힘든 날마다 이 가게 덕분에 웃었어요.” 단골 할머니가 편지를 놓고 가셨어요.',picks:[
P('손으로 답장을 쓰고 빵도 보내 드린다','할머니가 이웃들에게 답장을 자랑하고 다니신대요.',-.03,4,0,2),P('허락을 받고 할머니 이름을 딴 메뉴를 만든다','뜻밖의 인기 상품이 됐어요! 유명해진 할머니는 조금 쑥스러워하세요.',.1,0,-2,0),P('가게에 붙여 두고 할 일을 마친다','하루의 할 일을 끝까지 마쳤어요. 편지는 힘들 때 꺼내 볼 거예요.',.04,2,2,0)]}];
const quests=[
{id:'work',title:'첫 영업 시작하기',hint:'영업하기를 눌러 우리 가게 일 하나를 골라 보세요.',place:'work'},
{id:'research',title:'가게 연구 한 번 하기',hint:s=>`${stores[s.home].name}에 들러 제품 연구를 눌러 보세요.`,place:s=>'store'+s.home},
{id:'team',title:'동료 채용하거나 교육하기',hint:'인재 사무소에서 함께할 동료를 만나 보세요.',place:'people'},
{id:'expand',title:'두 번째 가게 열기',hint:s=>{const id=stores.map((_,i)=>i).filter(i=>townOf(i)<s.towns&&!own(s,i)).sort((a,b)=>price(s,a)-price(s,b))[0];return id===undefined?'부동산에 들러 보세요.':`부동산에서 새 가게를 인수해 보세요. ${stores[id].name}: ${won(price(s,id))}`;},place:'stores'},
{id:'listed',title:'주식시장에 상장하기',hint:'레벨 5 · 순자산 2억원 · 평판(❤️) 65를 채우면 돼요.',place:'stock',done:s=>s.listed},
{id:'town',title:'다른 마을로 진출하기',hint:s=>{const t=s.towns-1,n=townShops(t).filter(i=>!own(s,i)).length;return`${towns[t].name}의 가게 다섯 곳을 모두 인수하면 새 마을이 열려요. ${n}곳 남았어요.`;},place:'stores',done:s=>s.towns>1},
{id:'won',title:'순자산 10억원 기업 되기',hint:'가게를 늘리고 연구해서 큰 회사로 키워요.',place:'office',done:s=>s.won}];
const quest=s=>{const q=quests.find(q=>!(q.done?q.done(s):s.quests[q.id])),f=v=>typeof v==='function'?v(s):v;return q?{...q,hint:f(q.hint),place:f(q.place)}:null;};
const grade=x=>x>1?['초월!','✨',3]:x>=1?['대성공!','🌟',3]:x>=.8?['성공!','🌿',2]:x>=.6?['괜찮아요','🙂',1]:x>=.4?['아쉬워요','🍂',0]:['다시 도전!','🌧',0];
const api={MERGE,strength,inherit,LOOKS,lookOf,lookCart,when,fame,grown,tripRate,TRIPS,TREATS,WEARS,TRIP_MAX,TRIP_MOOD,holiday,tripOn,tripMates,tripLack,GOODS,gear,worn,RIDES,tire,late,company,companies,stockValue,HOLD_MAX,TIRED,RANKS,rankOf,workOf,nextRank,lead,safeSign,residents,RESIDENTS,poolSize,KINDS,towns,kindOf,townOf,townShops,fits,joint,ais,price,STARTERS,won,TITLES,LEVELS,toLevel,FIT,KEY,ability,ABILITY,STEP,FULL,gauge,power,working,market,demand,away,yearOf,CARE,PERKS,perk,loanLimit,EVENTS,plans,planNow,planDue,hallDue,hallBase,hallStart,hallSay,hallBoss,hallOver,hit,title,stores,CREW,KEEP_MAX,WAIT,PAYS,SELF_MAX,ISSUES,EXAMS,FIRST,PER_TOWN,JOBS,issueTown,issueOpen,RIVAL_MAX,TRAIT_MAX,NATURES,incidents,nature,skills,hidden,applicants,CALL,NAMED,crew,capacity,issues,medal,ranking,card,pack,unpack,companyName,newBoard,people,fresh,level,stage,toNext,net,wage,storeSales,forecast,settle,spend,act,load,quests,quest,grade,safeAvatar,MAX_STAT,LOAN_LIMIT};if(typeof module!=='undefined')module.exports=api;else root.Boss=api;
})(typeof window==='undefined'?globalThis:window);
