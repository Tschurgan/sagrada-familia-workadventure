// Position der linken oberen Kachel des Gestells in Tiled:
const X=62,Y=23, LAYER='above/TerraLeinwand';
const SENSOR={x:(X+6)*32,y:(Y+11)*32,r:96};
WA.onInit().then(async()=>{
 const map=await WA.room.getTiledMap();
 const ts=map.tilesets.find(t=>t.name==='terra'||/(^|\/)terra\.(tsx|json)$/.test(t.source||''));
 if(!ts) throw Error('Tileset terra fehlt');
 let frame=0, target=0, lastSeen=-Infinity, own;
 function draw(n){const tiles=[]; for(let y=0;y<11;y++)for(let x=0;x<12;x++)tiles.push({x:X+x,y:Y+y,layer:LAYER,tile:ts.firstgid+(Math.floor(n/7)*11+y)*84+(n%7)*12+x}); WA.room.setTiles(tiles);}
 draw(0);
 own=await WA.player.getPosition();
 WA.player.onPlayerMove(p=>{own=p;});
 await WA.players.configureTracking({players:true,movement:true});
 const near=p=>p&&Math.hypot(p.x-SENSOR.x,p.y-SENSOR.y)<=SENSOR.r;
 setInterval(()=>{if(near(own)||Array.from(WA.players.list()).some(p=>near(p.position)))lastSeen=Date.now(); target=Date.now()-lastSeen<5000?20:0; if(frame!==target){frame+=Math.sign(target-frame);draw(frame);}},100);
}).catch(e=>console.error('Terra-Leinwand:',e));
