var $=function(i){return document.getElementById(i)};
function esc(s){return String(s).replace(/[&<>"']/g,function(c){return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]})}
var S={groups:[],items:[],fb:[],rules:{hours:[],cols:["",""],rows:[],notes:[]}};
var cat="",fcat="",view="shop",logged=false,canEdit=true,editing=false,dirty=false,art=null,assets=true,SESS={},PEND={},GH={owner:"humaent",repo:"humacps"},loaded=false;
var SIZES=["XS","S","M","L","XL","2XL","3XL"],FREE="Free size";
function szs(d){return Array.isArray(d.sz)?d.sz:[]}
function szText(d){var a=szs(d);if(a.indexOf(FREE)>-1)return FREE;
  var ix=a.map(function(x){return SIZES.indexOf(x)}).filter(function(i){return i>-1}).sort(function(p,q){return p-q}),out=[],i=0;
  while(i<ix.length){var j=i;while(j+1<ix.length&&ix[j+1]===ix[j]+1)j++;out.push(j>i?SIZES[ix[i]]+"–"+SIZES[ix[j]]:SIZES[ix[i]]);i=j+1}
  return out.join(", ")}
function gs(d){return Array.isArray(d.g)?d.g:(d.g?[d.g]:[])}
function grp(id){return S.groups.filter(function(g){return g.id===id})[0]||{name:"Khác",h:230}}
function safeImg(u){return /^(images\/|https:\/\/)/.test(u||"")?u:""}
function pr(v){return v?v+"k":"Chưa có"}
function nv(v,def){return v==null||isNaN(+v)?def:+v}
function pos(d){var x=nv(d.fx,50),y=nv(d.fy,50),z=nv(d.z,1);return "object-position:"+x+"% "+y+"%;transform-origin:"+x+"% "+y+"%;transform:scale("+z+")"}
function bub(d){var a=szs(d);if(!a.length)return "";
  var l=a.indexOf(FREE)>-1?[FREE]:SIZES.filter(function(z){return a.indexOf(z)>-1});if(!l.length)return "";
  return '<div class="szw" role="img" aria-label="Size '+esc(szText(d))+'" title="Size '+esc(szText(d))+'">'+l.map(function(z){return '<i class="szb'+(z===FREE?' fr':(z.length>2?' xx':''))+'">'+(z===FREE?'<span>Free<br>size</span>':esc(z))+'</i>'}).join("")+'</div>'}
function tile(d){var gl=gs(d),g=grp(gl[0]),im=safeImg(d.img);
  return '<div class="tile" style="background:linear-gradient(135deg,hsl('+g.h+' 55% 36%),hsl('+g.h+' 60% 14%))">'+(im?'<img src="'+esc(SESS[im]||im)+'" alt="'+esc(d.n)+'" loading="lazy" style="'+pos(d)+'">':'')+gl.map(function(i){return '<span>'+esc(grp(i).name)+'</span>'}).join("")+bub(d)+'</div>'}
function chips(){
  var all=[{id:"",name:"Tất cả"}].concat(S.groups);
  $("chips").innerHTML=all.map(function(g){var n=S.items.filter(function(d){return !g.id||gs(d).indexOf(g.id)>-1}).length;
    return '<button class="chip" data-g="'+esc(g.id)+'" aria-pressed="'+(g.id===cat)+'">'+esc(g.name)+' ('+n+')</button>'}).join("");
}
function render(){
  var q=$("q").value.trim().toLowerCase(),k=$("sort").value,sfe=$("szf"),sf=sfe?sfe.value:"";
  var l=S.items.filter(function(d){return (!cat||gs(d).indexOf(cat)>-1)&&d.n.toLowerCase().indexOf(q)>-1&&(!sf||szs(d).indexOf(sf)>-1)});
  if(k)l=l.slice().sort(function(a,b){return (a[k]||1e9)-(b[k]||1e9)});
  $("grid").innerHTML=l.length?l.map(function(d){
    return '<article class="card">'+tile(d)+'<h3>'+esc(d.n)+'</h3>'+'<div class="prices"><div><small>Test</small><b>'+pr(d.t)+'</b></div><div><small>Shoot</small><b>'+pr(d.s)+'</b></div><div><small>Fes</small><b>'+pr(d.f)+'</b></div></div>'+
    (editing?'<div class="acts"><button class="chip" data-a="edit" data-id="'+esc(d.id)+'">Sửa</button>'+(assets?'<label class="chip">Đổi ảnh<input type="file" accept="image/*" data-up="'+esc(d.id)+'" hidden></label>':'<button class="chip" data-a="noimg">Đổi ảnh</button>')+'<button class="chip" data-a="del" data-id="'+esc(d.id)+'">Xóa</button></div>':'')+'</article>'}).join("")
    :'<p class="empty">Không tìm thấy nhân vật nào khớp. Thử tên khác hoặc chọn “Tất cả”.</p>';
}
function bar(){var ab=$("authBtn");ab.textContent=logged?"Đăng xuất":"Rất vui khi được gặp bạn ♥";ab.dataset.a=logged?"logout":"login";var b=$("adminBar");if(!logged){b.innerHTML="";return}
  b.innerHTML='<div class="adm"><button class="chip" data-a="mode" aria-pressed="'+editing+'">Chế độ quản lý</button>'+(canEdit?'':'<span class="dirty">Tài khoản Claude đang dùng chưa có quyền xuất bản nên thay đổi sẽ không được lưu.</span>')+
  (editing?''+(view==="fb"?'<button class="chip" data-a="fbadd">+ Thêm ảnh feedback</button>':'<button class="chip" data-a="add">+ Thêm sản phẩm</button>')+'<button class="chip" data-a="groups">Quản lý nhóm</button>'+(view==="fb"?'':'<button class="chip" data-a="order">Sắp xếp sản phẩm</button>')+'<button class="chip" data-a="fx">Hiệu ứng lễ hội</button><button class="chip" data-a="rules">Sửa luật thuê</button><button class="chip pub" data-a="save"'+(dirty?'':' disabled')+'>Lưu lên GitHub</button>'+(dirty?'<span class="dirty">Có thay đổi chưa lưu lên GitHub</span>':''):'')+'<span id="msg" class="dirty"></span></div>'}
function mark(){dirty=true;bar();chips();render();rules();fbChips();fbRender()}

function shrink(f,m){return createImageBitmap(f).then(function(bm){var s=Math.min(1,(m||900)/Math.max(bm.width,bm.height)),c=document.createElement("canvas");c.width=Math.round(bm.width*s);c.height=Math.round(bm.height*s);c.getContext("2d").drawImage(bm,0,0,c.width,c.height);
  return new Promise(function(res,rej){c.toBlob(function(b){b?res(b):rej()},"image/jpeg",.85)})})}

function openEdit(id){
  var isNew=!id,cur=isNew?{id:"p"+Date.now().toString(36),n:"",g:[S.groups[0].id],t:0,s:0,f:0,img:""}:JSON.parse(JSON.stringify(S.items.filter(function(d){return d.id===id})[0]));
  var d=$("dlg");
  d.innerHTML='<div class="f"><h2>'+(isNew?"Thêm sản phẩm":"Sửa sản phẩm")+'</h2><label>Tên nhân vật / bộ đồ<input id="fn" value="'+esc(cur.n)+'"></label>'+
  '<fieldset class="gs" id="gsbox"><legend>Nhóm (chọn một hoặc nhiều)</legend>'+S.groups.map(function(g){return '<label><input type="checkbox" value="'+esc(g.id)+'"'+(gs(cur).indexOf(g.id)>-1?' checked':'')+'> '+esc(g.name)+'</label>'}).join("")+'</fieldset>'+
  '<fieldset class="gs" id="szbox"><legend>Size mặc vừa (bộ fit nhiều size thì tick nhiều size, ví dụ S và M)</legend>'+SIZES.concat([FREE]).map(function(z){return '<label><input type="checkbox" value="'+esc(z)+'"'+(szs(cur).indexOf(z)>-1?' checked':'')+'> '+esc(z)+'</label>'}).join("")+'</fieldset>'+'<div class="row3"><label>Test (k)<input id="ft" type="number" min="0" value="'+cur.t+'"></label><label>Shoot (k)<input id="fs2" type="number" min="0" value="'+cur.s+'"></label><label>Fes (k)<input id="ff" type="number" min="0" value="'+cur.f+'"></label></div>'+
  '<p class="note">Để 0 nếu không có giá cho mục đó.</p><div id="pv"></div>'+
  (assets?'<label>Hình ảnh<input id="fi" type="file" accept="image/*"></label>':'<p class="note">Chỉ chủ sở hữu hoặc biên tập viên mới tải được ảnh.</p>')+
  '<p class="note" id="em"></p><div class="acts"><button class="chip" id="fx">Hủy</button><button class="chip pub" id="fsv">Lưu</button></div></div>';
  function pv(){var im=safeImg(cur.img);
    if(!im){$("pv").innerHTML='<p class="note">Chưa có ảnh</p>';return}
    $("pv").innerHTML='<p class="note">Kéo ảnh để chỉnh vị trí, dùng thanh trượt để phóng to. Khung này có tỉ lệ giống ô hiển thị ngoài trang và chỉ áp dụng khi bạn bấm Lưu.</p><div class="pf" id="pf"><img id="pimg" src="'+esc(SESS[im]||im)+'" alt="" style="'+pos(cur)+'"></div><label>Phóng to<input id="zr" type="range" min="1" max="3" step="0.05" value="'+nv(cur.z,1)+'"></label><div class="acts" style="padding:0 0 8px"><button class="chip" id="fz">Đặt lại vị trí</button><button class="chip" id="fr">Xóa ảnh</button></div>';
    var pf=$("pf"),pi=$("pimg"),dr=null;
    function ap(){pi.setAttribute("style",pos(cur))}
    pf.onpointerdown=function(e){dr={x:e.clientX,y:e.clientY};pf.setPointerCapture(e.pointerId);pf.style.cursor="grabbing"};
    pf.onpointermove=function(e){if(!dr)return;var w=pf.clientWidth,h=pf.clientHeight;
      cur.fx=Math.max(0,Math.min(100,nv(cur.fx,50)-(e.clientX-dr.x)/w*100));cur.fy=Math.max(0,Math.min(100,nv(cur.fy,50)-(e.clientY-dr.y)/h*100));dr={x:e.clientX,y:e.clientY};ap()};
    pf.onpointerup=pf.onpointercancel=function(){dr=null;pf.style.cursor="grab"};
    $("zr").oninput=function(){cur.z=+$("zr").value;ap()};
    $("fz").onclick=function(){cur.fx=50;cur.fy=50;cur.z=1;pv()};
    $("fr").onclick=function(){cur.img="";pv()}}
  pv();
  if(assets)$("fi").onchange=function(e){var f=e.target.files[0];if(!f)return;$("pv").textContent="Đang tải ảnh...";
    shrink(f).then(function(b){return local(b,cur.id)}).then(function(r){cur.img=r.url;cur.fx=50;cur.fy=50;cur.z=1;pv()}).catch(function(){$("pv").textContent="Không tải được ảnh, thử ảnh khác."})};
  $("fx").onclick=function(){d.close()};
  [].forEach.call(d.querySelectorAll("#szbox input"),function(c){c.onchange=function(){if(!c.checked)return;[].forEach.call(d.querySelectorAll("#szbox input"),function(o){if(o!==c&&(c.value===FREE||o.value===FREE))o.checked=false})}});
  $("fsv").onclick=function(){var n=$("fn").value.trim();if(!n){$("em").textContent="Hãy nhập tên.";return}
    cur.n=n;cur.g=[].map.call($("gsbox").querySelectorAll("input:checked"),function(x){return x.value});if(!cur.g.length){$("em").textContent="Chọn ít nhất một nhóm.";return}cur.sz=[].map.call($("szbox").querySelectorAll("input:checked"),function(x){return x.value});cur.t=Math.max(0,+$("ft").value||0);cur.s=Math.max(0,+$("fs2").value||0);cur.f=Math.max(0,+$("ff").value||0);if(cur.fx!=null){cur.fx=Math.round(cur.fx*10)/10;cur.fy=Math.round(cur.fy*10)/10}if(cur.z!=null)cur.z=Math.round(cur.z*100)/100;
    if(isNew)S.items.unshift(cur);else S.items=S.items.map(function(x){return x.id===cur.id?cur:x});
    d.close();mark()};
  d.showModal();
}
var FX_DEFAULT={mode:"off",theme:"noel",density:2,greeting:"",showGreeting:true,schedule:[
{t:"noel",from:"2026-12-10",to:"2026-12-26"},{t:"tetTay",from:"2026-12-27",to:"2027-01-03"},{t:"tetTa",from:"2027-01-23",to:"2027-02-13"},
{t:"valentine",from:"2027-02-14",to:"2027-02-14"},{t:"phunu",from:"2027-03-06",to:"2027-03-08"},{t:"phunu",from:"2027-10-18",to:"2027-10-20"},{t:"halloween",from:"2027-10-24",to:"2027-10-31"}]};
function fxLabel(k){return k==="none"?"Không có hiệu ứng":(FX.themes[k]?FX.themes[k].label:k)}
function openFx(){var d=$("dlg"),F=JSON.parse(JSON.stringify(S.fx)),keys=Object.keys(FX.themes).filter(function(k){return k!=="none"});
  function opts(sel){return keys.map(function(k){return '<option value="'+k+'"'+(k===sel?' selected':'')+'>'+esc(FX.themes[k].label)+'</option>'}).join("")}
  function collect(){F.mode=$("fzm").value;F.theme=$("fzt").value;F.density=+$("fzd").value;F.greeting=$("fzg").value.trim();F.showGreeting=$("fzs").checked;
    F.schedule=F.schedule.map(function(r,i){return {t:d.querySelector('[data-st="'+i+'"]').value,from:d.querySelector('[data-sf="'+i+'"]').value,to:d.querySelector('[data-se="'+i+'"]').value}})}
  function vis(){collect();$("fzl").style.display=F.mode==="manual"?"":"none";$("fzsch").style.display=F.mode==="auto"?"":"none";$("fzn").textContent=fxLabel(FX.resolve(F))}
  function paint(msg){
    d.innerHTML='<div class="f"><h2>Hiệu ứng lễ hội</h2><p class="note">Đang áp dụng: <b id="fzn"></b></p>'+
    '<label>Chế độ<select id="fzm"><option value="off"'+(F.mode==="off"?' selected':'')+'>Tắt hiệu ứng</option><option value="manual"'+(F.mode==="manual"?' selected':'')+'>Thủ công (tự chọn một chủ đề)</option><option value="auto"'+(F.mode==="auto"?' selected':'')+'>Tự động theo lịch</option></select></label>'+
    '<label id="fzl">Chủ đề<select id="fzt">'+opts(F.theme)+'</select></label>'+
    '<label>Số lượng hạt rơi<select id="fzd"><option value="1"'+(F.density===1?' selected':'')+'>Ít</option><option value="2"'+(F.density===2?' selected':'')+'>Vừa</option><option value="3"'+(F.density===3?' selected':'')+'>Nhiều</option></select></label>'+
    '<label>Lời chúc (để trống sẽ dùng lời chúc mặc định của chủ đề)<input id="fzg" value="'+esc(F.greeting||"")+'"></label>'+
    '<label class="ck"><input type="checkbox" id="fzs"'+(F.showGreeting!==false?' checked':'')+'> Hiện lời chúc phía trên trang</label>'+
    '<fieldset id="fzsch"><legend>Lịch tự động (tính cả ngày bắt đầu và ngày kết thúc)</legend>'+
    F.schedule.map(function(r,i){return '<div class="grow srow"><select data-st="'+i+'">'+opts(r.t)+'</select><input type="date" data-sf="'+i+'" value="'+esc(r.from)+'" aria-label="Từ ngày"><input type="date" data-se="'+i+'" value="'+esc(r.to)+'" aria-label="Đến ngày"><button class="chip" data-sd="'+i+'">Xóa</button></div>'}).join("")+
    '<button class="chip" id="fza">+ Thêm mốc</button></fieldset>'+
    '<p class="note" id="fze">'+esc(msg||"")+'</p><div class="acts"><button class="chip" id="fzp">Xem thử</button><button class="chip" id="fzx">Hủy</button><button class="chip pub" id="fzv">Lưu</button></div></div>';
    [].forEach.call(d.querySelectorAll("select,input"),function(e){e.onchange=vis});
    [].forEach.call(d.querySelectorAll("[data-sd]"),function(b){b.onclick=function(){collect();F.schedule.splice(+b.dataset.sd,1);paint()}});
    $("fza").onclick=function(){collect();F.schedule.push({t:keys[0],from:FX.today(),to:FX.today()});paint()};
    $("fzp").onclick=function(){collect();FX.apply(F);$("fze").textContent=FX.resolve(F)==="none"?"Chế độ này hiện không có hiệu ứng nào được bật.":"Đang xem thử, bấm Lưu để giữ lại."};
    $("fzx").onclick=function(){d.close()};
    $("fzv").onclick=function(){collect();var bad=F.schedule.findIndex(function(r){return !r.from||!r.to||r.from>r.to});
      if(F.mode==="auto"&&bad>-1){$("fze").textContent="Mốc "+(bad+1)+": ngày bắt đầu phải trước hoặc bằng ngày kết thúc.";return}
      S.fx=F;d.close();mark()};
    vis()}
  d.onclose=function(){d.onclose=null;FX.apply(S.fx)};
  paint();d.showModal()}
function localFb(b,id){var p="images/feedback/"+id+".jpg";SESS[p]=URL.createObjectURL(b);PEND[p]=b;return p}
function fbList(){return S.fb.filter(function(d){return !fcat||gs(d).indexOf(fcat)>-1})}
function fbChips(){var all=[{id:"",name:"Tất cả"}].concat(S.groups);
  $("fbChips").innerHTML=all.map(function(g){var n=S.fb.filter(function(d){return !g.id||gs(d).indexOf(g.id)>-1}).length;
    return '<button class="chip" data-g="'+esc(g.id)+'" aria-pressed="'+(g.id===fcat)+'">'+esc(g.name)+' ('+n+')</button>'}).join("")}
function fbRender(){var l=fbList();
  $("fbGrid").innerHTML=l.length?l.map(function(d,i){var im=safeImg(d.img);
    return '<figure class="fbi"><button class="fbb" data-fi="'+i+'" aria-label="Xem ảnh lớn"><img src="'+esc(SESS[im]||im)+'" alt="'+esc(d.note||"Feedback khách thuê")+'" loading="lazy"></button>'+(d.note?'<figcaption>'+esc(d.note)+'</figcaption>':'')+
    (editing?'<div class="acts"><button class="chip" data-a="fbedit" data-id="'+esc(d.id)+'">Sửa</button><button class="chip" data-a="fbdel" data-id="'+esc(d.id)+'">Xóa</button></div>':'')+'</figure>'}).join("")
    :'<p class="empty">'+(S.fb.length?'Chưa có feedback ở nhóm này.':'Chưa có ảnh feedback nào.')+'</p>'}
var fbCur=0;
function fbShow(i){var l=fbList();if(!l.length)return;fbCur=(i+l.length)%l.length;var d=l[fbCur],im=safeImg(d.img);
  $("fbimg").src=SESS[im]||im;$("fbimg").alt=d.note||"Feedback khách thuê";
  $("fbcap").innerHTML=(d.note?'<div class="fbnote">'+esc(d.note)+'</div>':'')+'<div class="fbtags">'+gs(d).map(function(g){return '<span>'+esc(grp(g).name)+'</span>'}).join("")+'</div><div class="fbcount">'+(fbCur+1)+' / '+l.length+'</div>'}
function route(){var f=location.hash==="#feedback";view=f?"fb":"shop";$("shop").hidden=f;$("fbsec").hidden=!f;bar();
  if(f)$("fbsec").scrollIntoView();else if(location.hash==="#shop")$("shop").scrollIntoView()}
function openFb(id){var isNew=!id,d=$("dlg"),add=[],busy=false,
  cur=isNew?{id:"",img:"",g:[],note:""}:JSON.parse(JSON.stringify(S.fb.filter(function(x){return x.id===id})[0]));
  d.innerHTML='<div class="f"><h2>'+(isNew?"Thêm ảnh feedback":"Sửa ảnh feedback")+'</h2><label>'+(isNew?"Chọn ảnh (có thể chọn nhiều ảnh cùng lúc)":"Đổi sang ảnh khác (tùy chọn)")+'<input id="fbf" type="file" accept="image/*"'+(isNew?' multiple':'')+'></label><div class="fbprev" id="fbp2"></div>'+
  '<fieldset class="gs" id="fbgs"><legend>Nhóm đồ (chọn một hoặc nhiều)</legend>'+S.groups.map(function(g){return '<label><input type="checkbox" value="'+esc(g.id)+'"'+(gs(cur).indexOf(g.id)>-1?' checked':'')+'> '+esc(g.name)+'</label>'}).join("")+'</fieldset>'+
  '<label>Ghi chú (tùy chọn, ví dụ tên khách hoặc tên bộ đồ)<input id="fbn" value="'+esc(cur.note||"")+'"></label><p class="note" id="fbe"></p><div class="acts"><button class="chip" id="fbc">Hủy</button><button class="chip pub" id="fbs">Lưu</button></div></div>';
  function pv(){var h="";(isNew?add:[{img:cur.img}]).forEach(function(x){var im=safeImg(x.img);if(im)h+='<img class="fbt" src="'+esc(SESS[im]||im)+'" alt="">'});$("fbp2").innerHTML=h||'<p class="note">Chưa chọn ảnh</p>'}
  pv();
  $("fbf").onchange=function(e){var fs=[].slice.call(e.target.files);if(!fs.length)return;busy=true;$("fbe").textContent="Đang xử lý ảnh...";
    fs.reduce(function(ch,f){return ch.then(function(){return shrink(f,1200).then(function(b){var nid="f"+Date.now().toString(36)+Math.random().toString(36).slice(2,6),p=localFb(b,nid);if(isNew)add.push({id:nid,img:p});else cur.img=p})})},Promise.resolve())
    .then(function(){busy=false;$("fbe").textContent="";pv()}).catch(function(){busy=false;$("fbe").textContent="Có ảnh không xử lý được, thử ảnh khác."})};
  $("fbc").onclick=function(){d.close()};
  $("fbs").onclick=function(){if(busy)return;var g=[].map.call($("fbgs").querySelectorAll("input:checked"),function(x){return x.value});
    if(isNew&&!add.length){$("fbe").textContent="Hãy chọn ít nhất một ảnh.";return}
    if(!g.length){$("fbe").textContent="Chọn ít nhất một nhóm đồ.";return}
    var note=$("fbn").value.trim();
    if(isNew){add.slice().reverse().forEach(function(x){S.fb.unshift({id:x.id,img:x.img,g:g,note:note})})}
    else S.fb=S.fb.map(function(x){return x.id===cur.id?{id:cur.id,img:cur.img,g:g,note:note}:x});
    d.close();mark()};
  d.showModal()}
function openOrder(){var d=$("dlg"),f="";
  function draw(keep){
    var l=S.items.filter(function(x){return !f||gs(x).indexOf(f)>-1});
    d.innerHTML='<div class="f"><h2>Sắp xếp sản phẩm</h2><p class="note">Đây là thứ tự hiển thị ngoài trang khi khách chưa chọn sắp xếp theo giá. Gõ số vào ô bên trái tên rồi nhấn Enter để chuyển bộ đó tới đúng vị trí, hoặc dùng ⤒ ↑ ↓ để dịch từng bước.</p>'+
    '<label>Xem theo nhóm<select id="of"><option value="">Tất cả ('+S.items.length+')</option>'+S.groups.map(function(g){return '<option value="'+esc(g.id)+'"'+(g.id===f?' selected':'')+'>'+esc(g.name)+'</option>'}).join("")+'</select></label>'+
    '<div class="ol" id="ol">'+(l.length?l.map(function(x,i){var id=esc(x.id);return '<div class="grow orow"><input class="opos" type="number" min="1" max="'+l.length+'" value="'+(i+1)+'" data-op="'+id+'" aria-label="Vị trí"><span class="oname">'+esc(x.n)+'</span><span class="obtn"><button class="chip" data-om="'+id+'" data-d="top" aria-label="Đưa lên đầu"'+(i?'':' disabled')+'>⤒</button><button class="chip" data-om="'+id+'" data-d="-1" aria-label="Chuyển lên"'+(i?'':' disabled')+'>↑</button><button class="chip" data-om="'+id+'" data-d="1" aria-label="Chuyển xuống"'+(i===l.length-1?' disabled':'')+'>↓</button></span></div>'}).join(""):'<p class="note">Chưa có sản phẩm trong nhóm này.</p>')+'</div>'+
    '<div class="acts"><button class="chip pub" id="ox">Xong</button></div></div>';
    if(keep)$("ol").scrollTop=keep;
    $("of").onchange=function(){f=$("of").value;draw()};
    $("ox").onclick=function(){d.close()};
    [].forEach.call(d.querySelectorAll("[data-om]"),function(b){b.onclick=function(){
      var id=b.dataset.om,m=b.dataset.d,ia=S.items.findIndex(function(x){return x.id===id}),pos=l.findIndex(function(x){return x.id===id}),it=S.items[ia];
      if(m==="top"){var first=S.items.indexOf(l[0]);S.items.splice(ia,1);S.items.splice(first,0,it)}
      else{var nb=l[pos+(+m)];if(!nb)return;var ib=S.items.indexOf(nb);S.items[ia]=nb;S.items[ib]=it}
      var sc=$("ol").scrollTop;mark();draw(sc)}});
    [].forEach.call(d.querySelectorAll("[data-op]"),function(inp){
      inp.onkeydown=function(e){if(e.key==="Enter")inp.blur()};
      inp.onchange=function(){var id=inp.dataset.op,n=Math.round(+inp.value)||1;n=Math.max(1,Math.min(l.length,n));
        var cur=l.findIndex(function(x){return x.id===id});if(n-1===cur){inp.value=cur+1;return}
        var it=S.items.filter(function(x){return x.id===id})[0],l2=l.filter(function(x){return x.id!==id});
        S.items.splice(S.items.indexOf(it),1);
        var at=n-1>=l2.length?S.items.indexOf(l2[l2.length-1])+1:S.items.indexOf(l2[n-1]);
        S.items.splice(at,0,it);var sc=$("ol").scrollTop;mark();draw(sc)}});
  }
  draw();d.showModal()}
function openGroups(){
  var d=$("dlg");
  function draw(msg){
    d.innerHTML='<div class="f"><h2>Nhóm nhân vật</h2>'+S.groups.map(function(g,i){return '<div class="grow"><input data-i="'+i+'" value="'+esc(g.name)+'" aria-label="Tên nhóm"><button class="chip" data-gm="'+i+'" data-d="-1" aria-label="Chuyển lên"'+(i?'':' disabled')+'>↑</button><button class="chip" data-gm="'+i+'" data-d="1" aria-label="Chuyển xuống"'+(i===S.groups.length-1?' disabled':'')+'>↓</button><button class="chip" data-gd="'+i+'">Xóa</button></div>'}).join("")+
    '<div class="grow"><input id="ng" placeholder="Tên nhóm mới"><button class="chip" id="nga">Thêm nhóm</button></div><p class="note">'+esc(msg||"")+'</p><div class="acts"><button class="chip pub" id="gx">Xong</button></div></div>';
    [].forEach.call(d.querySelectorAll("input[data-i]"),function(inp){inp.oninput=function(){S.groups[+inp.dataset.i].name=inp.value;mark()}});
    [].forEach.call(d.querySelectorAll("[data-gm]"),function(b){b.onclick=function(){var i=+b.dataset.gm,j=i+(+b.dataset.d);if(j<0||j>=S.groups.length)return;var t=S.groups[i];S.groups[i]=S.groups[j];S.groups[j]=t;mark();draw()}});
    [].forEach.call(d.querySelectorAll("[data-gd]"),function(b){b.onclick=function(){var g=S.groups[+b.dataset.gd],n=S.items.filter(function(x){return gs(x).indexOf(g.id)>-1}).length,nf=S.fb.filter(function(x){return gs(x).indexOf(g.id)>-1}).length;
      if(n||nf){draw("Nhóm này còn "+n+" sản phẩm và "+nf+" ảnh feedback. Hãy chuyển sang nhóm khác trước khi xóa.");return}
      S.groups.splice(+b.dataset.gd,1);if(cat===g.id)cat="";if(fcat===g.id)fcat="";mark();draw()}});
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
function tok(){try{return sessionStorage.getItem("ght")||""}catch(x){return ""}}
function b64(t){var b=new TextEncoder().encode(t),r="";b.forEach(function(c){r+=String.fromCharCode(c)});return btoa(r)}
function blob64(b){return new Promise(function(res,rej){var r=new FileReader();r.onload=function(){res(r.result.split(",")[1])};r.onerror=rej;r.readAsDataURL(b)})}
function gh(path,opt){opt=opt||{};opt.headers={"Authorization":"Bearer "+tok(),"Accept":"application/vnd.github+json","X-GitHub-Api-Version":"2022-11-28"};
  return fetch("https://api.github.com/repos/"+GH.owner+"/"+GH.repo+"/contents/"+path,opt).then(function(r){if(r.ok)return r.json();var e=new Error("http");e.status=r.status;throw e})}
function putFile(path,c,msg){return gh(path).catch(function(e){if(e.status===404)return null;throw e}).then(function(cur){var body={message:msg,content:c};if(cur&&cur.sha)body.sha=cur.sha;return gh(path,{method:"PUT",body:JSON.stringify(body)})})}
function say(t){var m=$("msg");if(m)m.textContent=t}
function askToken(){var d=$("dlg");
  d.innerHTML='<div class="f"><h2>Kết nối GitHub</h2><p class="note">Để lưu thẳng vào kho '+GH.owner+'/'+GH.repo+', dán mã truy cập cá nhân (token) của GitHub. Tạo tại GitHub: Settings > Developer settings > Fine-grained tokens, chọn đúng kho này và cấp quyền Contents: Read and write. Token chỉ lưu trong tab này, mất khi đóng tab hoặc đăng xuất. Không chia sẻ token cho người khác.</p><label>Token<input id="tk" type="password" autocomplete="off"></label><div class="acts"><button class="chip" id="tx">Hủy</button><button class="chip pub" id="tg">Lưu token và tiếp tục</button></div></div>';
  $("tx").onclick=function(){d.close()};
  $("tg").onclick=function(){var v=$("tk").value.trim();if(!v)return;try{sessionStorage.setItem("ght",v)}catch(x){}d.close();save()};
  d.showModal()}
function save(){
  if(!loaded||!S.items.length){say("Chưa tải được dữ liệu sản phẩm nên không lưu, để tránh ghi đè lên data.json.");return}
  if(!tok()){askToken();return}
  var used=S.items.map(function(d){return d.img}).concat(S.fb.map(function(d){return d.img})),ps=Object.keys(PEND).filter(function(p){return used.indexOf(p)>-1});
  say("Đang lưu lên GitHub...");
  ps.reduce(function(chain,p){return chain.then(function(){return blob64(PEND[p]).then(function(c){return putFile(p,c,"Thêm ảnh "+p)})})},Promise.resolve())
  .then(function(){return putFile("data.json",b64(JSON.stringify(S,null,2)+"\n"),"Cập nhật dữ liệu từ trang quản trị")})
  .then(function(){dirty=false;PEND={};bar();say("Đã lưu lên GitHub. Trang công khai sẽ cập nhật sau khoảng 1 đến 2 phút.")})
  .catch(function(e){
    if(e.status===401){try{sessionStorage.removeItem("ght")}catch(x){}say("Token không đúng hoặc đã hết hạn. Bấm Lưu lên GitHub để nhập lại.")}
    else if(e.status===403||e.status===404)say("Token chưa có quyền ghi vào kho "+GH.owner+"/"+GH.repo+".");
    else say("Không lưu được ("+(e.status||"lỗi mạng")+"). Thử lại sau.")})}
window.onbeforeunload=function(e){if(dirty){e.preventDefault();e.returnValue=""}};
function dl(b,n){var a=document.createElement("a");a.href=URL.createObjectURL(b);a.download=n;document.body.appendChild(a);a.click();a.remove()}
function local(b,id){var n=id+"-"+Date.now().toString(36)+".jpg",p="images/"+n;SESS[p]=URL.createObjectURL(b);PEND[p]=b;return Promise.resolve({url:p})}

document.addEventListener("click",function(e){var b=e.target.closest("[data-a]");if(!b)return;var a=b.dataset.a,id=b.dataset.id;
  if(a==="login")openLogin();
  else if(a==="noimg"){var mm=$("msg");if(mm)mm.textContent="Cần mở trang bằng tài khoản Claude chủ sở hữu hoặc biên tập viên để tải ảnh."}
  else if(a==="logout"){logged=false;editing=false;try{sessionStorage.removeItem("hm");sessionStorage.removeItem("ght")}catch(x){}bar();render();fbRender()}
  else if(a==="mode"){editing=!editing;bar();render();fbRender()}
  else if(a==="add"){S.groups.length?openEdit():openGroups()}
  else if(a==="edit")openEdit(id);
  else if(a==="groups")openGroups();
  else if(a==="rules")openRules();
  else if(a==="order")openOrder();
  else if(a==="fbadd")openFb();
  else if(a==="fbedit")openFb(id);
  else if(a==="fbdel"){if(b.dataset.arm){S.fb=S.fb.filter(function(d){return d.id!==id});mark()}
    else{b.dataset.arm=1;b.textContent="Bấm lại để xóa";setTimeout(function(){delete b.dataset.arm;b.textContent="Xóa"},3000)}}
  else if(a==="fx")openFx();
  else if(a==="save")save();
  else if(a==="del"){if(b.dataset.arm){S.items=S.items.filter(function(d){return d.id!==id});mark()}
    else{b.dataset.arm=1;b.textContent="Bấm lại để xóa";setTimeout(function(){delete b.dataset.arm;b.textContent="Xóa"},3000)}}
});
document.addEventListener("change",function(e){var i=e.target.closest&&e.target.closest("input[data-up]");if(!i||!i.files[0]||!assets)return;var id=i.dataset.up,m=$("msg");if(m)m.textContent="Đang tải ảnh...";
  shrink(i.files[0]).then(function(b){return local(b,id)}).then(function(r){S.items.forEach(function(d){if(d.id===id){d.img=r.url;d.fx=50;d.fy=50;d.z=1}});mark();var m2=$("msg");if(m2)m2.textContent="Đã cập nhật ảnh. Nhớ bấm Xuất bản thay đổi."}).catch(function(){var m2=$("msg");if(m2)m2.textContent="Không tải được ảnh, thử ảnh khác."})});
$("chips").onclick=function(e){var b=e.target.closest(".chip");if(!b)return;cat=b.dataset.g;chips();render()};
var szf=document.createElement("select");szf.id="szf";szf.setAttribute("aria-label","Lọc theo size");
szf.innerHTML='<option value="">Size: tất cả</option>'+SIZES.concat([FREE]).map(function(z){return '<option value="'+z+'">'+(z===FREE?FREE:'Size '+z)+'</option>'}).join("");
$("sort").parentNode.insertBefore(szf,$("sort"));szf.onchange=render;
$("q").oninput=render;$("sort").onchange=render;
fetch("data.json",{cache:"no-store"}).then(function(r){return r.json()}).then(function(j){S=j;loaded=true;S.fx=Object.assign(JSON.parse(JSON.stringify(FX_DEFAULT)),S.fx||{});FX.apply(S.fx);S.items.forEach(function(d){d.g=gs(d)});S.fb=Array.isArray(S.fb)?S.fb:[];S.fb.forEach(function(d){d.g=gs(d)});chips();render();rules();fbChips();fbRender()}).catch(function(){$("grid").innerHTML='<p class="empty">Không tải được data.json. Hãy mở trang qua GitHub Pages hoặc một máy chủ web, không mở trực tiếp file.</p>'});
try{logged=sessionStorage.getItem("hm")==="1"}catch(x){}bar();
var rd=$("rulesDlg");$("rulesBtn").onclick=function(){rd.showModal()};$("rx2").onclick=function(){rd.close()};rd.onclick=function(e){if(e.target===rd)rd.close()};
$("fbChips").onclick=function(e){var b=e.target.closest(".chip");if(!b)return;fcat=b.dataset.g;fbChips();fbRender()};
$("fbGrid").onclick=function(e){var b=e.target.closest("[data-fi]");if(b){fbShow(+b.dataset.fi);$("fbv").showModal()}};
$("fbp").onclick=function(){fbShow(fbCur-1)};$("fbnx").onclick=function(){fbShow(fbCur+1)};$("fbx").onclick=function(){$("fbv").close()};
$("fbv").onclick=function(e){if(e.target===$("fbv"))$("fbv").close()};
$("fbv").onkeydown=function(e){if(e.key==="ArrowLeft")fbShow(fbCur-1);else if(e.key==="ArrowRight")fbShow(fbCur+1)};
$("fbBtn").onclick=function(){location.hash="#feedback"};
addEventListener("hashchange",route);route();
