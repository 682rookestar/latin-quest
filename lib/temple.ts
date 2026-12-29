export const TEMPLE_ID = "a51270f1-9ed5-4d6f-b7b6-36e86f53ec06";
export const rooms = [
  {"name":"The Atrium","story":"The bronze doors slam shut. The Sibyl’s message glows in the stone: recover five seals before the last flame dies.","seal":"Flame","sites":["Wall lamps","Offering bowl","Hidden niche","Sun gate"]},
  {"name":"The Observatory","story":"The flame reveals a map of the night sky. Set the observatory in motion to uncover a second seal.","seal":"Star","sites":["Sundial","Star map","Secret orbit","Astral gate"]},
  {"name":"The Treasury","story":"Tarquin’s treasure buys no freedom. Make the trades the Sibyl demands, and keep the change.","seal":"Coin","sites":["Market scales","Royal purse","False bottom","Vault gate"]},
  {"name":"The Archive","story":"Three voices are trapped inside the shelves. Restore their words to release the last prophecy.","seal":"Scroll","sites":["Whispering shelves","Echo chamber","Hollow book","Archive gate"]},
  {"name":"The Oracle","story":"The Sibyl has waited centuries for a visitor. Bring her the four seals and speak the prophecy to open the way home.","seal":"Sun","sites":["Crystal pool","Memory stones","The Sibyl","Final gate"]},
];

export type TempleView = {
  step: number; revision: number; run: string; moves: number; hinted: number[];
  missed: number[]; saved: boolean; seconds: number;
  puzzle?: { kind: string; line: string; instruction: string; hint?: string };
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
