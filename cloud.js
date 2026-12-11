import {recordMCQ} from './core.mjs';
import {firebaseConfig} from './firebase-config.js';
export async function connect(callback){
 if(!firebaseConfig.apiKey||!firebaseConfig.projectId)return null;
 const {initializeApp}=await import('https://www.gstatic.com/firebasejs/11.10.0/firebase-app.js');
 const A=await import('https://www.gstatic.com/firebasejs/11.10.0/firebase-auth.js');
 const F=await import('https://www.gstatic.com/firebasejs/11.10.0/firebase-firestore.js');
 const app=initializeApp(firebaseConfig),auth=A.getAuth(app),db=F.getFirestore(app);
 let off=()=>{};
 A.onAuthStateChanged(auth,user=>{off();callback({user});if(user)off=F.onSnapshot(F.collection(db,'users',user.uid,'decks'),s=>callback({decks:s.docs.map(d=>({id:d.id,...d.data()})),pending:s.metadata.hasPendingWrites}),e=>callback({error:e.message}));});
 const ref=id=>{if(!auth.currentUser)throw Error('Sign in first');return F.doc(db,'users',auth.currentUser.uid,'decks',id)};
 return {signIn:(e,p)=>A.signInWithEmailAndPassword(auth,e,p),register:(e,p)=>A.createUserWithEmailAndPassword(auth,e,p),signOut:()=>A.signOut(auth),save:d=>F.setDoc(ref(d.id),d),remove:id=>F.deleteDoc(ref(id)),mcqReview:async(id,cid,correct)=>F.runTransaction(db,async t=>{let r=ref(id),snap=await t.get(r);if(!snap.exists())throw Error("Deck no longer exists");let cards=snap.data().cards;if(!cards.some(x=>x.id===cid))throw Error("Question no longer exists");let next=recordMCQ(cards.find(x=>x.id===cid),correct);t.update(r,{cards:cards.map(x=>x.id===cid?next:x)});return next}),review:async(id,c)=>F.runTransaction(db,async t=>{let r=ref(id),snap=await t.get(r);if(!snap.exists())throw Error('Deck no longer exists');let cards=snap.data().cards;if(!cards.some(x=>x.id===c.id))throw Error('Card no longer exists');t.update(r,{cards:cards.map(x=>x.id===c.id?c:x)})})};
}
