'use strict';
// Business data. Skills, pay and chances for jobs marked with no "x" come from the job cards. x:1 = new idea, not in the rules yet.
// job = the experience you need before you can do it on your own, any one of them: [job in JOBS, promotions]. 0 = you worked there a day.
// It follows the job cards. Work that only needs an ad on its card (cleaning, rides, pets, ads, hacking, dance, coaching, bounties, detective) has none.
// grp = work for a whole group at once: [who comes, [skill level, most people you can take]]. tier and mul are then the money for each person.
// co = what it's called as a company, does = what the workers do there, pr = what the price is, if that isn't clear.
// days = how many days one job takes ('die' = roll for it). The money comes when it's done.
// tier = [skill level, money per job]. ch = sixths chance of a client each day. fair/mat/cap/pay = numbers used once it becomes a company.
const SERV = {
clean:{n:'House cleaning',sk:{Organization:1},tier:[[1,150],[2,300],[3,500],[6,1500],[10,3000]],ch:3,fair:200,mat:40,cap:3,pay:100,sz:1,w:'Cleaner',it:'job',ph:'Top to bottom clean'},
deliver:{n:'Food delivery',job:[['Food delivery',0]],sk:{Athleticism:2},own:'a bike',tier:[[2,150]],die:1,ch:6,fair:150,mat:20,cap:4,pay:120,sz:1,w:'Rider',it:'delivery',its:'deliveries',ph:'Hot in ten minutes'},
uber:{n:'Uber and taxi rides',up:.09,sk:{Social:1},own:'a car',tier:[[1,50],[2,150],[3,400],[6,550],[10,2000]],die:1,ch:6,fair:120,mat:30,cap:6,pay:150,sz:1,w:'Driver',it:'ride',ph:'City ride'},
petcare:{n:'Pet training',up:.09,sk:{Pet:1},tier:[[1,50],[2,300],[3,400],[6,1000],[10,10000]],ch:5,fair:600,mat:60,cap:1.5,pay:250,sz:.95,w:'Pet trainer',it:'session',ph:'Good dog class'},
chef:{n:'Private chef',job:[['Kitchen porter',4]],sk:{Cooking:5},mul:200,ch:4,fair:500,mat:130,cap:1.8,pay:250,sz:.9,w:'Chef',it:'dinner',ph:'Dinner at your house'},
photo:{n:'Photography',job:[['News photographer',1]],sk:{Photography:1},mul:100,ch:4,fair:350,mat:30,cap:2,pay:200,sz:.9,w:'Photographer',it:'shoot',ph:'Family photo shoot'},
video:{n:'Video making',job:[['News photographer',1]],sk:{Photography:5},tier:[[5,1500]],ch:1,fair:1500,mat:150,cap:.6,pay:400,sz:.8,w:'Videographer',it:'video',ph:'Wedding video'},
edit:{n:'Editing',job:[['Newspaper editor',0]],sk:{Technology:5},tier:[[5,650]],ch:5,fair:650,mat:30,cap:1.2,pay:300,sz:.8,w:'Editor',it:'edit',ph:'Fast cuts'},
adv:{n:'Advertising agency',sk:{Technology:5},own:'a computer',tier:[[1,150],[2,1000],[3,4000],[6,6000],[10,7000]],ch:3,fair:1800,mat:200,cap:.7,pay:500,sz:.8,w:'Ad agent',it:'campaign',ph:'Get noticed package'},
hack:{n:'Hacking for hire',sk:{Technology:5},tier:[[5,500],[7,1500],[8,3000],[10,10000]],days:'die',ch:3,fair:2200,mat:150,cap:.6,pay:650,sz:.7,w:'Hacker',it:'job',ph:'Security test'},
teach:{n:'Tutoring',job:[['Teacher',1]],sk:{Social:2,Intelligence:2},mul:50,grp:['student',[[2,3],[8,4],[14,5]]],ch:6,fair:220,mat:20,cap:3,pay:150,sz:1,w:'Teacher',it:'lesson',ph:'Homework help'},
dance:{n:'Dance studio',sk:{Acting:3},own:'the dance studio for the day',tier:[[3,150],[6,350],[8,750],[10,1000],[12,1500],[14,2000],[16,3000]],grp:['student',[[3,3],[14,4],[16,5]]],ch:3,fair:300,mat:40,cap:2.5,pay:200,sz:.8,w:'Dance teacher',it:'class',its:'classes',ph:'Beginner class'},
act:{n:'Acting',job:[['Actor',1]],sk:{Acting:5},tier:[[5,650]],ch:5,fair:900,mat:60,cap:1,pay:400,sz:.7,w:'Actor',it:'show',ph:'Birthday superhero'},
coach:{n:'Skill coaching',any:10,own:'a computer',tier:[[10,350],[11,750],[12,1000],[13,1500],[14,2000],[16,3000]],grp:['student',[[10,1],[13,2]]],ch:3,fair:700,mat:30,cap:1.3,pay:400,sz:.7,w:'Coach',it:'lesson',ph:'Learn from the best'},
sales:{n:'Car sales',job:[['Car salesman',0]],sk:{Debate:2},mul:200,ch:2,fair:800,mat:120,cap:1,pay:300,sz:.8,w:'Car crew',it:'car',ph:'Shiny used car',co:'Car dealership',pr:'What you keep of each car',does:'They clean the cars, take people on test drives and hand over the keys.'},
realtor:{n:'Realtor office',job:[['Realtor',1]],sk:{Debate:5},own:'a $500 license',mul:300,ch:2,fair:1600,mat:120,cap:.7,pay:450,sz:.8,w:'Realtor',it:'sale',ph:'Sold in a week'},
build:{n:'Construction crew',job:[['Construction apprentice',1]],sk:{Hardworking:8},mul:300,days:2,ch:5,fair:1200,mat:450,cap:1,pay:300,sz:1.1,w:'Builder',it:'job',ph:'New porch'},
arch:{n:'Architecture',job:[['Construction apprentice',2]],sk:{Hardworking:8},mul:700,days:3,ch:1,fair:3500,mat:300,cap:.35,pay:600,sz:.6,w:'Architect',it:'design',ph:'Dream house plans'},
land:{n:'Landscaping',job:[['Construction apprentice',2]],sk:{Hardworking:8},mul:350,days:2,ch:4,fair:450,mat:110,cap:1.8,pay:200,sz:1,w:'Landscaper',it:'yard',ph:'Weekend yard makeover'},
fix:{n:'Car repair',job:[['Car repairman',1]],sk:{Hardworking:4},mul:450,ch:3,fair:900,mat:330,cap:1.3,pay:250,sz:1,w:'Mechanic',it:'repair',ph:'Fixed by Friday'},
pilot:{n:'Private flights',job:[['Pilot trainee',1]],sk:{Flying:10},own:'a helicopter or plane',mul:1150,ch:2,fair:9000,mat:3800,cap:.4,pay:1500,sz:.6,w:'Pilot',it:'flight',ph:'Fly over the city'},
bounty:{n:'Bounty hunting',up:.12,or:{Fighting:5,Aiming:5},tier:[[5,3000],[6,6000],[10,10000]],ch:3,fair:3000,mat:300,cap:.55,pay:900,sz:.6,w:'Bounty hunter',it:'catch',its:'catches',ph:'We always find them'},
law:{n:'Law office',job:[['Amateur lawyer',1]],sk:{Debate:5},mul:250,ch:3,fair:1500,mat:100,cap:.8,pay:550,sz:1,w:'Lawyer',it:'case',ph:'Case review'},
guards:{n:'Bodyguards for hire',job:[['Police officer trainee',1],['Dojo helper',1]],sk:{Fighting:4},mul:150,ch:4,fair:900,mat:80,cap:1,pay:350,sz:1,w:'Bodyguard',it:'booking',ph:'Night escort',x:1},
sitter:{n:'Babysitting',sk:{Social:2},mul:60,grp:['kid',[[2,2],[8,3],[14,4]]],ch:5,fair:180,mat:10,cap:3,pay:120,sz:.9,w:'Babysitter',it:'evening',ph:'Date night sitter',x:1},
gym:{n:'Personal training',job:[['Dojo helper',1],['Lifeguard',1]],sk:{Athleticism:4},mul:90,grp:['person',[[4,3],[8,4],[14,5]]],ch:4,fair:320,mat:20,cap:2,pay:200,sz:.8,w:'Trainer',it:'workout',ph:'30-day shape up',x:1},
party:{n:'Party planning',job:[['Receptionist',1],['Florist',1]],sk:{Social:3,Organization:2},mul:250,ch:2,fair:1600,mat:500,cap:.7,pay:350,sz:.8,w:'Planner',it:'party',its:'parties',ph:'Pirate birthday',x:1},
music:{n:'DJ and live music',job:[['Bartender',1],['Actor',0]],sk:{Acting:2,Social:2},mul:200,ch:2,fair:1100,mat:90,cap:.8,pay:350,sz:.7,w:'Musician',it:'gig',ph:'Rooftop set',x:1},
detect:{n:'Private detective',sk:{Intelligence:4},mul:300,ch:2,fair:1900,mat:150,cap:.6,pay:450,sz:.6,w:'Detective',it:'case',ph:'Find out the truth',x:1},
move:{n:'Moving crew',job:[['Construction apprentice',0],['Field worker',0],['Fishing boat crew',0]],sk:{Hardworking:3},mul:120,ch:4,fair:700,mat:140,cap:1.3,pay:200,sz:.9,w:'Mover',it:'move',ph:'Packed in a day',x:1},
nurse:{n:'Home nursing',job:[['Nurse trainee',1]],sk:{Medical:4},mul:250,ch:4,fair:1100,mat:140,cap:1,pay:500,sz:.9,w:'Nurse',it:'visit',ph:'Doctor at your door',x:1},
books:{n:'Bookkeeping',job:[['Bank teller',1]],sk:{'Money managing':3},mul:150,ch:4,fair:550,mat:20,cap:1.5,pay:300,sz:.9,w:'Accountant',it:'client',ph:'Taxes done for you',x:1},
tour:{n:'City tours',job:[['Taxi driver',1],['Safari guide',0]],sk:{Social:3},mul:70,grp:['visitor',[[3,3],[8,4],[14,6]]],ch:5,fair:240,mat:20,cap:3,pay:150,sz:.8,w:'Guide',it:'tour',ph:'Daily Bugle to the beach',x:1},
garden:{n:'Garden care',job:[['Field worker',1],['Florist',1]],sk:{Farming:2},mul:110,ch:4,fair:260,mat:50,cap:2.6,pay:150,sz:.8,w:'Gardener',it:'garden',ph:'Green in a week',x:1},
lock:{n:'Locks and alarms',job:[['Tower intern',1],['Mall toy worker',2]],sk:{Technology:3},mul:180,ch:3,fair:800,mat:260,cap:1.2,pay:250,sz:.8,w:'Installer',it:'install',ph:'Nobody gets in',x:1},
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
clothes:{n:'Clothes and shoes',one:'Clothing maker',sk:'Social',lv:3,w:'Tailor',civ:'Shoppers',big:'Uniforms',shop:'The Mall',m:'Cloth',mr:12,mf:.36,soft:.03,comp:.95,far:16,show:'the stage at the Palace Cinema',hard:'Styles change every 6 days. Guess right and everybody wants it',
 civT:[['T-shirt',60,'Stud Street'],['Jeans',120,'Blue Thread Co.'],['Sneakers',180,'Skate Bros'],['Winter coat',400,'Forest Works'],['Evening gown',2500,'Maison Brick']],
 bigT:[['School uniform',90,'Stud Street'],['Police uniform',450,'Blue Thread Co.'],['Firefighter suit',2200,'Big Red Trucks'],['Hero costume',9000,'Maison Brick']],
 br:{Look:['Better colors','Designer cut','Made for movie stars','In a museum'],Comfort:['Softer','Stretches','Fits everybody','Like wearing a cloud'],Tough:['Double stitched','Rip proof','Fire proof','Claw proof'],Pockets:['One more pocket','Hidden pocket','Pocket for a phone','Holds a whole sandwich'],Weather:['Dries fast','Rain proof','Warm in snow','Warm in space']},
 buy:['The school','Lego City Police','Boutique Hotel','State fire department','National airline','Paris fashion week'],risk:'A loose thread'},
bricks:{n:'Building supplies',one:'Building supplier',sk:'Organization',lv:4,w:'Brick maker',civ:'Builders',big:'City projects',shop:'The old repair shop',m:'Clay and cement',mr:30,mf:.46,soft:0,comp:1,far:20,show:'the building site by Town Hall',hard:'Steady sales, and big city projects you have to bid on',
 civT:[['Box of bricks',150,'Red Clay Co.'],['Window',350,'Clear View Glass'],['Front door',700,'Forest Works'],['Kitchen set',6000,'Home Studs'],['Swimming pool',18000,'Home Studs']],
 bigT:[['Truck of concrete',1800,'Red Clay Co.'],['Steel beams',4000,'Castle Guard Co.'],['Elevator',45000,'Sky Works'],['Bridge section',120000,'Castle Guard Co.']],
 br:{Strength:['Harder mix','Steel inside','Holds a truck','Holds a T-rex'],Weather:['Rain proof','Storm proof','Fire proof','Earthquake proof'],Speed:['Clicks together','Half the time','One person can do it','Builds itself'],Looks:['New colors','Looks like stone','Famous architect','People take photos'],Cheap:['Simple mold','Bigger oven','No waste','Costs pennies']},
 buy:['Town Hall','Crest Properties','Hospital','State road office','National rail','Dubai towers'],risk:'Cracks in it'},
jewels:{n:'Jewelry and watches',one:'Jeweler',sk:'Money managing',lv:3,w:'Jeweler',civ:'Shoppers',big:'Collectors',shop:'Boutique Hotel',m:'Gold and gems',mr:150,mf:.5,soft:0,comp:1,far:24,show:'the Boutique Hotel ballroom',hard:'Gold and gem prices move every day, and thieves know where you are',
 civT:[['Silver ring',400,'Two Moons Silver'],['Wrist watch',1200,'Tick & Stud'],['Gold necklace',2500,'Golden Tile'],['Diamond earrings',6000,'Golden Tile'],['Engagement ring',9000,'Two Moons Silver']],
 bigT:[['Trophy cup',3000,'Tick & Stud'],['Championship ring',8000,'Golden Tile'],['Crystal chandelier',40000,'Clear View Glass'],['Museum crown',150000,'Golden Tile']],
 br:{Shine:['Polished twice','Catches the light','Seen across a room','Glows in the dark'],Craft:['Cleaner edges','Made by hand','Signed by the maker','Nobody knows how you did it'],Rare:['Numbered','Only a hundred','Only ten','The only one'],Secret:['Opens up','Hides a note','Hides a camera','Calls for help'],Clasp:['Won’t fall off','Thief proof','Knows its owner','Finds its way home']},
 buy:['Boutique Hotel','Palace Cinema','The hockey league','State museum','National jewelry chain','The Queen of England'],risk:'A stone that falls out'},
robots:{n:'Robots',one:'Robot maker',sk:'Technology',lv:6,w:'Engineer',civ:'Homes',big:'Factories and cities',shop:'Tech shop',m:'Motors and chips',mr:110,mf:.36,soft:.12,comp:1.05,far:28,show:'the roof of the Tech shop',hard:'They can work in your other companies. Make them too smart and they stop listening',
 civT:[['Robot vacuum',600,'Beep Works'],['Lawn robot',1500,'Beep Works'],['Homework robot',2400,'ClickTel'],['Delivery robot',6000,'Zip Rides'],['Robot butler',25000,'Tin Friend Co.']],
 bigT:[['Warehouse robot',18000,'Beep Works'],['Factory arm',30000,'Tin Friend Co.'],['Firefighting robot',75000,'Big Red Trucks'],['Giant building robot',400000,'Hammer Works']],
 br:{Hands:['Better grip','Picks up an egg','Ties your shoes','Plays the piano'],Brain:['Follows a list','Learns your house','Plans the day','Thinks for itself'],Battery:['Lasts all day','Charges itself','Runs on sunlight','Never stops'],Manners:['Says please','Tells jokes','Knows when to be quiet','Everybody’s favorite'],Tough:['Rubber wheels','Rain proof','Falls down stairs','Stops a car']},
 buy:['Dunder Mifflin','Fire Station','Hospital','State post office','National car factory','Tokyo Rail'],risk:'It won’t turn off'},
space:{n:'Rockets and space',one:'Space company',sk:'Intelligence',lv:6,w:'Rocket scientist',civ:'Space fans',big:'Space agencies',shop:'Tech shop',m:'Metal and rocket fuel',mr:200,mf:.42,soft:.06,comp:1,far:30,show:'the launch pad on the beach',hard:'Sell space gear to pay for rockets. Launches pay the most, if they don’t blow up',
 civT:[['Model rocket',300,'Playwell'],['Telescope',900,'Clear View Glass'],['Satellite phone',1800,'Snap Wireless'],['Zero gravity ride',8000,'Sky Works'],['Space suit',40000,'Moon Base Supply']],
 bigT:[['Weather balloon',2500,'Sky Works'],['Satellite kit',60000,'Moon Base Supply'],['Rocket engine',150000,'Hammer Works'],['Moon rover',300000,'Moon Base Supply']],
 br:{Engine:['More push','Burns cleaner','Starts again in space','Faster than light, almost'],Shield:['Heat tiles','Ice proof','Meteor proof','Flies through the sun'],Range:['Edge of space','Around the Earth','To the moon','To Mars'],Air:['An hour of air','A day of air','Makes its own air','Grows a garden'],Reuse:['Parachute','Lands on the beach','Flies again tomorrow','Never wears out']},
 buy:['The school','Daily Bugle News','Lego City Police','State weather office','National space agency','Japan’s space agency'],risk:'A fuel leak'},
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
const LICS = {Service:[5000,'Any freelance job, turned into a company'],Manufacturing:[7500,'Make anything: weapons, food, clothes, robots, rockets'],Software:[15000,'Apps, games, and software for your products'],Investing:[10000,'Raise money, use it for anything, and pay it back on time'],Rental:[2500,'Rent out vehicles, pets and more']};
const ADS = {small:['Small newspaper ad',350,1],large:['Large newspaper ad',550,2],van:['News van interview',1050,3.2],bugle:['Daily Bugle interview',3000,5.5]};
const LOCS = [['A quiet back street',0,0],['Near the Gun Shop',1050,1.6],['Small city center',5000,3.6],['Beach',10000,5.5],['Mall',25000,9],['Main Street',30000,10.5]];
const AIM = {cheap:['Bargain hunters','They care about price.'],best:['People who want the best','They care about quality.'],trust:['People who want a name they know','They care about how famous you are.']};
const WHO = {cut:['Always cuts prices','Wait them out. They run out of money first.'],copy:['Copies everyone','Patent your work before you launch.'],dirty:['Plays dirty','Keep your team happy. They steal workers.'],solid:['Slow and steady','They never start fights, so win on quality.']};
const RNAMES = ['Hall & Sons','Moretti Group','Red Stud Co.','Baseplate Bros.','Snap Company','Corner Works','Tall Brick Inc.','Two Stud Co.','Castle & Co.','Night Owl Co.','Yellow Head Inc.','Clutch Power Co.','Bright Tile Co.','Spotless Sam’s','Griffin & Crest'];
const PEOPLE = ['Mia','Otis','Priya','Hank','Lola','Theo','Wren','Gus','Nadia','Felix','June','Marco','Ivy','Boone','Sasha','Rex','Tilly','Omar','Pearl','Dex','Cleo','Walt','Nico','Faye'];
/* Choices. Each option: [label, effect]. f money, p fame, m mood, q quality for a few days, w raise, c work done today, L what can come back later: [chance, title, text, effect].
   A third entry means only that type of factory gets the question. */
const SMALL = {
Service:[ // The job offer has to stay number 3, see POACH in biz.js
 ['$ wants Friday off, but a big client booked today.',[['Say yes',{m:9,c:-.5}],['Say no',{m:-12}],['Pay extra to stay',{f:-150,m:4}]]],
 ['A customer says $ was rude.',[['Say sorry and give a refund',{f:-200,p:.4}],['Back $ up',{m:8,p:-.5}],['Ignore it',{L:[.5,'The rude review spread','People are sharing it.',{p:-2.5}]}]]],
 ['$ found a faster way to work. It skips a step.',[['Try it',{c:.3,L:[.35,'That skipped step mattered','A customer wants their money back.',{f:-700,p:-1.5}]}],['Do it the right way',{q:.03}]]],
 ['A rival offered $ a job.',[['Give a 6% raise',{w:1,m:14}],['Remind $ why you’re better',{L:[.3,'$ left for a rival','They took the other job.',{quit:1}]}]]],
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
 ['A worker has an idea for #.',[['Let them try',{f:-400,q:.05}],['Stick to the plan',{all:-4}]]],
 ['A movie star wore # and spilled soup on it.',[['Send a new one for free',{f:-400,p:2}],['Send them the bill',{f:300,p:-1.2}]],'clothes'],
 ['The color of # comes off in the wash.',[['Take them all back',{f:-1100,p:.6}],['Call it “vintage”',{p:1,L:[.5,'Everybody’s laundry is pink','They know it was #.',{f:-1800,p:-3}]}]],'clothes'],
 ['A shop wants every size of #, even the tiny ones.',[['Make them all',{f:-500,p:1.8}],['Only the normal sizes',{p:-.3}]],'clothes'],
 ['A builder says # doesn’t fit with anybody else’s.',[['Change the mold',{f:-800,q:.05}],['Tell them to use a hammer',{p:-.7}]],'bricks'],
 ['Rain got into the pile of #.',[['Dry it all out',{f:-300,c:-.4}],['Ship it wet',{L:[.5,'# cracked in the sun','The builder sent you photos.',{f:-2400,p:-2.5}]}]],'bricks'],
 ['A kid built a castle out of # in your parking lot.',[['Put it on a poster',{f:-250,p:1.7}],['Take it down',{p:-.5}]],'bricks'],
 ['A customer says the stone in # is glass.',[['Test it in front of them',{f:-200,p:1}],['Swap it and say nothing',{f:-700,L:[.3,'They told the Daily Bugle','“Is anything they sell real?”',{p:-3}]}]],'jewels'],
 ['A scratch on # that only you can see.',[['Start over',{f:-900,q:.04}],['Sell it',{L:[.3,'Somebody else saw the scratch','They want their money back.',{f:-1600,p:-1.5}]}]],'jewels'],
 ['Somebody nervous wants # today, and they’re a little short.',[['Let them have it',{f:-300,p:1.4}],['Full price',{}]],'jewels'],
 ['# followed a customer to work.',[['Fix how it listens',{f:-700,q:.03}],['Call it loyal',{p:.8,L:[.4,'# followed them on a date','They’re not laughing.',{f:-1500,p:-2}]}]],'robots'],
 ['A kid taught # a bad word.',[['Wipe its memory',{f:-400}],['Leave it. It’s funny',{p:1.4,L:[.35,'# said it to the principal','Parents are calling.',{p:-3}]}]],'robots'],
 ['# asked the team what it’s for.',[['Answer it',{c:-.3,q:.05}],['Turn it off and on again',{}]],'robots'],
 ['A bolt was left over after they built #.',[['Take it apart and look',{f:-900,c:-.4}],['It’s probably a spare',{L:[.45,'# fell apart','It was not a spare.',{f:-3200,p:-3}]}]],'space'],
 ['A school wants to see # up close.',[['Bring it to them',{f:-350,p:1.7}],['Too busy',{p:-.2}]],'space'],
 ['The team wants to test # in the freezer truck.',[['Rent the truck',{f:-600,q:.05}],['It gets cold enough outside',{}]],'space']],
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
 ['A famous actor would hold your product for a photo.',[['Pay $2,000',{f:-2000,p:5}],['Too much money',{}]]],
 ['A famous designer wants to put their name on your clothes.',[['Pay them $4,000',{f:-4000,p:6,q:.05}],['Your name is enough',{}]],'clothes'],
 ['The Mall wants last month’s clothes gone.',[['Give them to the hospital',{f:-700,p:2.5}],['Sell them for almost nothing',{f:900,p:-1}]],'clothes'],
 ['The oven has to run all night to stay hot.',[['Run it all night',{f:-700,c:.45}],['Let it cool',{all:3}]],'bricks'],
 ['The city wants to name a street after whoever fixes it.',[['Fix the street',{f:-2500,p:6}],['Let somebody else',{}]],'bricks'],
 ['A princess wants to borrow your best piece for a party.',[['Lend it to her',{p:4,L:[.25,'It never came back','She says she never had it.',{f:-5000}]}],['Say no politely',{}]],'jewels'],
 ['Somebody offers you gold with no papers.',[['Buy it cheap',{f:2500,L:[.35,'It was stolen gold','The police want it back, and a fine.',{f:-6000,p:-4}]}],['Send them away',{p:.3}]],'jewels'],
 ['Workers around the city say robots take their jobs.',[['Pay to teach them to fix robots',{f:-2000,p:4}],['Ignore them',{L:[.5,'They blocked your front door','Nothing went in or out all day.',{f:-2500,p:-3}]}]],'robots'],
 ['The Tech shop wants a robot to run the store for a day.',[['Send your best one',{f:-500,L:[.7,'The robot sold everything','There’s a line outside.',{p:5}]}],['Too risky',{}]],'robots'],
 ['An astronaut offers to talk about your company on TV.',[['Pay $3,000',{f:-3000,p:6}],['Too much money',{}]],'space'],
 ['Something small hit the building last night. It came from space.',[['Study it',{f:-1000,q:.08}],['Sell it to a museum',{f:3500}]],'space']],
Software:[
 ['A bigger company wants to show ads in everything you make.',[['Take the money',{f:2500,p:-2}],['Keep it clean',{p:1}]]],
 ['Your team wants to rebuild the old code.',[['Let them',{hall:18,c:-.5}],['Keep building new things',{hall:-6}]]],
 ['Your servers are full.',[['Buy more',{f:-900,hall:8}],['Hope it holds',{L:[.5,'Everything went down','For six whole hours.',{hall:-20,p:-2}]}]]]],
Investing:[['A big customer wants a private meeting.',[['Meet them',{rep:.5,f:-300}],['Too busy',{}]]],['A reporter asks how you make money.',[['Show the books',{rep:.5}],['No comment',{L:[.4,'The story ran anyway','It didn’t look good.',{rep:-2}]}]]]],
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
