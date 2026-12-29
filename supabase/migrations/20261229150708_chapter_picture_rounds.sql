-- Add only new illustrated activities. Never update or replace existing attempts.
do $rounds$
declare
  item jsonb;
  parent_id uuid;
  exercise_key uuid;
  picture_skill uuid;
begin
  insert into public.skills (code, display_name)
  values ('chapter-picture-reading', 'Picture reading')
  on conflict (code) do nothing;
  select id into strict picture_skill from public.skills where code = 'chapter-picture-reading';

  for item in select value from jsonb_array_elements($bank$
[
{"chapter":2,"title":"Heroes on the March","description":"Choose a hero’s equipment, follow the route and read accounts of victory.","cover":5,"id":"ec217830-0358-47da-bbfe-18d9fa1c7101","chapterTitle":"Roman Heroes","questions":[
  {"prompt":"Choose the picture for gladius.","options":["spear","I ran","river","sword"],"visual":{"tiles":[1,5,3,0]},"answer":"sword","position":1},
  {"prompt":"Choose the picture for hasta.","options":["spear","I threw","arrow","forest"],"visual":{"tiles":[1,6,2,4]},"answer":"spear","position":2},
  {"prompt":"Choose the picture for sagitta.","options":["river","arrow","I won","I ran"],"visual":{"tiles":[3,2,7,5]},"answer":"arrow","position":3},
  {"prompt":"Choose the picture for flūmen.","options":["I threw","sword","forest","river"],"visual":{"tiles":[6,0,4,3]},"answer":"river","position":4},
  {"prompt":"Choose the picture for silva.","options":["I won","spear","I ran","forest"],"visual":{"tiles":[7,1,5,4]},"answer":"forest","position":5},
  {"prompt":"Choose the picture for cucurrī.","options":["I threw","I ran","arrow","sword"],"visual":{"tiles":[6,5,2,0]},"answer":"I ran","position":6},
  {"prompt":"Choose the picture for iēcī.","options":["I threw","river","I won","spear"],"visual":{"tiles":[6,3,7,1]},"answer":"I threw","position":7},
  {"prompt":"Choose the picture for vīcī.","options":["arrow","I won","sword","forest"],"visual":{"tiles":[2,7,0,4]},"answer":"I won","position":8},
  {"prompt":"Name the picture: a short blade with a hilt.","options":["flūmen","sagitta","gladius","silva"],"visual":{"tile":0},"answer":"gladius","position":9},
  {"prompt":"Name the picture: a feathered shaft.","options":["sagitta","gladius","flūmen","silva"],"visual":{"tile":2},"answer":"sagitta","position":10},
  {"prompt":"Name the picture: a winding waterway.","options":["sagitta","silva","flūmen","gladius"],"visual":{"tile":3},"answer":"flūmen","position":11},
  {"prompt":"Name the picture: a path between trees.","options":["flūmen","sagitta","silva","gladius"],"visual":{"tile":4},"answer":"silva","position":12},
  {"prompt":"Which phrase means across this river?","options":["in flūmen","ad flūmen","trāns flūmen","prope flūmen"],"visual":{"tile":3},"answer":"trāns flūmen","position":13},
  {"prompt":"The hero runs through this wood. Choose the route.","options":["per silvam","prope silvam","ad silvam","contrā silvam"],"visual":{"tile":4},"answer":"per silvam","position":14},
  {"prompt":"The hero goes into the river. Which phrase fits?","options":["ad flūmen","in flūmen","prope flūmen","trāns flūmen"],"visual":{"tile":3},"answer":"in flūmen","position":15},
  {"prompt":"The hero stays near the wood. Which phrase fits?","options":["in silvam","per silvam","prope silvam","trāns silvam"],"visual":{"tile":4},"answer":"prope silvam","position":16},
  {"prompt":"The soldier says “I threw the spear.” Choose his account.","options":["hastam cēpī.","hastam iēcī.","gladium cēpī.","sagittam iēcī."],"visual":{"tile":6},"answer":"hastam iēcī.","position":17},
  {"prompt":"The runner speaks for the whole group. How does he say “we ran”?","options":["cucurrimus","cucurrī","cucurrērunt","cucurrit"],"visual":{"tile":5},"answer":"cucurrimus","position":18},
  {"prompt":"The victor points to his companions. How does he say “they won”?","options":["vīcērunt","vīcimus","vīcit","vīcī"],"visual":{"tile":7},"answer":"vīcērunt","position":19},
  {"prompt":"The sword is huge. Which adjective agrees with gladius?","options":["ingentia","ingentēs","ingentem","ingēns"],"visual":{"tile":0},"answer":"ingēns","position":20}
]},
{"chapter":3,"title":"Gods and Landscapes","description":"Recognise Roman gods, then follow a journey from the sea to the mountains.","cover":13,"id":"ec217830-0358-47da-bbfe-18d9fa1c7102","chapterTitle":"Roman Gods","questions":[
  {"prompt":"Choose the picture for equus.","options":["goddess of the hearth","horse","sky","mountain"],"visual":{"tiles":[13,8,11,9]},"answer":"horse","position":1},
  {"prompt":"Choose the picture for mōns.","options":["two-faced god","household gods","mountain","sea"],"visual":{"tiles":[12,14,9,10]},"answer":"mountain","position":2},
  {"prompt":"Choose the picture for mare.","options":["goddess of the hearth","sea","sky","I climb"],"visual":{"tiles":[13,10,11,15]},"answer":"sea","position":3},
  {"prompt":"Choose the picture for caelum.","options":["two-faced god","sky","household gods","horse"],"visual":{"tiles":[12,11,14,8]},"answer":"sky","position":4},
  {"prompt":"Choose the picture for Iānus.","options":["goddess of the hearth","two-faced god","mountain","I climb"],"visual":{"tiles":[13,12,9,15]},"answer":"two-faced god","position":5},
  {"prompt":"Choose the picture for Vesta.","options":["household gods","goddess of the hearth","sea","horse"],"visual":{"tiles":[14,13,10,8]},"answer":"goddess of the hearth","position":6},
  {"prompt":"Choose the picture for Penātēs.","options":["sky","I climb","mountain","household gods"],"visual":{"tiles":[11,15,9,14]},"answer":"household gods","position":7},
  {"prompt":"Choose the picture for ascendō.","options":["sea","horse","I climb","two-faced god"],"visual":{"tiles":[10,8,15,12]},"answer":"I climb","position":8},
  {"prompt":"Name the picture: a galloping animal.","options":["caelum","mare","mōns","equus"],"visual":{"tile":8},"answer":"equus","position":9},
  {"prompt":"Name the picture: a snow-covered peak.","options":["caelum","equus","mōns","mare"],"visual":{"tile":9},"answer":"mōns","position":10},
  {"prompt":"Name the picture: waves on the open water.","options":["equus","caelum","mōns","mare"],"visual":{"tile":10},"answer":"mare","position":11},
  {"prompt":"Name the picture: clouds overhead.","options":["mōns","caelum","equus","mare"],"visual":{"tile":11},"answer":"caelum","position":12},
  {"prompt":"The two faces look both ways. Which god of beginnings is this?","options":["Penātēs","Iānus","equus","Vesta"],"visual":{"tile":12},"answer":"Iānus","position":13},
  {"prompt":"Who tends this sacred hearth?","options":["Vesta","Iānus","mōns","Penātēs"],"visual":{"tile":13},"answer":"Vesta","position":14},
  {"prompt":"Which plural name belongs to the gods of this household shrine?","options":["Vesta","Iānus","mare","Penātēs"],"visual":{"tile":14},"answer":"Penātēs","position":15},
  {"prompt":"Which infinitive describes the traveller going up the steps?","options":["dēscendere","ascendere","pugnāre","audīre"],"visual":{"tile":15},"answer":"ascendere","position":16},
  {"prompt":"Choose the phrase for down from this mountain.","options":["cum monte","in caelō","in monte","dē monte"],"visual":{"tile":9},"answer":"dē monte","position":17},
  {"prompt":"Which phrase means with the horse?","options":["in equō","ab equō","cum equō","cum monte"],"visual":{"tile":8},"answer":"cum equō","position":18},
  {"prompt":"Which phrase means out of the sea?","options":["dē monte","cum equō","in marī","ex marī"],"visual":{"tile":10},"answer":"ex marī","position":19},
  {"prompt":"The traveller was climbing. Choose the imperfect for one person.","options":["ascendere","ascendēbant","ascendēbat","ascendō"],"visual":{"tile":15},"answer":"ascendēbat","position":20}
]},
{"chapter":4,"title":"Hercules and the Temple","description":"Spot gifts and treasures, then read about Hercules and Cerberus.","cover":21,"id":"ec217830-0358-47da-bbfe-18d9fa1c7103","chapterTitle":"Favour and Punishment","questions":[
  {"prompt":"Choose the picture for templum.","options":["temple","gift","hero in a lion skin","field"],"visual":{"tiles":[16,19,21,17]},"answer":"temple","position":1},
  {"prompt":"Choose the picture for ager.","options":["money","field","three-headed dog","gold"],"visual":{"tiles":[20,17,22,18]},"answer":"field","position":2},
  {"prompt":"Choose the picture for aurum.","options":["gold","I build","hero in a lion skin","gift"],"visual":{"tiles":[18,23,21,19]},"answer":"gold","position":3},
  {"prompt":"Choose the picture for dōnum.","options":["money","gift","three-headed dog","temple"],"visual":{"tiles":[20,19,22,16]},"answer":"gift","position":4},
  {"prompt":"Choose the picture for pecūnia.","options":["money","I build","field","hero in a lion skin"],"visual":{"tiles":[20,23,17,21]},"answer":"money","position":5},
  {"prompt":"Choose the picture for Herculēs.","options":["hero in a lion skin","gold","three-headed dog","temple"],"visual":{"tiles":[21,18,22,16]},"answer":"hero in a lion skin","position":6},
  {"prompt":"Choose the picture for Cerberus.","options":["gift","I build","three-headed dog","field"],"visual":{"tiles":[19,23,22,17]},"answer":"three-headed dog","position":7},
  {"prompt":"Choose the picture for aedificō.","options":["temple","gold","I build","money"],"visual":{"tiles":[16,18,23,20]},"answer":"I build","position":8},
  {"prompt":"Name the picture: columns and a pediment.","options":["templum","ager","pecūnia","aurum"],"visual":{"tile":16},"answer":"templum","position":9},
  {"prompt":"Name the picture: wheat ready to harvest.","options":["aurum","pecūnia","templum","ager"],"visual":{"tile":17},"answer":"ager","position":10},
  {"prompt":"Name the picture: a precious yellow metal.","options":["ager","templum","pecūnia","aurum"],"visual":{"tile":18},"answer":"aurum","position":11},
  {"prompt":"Name the picture: silver coins in a purse.","options":["ager","aurum","templum","pecūnia"],"visual":{"tile":20},"answer":"pecūnia","position":12},
  {"prompt":"Which name belongs to the hero wearing a lion skin?","options":["Herculēs","Evander","Hannibal","Augustus"],"visual":{"tile":21},"answer":"Herculēs","position":13},
  {"prompt":"Which name belongs to the three-headed guard dog?","options":["Cācus","Cerberus","Fabius","Evander"],"visual":{"tile":22},"answer":"Cerberus","position":14},
  {"prompt":"The builder was building. Choose the imperfect for one worker.","options":["aedificāmus","aedificō","aedificābant","aedificābat"],"visual":{"tile":23},"answer":"aedificābat","position":15},
  {"prompt":"He was carrying the gift. Complete dōnum ___.","options":["ferēbat","volēbat","ferēbant","poterat"],"visual":{"tile":19},"answer":"ferēbat","position":16},
  {"prompt":"They wanted the gold. Complete aurum ___.","options":["volēbant","nōlēbant","volēbat","ferēbant"],"visual":{"tile":18},"answer":"volēbant","position":17},
  {"prompt":"He had the money. Complete pecūniam ___.","options":["dabat","habēbat","dabant","habēbant"],"visual":{"tile":20},"answer":"habēbat","position":18},
  {"prompt":"You are asking where the temple was. Choose the question word.","options":["ubi","cūr","quod","quandō"],"visual":{"tile":16},"answer":"ubi","position":19},
  {"prompt":"Cerberus was cruel. Which adjective describes the dog?","options":["crūdēlis","perterritus","trīstis","miser"],"visual":{"tile":22},"answer":"crūdēlis","position":20}
]},
{"chapter":5,"title":"A Day at the Games","description":"Explore the city, the market and the chariot races with Scorpus.","cover":29,"id":"ec217830-0358-47da-bbfe-18d9fa1c7104","chapterTitle":"Festivals, Games and Shows","questions":[
  {"prompt":"Choose the picture for aqua.","options":["wine","city","water","charioteer"],"visual":{"tiles":[25,27,24,29]},"answer":"water","position":1},
  {"prompt":"Choose the picture for vīnum.","options":["country house","wine","I eat","farmer"],"visual":{"tiles":[26,25,30,28]},"answer":"wine","position":2},
  {"prompt":"Choose the picture for vīlla.","options":["shop","charioteer","country house","city"],"visual":{"tiles":[31,29,26,27]},"answer":"country house","position":3},
  {"prompt":"Choose the picture for urbs.","options":["I eat","farmer","water","city"],"visual":{"tiles":[30,28,24,27]},"answer":"city","position":4},
  {"prompt":"Choose the picture for agricola.","options":["farmer","charioteer","shop","wine"],"visual":{"tiles":[28,29,31,25]},"answer":"farmer","position":5},
  {"prompt":"Choose the picture for Scorpus.","options":["charioteer","country house","water","I eat"],"visual":{"tiles":[29,26,24,30]},"answer":"charioteer","position":6},
  {"prompt":"Choose the picture for cōnsūmō.","options":["wine","city","I eat","shop"],"visual":{"tiles":[25,27,30,31]},"answer":"I eat","position":7},
  {"prompt":"Choose the picture for taberna.","options":["water","country house","farmer","shop"],"visual":{"tiles":[24,26,28,31]},"answer":"shop","position":8},
  {"prompt":"Name the picture: clear liquid poured from a jug.","options":["vīlla","urbs","aqua","vīnum"],"visual":{"tile":24},"answer":"aqua","position":9},
  {"prompt":"Name the picture: a red drink made from grapes.","options":["aqua","vīnum","urbs","vīlla"],"visual":{"tile":25},"answer":"vīnum","position":10},
  {"prompt":"Name the picture: a home in the countryside.","options":["aqua","vīlla","urbs","vīnum"],"visual":{"tile":26},"answer":"vīlla","position":11},
  {"prompt":"Name the picture: a skyline of Roman buildings.","options":["vīnum","urbs","vīlla","aqua"],"visual":{"tile":27},"answer":"urbs","position":12},
  {"prompt":"Which charioteer is racing at the games?","options":["servus","Scorpus","agricola","Spartacus"],"visual":{"tile":29},"answer":"Scorpus","position":13},
  {"prompt":"He is eating. Select the present tense for one diner.","options":["cōnsūmunt","cōnsūmō","cōnsūmit","cōnsūmimus"],"visual":{"tile":30},"answer":"cōnsūmit","position":14},
  {"prompt":"They drink the water. Complete aquam ___.","options":["bibō","bibit","bibimus","bibunt"],"visual":{"tile":24},"answer":"bibunt","position":15},
  {"prompt":"Choose the participle for one person drinking wine.","options":["bibunt","bibēns","bibit","bibimus"],"visual":{"tile":25},"answer":"bibēns","position":16},
  {"prompt":"The smiling farmer is laughing. Complete agricola ___.","options":["rīdent","rīdet","rīdēmus","rīdeō"],"visual":{"tile":28},"answer":"rīdet","position":17},
  {"prompt":"They come to the city. Choose the verb meaning they come.","options":["veniō","veniunt","venit","venīmus"],"visual":{"tile":27},"answer":"veniunt","position":18},
  {"prompt":"One person hurries to the shop. Which participle means hurrying?","options":["festīnō","festīnāns","festīnat","festīnant"],"visual":{"tile":31},"answer":"festīnāns","position":19},
  {"prompt":"The spectators watch Scorpus. Which form means they watch?","options":["spectant","spectō","spectāmus","spectat"],"visual":{"tile":29},"answer":"spectant","position":20}
]},
{"chapter":6,"title":"Faces of Prophecy","description":"Meet the Sibyl and Tarquin, then match people with possessive adjectives.","cover":32,"id":"ec217830-0358-47da-bbfe-18d9fa1c7105","chapterTitle":"Prophecy","questions":[
  {"prompt":"Choose the picture for Sibylla.","options":["hour","boy","the proud king","the prophetess"],"visual":{"tiles":[37,35,33,32]},"answer":"the prophetess","position":1},
  {"prompt":"Choose the picture for Tarquinius Superbus.","options":["girl","young man","high","the proud king"],"visual":{"tiles":[34,36,38,33]},"answer":"the proud king","position":2},
  {"prompt":"Choose the picture for puella.","options":["girl","friends","boy","hour"],"visual":{"tiles":[34,39,35,37]},"answer":"girl","position":3},
  {"prompt":"Choose the picture for puer.","options":["young man","high","the prophetess","boy"],"visual":{"tiles":[36,38,32,35]},"answer":"boy","position":4},
  {"prompt":"Choose the picture for iuvenis.","options":["friends","hour","young man","the proud king"],"visual":{"tiles":[39,37,36,33]},"answer":"young man","position":5},
  {"prompt":"Choose the picture for hōra.","options":["hour","the prophetess","high","girl"],"visual":{"tiles":[37,32,38,34]},"answer":"hour","position":6},
  {"prompt":"Choose the picture for altus.","options":["friends","boy","high","the proud king"],"visual":{"tiles":[39,35,38,33]},"answer":"high","position":7},
  {"prompt":"Choose the picture for amīcī.","options":["girl","the prophetess","friends","young man"],"visual":{"tiles":[34,32,39,36]},"answer":"friends","position":8},
  {"prompt":"Name the picture: a girl wearing yellow.","options":["hōra","puella","puer","iuvenis"],"visual":{"tile":34},"answer":"puella","position":9},
  {"prompt":"Name the picture: a boy wearing green.","options":["puella","puer","hōra","iuvenis"],"visual":{"tile":35},"answer":"puer","position":10},
  {"prompt":"Name the picture: a young man in a cloak.","options":["iuvenis","puella","hōra","puer"],"visual":{"tile":36},"answer":"iuvenis","position":11},
  {"prompt":"Name the picture: a unit of time measured by the sundial.","options":["puer","puella","hōra","iuvenis"],"visual":{"tile":37},"answer":"hōra","position":12},
  {"prompt":"Which name belongs to the prophetess at Cumae?","options":["amīcus","Tarquinius Superbus","iuvenis","Sibylla"],"visual":{"tile":32},"answer":"Sibylla","position":13},
  {"prompt":"Who is the proud king shown in the red cloak?","options":["puella","amīcus","Sibylla","Tarquinius Superbus"],"visual":{"tile":33},"answer":"Tarquinius Superbus","position":14},
  {"prompt":"Choose the phrase for my friends.","options":["amīcī vestrī","amīcī nostrī","amīcī tuī","amīcī meī"],"visual":{"tile":39},"answer":"amīcī meī","position":15},
  {"prompt":"Complete puella ___ to mean our girl.","options":["nostrī","noster","nostrum","nostra"],"visual":{"tile":34},"answer":"nostra","position":16},
  {"prompt":"You are talking to one person. Choose your boy.","options":["puer vester","puer meus","puer tuus","puer noster"],"visual":{"tile":35},"answer":"puer tuus","position":17},
  {"prompt":"Choose the phrase for the young man, as the subject.","options":["iuvenis","iuvenem","iuvenēs","iuvenibus"],"visual":{"tile":36},"answer":"iuvenis","position":18},
  {"prompt":"Which phrase means the first hour?","options":["hōra parva","hōra nova","hōra prīma","hōra mea"],"visual":{"tile":37},"answer":"hōra prīma","position":19},
  {"prompt":"The place is high. Complete locus ___.","options":["alta","altī","altum","altus"],"visual":{"tile":38},"answer":"altus","position":20}
]},
{"chapter":6,"title":"The Sibyl’s Commands","description":"Choose the command for one listener or a group, then match orders to actions.","cover":42,"id":"ec217830-0358-47da-bbfe-18d9fa1c7106","chapterTitle":"Prophecy","questions":[
  {"prompt":"Tell one person to sleep.","options":["dormī","dormīte","monēte","monē"],"visual":{"tile":40,"listeners":1},"answer":"dormī","position":1},
  {"prompt":"Tell the whole group to sleep.","options":["ostende","dormīte","dormī","ostendite"],"visual":{"tile":40,"listeners":2},"answer":"dormīte","position":2},
  {"prompt":"Tell one person to buy.","options":["ostendite","emite","eme","ostende"],"visual":{"tile":41,"listeners":1},"answer":"eme","position":3},
  {"prompt":"Tell the whole group to buy.","options":["emite","vidēte","vidē","eme"],"visual":{"tile":41,"listeners":2},"answer":"emite","position":4},
  {"prompt":"Tell one person to warn.","options":["vidē","monēte","monē","vidēte"],"visual":{"tile":42,"listeners":1},"answer":"monē","position":5},
  {"prompt":"Tell the whole group to warn.","options":["monēte","rogā","monē","rogāte"],"visual":{"tile":42,"listeners":2},"answer":"monēte","position":6},
  {"prompt":"Tell one person to show.","options":["ostendite","ostende","rogāte","rogā"],"visual":{"tile":43,"listeners":1},"answer":"ostende","position":7},
  {"prompt":"Tell the whole group to show.","options":["ostende","respondē","respondēte","ostendite"],"visual":{"tile":43,"listeners":2},"answer":"ostendite","position":8},
  {"prompt":"Tell one person to see.","options":["respondēte","vidēte","vidē","respondē"],"visual":{"tile":44,"listeners":1},"answer":"vidē","position":9},
  {"prompt":"Tell the whole group to see.","options":["vidē","vidēte","dormī","dormīte"],"visual":{"tile":44,"listeners":2},"answer":"vidēte","position":10},
  {"prompt":"Tell one person to ask.","options":["dormī","rogāte","rogā","dormīte"],"visual":{"tile":45,"listeners":1},"answer":"rogā","position":11},
  {"prompt":"Tell the whole group to ask.","options":["emite","rogāte","eme","rogā"],"visual":{"tile":45,"listeners":2},"answer":"rogāte","position":12},
  {"prompt":"Tell one person to reply.","options":["respondē","emite","eme","respondēte"],"visual":{"tile":46,"listeners":1},"answer":"respondē","position":13},
  {"prompt":"Tell the whole group to reply.","options":["monēte","monē","respondēte","respondē"],"visual":{"tile":46,"listeners":2},"answer":"respondēte","position":14},
  {"prompt":"Which action matches “dormī!”?","options":["show","see","buy","sleep"],"visual":{"tiles":[43,44,41,40]},"answer":"sleep","position":15},
  {"prompt":"Which action matches “emite!”?","options":["see","warn","ask","buy"],"visual":{"tiles":[44,42,45,41]},"answer":"buy","position":16},
  {"prompt":"Which action matches “monē!”?","options":["ask","reply","show","warn"],"visual":{"tiles":[45,46,43,42]},"answer":"warn","position":17},
  {"prompt":"Which action matches “ostendite!”?","options":["reply","show","see","sleep"],"visual":{"tiles":[46,43,44,40]},"answer":"show","position":18},
  {"prompt":"Which action matches “vidē!”?","options":["see","ask","buy","sleep"],"visual":{"tiles":[44,45,41,40]},"answer":"see","position":19},
  {"prompt":"Which action matches “rogāte!”?","options":["warn","ask","buy","reply"],"visual":{"tiles":[42,45,41,46]},"answer":"ask","position":20}
]},
{"chapter":6,"title":"Counting at Cumae","description":"Count the people and scrolls, then read the order of the procession.","cover":47,"id":"ec217830-0358-47da-bbfe-18d9fa1c7107","chapterTitle":"Prophecy","questions":[
  {"prompt":"Count the boys. Which Latin number fits? (1 boy)","options":["ūnus","quattuor","octō","duo"],"visual":{"tile":35,"count":1},"answer":"ūnus","position":1},
  {"prompt":"Count the boys. Which Latin number fits? (2 boys)","options":["novem","trēs","quīnque","duo"],"visual":{"tile":35,"count":2},"answer":"duo","position":2},
  {"prompt":"Count the boys. Which Latin number fits? (3 boys)","options":["decem","quattuor","sex","trēs"],"visual":{"tile":35,"count":3},"answer":"trēs","position":3},
  {"prompt":"Count the boys. Which Latin number fits? (4 boys)","options":["quīnque","quattuor","septem","ūnus"],"visual":{"tile":35,"count":4},"answer":"quattuor","position":4},
  {"prompt":"Count the boys. Which Latin number fits? (5 boys)","options":["duo","quīnque","sex","octō"],"visual":{"tile":35,"count":5},"answer":"quīnque","position":5},
  {"prompt":"Count the boys. Which Latin number fits? (6 boys)","options":["sex","novem","trēs","septem"],"visual":{"tile":35,"count":6},"answer":"sex","position":6},
  {"prompt":"Count the boys. Which Latin number fits? (7 boys)","options":["septem","decem","octō","quattuor"],"visual":{"tile":35,"count":7},"answer":"septem","position":7},
  {"prompt":"Count the boys. Which Latin number fits? (8 boys)","options":["novem","octō","quīnque","ūnus"],"visual":{"tile":35,"count":8},"answer":"octō","position":8},
  {"prompt":"Count the boys. Which Latin number fits? (9 boys)","options":["novem","decem","duo","sex"],"visual":{"tile":35,"count":9},"answer":"novem","position":9},
  {"prompt":"Count the boys. Which Latin number fits? (10 boys)","options":["ūnus","trēs","decem","septem"],"visual":{"tile":35,"count":10},"answer":"decem","position":10},
  {"prompt":"Reading from the left, which position is marked? (Boy 1 of 5)","options":["secundus","quīntus","prīmus","tertius"],"visual":{"tile":35,"count":5,"marked":1},"answer":"prīmus","position":11},
  {"prompt":"Reading from the left, which position is marked? (Boy 2 of 5)","options":["prīmus","secundus","tertius","quārtus"],"visual":{"tile":35,"count":5,"marked":2},"answer":"secundus","position":12},
  {"prompt":"Reading from the left, which position is marked? (Boy 3 of 5)","options":["quārtus","tertius","secundus","quīntus"],"visual":{"tile":35,"count":5,"marked":3},"answer":"tertius","position":13},
  {"prompt":"Reading from the left, which position is marked? (Boy 4 of 5)","options":["prīmus","quīntus","tertius","quārtus"],"visual":{"tile":35,"count":5,"marked":4},"answer":"quārtus","position":14},
  {"prompt":"Reading from the left, which position is marked? (Boy 5 of 5)","options":["quīntus","secundus","prīmus","quārtus"],"visual":{"tile":35,"count":5,"marked":5},"answer":"quīntus","position":15},
  {"prompt":"Choose the phrase for the group shown. (1 girl)","options":["duae puellae","ūnus puer","ūna puella","trēs puellae"],"visual":{"tile":34,"count":1},"answer":"ūna puella","position":16},
  {"prompt":"Choose the phrase for the group shown. (2 girls)","options":["ūna puella","duo puerī","trēs puellae","duae puellae"],"visual":{"tile":34,"count":2},"answer":"duae puellae","position":17},
  {"prompt":"Choose the phrase for the group shown. (3 girls)","options":["ūna puella","trēs puellae","duae puellae","trēs puerī"],"visual":{"tile":34,"count":3},"answer":"trēs puellae","position":18},
  {"prompt":"Choose the Roman numeral for the number of scrolls. (4 scrolls)","options":["V","VI","IV","IX"],"visual":{"tile":47,"count":4},"answer":"IV","position":19},
  {"prompt":"Choose the Roman numeral for the number of scrolls. (9 scrolls)","options":["XI","IX","IV","VIII"],"visual":{"tile":47,"count":9},"answer":"IX","position":20}
]}
]
$bank$::jsonb)
  loop
    select id into strict parent_id from public.chapters
      where number = (item->>'chapter')::int and title = item->>'chapterTitle';
    exercise_key := (item->>'id')::uuid;
    if not exists (select from public.exercises where id = exercise_key) then
      insert into public.exercises (id, chapter_id, skill_id, title, description, game_type, position, is_boss)
        values (exercise_key, parent_id, picture_skill, item->>'title', item->>'description',
                'multiple_choice', 90 + right(exercise_key::text,1)::int, false);
      insert into public.exercise_questions (exercise_id, position, prompt, correct_answer, options, metadata)
        select exercise_key, (q->>'position')::int, q->>'prompt', q->>'answer', q->'options', q->'visual'
        from jsonb_array_elements(item->'questions') q;
    end if;

    if not exists (select from public.exercises where id = exercise_key and chapter_id = parent_id
        and title = item->>'title' and not is_boss and game_type = 'multiple_choice')
      or (select count(*) from public.exercise_questions where exercise_id = exercise_key) <> 20
      or (select jsonb_agg(jsonb_build_object('position',position,'prompt',prompt,'answer',correct_answer,
          'options',options,'visual',metadata) order by position)
          from public.exercise_questions where exercise_id = exercise_key) is distinct from item->'questions'
    then raise exception 'Picture round conflict: %', exercise_key; end if;
  end loop;
end
$rounds$;
