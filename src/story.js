// story.js - one story per difficulty (Medium and Hard have different stories; Easy has none).
// ghosts.blue sings, ghosts.red laughs. pages = diary pages found in levels 1-3. relic = the item that frees them.

export const STORIES = {
  // ---------------- EASY: Rosa (one blue ghost, a gentler story) ----------------
  easy: {
    ghosts: {
      blue: { name: 'Rosa', color: '#66aaff',
        spot:   ['Are you my student?', 'You are late... the lesson has started.', 'Please stay, just for one song.'],
        chase:  ['Do not run! Sing with me!', 'Stay for the recital!'],
        caught: ['There you are. Now the recital can begin.'] }
    },
    pages: [
      { title: 'Rosa\'s diary, page 1', text: 'Tonight is the recital. Everything is ready: the chairs, the candles, the piano.\nMy best student will come. She promised me.\nI will wait for her.' },
      { title: 'Rosa\'s diary, page 2', text: 'The guests left an hour ago, but she has not come.\nI keep singing her song so she can find the house by ear.\nMaybe she is just lost.' },
      { title: 'Rosa\'s diary, page 3', text: 'I am tired, but I will keep waiting.\nIf someone finds this, my music box is in the basement, next to the old barrels.\nIt plays her song. Please wind it for me, so I can finally rest.' }
    ],
    relic: { type: 'musicbox', name: 'Rosa\'s music box', pos: [-5.9, 1.6],
      hint: 'Rosa\'s last page said her music box is still in the basement, next to the old barrels.\nGo back and wind it for her, or leave the house for good.' },
    endings: {
      escape: 'The door shuts behind you. The house is quiet.\nBut in the window, a candle is still lit, and a soft voice keeps singing.',
      free: { title: 'She Can Rest',
        dialogue: [['Rosa', 'Is that my song? It is the last song of the recital.'], ['Rosa', 'You came after all, my dear student.'], ['Rosa', 'Thank you. Now I can finally rest.']],
        text: 'The music box plays. A blue light rises, and the candles go out one by one.' }
    }
  },

  // ---------------- MEDIUM: Maya and Lina (two sisters) ----------------
  medium: {
    ghosts: {
      blue: { name: 'Maya', color: '#66aaff',
        spot:   ['Have you seen my sister?', 'Please... open the door.', 'Why did you lock it?'],
        chase:  ['Give her back!', 'Stay still... I only want to talk.'],
        caught: ['Now you know how dark it was.'] },
      red:  { name: 'Lina', color: '#ff6644',
        spot:   ['Found you!', 'Hehe... you are bad at hiding.', 'Is it my turn now?'],
        chase:  ['Run, run, run!', 'One... two... I am coming!'],
        caught: ['Tag! You are it!'] }
    },
    pages: [
      { title: 'Maya\'s diary, page 1', text: 'Mama went out and left me in charge.\nLina wanted to play hide and seek, so we played.\nI told her: "Hide in the basement, nobody will ever find you."\nI laughed. I did not know the door would not open again.' },
      { title: 'Maya\'s diary, page 2', text: 'The basement door is stuck. I hear Lina crying behind it.\nI shouted for help, but nobody heard me.\nI sing to her through the wall so she is not afraid.\nShe laughs now. She thinks it is still a game.' },
      { title: 'Maya\'s diary, page 3', text: 'It is getting cold, and I am so tired.\nIf anyone finds this, go down to the basement.\nLina\'s locket fell next to the old barrels. It plays my lullaby.\nPlease bring it to her. Then she will know the game is over.' }
    ],
    relic: { type: 'locket', name: 'Lina\'s locket', pos: [-6.8, 2.4],
      hint: 'Maya\'s last page said Lina\'s locket is still in the basement, next to the old barrels.\nGo back and bring it to them, or leave the house for good.' },
    endings: {
      escape: 'The door shuts behind you. The house is quiet.\nBut in the window, two small shadows are still waiting for someone to find them.',
      free: { title: 'They Are Free',
        dialogue: [['Lina', 'Maya... is it my turn to hide again?'], ['Maya', 'No, Lina. The game is over. We can go home now.'], ['Lina', 'Was it a very long game?'], ['Maya', 'Yes. But we are together. Come on.'], ['Maya', '(to you) Thank you for finding us.']],
        text: 'The locket opens and the lullaby plays. Two lights, blue and red, rise slowly and fade.' }
    }
  },

  // ---------------- HARD: Elena and Victor (a singer and her husband) ----------------
  hard: {
    ghosts: {
      blue: { name: 'Elena', color: '#66aaff',
        spot:   ['Who has the key?', 'Please... it is so dark here.', 'Did you hear me singing?'],
        chase:  ['Give me back my key!', 'Do not leave me down here again!'],
        caught: ['Now you will wait in the dark.'] },
      red:  { name: 'Victor', color: '#ff6644',
        spot:   ['Hehe... there you are.', 'It is not funny anymore... hehe.', 'Do not tell her I am here.'],
        chase:  ['Ha ha ha! Run!', 'I cannot stop laughing!'],
        caught: ['Got you! Ha ha ha ha!'] }
    },
    pages: [
      { title: 'Victor\'s journal, page 1', text: 'Tonight Elena sang for the guests again.\nThey clapped for her, not for me.\nI told her to wait in the basement until the party was over, and I turned the key.\nI laughed. I was angry, and it felt like winning.' },
      { title: 'Victor\'s journal, page 2', text: 'The party ended and I could not find the key.\nI searched every room. Through the floor I heard her singing, softer and softer.\nAnd I kept laughing. I could not stop.\nWhat is wrong with me?' },
      { title: 'Victor\'s journal, page 3', text: 'The key was in my pocket the whole time. I found it too late.\nHer wedding ring fell under the boiler vent when she fought the door.\nIf you read this, bring it to her.\nMaybe she will forgive me. Maybe she will finally stop singing.' }
    ],
    relic: { type: 'ring', name: 'Elena\'s ring', pos: [-5.6, 6.5],
      hint: 'Victor\'s last page said Elena\'s wedding ring is still in the basement, under the boiler vent.\nGo back and bring it to them, or leave the house for good.' },
    endings: {
      escape: 'The door shuts behind you. The house is quiet.\nBut somewhere in the walls, a woman is still singing and a man is still laughing.',
      free: { title: 'They Are Free',
        dialogue: [['Victor', 'Elena... I found the key.'], ['Elena', 'You always find it too late, Victor.'], ['Victor', 'I know. I am sorry. I am so sorry.'], ['Elena', 'Come. Sing with me, just once.'], ['Victor', '(to you) Thank you.']],
        text: 'The ring glows. A voice sings, and for the first time nobody laughs. Two lights, blue and red, fade together.' }
    }
  }
};
