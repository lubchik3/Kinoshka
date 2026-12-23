(async()=>{
const box=$("cloud"),line=t=>{const e=document.createElement("small");e.textContent=t;e.style.display="block";box.append(e);return e};
const copyInfo=line(""),showCopy=()=>{let d=0;try{d=+localStorage.getItem("backupAt")}catch(e){}copyInfo.textContent=d?"Последняя копия в файл: "+new Date(d).toLocaleDateString("ru-RU"):"Копию в файл вы ещё не сохраняли."};
$("exp").addEventListener("click",()=>{if(!ready)return;try{localStorage.setItem("backupAt",Date.now())}catch(e){}showCopy()});showCopy();
if(!window.FIREBASE_CONFIG){line("Облако не настроено: добавьте настройки Firebase в config.js.");return}
try{
 for(const part of ["app","auth","firestore"])await new Promise((ok,no)=>{const s=document.createElement("script");s.src="https://www.gstatic.com/firebasejs/10.12.5/firebase-"+part+"-compat.js";s.onload=ok;s.onerror=no;document.head.append(s)});
 firebase.initializeApp(window.FIREBASE_CONFIG);
 const auth=firebase.auth(),db=firebase.firestore();
 await db.enablePersistence({synchronizeTabs:true}).catch(()=>{});
 const who=line(""),b=document.createElement("button");b.type="button";b.className="tool";box.prepend(b);
 let stop=null,user=null;
 b.onclick=async()=>{try{
  if(user){try{localStorage.removeItem("synced:"+user.uid)}catch(e){}await auth.signOut()}
  else await auth.signInWithPopup(new firebase.auth.GoogleAuthProvider())}
  catch(e){who.textContent="Не получилось: "+(e.code||e.message)}};
 auth.onAuthStateChanged(async u=>{
  user=u;if(stop){stop();stop=null}
  b.textContent=u?"Выйти из аккаунта":"Войти через Google";
  who.textContent=u?"Синхронизация включена: "+(u.email||""):"Войдите, чтобы списки хранились в облаке.";
  if(!u){useLocal();return}
  const cloud=db.collection("users/"+u.uid+"/items"),flag="synced:"+u.uid;
  try{
   let done=false;try{done=!!localStorage.getItem(flag)}catch(e){}
   if(!done){const have=new Set((await cloud.get({source:"server"})).docs.map(d=>d.id));
    for(const x of local())if(!have.has(x.id))await cloud.doc(x.id).set(JSON.parse(JSON.stringify(x)));
    try{localStorage.setItem(flag,"1")}catch(e){}}
   if(user!==u)return;
   col=cloud;
   stop=cloud.onSnapshot(s=>{items=s.docs.map(d=>({...d.data(),id:d.id}));ready=true;saveLocal();note("");render()},()=>note("Нет доступа к облаку. Проверьте правила Firestore."));
  }catch(e){who.textContent="Облако недоступно ("+(e.code||e.message)+"). Откройте приложение с интернетом."}
 });
}catch(e){line("Не получилось загрузить Firebase. Проверьте интернет и config.js.")}
})();
