// ===== MPC Baseball: roster. 18 fighters, exactly two per position =====
CHARS.splice(CHARS.findIndex(c => c.id === 'brocodun')); // BrocoDun, X-Ping, HappyPing removed
const HOME_POS = {
  waddles: 0, seahorse: 0,     // P
  griella: 1, travelpen: 1,    // C
  owen: 2, holliedee: 2,       // 1B
  gale: 3, peanut: 3,          // 2B
  pumpkindun: 4, verano: 4,    // 3B
  sheppard: 5, platana: 5,     // SS
  mi: 6, cocodun: 6,           // LF
  owa: 7, pato: 7,             // CF
  nono: 8, rosa: 8,            // RF
};
CHARS.forEach(c => { c.pos = HOME_POS[c.id]; });
CHARS.sort((a, b) => a.pos - b.pos);
