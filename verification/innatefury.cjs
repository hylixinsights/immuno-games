// Run with node verification/innatefury.cjs
'use strict';
const assert=require('node:assert/strict');
require('../innatefury/engine.js');
const {Game,KIDS,waves,levels}=globalThis.MareGame;

function fight(two,choice,difficulty){
  const game=new Game(two,choice,levels.length-1,12345,difficulty);
  game.wave=waves-1;
  game.cam=480*game.wave;
  for(const hero of game.heroes)hero.x+=game.cam;
  game.spawn();
  return game;
}
function knockOut(game,hero){
  hero.inv=0;
  game.hit(game.enemies[0],hero,[0,0,0,1000,20]);
  assert.equal(hero.hp,0);
}
function advance(game,ticks){
  for(let t=0;t<ticks;t++)game.step();
}

for(const [two,choice] of [[false,0],[false,1],[true,0]]){
  const game=fight(two,choice,KIDS);
  const easy=fight(two,choice,0);
  const boss=game.enemies[0];
  assert.ok(boss.max<easy.enemies[0].max && boss.speed<easy.enemies[0].speed);
  assert.ok(game.rules.damage<easy.rules.damage && game.attackLimit<easy.attackLimit);
  boss.hp=37;
  const positions=game.heroes.map(p=>[p.x,p.y]);
  for(let n=0;n<100;n++){
    game.heroes.forEach(p=>knockOut(game,p));
    advance(game,game.freeze+60);
    assert.equal(game.phase,'fight');
    assert.equal(game.stage,levels.length-1);
    assert.equal(game.wave,waves-1);
    assert.equal(game.score,12345);
    assert.equal(game.enemies[0],boss);
    assert.equal(boss.hp,37);
    for(const hero of game.heroes){
      assert.deepEqual([hero.x,hero.y],positions[hero.slot]);
      assert.equal(hero.hp,hero.max);
      assert.equal(hero.inv,180);
    }
  }
  game.heroes[0].meter=100;
  game.press(0,128);
  game.step();
  assert.equal(game.heroes[0].inv,179);
}

// One partner can keep fighting, even if the last enemy falls during recovery.
const duo=fight(true,0,KIDS);
const [neo,mac]=duo.heroes;
knockOut(duo,mac);
duo.backup=[];
for(const enemy of duo.enemies)duo.hit(neo,enemy,[0,0,0,10000,20]);
advance(duo,210);
assert.equal(duo.phase,'won');
assert.equal(mac.hp,mac.max);

for(const difficulty of [0,1,2]){
  const game=fight(false,0,difficulty);
  knockOut(game,game.heroes[0]);
  advance(game,65);
  assert.equal(game.phase,'lost');
}
console.log('Innate Fury difficulty and revival checks passed.');
