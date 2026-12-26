'use strict';
// Names and prices come from the rules doc. Everything about people and results is sample data.
const G = { // icon drawings, 24x24
party:'<path d="M5 2h5v2h1v5H4V4h1zM14 2h5v2h1v5h-7V4h1zM3 11h9l1 11H1zM14 11h7l2 11h-8z"/>',
bank:'<path d="M12 2 2 8v2h20V8zM4 11h3v7H4zm6.500 0h3v7h-3zM17 11h3v7h-3zM2 19h20v3H2z"/>',
inbox:'<path d="M2 5h20v2l-10 6.500L2 7zm0 4.500 10 6.500 10-6.500V19H2z"/>',
map:'<path d="M12 1.500A7.500 7.500 0 0 0 4.500 9c0 5.500 7.500 13.500 7.500 13.500S19.500 14.500 19.500 9A7.500 7.500 0 0 0 12 1.500zM12 12a3 3 0 1 1 0-6 3 3 0 0 1 0 6z"/>',
store:'<path d="M5 8V5h4v3h6V5h4v3h2v13H3V8zm6 2.500V13H8.500v3H11v2.500h2.500V16H16v-3h-2.500v-2.500z"/>',
jobs:'<path d="M8 6V3h8v3h6v6H2V6zm2 0h4V5h-4zM2 13.500h7.500V16h5v-2.500H22V21H2z"/>',
news:'<path d="M2 4h17v14a2 2 0 0 0 3 0V8h-2V4zm3 3v4h5V7zm7 0v2h4V7zm0 3v2h4v-2zM5 13v2h11v-2zm0 3v2h11v-2z" fill-rule="evenodd"/>',
me:'<path d="M9 2h6v2h2v7H7V4h2zM6 13h12l2 9H4z"/>',
stocks:'<path d="M2 18l6-7 4 4 7-9-3-.5V3h7v7h-2.500l-.4-1.500L12.300 19 8 15l-4 5z"/>',
property:'<path d="M12 2 1.500 11H4v11h6v-6h4v6h6V11h2.500L19 8V3h-3v2.500z"/>',
business:'<path d="M3 22V10l6 3.500V10l6 3.500V2h5v20zm4-5v2.500h3V17zm6 0v2.500h3V17z" fill-rule="evenodd"/>',
burner:'<path d="M7 1h2v4h8v18H7zm2 6v5h6V7zm0 7v2h2v-2zm4 0v2h2v-2zm-4 3.500v2h2v-2zm4 0v2h2v-2z" fill-rule="evenodd"/>',
court:'<path d="M12.500 2 19 8.500 16.500 11l-1-1-3 3 8 7.500-2.500 2.500-7.500-8-1.500 1.500 1 1L7.500 20 1 13.500 3.500 11l1 1L10 6.500l-1-1z"/>',
heart:'<path d="M12 21S2 14.500 2 8.200A5.200 5.200 0 0 1 12 6a5.200 5.200 0 0 1 10 2.200C22 14.500 12 21 12 21z"/>',
car:'<path d="M5 6h14l2 6h1v7h-3v2h-3v-2H8v2H5v-2H2v-7h1zm2 2-1 4h12l-1-4zM5 14v2.500h3V14zm11 0v2.500h3V14z" fill-rule="evenodd"/>',
paw:'<path d="M12 11c4 0 7 4 7 7s-3 4-7 2.500C8 22 5 21 5 18s3-7 7-7zM5 7a2.300 3 0 1 0 .1 0zm14 0a2.300 3 0 1 0 .1 0zM9 2a2.300 3.200 0 1 0 .1 0zm6 0a2.300 3.200 0 1 0 .1 0z"/>',
star:'<path d="m12 1.500 3.200 7 7.600.8-5.700 5.100 1.600 7.500L12 18l-6.700 3.900 1.600-7.500L1.200 9.300l7.600-.8z"/>',
radio:'<path d="M6 1h2v6h11v16H5V7h1zm2 9v4h8v-4zm0 6v1.500h8V16zm0 3v1.500h8V19z" fill-rule="evenodd"/>',
eye:'<path d="M12 5c6 0 10 7 10 7s-4 7-10 7S2 12 2 12s4-7 10-7zm0 3a4 4 0 1 0 0 8 4 4 0 0 0 0-8z" fill-rule="evenodd"/>',
globe:'<path d="M2 3h8v3h12v11H10v-2H5v7H2z"/>',
shield:'<path d="M12 1 3 4.500V12c0 5.500 4 9 9 11 5-2 9-5.500 9-11V4.500z"/>',
crown:'<path d="m2 6 5 5 5-8 5 8 5-5-2 14H4z"/>',
wrench:'<path d="M21.500 6.500 17.500 10.500 13.500 6.500 17.500 2.500A6.500 6.500 0 0 0 9.300 11L2 18.300 5.700 22 13 14.700A6.500 6.500 0 0 0 21.500 6.500z"/>',
mega:'<path d="M20 2v17l-9-4H9l2 7H7l-2-7H2V7h9zM21.500 8v5c1-.5 1.500-1.300 1.500-2.500S22.500 8.500 21.500 8z"/>',
ring:'<path d="m9 1h6l2 3-5 4-5-4zM12 8a7.500 7.500 0 1 0 0 15 7.500 7.500 0 0 0 0-15zm0 3.500a4 4 0 1 1 0 8 4 4 0 0 1 0-8z" fill-rule="evenodd"/>'
};
const APPS = [
{id:'bank',n:'Bank',c:'#0055bf'},{id:'inbox',n:'Inbox',c:'#1d7a41'},{id:'map',n:'Map',c:'#ffcf00',y:1},{id:'store',n:'App Store',c:'#c4160d'},
{id:'jobs',n:'Jobs',c:'#c65a00'},{id:'freelance',ic:'wrench',n:'Freelance',c:'#8a4b00'},{id:'garage',ic:'car',n:'Garage',c:'#0a6f8f'},{id:'market',ic:'mega',n:'Market',c:'#0f5a4a'},{id:'news',n:'News',c:'#3b3f45'},{id:'me',n:'Me',c:'#05739f'},{id:'party',n:'Party',c:'#a3376b',ic:'party'},
{id:'stocks',n:'Stocks',c:'#17703b',req:'Money managing level 2',ok:s=>s.skills['Money managing']>=2,d:'Buy and sell shares in ten city companies. Own enough and they offer you the CEO job.'},
{id:'property',n:'Property',c:'#8a3f1c',req:'Nothing. Free to get.',ok:s=>1,d:'Rent a home, a stand or the shooting range. Buy buildings, find renters and hire people to run them.'},
{id:'business',n:'Business',c:'#4a3a9e',req:'Buy a business license at the bank',ok:s=>s.lic.length>0,d:'Start any company, build a team, make deals and fight for the city’s customers.'},
{id:'burner',n:'Burner',c:'#1b1c1f',req:'Commit your first crime',ok:s=>s.crimes.length>0,d:'A second phone nobody knows about. Tracks your crimes, what you left behind, hot money and how wanted you are.'},
{id:'court',n:'Courtroom',c:'#6d4a2a',req:'Be wronged or investigated. A lawyer adds it for you.',ok:s=>!!s.kase,d:'Your case, the evidence, your lawyer and the verdict.'},
{id:'health',ic:'heart',n:'Hospital',c:'#c2185b',req:'Get hurt or sick for the first time',d:'Injuries, days in bed, and doctors you can call.'},
{id:'pets',ic:'paw',n:'Pets',c:'#a05a00',req:'Nothing. Free to get.',ok:s=>1,d:'Buy a pet, feed it and rent it out.'},
{id:'family',ic:'ring',n:'Family',c:'#a3376b',req:'Get married',d:'Your spouse, your children, and who carries on if you die.'},
{id:'scanner',ic:'radio',n:'Scanner',c:'#24407a',req:'Nothing. Free to get.',ok:s=>1,d:'Buy a police scanner inside, then hear crime alerts at night.'},
{id:'secrets',ic:'eye',n:'Secrets',c:'#5b2a86',req:'See somebody commit a crime',d:'What you saw, who did it, and how much to ask for.'},
{id:'cityhall',ic:'globe',n:'City Hall',c:'#8d1f16',req:'Run for mayor. Campaigns start on day 50.',d:'Policies, polls, fundraisers, and the city budget if you win.'},
{id:'empire',ic:'crown',n:'Empire',c:'#7a5c00',req:'Own 2 companies',ok:s=>s.cos.length>1,d:'See every company on one calm screen and hire a CEO to run them for you.'},
{id:'astra',ic:'star',n:'Astra Corps',c:'#123a8c',req:'Get powers, or buy a suit. Heroes must be turned on.',d:'Your hero sheet, missions and villain alerts.'}
];
const AREAS = [
{id:'main',n:'Main Street',b:['bank','hall','books','hotel','bugle','bakery','flower','blue','garage','cinema','sanctum']},
{id:'market',n:'Market row',b:['market','bar','castle']},
{id:'dunder',n:'Tower side',b:['dm','tower','pizza','shakes']},
{id:'center',n:'Small city center',b:['cpizza','dojo','modern','school','wash','skate']},
{id:'mall',n:'Mall',b:['toy','coffee','tech','homealone']},
{id:'park',n:'Park',b:['parkp']},
{id:'police',n:'Police and hospital',b:['police','hosp','courtb','gun']},
{id:'beach',n:'Beach',b:['anton','dog']},
{id:'farm',n:'Griffin Ranch',b:['ranch']},
{id:'jungle',n:'Jungle',b:['safari']}];
// 'hang' marks the social places, where time with people raises Social.
// m = number on the building market. sec = security: [cameras, alarm, guard, vault]. do: [label, action, is it a crime]
const BLD = {
bank:{n:'New Bricktrons Bank',m:25,i:'bank',sec:[1,1,1,1],do:[['Deposit cash','dep'],['Take out cash','wd'],['Buy a business license','lics'],['Ask for a loan','open|bank|loans'],['Rob the bank','crime|bank',1]]},
hall:{n:'Town Hall',m:56,i:'hall',sec:[1,1,1,0],do:[]},
books:{n:'Book Store',m:29,i:'books',sec:[0,1,0,0],do:[['Study','study'],['Shoplift','crime|shoplift',1],['Rob the store','crime|store',1]]},
hotel:{n:'Boutique Hotel',m:55,i:'hotel',sec:[1,0,1,0],do:[['Rent a room','room'],['Break into a room','crime|house',1]]},
bugle:{n:'Daily Bugle',m:38,i:'bugle',sec:[1,1,1,0],do:[['Read the paper','open|news']]},
bakery:{n:'Bakery',m:35,i:'bakery',sec:[0,1,0,0],do:[['Bread','eat|Bread'],['Pretzel','eat|Pretzel'],['Pie','eat|Pie'],['Croissant','eat|Croissant'],['Pastry','eat|Pastry'],['Rob the store','crime|store',1]]},
flower:{n:'Flower shop',m:33,i:'flower',sec:[0,0,0,0],do:[['Shoplift','crime|shoplift',1],['Rob the store','crime|store',1]]},
blue:{n:'2 Story Blue Creator House',m:30,i:'blue',sec:[0,1,0,0],do:[['Break in','crime|house',1]]},
garage:{n:'Joe’s Garage',m:36,i:'garage',sec:[1,0,0,0],do:[['Buy a vehicle','open|garage|shop'],['Steal a car','crime|car',1]]},
cinema:{n:'Palace Cinema',m:54,i:'cinema',sec:[1,0,1,0],do:[['Hang out','hang'],['Pick a pocket in line','crime|pocket',1]]},
sanctum:{n:'Doctor Strange’s Apartment',m:24,i:'sanctum',sec:[1,1,1,0],do:[['Break in','crime|house',1]]},
market:{n:'The Market',i:'market',sec:[0,0,0,0],do:[['Apple','eat|Apple'],['Banana','eat|Banana'],['Carrot','eat|Carrot'],['Cherry','eat|Cherry'],['Pineapple','eat|Pineapple'],['Pick a pocket','crime|pocket',1]]},
bar:{n:'The Bar',m:34,i:'bar',sec:[0,0,1,0],do:[['Hang out','hang'],['Hot dog','eat|Hot dog'],['Pizza','eat|Pizza'],['Beer','eat|Beer'],['Rob the bar','crime|store',1]]},
castle:{n:'Abandoned Castle',m:41,i:'castle',sec:[0,0,0,0],do:[['Go inside','castle']]},
dm:{n:'Dunder Mifflin',m:57,i:'dunder',sec:[1,1,1,0],do:[]},
tower:{n:'Avengers Tower (BIG)',m:52,i:'tower',sec:[1,1,1,1],do:[]},
pizza:{n:'Pizza stand',i:'pizza',sec:[0,0,0,0],do:[['Pizza','eat|Pizza']]},
shakes:{n:'Shakespeare style homes',m:43,i:'shakes',sec:[0,0,0,0],do:[['Break in','crime|house',1]]},
cpizza:{n:'City Pizza',m:22,i:'cpizza',sec:[1,0,0,0],do:[['Hang out','hang'],['Pizza','eat|Pizza'],['Rob the store','crime|store',1]]},
dojo:{n:'Karate dojo',m:22,i:'dojo',sec:[0,0,1,0],do:[['Train, $200','train|Fighting']]},
modern:{n:'2 Story Modern White home',m:37,i:'modern',sec:[1,1,0,0],do:[['Break in','crime|house',1]]},
school:{n:'School',i:'school',sec:[1,1,0,0],do:[]},
wash:{n:'Car wash',m:20,i:'wash',sec:[1,0,0,0],do:[['Wash and repaint a vehicle','open|garage'],['Rob the car wash','crime|store',1]]},
skate:{n:'Skate park',i:'skate',sec:[0,0,0,0],do:[['Hang out','hang'],['Practice','train|Athleticism'],['Pick a pocket','crime|pocket',1]]},
toy:{n:'Mall Toy store',m:5,i:'toy',sec:[1,0,1,0],do:[['Shoplift','crime|shoplift',1],['Rob the store','crime|store',1]]},
coffee:{n:'City Coffee',m:6,i:'coffee',sec:[1,0,0,0],do:[['Hang out','hang'],['Coffee','eat|Coffee'],['Donut','eat|Donut'],['Rob the store','crime|store',1]]},
tech:{n:'Tech shop',m:4,i:'tech',sec:[1,1,0,0],do:[['Shoplift','crime|shoplift',1],['Rob the store','crime|store',1]]},
homealone:{n:'Home Alone Mansion',m:53,i:'homealone',sec:[1,1,0,0],do:[['Break in','crime|house',1]]},
parkp:{n:'The Park',i:'park',sec:[0,0,0,0],do:[['Hang out','hang'],['Ice cream from Mr. Chill','eat|Ice cream'],['Pick a pocket','crime|pocket',1]]},
police:{n:'Police Station',m:12,i:'police',sec:[1,1,1,1],do:[['Practice at the shooting range, $200','train|Aiming']]},
hosp:{n:'Hospital',m:15,i:'hosp',sec:[1,0,1,0],do:[['Buy sickness pills','pills']]},
courtb:{n:'Court room',m:16,sec:[1,1,1,0],do:[]},
gun:{n:'Gun Shop',m:17,i:'gun',sec:[1,1,1,0],do:[['Rob the store','crime|store',1]]},
anton:{n:'Anton’s bait shop',m:47,i:'anton',sec:[0,1,0,0],do:[['Fish','eat|Fish'],['Steak','eat|Steak'],['Turkey','eat|Turkey'],['Steal a parked car','crime|car',1]]},
dog:{n:'Beach Hot dog stand',m:48,i:'beach',sec:[0,0,0,0],do:[['Hang out','hang'],['Hot dog','eat|Hot dog']]},
ranch:{n:'Griffin Ranch',i:'farm',sec:[0,0,0,0],do:[['Farm shipment','eat|Farm shipment']]},
safari:{n:'Jurassic Adventures',i:'jungle',sec:[1,0,1,0],do:[]}};
// The 57 buildings: name, cost, rent a day per story
const MKT = [["Mansion",150000,650],["Large 1 story house",75000,1000],["Small 2 story house",75000,550],["Tech shop",80000,600],["Mall Toy store",30000,750],["Mall City Coffee Shop",30000,750],["Mall City Coffee Stand",5000,350],["Mall Ice cream shop",17000,450],["Mall Lego store",14000,350],["Mall furniture store",30000,1000],["Park Stage",20000,1000],["Police Station",500000,10000],["Police Shooting range",130000,15000],["Fire Station",500000,10000],["Hospital",650000,10000],["Court room",500000,10000],["Gun Shop",90000,900],["Old repair shop",5000,100],["Hagrid’s Shack",25000,150],["Car wash",60000,800],["Tiny 3 story house",65000,300],["Pizza / Karate Building",65000,500],["Old Bank building",125000,1500],["Doctor Strange’s Apartment",250000,1000],["New Bricktrons Bank",450000,4000],["2 Story Toy Shop",50000,250],["2 Story small shop",45000,200],["3 Story small shop",45000,150],["Book Store",380000,1350],["2 Story Blue Creator House",200000,1250],["3 Story Restaurant / Music Studio / Dance Studio",550000,4500],["1 story Small White Restaurant",20000,750],["2 Story Flower shop / Photo studio",300000,2500],["1 story Hobbit Restaurant",50000,350],["3 Story Bakery / Dentistry / Home",650000,6000],["Joe’s garage / Animal care / Home",650000,5500],["2 Story Modern White home",250000,900],["Daily Bugle",1000000,5000],["Avengers Tower (small)",800000,10000],["Avengers Building",600000,8000],["Castle",400000,50],["Windmill",65000,2000],["Shakespeare style homes",100000,250],["Broken Shack",30000,50],["1 story Beach house",90000,100],["Beach lifeguard stand",30000,200],["Anton’s bait shop",250000,1500],["Beach Hot dog stand",3000,300],["Beach Coffee Stand",3500,350],["Meat Stand",16000,400],["Beach water tower",2000,50],["Avengers Tower (BIG)",5000000,50000],["Home Alone Mansion",2000000,7500],["Palace Cinema",750000,2000],["Boutique Hotel",650000,7000],["Town Hall",750000,10000],["Dunder Mifflin",3000000,50000]];
const FOOD = {Apple:[50,1],Banana:[50,1],Carrot:[100,2],Donut:[50,.5],Coffee:[50,1],Bread:[100,2],Pretzel:[100,1],'Ice cream':[50,1],'Hot dog':[100,2],Pizza:[100,3],Fish:[100,2],Steak:[250,3],Turkey:[500,6],'Farm shipment':[1500,50],Cherry:[50,.5],Pineapple:[100,2],Pie:[150,2],Croissant:[100,1],Pastry:[50,.5],Beer:[150,-1]};
// Gear: price, what it says, columns it lowers, Criminalism level needed. Columns: 0 police, 1 video, 2 witness, 3 footprints, 4 fingerprints
const GEAR = {
Mask:[50,'Needed for any robbery','',0],Gloves:[50,'Fingerprints -1','4:1',0],'Shoe covers':[50,'Footprints -1','3:1',0],'Loot bag':[500,'Carry all of it, not half','',0],
'Lockpick set':[400,'Police -1','0:1',1],'Full disguise':[750,'Counts as a mask. Witness -1, video -1','1:1,2:1',1],
'Fingertip covers':[400,'Fingerprints -2','4:2',2],'Police scanner':[600,'Easier getaways','',2],
'Camera jammer':[1500,'Video -2','1:2',3],'Smoke pellets':[900,'Easier getaways, witness -1','2:1',3],
'Alarm bypass':[4000,'Cancels a store’s alarm','',4],'Vault drill':[5000,'Opens vaults. Without it you only get the drawers','',4],
'Inside man':[12000,'Cancels a store’s guard, video -1','1:1',5],'Fake plates':[300,'Your getaway car can’t be traced','',1]};
const COL = ['Police show up','Video proof','Witness','Footprints','Fingerprints'], EV=[6,2,3,1,4];
// jail days if guilty. Paying instead costs $2,000 a day.
const CRIMES = {
pocket:{n:'Pickpocketing',c:[1,0,2,0,0],m:100,jail:1},
shoplift:{n:'Shoplifting',c:[1,2,1,0,1],m:250,jail:2},
car:{n:'Car robbery',maj:1,c:[2,1,2,0,1],m:3500,jail:5},
house:{n:'House robbery',maj:1,c:[1,2,2,1,1],m:3800,jail:8},
store:{n:'Store robbery',maj:1,c:[2,3,3,1,3],m:5000,jail:15},
bank:{n:'Bank robbery',maj:1,c:[8,4,6,1,3],m:12000,life:1}};
// What each place has: [cash compared to normal, goods worth how much per point on the die, what the goods are]
const LOOT = {books:[.5,600,'rare books'],bakery:[.6,0],flower:[.35,0],bar:[1,300,'bottles'],cpizza:[.8,0],toy:[.9,900,'toys'],coffee:[.6,0],tech:[.7,3500,'phones and laptops'],gun:[1.1,4000,'guns'],wash:[.5,0],hotel:[.8,900,'suitcases'],blue:[.8,700,'silverware'],sanctum:[1.2,5000,'strange artifacts'],shakes:[.5,400,'candlesticks'],homealone:[1.4,2500,'jewelry'],modern:[1,1500,'electronics'],garage:[1,0],anton:[1,0]};
// Crew: price a day, loyalty (1 to 10) and what they do. From the hiring sheet.
const CREW = {Lookout:[100,3,'Witness -1','2:1'],Driver:[150,4,'Fewer police at the door','g:1'],'Advanced driver':[550,8,'Far fewer police at the door','g:2'],Hacker:[650,8,'Video -2','1:2'],Safecracker:[1000,9,'Opens any vault','v:1'],Gunman:[850,7,'Police -1','0:1'],'Advanced gunman':[1600,9,'Police -2','0:2']};
const WD = ['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'];
const MODES = {
easy:{n:'Easy',c:-1,check:.2,sus:1,get:2,charge:.35,flag:.6,mkt:1.25,fade:.6,riv:.05,max:2,giant:.005,start:1,buy:110,deal:-1,loan:.75,food:1,court:-1},
normal:{n:'Normal',c:0,check:.5,sus:2,get:3,charge:.6,flag:1,mkt:1.15,fade:1,riv:.1,max:3,giant:.015,start:1,buy:115,deal:0,loan:1,food:1,court:0},
hard:{n:'Hard',c:1,check:.8,sus:3,get:4,charge:.8,flag:1.4,mkt:1.15,fade:1.2,riv:.13,max:4,giant:.03,start:2,buy:130,deal:1,loan:1.5,food:1.5,court:0},
nightmare:{n:'Nightmare',c:1,check:1,sus:3,get:5,charge:1,flag:1.8,mkt:1.16,fade:1.45,riv:.18,max:5,giant:.05,start:2,buy:150,deal:1,loan:2,food:2,keep:2,court:1}};
const PCS = [['Clear gem',100000,'#dfeef5'],['Yellow gem',50000,'#ffd21f'],['Red gem',25000,'#d01012'],['Blue round gem',10000,'#0a5fd0','o'],['Light blue gem',5000,'#6fcdf0'],['Dark green gem',2500,'#14663a'],['Lime gem',1000,'#a6d81f'],['Brown or gold case',750,'#9a6a2b','r'],['Orange case',500,'#fe8a18','r'],['Grey tile',250,'#9aa0a6','q'],['Green 100 bill',100,'#3f9d57','r'],['Gold coin',50,'#e3a81a','o']];
// Jobs. The first job takes half a day (all day with full:1) and every promotion takes all day, except the promotions in half. Pay is always for the whole shift.
// path = promotions: [title, raise a day, days worked or [skill, level]]. miss = the number that fails the roll. x:1 = new idea, not on the cards.
const JOBS = [
{n:'Police officer trainee',half:[2,3],pay:100,rec:1,at:['police'],path:[['Mall cop',50,['Fighting',4]],['Road enforcer',150,6],['Money driver',150,6],['Bank guard',150,6],['Detective or SWAT',150,6],['Head detective',150,6],['Chief of police',150,6]]},
{n:'Fireman trainee',half:[1,2,3],pay:50,rec:1,sk:{Athleticism:5},at:['police'],path:[['Fireman',250,['Aiming',4]],['Head fireman',1000,4],['Chief fireman',1000,4]]},
{n:'Nurse trainee',full:1,pay:50,car:1,miss:5,at:['hosp'],path:[['Nurse',200,['Medical',6]],['Nurse practitioner',200,5],['Basic doctor',200,5],['Eye doctor',450,5],['Head eye doctor',450,5]]},
{n:'Amateur lawyer',pay:0,rec:1,note:'Paid $1,500 for a win, $750 for a loss',at:['courtb'],path:[['Lawyer',250,['Debate',5]],['Pro lawyer',500,10],['Extremely pro lawyer',500,10],['Advanced lawyer',500,10]]},
{n:'Coffee receptionist',pay:50,at:['coffee'],easy:1,path:[['Coffee bike',50,2],['Downtown receptionist',100,4],['Coffee stand manager',100,4],['Coffee shop manager',250,7],['District manager',300,4]]},
{n:'Kitchen porter',pay:50,rec:1,car:1,at:['cpizza','bar','bakery'],path:[['Waiter',100,3],['Head waiter',100,4],['Kitchen staff',100,4],['Chef',100,['Cooking',5]],['Head chef',100,4],['Manager',100,4]]},
{n:'Toy shop sign spinner',pay:100,at:['toy'],path:[['Toy shop receptionist',200,5],['Toy shop manager',500,8],['District manager',500,8]]},
{n:'Mall toy worker',pay:50,rec:1,sk:{Social:1},at:['toy'],path:[['Train conductor',150,6],['Tech salesman',2500,6],['Mall manager',2500,20]]},
{n:'Receptionist',pay:100,rec:1,sk:{Social:2},at:['hotel','dm','hall','flower','tech','sanctum'],path:[['Advertiser',250,6],['Salesman',300,6],['Head salesman',300,6],['Assistant manager',300,6],['Manager',300,20],['District manager',300,8]]},
{n:'Food delivery',pay:150,sk:{Athleticism:2},own:'a bike',at:['cpizza','pizza'],path:[]},
{n:'Bank teller',pay:100,rec:1,sk:{'Money managing':1},at:['bank'],path:[['Investment receptionist',200,['Money managing',5]],['Bank accountant',500,7],['Bank manager',500,7]]},
{n:'Realtor',pay:100,sk:{Debate:5},at:['dm','shakes'],path:[['Experienced realtor',250,5],['Assistant manager',250,5],['Manager at Crest Properties',250,5]]},
{n:'Car salesman',pay:100,sk:{Debate:2},note:'Plus 10% of every car you sell',at:['garage'],path:[['Pro car salesman',50,['Debate',6]],['Helicopter salesman',150,5],['Pro helicopter salesman',150,5]]},
{n:'Newspaper editor',pay:150,sk:{Technology:5},at:['bugle'],path:[['Pro newspaper editor',2000,['Technology',10]],['Video editor',2000,5],['Pro video editor',2000,5]]},
{n:'Construction apprentice',pay:100,sk:{Hardworking:3},at:['hall','modern'],path:[['Construction worker',50,['Hardworking',6]],['Head construction worker',300,4]]},
{n:'Field worker',full:1,pay:50,sk:{Hardworking:3,Farming:1},at:['ranch'],path:[['Harvester',100,['Farming',3]],['Head harvester',550,5],['Animal specialist',550,5],['Assistant to the head farmer',550,5],['Head farmer',550,5]]},
{n:'Car repairman',pay:100,rec:1,sk:{Hardworking:4},at:['garage'],path:[['Skilled repairman',350,6],['Head repairman',550,6],['Assistant manager',550,6],['Repair shop manager',550,6]]},
{n:'Taxi driver',pay:150,at:['garage','hall'],path:[['Advanced taxi driver',500,10],['Taxi manager',700,6]]},
{n:'Pilot trainee',full:1,pay:0,sk:{Flying:1},at:['police'],path:[['Farm pilot',200,['Flying',10]],['Gun shop pilot',3500,5],['VIP pilot',3500,5]]},
{n:'Pet salesman',pay:150,rec:1,sk:{Pet:1},note:'Plus 10% of every pet you sell',at:['parkp'],path:[['Head pet salesman',150,7],['Zoologist for Jurassic Adventures',3000,['Pet',15]],['Head zoologist',3000,['Pet',16]]]},
{n:'Amateur scientist',pay:0,sk:{Intelligence:5},at:['tower','safari'],path:[['Jurassic scientist',5000,7],['Head scientist',10000,7],['Assistant manager',10000,7],['Manager',10000,7]]},
{n:'Safari guide',pay:1000,sk:{Athleticism:4,Pet:4,Photography:4},at:['safari'],path:[['Safari driver',3000,['Pet',6]],['Safari guide',5000,['Pet',8]],['Safari researcher',5000,['Pet',10]],['Safari manager',15000,['Pet',13]]]},
{n:'News photographer',pay:50,rec:1,at:['bugle'],path:[['Pro photographer',500,['Photography',10]],['Head photographer',500,4],['Photo manager',500,4],['Manager of Daily Bugle News',500,4]]},
{n:'Actor',pay:0,sk:{Acting:5},at:['cinema'],path:[['News van actor',4200,['Acting',7]],['Small movie role',4800,6],['Large movie role',5400,6],['Super STAR!',6000,6]]},
{n:'Teacher',pay:100,sk:{Social:2,Intelligence:2},at:['school'],path:[['Head teacher',200,5],['Vice principal',200,5],['Principal',200,5],['School board member',200,5],['Chairman of the board',2500,['Intelligence',10]]]},
{n:'Hockey player',half:[1,2],pay:0,sk:{Athleticism:5},own:'hockey sticks',note:'Prize money every 3 days',at:['parkp'],path:[['Pro',0,['Athleticism',10]],['Legend',0,['Athleticism',16]]]},
{n:'Skate park athlete',pay:0,sk:{Athleticism:5},own:'a board or bike',note:'$10,000 contest every 5 days',at:['skate'],path:[['Regular',0,['Athleticism',7]],['Pro',0,['Athleticism',10]],['Legend',0,['Athleticism',16]]]},
{n:'Car wash crew',pay:80,at:['wash'],easy:1,x:1,path:[['Shift leader',80,4],['Detail expert',150,5],['Car wash manager',300,6]]},
{n:'Dojo helper',pay:70,at:['dojo'],x:1,path:[['Junior instructor',150,['Fighting',4]],['Instructor',350,['Fighting',7]],['Dojo master',900,['Fighting',11]]]},
{n:'Bartender',pay:110,sk:{Social:2},note:'You hear rumors. One free stock tip a week',at:['bar'],x:1,path:[['Head bartender',150,5],['Bar manager',300,6],['Part owner',700,10]]},
{n:'Market stall seller',pay:70,at:['market'],easy:1,x:1,path:[['Stall leader',80,4],['Food buyer',200,5],['Market manager',400,7]]},
{n:'Lifeguard',pay:120,sk:{Athleticism:3},at:['anton','dog'],x:1,path:[['Head lifeguard',200,5],['Rescue boat driver',400,6],['Beach chief',700,8]]},
{n:'Bookstore clerk',pay:80,sk:{Intelligence:1},note:'Read for free: Intelligence goes up 1 every 6 days',at:['books'],x:1,path:[['Book buyer',150,5],['Store manager',350,7],['Publisher',1200,12]]},
{n:'Cinema usher',pay:80,at:['cinema'],easy:1,x:1,path:[['Projector operator',120,5],['Cinema manager',400,7],['Movie producer',2500,['Social',9]]]},
{n:'Florist',pay:90,sk:{Farming:1},at:['flower'],x:1,path:[['Wedding florist',250,5],['Flower shop manager',400,7]]},
{n:'Gun shop clerk',pay:120,rec:1,sk:{Aiming:2},at:['gun'],x:1,path:[['Range trainer',250,['Aiming',5]],['Weapons buyer',600,6],['Store manager',700,8]]},
{n:'Fishing boat crew',pay:130,sk:{Hardworking:2},note:'1 free food point a day',at:['anton'],x:1,path:[['First mate',200,5],['Captain',800,8]]},
{n:'Tower intern',pay:90,sk:{Intelligence:3},at:['tower','dm'],x:1,path:[['Junior engineer',400,['Technology',5]],['Lab lead',1500,['Technology',8]],['Head of research',4000,['Technology',12]]]},
{n:'City inspector',pay:160,rec:1,sk:{Debate:3},at:['hall'],x:1,path:[['Senior inspector',300,6],['Department head',800,8],['Deputy mayor',2500,12]]},
{n:'Lookout for the hideout',pay:0,crim:1,note:'$300 on nights when there is a job. 1 in 6 chance of a wanted star',at:['castle'],x:1,path:[['Runner',300,4],['Fence',900,['Criminalism',2]],['Right hand',2500,['Criminalism',4]]]}];
const HOW = {Hardworking:'Work through the night',Social:'Spend time at a social place',Debate:'Study at the library','Money managing':'Invest in a new stock, or make over $500 on stocks',Fighting:'Train at the dojo',Aiming:'Practice at the shooting range',Technology:'Work with computers',Intelligence:'Study at the library',Athleticism:'Do something active',Photography:'Take 5 photos',Pet:'Work with your pet',Organization:'Clean up an area of the city',Cooking:'Cook something',Medical:'Study at the library',Acting:'Practice dancing',Farming:'Work at the farm',Flying:'Study at the library'};
// Vehicles: name, price, color (empty = more than one of them), speed in tables a minute, gas a day
const VEH = [["Skateboard",100,"",1.0,0],["Business van",35000,"",2.0,150],["Broken car",550,"",0.5,50],["Motorcycle",1100,"",2.0,50],["Advanced Motorcycle",1500,"",2.5,50],["E-Bike",650,"",1.0,0],["Bike",300,"",0.75,0],["Moped",750,"",1.0,50],["ATV",1500,"",2.0,50],["Tiny ATV",200,"Red",0.75,50],["Go Kart",500,"Green",0.75,50],["Small Taxi",15000,"Yellow",3.0,150],["Large Taxi",25000,"Yellow",5.0,150],["Small Helicopter",115000,"",18.0,1100],["Medium Helicopter",150000,"",25.0,1500],["Large Helicopter",250000,"",40.0,2000],["Plane",1100000,"White/Grey",250.0,5000],["Avengers Helicopter",300000,"Dark Blue",35.0,0],["Avengers Car",75000,"Dark Blue",4.0,0],["Tow truck",35000,"Blue",2.0,50],["Truck with Crane",115000,"Orange/White",3.0,50],["Family Van",30000,"Blue",2.0,100],["Small Monster Truck",25000,"Green/Black",2.0,50],["School bus",50000,"Yellow",2.0,50],["E-Car",100000,"White/Blue/Black",2.5,0],["Limousine",75000,"Black",3.0,50],["Sponsor car",25000,"White/Orange/Blue",1.0,50],["Semi",50000,"Blue/Grey/White",1.0,150],["Box Truck",50000,"White/Black",2.0,150],["Small convertible",15000,"Yellow",1.0,50],["Large Convertible",35000,"Red",2.0,50],["Racing Truck",35000,"Black/Red/Grey",2.0,100],["Boat Car",12000,"Black",1.0,50],["Canoe",750,"Red",0,0],["Kayak",650,"",0,0],["Boat",500,"Brown or Black",0,0],["Jet Ski",1100,"Red",0,250],["Paddle Board",150,"",0,0],["Farm tractor",75000,"Green/Black",2.0,150],["Armored Semi",65000,"Grey/Orange",2.0,200],["Small Trailer",40000,"White/Green",0,0],["Large Trailer",85000,"White/Grey",0,0],["F-1 Race car",50000,"Yellow/Black",5.0,100],["Convertible 2",35000,"Yellow",2.0,100],["Jungle safari armored car",120000,"Yellow/Black",2.0,250],["Old looking Car",35000,"Tan",2.0,50],["Huge Monster truck",120000,"Blue/Orange",3.0,150],["Nice SUV",35000,"Black/Grey",2.0,50],["Exotic car #1",130000,"Grey/Orange",5.0,150],["Exotic car #2",145000,"Blue/Black",5.0,150],["Exotic convertible",125000,"Blue",5.0,150],["Mystery Machine",35000,"Blue/Green",1.0,50],["Old jeep",20000,"Tan",2.0,50],["Ugly SUV",15000,"Orange/Black/Gray",2.0,50],["Transformers Semi",15000,"Red/Black",2.0,100],["Nice Truck",30000,"Red",2.0,100],["Cargo truck",25000,"Green/Black",1.0,50],["“EXTREME” Race car",50000,"Yellow/Black",2.0,50],["Octan Race car",40000,"Green/White/Red",2.0,50],["Tiny enclosed car",5000,"Blue",2.0,50],["Hydra Tank",55000,"Green",2.0,250],["Techy race car",35000,"Blue/Black",2.0,0],["Broken ATV",500,"Black/Grey",1.0,50],["Life Raft",200,"Yellow",0,0],["Giant Boat",750000,"Red/White",0,500],["Water rider",1200,"Yellow/Gray",0,0]];
const PETS = [['Dog',1000,50],['Cat',1000,50],['Fish and tank',3000,50],['Bird',4000,50],['Snake',5000,50],['Crab',300,50],['Spider',50,50],['Scorpion',150,50],['Goat',5000,50],['Chicken',150,25],['Horse with saddle',3000,150],['Sven',15000,150],['Cow',15000,250],['Pig (Minecraft)',5000,250],['Pig (regular)',7000,250],['Bear',10000,350],['Robot (chef)',35000,50],['Robot',25000,50],['Raptor',35000,750],['Shark',50000,500],['Megalodon',150000,1250],['T-rex',150000,1750],['Indoraptor',220000,2750]];
// Rent page: % of the normal rent, then sixths for: yes, nothing or meet in the middle, lose a renter or offended
const RENT = [[50,6,0,0],[75,5,1,0],[90,5,1,0],[100,4,2,0],[110,4,1,1],[125,3,1,2],[150,3,0,3],[175,2,1,3],[180,2,0,4],[200,0,0,6]];
const HELP = {
bank:['Bank','Your phone knows what is in the bank. It never knows your cash. Cash is the real gems and coins in front of you.\n\nTo put cash in or take it out, your minifigure has to be standing at the bank. Your phone also pays by card, and the police can read your card history. Cash leaves no trail.\n\nIf a deposit looks strange, the bank freezes your account. Cash you took out of the bank earlier can be explained. Anything else can end in a fraud charge.\n\nMiss a loan payment and you get 3 days to catch up, once. After that the bank takes the company you promised, or your money and your things. Going below zero costs 5% a day.'],
inbox:['Inbox','Bosses, banks, rivals and lawyers write to you here. Some messages need an answer. Some of them add a new app.'],
map:['Map','Pick a part of the city, then a building. Put your minifigure there and your phone shows what you can do. Each place sells different food and has different security. Red choices are crimes.'],
store:['App Store','Every app and what it takes to get it. When you meet the requirement, tap Get and it snaps onto your home screen.\n\nHold down an app on your home screen to move things around. Drop one app on another to make a folder.'],
jobs:['Jobs','New jobs are listed every morning. To apply, roll a real die. Anything except a 6 gets you in if you meet the requirements.\n\nYou can also walk into any place and ask for work, even if nothing is listed. That is harder: you need a 1, 2 or 3.\n\nTap Work to go to your job. A half-day job takes 2:15 of the day and an all-day job takes 4:30, and you get the full pay either way. Promotions usually take all day. If you play alone, the clock skips to the end of your shift. Get there with enough time left for all of it and your boss likes you more. Come late and they like you less. Don’t come at all and you lose that day’s pay too.\n\nEvery job has a boss. Being good at the job and showing up makes them like you, and then raises, promotions and days off are easier to get. If they stop liking you, they can fire you.\n\nSalesmen get a customer every day. What they say first tells you what they care about. Give answers that fit them, then roll. Debate and good answers make it easier, and you keep part of the price.'],
freelance:['Freelance','Put an ad on the news board, then roll once a day to see if somebody hires you. A freelance job takes all day, so you need 4:30 left on the clock to start one. If you play alone, the clock skips to the end of it.\n\nBig jobs take several days: construction and landscaping 2, architecture 3, and hacking 1 to 6. You go back each day, and you get paid when it’s finished. Your ad is free while you’re on one.\n\nSome work is for a group, like a dance class, so you can have several customers at once. You can also hire up to 3 people for the day, and they do more jobs while you do yours.\n\nEach kind of work needs its own skill, and most need experience from a real job first. Your experience stays with you when you quit. When you are ready, turn it into a company.'],
garage:['Garage','Buy or rent vehicles, pick the one you drive, and get a car ready for a getaway. A car with no plate can be found overnight, so put it back, hide the car or get rid of it.'],
market:['Market','News about stocks and businesses, and what you could start with your skills. Tips come from people who are sometimes wrong.'],
pets:['Pets','Pets cost food every day. You can rent them out if you own a rental company.'],
scanner:['Scanner','A scanner tells you about crimes happening at night. Move your minifigure there and you can stop them. It’s a real fight, so bring something.'],
empire:['Empire','All your companies on one screen. Whoever runs a company gets 20% of its profit each day. Hire a CEO and that’s them. They make every choice and keep things steady. The rest of the profit stays in the company until it pays a dividend.'],
news:['Daily Bugle','What happened in the city, when the election is, and who is advertising.'],
me:['Me','You need 1 food point a day. Eat the same food 3 times in a row and you get sick. On Nightmare, leftovers go bad after 2 days. Tap a skill to see how to raise it.'],
stocks:['Stocks','Prices move every morning. Buy enough of a company and they offer you the CEO job. Then you run it, and you get a CEO salary, and your share of every dividend. Buying a lot at once pushes the price up.'],
property:['Property','Rent a place from somebody: a home by the floor, a hotel room, a small stand, a spot inside another business, or the shooting range. Longer stays cost less a day. Take the posted price, or talk to the owner.\n\nWhen you talk, offers go back and forth. If you push hard you roll a die, and you only get one push. People who like you give you better deals, but they’ll never tell you how much they like you.\n\nBuildings you own: put up an ad, choose a price and roll once a day to find a renter. Every building has one choice to make each day, unless a property manager runs it. You can ask renters for more every 5 days.\n\nYou can sell after 3 days. Roll once a day for a buyer.'],
business:['Business','Start as many companies as you like. Each one gives you one or two big choices a day, plus one for every worker, product or program until you hire a manager.\n\nTo hire people, put an ad in the paper, talk to whoever applies and agree on their pay. Some are special and some are hiding something. A hiring manager does it all for you, but everybody they find is average.\n\nIn a service company, a trained team pays off twice: people pay more for it, and more of them come.\n\nWith 5 workers, two more things open up. You can put your workers in teams, each with a lead who teaches them, keeps them happy and takes care of the small things. And you can hire a sales manager, who hires salespeople to find you more customers. You don’t need either one.\n\nIn a factory, the Sales page has your ads and lets you pick who can buy each product, or nobody. Show something to big buyers and they want it more, so your contracts get better. But if you show something you don’t sell or patent, a rival may copy it. With 5 workers you can hire a sales manager and make sales teams. Each team sells to the public, finds contracts or puts on demonstrations. Debate is the skill that makes a salesperson good.\n\nNobody can see exactly how popular they are. Watch your market share, what sells and what people say. If you go quiet, people forget you. In a service company, ads and everything else that brings in customers are in Sales.\n\nA new company is only worth what’s in it. To sell it, it needs 5 days of business. You can also close it, or go bankrupt if it owes too much, but then you can never start another one.\n\nAn investment firm raises money from people. Use it for anything: buildings, your other companies, a bet. They only want it back on the day you promised, plus what you promised on top, and you keep the rest. If you’re late, you lose reputation every day, and in the end they take you to court.\n\nProfit stays in the company. To get money out, whoever runs it pays a dividend: pick how much, and every owner gets their part. You can also have part of each day’s profit go out by itself.\n\nSome factories have a page of their own. Clothes follow styles, building supplies bid on city projects, jewelry has a vault, robots can work in your other companies, and space companies launch rockets.'],
burner:['Burner','Stolen money is hot for 3 days. The morning after a crime, police may check your card for gear you bought. The Stolen page shows what you took. Sell it at the hideout for about half, or hide it somewhere safer.\n\nPolice need a warrant to search your home. They get one if you have 4 stars, or if something ties you to the crime: officers who saw you, video, fingerprints, your plate, gear on your card, or a crew member who talks. A witness or footprints aren’t enough. If you rent, whoever has the key could find what’s under your bed.\n\nGear you bought by card leaves a record. Tap it under Your gear to get rid of it, and the record is gone in 3 days. Or pay a hacker at the hideout $2,000 to erase all of it. If that fails, you get a wanted star.'],
party:['Party','The mode changes the whole game. You can switch it any time.'],
court:['Courtroom','Each piece of evidence adds sixths to the accuser’s chance. After 2 days in court you roll a real die to decide it. If you don’t show up, you get one more day, and then the judge decides without you. An advanced lawyer doubles your side’s chances.']};
