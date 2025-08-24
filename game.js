/* The Rise of a Mafia Boss — Safari 2D Skeleton (Phaser 3)
 * iPhone 12 friendly: touches, on-screen buttons, localStorage, low-GPU.
 * Scenes: Boot -> Menu -> City (free roam) -> Management -> Mission -> Cutscene
 * Economy tick, heat, loyalty, crew assignments, save/load
 */
const VERSION = '0.2.0';

// ---------- Utilities & Save ----------
const STORAGE_KEY = 'mafia_safari_save_v1';
const Save = {
  data: null,
  newGame() {
    this.data = {
      meta: { startedAt: Date.now(), version: VERSION, difficulty: 'Normal' },
      player: { name: 'Leo Marino', rank: 'Associate', cash: 2500, rep: 0, heat: 0, health: 100 },
      time: { day: 1, week: 1, year: 2005 },
      flags: { oathTaken: false, inPrison: false },
      rackets: [
        { id:'bar_north', name:'Northside Bar', turf:'North STL', type:'Bar', income: 400, guard: null, status:'OK' },
        { id:'shop_auto', name:'East Garage', turf:'Granite City', type:'Auto Shop', income: 550, guard: null, status:'OK' },
      ],
      family: {
        boss: { name:'Anthony "Tony Glass" Vitale', status:'Alive', loyalty: 60 },
        underboss: { name:'Marco Bellini', status:'Alive', loyalty: 55 },
        consigliere: { name:'Frank Russo', status:'Alive', loyalty: 70 },
        capos: [
          { id:'capo_player', name:'You', crew:[], loyalty:80, status:'Active' },
          { id:'capo_rival', name:'Vince Carbone', crew:[], loyalty:50, status:'Active' }
        ],
        soldiers: Array.from({length: 10}, (_,i) => ({
          id: 's'+(i+1),
          name: ['Nicky','Sal','Joey','Ralph','Carmine','Paulie','Gino','Luca','Mikey','Ritchie'][i],
          loyalty: 45+Math.floor(Math.random()*20),
          skill: 40+Math.floor(Math.random()*35),
          stress: 0,
          assigned: null,
          status: 'Idle'
        }))
      },
      map: { control: { 'North STL': 20, 'South STL': 10, 'Granite City': 15, 'East Side': 5 } },
      log: []
    };
    Save._log('New game started.');
    Save._persist();
  },
  load() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      this.data = raw ? JSON.parse(raw) : null;
    } catch(e) { this.data = null; }
    if (!this.data) this.newGame();
  },
  _persist() { localStorage.setItem(STORAGE_KEY, JSON.stringify(this.data)); },
  _log(msg) {
    this.data.log.unshift({ t: Date.now(), msg });
    this.data.log = this.data.log.slice(0, 50);
  }
};

// ---------- Input helpers (virtual buttons + stick) ----------
const Input = {
  pressedA: false, pressedB: false, stick: {x:0,y:0},
  init() {
    const a = document.getElementById('aBtn');
    const b = document.getElementById('bBtn');
    const p = document.getElementById('pauseBtn');
    const stick = document.getElementById('stick');
    const nub = stick.querySelector('.nub');
    const set = (el, on)=>{
      const down = ()=>{ on(true); };
      const up = ()=>{ on(false); };
      el.addEventListener('touchstart', down); el.addEventListener('mousedown', down);
      window.addEventListener('touchend', up); window.addEventListener('mouseup', up);
    };
    set(a, v=>Input.pressedA=v);
    set(b, v=>Input.pressedB=v);
    p.addEventListener('click', ()=>window.dispatchEvent(new CustomEvent('ui-pause')));
    const center = {x: stick.clientWidth/2, y: stick.clientHeight/2};
    let active = false;
    const move = (clientX, clientY)=>{
      const rect = stick.getBoundingClientRect();
      const x = clientX - rect.left; const y = clientY - rect.top;
      const dx = x - center.x; const dy = y - center.y;
      const mag = Math.min(Math.hypot(dx,dy), 40);
      const nx = mag ? dx/Math.hypot(dx,dy) : 0;
      const ny = mag ? dy/Math.hypot(dx,dy) : 0;
      nub.style.left = (center.x + nx*40 - 20)+'px';
      nub.style.top  = (center.y + ny*40 - 20)+'px';
      Input.stick.x = nx; Input.stick.y = ny;
    };
    stick.addEventListener('touchstart', e=>{ active=true; move(e.touches[0].clientX, e.touches[0].clientY); });
    stick.addEventListener('touchmove', e=>{ if(active) move(e.touches[0].clientX, e.touches[0].clientY); });
    stick.addEventListener('touchend', ()=>{ active=false; nub.style.left='40px'; nub.style.top='40px'; Input.stick={x:0,y:0}; });
    stick.addEventListener('mousedown', e=>{ active=true; move(e.clientX,e.clientY); });
    window.addEventListener('mousemove', e=>{ if(active) move(e.clientX,e.clientY); });
    window.addEventListener('mouseup', ()=>{ active=false; nub.style.left='40px'; nub.style.top='40px'; Input.stick={x:0,y:0}; });
  }
};

// ---------- Toast ----------
function toast(msg, ms=1400){
  const el = document.getElementById('toast');
  el.textContent = msg; el.style.display = 'block';
  clearTimeout(toast._t); toast._t = setTimeout(()=> el.style.display='none', ms);
}

// ---------- Scenes ----------
class Boot extends Phaser.Scene {
  constructor(){ super('Boot'); }
  preload(){ /* No heavy assets; using generated shapes */ }
  create(){
    Save.load();
    Input.init();
    this.scene.start('Menu');
  }
}

class Menu extends Phaser.Scene {
  constructor(){ super('Menu'); }
  create(){
    const { width, height } = this.scale;
    this.add.rectangle(0,0,width*2,height*2,0x111111).setOrigin(0);
    this.add.text(width/2, height*0.25, 'THE RISE OF A MAFIA BOSS', { fontFamily:'Arial', fontSize: 26, color:'#ffffff' }).setOrigin(0.5);
    this.add.text(width/2, height*0.35, '2005–2011 St. Louis', { fontFamily:'Arial', fontSize: 16, color:'#cccccc' }).setOrigin(0.5);
    const startBtn = this.add.text(width/2, height*0.55, '[ Tap A to Start ]', { fontFamily:'Arial', fontSize: 20, color:'#00ffcc' }).setOrigin(0.5).setInteractive();
    startBtn.on('pointerdown', ()=> this.startGame());
    window.addEventListener('ui-pause', ()=>{});
    this.time.addEvent({ delay:200, loop:true, callback:()=>{
      if(Input.pressedA){ this.startGame(); }
    }});
    this.add.text(width/2, height*0.8, 'A: Select  •  B: Back  •  Stick: Move', { fontFamily:'Arial', fontSize: 14, color:'#aaaaaa' }).setOrigin(0.5);
  }
  startGame(){
    toast('Welcome back, ' + Save.data.player.name);
    this.scene.start('City');
  }
}

class City extends Phaser.Scene {
  constructor(){ super('City'); }
  create(){
    const { width, height } = this.scale;
    this.cameras.main.setBackgroundColor('#0b132b');
    // Simple map grid
    for(let i=0;i<16;i++){
      this.add.rectangle( (i%4)*(width/4)+width/8, Math.floor(i/4)*(height/4)+height/8, width/5, height/5, 0x1c2541, 0.2);
    }
    // Player
    this.player = this.add.rectangle(width/2, height/2, 22, 22, 0xf0a500);
    this.physics.add.existing(this.player);
    this.player.body.setCollideWorldBounds(true);
    // UI texts
    this.hud = this.add.text(10,10,'', { fontFamily:'Arial', fontSize: 14, color:'#ffffff' }).setScrollFactor(0).setDepth(10);
    // Tap B to open management
    this.time.addEvent({ delay: 120, loop:true, callback: ()=> {
      this.player.body.setVelocity(Input.stick.x*140, Input.stick.y*140);
      if(Input.pressedB){ this.scene.launch('Management'); this.scene.pause(); }
      this.updateHUD();
    }});
    window.addEventListener('ui-pause', ()=>{ this.scene.launch('Pause'); this.scene.pause(); });
    // Random street encounter button hint
    this.input.on('pointerdown', (p)=>{
      if(Phaser.Math.FloatBetween(0,1) < 0.25){
        toast('Street encounter → Press A to intimidate');
      }
    });
  }
  updateHUD(){
    const d = Save.data;
    this.hud.setText([
      `Rank: ${d.player.rank}   Cash: $${d.player.cash}   Rep: ${d.player.rep}   Heat: ${d.player.heat}`,
      `Week ${d.time.week}, ${d.time.year}   Territories: North STL ${d.map.control['North STL']}%  Granite ${d.map.control['Granite City']}%`,
      `A: Interact  •  B: Management  •  Pause: Menu`
    ]);
  }
}

class Management extends Phaser.Scene {
  constructor(){ super('Management'); }
  create(){
    const { width, height } = this.scale;
    this.bg = this.add.rectangle(0,0,width*2,height*2,0x000000,0.86).setOrigin(0);
    const t = this.add.text(width/2, 40, 'Family Management', { fontFamily:'Arial', fontSize: 22, color:'#00ffcc' }).setOrigin(0.5);
    this.menu = this.add.text(20, 80, '', { fontFamily:'Courier New', fontSize: 14, color:'#ffffff', lineSpacing: 6 });
    this.help = this.add.text(20, height-80, 'A: Assign/Confirm  •  B: Close  •  Stick: Navigate', { fontFamily:'Arial', fontSize: 14, color:'#aaaaaa' });
    this.index = 0; this.view = 'rackets';
    this.updateMenu();

    this.time.addEvent({ delay: 120, loop:true, callback: ()=>{
      // simple navigation by stick Y
      if(Input.stick.y < -0.6) { this.index = Math.max(0, this.index-1); }
      if(Input.stick.y > 0.6)  { this.index = Math.min(this.items.length-1, this.index+1); }
      if(Input.pressedB){ this.scene.resume('City'); this.scene.stop(); }
      if(Input.pressedA){ this.perform(); }
    }});
  }
  updateMenu(){
    const d = Save.data;
    let header = `Cash: $${d.player.cash}  Rep: ${d.player.rep}  Heat: ${d.player.heat}\n`;
    if(this.view === 'rackets'){
      this.items = d.rackets;
      const lines = this.items.map((r,i)=> `${i===this.index?'>':' '} ${r.name} (${r.turf})  $${r.income}/wk  Guard:${r.guard||'None'}  ${r.status}`);
      this.menu.setText(header + '\nRackets:\n' + lines.join('\n') + '\n\nA: Assign Soldier  •  B: Close  •  Tap A twice to Collect');
    } else if(this.view === 'crew'){
      this.items = d.family.soldiers;
      const lines = this.items.map((s,i)=> `${i===this.index?'>':' '} ${s.name}  Loy:${s.loyalty}  Skill:${s.skill}  ${s.status}${s.assigned?(' → '+s.assigned):''}`);
      this.menu.setText(header + '\nCrew:\n' + lines.join('\n') + '\n\nA: Toggle Assignment to focused racket');
    }
  }
  perform(){
    const d = Save.data;
    if(this.view==='rackets'){
      // collect or switch to crew
      if(this._lastA && (Date.now()-this._lastA)<550){
        const r = this.items[this.index];
        const earn = r.income + Math.floor(Math.random()*100);
        d.player.cash += earn;
        d.player.rep += 1;
        d.player.heat += Phaser.Math.Between(0,2);
        Save._log(`Collected $${earn} from ${r.name}.`);
        toast(`Collected $${earn}`);
        Save._persist(); this.updateMenu(); this._lastA=0; return;
      }
      this._lastA = Date.now();
      this.view='crew'; this.index=0; this.updateMenu();
    } else if(this.view==='crew'){
      const s = this.items[this.index];
      const r = Save.data.rackets[0]; // assign to first racket focused for simplicity
      if(s.assigned === r.id){ s.assigned = null; s.status='Idle'; toast(`${s.name} unassigned`); }
      else { s.assigned = r.id; s.status='Guard'; r.guard = s.name; toast(`${s.name} guarding ${r.name}`); }
      Save._persist(); this.updateMenu();
    }
  }
}

class Pause extends Phaser.Scene {
  constructor(){ super('Pause'); }
  create(){
    const { width, height } = this.scale;
    this.add.rectangle(0,0,width*2,height*2,0x000000,0.8).setOrigin(0);
    this.add.text(width/2, height/2-60, 'Paused', { fontFamily:'Arial', fontSize: 24, color:'#ffffff' }).setOrigin(0.5);
    const btns = ['Resume','Next Week','Save','Reset'];
    this.index=0;
    this.menu = this.add.text(width/2, height/2, this.render(btns), { fontFamily:'Courier New', fontSize: 16, color:'#00ffcc', align:'center' }).setOrigin(0.5);
    this.time.addEvent({ delay:140, loop:true, callback:()=>{
      if(Input.stick.y<-0.6) this.index = Math.max(0, this.index-1);
      if(Input.stick.y>0.6)  this.index = Math.min(btns.length-1, this.index+1);
      this.menu.setText(this.render(btns));
      if(Input.pressedA){
        const choice = btns[this.index];
        if(choice==='Resume'){ this.scene.stop(); this.scene.resume('City'); }
        if(choice==='Next Week'){ tickWeek(); toast('A week passes...'); this.scene.stop(); this.scene.resume('City'); }
        if(choice==='Save'){ Save._persist(); toast('Game saved'); }
        if(choice==='Reset'){ localStorage.removeItem(STORAGE_KEY); Save.newGame(); toast('New Game'); this.scene.stop(); this.scene.start('City'); }
      }
      if(Input.pressedB){ this.scene.stop(); this.scene.resume('City'); }
    }});
  }
  render(btns){ return btns.map((b,i)=> (i===this.index?'> ':'  ')+b).join('\n'); }
}

// ---------- Economy Tick ----------
function tickWeek(){
  const d = Save.data;
  // Income
  let weekly = 0;
  d.rackets.forEach(r=>{
    let mult = 1 + (d.map.control[r.turf]||0)/100;
    weekly += Math.round(r.income*mult);
  });
  d.player.cash += weekly;
  d.time.week += 1;
  if(d.time.week>52){ d.time.week=1; d.time.year+=1; }
  // Heat balancing
  d.player.heat = Math.max(0, d.player.heat - 1);
  // Rank ups by rep & year gates
  if(d.player.rank==='Associate' && d.player.rep>=10){ d.player.rank='Soldier'; Save._log('You are now a Soldier. Oath ceremony!'); toast('Promoted: Soldier'); }
  if(d.player.rank==='Soldier' && d.player.rep>=30){ d.player.rank='Capo'; Save._log('You now run a crew as Capo.'); toast('Promoted: Capo'); }
  if(d.player.rank==='Capo' && d.player.rep>=60){ Save._log('Appointed Acting Underboss.'); d.player.rank='Acting Underboss'; toast('Promoted: Acting Underboss'); }
  if(d.time.year>=2011 && d.player.rank!=='De Facto Boss' && d.player.rep>=90){
    d.player.rank='De Facto Boss'; Save._log('You seized control.'); toast('You are the Boss now.');
  }
  // Random events
  if(Math.random()<0.2){ d.player.rep += 1; Save._log('Smooth week. Reputation +1.'); }
  if(Math.random()<0.15){ d.player.heat += 2; Save._log('Police heat rises.'); }
  Save._persist();
}

// ---------- Game Config ----------
const config = {
  type: Phaser.AUTO,
  parent: 'game',
  backgroundColor: '#0a0a0a',
  scale: { mode: Phaser.Scale.RESIZE, width: '100%', height: '100%' },
  physics: { default: 'arcade', arcade: { debug: false } },
  scene: [Boot, Menu, City, Management, Pause]
};

window.addEventListener('load', ()=>{
  new Phaser.Game(config);
});
