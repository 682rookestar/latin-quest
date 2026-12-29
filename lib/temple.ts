export const TEMPLE_ID = "a51270f1-9ed5-4d6f-b7b6-36e86f53ec06";
export const rooms = [
  {"name":"The Atrium","story":"The bronze doors slam shut. The Sibyl’s message glows in the stone: recover five seals before the last flame dies.","seal":"Flame","sites":["Wall lamps","Offering bowl","Hidden niche","Sun gate"]},
  {"name":"The Observatory","story":"The flame reveals a map of the night sky. Set the observatory in motion to uncover a second seal.","seal":"Star","sites":["Sundial","Star map","Secret orbit","Astral gate"]},
  {"name":"The Treasury","story":"Tarquin’s treasure buys no freedom. Make the trades the Sibyl demands, and keep the change.","seal":"Coin","sites":["Market scales","Royal purse","False bottom","Vault gate"]},
  {"name":"The Archive","story":"Three voices are trapped inside the shelves. Restore their words to release the last prophecy.","seal":"Scroll","sites":["Whispering shelves","Echo chamber","Hollow book","Archive gate"]},
  {"name":"The Oracle","story":"The Sibyl has waited centuries for a visitor. Bring her the four seals and speak the prophecy to open the way home.","seal":"Sun","sites":["Crystal pool","Memory stones","The Sibyl","Final gate"]},
];

export type Adventure = {
  id: string; number: number; title: string; place: string; ending: string;
  rooms: typeof rooms;
};

const adventures: Adventure[] = [
  { ...{"id":"a51270f1-9ed5-4d6f-b7b6-36e86f53ec01","number":1,"title":"Escape from Olympus","place":"Olympus","ending":"The thunder breaks. The gods have taken their places and the cloud road is open again."}, rooms: [
    {"name":"Cloud Stair","story":"Jupiter has sealed the sky. Bring the scattered family back together to climb the cloud stair.","seal":"Cloud","sites":["Steps","Names","Pedestal","Sky gate"]},
    {"name":"Peacock Court","story":"A peacock guards Juno’s fountain. Wake the court by piecing together its royal procession.","seal":"Plume","sites":["Feathers","Fountain","Wreath","Court gate"]},
    {"name":"The Sky Forge","story":"The forge is cold. Call the gods to their stations to kindle a lightning bolt.","seal":"Spark","sites":["Bellows","Anvil","Tongs","Forge gate"]},
    {"name":"The Empty Throne","story":"The throne records what one ruler did and what many did. Listen for the endings.","seal":"Crown","sites":["Cushion","Tablets","Carving","Throne gate"]},
    {"name":"Hall of Echoes","story":"Thunder shakes the hall. Rebuild the last four echoes to clear the clouds.","seal":"Bolt","sites":["Echoes","Drum","Thunder","Cloud gate"]},
  ] },
  { ...{"id":"a51270f1-9ed5-4d6f-b7b6-36e86f53ec02","number":2,"title":"Escape across the Tiber","place":"The Tiber","ending":"The bridge folds away behind you. The last messenger is safe inside Rome."}, rooms: [
    {"name":"Forest of Signs","story":"The river is rising. Find a safe trail through the wood before the bridge is lost.","seal":"Leaf","sites":["Trail","Marker","Footprints","Forest gate"]},
    {"name":"The Armoury","story":"The sentry needs the right equipment before he can escort the messengers.","seal":"Shield","sites":["Quiver","Scabbard","Weapon rack","Camp gate"]},
    {"name":"The River Crossing","story":"The boards are giving way. Read a scout’s account to follow the route that held.","seal":"Wave","sites":["Rope","Planks","Footprints","Bridge gate"]},
    {"name":"The City Watch","story":"A guard questions your courage. Recover the words carved on the watchtower.","seal":"Helm","sites":["Banner","Bell","Shield","City gate"]},
    {"name":"The Heroes’ Vault","story":"The last courier is locked inside. Piece together the dispatch to bring everyone home.","seal":"Laurel","sites":["Dispatch","Seal","Standard","Vault gate"]},
  ] },
  { ...{"id":"a51270f1-9ed5-4d6f-b7b6-36e86f53ec03","number":3,"title":"The Gates of Janus","place":"The sacred road","ending":"The two faces of Janus look out on a clear road. Vesta’s fire burns again."}, rooms: [
    {"name":"Vesta’s Hearth","story":"A cold wind has scattered the sacred embers. Call the gods back to the hearth.","seal":"Ember","sites":["Hearth","Charcoal","Embers","Fire gate"]},
    {"name":"The Household Shrine","story":"The household gods whisper a warning. Recover their message to leave the house.","seal":"Lamp","sites":["Bronzes","Oil lamp","Whispers","Shrine gate"]},
    {"name":"The Storm Grotto","story":"Waves are washing over the path. Trace the landscape to cross the grotto.","seal":"Tide","sites":["Foam","Rock pool","Horizon","Sea gate"]},
    {"name":"The Mountain Pass","story":"The climb divides into paths. Listen to the traveller who reached the summit.","seal":"Peak","sites":["Steps","Hoofprints","Ridge","Peak gate"]},
    {"name":"The Two Doors","story":"Janus has stopped time. Rebuild the order of events to open both doors.","seal":"Key","sites":["Pendulum","Clock","Keyhole","Twin gates"]},
  ] },
  { ...{"id":"a51270f1-9ed5-4d6f-b7b6-36e86f53ec04","number":4,"title":"The Trials of Hercules","place":"The sacred grove","ending":"The final offering is accepted. The gates swing open and Hercules leads you out."}, rooms: [
    {"name":"The Golden Field","story":"A stolen gift has angered the guardian. Find the trail of offerings in the field.","seal":"Wheat","sites":["Wheat","Basket","Tracks","Grove gate"]},
    {"name":"The Cave of Cacus","story":"Gold glints in the dark. Work out which objects were taken and what the thief did.","seal":"Gold","sites":["Smoke","Hoard","Footprints","Cave gate"]},
    {"name":"Cerberus Watches","story":"Three heads keep watch. Answer each challenge to pass without waking the hound.","seal":"Fang","sites":["Paws","Collar","Chain","Iron gate"]},
    {"name":"The Shrine of Gifts","story":"The shrine asks where, when and why. Read the questions before returning the gift.","seal":"Gift","sites":["Incense","Altar","Garland","Shrine gate"]},
    {"name":"The Last Trial","story":"The final judge weighs what you want against what you refuse. Choose your words carefully.","seal":"Scale","sites":["Scales","Weights","Judgement","Last gate"]},
  ] },
  { ...{"id":"a51270f1-9ed5-4d6f-b7b6-36e86f53ec05","number":5,"title":"Escape from the Circus","place":"Festival day","ending":"The crowd roars as your chariot crosses the line. The victory wreath is yours."}, rooms: [
    {"name":"The Festival Street","story":"The procession is about to start. Find your way through the packed market to the villa.","seal":"Ribbon","sites":["Bunting","Stall","Signpost","Street gate"]},
    {"name":"The Banquet","story":"Everyone is waiting for dinner. Set the table and get the feast moving.","seal":"Cup","sites":["Jug","Table","Plates","Villa gate"]},
    {"name":"The Racing Stables","story":"The chariot is ready but the driver is missing. Follow the calls from the stables.","seal":"Rein","sites":["Harness","Wheel","Reins","Stable gate"]},
    {"name":"The Starting Line","story":"The crowd is calling for the race. Read the signals to get away at just the right moment.","seal":"Wheel","sites":["Flag","Track","Chariot","Race gate"]},
    {"name":"The Victory Hall","story":"The doors to the podium are locked. Recreate the sounds of the crowd for the final lap.","seal":"Wreath","sites":["Cheers","Trumpet","Podium","Finish"]},
  ] },
  { id: TEMPLE_ID, number: 6, title: "Escape from the Temple", place: "Cumae", rooms,
    ending: "You have carried my words through every chamber. The road to Cumae is open." },
];

export const adventureIds = adventures.map(a => a.id);
export function adventureFor(id: string) {
  return adventures.find(a => a.id === id);
}

export function backdrop(chapter: number, room: number) {
  return chapter === 6 ? `/temple/${room}.webp` : `/temple/ch${chapter}-${room}.webp`;
}

export type Inscription = {
  kind: string; line: string; instruction: string; hint?: string;
  options?: { label: string; art?: number | string }[];
};

export type TempleView = {
  step: number; revision: number; run: string; moves: number; hinted: number[];
  missed: number[]; saved: boolean; seconds: number;
  puzzle?: Inscription;
  review?: {line:string; instruction:string}[];
  message?: string;
};

export const objectives = [
  {"kind":"lights","line":"Prīma et tertia.","instruction":"Light the lamps named in the inscription. Count from the left."},
  {"kind":"offer","line":"Tria verba.","instruction":"Place one word-stone in the bowl for each word requested."},
  {"kind":"sequence","line":"Puer, puella, iuvenis.","instruction":"Touch the three portraits in the order written."},
  {"kind":"dial","line":"Hōra quīnta.","instruction":"Turn the bronze wheel to the hour in the inscription."},
  {"kind":"dial","line":"Hōra nona.","instruction":"Align the sundial with the hour in the prophecy."},
  {"kind":"lights","line":"Secunda, quārta et quīnta.","instruction":"Light the three stars that belong in this constellation."},
  {"kind":"path","line":"Hīc → ibi → hīc → ibi.","instruction":"Trace the orbit between the near and distant stars, one touch at a time."},
  {"kind":"offer","line":"Septem verba.","instruction":"Charge the gate with the right number of word-stones."},
  {"kind":"trade","line":"Eme tria verba.","instruction":"Tap the stall to buy words, then pay one coin for each. Spend exactly what you need."},
  {"kind":"dial","line":"Duae hōrae.","instruction":"Turn the lock to the number of hours engraved on the purse."},
  {"kind":"trade","line":"Eme quattuor verba.","instruction":"Buy the requested words. The hidden stall charges two coins for each."},
  {"kind":"sequence","line":"Sibylla, Tarquinius Superbus, puella, puer.","instruction":"Recreate the procession on the vault door by touching the portraits in order."},
  {"kind":"voices","line":"Puer, dormī! Puella, respondē!","instruction":"Give each character their command. Tap a portrait, then perform the action."},
  {"kind":"voices","line":"Puella, rogā! Iuvenis, monē!","instruction":"Direct the voices in the order of the inscription."},
  {"kind":"lights","line":"Prīma, secunda et quārta.","instruction":"Illuminate the named shelves to release the hidden book."},
  {"kind":"voices","line":"Puer et puella, dormīte!","instruction":"Let the command echo through the group. Perform it for each listener in either order."},
  {"kind":"path","line":"Ibi → ibi → hīc.","instruction":"Repeat the echoes in the two pools. One ripple for each word."},
  {"kind":"sequence","line":"Amīcus meus, amīcus tuus, amīcus noster.","instruction":"Restore the bonds. The Sibyl is speaking: touch the tokens showing whose friend she means, in order."},
  {"kind":"seals","line":"Tertia, prīma, quārta, secunda.","instruction":"Show the Sibyl your seals in the order she asks for. Count from the left."},
  {"kind":"voices","line":"Puella, rogā! Puer, monē! Sibylla, respondē!","instruction":"Bring the prophecy to life. Direct all three speakers in the order written."},
];
