'use strict';
// Business data. Skills, pay and chances for jobs marked with no "x" come from the job cards. x:1 = new idea, not in the rules yet.
// tier = [skill level, money per job]. ch = sixths chance of a client each day. fair/mat/cap/pay = numbers used once it becomes a company.
const SERV = {
clean:{n:'House cleaning',sk:{Organization:1},tier:[[1,150],[2,300],[3,500],[6,1500],[10,3000]],ch:3,fair:200,mat:40,cap:3,pay:100,sz:1,w:'Cleaner',it:'job',ph:'Top to bottom clean'},
deliver:{n:'Food delivery',sk:{Athleticism:2},own:'a bike',tier:[[2,150]],die:1,ch:6,fair:150,mat:20,cap:4,pay:120,sz:1,w:'Rider',it:'delivery',its:'deliveries',ph:'Hot in ten minutes'},
uber:{n:'Uber and taxi rides',sk:{Social:1},own:'a car',tier:[[1,50],[2,150],[3,400],[6,550],[10,2000]],die:1,ch:6,fair:120,mat:30,cap:6,pay:150,sz:1,w:'Driver',it:'ride',ph:'City ride'},
petcare:{n:'Pet training',sk:{Pet:1},tier:[[1,50],[2,300],[3,400],[6,1000],[10,10000]],ch:5,fair:600,mat:60,cap:1.5,pay:250,sz:.95,w:'Pet trainer',it:'session',ph:'Good dog class'},
chef:{n:'Private chef',sk:{Cooking:5},mul:200,ch:4,fair:500,mat:130,cap:1.8,pay:250,sz:.9,w:'Chef',it:'dinner',ph:'Dinner at your house'},
photo:{n:'Photography',sk:{Photography:1},mul:100,ch:4,fair:350,mat:30,cap:2,pay:200,sz:.9,w:'Photographer',it:'shoot',ph:'Family photo shoot'},
video:{n:'Video making',sk:{Photography:5},tier:[[5,1500]],ch:1,fair:1500,mat:150,cap:.6,pay:400,sz:.8,w:'Videographer',it:'video',ph:'Wedding video'},
edit:{n:'Editing',sk:{Technology:5},tier:[[5,650]],ch:5,fair:650,mat:30,cap:1.2,pay:300,sz:.8,w:'Editor',it:'edit',ph:'Fast cuts'},
adv:{n:'Advertising agency',sk:{Technology:5},own:'a computer',tier:[[1,150],[2,1000],[3,4000],[6,6000],[10,7000]],ch:3,fair:1800,mat:200,cap:.7,pay:500,sz:.8,w:'Ad agent',it:'campaign',ph:'Get noticed package'},
hack:{n:'Hacking for hire',sk:{Technology:5},tier:[[5,500],[7,1500],[8,3000],[10,10000]],ch:3,fair:2200,mat:150,cap:.6,pay:650,sz:.7,w:'Hacker',it:'job',ph:'Security test'},
teach:{n:'Tutoring',sk:{Social:2,Intelligence:2},mul:50,ch:6,fair:220,mat:20,cap:3,pay:150,sz:1,w:'Teacher',it:'lesson',ph:'Homework help'},
dance:{n:'Dance studio',sk:{Acting:3},own:'the dance studio for the day',tier:[[3,150],[6,350],[8,750],[10,1000],[12,1500],[14,2000],[16,3000]],die:.5,ch:3,fair:300,mat:40,cap:2.5,pay:200,sz:.8,w:'Dance teacher',it:'class',its:'classes',ph:'Beginner class'},
act:{n:'Acting',sk:{Acting:5},tier:[[5,650]],ch:5,fair:900,mat:60,cap:1,pay:400,sz:.7,w:'Actor',it:'show',ph:'Birthday superhero'},
coach:{n:'Skill coaching',any:10,own:'a computer',tier:[[10,350],[11,750],[12,1000],[13,1500],[14,2000],[16,3000]],ch:3,fair:700,mat:30,cap:1.3,pay:400,sz:.7,w:'Coach',it:'lesson',ph:'Learn from the best'},
sales:{n:'Car sales',sk:{Debate:2},mul:200,ch:2,fair:800,mat:120,cap:1,pay:300,sz:.8,w:'Salesperson',it:'sale',ph:'We find your car'},
realtor:{n:'Realtor office',sk:{Debate:5},own:'a $500 license',mul:300,ch:2,fair:1600,mat:120,cap:.7,pay:450,sz:.8,w:'Realtor',it:'sale',ph:'Sold in a week'},
build:{n:'Construction crew',sk:{Hardworking:8},mul:150,ch:5,fair:1200,mat:450,cap:1,pay:300,sz:1.1,w:'Builder',it:'job',ph:'New porch'},
arch:{n:'Architecture',sk:{Hardworking:8},mul:233,ch:1,fair:3500,mat:300,cap:.35,pay:600,sz:.6,w:'Architect',it:'design',ph:'Dream house plans'},
land:{n:'Landscaping',sk:{Hardworking:8},mul:175,ch:4,fair:450,mat:110,cap:1.8,pay:200,sz:1,w:'Landscaper',it:'yard',ph:'Weekend yard makeover'},
fix:{n:'Car repair',sk:{Hardworking:4},mul:450,ch:3,fair:900,mat:330,cap:1.3,pay:250,sz:1,w:'Mechanic',it:'repair',ph:'Fixed by Friday'},
pilot:{n:'Private flights',sk:{Flying:10},own:'a helicopter or plane',mul:1150,ch:2,fair:9000,mat:3800,cap:.4,pay:1500,sz:.6,w:'Pilot',it:'flight',ph:'Fly over the city'},
bounty:{n:'Bounty hunting',or:{Fighting:5,Aiming:5},tier:[[5,3000],[6,6000],[10,10000]],ch:3,fair:3000,mat:300,cap:.4,pay:900,sz:.6,w:'Bounty hunter',it:'catch',its:'catches',ph:'We always find them'},
law:{n:'Law office',sk:{Debate:5},mul:250,ch:3,fair:1500,mat:100,cap:.8,pay:550,sz:1,w:'Lawyer',it:'case',ph:'Case review'},
guards:{n:'Bodyguards for hire',sk:{Fighting:4},mul:150,ch:4,fair:900,mat:80,cap:1,pay:350,sz:1,w:'Bodyguard',it:'booking',ph:'Night escort',x:1},
sitter:{n:'Babysitting',sk:{Social:2},mul:60,ch:5,fair:180,mat:10,cap:3,pay:120,sz:.9,w:'Babysitter',it:'evening',ph:'Date night sitter',x:1},
gym:{n:'Personal training',sk:{Athleticism:4},mul:90,ch:4,fair:320,mat:20,cap:2,pay:200,sz:.8,w:'Trainer',it:'workout',ph:'30-day shape up',x:1},
party:{n:'Party planning',sk:{Social:3,Organization:2},mul:250,ch:2,fair:1600,mat:500,cap:.7,pay:350,sz:.8,w:'Planner',it:'party',its:'parties',ph:'Pirate birthday',x:1},
music:{n:'DJ and live music',sk:{Acting:2,Social:2},mul:200,ch:2,fair:1100,mat:90,cap:.8,pay:350,sz:.7,w:'Musician',it:'gig',ph:'Rooftop set',x:1},
detect:{n:'Private detective',sk:{Intelligence:4},mul:300,ch:2,fair:1900,mat:150,cap:.6,pay:450,sz:.6,w:'Detective',it:'case',ph:'Find out the truth',x:1},
move:{n:'Moving crew',sk:{Hardworking:3},mul:120,ch:4,fair:700,mat:140,cap:1.3,pay:200,sz:.9,w:'Mover',it:'move',ph:'Packed in a day',x:1},
nurse:{n:'Home nursing',sk:{Medical:4},mul:250,ch:4,fair:1100,mat:140,cap:1,pay:500,sz:.9,w:'Nurse',it:'visit',ph:'Doctor at your door',x:1},
books:{n:'Bookkeeping',sk:{'Money managing':3},mul:150,ch:4,fair:550,mat:20,cap:1.5,pay:300,sz:.9,w:'Accountant',it:'client',ph:'Taxes done for you',x:1},
tour:{n:'City tours',sk:{Social:3},mul:70,die:.5,ch:5,fair:240,mat:20,cap:3,pay:150,sz:.8,w:'Guide',it:'tour',ph:'Daily Bugle to the beach',x:1},
garden:{n:'Garden care',sk:{Farming:2},mul:110,ch:4,fair:260,mat:50,cap:2.6,pay:150,sz:.8,w:'Gardener',it:'garden',ph:'Green in a week',x:1},
lock:{n:'Locks and alarms',sk:{Technology:3},mul:180,ch:3,fair:800,mat:260,cap:1.2,pay:250,sz:.8,w:'Installer',it:'install',ph:'Nobody gets in',x:1},
pool:{n:'Window washing',sk:{},tier:[[0,150]],ch:4,fair:190,mat:20,cap:3,pay:110,sz:.7,w:'Washer',it:'building',ph:'Streak free',x:1}};
/* Manufacturing. t = blueprints: [name, usual price, owner]. br = research branches with 4 levels each. soft = share of the price that goes to software. */
const FIELDS = {
weapons:{n:'Weapons',one:'Weapons maker',sk:'Technology',lv:3,w:'Engineer',civ:'Civilians',big:'Military',shop:'Gun Shop',m:'Titanium',mr:120,mf:.48,soft:0,comp:1.05,far:30,show:'the shooting range',hard:'Very hard to win market share',
 civT:[['Compact pistol',3000,'Moretti Arms'],['Hunting shotgun',3000,'Old Oak Guns'],['Crossbow',5000,'Forest Works'],['Net launcher',2400,'Brickhouse Defense'],['Advanced pistol',7000,'Moretti Arms']],
 bigT:[['Assault rifle',7500,'Brickhouse Defense'],['Sniper rifle',10000,'Red Stud Munitions'],['Rocket launcher',18000,'Castle Guard Co.'],['Armored drone',45000,'Hammer Works'],['Missile defense',160000,'Hammer Works']],
 br:{Accuracy:['Better sights','Laser guide','Self-aiming','Never misses'],Power:['Stronger spring','Double barrel','Energy core','Arc power'],Safety:['Safety lock','Fingerprint grip','Knows its owner','Cannot hit a friend'],Weight:['Lighter grip','Titanium frame','Folds up small','Light as a coin'],Tech:['Shot counter','Night vision','Links to a phone','Thinks for itself']},
 buy:['Lego City Police','The US Army','The US Navy','The British Army','The Japanese Coast Guard','The French Air Force'],risk:'A weak trigger'},
electronics:{n:'Phones and electronics',one:'Electronics maker',sk:'Technology',lv:2,w:'Engineer',civ:'Shoppers',big:'Big orders',shop:'Tech shop',m:'Circuit boards',mr:60,mf:.28,soft:.19,comp:.95,far:25,show:'the Tech shop',hard:'Hard to win market share',
 civT:[['Smartphone',500,'Studphone'],['Game console',400,'Playwell'],['Laptop',900,'ClickTel'],['Smart watch',300,'Snap Wireless'],['Television',1200,'Baseplate TV']],
 bigT:[['School tablet',350,'ClickTel'],['Police radio',900,'Snap Wireless'],['Security camera set',1500,'Watchful Co.'],['Bank machine',12000,'Baseplate TV']],
 br:{Camera:['Two lenses','Night photos','Zoom to the beach','Sees through fog'],Battery:['Lasts all day','Lasts three days','Charges in a minute','Never dies'],Screen:['Brighter','Folds in half','No scratches','Floats in the air'],Speed:['New chip','Twice as fast','Cool under pressure','Quantum chip'],Tough:['Rubber edges','Waterproof','Survives a fall','Survives a T-rex']},
 buy:['The school','Lego City Police','New Bricktrons Bank','State schools','National Phone Network','Tokyo Rail'],risk:'A hot battery'},
vehicles:{n:'Vehicles',one:'Vehicle maker',sk:'Hardworking',lv:5,w:'Mechanic',civ:'Drivers',big:'Fleets',shop:'Joe’s Garage',m:'Steel',mr:90,mf:.42,soft:.05,comp:1,far:28,show:'the race track',hard:'Very hard to win market share',
 civT:[['Skateboard',100,'Skate Bros'],['Moped',750,'Zip Rides'],['Motorcycle',1500,'Octan Motors'],['Family car',15000,'Octan Motors'],['Sports car',50000,'Techy Racing']],
 bigT:[['Taxi',15000,'Octan Motors'],['Police car',25000,'Octan Motors'],['Fire truck',60000,'Big Red Trucks'],['Helicopter',115000,'Sky Works']],
 br:{Engine:['Tuned up','Turbo','Racing engine','Jet engine'],Safety:['Air bags','Strong frame','Stops by itself','Cannot crash'],Comfort:['Soft seats','Cold drinks','Massage seats','Drives while you sleep'],Fuel:['Less gas','Hybrid','All electric','Runs on trash'],Style:['New paint','Wings and stripes','Doors that lift','Turns heads for a mile']},
 buy:['City Taxi','Lego City Police','Fire Station','State highway patrol','National bus line','Dubai Police'],risk:'A loose wheel'},
food:{n:'Food and drink',one:'Food company',sk:'Cooking',lv:2,w:'Cook',civ:'Hungry people',big:'Kitchens',shop:'The Market',m:'Ingredients',mr:10,mf:.42,soft:0,comp:.85,far:14,show:'the park stage',hard:'Easier to win market share',
 civT:[['Frozen pizza',100,'City Pizza'],['Energy drink',60,'Brick Fizz'],['Hot sauce',80,'Dragon Kitchen'],['Snack bar',50,'Griffin Ranch'],['Ice cream tub',90,'Mr. Chill']],
 bigT:[['School lunch box',70,'City Eats'],['Hospital meals',120,'City Eats'],['Catering tray',400,'Dragon Kitchen']],
 br:{Taste:['Secret spice','Chef’s recipe','Can’t stop eating','Famous flavor'],Health:['Less sugar','More vitamins','Doctor approved','Makes you stronger'],Shelf:['Lasts a week','Lasts a month','Lasts a year','Survives the apocalypse'],Speed:['Ready in five','Ready in one','Heats itself','Already hot'],Box:['Bright box','Toy inside','Collect them all','Movie star on it']},
 buy:['The school','Hospital','Jurassic Adventures','State fair','National grocery chain','Paris hotels'],risk:'A strange smell'},
toys:{n:'Toys and games',one:'Toy maker',sk:'Hardworking',lv:3,w:'Toy maker',civ:'Kids and parents',big:'Store chains',shop:'Mall Toy store',m:'Plastic',mr:8,mf:.44,soft:.03,comp:.9,far:16,show:'the mall',hard:'Easier to win market share',
 civT:[['Spinny hat',150,'Tiny Bricks Co.'],['Building set',200,'Lego Inc.'],['Remote car',300,'Playwell'],['Board game',90,'Corner Toy Works'],['Robot pet',650,'Playwell']],
 bigT:[['Kids meal toy',12,'Tiny Bricks Co.'],['Store display set',250,'Lego Inc.'],['Mall ride',9000,'Bright Box']],
 br:{Fun:['New trick','Two ways to play','Never gets old','Grown-ups fight over it'],Safe:['No sharp edges','Baby safe','Dog safe','Dinosaur safe'],Lights:['It blinks','It talks','It sings','It answers back'],Collect:['Three colors','Rare gold one','Trading club','Worth a fortune'],Strong:['Thick plastic','Drop proof','Drive over it','Lasts forever']},
 buy:['City Pizza','Mall managers','Toys R Us','State toy fair','National store chain','Tokyo toy week'],risk:'A loose button'},
medicine:{n:'Medicine',one:'Medicine maker',sk:'Medical',lv:4,w:'Chemist',civ:'Patients',big:'Hospitals',shop:'Hospital',m:'Chemicals',mr:70,mf:.36,soft:.05,comp:1,far:22,show:'the hospital',hard:'Hard to win market share',
 civT:[['Sickness pills',300,'Birch Labs'],['Bandage kit',120,'Red Cross Bricks'],['Vitamins',90,'Griffin Labs'],['Sleep drops',200,'Birch Labs']],
 bigT:[['Surgery kit',4000,'Med Works'],['Flu shot',250,'Birch Labs'],['X-ray machine',30000,'Med Works']],
 br:{Works:['Works faster','Works in an hour','One dose','Cures it for good'],Gentle:['Fewer side effects','Safe for kids','Safe for pets','No side effects'],Taste:['Not bitter','Cherry','Tastes like candy','People want more'],Range:['Two sicknesses','Five sicknesses','Every cold','Zombie bites'],Cheap:['Simple recipe','Bigger batches','No waste','Costs pennies']},
 buy:['Hospital','Jurassic Adventures','Fire Station','State health office','National army doctors','World health fund'],risk:'A strange side effect'},
other:{n:'Something else',one:'Manufacturer',sk:'Hardworking',lv:3,w:'Worker',civ:'Shoppers',big:'Big orders',shop:'The Mall',m:'Plastic',mr:8,mf:.46,soft:0,comp:.8,far:14,show:'the mall',hard:'Small market, easier to win',
 civT:[['Basic version',150,'Everyday Goods'],['Nice version',400,'Everyday Goods'],['Luxury version',1500,'Crest Makers']],
 bigT:[['Office pack',600,'Everyday Goods'],['Factory order',5000,'Crest Makers']],
 br:{Quality:['Made better','Made by hand','Best materials','Museum piece'],Looks:['New color','Designer','Award winner','Famous look'],Useful:['Easier to use','Does two jobs','Does five jobs','Can’t live without it'],Cheap:['Fewer parts','Faster to build','No waste','Costs pennies'],Strong:['Thicker','Drop proof','Fire proof','Lasts forever']},
 buy:['Dunder Mifflin','Town Hall','Jurassic Adventures','State office','National store chain','London shops'],risk:'A bad batch'}};
const MATS = {Plastic:[8,.44],Metal:[90,.48],Electronics:[60,.5],Wood:[20,.4],Cloth:[12,.4],'Something else':[30,.46]};
const SUIT = {Flight:['Hover boots','Over the rooftops','Faster than a helicopter','Breaks the sound barrier','Across the ocean','Edge of space','Anywhere in a minute'],Armor:['Steel plates','Bulletproof','Titanium gold','Vibranium skin','Shrugs off missiles','Heals its own cracks','Nothing gets in'],Weapons:['Stun blasts','Hand cannons','Shoulder rockets','Chest beam','Drone swarm','Shield breaker','Ends a battle'],Power:['Battery pack','Double battery','Small arc core','Arc core','Twin cores','New element','Endless energy'],Mind:['Talks to you','Finds villains','Plans the fight','Flies itself','Fixes itself','Learns every move','Thinks ahead of you'],Space:['Air supply','Sealed helmet','Heat shield','Moon ready','Mars ready','Deep space','Jumps between stars']};
const SUITC = 155000, SUITX = 3; // level 1 costs $155,000 and each level costs 3 times more: about $1 billion for everything
const PROGS = [['Simple app',32,1000,250],['Website',64,5000,500],['Video game',128,25000,2000],['Digital security',256,100000,5000],['Cryptocurrency',512,175000,12000]];
const PROM = [[105,50],[115,150],[125,250],[135,350],[145,450]], PERI = [[1,1500,1],[5,500,2],[10,150,5],[15,80,6],[25,60,8]], STORY = [['Real estate',400],['Stocks',250],['Manufacturing business',450],['Software or service business',350],['Something else',0]];
const LICS = {Service:[5000,'Any freelance job, turned into a company'],Manufacturing:[7500,'Make anything: weapons, food, toys, cars'],Software:[15000,'Apps, games, and software for your products'],Investing:[10000,'Raise money from customers and grow it'],Rental:[2500,'Rent out vehicles, pets and more']};
const ADS = {small:['Small newspaper ad',350,1],large:['Large newspaper ad',550,2],van:['News van interview',1050,3.2],bugle:['Daily Bugle interview',3000,5.5]};
const LOCS = [['A quiet back street',0,0],['Near the Gun Shop',1050,1.6],['Small city center',5000,3.6],['Beach',10000,5.5],['Mall',25000,9],['Main Street',30000,10.5]];
const AIM = {cheap:['Bargain hunters','They care about price.'],best:['People who want the best','They care about quality.'],trust:['People who want a name they know','They care about how famous you are.']};
const WHO = {cut:['Always cuts prices','Wait them out. They run out of money first.'],copy:['Copies everyone','Patent your work before you launch.'],dirty:['Plays dirty','Keep your team happy. They steal workers.'],solid:['Slow and steady','They never start fights, so win on quality.']};
const RNAMES = ['Hall & Sons','Moretti Group','Red Stud Co.','Baseplate Bros.','Snap Company','Corner Works','Tall Brick Inc.','Two Stud Co.','Castle & Co.','Night Owl Co.','Yellow Head Inc.','Clutch Power Co.','Bright Tile Co.','Spotless Sam’s','Griffin & Crest'];
const PEOPLE = ['Mia','Otis','Priya','Hank','Lola','Theo','Wren','Gus','Nadia','Felix','June','Marco','Ivy','Boone','Sasha','Rex','Tilly','Omar','Pearl','Dex','Cleo','Walt','Nico','Faye'];
/* Choices. Each option: [label, effect]. f money, p fame, m mood, q quality for a few days, w raise, c work done today, L what can come back later: [chance, title, text, effect] */
const SMALL = {
Service:[
 ['$ wants Friday off, but a big client booked today.',[['Say yes',{m:9,c:-.5}],['Say no',{m:-12}],['Pay extra to stay',{f:-150,m:4}]]],
 ['A customer says $ was rude.',[['Say sorry and give a refund',{f:-200,p:.4}],['Back $ up',{m:8,p:-.5}],['Ignore it',{L:[.5,'The rude review spread','People are sharing it.',{p:-2.5}]}]]],
 ['$ found a faster way to work. It skips a step.',[['Try it',{c:.3,L:[.35,'That skipped step mattered','A customer wants their money back.',{f:-700,p:-1.5}]}],['Do it the right way',{q:.03}]]],
 ['A rival offered $ a job.',[['Give a raise',{w:1,m:14}],['Remind $ why you’re better',{L:[.45,'$ left for a rival','They took the other job.',{quit:1}]}]]],
 ['$ wants a day of training.',[['Pay for it',{f:-250,c:-.6,sk:1}],['Not today',{m:-4}]]],
 ['A customer tipped $ in front of everyone.',[['Let $ keep it',{m:8}],['Split it with the team',{m:-3,all:4}]]],
 ['$ broke something at a customer’s place.',[['Tell them and pay',{f:-300,p:.5}],['Say nothing',{L:[.5,'They found out','The customer told the Daily Bugle.',{p:-3,f:-400}]}]]],
 ['A regular asked for $ by name and wants a discount.',[['Give the discount',{f:-80,p:.7}],['Full price',{p:-.2}]]]],
Manufacturing:[
 ['A batch of # has a problem: ~.',[['Fix it',{f:-900,c:-.3}],['Sell it cheap',{f:-300,p:-.5}],['Ship it anyway',{L:[.55,'You’re being blamed for #','Someone got hurt and hired a lawyer.',{f:-3500,p:-4}]}]]],
 ['A shop wants # on the front shelf for a fee.',[['Pay $500',{f:-500,p:1.6}],['No thanks',{}]]],
 ['A blogger wants a free #.',[['Send one',{f:-150,p:1,L:[.2,'The blogger hated #','A million people watched it.',{p:-2.5}]}],['Don’t',{}]]],
 ['The team can build # faster by skipping tests.',[['Skip the tests',{c:.35,L:[.4,'# keeps breaking','Refunds are piling up.',{f:-2200,p:-2.5}]}],['Keep testing',{q:.02}]]],
 ['Customers want # in yellow.',[['Paint a batch',{f:-350,p:1.1}],['One color is enough',{p:-.2}]]],
 ['A worker has an idea for #.',[['Let them try',{f:-400,q:.05}],['Stick to the plan',{all:-4}]]]],
Software:[
 ['Users found a bug in #.',[['Fix it today',{h:14,sk0:1}],['Finish the new feature first',{h:-12,p:1}]]],
 ['Someone is trying to break into #.',[['Lock it down',{f:-600,h:6}],['It’s probably nothing',{L:[.5,'# was hacked','User data is all over the city.',{h:-35,p:-3,f:-1500}]}]]],
 ['Users want fewer ads in #.',[['Fewer ads',{f:-300,p:1.4}],['Keep them',{p:-.6}]]],
 ['A big player asks to feature #.',[['Get it ready',{f:-400,p:1.8}],['Skip it',{}]]]]};
const BIG = {
Service:[
 ['A hotel wants a month of work at a low price.',[['Take it',{bulk:[.5,.75]}],['Ask for full price',{L:[.35,'The hotel said yes','They’ll pay full price after all.',{f:900,p:1}]}],['Turn it down',{}]]],
 ['The Daily Bugle is ranking companies like yours.',[['Invite them over',{f:-700,q:.05,L:[.6,'You made the top three','The phone hasn’t stopped.',{p:5}]}],['Let them judge on their own',{L:[.35,'You ranked near the bottom','Ouch.',{p:-3}]}]]],
 ['A storm is coming tomorrow.',[['Stay open',{c:.2,L:[.4,'Somebody got hurt in the storm','You pay the hospital bill.',{f:-1200}]}],['Close early',{c:-.5,all:5}]]],
 ['The city offers a safety class.',[['Send everyone',{f:-600,c:-.4,q:.06}],['Too busy',{}]]],
 ['A customer wants to be a partner.',[['Give one free month for referrals',{f:-400,p:3}],['No',{}]]]],
Manufacturing:[
 ['Your factory can add a night shift.',[['Add it',{f:-800,c:.5,all:-6}],['Let people sleep',{all:3}]]],
 ['A supplier says prices go up next week.',[['Stock up now',{f:-1500,mat:.85}],['Wait and see',{L:[.5,'Materials cost more','The supplier wasn’t bluffing.',{mat:1.2}]}]]],
 ['The Daily Bugle wants to tour the factory.',[['Clean up and let them in',{f:-600,p:3}],['Say no',{p:-.5}],['Let them in now',{L:[.5,'The tour went badly','The photo is on the front page.',{p:-4}],p:2}]]],
 ['A safety inspector is coming.',[['Fix everything first',{f:-1200,q:.04}],['Hope for the best',{L:[.4,'You failed the inspection','Pay the fine.',{f:-3000}]}]]],
 ['A famous actor would hold your product for a photo.',[['Pay $2,000',{f:-2000,p:5}],['Too much money',{}]]]],
Software:[
 ['A bigger company wants to show ads in everything you make.',[['Take the money',{f:2500,p:-2}],['Keep it clean',{p:1}]]],
 ['Your team wants to rebuild the old code.',[['Let them',{hall:18,c:-.5}],['Keep building new things',{hall:-6}]]],
 ['Your servers are full.',[['Buy more',{f:-900,hall:8}],['Hope it holds',{L:[.5,'Everything went down','For six whole hours.',{hall:-20,p:-2}]}]]]],
Investing:[['A big customer wants a private meeting.',[['Meet them',{rep:1,f:-300}],['Too busy',{}]]],['A reporter asks how you make money.',[['Show the books',{rep:1}],['No comment',{L:[.4,'The story ran anyway','It didn’t look good.',{rep:-2}]}]]]],
Rental:[['A renter wants a week for the price of five days.',[['Deal',{f:300}],['No',{}]]],['Something came back scratched.',[['Charge them',{f:250,L:[.3,'They told everyone','Fewer people are calling.',{p:-2}]}],['Let it go',{p:1}]]]],
Corp:[
 ['The board wants to open another location.',[['Open it',{v:[.6,.05,-.04]}],['Not yet',{v:[.8,.006,-.01]}]]],
 ['Prices could go up 10%.',[['Raise them',{v:[.5,.045,-.05]}],['Hold steady',{v:[.9,.004,-.004]}]]],
 ['A rival is for sale.',[['Buy it',{v:[.5,.09,-.07]}],['Pass',{v:[.7,.004,-.01]}]]],
 ['Workers want better pay.',[['Pay more',{v:[.7,.02,-.015]}],['Refuse',{v:[.35,.03,-.05]}]]],
 ['The team has a new idea.',[['Go big',{v:[.45,.08,-.05]}],['Try it in one store',{v:[.75,.018,-.008]}],['Drop it',{v:[.9,0,-.006]}]]],
 ['The Daily Bugle found a problem.',[['Fix it in public',{v:[.7,.015,-.02]}],['Keep it quiet',{v:[.5,.01,-.07]}]]]]};
/* City companies: price, shares, % needed to be CEO, kind, profit a day, biggest owner. From the managing business page. */
const STK = [['City Pizza',142,10000,20,'Restaurant',71000,'Lego City'],['Daily Bugle News',160,10000,29,'News',80000,'J. Jonah Jameson'],['City Coffee',142,10000,20,'Restaurant',71000,'Lego City'],['Joe’s Garage',388,1000,25,'Vehicle repair',19400,'Joe Stockholm'],['Toys R Us',570,1000,25,'Toy shop',28500,'Nathan Hall'],['City Eats',132,10000,25,'Restaurant chain',66000,'Nathan Hall'],['Stark Industries',312,100000,51,'War machines and software',1560000,'Tony Stark'],['Jurassic Adventures',140,10000,25,'Vacations',70000,'Nathan Hall'],['Griffin Ranch',150,10000,25,'Farm',75000,'George Griffin'],['Crest Properties',154,1000,51,'Real estate',7735,'Jonathan Crest']];
