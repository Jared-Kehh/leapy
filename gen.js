const fs=require("fs");const d="node_modules/wordlist-english/";
const load=f=>JSON.parse(fs.readFileSync(d+f));
const four=a=>a.filter(w=>/^[a-z]{4}$/.test(w));
const common=new Set(four([...load("english-words-10.json"),...load("english-words-20.json"),...load("english-words-35.json")]));
const valid=new Set([...common,...four(load("english-words-40.json")),...four(load("english-words-50.json"))]);
const V=[...valid].sort();
const nb=w=>{const r=[];for(let i=0;i<4;i++)for(let c=97;c<123;c++){const x=w.slice(0,i)+String.fromCharCode(c)+w.slice(i+1);if(x!==w&&valid.has(x))r.push(x)}return r};
const bfs=(a,b)=>{const p=new Map([[a,null]]);let q=[a];while(q.length){const n=[];for(const w of q){if(w===b){const r=[];let x=w;while(x){r.unshift(x);x=p.get(x)}return r}for(const y of nb(w))if(!p.has(y)){p.set(y,w);n.push(y)}}q=n}return null};
const cur=[["poor","rich"],["cold","warm"],["lead","gold"],["hate","love"],["dark","glow"],["wild","tame"],["fish","bird"],["seed","tree"],["rain","snow"],["slow","fast"],["lose","find"],["head","tail"],["moon","star"],["word","game"],["frog","pond"],["sink","swim"]];
for(const [a,b] of cur){const p=bfs(a,b);console.log(a,b,p?p.length-1:"X",p&&p.join(">"))}
fs.writeFileSync("words.txt",V.join(" "));
fs.writeFileSync("common.txt",[...common].sort().join(" "));
console.log(fs.statSync("words.txt").size)
