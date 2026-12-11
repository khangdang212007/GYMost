// MODEL: dữ liệu + logic bài tập. Mỗi bài: [id, tên, nhóm, dụng cụ, mức(0 dễ/1 vừa), reps, nghỉ(s), chuẩn bị, thực hiện, lỗi sai]
// Làm sạch chữ do người dùng nhập / nhập từ tệp: bỏ ký tự có thể phá HTML (tên bài, tên buổi, ghi chú đều chèn thẳng vào trang).
const clean=s=>String(s==null?'':s).replace(/[<>&"'`|]/g,'').replace(/\s+/g,' ').trim();
const idc=s=>String(s==null?'':s).replace(/[^\w-]/g,'').slice(0,40);
const ExerciseModel=(()=>{
const GROUPS={nguc:'Ngực',lung:'Lưng',vai:'Vai',tay:'Tay',chan:'Chân',bung:'Bụng'};
const D=[
['pushup','Hít đất','nguc','Không',0,'8-12',60,'Hai tay rộng hơn vai một chút, người thẳng như tấm ván.','Hạ ngực gần sàn, đẩy lên, siết bụng suốt động tác.','Võng lưng; chống tay quá rộng.'],
['bench-db','Đẩy tạ đơn trên ghế','nguc','Tạ đơn',0,'10-12',90,'Nằm ghế, hai chân đạp chắc sàn, tạ đơn ngang ngực.','Đẩy tạ lên trên ngực, hạ chậm trong 2 giây.','Nảy tạ khỏi ngực; nâng mông khỏi ghế.'],
['chest-press','Đẩy ngực máy','nguc','Máy',0,'10-12',90,'Chỉnh ghế để tay cầm ngang ngực, lưng áp đệm.','Đẩy ra trước, không khóa cứng khuỷu, về chậm.','Nhún vai lên tai; chọn mức tạ quá nặng.'],
['lat-pulldown','Kéo xô trước','lung','Máy',0,'10-12',90,'Chỉnh đệm giữ đùi, nắm thanh rộng hơn vai.','Kéo thanh xuống xương đòn, khuỷu hướng xuống sàn.','Ngả người ra sau để lấy đà; kéo thanh ra sau cổ.'],
['db-row','Kéo tạ đơn một tay','lung','Tạ đơn',0,'10 mỗi bên',60,'Một tay một gối tựa ghế, lưng phẳng.','Kéo tạ về hông, siết bả vai, hạ chậm.','Xoay thân để lấy đà; cong lưng.'],
['seated-row','Kéo cáp ngồi','lung','Cáp',0,'10-12',90,'Ngồi thẳng, chân đặt bệ, ngực mở.','Kéo tay cầm về bụng, siết hai bả vai lại.','Ngả người ra sau; gù vai khi trả về.'],
['db-shoulder','Đẩy vai tạ đơn','vai','Tạ đơn',0,'10-12',90,'Ngồi thẳng, tạ ngang tai, bụng siết.','Đẩy tạ lên cao, hạ về ngang tai.','Ưỡn lưng; đẩy tạ ra trước mặt.'],
['lateral','Nâng tạ ngang','vai','Tạ đơn',0,'12-15',60,'Đứng thẳng, tạ nhẹ hai bên, khuỷu hơi gập.','Nâng tạ sang hai bên tới ngang vai rồi hạ chậm.','Chọn tạ nặng rồi vung người; nhún vai.'],
['machine-shoulder','Đẩy vai máy','vai','Máy',0,'10-12',90,'Chỉnh ghế để tay cầm ngang tai.','Đẩy lên, không khóa khuỷu, về chậm.','Ưỡn lưng; nhấc mông khỏi ghế.'],
['db-curl','Cuốn tạ đơn','tay','Tạ đơn',0,'10-12',60,'Đứng thẳng, khuỷu sát hông.','Cuốn tạ lên vai, hạ chậm.','Đung đưa người; khuỷu bị đẩy ra trước.'],
['pushdown','Ép cáp tay sau','tay','Cáp',0,'12-15',60,'Đứng sát máy, khuỷu kẹp sát hông.','Ép thanh xuống đến khi tay thẳng, về chậm.','Khuỷu bật ra ngoài; dùng cả thân đè xuống.'],
['cable-curl','Cuốn cáp','tay','Cáp',0,'12-15',60,'Đứng đối diện máy, khuỷu cố định.','Cuốn tay cầm lên vai, hạ chậm.','Nhún vai; ngả người ra sau.'],
['goblet','Squat ôm tạ','chan','Tạ đơn',0,'10-12',90,'Ôm tạ trước ngực, chân rộng bằng vai.','Ngồi xuống như ngồi ghế, đầu gối cùng hướng mũi chân, đứng lên.','Đầu gối cụp vào trong; gót chân nhấc lên.'],
['leg-press','Đạp đùi máy','chan','Máy',0,'10-12',90,'Chỉnh ghế để đầu gối gập 90°, lưng áp đệm.','Đạp bệ ra, không khóa gối, về chậm.','Mông nhấc khỏi ghế; chọn mức tạ quá nặng.'],
['lunge','Chùng chân','chan','Không',1,'8 mỗi bên',60,'Đứng thẳng, bước một chân ra trước.','Hạ thấp đến khi hai gối gập khoảng 90°, đẩy gót về.','Gối trước vượt xa mũi chân; thân đổ ra trước.'],
['plank','Plank','bung','Không',0,'30 giây',60,'Chống khuỷu tay dưới vai, người thẳng.','Siết bụng và mông, thở đều, giữ yên.','Võng lưng; nhổm mông cao.'],
['crunch','Gập bụng ngắn','bung','Không',0,'12-15',60,'Nằm ngửa, gối co, tay đặt bên đầu.','Cuộn vai lên khỏi sàn, hạ chậm.','Kéo cổ bằng tay; ngồi bật dậy.'],
['deadbug','Dead bug','bung','Không',0,'8 mỗi bên',60,'Nằm ngửa, tay chĩa lên trần, gối gập 90°.','Duỗi tay và chân đối diện, về lại, đổi bên.','Lưng hở khỏi sàn; hạ chân quá nhanh.']
];
const X=[
['bb-squat','Squat đòn','chan','Tạ đòn',1,'6-8',120,'Đòn đặt trên cơ thang, chân rộng bằng vai, ngực mở.','Ngồi xuống đến khi đùi song song sàn, đẩy gót đứng lên.','Đầu gối cụp vào trong; cong lưng dưới.'],
['deadlift','Deadlift','lung','Tạ đòn',1,'5-6',150,'Đòn sát ống chân, lưng phẳng, bả vai nằm trên đòn.','Đạp sàn đứng lên, đòn sát chân, khóa hông ở trên cùng.','Giật đòn khỏi sàn; tròn lưng.'],
['bb-bench','Đẩy ngực đòn','nguc','Tạ đòn',1,'6-8',120,'Nằm ghế, siết bả vai xuống, chân đạp chắc sàn.','Hạ đòn chạm ngực dưới, đẩy thẳng lên trên vai.','Nảy đòn khỏi ngực; nhấc mông khỏi ghế.'],
['pullup','Kéo xà','lung','Không',1,'5-8',120,'Nắm xà rộng hơn vai, treo thẳng tay, siết bụng.','Kéo ngực về phía xà, khuỷu hướng xuống, hạ chậm.','Đung đưa lấy đà; không hạ hết tầm.'],
['dip','Dip xà kép','nguc','Không',1,'6-10',90,'Chống hai tay trên xà, người hơi nghiêng ra trước.','Hạ người đến khi khuỷu gập 90°, rồi đẩy lên.','Nhún vai lên tai; hạ quá sâu gây đau vai.'],
['rdl','Romanian deadlift','chan','Tạ đòn',1,'8-10',120,'Cầm đòn ngang đùi, gối hơi mềm, lưng phẳng.','Đẩy hông ra sau, hạ đòn sát chân tới giữa ống chân, đứng lên.','Cong lưng; để đòn rời xa chân.'],
['ohp','Đẩy vai đòn','vai','Tạ đòn',1,'6-8',120,'Đứng thẳng, đòn ngang xương đòn, siết mông và bụng.','Đẩy đòn thẳng lên trên đầu, đầu nhích qua đòn.','Ưỡn lưng; đẩy đòn ra trước mặt.'],
['bb-row','Kéo đòn cúi người','lung','Tạ đòn',1,'8-10',90,'Gập hông, lưng phẳng, thân gần song song sàn.','Kéo đòn về bụng dưới, siết bả vai, hạ chậm.','Đứng dậy để lấy đà; kéo bằng tay thay vì lưng.'],
['incline-db','Đẩy ngực trên tạ đơn','nguc','Tạ đơn',0,'8-12',90,'Chỉnh ghế dốc khoảng 30°, tạ ngang ngực trên.','Đẩy tạ lên, hạ chậm trong 2 giây.','Ghế quá dốc thành đẩy vai; nảy tạ.'],
['cable-fly','Ép ngực cáp','nguc','Cáp',0,'12-15',60,'Đứng giữa hai cáp, một chân bước lên, khuỷu hơi gập.','Khép hai tay trước ngực, giữ một nhịp rồi mở chậm.','Duỗi thẳng tay; dùng đà của thân.'],
['face-pull','Face pull','vai','Cáp',0,'12-15',60,'Cáp ngang mặt, dây thừng, đứng hơi ngả sau.','Kéo dây về trán, khuỷu cao, siết bả vai.','Kéo thấp về ngực; ngả người lấy đà.'],
['hammer','Cuốn tạ búa','tay','Tạ đơn',0,'10-12',60,'Đứng thẳng, cầm tạ lòng bàn tay hướng vào nhau.','Cuốn tạ lên vai, hạ chậm.','Đung đưa người; khuỷu trôi ra trước.'],
['skull','Skull crusher','tay','Tạ đòn',1,'8-12',90,'Nằm ghế, đòn EZ trên ngực, khuỷu chĩa lên trần.','Gập khuỷu hạ đòn sát trán rồi duỗi tay lên.','Khuỷu bật rộng; tạ quá nặng làm khuỷu đổ.'],
['hip-thrust','Hip thrust','chan','Tạ đòn',1,'8-12',90,'Lưng trên tựa ghế, đòn đặt ngang hông, gót đạp sàn.','Đẩy hông lên đến khi thân thẳng, siết mông, hạ chậm.','Ưỡn lưng dưới; đẩy bằng ngón chân.'],
['leg-ext','Đá đùi trước máy','chan','Máy',0,'12-15',60,'Chỉnh đệm lưng và đệm cổ chân, gối thẳng trục máy.','Duỗi chân tới thẳng, giữ một nhịp, hạ chậm.','Nảy tạ; nhấc mông khỏi ghế.'],
['leg-curl','Gập đùi sau máy','chan','Máy',0,'10-12',60,'Chỉnh đệm sát cổ chân, gối thẳng trục máy.','Gập chân về mông, giữ một nhịp, hạ chậm.','Nhấc hông; dùng đà.'],
['calf','Nhón bắp chân máy','chan','Máy',0,'12-15',60,'Đặt nửa bàn chân trước lên bệ, gót thả tự do.','Nhón gót lên hết cỡ, giữ một nhịp, hạ sâu.','Bật nảy; chỉ đi nửa tầm.'],
['bulgarian','Squat Bulgaria','chan','Tạ đơn',1,'8 mỗi bên',90,'Chân sau gác lên ghế, chân trước bước xa hơn.','Hạ thẳng người đến khi đùi trước song song sàn, đẩy gót lên.','Gối trước vượt mũi chân; thân đổ ra trước.'],
['leg-raise','Nâng chân treo','bung','Không',1,'8-12',60,'Treo người trên xà, siết bụng, kéo bả vai xuống.','Nâng hai chân đến ngang hông, hạ chậm.','Đung đưa; dùng đà thay vì dùng bụng.'],
['cable-crunch','Gập bụng cáp','bung','Cáp',0,'12-15',60,'Quỳ trước máy, cầm dây thừng sát trán.','Cuộn thân xuống, khuỷu về phía gối, hạ chậm.','Kéo bằng tay; gập ở hông thay vì cuộn bụng.'],
['bb-curl','Cuốn đòn','tay','Tạ đòn',0,'8-10',60,'Đứng thẳng, nắm đòn rộng bằng vai, khuỷu sát hông.','Cuốn đòn lên vai, hạ chậm.','Ngả lưng lấy đà; khuỷu trôi ra trước.'],
['rear-delt','Vai sau tạ đơn','vai','Tạ đơn',0,'12-15',60,'Gập người, lưng phẳng, tạ nhẹ dưới ngực.','Dang tay sang hai bên ngang vai, siết bả vai, hạ chậm.','Dùng tạ quá nặng; kéo bằng lưng.'],
['pec-deck','Ép ngực máy','nguc','Máy',0,'12-15',60,'Chỉnh ghế để tay cầm ngang ngực, lưng áp đệm.','Khép tay trước ngực, giữ một nhịp, mở chậm.','Nhún vai; mở tay quá sâu ra sau lưng.'],
['shrug','Nhún vai tạ đơn','vai','Tạ đơn',0,'12-15',60,'Đứng thẳng, tạ hai bên người, tay thẳng.','Nhún vai lên gần tai, giữ một nhịp, hạ chậm.','Xoay vai tròn; gập khuỷu.']
];
const GEARS=['Không','Tạ đơn','Tạ đòn','Máy','Cáp'];
const mk=([id,name,group,gear,level,reps,rest,prep,exec,mistakes])=>({id,name,group,gear,level,reps,rest,
 preparation:prep,execution:exec,commonMistakes:mistakes,
 video:{side:null,front:null}}); // thay null bằng 'media/<id>-side.mp4' / 'media/<id>-front.mp4'
let all=[],mine=[],K='gymos.anon.myex';
const rebuild=()=>{all=D.concat(X).map(mk).concat(mine);
 all.forEach(e=>e.alternatives=all.filter(o=>o.group===e.group&&o.id!==e.id).sort((a,b)=>(b.gear!==e.gear)-(a.gear!==e.gear)).map(o=>o.id));};
const sane=x=>x&&typeof x==='object'&&GROUPS[x.group]&&GEARS.includes(x.gear)&&idc(x.id)&&clean(x.name)?
 {id:idc(x.id),name:clean(x.name).slice(0,50),group:x.group,gear:x.gear,level:0,reps:clean(x.reps).slice(0,14)||'10-12',rest:Math.min(600,Math.max(10,+x.rest||90)),
  preparation:'',execution:clean(x.execution).slice(0,140),commonMistakes:'',video:{side:null,front:null},custom:true}:null;
const store=()=>{try{localStorage.setItem(K,JSON.stringify(mine));}catch(e){}};
rebuild();
return{GROUPS,GEARS,get all(){return all;},byId:id=>all.find(e=>e.id===id),byGroup:g=>all.filter(e=>e.group===g),
 useCustom(k){K=k;try{const v=JSON.parse(localStorage.getItem(k));mine=(Array.isArray(v)?v:[]).map(sane).filter(Boolean);}catch(e){mine=[];}rebuild();},
 saveCustom(x){const id=x.id||'x'+Date.now().toString(36)+Math.random().toString(36).slice(2,5),n=sane({...x,id});mine=mine.filter(e=>e.id!==id).concat(n);store();rebuild();return n;},
 removeCustom(id){mine=mine.filter(e=>e.id!==id);store();rebuild();}};
})();
