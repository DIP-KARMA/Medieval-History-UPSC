(() => {
  const KEY = "little-recall-v1";
  let data = load();
  let activeDeck = null, queue = [], index = 0, flipped = false;
  const $ = id => document.getElementById(id);
  function load(){try{return JSON.parse(localStorage.getItem(KEY)) || {decks:{},streak:0,lastStudy:null};}catch{return {decks:{},streak:0,lastStudy:null};}}
  function save(){localStorage.setItem(KEY,JSON.stringify(data)); render();}
  function toast(msg){const el=$("toast");el.textContent=msg;el.classList.add("show");setTimeout(()=>el.classList.remove("show"),2200);}
  function esc(s){return String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));}
  function allCards(){return Object.values(data.decks).flatMap(d=>d.cards);}
  function today(){const d=new Date();return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}-${String(d.getDate()).padStart(2,"0")}`;}
  function due(c){return !c.due || c.due<=today();}
  function render(){
    const cards=allCards(), dueCards=cards.filter(due);
    $("dueCount").textContent=dueCards.length;$("totalCount").textContent=cards.length;$("streakCount").textContent=data.streak||0;
    $("historyCount").textContent=`${cards.length} cards`;
    const list=$("deckList");
    const decks=Object.entries(data.decks);
    list.innerHTML=decks.length?decks.map(([id,d])=>`<button class="deck" data-deck="${esc(id)}"><span class="deck-symbol">▤</span><span class="deck-info"><span class="deck-name">${esc(d.name)}</span><span class="deck-meta">${d.cards.length} cards · ${d.cards.filter(due).length} due</span></span><span class="deck-arrow">›</span></button>`).join(""):`<div class="empty-state">Your chapter decks will appear here.<br>Import your first chapter CSV to begin 🌷</div>`;
    list.querySelectorAll("[data-deck]").forEach(b=>b.addEventListener("click",()=>startDeck(b.dataset.deck)));
  }
  function parseCSV(text){
    const rows=[];let row=[],cell="",quoted=false;
    for(let i=0;i<text.length;i++){const c=text[i],n=text[i+1];if(c==='"'&&quoted&&n==='"'){cell+='"';i++;}else if(c==='"'){quoted=!quoted;}else if(c===","&&!quoted){row.push(cell);cell="";}else if((c==="\n"||c==="\r")&&!quoted){if(c==="\r"&&n==="\n")i++;row.push(cell);if(row.some(x=>x.trim()))rows.push(row);row=[];cell="";}else cell+=c;}
    row.push(cell);if(row.some(x=>x.trim()))rows.push(row);
    if(rows.length<2)throw Error("CSV needs a header row and at least one card.");
    const headers=rows.shift().map(x=>x.trim().toLowerCase());
    return rows.map(r=>Object.fromEntries(headers.map((h,i)=>[h,(r[i]||"").trim()])));
  }
  $("csvInput").addEventListener("change",async e=>{
    const file=e.target.files[0];if(!file)return;
    try{
      const rows=parseCSV(await file.text());
      const first=rows[0], pick=(obj,names)=>{for(const n of names)if(obj[n])return obj[n];return "";};
      const cards=rows.map(r=>({front:pick(r,["question","front","prompt"]),back:pick(r,["answer","back","response"]),source_page:pick(r,["source_page","page"]),due:today(),interval:0,seen:0})).filter(c=>c.front&&c.back);
      if(!cards.length)throw Error("No valid cards found. Check question/front and answer/back columns.");
      const chapter=pick(first,["chapter","deck","chapter_name"])||file.name.replace(/\.csv$/i,"").replace(/[-_]/g," ");
      const id=chapter.toLowerCase().replace(/[^a-z0-9]+/g,"-");
      if(data.decks[id]){if(!confirm(`"${chapter}" already exists. Add ${cards.length} cards to it?`))return;data.decks[id].cards.push(...cards);}
      else data.decks[id]={name:chapter,cards};
      save();toast(`Imported ${cards.length} cards into ${chapter}`);
    }catch(err){alert(err.message||"Could not import this CSV.");}
    e.target.value="";
  });
  function startDeck(id){
    activeDeck=id;queue=data.decks[id].cards.map((c,i)=>i).filter(i=>due(data.decks[id].cards[i]));
    if(!queue.length){queue=data.decks[id].cards.map((c,i)=>i);toast("No cards due — showing this chapter for practice.");}
    index=0;$("studyPanel").hidden=false;$("studyPanel").scrollIntoView({behavior:"smooth",block:"start"});showCard();
  }
  function showCard(){
    const deck=data.decks[activeDeck];if(!deck)return;
    if(index>=queue.length){$("cardLabel").textContent="SESSION COMPLETE";$("cardText").textContent="Lovely work. You showed up for your revision today. ♡";$("reviewActions").hidden=true;$("studyNote").textContent="Return to your library whenever you're ready.";return;}
    const c=deck.cards[queue[index]];flipped=false;
    $("studyDeckName").textContent=deck.name;$("cardPosition").textContent=`${index+1} / ${queue.length}`;
    $("studyProgress").style.width=`${index/queue.length*100}%`;
    $("cardLabel").textContent="QUESTION";$("cardText").textContent=c.front;$("reviewActions").hidden=true;
    $("studyNote").textContent="Try to recall the answer before flipping the card.";
  }
  $("flashcard").addEventListener("click",()=>{
    if(!activeDeck||index>=queue.length)return;
    const c=data.decks[activeDeck].cards[queue[index]];flipped=!flipped;
    $("cardLabel").textContent=flipped?"ANSWER":"QUESTION";$("cardText").textContent=flipped?c.back:c.front;
    $("reviewActions").hidden=!flipped;$("studyNote").textContent=flipped?"How well did you remember it?":"Try to recall the answer before flipping the card.";
  });
  function review(remembered){
    const c=data.decks[activeDeck].cards[queue[index]];
    c.seen=(c.seen||0)+1;
    if(remembered){c.interval=Math.max(1,(c.interval||0)===0?1:(c.interval||1)*2);c.due=new Date(Date.now()+c.interval*86400000).toISOString().slice(0,10);}
    else{c.interval=0;c.due=today();}
    data.lastStudy=today();if(data.lastStreakDay!==today()){data.streak=(data.streak||0)+1;data.lastStreakDay=today();}
    index++;save();showCard();
  }
  $("againBtn").addEventListener("click",()=>review(false));
  $("rememberedBtn").addEventListener("click",()=>review(true));
  $("backBtn").addEventListener("click",()=>{$("studyPanel").hidden=true;activeDeck=null;});
  $("backupBtn").addEventListener("click",()=>{
    const blob=new Blob([JSON.stringify(data,null,2)],{type:"application/json"}),url=URL.createObjectURL(blob),a=document.createElement("a");
    a.href=url;a.download="little-recall-backup.json";a.click();URL.revokeObjectURL(url);toast("Backup downloaded");
  });
  $("restoreBtn").addEventListener("click",()=>$("restoreInput").click());
  $("restoreInput").addEventListener("change",async e=>{const f=e.target.files[0];if(!f)return;try{const parsed=JSON.parse(await f.text());if(!parsed.decks)throw Error();data=parsed;save();toast("Backup restored");}catch{alert("That backup file could not be read.");}e.target.value="";});
  $("resetBtn").addEventListener("click",()=>{if(!confirm("Reset review progress for all cards? Your imported cards will remain."))return;Object.values(data.decks).forEach(d=>d.cards.forEach(c=>{c.due=today();c.interval=0;c.seen=0;}));data.streak=0;save();toast("Study progress reset");});
  if("serviceWorker" in navigator && location.protocol.startsWith("http"))navigator.serviceWorker.register("./sw.js").catch(()=>{});
  render();
})();