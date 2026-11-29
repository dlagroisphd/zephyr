import {firebaseConfig} from './config.js';
import {initializeApp} from 'https://www.gstatic.com/firebasejs/11.10.0/firebase-app.js';
import {getAuth,signInWithEmailAndPassword,onAuthStateChanged,signOut,sendPasswordResetEmail} from 'https://www.gstatic.com/firebasejs/11.10.0/firebase-auth.js';
import {getFirestore,collection,addDoc,onSnapshot,doc,deleteDoc,updateDoc,serverTimestamp} from 'https://www.gstatic.com/firebasejs/11.10.0/firebase-firestore.js';
const $=id=>document.getElementById(id), emoji={vomi:'🤮',pipi:'💦',caca:'💩'};
const key=d=>`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
let selected=key(new Date()), view=new Date(), events=[], unsub;
const status=s=>$('status').textContent=s;
function render(){const y=view.getFullYear(),m=view.getMonth(),prefix=key(new Date(y,m,1)).slice(0,7);$('month').textContent=view.toLocaleDateString('fr-CA',{month:'long',year:'numeric'});const cal=$('calendar');cal.replaceChildren();for(const label of ['L','M','M','J','V','S','D']){const el=document.createElement('span');el.textContent=label;cal.append(el)}for(let i=0;i<(new Date(y,m,1).getDay()+6)%7;i++)cal.append(document.createElement('span'));for(let d=1;d<=new Date(y,m+1,0).getDate();d++){const k=key(new Date(y,m,d)),b=document.createElement('button');b.textContent=d+'\n'+events.filter(e=>key(new Date(e.when))===k).map(e=>emoji[e.type]).join('');b.style.whiteSpace='pre-line';if(k===selected)b.className='selected';b.onclick=()=>{selected=k;render()};cal.append(b)}$('stats').textContent=Object.keys(emoji).map(t=>emoji[t]+' '+events.filter(e=>e.type===t&&key(new Date(e.when)).startsWith(prefix)).length).join('   ');$('selected').textContent=selected;const list=$('events');list.replaceChildren();for(const e of events.filter(e=>key(new Date(e.when))===selected).sort((a,b)=>b.when-a.when)){const div=document.createElement('div');div.className='event';const p=document.createElement('p');p.textContent=`${emoji[e.type]} ${new Date(e.when).toLocaleTimeString('fr-CA',{hour:'2-digit',minute:'2-digit'})} — ${e.note||''}`;div.append(p);const edit=document.createElement('button');edit.textContent='Modifier';edit.onclick=async()=>{const d=new Date(e.when);const val=prompt('Date et heure locales (AAAA-MM-JJ HH:MM)',key(d)+' '+String(d.getHours()).padStart(2,'0')+':'+String(d.getMinutes()).padStart(2,'0'));if(val===null)return;const when=new Date(val.replace(' ','T')).getTime();if(!Number.isFinite(when))return status('Date invalide');const note=prompt('Commentaire',e.note||'');if(note===null)return;try{await updateDoc(doc(db,'accidents',e.id),{when,note})}catch(err){status(err.message)}};const del=document.createElement('button');del.textContent='Supprimer';del.onclick=async()=>{if(confirm('Supprimer cet accident ?'))try{await deleteDoc(doc(db,'accidents',e.id))}catch(err){status(err.message)}};div.append(edit,del);list.append(div)}if(!list.children.length)list.textContent='Aucun accident enregistré.'}
let db; if(!firebaseConfig.apiKey){status('Configuration Firebase requise. Voir README.');}else{const app=initializeApp(firebaseConfig),auth=getAuth(app);db=getFirestore(app);$('signin').onclick=async()=>{try{await signInWithEmailAndPassword(auth,$('email').value,$('password').value);$('password').value=''}catch(e){status(e.message)}};async function resetPassword(email,button){
  email=email.trim();
  if(!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)){status('Entre une adresse courriel valide.');return;}
  if(!confirm('Envoyer un lien de réinitialisation à '+email+' ?'))return;
  button.disabled=true;
  try{
    await sendPasswordResetEmail(auth,email);
    status('Si un compte correspond à cette adresse, un courriel de réinitialisation sera envoyé. Vérifie aussi les indésirables.');
  }catch(e){
    if(e.code==='auth/user-not-found')status('Si un compte correspond à cette adresse, un courriel de réinitialisation sera envoyé.');
    else if(e.code==='auth/too-many-requests')status('Trop de tentatives. Réessaie plus tard.');
    else status('Impossible de demander la réinitialisation. Réessaie plus tard ('+e.code+').');
  }finally{button.disabled=false;}
}
$('forgot').onclick=()=>resetPassword($('email').value,$('forgot'));
$('changePassword').onclick=()=>{const email=auth.currentUser?.email;if(email)resetPassword(email,$('changePassword'));else status('Reconnecte-toi pour continuer.');};
$('logout').onclick=()=>signOut(auth);onAuthStateChanged(auth,user=>{unsub?.();events=[];$('main').hidden=!user;$('login').hidden=!!user;status('');if(user)unsub=onSnapshot(collection(db,'accidents'),snap=>{events=snap.docs.map(d=>({id:d.id,...d.data()}));render()},e=>status(e.message))});for(const b of document.querySelectorAll('[data-type]'))b.onclick=async()=>{b.disabled=true;const now=new Date();try{await addDoc(collection(db,'accidents'),{type:b.dataset.type,when:now.getTime(),note:$('note').value,author:auth.currentUser.uid,created:serverTimestamp()});$('note').value='';selected=key(now);view=now;render();status('Accident enregistré.')}catch(e){status(e.message)}finally{b.disabled=false}};}
$('prev').onclick=()=>{view=new Date(view.getFullYear(),view.getMonth()-1,1);render()};$('next').onclick=()=>{view=new Date(view.getFullYear(),view.getMonth()+1,1);render()};if('serviceWorker'in navigator)navigator.serviceWorker.register('./sw.js').catch(()=>{});
