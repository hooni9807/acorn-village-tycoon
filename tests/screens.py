"""touch.py와 type.py가 함께 여는 모든 창의 목록."""

# 버튼이 가장 많이 나오도록 여러 단계가 섞인 기록을 만든다.
state = """()=>{arrival=work=baker=now()+6e6;S.gold=50000;S.nuts=40;S.cookies=12
  for(const k in trailItems){S.forest.items[k]=20;S.forest.found[k]=true}
  S.forest.beds=[{k:'carrot',qty:4,end:now()-1},{k:'corn',qty:2,end:now()+9e6},null]
  Raid.acquire(S,0,'buy');save();render()}"""
shut = "document.querySelectorAll('dialog[open]').forEach(d=>d.close())"
hub = "document.querySelector('#to-forest').click();document.querySelector('#forest .calendar')||document.querySelector('#forest .bar button').click();"
screens = [("탐험", hub)] + [(f"탐험 {i}", hub + f"document.querySelector('#forest .cards button:nth-child({i})').click()") for i in range(1, 10)]
screens += [("탐험 부탁", hub + "document.querySelector('#forest .flex button:last-child').click()")]
screens += [(f"책 {i}", f"openPage({i})") for i in range(5)]
screens += [("경영", "business.showModal()"), ("회관", "document.querySelector('#to-hall').click()"), ("직원", "document.querySelector('#to-staff').click()")]
screens += [("건설", "moveTo(true);[...document.querySelectorAll('#lots button')].find(b=>b.innerText.includes('건설')).click()"), ("밭", "Orchard.inspect&&Grove.open(0)")]
screens += [("도전", "document.querySelector('#to-goals').click()"), ("마을 장식 공방", "document.querySelector('#to-album').click()")]
screens += [(f"토벌 {i}", f"document.querySelector('.raid-launch').click();document.querySelector('#raid .raid-nav button:nth-child({i})').click()") for i in range(1, 6)]
screens += [(f"항구 {i}", f"document.querySelector('#port-launch').click();document.querySelectorAll('.port-tabs button')[{i}]?.click()") for i in range(5)]
screens += [(f"숲 이야기 {i}", f"Tales.open({i})") for i in range(3)]
screens += [(f"업적 {i}", f"document.querySelector('#my-title').click();document.querySelectorAll('#honors .honor-modes button')[{i}]?.click()") for i in range(2)]
screens += [("내 정보", "document.querySelector('#to-status').click()"), ("친구", "document.querySelector('#to-friends').click()"), ("창고", "document.querySelector('#to-rest').click()")]
screens += [("옷장", "Actors.dress()"), ("재배 수첩", "document.querySelector('#orchard')&&[...document.querySelectorAll('#business button')].find(b=>b.innerText.includes('재배 수첩')).click()"), ("계정", "document.querySelector('#account-open').click()"), ("채널", "document.querySelector('#to-party').click()")]
screens += [(k, f"Realm.show('{k}')") for k in ("dungeon", "market", "fortune", "spa", "sled")]
screens += [("모험의 길", "Way.show()"), ("스킬트리", "Skill.show()"), ("친구 농장", "Visit.show()")] + [(f"지도 {i}", shut + f";Minimap.show();Minimap.turn({i},true)") for i in range(7)] + [(f"상점 {i}", f"Store.show({i})") for i in range(4)]
cafe = "S.cafe.met=true;S.cafe.acorns=[9,9,9,9];S.cafe.queue=[{who:1,menu:0,look:0},{who:-1,menu:1,look:2}];Cafe.show();"
screens += [(f"카페 {i}", cafe + f"document.querySelectorAll('.cf-tabs button')[{i}].click()") for i in range(4)] + [("음료 만들기", cafe + "Cafe.start(S.cafe.queue[1])")]
kit = "Raid.gear.forEach((g,i)=>g.crafted&&Raid.give(S.raid,i));S.raid.potions=5;S.lair.wins.fill(1);"
screens += [(f"장비 {k}", kit + f"Armory.show('{k}')") for k in ("bag", "craft", "stock")] + [("장비 뱃지", "Raid.gear.forEach((g,i)=>g.slot==='badge'&&Raid.give(S.raid,i,false));S.raid.materials={};S.gold=9999;Armory.browse('badge')"), ("장비 찾기", kit + "Armory.show('craft');const q=document.querySelector('.ar-search input');q.value='룬';q.oninput()")]
screens += [("협동 토벌", kit + "S.lair.run=null;Lair.show(6,true)"), ("수호자 전투", kit + "S.lair.run=null;S.gold=99999;S.raid.progress.forEach(p=>p.wins=1);Raid.equip(S.raid,Raid.gear.findIndex(g=>g.crafted&&g.weapon));Lair.duel(4)"), ("보스 원정", kit + "S.lair.run=null;Lair.show(0)"), ("원정 전투", kit + "S.lair.run||(Lair.show(0),document.querySelector('.la-solo').click(),document.querySelector('#lair').close());Lair.show()"),
            ("원정 기술", "Lair.show();document.querySelector('.m-fight').click()"), ("원정 가방", "Lair.show();document.querySelector('.m-bag').click()")]
screens += [("원정 쉬기", "Lair.show();document.querySelector('#lair .la-exit').click()"), ("재료 찾기", "Finder.ask('gem',{title:'해오름 검',verb:'제작하러',want:{gem:99,ember:3},back:['relic',7]})")]
screens += [("옷과 모자", "Actors.dress();document.querySelector('.closet-tabs button:last-child').click()")]
screens += [("dungeon 1층", "Realm.run()||Realm.descend();Realm.show('dungeon')")]
places = [("마을", "moveTo(true)"), ("농장", "moveTo(false)")]
sizes = ((360, 640), (412, 780), (844, 390), (1366, 768))
