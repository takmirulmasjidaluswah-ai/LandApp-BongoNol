// Uji fungsi Code.gs dengan Spreadsheet/Drive/Cache tiruan. Jalankan: node dev/test-backend.js
const fs=require('fs'),vm=require('vm');
const code=fs.readFileSync(require('path').join(__dirname,'..','apps-script','Code.gs'),'utf8');
// ---- Spreadsheet tiruan ----
function mkSheet(name,rows){const sh={name,data:rows.map(r=>r.slice()),
 getDataRange(){return {getValues:()=>sh.data.map(r=>r.slice())}},
 getLastRow(){return sh.data.length},
 getRange(r,c,nr,nc){nr=nr||1;nc=nc||1;return {
   setValues(v){for(let i=0;i<nr;i++){while(sh.data.length<r+i)sh.data.push([]);for(let j=0;j<nc;j++)sh.data[r-1+i][c-1+j]=v[i][j]}return this},
   setValue(v){while(sh.data.length<r)sh.data.push([]);sh.data[r-1][c-1]=v;return this},
   clearContent(){for(let i=0;i<nr;i++)for(let j=0;j<nc;j++)if(sh.data[r-1+i])sh.data[r-1+i][c-1+j]='';return this},
   setFontWeight(){return this},setBackground(){return this},setNumberFormat(){return this}}},
 appendRow(v){sh.data.push(v.slice())},deleteRow(i){sh.data.splice(i-1,1)},setFrozenRows(){}};return sh}
const sheets={};
const ss={getSheetByName:n=>sheets[n]||null,insertSheet:n=>(sheets[n]=mkSheet(n,[])),getName:()=>'Uji'};
sheets.Config=mkSheet('Config',[['Kunci','Nilai'],['nama_app','SID'],['info','TEKS LAMA   •   JAUHI NARKOBA'],['subtitle','Desa Uji'],['password','x']]);
sheets.Users=mkSheet('Users',[['Username','Salt','Hash','Role','Aktif'],['superadmin','s','h','superadmin',true],['staf','s','h','admin',true]]);
sheets.Banner=mkSheet('Banner',[['Gambar'],['https://a.example/1.jpg'],['https://a.example/2.jpg'],['https://a.example/3.jpg']]);
const session={};
const sandbox={console,SpreadsheetApp:{getActiveSpreadsheet:()=>ss},
 Utilities:{getUuid:()=>require('crypto').randomUUID(),base64Decode:b=>Buffer.from(b,'base64'),newBlob:(b,m,n)=>({b,m,n}),
   base64Encode:s=>s,computeDigest:()=>[],DigestAlgorithm:{SHA_256:1},Charset:{UTF_8:1},base64EncodeWebSafe:s=>'hash'+String(s).length},
 CacheService:{getScriptCache:()=>({get:k=>session[k]||null,put(k,v){session[k]=v},remove(k){delete session[k]}})},
 DriveApp:{Access:{ANYONE_WITH_LINK:1},Permission:{VIEW:1},
   getFileById:()=>({setSharing(){}}),getFoldersByName:()=>({hasNext:()=>false}),
   createFolder:()=>({createFile:()=>({getId:()=>'FILEID1234567890ABC',setSharing(){}})})}};
session['s:TOKSUPER']=JSON.stringify({u:'superadmin'});session['s:TOKADMIN']=JSON.stringify({u:'staf'});
const test=`
const out=[];const ok=(n,c,x)=>out.push((c?'LULUS  ':'GAGAL  ')+n+(x?'  -> '+x:''));
const throws=(f)=>{try{f();return null}catch(e){return e.message}};
const T='TOKSUPER',A='TOKADMIN';
ok('1 sebelum sheet ada: teks lama dipakai', JSON.stringify(getData().ticker)===JSON.stringify(['TEKS LAMA   •   JAUHI NARKOBA']), JSON.stringify(getData().ticker));
let st=adminLogin(T);
ok('2 login admin membuat sheet & memindahkan teks lama', st.ticker.length===1 && st.ticker[0].Teks.indexOf('TEKS LAMA')===0 && !!SS().getSheetByName('TeksBerjalan'));
st=saveTicker(T,{ID:'',Teks:'  Rapat   desa   Sabtu  ',Aktif:true});
ok('3 tambah teks (spasi dirapikan)', st.ticker.length===2 && st.ticker[1].Teks==='Rapat desa Sabtu', JSON.stringify(st.ticker.map(x=>x.Teks)));
st=saveTicker(A,{ID:'',Teks:'Posyandu Selasa',Aktif:true});
ok('4 admin biasa boleh menambah', st.ticker.length===3);
const ids=st.ticker.map(x=>x.ID);
st=orderTicker(T,[ids[2],ids[0],ids[1]]);
ok('5 urutan diubah', JSON.stringify(st.ticker.map(x=>x.Teks.slice(0,8)))===JSON.stringify(['Posyandu','TEKS LAM','Rapat de']), JSON.stringify(st.ticker.map(x=>x.Teks.slice(0,8))));
st=saveTicker(T,{ID:ids[1],Teks:'Rapat desa Sabtu (diubah)',Aktif:false});
ok('6 ubah teks + nonaktifkan', st.ticker.find(x=>x.ID===ids[1]).Teks.indexOf('diubah')>0 && st.ticker.find(x=>x.ID===ids[1]).Aktif===false);
ok('7 publik hanya menampilkan yang aktif & berurutan', JSON.stringify(getData().ticker.map(x=>x.slice(0,8)))===JSON.stringify(['Posyandu','TEKS LAM']), JSON.stringify(getData().ticker.map(x=>x.slice(0,8))));
ok('8 notifikasi info memakai gabungan teks aktif', notifApi_().items.some(i=>i.body.indexOf('Posyandu')===0 && i.body.indexOf('TEKS LAMA')>0));
ok('9 admin biasa tidak boleh menghapus', /izin/.test(throws(()=>deleteTicker(A,ids[0]))||''));
st=deleteTicker(T,ids[0]);
ok('10 superadmin menghapus', st.ticker.length===2 && !st.ticker.some(x=>x.ID===ids[0]));
ok('11 teks kosong ditolak', /wajib/.test(throws(()=>saveTicker(T,{ID:'',Teks:'   '}))||''));
ok('12 teks >300 huruf ditolak', /panjang/.test(throws(()=>saveTicker(T,{ID:'',Teks:'x'.repeat(301)}))||''));
const izin=f=>/izin/.test(throws(f)||'');
ok('13 bawaan: admin tidak boleh ubah menu & navigasi', izin(()=>saveMenu(A,{ID:''})) && izin(()=>saveNav(A,{ID:''})) && !adminLogin(A).me.can.includes('menu_edit'));
ok('14 admin tidak boleh mengatur hak akses', izin(()=>saveAksesAdmin(A,['menu'])));
st=saveAksesAdmin(T,['menu']);
ok('15 superadmin mencentang menu saja', JSON.stringify(st.akses)==='["menu"]' && adminLogin(A).me.can.includes('menu_edit') && izin(()=>saveTicker(A,{Teks:'x'})));
st=saveAksesAdmin(T,[]);
ok('16 semua centang dilepas', st.akses.length===0 && izin(()=>saveMenu(A,{ID:''})) && st.me.can.includes('menu_edit'));
saveAksesAdmin(T,['banner','ticker','notif','mou']);
for(let i=0;i<40;i++){try{saveTicker(T,{ID:'',Teks:'t'+i})}catch(e){}}
ok('13 batas maksimal 30 teks', adminLogin(T).ticker.length===30, String(adminLogin(T).ticker.length));
// ---- banner: ganti gambar ----
st=replaceBannerUrl(T,1,'https://b.example/baru.jpg');
ok('14 ganti banner ke-2 lewat link (urutan tetap)', JSON.stringify(st.banner)===JSON.stringify(['https://a.example/1.jpg','https://b.example/baru.jpg','https://a.example/3.jpg']), JSON.stringify(st.banner));
st=replaceBannerUrl(A,0,'https://drive.google.com/file/d/ABCDEFGHIJKLMNOPQRSTUV123/view');
ok('15 link Drive dinormalkan ke thumbnail', st.banner[0].indexOf('drive.google.com/thumbnail?id=ABCDEFGHIJKLMNOPQRSTUV123')>0, st.banner[0]);
st=replaceBannerUpload(A,2,'f.jpg','image/jpeg','eA==');
ok('16 ganti banner ke-3 lewat upload', st.banner[2].indexOf('thumbnail?id=FILEID1234567890ABC')>0, st.banner[2]);
ok('17 indeks tak valid ditolak', /tidak ditemukan/.test(throws(()=>replaceBannerUrl(T,9,'https://x.example/a.jpg'))||''));
ok('18 link tak valid ditolak', /tidak valid/.test(throws(()=>replaceBannerUrl(T,0,'bukan-link'))||''));
ok('19 tambah banner lewat link tetap jalan', adminLogin(T) && addBannerUrl(T,'https://c.example/4.jpg').banner.length===4);
ok('20 hak akses ticker/banner ada di can_', can_('admin').indexOf('ticker_add')>=0 && can_('admin').indexOf('ticker_delete')<0 && can_('superadmin').indexOf('ticker_delete')>=0);
out.join('\\n')`;
const r=vm.runInNewContext(code+'\n'+test,sandbox);
console.log(r);
