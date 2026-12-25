'use strict';
/* Version 5 data: 50 leaders, 100 henchmen, more powers, things to steal, events two days ahead, fame, City Hall and apocalypse supplies */
// Fourteen more leaders, so there are 50. Same columns as VILL.
VILL2.push(['Paper Cut',9,'X','Razor paper planes','B','E',10000],['Captain Crab',10,'N','An army of crabs','H','X',15000],['Boom Box',12,'N','A wall of sound','M','V',25000],['Miss Fortune',13,'T','Bad luck follows you','V','M',30000],['The Beekeeper',14,'N','A million bees','H','E',35000],['Magnet Max',15,'E','Pulls metal out of walls','X','B',40000],['Iron Grandma',16,'X','A very old robot suit','B','E',45000],['Doctor Splinter',17,'M','Splits your thoughts','B','X',50000],['The Understudy',18,'H','Takes over your face','M','N',60000],['Baron Bulldozer',19,'B','Walks through buildings','X','M',70000],['Glacier',20,'N','Freezes the whole street','E','T',75000],['Nightshade',21,'H','Poison and shadows','M','E',90000],['The Professor',22,'X','Has a machine for everything','B','E',110000],['Omega',25,'E','Eats the sun','N','T',200000]);
const HEROES = [['Silver Sentinel',13,'B','Greater Strength','X','M'],['Bluebird',14,'V','Flight','N','E'],['The Night Watchman',15,'H','Vanishes','M','N'],['Beacon',16,'E','Blinding light','H','N'],['The Guardian',17,'E','A shield of light','H','N'],['Lady Liberty Bell',18,'N','A voice like thunder','M','V'],['Steel Sparrow',19,'X','Jet wings','B','E'],['Captain Brick',22,'V','Super speed','E','M']];
// Everybody who works for them. Nobody here shares a name with a leader. Each game gives them random bosses and random powers.
const HENCH = 'Knuckles Malone,Two-Tone Terry,Big Dot,Slim Pickett,Rusty Nails,Jo-Jo Crank,The Mole,Fingers Lapinski,Tiny Hugo,Mean Gene,Dirty Dina,Crowbar Carl,Vinnie the Brick,Sour Patty,Lefty Grubb,Wrench Wilson,Nine-Toe Ned,Cricket,Smokey Joan,Hatchet Hal,Pickles,Ghost Pepper,Mad Mitch,Bolt Bradley,Greasy Pete,Sledge,Trixie Lamour,Bones Mahoney,Hook Henson,Silent Sue,Duke Diesel,Snaps,Little Moe,Razor Ramona,Chains Chester,Ziggy Stub,Tank Tillman,Bad Penny,Snake Eyes Sid,Gravel Greta,Boomer,Itchy Archie,Curtains Kurt,Flip Fontaine,Mama Mayhem,Dizzy Lou,Stitches,Bricks McGraw,Velvet Vic,Tugboat,Cobra Connie,Freddie Fuse,Pinch Pennington,Blade Baxter,Squeaky Fromage,Mumbles,Torch Tanya,Oily Olaf,Hammerhead Hank,Sly Sylvester,Patches O’Dell,Growl,Domino Dee,Rocco Rubble,Cheap Shot Charlie,Barbed Barb,Thunder Thighs Thad,Whisper Wendy,Junkyard Jim,Copper Kate,Nasty Nate,Jailbreak Jen,Scab,Turbo Tina,Meathook Mick,Buzz Saw Bea,Echo Eddie,Pox,Lockjaw Larry,Sniffles,Diesel Daisy,Creeper Cole,Rags Rowan,Vulture Val,Switchblade Stan,Ace Undertow,Moose Mulligan,Twitch,Bulldog Bev,Cinderblock Cy,Gutter Gil,Hex Harriet,Icepick Ike,Jackknife Jill,Kingpin’s Cousin Kip,Loose Screw Lou,Mudflap Marv,No-Neck Norm,Ollie Overdrive,Quick Draw McGee'.split(',');
// More powers. They go at the end of each class so older ones keep their place.
POW.C.push(['Future Dreams','Dreams about the next two days','M','V','X'],['Frost Touch','Freezes what it touches','N','E','T'],['Rubber Bones','Bends and never breaks','B','B','E'],['Plant Growth','Roots and vines grab people','N','B','E'],['Machine Talk','Asks machines nicely','X','X','M'],['Tiny Size','Shrinks to the size of a stud','H','B','V'],['Super Voice','Shouts down a door','N','M','V'],['Perfect Balance','Never falls','V','T','N']);
POW.B.push(['Clairvoyance','Sees two days ahead','T','V','E'],['Duplication','Makes three copies of yourself','T','B','M'],['Force Field','A wall nobody can see','E','V','T'],['Ice Control','Freezes a whole room','N','E','T'],['Insect Swarm','Calls every bug in the park','N','H','E'],['Magnetism','Pulls and throws metal','E','X','B'],['Growing','As tall as a house','B','E','T'],['Power Copying','Borrows a power for a minute','H','E','M'],['Phase Punch','Hits through any wall','B','X','M'],['X-ray Vision','Nothing stays hidden','X','H','N']);
POW.A.push(['Machine Control','Every machine is yours','X','X','M'],['Lightning Body','Turns into lightning','E','X','N'],['Giant Form','Taller than the bank','B','V','T'],['Dream Walking','Fights you in your sleep','M','B','E'],['Shadow Army','Your shadow gets up and helps','H','M','E'],['Portal Making','Doors to anywhere','T','V','M']);
POW.S.push(['Rewind','Takes back the last hour','T','E','M'],['Star Fire','A small sun in each hand','E','H','T'],['Living Storm','You are the weather','N','X','T'],['Perfect Machine','Builds anything in a second','X','B','E']);
const SEES = /Time|Future|Clairvoy|Precog|Rewind/;
Object.assign(WEAPONS,{'Hunting shotgun':[4500,2,'Class C. Slow and heavy'],'Antique rifle':[9000,3,'Class C. Older than the city',1],'Glowing artifact':[0,4,'Nobody knows what it is. It hums',1]});
/* What you can steal: [name, worth, kind, which weapon it is] */
const LOOTS = {
gun:[['Pistol',1800,'gun','Compact pistol'],['Shotgun',3200,'gun','Hunting shotgun'],['Antique rifle',7000,'gun','Antique rifle'],['Case of ammo',900,'gun']],
bank:[['Gold bar',12000,'gem'],['Diamond necklace',9000,'gem'],['Small famous painting',22000,'art'],['Bag of old coins',3500,'gem']],
tech:[['Laptop',1200,'tech'],['Box of phones',4000,'tech'],['Drone',2600,'tech'],['Robot vacuum',500,'tech']],
sanctum:[['Glowing artifact',11000,'gun','Glowing artifact'],['Painting that watches you',15000,'art'],['Old spell book',5000,'art'],['Floating candle',1200,'odd']],
homealone:[['Painting of a grandfather',9000,'art'],['Pearl necklace',5200,'gem'],['Silver candlesticks',1600,'gem'],['Grandfather clock',3000,'art']],
modern:[['Huge abstract painting',6500,'art'],['Television',1400,'tech'],['Designer lamp',800,'odd']],
hotel:[['Painting of a blue horse',4800,'art'],['Suitcase with a gun in it',2000,'gun','Compact pistol'],['Gold watch',2500,'gem'],['Suitcase of clothes',400,'odd']],
blue:[['Family painting',1900,'art'],['Silverware',900,'gem'],['Game console',400,'tech']],
shakes:[['Painting of a sad queen',3600,'art'],['Candlesticks',500,'odd'],['A real skull',700,'odd']],
books:[['Rare first edition',2800,'art'],['Signed comic book',900,'art'],['Box of books',250,'odd']],
toy:[['Rare gold minifigure',3000,'gem'],['Box of building sets',800,'odd'],['Giant stuffed bear',300,'odd']],
bar:[['Case of root beer',300,'odd'],['Shotgun from under the bar',2500,'gun','Hunting shotgun'],['Neon sign',900,'art']]};
LOOT.bank = [1,2200,'things from the safe deposit boxes'];
/* City events. The game always rolls two days ahead, so somebody who can see the future knows. */
const EVENTS = [
{t:'You found $550',s:'Somebody left it on a park bench.',see:'You find $550 on a park bench',f:()=>{tx('Found money',550)}},
{t:'Tax refund for everyone',s:'Town Hall overcharged. It’s in your bank.',see:'Everybody gets $750 back from Town Hall',f:()=>{tx('Tax refund',750)}},
{t:'Stock market boom',s:'Every price is up about 10%.',see:'Every stock jumps about 10%',up:1.1},
{t:'Stock market crash',s:'Every price is down about 12%.',see:'Every stock falls about 12%',up:.88},
{t:'Fire on Main Street',s:'The Fire Station put it out by morning.',see:'A building burns. It might be yours',f:o=>{const p=any(S.props.filter(p=>!p.burn));if(p&&Math.random()<.4){const n=Math.round(MKT[p.i][1]*.12);tx('Fire damage',-n);o.push(['Fire damage at your '+low1(MKT[p.i][0]),-n])}}},
{t:'A small earthquake shakes the city',s:'A few chimneys came down.',see:'An earthquake. Buildings will need repairs',f:o=>{const n=Math.round(sum(S.props,p=>MKT[p.i][1])*.02);if(n){tx('Earthquake repairs',-n);o.push(['Earthquake repairs',-n])}}},
{t:'A movie crew comes to town',s:'They ate at every restaurant and bought everything.',see:'A movie crew comes. Every business gets better known',f:()=>{S.cos.forEach(c=>{if(c.live)c.pop[0]=Math.min(100,c.pop[0]+4)})}},
{t:'A bad cold goes around',s:'Half the city stayed home.',see:'Everybody gets sick. Workers stay home',f:()=>{S.cos.forEach(c=>{c.cm=(c.cm||0)-.8})}},
{t:'The bank made a mistake',s:'In your favor, for once.',see:'The bank gives you $1,200 by mistake',f:()=>{tx('Bank error',1200)}},
{t:'A rich tourist visits',s:'They want one of everything.',see:'A rich tourist visits. Every company sells one big order',f:o=>{S.cos.forEach(c=>{if(c.live&&!c.ceo&&c.rep?.rev>0){const n=Math.round(c.rep.rev*.3);c.funds+=n;o.push([esc(c.n)+' sold to a tourist',n])}})}},
// The rest are from the event chart in the rules doc. On a shared city, the ones that pick somebody only pick one person or so
{t:'Somebody won the lottery',s:'The winning ticket was sold at the Mall.',see:'A lottery ticket wins $100,000',f:o=>{if(itsMe()){tx('Winning lottery ticket',1e5);o.push(['It was your ticket',1e5])}}},
{t:'A kidnapping in broad daylight',s:'Police want to hear from anybody who saw a gray van.',see:'Somebody gets kidnapped, maybe somebody you know. Keep $25,000 ready',f:o=>{if(itsMe()&&!S.jail)kidnap(o)}},
{t:'A pet thief is on the loose',s:'Keep your animals inside.',see:'A pet gets stolen',f:o=>{const p=itsMe()&&any(S.pets);if(p){S.pets=S.pets.filter(x=>x!==p);o.push(['Your '+low1(PETS[p.i][0])+' was stolen'])}}},
{t:'The power goes out',s:'The whole city was dark. Most people got the day off.',see:'No power. Everybody gets the day off, and companies do less work',f:()=>{if(S.job)S.dayoff=S.day;S.cos.forEach(c=>{c.cm=(c.cm||0)-.8})}},
{t:'An ambulance races across the city',s:'The Hospital says it was somebody’s heart.',see:'Somebody has a heart attack',f:o=>{if(!itsMe()||S.gene||S.jail)return;if(helpK(/^Advanced doctor/)){o.push(['Your heart stopped, and your doctor started it again.']);return}if(/hard|nightmare/.test(S.mode)&&d6()>4)return die('Your heart stopped in the middle of the night.');S.hp=Math.min(S.hp,25);tx('Heart surgery',-3000);o.push(['You had a heart attack and lived',-3000])}},
{t:'The court needs a jury',s:'Letters went out this morning. Nobody can say no.',see:'Somebody gets jury duty',f:o=>{if(!itsMe()||S.jail)return;S.jury=1;S.food++;tx('Jury duty',500);o.push(['You have jury duty all day today, so you can’t work. Lunch is free',500])}},
{t:'A rich old relative passed away',s:'The whole family came to hear the will.',see:'Somebody inherits money',f:o=>{if(!itsMe())return;const n=d6()*5000,x=d6()===1;tx('From the will',x?n/2:n);o.push([x?'A cousin fought over the will, so you split it':'Your great aunt left you something',x?n/2:n])}},
{t:'The flu is everywhere',s:'The Hospital ran out of beds. Medicine is flying off the shelves.',see:'The flu. Medicine companies sell five times as much',f:o=>{if(d6()<3&&!S.gene){S.sick=1;o.push(['You caught the flu. Get pills at the hospital.'])}S.cos.forEach(c=>{if(c.live&&c.k==='medicine'&&c.rep?.rev>0){const n=Math.round(c.rep.rev*4*.4);c.funds+=n;o.push([esc(c.n)+' sold five times as much',n])}})}},
{t:'A cyber attack hits the city',s:'Phones and bank machines were down until noon.',see:'Hackers. Anybody without Technology 5 loses $500',f:o=>{if(S.skills.Technology<5){const n=Math.min(500,Math.max(0,S.bank));if(n){tx('Hacked',-n);o.push(['Hackers got into your account',-n])}}else o.push(['Hackers tried your phone, and you kept them out.'])}},
{t:'Something glowing fell from the sky',s:'People are searching the park with flashlights.',see:'A meteor shower. The rocks are worth $5,000',f:o=>{if(itsMe()&&d6()>3){tx('Sold a space rock',5000);o.push(['You found a piece and sold it',5000])}}},
{t:'A raptor got out of Jurassic Adventures',s:'They caught it behind the Bakery.',see:'A raptor is loose. Somebody could get hurt',f:o=>{if(!S.jail&&hasArm('Tranquilizer rifle')){tx('Caught the raptor',10000);lov(3);return o.push(['You put the raptor to sleep with your rifle',10000])}if(!S.jail&&d6()===1){S.hp=Math.max(10,S.hp-30);tx('Raptor bite',-3000);o.push(['It bit you',-3000])}}},
{t:'A movie needs extras',s:'They’re filming on Main Street for two days.',see:'A movie hires somebody for two days',f:o=>{if(!itsMe()||S.jail)return;const n=S.skills.Acting>=3?12000:4000;tx('Movie role',n);o.push([S.skills.Acting>=3?'They gave you a part with lines':'They let you walk past the camera',n])}},
{t:'A pileup downtown',s:'Eleven cars and a hot dog stand.',see:'A car crash. It might be yours',f:o=>{const v=S.veh.find(v=>v.id===S.drive);if(v&&itsMe()){const n=Math.round(VEH[v.i][1]*.15);tx('Car repairs',-n);o.push(['Your '+low1(VEH[v.i][0])+' was in the crash',-n])}}},
{t:'A box with no name on it',s:'It hums. The police say not to touch it.',see:'Somebody finds a mystery box with money in it',f:o=>{if(!itsMe())return;const n=d6()*1000;tx('Mystery box',n);o.push(['You found a mystery box',n])}},
{t:'Somebody got promoted out of nowhere',s:'Even they looked surprised.',see:'Somebody gets a promotion',f:o=>{const b=itsMe()&&bossNow();if(b&&nextUp()){b.pro=1;o.push(['Your boss says you’re moving up tomorrow.'])}}},
{t:'A body was found by the docks',s:'Police say they already have a name.',see:'Somebody gets framed for murder',f:o=>{if(!itsMe()||S.jail)return;const k=startCase({role:'accused',title:'Murder',vs:'Lego City Police',ev:[['Somebody lied about you',2]],jail:30});if(k){lawyer('Somebody told the police you did it. You didn’t, so let’s prove it.',k);o.push(['The police think you did it. You have to go to court.'])}}}];
const itsMe = () => !NET.on||NET.game.players.length<2||Math.random()<1/NET.game.players.length;

/* Fame. [place, name, fame needed, how hard, fame if it goes well, cost or pay, what it is] */
const SHOWS = [
['skate','Talk to a kid with a video channel',0,2,2.5,0,'Nine people watch. It’s a start'],
['bar','Tell a story at open mic night',0,3,4,0,'Everybody at the bar hears it'],
['coffee','Morning radio at City Coffee',10,3,5,0,'People hear you on the way to work'],
['bugle','Sit down with the Daily Bugle',18,3,7,0,'They ask real questions'],
['cinema','The Late Brick Show',32,4,11,2500,'The biggest talk show in the city'],
['hotel','Magazine cover',48,4,13,8000,'They want to know what you’re wearing'],
['tower','Host the Golden Stud Awards',68,5,18,40000,'The whole country is watching']];
// Questions. Answers: [what you say, likability if it works, extra fame, harder or easier]
const TALKQ = [
['“So, is it true? Do you really think you’re better than everyone else?”',[['“Of course not. I got lucky.”',5,0,0],['“Have you seen my work?”',-2,4,0],['“Better than you, at least.”',3,3,1]]],
['“What’s the worst thing you’ve ever done?”',[['Tell the truth',4,3,1],['Make a joke',3,1,0],['“Next question.”',-3,0,-1]]],
['“Your first job. Did you hate it?”',[['“It made me who I am.”',4,0,0],['“Every single day.”',3,2,0],['“I don’t remember it.”',-3,0,-1]]],
['“People say you only care about money.”',[['“Come see what I give away.”',5,0,1],['“Money’s great. Have you tried it?”',-2,4,0],['“They’re right to ask.”',3,1,0]]],
['“Would you ever run for mayor?”',[['“If people wanted me to.”',4,1,0],['“I’d be the best one ever.”',-1,4,0],['“I’d rather eat a brick.”',4,2,1]]],
['“Who in this city do you really not like?”',[['“Nobody. Really.”',3,0,0],['Name somebody',-4,6,0],['“You, after that question.”',4,3,1]]],
['“What would you say to a kid who looks up to you?”',[['“Be kind first.”',6,0,0],['“Work harder than me.”',3,1,0],['“Buy my stuff.”',-3,3,-1]]],
['They put a dog in your lap.',[['Talk to the dog the whole time',7,2,0],['Pet it once and keep talking',2,0,-1],['“Is this thing trained?”',-4,3,0]]]];
const STUNTS = [
['charity','Give $5,000 to the hospital',-5000,7,2,'People like people who help'],
['autograph','Sign autographs at the Mall',0,2,1.5,'Needs a little fame first'],
['stunt','Jump a motorcycle over the car wash',0,0,9,'Roll 4 or more. Miss and it hurts'],
['feud','Start a fight with another famous person',0,-9,8,'Everybody picks a side']];
const SCANDALS = [
['A photo of you yelling at a waiter','It’s everywhere this morning.'],
['An old friend sold a story about you','Some of it is even true.'],
['You were seen leaving somewhere you shouldn’t be','The picture is blurry. It’s still you.'],
['A worker says you never pay on time','They cried on TV.'],
['Somebody found your old high school video','You were dancing.'],
['You parked in the hospital’s ambulance spot','There’s a video. An ambulance is honking.']];

/* City Hall. Opponents, policies and prices come from the Politics section of the rules doc. */
const OPPO = [['Helen Brickwell','Mayor for twelve straight years',50,20,'Voters want change, so your daily events go better'],['Victor Studsworth','CEO of BrickTek Industries',55,25,'Fundraisers earn 20% more, but every campaign loses 3% approval'],['Maria Platelock','A respected city judge',50,20,'A straight contest'],['Clyde Mortarson','Owner of Brick City News',50,30,'Campaigns cost 50% more, because he owns the media'],['Sarah Greenglade','A popular environmental activist',45,15,'Fundraisers earn 15% more. An easier opponent'],['Brickford Man','Long-time police commissioner',65,25,'Your daily events go worse, and fundraisers earn 10% less']];
const PROMISE = [['Term Accountability Act',1,8,-4],['Tax Cut for Citizens',1,7,-5],['Public Transit Expansion',1,6,-3],['City Hall Transparency',1,10,-6],['Business Oversight Board',1,9,-7],['Lower Mayoral Salary',1,5,-2],['Less Business Reports Required',0,-6,7],['Pro-Business Tax Incentives',0,-5,8],['Mayor’s Emergency Powers',0,-8,5],['Infrastructure First',0,4,4],['Corporate Partnership Program',0,-4,9]];
const SPECIAL = [['Mayor Term Addition',-5,-5,'Your term is 60 days, not 30'],['Emergency Override',-15,-15,'Undo two bad events'],['Business Nationalization',-20,-50,'Take over one company for free']];
const CAMPN = [['Extra-small',10000,.5,.5],['Small',25000,1,1],['Medium',75000,2,2],['Large',150000,3,3],['Extra-large',250000,4,5]];
// [name, major, approval, business support, daily money for the city, what it does]
const LAWS = [['Expand Mayoral Powers',0,-10,-5,0,'One more major policy'],['Public Oversight Board',1,15,0,0,'People can check your work'],['Increase Public Services Funding',0,5,0,-5000,'Cleaner streets'],['Cut Public Services Funding',0,-5,5,5000,'Fewer trash trucks'],['Universal Free Transit',1,15,-5,-15000,'Taxis are free for everybody'],['Industrial Expansion Plan',1,-10,10,10000,'Smog fills the air'],['Environmental Protection Act',1,10,-10,-5000,'The park has never been cleaner'],['Corporate Partnership Program',0,-5,10,0,'Big companies love it'],['Backroom Development Deals',1,0,15,20000,'1 in 6 that you end up in court'],['Police Union Agreement',0,5,5,-5000,'The police are happy'],['Crime-Fighting Act',0,5,0,-10000,'Rewards for stopping crimes double'],['City Food Program',1,30,-25,-30000,'Nobody goes hungry']];
const CSHOP = [['City Infrastructure Upgrade',50000,10,5,0],['Public Housing Project',75000,15,-5,0],['Business Grants Program',40000,-5,20,0],['Startup Incubator',60000,0,25,5000],['Marketing Boost Campaign',35000,5,15,0],['City Power Plant',100000,0,10,15000],['Technology Fund',90000,5,0,7000]];
const CEV = [[['Festival success',10,5,0],['New factory opens',0,15,50000],['Clean energy grant',5,0,100000],['Crime crackdown',15,0,0],['Tourism boom',7,0,15000],['Successful fundraiser',0,5,25000]],[['Scandal at Town Hall',-10,0,0],['Protest outside your window',-5,-5,0],['Workers go on strike',0,0,-45000],['A big business leaves town',0,-20,0],['A water pipe breaks',-4,0,-40000],['A storm hits the city',-3,-5,-60000]]];

/* The hero company. [what they want, how strong the team must look, pay, what people think of the team after, who takes it] */
const HJOBS = [
['Open a new store at the Mall',6,9000,2,1],['Keep a movie star safe',11,26000,1,0],['Save people on a live TV show',13,42000,8,1],['Stand next to a politician and wave',5,14000,-2,0],['A birthday party for a rich kid',4,6000,1,0],['Guard the gold train',16,70000,2,0],['Make a scandal go away',12,48000,-7,-1],['Scare a neighborhood into selling',14,85000,-13,-1],['Pose for a cereal box',4,12000,3,0],['Test a weapon in front of buyers',15,60000,-3,0],['Lose a fight on purpose for TV',9,38000,-5,-1],['Stop a real bank robbery, with cameras',17,55000,11,1]];
const FACEC = 2500; // what being the face of a company costs that company each day

/* Getting through an apocalypse. [name, price before it starts, worth in food days, what it does] */
const SUP = {
crate:['Crate of food',1200,10,'10 days of food for one person'],
gen:['Backup generator',9000,14,'Keeps your phone and lights working'],
fuel:['Can of fuel',150,2,'One night of generator power'],
board:['Boards and nails',900,5,'Makes the doors harder to break. Up to 3 count'],
med:['Medicine box',1500,6,'Heals 40 when there’s no doctor'],
radio:['Hand radio',400,3,'Reach people who are far away']};
const APEV = [
['A family of three is at your door. They have nothing.',[['Let them in',{food:-3,like:9,mor:5}],['Give them food and send them on',{food:-2,like:4,mor:2}],['Turn off the lights',{like:-5,mor:-5}]]],
['The building next door is burning.',[['Help put it out',{hurt:12,like:8,mor:4}],['Wet down your own walls',{}],['Search it before it falls',{hurt:18,food:5,mor:-3}]]],
['Somebody left a car full of groceries running.',[['Take it all',{food:7,mor:-5}],['Take half',{food:3,mor:-1}],['Leave it',{mor:4}]]],
['A voice on the radio asks for medicine.',[['Bring them some',{med:-1,like:12,mor:5}],['Say you have none',{mor:-3}]]],
['Two people are fighting over a can of beans.',[['Split it for them',{like:4,mor:2}],['Give them another can',{food:-1,like:7,mor:3}],['Take the can',{food:1,like:-6,mor:-6}]]],
['You hear scratching in the wall.',[['Board it up',{board:-1,safe:1}],['Go look',{hurt:10,food:2}],['Go back to sleep',{risk:1}]]],
['A police officer wants to use your roof as a lookout.',[['Come on up',{food:-1,safe:1,like:3}],['Find another roof',{like:-3}]]],
['Someone offers you a gun for your food.',[['Trade 4 days of food',{food:-4,gun:1}],['No deal',{}]]],
['A kid found a puppy. It’s hungry too.',[['Feed them both',{food:-2,like:6,mor:4}],['Tell them to go home',{like:-2,mor:-2}]]],
['There’s a rumor about a full truck near the farm.',[['Go tonight',{hurt:15,food:9}],['It’s a trap',{}]]]];
// What stocks do when it ends: [normal, and some companies that do better or worse]
const APST = {zombie:{'City Eats':1.25,'Griffin Ranch':1.5,'Jurassic Adventures':.6},nuke:{'Griffin Ranch':.4,'Stark Industries':1.3,'Crest Properties':.6},dino:{'Jurassic Adventures':.2,'Griffin Ranch':.7,'Joe’s Garage':1.2},robot:{'Stark Industries':.35,'Toys R Us':.7,'City Pizza':1.2},alien:{'Stark Industries':1.7,'Crest Properties':.5},villain:{'Daily Bugle News':.6,'Stark Industries':1.2}};
