// Compare la pioche actuelle et orientée sur une vraie sauvegarde. Lancer : node tests/pioche_orientee.js chemin/sauvegarde.json
const fs=require('fs');
eval(require('./moteur.js')+`
const save=JSON.parse(fs.readFileSync('process.argv[2]','utf8')).data;
function essai(o,N){ const A=[[],[],[]],D=[[],[],[]]; let w=0,d=0,l=0, utiles=[0,0,0,0,0,0];
 for(let k=0;k<N;k++){ C=migrer(JSON.parse(JSON.stringify(save))); nouveauMatch(prochainMatch(),true); let na=0,nd=0;
  while(S.phase!=='fin'){ const att=enAttaque(); utiles[S.tf]+=S.main.filter(c=>!estConsigne(c.t)&&!!TYPES[c.t].att===att).length;
   if(S.type==='penalty'){ finTempsFort('tirAdverse',null,{marque:Math.random()<.5}); } else { const mx=meilleurCoup(true).total/S.cible*100; (att?A[Math.min(2,na++)]:D[Math.min(2,nd++)]).push(mx); const sel=meilleurCoup().sel, r=calcul(sel), t=issue(r); finTempsFort(t,r,(t==='occasion'||t==='tirAdverse')?{marque:Math.random()<.6}:null); retirerJouees(sel); activerConsignes(sel);} S.tf++; piocher(PIOCHE_TF,o); preparerTF(); }
  if(S.score.p>S.score.ia)w++; else if(S.score.p<S.score.ia)l++; else d++; }
 const f=L=>'ok '+Math.round(L.filter(x=>x>=100).length/L.length*100)+'% occ+ '+Math.round(L.filter(x=>x>=70).length/L.length*100)+'%';
 console.log(o?'orientée':'actuelle','V/N/D',w,d,l,'| A',A.map(f).join(' / '),'| D',D.map(f).join(' / '),'| cartes utiles',utiles.map(x=>(x/N).toFixed(1)).join(' '));
}
essai(false,800); essai(true,800);
`)
