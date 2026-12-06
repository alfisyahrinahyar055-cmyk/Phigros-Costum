import fs from "node:fs";
import path from "node:path";

app.use(express.json());

const dataDir = process.env.DATA_DIR || "./data";
const draftsFile = path.join(dataDir, "level-drafts.json");

function readDrafts() {
  fs.mkdirSync(dataDir, { recursive: true });

  if (!fs.existsSync(draftsFile)) {
    fs.writeFileSync(draftsFile, "[]");
  }

  return JSON.parse(fs.readFileSync(draftsFile, "utf8"));
}

app.get("/buat-level", (_req, res) => {
  res.send(`
<!DOCTYPE html>
<html lang="id">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Phigros Costum - Create Level</title>
<style>
*{box-sizing:border-box}
body{
  margin:0;padding:20px;
  background:#061326;color:white;
  font-family:Arial,sans-serif
}
main{
  max-width:520px;margin:30px auto;
  padding:22px;border-radius:18px;
  background:#102b49;
  border:1px solid #168bff;
  box-shadow:0 0 22px #087bff55
}
h1{color:#58caff;text-align:center}
.step{display:none}
.step.active{display:block}
input,select{
  width:100%;padding:13px;margin:9px 0 17px;
  border:1px solid #258dce;border-radius:9px;
  background:#071b30;color:white
}
label{color:#a9dcff}
button{
  padding:13px 20px;border:0;border-radius:9px;
  background:#168bff;color:white;font-weight:bold;
  margin:5px;cursor:pointer
}
#status{color:#8ee7ff;text-align:center}
</style>
</head>
<body>
<main>
<h1>PHIGROS COSTUM</h1>
<p style="text-align:center">Create Level • Blue Neon</p>

<form id="creator">
<section class="step active">
<h3>01 — Informasi Lagu</h3>
<label>Judul lagu</label>
<input name="title" required placeholder="Masukkan judul lagu">
<label>Artis</label>
<input name="artist" required placeholder="Nama artis">
<button type="button" onclick="next()">Selanjutnya</button>
</section>

<section class="step">
<h3>02 — Informasi Chart</h3>
<label>Difficulty</label>
<select name="difficulty">
<option>EZ</option><option>HD</option>
<option>IN</option><option>AT</option>
</select>
<label>Level</label>
<input name="level" required placeholder="Contoh: 15">
<button type="button" onclick="back()">Kembali</button>
<button type="button" onclick="next()">Selanjutnya</button>
</section>

<section class="step">
<h3>03 — Data Tambahan</h3>
<label>Nama pembuat chart</label>
<input name="charter" placeholder="Nama charter">
<label>Deskripsi</label>
<input name="description" placeholder="Deskripsi level">
<button type="button" onclick="back()">Kembali</button>
<button type="button" onclick="next()">Selanjutnya</button>
</section>

<section class="step">
<h3>04 — Konfirmasi</h3>
<p>Periksa informasi lagu sebelum menyimpan draft.</p>
<div id="review"></div>
<button type="button" onclick="back()">Kembali</button>
<button type="submit">Simpan Draft</button>
</section>
</form>
<p id="status"></p>
</main>

<script>
let current=0;
const steps=document.querySelectorAll(".step");
function show(){
  steps.forEach((s,i)=>s.classList.toggle("active",i===current));
}
function next(){
  if(current===0){
    const f=document.querySelector('[name="title"]');
    const a=document.querySelector('[name="artist"]');
    if(!f.value.trim()||!a.value.trim()){
      alert("Isi judul dan artis dahulu.");return;
    }
  }
  if(current===1){
    const l=document.querySelector('[name="level"]');
    if(!l.value.trim()){
      alert("Isi level dahulu.");return;
    }
  }
  current=Math.min(current+1,3);
  if(current===3){
    const data=Object.fromEntries(new FormData(document.querySelector("#creator")));
    document.querySelector("#review").innerHTML=
      "<p>Judul: "+safe(data.title)+"</p>"+
      "<p>Artis: "+safe(data.artist)+"</p>"+
      "<p>Difficulty: "+safe(data.difficulty)+"</p>"+
      "<p>Level: "+safe(data.level)+"</p>"+
      "<p>Charter: "+safe(data.charter)+"</p>";
  }
  show();
}
function back(){current=Math.max(current-1,0);show();}
function safe(v){
  return String(v||"").replace(/[&<>"']/g,c=>({
    "&":"&amp;","<":"&lt;",">":"&gt;",
    '"':"&quot;","'":"&#39;"
  }[c]));
}
document.querySelector("#creator").addEventListener("submit",async e=>{
  e.preventDefault();
  const data=Object.fromEntries(new FormData(e.target));
  const status=document.querySelector("#status");
  status.textContent="Menyimpan draft...";
  try{
    const response=await fetch("/api/level-drafts",{
      method:"POST",
      headers:{"Content-Type":"application/json"},
      body:JSON.stringify(data)
    });
    const result=await response.json();
    if(!response.ok) throw new Error(result.error||"Gagal");
    status.textContent="Draft berhasil disimpan!";
    e.target.reset();
    current=0;show();
  }catch(err){
    status.textContent="Gagal: "+err.message;
  }
});
</script>
</body>
</html>
  `);
});

app.post("/api/level-drafts", (req, res) => {
  const { title, artist, difficulty, level, charter, description } = req.body;

  if (!title || !artist || !level) {
    return res.status(400).json({ error: "Data wajib belum lengkap." });
  }

  const drafts = readDrafts();

  const draft = {
    id: Date.now().toString(),
    title: String(title).slice(0, 120),
    artist: String(artist).slice(0, 120),
    difficulty: String(difficulty),
    level: String(level).slice(0, 20),
    charter: String(charter || "").slice(0, 120),
    description: String(description || "").slice(0, 500),
    createdAt: new Date().toISOString()
  };

  drafts.push(draft);
  fs.writeFileSync(draftsFile, JSON.stringify(drafts, null, 2));

  res.json({ success: true, id: draft.id });
});
