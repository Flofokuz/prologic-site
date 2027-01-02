/* Siege A Salt: what to test on stream. The checklist page and the overlay both read this list. Change it with every release. Ids never get reused. */
window.SALT_TESTS={version:'0.8.72',groups:[
 {name:'Right away',tests:[
  {id:'open',t:'The opening plays',look:'You hear it, it looks smooth, and any button skips it'},
  {id:'title',t:'The title screen moves',look:'Salties sway and talk, and every sticker opens the right page'},
  {id:'run',t:'Rounds 1 to 5, no stops',look:'No freezes, no black screen, nobody stuck in a wall'}]},
 {name:'The new stuff',tests:[
  {id:'crew',t:'The crew, all at once',look:'Everybody sees everybody in their new look, in 2D and 3D'},
  {id:'guide',t:'Where do I go?',look:'The marker and the path take you to every step, doors and prices included'},
  {id:'scoot',t:'Going down as a regular player',look:'You scoot backing up and crawl going forward, and nothing slides or pops'},
  {id:'dress',t:'Try on the new clothes',look:'Hats, tops and bags fit from every side, in 2D and 3D'},
  {id:'flo',t:'Play as Flofokuz',look:'His new look holds up walking, shooting, going down and rolling, in 2D and 3D'},
  {id:'paint',t:'The regular player, up close',look:'Hands stay on the gun, and every painted gun points the right way'},
  {id:'photo',t:'Take a photo after a run',look:'Poses change, the camera moves, and the picture saves'},
  {id:'sight',t:'Surprises around corners',look:'Walls and doors hide salties, and it still feels fair'},
  {id:'wheel',t:'The pick wheel',look:'Hold Y or Gear: guns, throws, gear and bears all pick right'},
  {id:'cond',t:'The Conductor, round 5',look:'The train stops, the doors close, and you can trap him'},
  {id:'hill',t:'Steeple Hill in 3D',look:'You can see where you are going, and doors and windows work'},
  {id:'isle',t:'Lockjaw Island in 3D',look:'Same check, plus how fast it runs'},
  {id:'salt',t:'Salt feels fair at round 10',look:'You can afford something good, but not everything'}]},
 {name:'With friends',tests:[
  {id:'join',t:'A friend joins by code',look:'They are in and moving in under a minute'},
  {id:'down',t:'Going down and getting up',look:'Salties leave you alone, and a friend can pick you up'},
  {id:'phone',t:'Somebody plays on a phone',look:'Buttons are easy to reach, and they stay where they were moved'},
  {id:'tv',t:'A phone as the controller',look:'Scan, sit down, play on the big screen'}]},
 {name:'Before you sign off',tests:[
  {id:'save',t:'Progress is saved',look:'Refresh the page: same level, same unlocks'},
  {id:'rat',t:'The Rat King, round 10',look:'He splits, and he piles back up if you wait'},
  {id:'rooms',t:'Your private rooms page shows the run',look:'Check it off camera. It is only for you',off:1}]}
]};
