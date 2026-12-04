var $=function(i){return document.getElementById(i)};
function esc(s){return String(s).replace(/[&<>"']/g,function(c){return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]})}
var S={groups:[],items:[],rules:{hours:[],cols:["",""],rows:[],notes:[]}};
var cat="",logged=false,canEdit=true,editing=false,dirty=false,art=null,assets=true,SESS={};
function grp(id){return S.groups.filter(function(g){return g.id===id})[0]||{name:"Khác",h:230}}
function safeImg(u){return /^(images\/|https:\/\/)/.test(u||"")?u:""}
function pr(v){return v?v+"k":"Chưa có"}
function tile(d){var g=grp(d.g),im=safeImg(d.img);
  return '<div class="tile" style="background:linear-gradient(135deg,hsl('+g.h+' 55% 36%),hsl('+g.h+' 60% 14%))">'+(im?'<img src="'+esc(SESS[im]||im)+'" alt="'+esc(d.n)+'" loading="lazy">':'')+'<span>'+esc(g.name)+'</span></div>'}
function chips(){
  var all=[{id:"",name:"Tất cả"}].concat(S.groups);
  $("chips").innerHTML=all.map(function(g){var n=S.items.filter(function(d){return !g.id||d.g===g.id}).length;
    return '<button class="chip" data-g="'+esc(g.id)+'" aria-pressed="'+(g.id===cat)+'">'+esc(g.name)+' ('+n+')</button>'}).join("");
}
function render(){
  var q=$("q").value.trim().toLowerCase(),k=$("sort").value;
  var l=S.items.filter(function(d){return (!cat||d.g===cat)&&d.n.toLowerCase().indexOf(q)>-1});
  if(k)l=l.slice().sort(function(a,b){return (a[k]||1e9)-(b[k]||1e9)});
  $("grid").innerHTML=l.length?l.map(function(d){
    return '<article class="card">'+tile(d)+'<h3>'+esc(d.n)+'</h3><div class="prices"><div><small>Test</small><b>'+pr(d.t)+'</b></div><div><small>Shoot</small><b>'+pr(d.s)+'</b></div><div><small>Fes</small><b>'+pr(d.f)+'</b></div></div>'+
    (editing?'<div class="acts"><button class="chip" data-a="edit" data-id="'+esc(d.id)+'">Sửa</button>'+(assets?'<label class="chip">Đổi ảnh<input type="file" accept="image/*" data-up="'+esc(d.id)+'" hidden></label>':'<button class="chip" data-a="noimg">Đổi ảnh</button>')+'<button class="chip" data-a="del" data-id="'+esc(d.id)+'">Xóa</button></div>':'')+'</article>'}).join("")
    :'<p class="empty">Không tìm thấy nhân vật nào khớp. Thử tên khác hoặc chọn “Tất cả”.</p>';
}
function bar(){var b=$("adminBar");if(!logged){b.innerHTML="";return}
  b.innerHTML='<div class="adm"><button class="chip" data-a="mode" aria-pressed="'+editing+'">Chế độ quản lý</button><button class="chip" data-a="logout">Đăng xuất</button>'+(canEdit?'':'<span class="dirty">Tài khoản Claude đang dùng chưa có quyền xuất bản nên thay đổi sẽ không được lưu.</span>')+
  (editing?'<button class="chip" data-a="add">+ Thêm sản phẩm</button><button class="chip" data-a="groups">Quản lý nhóm</button><button class="chip" data-a="rules">Sửa luật thuê</button><button class="chip pub" data-a="pub">Tải data.json</button>'+(dirty?'<span class="dirty">Có thay đổi chưa tải về data.json</span>':''):'')+'<span id="msg" class="dirty"></span></div>'}
function mark(){dirty=true;bar();chips();render();rules()}

function shrink(f){return createImageBitmap(f).then(function(bm){var s=Math.min(1,900/Math.max(bm.width,bm.height)),c=document.createElement("canvas");c.width=Math.round(bm.width*s);c.height=Math.round(bm.height*s);c.getContext("2d").drawImage(bm,0,0,c.width,c.height);
  return new Promise(function(res,rej){c.toBlob(function(b){b?res(b):rej()},"image/jpeg",.85)})})}

function openEdit(id){
  var isNew=!id,cur=isNew?{id:"p"+Date.now().toString(36),n:"",g:S.groups[0].id,t:0,s:0,f:0,img:""}:JSON.parse(JSON.stringify(S.items.filter(function(d){return d.id===id})[0]));
  var d=$("dlg");
  d.innerHTML='<div class="f"><h2>'+(isNew?"Thêm sản phẩm":"Sửa sản phẩm")+'</h2><label>Tên nhân vật / bộ đồ<input id="fn" value="'+esc(cur.n)+'"></label>'+
  '<label>Nhóm<select id="fg">'+S.groups.map(function(g){return '<option value="'+esc(g.id)+'"'+(g.id===cur.g?' selected':'')+'>'+esc(g.name)+'</option>'}).join("")+'</select></label>'+
  '<div class="row3"><label>Test (k)<input id="ft" type="number" min="0" value="'+cur.t+'"></label><label>Shoot (k)<input id="fs2" type="number" min="0" value="'+cur.s+'"></label><label>Fes (k)<input id="ff" type="number" min="0" value="'+cur.f+'"></label></div>'+
  '<p class="note">Để 0 nếu không có giá cho mục đó.</p><div id="pv"></div>'+
  (assets?'<label>Hình ảnh<input id="fi" type="file" accept="image/*"></label>':'<p class="note">Chỉ chủ sở hữu hoặc biên tập viên mới tải được ảnh.</p>')+
  '<p class="note" id="em"></p><div class="acts"><button class="chip" id="fx">Hủy</button><button class="chip pub" id="fsv">Lưu</button></div></div>';
  function pv(){var im=safeImg(cur.img);$("pv").innerHTML=im?'<img class="pvi" src="'+esc(SESS[im]||im)+'" alt=""><button class="chip" id="fr">Xóa ảnh</button>':'<p class="note">Chưa có ảnh</p>';
    if(im)$("fr").onclick=function(){cur.img="";pv()}}
  pv();
  if(assets)$("fi").onchange=function(e){var f=e.target.files[0];if(!f)return;$("pv").textContent="Đang tải ảnh...";
    shrink(f).then(function(b){return local(b,cur.id)}).then(function(r){cur.img=r.url;pv()}).catch(function(){$("pv").textContent="Không tải được ảnh, thử ảnh khác."})};
  $("fx").onclick=function(){d.close()};
  $("fsv").onclick=function(){var n=$("fn").value.trim();if(!n){$("em").textContent="Hãy nhập tên.";return}
    cur.n=n;cur.g=$("fg").value;cur.t=Math.max(0,+$("ft").value||0);cur.s=Math.max(0,+$("fs2").value||0);cur.f=Math.max(0,+$("ff").value||0);
    if(isNew)S.items.unshift(cur);else S.items=S.items.map(function(x){return x.id===cur.id?cur:x});
    d.close();mark()};
  d.showModal();
}
function openGroups(){
  var d=$("dlg");
  function draw(msg){
    d.innerHTML='<div class="f"><h2>Nhóm nhân vật</h2>'+S.groups.map(function(g,i){return '<div class="grow"><input data-i="'+i+'" value="'+esc(g.name)+'" aria-label="Tên nhóm"><button class="chip" data-gd="'+i+'">Xóa</button></div>'}).join("")+
    '<div class="grow"><input id="ng" placeholder="Tên nhóm mới"><button class="chip" id="nga">Thêm nhóm</button></div><p class="note">'+esc(msg||"")+'</p><div class="acts"><button class="chip pub" id="gx">Xong</button></div></div>';
    [].forEach.call(d.querySelectorAll("input[data-i]"),function(inp){inp.oninput=function(){S.groups[+inp.dataset.i].name=inp.value;mark()}});
    [].forEach.call(d.querySelectorAll("[data-gd]"),function(b){b.onclick=function(){var g=S.groups[+b.dataset.gd],n=S.items.filter(function(x){return x.g===g.id}).length;
      if(n){draw("Nhóm này còn "+n+" sản phẩm. Hãy chuyển các sản phẩm sang nhóm khác trước khi xóa.");return}
      S.groups.splice(+b.dataset.gd,1);if(cat===g.id)cat="";mark();draw()}});
    $("nga").onclick=function(){var v=$("ng").value.trim();if(!v)return;S.groups.push({id:"g"+Date.now().toString(36),name:v,h:[160,300,25,50,340][S.groups.length%5]});mark();draw()};
    $("gx").onclick=function(){d.close()};
  }
  draw();d.showModal();
}
var HASH="6e2b1ead86422f81e3adc4f1054d6a918f4fc517a5e24930c0a68c4bfa64be3b";
function sha(t){return crypto.subtle.digest("SHA-256",new TextEncoder().encode(t)).then(function(b){return [].map.call(new Uint8Array(b),function(x){return ("0"+x.toString(16)).slice(-2)}).join("")})}
function openLogin(){var d=$("dlg");
  d.innerHTML='<div class="f"><h2>Đăng nhập quản trị</h2><label>Tên tài khoản<input id="lu" autocomplete="username"></label><label>Mật khẩu<input id="lp" type="password" autocomplete="current-password"></label><p class="note" id="lm"></p><div class="acts"><button class="chip" id="lx">Hủy</button><button class="chip pub" id="lg">Đăng nhập</button></div></div>';
  $("lx").onclick=function(){d.close()};
  function go(){sha($("lu").value.trim().toLowerCase()+":"+$("lp").value).then(function(h){if(h===HASH){logged=true;try{sessionStorage.setItem("hm","1")}catch(x){}d.close();bar();render()}else $("lm").textContent="Sai tên tài khoản hoặc mật khẩu."})}
  $("lg").onclick=go;$("lp").onkeydown=function(e){if(e.key==="Enter")go()};d.showModal()}
function ml(t){return esc(t).replace(/\n/g,"<br>")}
function lines(t){return t.split("\n").map(function(x){return x.trim()}).filter(Boolean)}
function rules(){var R=S.rules;
  $("hours").innerHTML='<b>Thời gian làm việc</b>'+R.hours.map(function(h){return '<span>'+esc(h)+'</span>'}).join("");
  $("rtable").innerHTML='<thead><tr><th>Luật</th><th>'+esc(R.cols[0])+'</th><th>'+esc(R.cols[1])+'</th></tr></thead><tbody>'+R.rows.map(function(r){
    return '<tr><th scope="row">'+esc(r.k)+'</th>'+(r.b?'<td>'+ml(r.a)+'</td><td>'+ml(r.b)+'</td>':'<td colspan="2">'+ml(r.a)+'</td>')+'</tr>'}).join("")+'</tbody>';
  $("notes").innerHTML=R.notes.map(function(n){return '<li>'+esc(n)+'</li>'}).join("")}
function openRules(){var R=JSON.parse(JSON.stringify(S.rules)),d=$("dlg");
  function collect(){R.hours=lines($("rh").value);R.cols=[$("c0").value.trim()||"Cột 1",$("c1").value.trim()||"Cột 2"];R.notes=lines($("rn").value);
    R.rows=R.rows.map(function(r,i){return {k:d.querySelector('[data-k="'+i+'"]').value.trim(),a:d.querySelector('[data-a2="'+i+'"]').value.trim(),b:d.querySelector('[data-b="'+i+'"]').value.trim()}})}
  function paint(){
    d.innerHTML='<div class="f"><h2>Sửa luật thuê đồ</h2><label>Thời gian làm việc (mỗi dòng một mục)<textarea id="rh" rows="2">'+esc(R.hours.join("\n"))+'</textarea></label>'+
    '<div class="row2"><label>Tên cột 1<input id="c0" value="'+esc(R.cols[0])+'"></label><label>Tên cột 2<input id="c1" value="'+esc(R.cols[1])+'"></label></div>'+
    R.rows.map(function(r,i){return '<fieldset><legend>Mục '+(i+1)+'</legend><label>Tên mục<input data-k="'+i+'" value="'+esc(r.k)+'"></label><label>Nội dung cột 1 (nếu ô cột 2 để trống thì áp dụng chung cho cả hai)<textarea data-a2="'+i+'" rows="3">'+esc(r.a)+'</textarea></label><label>Nội dung cột 2<textarea data-b="'+i+'" rows="3">'+esc(r.b||"")+'</textarea></label><button class="chip" data-rd="'+i+'">Xóa mục</button></fieldset>'}).join("")+
    '<button class="chip" id="ra">+ Thêm mục</button><label>Ghi chú (mỗi dòng một ý)<textarea id="rn" rows="7">'+esc(R.notes.join("\n"))+'</textarea></label><div class="acts"><button class="chip" id="rx">Hủy</button><button class="chip pub" id="rs">Lưu</button></div></div>';
    [].forEach.call(d.querySelectorAll("[data-rd]"),function(b){b.onclick=function(){collect();R.rows.splice(+b.dataset.rd,1);paint()}});
    $("ra").onclick=function(){collect();R.rows.push({k:"",a:"",b:""});paint()};
    $("rx").onclick=function(){d.close()};
    $("rs").onclick=function(){collect();R.rows=R.rows.filter(function(r){return r.k||r.a});S.rules=R;d.close();mark()};
  }
  paint();d.showModal()}
function dl(b,n){var a=document.createElement("a");a.href=URL.createObjectURL(b);a.download=n;document.body.appendChild(a);a.click();a.remove()}
function local(b,id){var n=id+"-"+Date.now().toString(36)+".jpg",p="images/"+n;SESS[p]=URL.createObjectURL(b);dl(b,n);return Promise.resolve({url:p})}
function pub(){dl(new Blob([JSON.stringify(S,null,2)],{type:"application/json"}),"data.json");var m=$("msg");if(m)m.textContent="Đã tải data.json. Chép đè vào kho GitHub, cùng các ảnh mới tải về vào thư mục images."}

document.addEventListener("click",function(e){var b=e.target.closest("[data-a]");if(!b)return;var a=b.dataset.a,id=b.dataset.id;
  if(a==="login")openLogin();
  else if(a==="noimg"){var mm=$("msg");if(mm)mm.textContent="Cần mở trang bằng tài khoản Claude chủ sở hữu hoặc biên tập viên để tải ảnh."}
  else if(a==="logout"){logged=false;editing=false;try{sessionStorage.removeItem("hm")}catch(x){}bar();render()}
  else if(a==="mode"){editing=!editing;bar();render()}
  else if(a==="add"){S.groups.length?openEdit():openGroups()}
  else if(a==="edit")openEdit(id);
  else if(a==="groups")openGroups();
  else if(a==="rules")openRules();
  else if(a==="pub")pub();
  else if(a==="del"){if(b.dataset.arm){S.items=S.items.filter(function(d){return d.id!==id});mark()}
    else{b.dataset.arm=1;b.textContent="Bấm lại để xóa";setTimeout(function(){delete b.dataset.arm;b.textContent="Xóa"},3000)}}
});
document.addEventListener("change",function(e){var i=e.target.closest&&e.target.closest("input[data-up]");if(!i||!i.files[0]||!assets)return;var id=i.dataset.up,m=$("msg");if(m)m.textContent="Đang tải ảnh...";
  shrink(i.files[0]).then(function(b){return local(b,id)}).then(function(r){S.items.forEach(function(d){if(d.id===id)d.img=r.url});mark();var m2=$("msg");if(m2)m2.textContent="Đã cập nhật ảnh. Nhớ bấm Xuất bản thay đổi."}).catch(function(){var m2=$("msg");if(m2)m2.textContent="Không tải được ảnh, thử ảnh khác."})});
$("chips").onclick=function(e){var b=e.target.closest(".chip");if(!b)return;cat=b.dataset.g;chips();render()};
$("q").oninput=render;$("sort").onchange=render;
fetch("data.json",{cache:"no-store"}).then(function(r){return r.json()}).then(function(j){S=j;chips();render();rules()}).catch(function(){$("grid").innerHTML='<p class="empty">Không tải được data.json. Hãy mở trang qua GitHub Pages hoặc một máy chủ web, không mở trực tiếp file.</p>'});
try{logged=sessionStorage.getItem("hm")==="1"}catch(x){}bar();
