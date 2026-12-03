// Portée simulée par temps fort sur une vraie sauvegarde. Lancer : node tests/portee_sim.js chemin/sauvegarde.json 600
const fs=require('fs');
eval(require('./moteur.js')+`
const save=JSON.parse(fs.readFileSync(process.argv[2],'utf8')).data;
const A=[[],[],[]],D=[[],[],[]],CF=[]; let w=0,d=0,l=0; const N=+process.argv[3]||600;
for(let k=0;k<N;k++){ C=migrer(JSON.parse(JSON.stringify(save))); nouveauMatch(prochainMatch(),true); let na=0,nd=0;
 while(S.phase!=='fin'){ const att=enAttaque();
  if(S.type==='penalty'){ finTempsFort('tirAdverse',null,{marque:Math.random()<.5}); } else { const mx=meilleurCoup(true).total/S.cible*100; if(att&&S.type==='cf') CF.push(mx); (att?A[Math.min(2,na++)]:D[Math.min(2,nd++)]).push(mx); const sel=meilleurCoup().sel, r=calcul(sel), t=issue(r); finTempsFort(t,r,(t==='occasion'||t==='tirAdverse')?{marque:Math.random()<.6}:null); retirerJouees(sel); activerConsignes(sel);} S.tf++; piocher(PIOCHE_TF,true); preparerTF(); }
 if(S.score.p>S.score.ia)w++; else if(S.score.p<S.score.ia)l++; else d++; }
const f=L=>'ok '+Math.round(L.filter(x=>x>=100).length/L.length*100)+'% occ+ '+Math.round(L.filter(x=>x>=70).length/L.length*100)+'%';
console.log('V/N/D',w,d,l,'| A',A.map(f).join(' / '),'| D',D.map(f).join(' / '),'| CF',f(CF),'moy',Math.round(CF.reduce((a,b)=>a+b,0)/CF.length)+'%');
`)
