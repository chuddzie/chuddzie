const games = [
  {id:"reaction",name:"Reaction Time",category:"Arcade",emoji:"⚡",color:"#fff2cf",desc:"Test how fast you can react when the screen changes."},
  {id:"guess",name:"Number Guess",category:"Puzzle",emoji:"🔢",color:"#e7f7ee",desc:"Can you find the secret number in fewer guesses?"},
  {id:"tictactoe",name:"Tic-Tac-Toe",category:"Strategy",emoji:"⭕",color:"#f0eaff",desc:"Play the classic X and O game against a friend."},
  {id:"clicker",name:"Cookie Clicker Mini",category:"Arcade",emoji:"🍪",color:"#fff0e5",desc:"Click the cookie and try to beat your score."},
  {id:"memory",name:"Memory Match",category:"Puzzle",emoji:"🧠",color:"#e8f3ff",desc:"Flip cards and find all the matching pairs."},
  {id:"goal",name:"Penalty Shootout",category:"Sports",emoji:"⚽",color:"#e8f8e9",desc:"Pick a direction and see if you can score."}
];
const grid=document.getElementById("gameGrid"), search=document.getElementById("searchInput");
let category="All";
function render(){
 const term=search.value.toLowerCase();
 const shown=games.filter(g=>(category==="All"||g.category===category)&&(g.name.toLowerCase().includes(term)||g.desc.toLowerCase().includes(term)));
 grid.innerHTML=shown.map(g=>`<article class="game-card"><div class="card-art" style="--art:${g.color}">${g.emoji}</div><div class="card-info"><div class="card-top"><h3>${g.name}</h3><span class="tag">${g.category}</span></div><p>${g.desc}</p><button class="play-btn" data-play="${g.id}">Play game →</button></div></article>`).join("");
 document.getElementById("gameCount").textContent=`${shown.length} game${shown.length===1?"":"s"}`;
 document.getElementById("emptyState").classList.toggle("hidden",shown.length!==0);
}
document.getElementById("filters").addEventListener("click",e=>{const b=e.target.closest("[data-category]");if(!b)return;category=b.dataset.category;document.querySelectorAll(".filter").forEach(x=>x.classList.toggle("active",x===b));render();});
search.addEventListener("input",render);
document.getElementById("themeBtn").addEventListener("click",()=>document.body.classList.toggle("dark"));
grid.addEventListener("click",e=>{const b=e.target.closest("[data-play]");if(b)openGame(b.dataset.play);});
document.getElementById("closeGame").addEventListener("click",()=>document.getElementById("player").classList.add("hidden"));
function openGame(id){
 const game=games.find(g=>g.id===id); document.getElementById("gameTitle").textContent=game.name;
 const panel=document.getElementById("player"), stage=document.getElementById("gameStage");panel.classList.remove("hidden");
 const views={reaction:reactionGame,guess:guessGame,tictactoe:ticGame,clicker:clickerGame,memory:memoryGame,goal:goalGame};
 views[id](stage);panel.scrollIntoView({behavior:"smooth",block:"start"});
}
function reactionGame(stage){
 stage.innerHTML=`<div class="stage-inner"><h3>Wait for green...</h3><p>Press start, then click the green box as quickly as possible.</p><button class="game-action" id="startReact">Start</button><div id="reactBox" style="margin:14px auto;padding:30px;border-radius:12px;background:#e5e7eb;color:#303846;font-weight:800;max-width:300px">Ready?</div><p id="reactResult">Your time will show here.</p></div>`;
 let timer,started=false;const box=stage.querySelector("#reactBox"),result=stage.querySelector("#reactResult");
 stage.querySelector("#startReact").onclick=()=>{clearTimeout(timer);started=false;box.style.background="#e5e7eb";box.textContent="Wait...";result.textContent="";timer=setTimeout(()=>{started=true;box.style.background="#22c55e";box.textContent="CLICK NOW";window.reactStart=performance.now();},1200+Math.random()*2800);};
 box.onclick=()=>{if(started){result.textContent=`Your reaction time: ${Math.round(performance.now()-window.reactStart)} ms`;started=false;}else{result.textContent="Wait for the green box!";}};
}
function guessGame(stage){
 let secret=Math.floor(Math.random()*100)+1,tries=0;
 stage.innerHTML=`<div class="stage-inner"><h3>Guess a number from 1 to 100</h3><p id="guessMsg">Enter a number and press Guess.</p><input id="guessInput" type="number" min="1" max="100" style="padding:11px;border:1px solid #aab4c5;border-radius:8px;width:130px"><button class="game-action" id="guessBtn">Guess</button><p id="guessTries">Guesses: 0</p><button class="game-action secondary" id="guessReset">New number</button></div>`;
 const input=stage.querySelector("#guessInput"),msg=stage.querySelector("#guessMsg"),count=stage.querySelector("#guessTries");
 stage.querySelector("#guessBtn").onclick=()=>{const n=Number(input.value);if(!Number.isInteger(n)||n<1||n>100){msg.textContent="Enter a whole number from 1 to 100.";return;}tries++;count.textContent=`Guesses: ${tries}`;msg.textContent=n===secret?"You got it! 🎉":n<secret?"Too low. Try higher!":"Too high. Try lower!";};
 stage.querySelector("#guessReset").onclick=()=>{secret=Math.floor(Math.random()*100)+1;tries=0;input.value="";count.textContent="Guesses: 0";msg.textContent="New number picked. Good luck!";};
}
function ticGame(stage){
 let board=Array(9).fill(""),turn="X",done=false;
 stage.innerHTML=`<div class="stage-inner"><h3>Tic-Tac-Toe</h3><p id="ticMsg">X goes first.</p><div class="board">${board.map((_,i)=>`<button class="cell" data-cell="${i}"></button>`).join("")}</div><button class="game-action secondary" id="ticReset">Restart</button></div>`;
 const msg=stage.querySelector("#ticMsg");
 function check(){const lines=[[0,1,2],[3,4,5],[6,7,8],[0,3,6],[1,4,7],[2,5,8],[0,4,8],[2,4,6]];return lines.some(l=>l.every(i=>board[i]===turn));}
 stage.querySelector(".board").onclick=e=>{const c=e.target.closest("[data-cell]");if(!c||done)return;const i=Number(c.dataset.cell);if(board[i])return;board[i]=turn;c.textContent=turn;if(check()){msg.textContent=`${turn} wins!`;done=true;}else if(board.every(Boolean)){msg.textContent="It's a draw!";done=true;}else{turn=turn==="X"?"O":"X";msg.textContent=`${turn}'s turn.`;}};
 stage.querySelector("#ticReset").onclick=()=>{board.fill("");turn="X";done=false;stage.querySelectorAll(".cell").forEach(c=>c.textContent="");msg.textContent="X goes first.";};
}
function clickerGame(stage){
 let score=0;
 stage.innerHTML=`<div class="stage-inner"><h3>Cookie Clicker Mini</h3><p>Click the cookie as many times as you can.</p><button id="cookie" style="font-size:70px;border:0;background:transparent;cursor:pointer">🍪</button><div class="big-number" id="cookieScore">0</div><button class="game-action secondary" id="cookieReset">Reset score</button></div>`;
 stage.querySelector("#cookie").onclick=()=>{score++;stage.querySelector("#cookieScore").textContent=score;};
 stage.querySelector("#cookieReset").onclick=()=>{score=0;stage.querySelector("#cookieScore").textContent=score;};
}
function memoryGame(stage){
 const icons=["🍎","🚀","🐸","⭐","🎧","⚽","🍎","🚀","🐸","⭐","🎧","⚽"].sort(()=>Math.random()-.5);
 let open=[],matched=[];
 stage.innerHTML=`<div class="stage-inner"><h3>Memory Match</h3><p>Find all six matching pairs.</p><div id="memoryBoard" style="display:grid;grid-template-columns:repeat(4,58px);gap:7px;justify-content:center"></div><p id="memoryMsg">Matched: 0 / 6</p><button class="game-action secondary" id="memoryReset">Shuffle cards</button></div>`;
 const board=stage.querySelector("#memoryBoard");
 function draw(){board.innerHTML=icons.map((v,i)=>`<button class="cell" style="width:58px;height:58px;font-size:23px" data-card="${i}">${matched.includes(i)||open.includes(i)?v:"?"}</button>`).join("");}
 draw();
 board.onclick=e=>{const b=e.target.closest("[data-card]");if(!b)return;const i=+b.dataset.card;if(open.includes(i)||matched.includes(i)||open.length===2)return;open.push(i);draw();if(open.length===2){if(icons[open[0]]===icons[open[1]]){matched.push(...open);open=[];stage.querySelector("#memoryMsg").textContent=`Matched: ${matched.length/2} / 6`;if(matched.length===12)stage.querySelector("#memoryMsg").textContent="You matched every pair! 🎉";}else setTimeout(()=>{open=[];draw();},750);}};
 stage.querySelector("#memoryReset").onclick=()=>{icons.sort(()=>Math.random()-.5);open=[];matched=[];stage.querySelector("#memoryMsg").textContent="Matched: 0 / 6";draw();};
}
function goalGame(stage){
 let goals=0,shots=0;
 stage.innerHTML=`<div class="stage-inner"><h3>Penalty Shootout ⚽</h3><p>Choose where to shoot. The goalkeeper picks a direction too.</p><div class="big-number" id="goalScore">0 / 0</div><button class="game-action" data-dir="Left">← Left</button><button class="game-action" data-dir="Center">Center</button><button class="game-action" data-dir="Right">Right →</button><p id="goalMsg">Take your first shot!</p><button class="game-action secondary" id="goalReset">Reset</button></div>`;
 const msg=stage.querySelector("#goalMsg"),score=stage.querySelector("#goalScore");
 stage.querySelectorAll("[data-dir]").forEach(b=>b.onclick=()=>{shots++;const keeper=["Left","Center","Right"][Math.floor(Math.random()*3)];if(b.dataset.dir!==keeper){goals++;msg.textContent="GOAL! Great shot!";}else msg.textContent="Saved by the goalkeeper!";score.textContent=`${goals} / ${shots}`;});
 stage.querySelector("#goalReset").onclick=()=>{goals=0;shots=0;score.textContent="0 / 0";msg.textContent="Take your first shot!";};
}
render();
