'use strict';
/* Version 4 data: people, powers, villains, super teams, families, the side business, city businesses and goals.
   Power names and classes come from the Astra Corps doc. Strengths, weaknesses and all numbers here are new. */
APPS.push(
{id:'connect',ic:'party',n:'Connections',c:'#b8326a',req:'Comes with your phone',ok:()=>true,d:'Everybody you’ve met. Friends, enemies, dates, and what they think of you.'},
{id:'team',ic:'shield',n:'Super Team',c:'#6b1fa8',req:'Heroes on, and $100,000 in the bank',ok:s=>s.heroes&&s.bank>=100000,d:'Start your own team of powered people. Pay for a base, recruit, train, and send them on jobs, good or bad.'});
Object.assign(APPS.find(a=>a.id==='astra'),{n:'Hero',req:'Get powers, or wear a suit. Heroes must be turned on.',ok:s=>s.heroes&&!!(s.power||s.suit||s.ss),d:'Your powers, alerts, your archenemy, and what the city thinks of you.'});
Object.assign(APPS.find(a=>a.id==='health'),{ok:s=>s.hp<100||s.sick,d:'How hurt you are and what it costs to heal.'});
Object.assign(APPS.find(a=>a.id==='family'),{ok:s=>!!s.spouse});
Object.assign(HELP,{
connect:['Connections','People move around the city every day. When your minifigure is where they are, you can talk to them. A smile means they like you, and a frown means they don’t. People who like you are easier to talk to and to make deals with.\n\nEach person has their own sense of right and wrong, and you learn it by spending time with them.\n\nTake a picture of any minifigure and use it for a person, so you know who’s who on the table. Photos stay on this phone.'],
team:['Super Team','A team needs a base, money every day, and people. Some members only do good, some will do anything for the right price. The public watches everything you do.\n\nPay people with low morals to do good work and they will. You can switch them to bad work any day.\n\nYou can also put up an ad for regular people with guns. They cost less than heroes, but they can die in a fight.'],
astra:['Hero','Alerts come in, mostly at night. Move your minifigure there to answer one.\n\nEvery power is great against one kind of power and weak against another. Check before you fight. The strongest powers hurt you every time you use them.'],
health:['Hospital','A normal person has 100 health and a powered person has 200. Rest heals a little every night. Doctors are faster. At 0 you’re knocked out, and it can kill you.'],
family:['Family','If you die, you carry on as one of your children. They keep your buildings and half of your money.']});
Object.assign(G,{cam:'<path d="M8 4h8l1.500 3H22v13H2V7h4.500zM12 9a4.500 4.500 0 1 0 0 9 4.500 4.500 0 0 0 0-9zm0 2.200a2.300 2.300 0 1 1 0 4.600 2.300 2.300 0 0 1 0-4.600z" fill-rule="evenodd"/>'});

/* Kinds of power. Each power also names the kind it beats and the kind that beats it. */
const KIND = {B:'Strength',V:'Speed',M:'Mind',E:'Energy',H:'Stealth',N:'Nature',T:'Time and space',X:'Technology'};
const KCOL = {B:'#a33b12',V:'#0a6f8f',M:'#6b1fa8',E:'#c65a00',H:'#3b3f45',N:'#1d7a41',T:'#123a8c',X:'#5d6067'};
// [name, what it does, kind, great against, weak against]
const POW = {
C:[['Enhanced Agility','50% faster and more flexible','V','E','M'],['Minor Telekinesis','Moves things up to 10 pounds','M','V','B'],['Superhuman Endurance','Never gets tired','B','N','M'],['Night Vision','Sees in the dark','H','H','E'],['Accelerated Healing','Cuts and bruises close in hours','B','V','E'],['Enhanced Strength','Lifts twice your weight','B','X','V'],['Wall Climbing','Climbs anything','V','B','N'],['Minor Pyrokinesis','Small flames','E','N','T'],['Electric Touch','Shocks for 2 or 3 seconds','E','X','N'],['Increased Reflexes','Reacts 25% faster','V','H','M'],['Psychic Sense','Feels who is nearby','M','H','X'],['Immortality','Grows back from almost anything','B','B','T'],['Flight','Flies up to 312 MPH','V','B','N'],['Illusion Creation','Shows people things that aren’t there','H','B','X'],['Enhanced Vision','Sees for miles','X','H','E'],['Echolocation','Sees with sound','N','H','E'],['Heat Resistance','Walks through fire','B','E','N'],['Wind Manipulation','Pushes gusts of wind','N','V','B']],
B:[['Telekinesis','Moves things up to 100 pounds','M','B','V'],['Elemental Manipulation','Controls fire, water, earth or air','N','E','T'],['Minor Time Manipulation','Slows time for 5 seconds','T','V','M'],['Shapeshifting','Looks like anyone','H','M','N'],['Energy Absorption','Drinks up blasts and throws them back','E','E','B'],['Superhuman Speed','Runs 50 MPH','V','M','T'],['Healing Touch','Heals wounds','N','B','H'],['Electromagnetic Fields','Shuts down electronics','E','X','B'],['Teleportation','Jumps 100 feet','T','B','M'],['Flight','Flies up to 1,200 MPH','V','N','E'],['Immortality','Comes back from a few cells','B','H','T'],['Intangibility','Walks through walls','H','B','E'],['Mind Reading','Hears what you’re about to do','M','V','X'],['Greater Strength','Lifts five times your weight','B','X','M'],['Invisibility','Disappears','H','M','N'],['Sound Manipulation','Silence, or a wall of noise','N','M','V'],['Gravity Manipulation','Makes things heavy or light','T','V','E'],['Animal Communication','Asks animals for help','N','H','X']],
A:[['Full Telekinesis','Moves anything, any size','M','B','H'],['Time Travel','Goes back up to 30 minutes','T','E','M'],['Weather Control','Storms, on command','N','X','T'],['Mind Control','Controls one person','M','B','X'],['Flight','Flies faster than 1,300 MPH','V','X','N'],['Immortality','Comes back from one cell','B','E','T'],['Energy Constructs','Makes swords and shields of light','E','H','N'],['Regeneration','Regrows bones and skin','B','N','E'],['Precognition','Sees seconds ahead','M','V','T']],
S:[['Reality Warping','Rewrites the rules around you','T','B','M'],['Time Stop','Freezes time for 30 seconds','T','V','N'],['Limited Omnipotence','Anything, for a moment','E','N','T'],['Space Manipulation','Opens holes in space','T','X','E'],['Absolute Mind Control','Controls a whole crowd','M','H','X']]};
const ABIL = {D:2,C:4,B:6,A:8,S:10}, SCOST = {C:0,B:0,A:4,S:10};
const WEAPONS = {'Stun blaster':[800,1,'Knocks people out without killing them'],'Compact pistol':[3000,2,'Class C. Loud'],'Astra Blade':[25000,3,'Class C. Graphene edge'],'Viper Sniper Rifle':[500000,4,'Class B. You need Astra Corps or the families'],'Quantum Disruptor':[50000000,6,'Class A. Takes things apart']};
const CAMPS = [['Tactical Combat','Tactics +2',{tac:2}],['Strength and Conditioning','Strength +1, 10% more health',{str:1,hp:.1}],['Stealth and Agility','Speed +1. +3 when you attack at night',{spd:1,night:3}],['Marksmanship','Your strikes never roll below a 3',{aim:1}],['Mental Focus','Mind powers do half damage to you',{mind:1}],['Enhanced Reflexes','Speed +1, tactics +1',{spd:1,tac:1}]];
const ENV = [['A clear night','Nothing changes',{}],['Pouring rain','Energy powers hit softer',{E:.75}],['A rooftop','Speed powers hit harder',{V:1.2}],['Narrow alley','Strength powers hit harder',{B:1.2}],['The park','Nature powers hit harder',{N:1.25}],['Lots of electronics','Technology hits harder',{X:1.2}],['Total darkness','Stealth powers hit harder',{H:1.25}]];
// Everyday trouble, then villains: [name, power rating, kind, power, great, weak, reward, morals]
const THUGS = [['A mugger',4,'','A knife','',''],['Two-bit thug',6,'','Stolen tech','',''],['A masked robber',5,'','A crowbar','',''],['A drunk with a chair',3,'','A chair','',''],['A gang enforcer',7,'','Brass knuckles','','']];
const VILL = [['The Pyro',9,'E','Pyrokinesis','N','T',10000],['Shadow Thief',12,'H','Invisibility','M','E',25000],['Quakefist',13,'B','Greater Strength','X','M',30000],['Doctor Volt',16,'E','Electromagnetic Fields','X','B',40000],['Windshear',15,'N','Weather Control','X','T',40000],['The Puppeteer',20,'M','Mind Control','B','X',75000],['Chronos',24,'T','Time Stop','V','N',150000]];
// More of them, so names don't run out. Same columns as above.
const VILL2 = [['Cinder Jack',9,'E','Small flames','N','T',10000],['Mudslide',10,'N','Moves earth','E','V',15000],['The Locksmith',10,'H','Walks through walls','M','E',15000],['Hairpin',10,'V','Quick turns','H','N',15000],['Brickjaw',11,'B','Hard as stone','X','M',20000],['Static Sally',11,'E','Lightning','X','B',20000],['The Heckler',11,'M','Gets in your head','V','X',20000],['Rivet',12,'X','Homemade robots','B','E',25000],['Moth King',12,'N','A cloud of moths','H','E',25000],['Blackout',13,'H','Total darkness','M','E',30000],['Redline',13,'V','Superhuman Speed','M','B',30000],['Granite Gus',14,'B','Greater Strength','X','M',35000],['The Tinkerer’s Son',14,'X','Drone swarm','B','E',35000],['Frostbite',14,'N','Freezes everything','E','T',35000],['Lady Lullaby',15,'M','Puts you to sleep','B','X',40000],['Overcharge',15,'E','Energy Absorption','E','B',40000],['Second Hand',16,'T','Slows time','V','M',45000],['The Landlord',16,'B','Grows with every building','X','V',45000],['Mirrormask',17,'H','Shapeshifting','M','N',50000],['Slipstream',17,'V','Faster than sound','X','N',50000],['Deadbolt',18,'X','Armored suit','B','E',60000],['Tidebreaker',18,'N','Controls the river','E','T',60000],['The Hypnotist',19,'M','Mind Control','B','X',70000],['Furnace',19,'E','Burns white hot','N','T',70000],['Colossa',20,'B','Tall as the bank','E','T',75000],['Yesterday',21,'T','Goes back and tries again','E','M',90000],['The Architect',22,'T','Bends rooms','X','E',110000],['Queen Nobody',23,'H','You forget her as you look','M','E',130000],['The Last Word',24,'M','Controls a whole crowd','H','X',150000]];
const VNAMES = ['Mister Hollow','The Auditor','Black Orchid','Saint Vengeance','The Quiet Man','Hexa','Doctor Regret','The Ninth Brick','Madame Midnight','Cold Harbor','The Reckoning','Lady Ruin','The Collector','Grim Baron','Nightglass','The Undertow','Red Static','The Broken King'];
const PLANS = ['poison the water tower','take over the Daily Bugle’s signal','steal the power core under Avengers Tower','turn the dinosaurs loose','bring down the bank’s whole system','raise an army under the castle'];

/* People you can meet */
const FN = ['Nadia','Theo','Ruby','Marcus','Ingrid','Leo','Zara','Hugo','Penny','Silas','Tess','Arlo','Juno','Victor','Maya','Dominic','Hazel','Kai','Opal','Jasper','Rosa','Emmett','Vera','Cyrus','Lena','Milo','Stella','Bruno','Amara','Quentin'];
const LN = ['Frost','Bell','Castillo','Reed','Vance','Okafor','Lindqvist','Marsh','Doyle','Park','Santos','Whitaker','Novak','Hart','Brooks','Ferro','Quill','Stone','Ames','Rivera'];
const PJOB = [['Mechanic','Hardworking'],['Nurse','Medical'],['Reporter','Social'],['Programmer','Technology'],['Bartender','Social'],['Chemistry teacher','Intelligence'],['Karate teacher','Fighting'],['Off-duty cop','Aiming'],['Baker','Cooking'],['Lawyer','Debate'],['Zookeeper','Pet'],['Stunt double','Athleticism'],['Accountant','Money managing'],['Pilot','Flying'],['Actor','Acting'],['Photographer','Photography'],['Farmer','Farming'],['Out of work','Hardworking']];
const LIKES = ['old movies','motorcycles','fishing at dawn','loud music','chess','street food','dinosaurs','card games','gardening','ghost stories','fast cars','quiet mornings'];
// What people say that gives away their morals: [high, middle, low]
const TELLS = [['“I found a wallet once. Took me all day to find the owner.”','“I found a wallet once. I kept half. Felt fair.”','“I found a wallet once. Best day of my year.”'],['“Somebody has to look out for people here.”','“I mind my own business.”','“People get what they deserve.”'],['“My boss asked me to lie. I quit.”','“My boss asked me to lie. It was a small one.”','“I lie for a living, basically.”'],['“I volunteer at the hospital on Sundays.”','“I give when I can afford it.”','“Charity is for suckers.”']];
/* Big choices between two friends. $ is the first person, # the second. Options: [label, first trust, second trust, my morals, money] */
const RIFTS = [
['$ caught # stealing from the register at work and wants you to back them up.',[['Back $ up',14,-22,3,0],['Cover for #',-20,16,-5,0],['Pay it back quietly',4,8,1,-1500]]],
['$ and # both want to run your next company.',[['Pick $',16,-14,0,0],['Pick #',-14,16,0,0],['Tell them neither',-5,-5,0,0]]],
['# is seeing the person $ is still in love with.',[['Tell $ the truth',10,-20,2,0],['Keep #’s secret',-4,14,-2,0],['Stay out of it',-6,-6,0,0]]],
['$ owes # $5,000 and can’t pay.',[['Pay it for $',18,12,3,-5000],['Tell $ to pay up',-14,8,0,0],['Stay out of it',-4,-8,0,0]]],
['$ saw # sell something illegal and wants to call the police.',[['Let $ call',8,-30,4,0],['Talk $ out of it',-10,16,-4,0]]],
['# crashed $’s car and says it wasn’t them.',[['Believe $',12,-12,0,0],['Believe #',-14,10,0,0],['Buy $ a new one',20,4,2,-15000]]],
['Both of them are hanging off the same broken scaffold. You can reach one.',[['Grab $',30,-35,0,0],['Grab #',-35,30,0,0]]]];
const ASKS = [
['Can I borrow some money?','I’m short on rent. $1,000 would save me.',[['Send $1,000','frask|$|lend'],['I can’t','frask|$|no']]],
['Are you hiring?','I just got let go. I’d work hard for you.',[['Find you something','frask|$|job'],['Not right now','frask|$|no']]],
['Do you want to grab dinner?','City Pizza, my treat.',[['I’ll be there','frask|$|eat'],['Too busy','frask|$|no']]],
['Can you keep a secret?','I did something, and somebody might come asking about it. If they do, I was with you.',[['You were with me','frask|$|alibi'],['I won’t lie for you','frask|$|honest']]]];

/* Super teams */
const BASES = [['Rented garage',60000,1000,3,'Three beds and a broken TV'],['Old warehouse',400000,4000,5,'A training room and a small lab'],['Skyscraper floor',3000000,20000,8,'A landing pad, medical bay and a meeting table'],['Your own tower',25000000,90000,12,'Everybody in the city can see it']];
const TADS = {poster:['Posters and flyers',800,.6],tv:['News van stories',4000,1.6],movie:['A movie about the team',60000,5]};
// [name, how hard, pay, love, danger, who has to be okay with it (morals wanted: + needs good people to be comfortable, - bad), what it does]
const TASKS = {
patrol:{n:'Patrol the city',d:8,g:1,pay:1500,love:3,t:'A quiet night keeps people safe.'},
rescue:{n:'Rescue people from a fire',d:12,g:1,pay:3000,love:6,t:'The Fire Station asked for help.'},
hunt:{n:'Hunt down a villain',d:18,g:1,pay:25000,love:8,danger:-.8,t:'Lowers the danger in the city.'},
charity:{n:'Visit the hospital',d:0,g:1,pay:-2000,love:4,t:'Costs $2,000. Everybody loves it.'},
guard:{n:'Guard a rich client',d:10,g:0,pay:20000,love:0,t:'Boring, but it pays.'},
suitad:{n:'Show off your suits',d:4,g:0,pay:0,love:-1,suit:1,t:'Makes your suits sell faster for 5 days.'},
armsad:{n:'Show off your weapons',d:4,g:0,pay:0,love:-3,arms:1,t:'Brings a military buyer to your company.'},
famw:{n:'Do a job for the Morettis',d:12,g:-1,pay:40000,love:-6,fam:'w',t:'West side standing goes up.'},
fame:{n:'Do a job for the Valentines',d:12,g:-1,pay:40000,love:-6,fam:'e',t:'East side standing goes up.'},
ship:{n:'Protect your shipments',d:14,g:-1,pay:0,love:-4,lab:1,t:'Your dealers don’t get robbed tomorrow, and your territory grows.'},
rob:{n:'Rob an armored truck',d:16,g:-1,pay:150000,love:-12,dirty:1,danger:.4,t:'The money comes in dirty.'},
scare:{n:'Scare off a business rival',d:9,g:-1,pay:0,love:-7,rival:1,t:'Your biggest rival gets much weaker.'}};

/* The two families */
const FAM = {w:{n:'The Morettis',s:'west side',boss:'Don Moretti',areas:['main','market','center','farm']},e:{n:'The Valentines',s:'east side',boss:'Mama Valentine',areas:['dunder','mall','police','beach','park','jungle']}};
const RANK = [['Associate',40,10],['Soldier',30,10],['Caporegime',20,10],['Underboss',10,10],['Godfather',0,0]];
const FAVOR = [
['Drive a box across town','“Don’t open it. Don’t speed.”','Flying',3,2500,8,-2],
['Collect a debt','“He owes us. Be convincing.”','Debate',4,4000,10,-4],
['Stand guard at a meeting','“Look mean.”','Fighting',3,3000,9,-2],
['Fix the numbers','“Our accountant took a long trip.”','Money managing',4,6000,12,-3],
['Make a witness forget','“He saw too much.”','Social',5,9000,16,-9],
['Take out a rival’s truck','“Make it loud.”','Aiming',5,12000,18,-8]];

/* The side business. Everything here is made up. [name, dollars a case, chemistry needed, cut the families want, nickname] */
const PROD = [['Glow',140,0,20,'Cheap and everywhere'],['Cloud',340,4,20,'The weekend crowd likes it'],['Ember',800,7,25,'Hard to make, easy to sell'],['Blue Star',1900,10,50,'The best there is. Everyone will want a piece']];
const SITE = [['A camper in the jungle',8000,14,0,'Small, and it moves'],['Under a business you own',75000,60,1,'Nobody hears it over the machines'],['The big lab',1200000,260,2,'Spotless, hidden, and it never stops']];
const SUPS = [['Buy it in small bits around town','Cheap. People notice',.16,1.6],['Order from the black market','Costs more. Quieter',.27,1],['Order through your own company','The quietest. You need a factory',.2,.55]];
const LABQ = [
['Your partner wants an equal split.',[['Give it',{cut:10,ptr:18}],['Remind them who’s in charge',{ptr:-20}],['Promise it later',{ptr:-4,L:[.5,{ptr:-22},'Your partner brought up that promise again. Loudly.']}]]],
['A batch came out wrong. It’s the wrong color.',[['Throw it out',{st:-.5}],['Sell it anyway',{pur:-6,heat:3}]]],
['A dealer says he was robbed and lost everything.',[['Believe him',{dirt:-2000,dl:6}],['Make an example of him',{dl:-10,mor:-6,heat:4}],['Fire him',{fire:1}]]],
['Somebody left a hat with the detective’s name on it outside the lab.',[['Move everything tonight',{f:-6000,heat:-12}],['Keep working',{heat:9}]]],
['A supply truck will be empty of guards for one hour.',[['Take it',{heat:7,st:.9,mor:-3}],['Leave it alone',{}]]],
['Your neighbor smells something.',[['Bring them cookies and a story',{f:-200,heat:-3}],['Pay them to move',{f:-9000,heat:-7}],['Ignore them',{heat:6}]]],
['Another cook is selling a copy with your name on it.',[['Buy them out',{f:-15000,terr:4}],['Scare them off',{terr:6,mor:-5,heat:5}],['Make yours better',{pur:4,f:-4000}]]],
['The detective sat down next to you at the bar and bought you a hot dog.',[['Stay calm and chat',{skill:'Acting',ok:{heat:-8},no:{heat:9}}],['Leave quickly',{heat:4}]]],
['Your partner’s family is asking where the money comes from.',[['Buy a cover story, $5,000',{f:-5000,ptr:10,heat:-3}],['That’s their problem',{ptr:-14}]]],
['A dealer wants to sell near the school.',[['Never',{dl:-3,mor:4}],['Look the other way',{terr:3,mor:-12,heat:9}]]]];

/* Businesses you can walk into and make an offer on. b = building. cash = how much of its sales is cash. */
const OWNER = {retire:['Wants to retire',1.02,'“My knees hurt. I’m listening.”'],proud:['Built it from nothing',1.4,'“I built this place with my own hands.”'],greedy:['Loves money',1.55,'“Everything has a price. Mine is high.”'],broke:['Behind on bills',.85,'“Business is... fine. It’s fine. How much?”'],family:['Family business',1.25,'“My mother started this place. Would you keep our people?”']};
const PRIV = [
{b:'wash',n:'The Car Wash',o:'Bogdan Ilic',w:'greedy',k:'Car wash',p:2600,cash:.95,it:['Basic wash','Full detail','Wax and shine']},
{b:'bar',n:'The Bar',o:'Sal Brewer',w:'proud',k:'Bar and grill',p:2100,cash:.8,it:['Hot dogs','Pizza','Root beer']},
{b:'market',n:'The Market',o:'Flora Greene',w:'family',k:'Farmers market',p:1500,cash:.9,it:['Apples','Bananas','Carrots']},
{b:'pizza',n:'The Pizza Stand',o:'Tony Pepper',w:'broke',k:'Food stand',p:700,cash:.95,it:['Slices','Whole pies']},
{b:'dog',n:'Beach Hot Dogs',o:'Walt Frank',w:'retire',k:'Food stand',p:650,cash:.95,it:['Hot dogs','Lemonade']},
{b:'parkp',n:'Mr. Chill Ice Cream',o:'Mr. Chill',w:'proud',k:'Ice cream',p:900,cash:.9,it:['Cones','Tubs','Ice pops']},
{b:'bakery',n:'The Bakery',o:'Greta Loaf',w:'family',k:'Bakery',p:1700,cash:.6,it:['Bread','Pretzels','Croissants']},
{b:'flower',n:'The Flower Shop',o:'Iris Bloom',w:'retire',k:'Flower shop',p:1100,cash:.5,it:['Bouquets','Weddings']},
{b:'books',n:'The Book Store',o:'Edgar Page',w:'broke',k:'Book store',p:1200,cash:.4,it:['New books','Rare books']},
{b:'cinema',n:'Palace Cinema',o:'Roxy Lights',w:'broke',k:'Movie theater',p:3400,cash:.6,it:['Tickets','Popcorn','Private shows']},
{b:'skate',n:'The Skate Arcade',o:'Ollie Grind',w:'broke',k:'Arcade',p:1300,cash:1,it:['Tokens','Board rentals']},
{b:'dojo',n:'The Dojo',o:'Sensei Oda',w:'proud',k:'Karate school',p:1000,cash:.5,it:['Kids class','Black belt class']},
{b:'gun',n:'The Gun Shop',o:'Hank Barrow',w:'greedy',k:'Gun shop',p:4200,cash:.3,it:['Pistols','Range time','Repairs']},
{b:'anton',n:'Anton’s Bait Shop',o:'Anton',w:'proud',k:'Bait and seafood',p:1600,cash:.7,it:['Bait','Fresh fish','Boat trips']},
{b:'tech',n:'The Tech Shop',o:'Pixel Wu',w:'greedy',k:'Electronics store',p:3000,cash:.25,it:['Phones','Repairs','Games']},
{b:'hotel',n:'Boutique Hotel',o:'Madame Colette',w:'family',k:'Hotel',p:6500,cash:.35,it:['Rooms','Suites','Breakfast']},
{city:'Harbor City',n:'Suds Laundromat',o:'Dee Lint',w:'retire',k:'Laundromat',p:1900,cash:1,it:['Washers','Folding']},
{city:'Harbor City',n:'Pier 9 Arcade',o:'Buzz Token',w:'broke',k:'Arcade',p:3100,cash:1,it:['Tokens','Prizes']},
{city:'New Brickton',n:'Lucky Stud Casino',o:'Ace Diamond',w:'greedy',k:'Casino',p:38000,cash:.9,it:['Cards','Slots','Shows']},
{city:'New Brickton',n:'Midnight Taxi Co.',o:'Gail Meter',w:'family',k:'Taxi company',p:7500,cash:.8,it:['Rides','Airport runs']},
{city:'Dry Plate Desert',n:'Los Tiles Chicken',o:'Gordon Finch',w:'proud',k:'Chicken restaurant',p:9000,cash:.65,it:['Chicken','Fries','Family box']},
{city:'Dry Plate Desert',n:'Dusty’s Truck Stop',o:'Dusty Rhodes',w:'broke',k:'Truck stop',p:4600,cash:.75,it:['Gas','Diner','Showers']}];
const STKI = {'City Pizza':['Pizza','Calzones','Delivery'],'Daily Bugle News':['Newspaper','News van','Ads'],'City Coffee':['Coffee','Donuts','Coffee bike'],'Joe’s Garage':['Repairs','Tires','Used cars'],'Toys R Us':['Building sets','Board games','Bikes'],'City Eats':['Burgers','Catering','Breakfast'],'Stark Industries':['Missile defense','Armored drones','Software'],'Jurassic Adventures':['Park tickets','Safari tours','Gift shop'],'Griffin Ranch':['Wheat','Fruit','Meat'],'Crest Properties':['Home sales','Rentals']};
const STKP = {'City Pizza':4,'Daily Bugle News':1,'City Coffee':4,'Joe’s Garage':1,'Toys R Us':2,'City Eats':2,'Stark Industries':20,'Jurassic Adventures':1,'Griffin Ranch':1,'Crest Properties':1};
// Which city company you're up against
const FOE = {weapons:'Stark Industries',food:'City Eats',toys:'Toys R Us',vehicles:'Joe’s Garage',bricks:'Crest Properties',fix:'Joe’s Garage',realtor:'Crest Properties',adv:'Daily Bugle News',chef:'City Eats',land:'Griffin Ranch',garden:'Griffin Ranch',tour:'Jurassic Adventures'};

/* Goals. */
const GOALS = {
rich:{n:'Richest',t:'Most clean net worth when the days run out. Dirty money doesn’t count.'},
tycoon:{n:'Tycoon',t:'Run three companies you own at least half of or are CEO of, each worth $250,000. Or make half of the world like one of your companies best.'},
kingpin:{n:'Kingpin',t:'Control both sides of the city, as the Godfather or with your own product.'},
hero:{n:'Hero',t:'Beat your archenemy for good.',h:1},
villain:{n:'Villain',t:'Take over the city. Join an apocalypse and win it, or wreck the city yourself.',h:1},
family:{n:'Family',t:'Reach the third generation with $1,000,000.'},
mayor:{n:'Mayor',t:'Win the election and finish a full term.'},
free:{n:'No goal',t:'Just live in the city.'}};
const APOC = {
zombie:['Zombie outbreak','Anyone who dies comes back.','Make a cure at the hospital','Medical','hosp'],
nuke:['Nuclear winter','Being outside is dangerous. Food costs three times as much.','Get the power plant running','Technology','hall'],
dino:['Dinosaurs take over','The beach, park and farm belong to them now.','Capture the big ones','Pet','safari'],
robot:['Robot uprising','Everything electronic turned on you.','Shut down the signal on the Daily Bugle roof','Technology','bugle'],
alien:['Alien invasion','They take one building every day.','Beat the alien leader','Fighting','tower'],
villain:['The villains won','They run the city now, and they want everyone to know it.','Take the city back','Fighting','tower']};

const fresh4 = () => ({name:'Max Bricker',ava:'',gen:1,mor:55,stark:'before',goal:'free',goalN:50,won:0,race:[],people:[],pid:0,talked:{},wrong:[],spouse:0,dating:0,kids:[],rift:null,
 power:null,ss:0,hp:100,arm:'',arms:[],camps:[],train:null,love:0,wins:0,ident:0,mask:1,astra:0,aveng:0,nem:null,hal:[],team:null,tony:{t:0,d:0,st:0},
 fam:{w:0,e:0},pact:{w:0,e:0},prot:{w:0,e:0},memb:null,rat:0,jailed:0,lastc:14,lab:null,dirty:0,stash:0,fronts:{},nope:{},gone:[],cell:[],suitm:0,sup:{},apAt:null,king:0,bots:[],vs:{},hen:null,fame:0,scand:null,apoc:null,mug:0,ff:null,stones:[],sq:null,cat:null,catd:[],grps:[],myP:[],myL:[],sc:null,avfoe:0,thn:0,
 extra:{},furn:{},help:[],plots:[],spots:{},ruins:[],ruind:0,secr:[],taught:[],learn:null,hunt:null,hhunt:null,pend:null,war:0,realm:null,half:0,mallh:0,wave:0,draft:0,bald:0,goat:0,surv:0,ended:null,duty:null,puck:null,avsuit:0,cellk:'',jesc:0,jlen:0});
