function Rr(t,e){return Object.entries(t?.players||{}).filter(([,n])=>n&&e-n.at<9e4).sort(([n,i],[r,s])=>i.joined-s.joined||Number(n)-Number(r))}function ma(t,e){let n=Rr(t,e);return t?.started||n.length<2||n.slice(1).some(([,i])=>!i.ready)?null:{tag:t.tag,host:n[0][0],...Object.fromEntries(n.map(([i,r])=>[i,r.uid]))}}function _a(t,e){let n={tag:t.tag},i=0;for(let[r,s]of Object.entries(t.players||{}))!s||s.gems<=0||s.at<=e-9e4||(n[r]=s.uid,i+=s.gems);return i>=8?n:null}var zu={kitchen:["\uC232\uC18D \uC8FC\uBC29","\uC8FC\uBB38 \uB450 \uAC1C \uC644\uC131","\uCFE0\uD0A4 3\uAC1C"],rail:["\uB3C4\uD1A0\uB9AC \uC5F4\uCC28","\uBCC4\uC744 \uC787\uB294 \uCCA0\uAE38","\uB3C4\uD1A0\uB9AC 8\uAC1C"],sail:["\uC0B0\uD638\uC12C \uD56D\uD574","\uB5CF\uBAA9 \uC0DD\uC874 \uC6D0\uC815","\uC0B0\uD638 2\uAC1C"],code:["\uB2EC\uBE5B \uC720\uC801","\uB458\uC774 \uD478\uB294 \uC554\uD638","\uBCF4\uD638\uC11D 1\uAC1C"],derby:["\uB178\uC744 \uB09A\uC2DC \uB300\uD68C","\uC2E4\uC2DC\uAC04 \uC810\uC218 \uACBD\uC7C1","\uD56D\uAD6C\uC758 \uBCC4 1\uAC1C"]},Ku=Object.keys(zu),Yu=()=>({n:0,moves:"",trail:"",at:0,started:0});function ga(t,e){return!t.n||e-t.at>=(t.moves.length===10?5500:12e4)}function Ju(t,e,n,i){return ga(e,i)||e.moves.length<10&&i-e.at>=500&&(n!==e.uid||t==="derby"&&e.chain===1)}function ya(t,e,n,i,r,s=r){let o=e||Yu();if(!Ku.includes(t)||!["0","1","2"].includes(i)||!Ju(t,o,n.uid,r))throw Error("STALE");let a=ga(o,r);return{...n,n:o.n+1,at:s,started:a?s:o.started,move:i,moves:(a?"":o.moves)+i,trail:(a?"":o.trail)+n.seat,chain:!a&&o.uid===n.uid?2:1}}var va=t=>[0,1,2,3,4,5].filter(e=>t?.[e]).length;var Qu=[1,1,1,1.08,1.15,1.22,1.3],Yn=[0,1,.9,.92,.88,.82,.72],Kt={leaf:["water","rock"],fire:["leaf","dark"],water:["fire","rock"],rock:["fire","light"],light:["dark","water"],dark:["light","leaf"]},wa=(t,e)=>Kt[t]?.includes(e)?2:t===e||Kt[e]?.includes(t)?.5:1,Xu={phys:"magic",magic:"phys"},Jn={blade:[72,"phys",["\uBCA0\uAE30","\uC5F0\uC18D \uBCA0\uAE30","\uAC80\uAE30","\uC120\uC81C \uCC0C\uB974\uAE30"],"first"],great:[44,"phys",["\uD06C\uAC8C \uBCA0\uAE30","\uB300\uC9C0 \uAC00\uB974\uAE30","\uAC80\uD48D","\uAE30\uD569 \uB123\uAE30"],"up"],axe:[42,"phys",["\uCC0D\uAE30","\uD68C\uC804 \uCC0D\uAE30","\uB3C4\uB07C\uBC14\uB78C","\uAC11\uC637 \uBD80\uC218\uAE30"],"soften"],hammer:[36,"phys",["\uB0B4\uB824\uCE58\uAE30","\uC9C0\uC9C4 \uB9DD\uCE58","\uB3CC\uAC00\uB8E8","\uBA38\uB9AC \uC6B8\uB9AC\uAE30"],"slow"],spear:[66,"phys",["\uCC0C\uB974\uAE30","\uAFF0\uB6AB\uAE30","\uBB3C\uACB0 \uCC3D","\uC57D\uC810 \uCC0C\uB974\uAE30"],"soften"],scythe:[60,"phys",["\uB0AB\uC9C8","\uAC70\uB450\uAE30","\uC774\uC0AD\uBC14\uB78C","\uC0DD\uAE30 \uAC70\uB450\uAE30"],"drain"],pan:[52,"phys",["\uD32C \uD718\uB450\uB974\uAE30","\uBB34\uC1E0 \uAC15\uD0C0","\uB728\uAC70\uC6B4 \uAE30\uB984","\uC9C0\uAE00\uC9C0\uAE00 \uBCF6\uAE30"],"burn"],bow:[76,"phys",["\uD654\uC0B4","\uAC15\uD55C \uD654\uC0B4","\uC815\uB839 \uD654\uC0B4","\uACFC\uB141 \uD45C\uC2DC"],"mark"],cannon:[38,"magic",["\uCD95\uD3EC","\uBD88\uAF43\uB180\uC774","\uD3EC\uC2E0 \uD6C4\uB824\uCE58\uAE30","\uC0C9\uC885\uC774 \uC751\uC6D0"],"cheer"],staff:[50,"magic",["\uB9C8\uBC95 \uAD6C\uC2AC","\uD070 \uB9C8\uBC95","\uC9C0\uD321\uC774 \uCE58\uAE30","\uCE58\uC720\uC758 \uBE5B"],"heal"],orb:[55,"magic",["\uBCC4\uBE5B \uAD6C\uC2AC","\uC720\uC131","\uC218\uC815 \uBC00\uCE58\uAE30","\uBCC4\uC758 \uC7A5\uB9C9"],"shield"],fan:[70,"magic",["\uBC14\uB78C","\uD68C\uC624\uB9AC","\uBD80\uCC44 \uCE58\uAE30","\uB728\uAC70\uC6B4 \uAE40"],"shield"]},Ca={first:"\uAE09\uC18C\uB97C \uC798 \uCC0C\uB974\uACE0, \uD63C\uC790\uBA74 \uBA3C\uC800 \uC6C0\uC9C1\uC5EC\uC694",up:"\uB0B4 \uACF5\uACA9\uB825\uC774 \uB450 \uB2E8\uACC4 \uC62C\uB77C\uC694",soften:"\uB450 \uD134 \uB3D9\uC548 \uBCF4\uC2A4\uAC00 25% \uB354 \uC544\uD30C\uD574\uC694",slow:"\uB450 \uD134 \uB3D9\uC548 \uBCF4\uC2A4\uAC00 \uB290\uB824\uC9C0\uACE0 \uAC00\uB054 \uC26C\uC5B4\uC694",drain:"\uC900 \uD53C\uD574\uB85C \uCCB4\uB825\uC744 \uCC44\uC6CC\uC694",burn:"\uC138 \uD134 \uB3D9\uC548 \uBCF4\uC2A4\uC5D0\uAC8C \uD654\uC0C1\uC744 \uC785\uD600\uC694",mark:"\uB2E4\uC74C \uD134\uAE4C\uC9C0 \uBAA8\uB450\uC758 \uACF5\uACA9\uC774 \uAE09\uC18C\uB97C \uCC14\uB7EC\uC694",cheer:"\uBAA8\uB450\uC758 \uACF5\uACA9\uB825\uC774 \uD55C \uB2E8\uACC4 \uC62C\uB77C\uC694",heal:"\uBAA8\uB450\uC758 \uCCB4\uB825\uC744 22% \uCC44\uC6CC\uC694",shield:"\uB450 \uD134 \uB3D9\uC548 \uBAA8\uB450\uAC00 \uBC1B\uB294 \uD53C\uD574\uB97C 35% \uC904\uC5EC\uC694"},Nr=[["\uC138\uACC4\uC218\uC758 \uC2EC\uD310","leaf","magic",1,4,"drain"],["\uD574\uC77C \uC0BC\uC9C0\uCC3D","water","phys",1,3,"soften"],["\uC815\uB839\uC758 \uD654\uC0B4\uBE44","leaf","phys",2,4,"first"],["\uC9C0\uC2EC \uB300\uBD95\uAD34","rock","phys",2,6,"slow"],["\uD669\uAE08\uC758 \uC218\uD655","light","phys",2,7,"drain"],["\uD64D\uB828 \uB85C\uC2A4\uD305","fire","phys",1,7,"burn"],["\uC0B0\uD638 \uC6A9\uC624\uB984","water","phys",2,3,"slow"],["\uCC9C\uACF5 \uB300\uCD95\uC81C","fire","magic",1,5,"burn"],["\uACE0\uB300 \uB8EC\uC758 \uB2E8\uC8C4","dark","phys",1,5,"soften"],["\uC131\uC6B4 \uB300\uD3ED\uBC1C","light","magic",2,4,"first"],["\uC601\uAD6C\uB3D9\uD1A0\uC758 \uCC3D","water","phys",1,7,"slow"],["\uD654\uC0B0\uC758 \uC228\uACB0","fire","magic",2,6,"burn"]];function Zu(t){if(!/^\d{14}$/.test(t.outfit||""))return[];let e=String(t.glints||"").split(","),n=new Map;function i(s,o){let a=/^0(0[1-9]|10)\d+$/.exec(e[o]),c=n.get(s)||{group:s,stars:10,count:0};c.stars=Math.min(c.stars,a?Number(a[1]):1),c.count++,n.set(s,c)}let r=(t.gear-9)/3;t.ascended&&Number.isInteger(r)&&Nr[r]&&i(r,0);for(let s=1;s<=7;s++){let o=Number(t.outfit.slice(s*2-2,s*2))-60,a=Math.floor(o/3);o>=0&&o%3&&Nr[a]?.[2+o%3]===s&&i(a,s)}return[...n.values()].filter(s=>s.count>=2).sort((s,o)=>o.count-s.count||o.stars-s.stars||s.group-o.group).map(({group:s,stars:o,count:a})=>{let[c,l,d,,,h]=Nr[s],u=a===3?1.15:1;return{name:c,type:l,kind:d,fx:h,tip:Ca[h],acc:100,group:s,stars:o,count:a,pow:Math.round((85+25*o)*u),ceiling:(1+o*.2)*u}})}var eh=t=>({defense:4+6*t.stars+(t.complete?10:0),resist:2+3*t.stars+(t.complete?5:0)}),th=t=>(1.35+t.stars*.16)*(t.complete?1.15:1);function Dr(t){let[,e,n,i]=Jn[t.kind]||Jn.blade,r=["up","mark","cheer","heal","shield"].includes(i),s=[{name:n[0],type:t.type,kind:e,pow:50,acc:100},{name:n[1],type:t.type,kind:e,pow:85,acc:85},{name:n[2],type:t.sub,kind:Xu[e],pow:55,acc:100},{name:n[3],type:t.sub,kind:e,pow:r?0:i==="slow"||i==="soften"?40:45,acc:100,fx:i,tip:Ca[i]}];if(t.form?.turns>0){let{stars:o,complete:a}=t.form,c=th(t.form);for(let l of s)l.pow=Math.round(l.pow*c),l.ceiling=(1.1+o*.13)*(a?1.15:1)}return[...s,...Zu(t)]}var v=(t,e,n,i,r="one",s="",o=null)=>({name:t,type:e,kind:n,pow:i,to:r,fx:s,limb:o}),Ie=[{name:"\uC5EC\uB35F \uC190\uC758 \uBC14\uB974\uACE4",short:"\uBC14\uB974\uACE4",place:"\uBD88\uD0C0\uB294 \uB3CC\uC81C\uB2E8",tier:28,power:42,speed:40,type:"rock",tip:"\uC190 \uC5EC\uB35F \uAC1C\uB85C \uC26C\uC9C0 \uC54A\uACE0 \uB54C\uB824\uC694. \uC6C0\uCF1C\uC950\uAE30\uC5D0 \uC7A1\uD788\uBA74 \uBAB8\uC774 \uC800\uB824\uC694.",acts:[v("\uB0B4\uB824\uCE58\uAE30","fire","phys",62,"one","",0),v("\uC6C0\uCF1C\uC950\uAE30","rock","phys",56,"one","para",1),v("\uB3CC \uB358\uC9C0\uAE30","rock","phys",58,"one","",2),v("\uBD88\uAF43 \uC190\uBF09","fire","magic",44,"all","",3),v("\uC6A9\uC554 \uC228","fire","magic",50,"one","burn",4),v("\uC81C\uB2E8 \uC6B8\uB9AC\uAE30","rock","phys",40,"all","",4)],rage:v("\uC81C\uB2E8 \uBB34\uB108\uB728\uB9AC\uAE30","rock","phys",92,"all")},{name:"\uC138 \uBA38\uB9AC \uBB3C\uB8E1 \uB124\uB808\uC774\uB4DC",short:"\uBB3C\uB8E1",place:"\uD3ED\uD3EC \uB4A4 \uC6A9\uC758 \uB465\uC9C0",tier:37,power:50,speed:55,type:"water",tip:"\uAF2C\uB9AC \uD718\uB450\uB974\uAE30\uAC00 \uAC00\uC7A5 \uC544\uD30C\uC694. \uC55E\uBC1C\uC758 \uC190\uC9D3\uC744 \uBCF4\uBA74 \uD63C\uB780\uC5D0 \uBE60\uC9C8 \uC218 \uC788\uC5B4\uC694.",acts:[v("\uAF2C\uB9AC \uD718\uB450\uB974\uAE30","rock","phys",84,"one","",0),v("\uD640\uB9AC\uB294 \uC190\uC9D3","dark","magic",26,"one","conf",1),v("\uBB3C\uB300\uD3EC","water","magic",58,"one","",2),v("\uBC88\uAC1C \uC228","light","magic",46,"all","para",3),v("\uC18C\uC6A9\uB3CC\uC774","water","magic",50,"all","",4),v("\uAE68\uBB3C\uAE30","water","phys",70,"one","",4)],rage:v("\uC138 \uAC08\uB798 \uD574\uC77C","water","magic",94,"all")},{name:"\uBD89\uC740 \uB2EC\uC758 \uB9C8\uB140 \uBCA8\uB85C\uC0AC",short:"\uBCA8\uB85C\uC0AC",place:"\uBC15\uC950 \uC800\uD0DD",tier:50,power:60,speed:64,type:"dark",tip:"\uBB3C\uC5B4\uB72F\uACE0 \uD761\uD608\uD560 \uB54C\uB9C8\uB2E4 \uCCB4\uB825\uC744 \uB418\uCC3E\uC544\uC694. \uBC84\uD2F0\uBA74 \uBE7C\uC557\uAE30\uB294 \uCCB4\uB825\uC774 \uC904\uC5B4\uC694.",acts:[v("\uB0A0\uAC2F\uC9D3","dark","phys",44,"all","",0),v("\uBB3C\uC5B4\uB72F\uAE30","dark","phys",58,"one","suck",1),v("\uD761\uD608","dark","magic",60,"one","suck",2),v("\uBD89\uC740 \uBD88\uAF43","fire","magic",54,"one","burn",2),v("\uC790\uC7A5\uAC00","light","magic",16,"one","sleep",2)],rage:v("\uBCF4\uB984\uB2EC \uB9CC\uCC2C","dark","magic",82,"all","suck")},{name:"\uAC00\uC2DC \uC5EC\uC655 \uB85C\uC81C\uB9B0",short:"\uB85C\uC81C\uB9B0",place:"\uC2DC\uB4E0 \uC7A5\uBBF8 \uC815\uC6D0",tier:56,power:70,speed:58,type:"leaf",tip:"\uAF43\uAC00\uB8E8\uC5D0 \uB2FF\uC73C\uBA74 \uD654\uC0C1\uC744 \uC785\uC5B4\uC694. \uB369\uAD74\uC774 \uBB3C\uC57D\uC744 \uBB36\uB294 \uD134\uB3C4 \uC788\uC73C\uB2C8 \uBBF8\uB9AC \uB9C8\uC154 \uB450\uC138\uC694.",acts:[v("\uB369\uAD74 \uCC44\uCC0D","leaf","phys",62,"one","",0),v("\uBFCC\uB9AC \uBB36\uAE30","rock","phys",50,"one","para",1),v("\uC7A5\uBBF8 \uD3ED\uD48D","leaf","magic",48,"all","",2),v("\uB3C5 \uAF43\uAC00\uB8E8","dark","magic",44,"all","burn",2),v("\uAC00\uC2DC \uAFF0\uB6AB\uAE30","leaf","phys",72,"one","",2)],rage:v("\uAC00\uC2DC \uC655\uAD00","leaf","phys",92,"all")},{name:"\uBCC4\uB625 \uD3ED\uAD70 \uBA54\uD14C\uB974",short:"\uBA54\uD14C\uB974",place:"\uBB34\uB108\uC9C4 \uBCC4\uC790\uB9AC \uC131",tier:80,power:80,speed:46,type:"fire",tip:"\uC6B4\uC11D\uC774 \uB5A8\uC5B4\uC9C0\uB294 \uD134\uC5D0\uB294 \uBC84\uD2F0\uC138\uC694. \uC885\uB9D0\uC758 \uBCC4\uC740 \uD798\uC744 \uBAA8\uC544 \uBCC4\uC744 \uAE68\uC57C \uBA48\uCDB0\uC694.",acts:[v("\uBC14\uC704 \uC8FC\uBA39","rock","phys",66,"one","",0),v("\uBD88 \uC8FC\uBA39","fire","phys",60,"one","burn",1),v("\uC878\uC74C \uAC00\uC2A4","dark","magic",18,"one","sleep",2),v("\uB545 \uC6B8\uB9AC\uAE30","rock","phys",50,"all","",2),v("\uD654\uC5FC \uBCA0\uAE30","fire","phys",72,"one","",2)],rage:v("\uBCC4\uC790\uB9AC \uCD94\uB77D","fire","magic",96,"all")},{name:"\uAFC8\uB098\uBE44 \uC5EC\uC655 \uB8E8\uB098\uB9AC\uC5D0",short:"\uB8E8\uB098\uB9AC\uC5D0",place:"\uAE68\uC9C0 \uC54A\uB294 \uAFC8\uC758 \uC815\uC6D0",tier:100,power:92,speed:80,type:"light",tip:"\uAFC8 \uD3ED\uD0C4\uC740 \uCE5C\uAD6C\uAC00 \uC751\uC6D0\uD574 \uC918\uC57C \uC0AC\uB77C\uC838\uC694. \uB450 \uD134 \uC548\uC5D0 \uD480\uC9C0 \uBABB\uD558\uBA74 \uBAA8\uB450 \uB2E4\uCCD0\uC694.",acts:[v("\uBE5B \uAC00\uB8E8","light","magic",48,"all","",0),v("\uC545\uBABD \uAC00\uB8E8","dark","magic",44,"one","conf",1),v("\uAFC8 \uD3ED\uD0C4","light","magic",24,"one","bomb",2),v("\uB098\uBE44 \uB5BC","leaf","magic",54,"all","",2),v("\uB2EC\uBE5B \uD654\uC0B4","light","magic",74,"one","",2)],rage:v("\uB05D\uB098\uC9C0 \uC54A\uB294 \uAFC8","dark","magic",94,"all")},{name:"\uBFCC\uB9AC\uC655 \uADF8\uB8E8",short:"\uADF8\uB8E8",place:"\uC774\uB07C \uC0AC\uC6D0",tier:13,power:13,speed:34,type:"leaf",tip:"\uB290\uB9AC\uC9C0\uB9CC \uBB35\uC9C1\uD574\uC694. \uB369\uAD74 \uAC15\uD0C0\uC5D0 \uB9DE\uC73C\uBA74 \uBAB8\uC774 \uC800\uB9B4 \uC218 \uC788\uC73C\uB2C8 \uADF8 \uD134\uC5D0\uB294 \uBC84\uD2F0\uC138\uC694.",acts:[v("\uB098\uBB34 \uC8FC\uBA39","leaf","phys",50),v("\uBC84\uC12F \uD3EC\uC790","dark","magic",42),v("\uBFCC\uB9AC \uC19F\uAD6C\uCE58\uAE30","rock","phys",46,"all")],sign:v("\uB369\uAD74 \uAC15\uD0C0","leaf","phys",88,"one","para"),rage:v("\uC232\uC758 \uBD84\uB178","leaf","phys",84,"all")},{name:"\uBE59\uD558\uC758 \uC9D1\uAC8C\uBC1C",short:"\uC9D1\uAC8C\uBC1C",place:"\uD478\uB978 \uBE59\uAD74",tier:20,power:19,speed:40,type:"water",tip:"\uBAB8\uC774 \uB2E8\uB2E8\uD574\uC694. \uC11C\uB9AC \uC9D1\uAC8C\uC5D0 \uBB3C\uB9AC\uBA74 \uBAB8\uC774 \uC800\uB9AC\uB2C8 \uC608\uACE0\uAC00 \uBCF4\uC774\uBA74 \uBC84\uD2F0\uC138\uC694.",acts:[v("\uC9D1\uAC8C \uD6C4\uB9AC\uAE30","water","phys",52),v("\uACE0\uB4DC\uB984 \uBE44","water","magic",42,"all"),v("\uC5BC\uC74C \uAC70\uD488","water","magic",48)],sign:v("\uC11C\uB9AC \uC9D1\uAC8C","water","phys",80,"one","para"),rage:v("\uBE59\uD558 \uBB34\uB108\uB728\uB9AC\uAE30","water","phys",84,"all")},{name:"\uC5EC\uC655\uBC8C \uBC00\uB9AC\uC544",short:"\uBC00\uB9AC\uC544",place:"\uD669\uAE08 \uC218\uB9BC",tier:24,power:22,speed:70,type:"light",tip:"\uB3C5\uCE68\uC5D0 \uC3D8\uC774\uBA74 \uC138 \uD134 \uB3D9\uC548 \uCCB4\uB825\uC774 \uC904\uC5B4\uC694. \uBC84\uD2F0\uBA74 \uB3C5\uC5D0 \uAC78\uB9AC\uC9C0 \uC54A\uC544\uC694.",acts:[v("\uAFC0 \uC9C0\uD321\uC774","light","phys",50),v("\uC77C\uBC8C \uBD80\uB974\uAE30","leaf","magic",42,"all"),v("\uB2EC\uCF64\uD55C \uD5A5\uAE30","light","magic",34,"one","conf")],sign:v("\uB3C5\uCE68 \uC138\uB840","light","phys",76,"all","venom"),rage:v("\uC5EC\uC655\uC758 \uD589\uC9C4","light","phys",86,"all")},{name:"\uADF8\uB9BC\uC790 \uB291\uB300 \uB8E8\uC628",short:"\uB8E8\uC628",place:"\uBCF4\uB78F\uBE5B \uD611\uACE1",tier:40,power:36,speed:78,type:"dark",tip:"\uBAB9\uC2DC \uBE68\uB77C\uC694. \uB2EC\uBE5B \uC0AC\uB0E5\uC740 \uD53C\uD574\uAC00 \uB450 \uBC30\uB77C \uC608\uACE0\uAC00 \uBCF4\uC774\uBA74 \uAF2D \uBC84\uD2F0\uC138\uC694.",acts:[v("\uADF8\uB9BC\uC790 \uBC1C\uD1B1","dark","phys",52),v("\uBCF4\uB78F\uBE5B \uBD88\uAF43","dark","magic",48,"one","burn"),v("\uC6B8\uBD80\uC9D6\uAE30","dark","magic",26,"all","conf")],sign:v("\uB2EC\uBE5B \uC0AC\uB0E5","dark","phys",104),rage:v("\uADF8\uBBD0\uC758 \uC2B5\uACA9","dark","phys",88,"all")},{name:"\uBD88\uAF43 \uC6A9\uC655 \uB77C\uCE78",short:"\uB77C\uCE78",place:"\uC7BF\uBE5B \uC655\uC131",tier:47,power:41,speed:60,type:"fire",tip:"\uC6A9\uC758 \uC228\uACB0\uC740 \uBAA8\uB450\uB97C \uBD88\uD0DC\uC6CC\uC694. \uCCB4\uB825\uC774 \uC904\uBA74 \uC655\uC758 \uBD88\uAE38\uAE4C\uC9C0 \uBFDC\uC73C\uB2C8 \uBB3C\uC57D\uC744 \uC544\uAEF4 \uB450\uC138\uC694.",acts:[v("\uC6A9\uC758 \uBC1C\uD1B1","fire","phys",52),v("\uAF2C\uB9AC \uD729\uC4F8\uAE30","rock","phys",44,"all"),v("\uBD88\uC528 \uD3ED\uD48D","fire","magic",50)],sign:v("\uC6A9\uC758 \uC228\uACB0","fire","magic",88,"all","burn"),rage:v("\uC655\uC758 \uBD88\uAE38","fire","magic",92,"all")}],Jt=Ie.length,nh=[["\uC0AC\uB839\uC655 \uBAA8\uB974\uAC04","\uB124\uD06C\uB85C\uB9E8\uC11C","\uB9DD\uC790\uC758 \uC131\uC5ED","leaf",21e3,425,48,"\uB9DD\uB839\uC758 \uC190","\uD63C\uB839 \uC1C4\uB3C4","\uC601\uD63C \uACB0\uBC15","para","\uBC31\uADC0\uC57C\uD589","\uC601\uD63C \uACB0\uBC15\uC740 \uB9C8\uBE44\uB97C \uAC78\uC5B4\uC694. \uACB0\uBC15\uC744 \uBC84\uD2F4 \uB4A4 \uBD88\uACFC \uC5B4\uB460\uC73C\uB85C \uBC18\uACA9\uD558\uC138\uC694."],["\uD608\uB9C8 \uC9C4\uBB34\uADF9","\uD608\uB9C8","\uC801\uC6D4\uC758 \uB2E8\uC0C1","fire",3e4,560,74,"\uD608\uD48D\uCC38","\uBD89\uC740 \uAC80\uBB34","\uD761\uD608\uB9C8\uACF5","suck","\uD608\uD574\uBB34\uB7C9","\uD761\uD608\uB9C8\uACF5\uC73C\uB85C \uC0DD\uBA85\uB825\uC744 \uBE7C\uC557\uC544\uC694. \uBC84\uD2F0\uAE30\uB85C \uD53C\uD574\uC640 \uD761\uD608\uC744 \uD568\uAED8 \uC904\uC774\uC138\uC694."],["\uB1CC\uAC80\uC7A5\uAD70 \uCE74\uC774","\uB1CC\uAC80\uC7A5\uAD70","\uD3ED\uD48D\uC758 \uD574\uD611","water",42e3,740,78,"\uB1CC\uAD11 \uBC1C\uB3C4","\uCC3D\uB8B0 \uB09C\uBB34","\uBE59\uB8B0 \uBD09\uC778","sleep","\uCC9C\uB8B0\uC77C\uC12C","\uBE59\uB8B0 \uBD09\uC778\uC5D0 \uC7A0\uB4E4\uBA74 \uCC28\uB840\uB97C \uB193\uCCD0\uC694. \uBD09\uC778\uC744 \uB9C9\uACE0 \uC232 \uC18D\uC131\uC73C\uB85C \uBC18\uACA9\uD558\uC138\uC694."],["\uC18C\uB9BC \uAE08\uAC15\uB300\uC0AC","\uC18C\uB9BC \uBB34\uC2B9","\uAE08\uAC15 \uC808\uBCBD","rock",57e3,925,33,"\uB098\uD55C\uAD8C","\uC0AC\uC790\uD6C4","\uAE08\uAC15\uC9C4\uAC01","para","\uB300\uB825\uAE08\uAC15\uC7A5","\uAE08\uAC15\uC9C4\uAC01\uC740 \uC804\uC6D0\uC744 \uB9C8\uBE44\uC2DC\uD0AC \uC218 \uC788\uC5B4\uC694. \uB290\uB9B0 \uC7A5\uBC95\uBCF4\uB2E4 \uBA3C\uC800 \uBCF4\uD638 \uAE30\uC220\uC744 \uC4F0\uC138\uC694."],["\uD0DC\uC591\uC758 \uBC1C\uD0A4\uB9AC","\uBC1C\uD0A4\uB9AC","\uBC31\uC57C\uC758 \uC131\uC18C","light",76e3,1180,80,"\uC131\uCC3D \uB3CC\uC9C4","\uC5EC\uBA85\uC758 \uB0A0\uAC1C","\uD604\uD639\uC758 \uAD11\uB95C","conf","\uCC9C\uC0C1\uC758 \uC2EC\uD310","\uD63C\uB780\uC740 \uC790\uC2E0\uC758 \uCCB4\uB825\uC744 \uAE4E\uC544\uC694. \uAD11\uB95C\uC744 \uB9C9\uACE0 \uBC14\uC704\uC640 \uC5B4\uB460\uC73C\uB85C \uBC18\uACA9\uD558\uC138\uC694."],["\uACF5\uD5C8\uC81C \uB179\uD2F0\uC2A4","\uACF5\uD5C8\uC81C","\uAC80\uC740 \uC655\uC88C","dark",99e3,1520,88,"\uD30C\uBA78\uC758 \uCE59\uB839","\uACF5\uD5C8\uC758 \uBCC4\uBE44","\uC601\uAC81\uC758 \uC800\uC8FC","venom","\uAC1C\uAE30\uC77C\uC2DD","\uB3C5\uC774 \uC313\uC774\uBA74 \uC774\uC2AC\uB85C \uC53B\uC5B4 \uB0B4\uC138\uC694. \uC808\uBC18\uBD80\uD130 \uAC1C\uAE30\uC77C\uC2DD\uC774 \uC774\uC5B4\uC9C0\uB2C8 \uD68C\uBCF5\uC744 \uC544\uAEF4 \uB450\uC138\uC694."]],ih=["\uC601\uD63C \uC218\uD655","\uD608\uB3C4 \uCD94\uACA9","\uB1CC\uC625","\uAE08\uAC15\uC5FC\uC8FC","\uD0DC\uC591\uC758 \uCC3D\uBE44","\uCC28\uC6D0 \uC808\uB2E8"];for(let[t,[e,n,i,r,s,o,a,c,l,d,h,u,f]]of nh.entries())Ie.push({name:e,short:n,place:i,type:r,hp:s,power:o,speed:a,tip:f,tier:Math.ceil(s/20),acts:[v(c,r,"phys",57),v(l,r,"magic",45,"all"),v(ih[t],Kt[r][0],"magic",52)],sign:v(d,r,"magic",89,"all",h),rage:v(u,r,"phys",104,"all")});var rh=(t,e)=>Math.round(Ie[t].hp*e*Yn[e]),Xn=6,sh=t=>t>=Jt?24:t>=Xn?20:12,oh=v("\uC6B4\uC11D \uBE44","fire","magic",96,"all"),ah=v("\uC885\uB9D0\uC758 \uBCC4","dark","magic",0,"all","doom"),Yt=t=>Object.keys(t.team).length<2,ch=.75,Lr=["potion","tonic","dew"],lh=t=>Yt(t)?4:2,uh=t=>JSON.parse(JSON.stringify(t)),me=(t,e,n)=>Math.max(e,Math.min(n,Math.round(Number(t)||0))),U=t=>Object.keys(t.team).filter(e=>t.team[e].hp>0);function re(t){t.seed=t.seed+1831565813|0;let e=Math.imul(t.seed^t.seed>>>15,1|t.seed);return e=e+Math.imul(e^e>>>7,61|e)^e,((e^e>>>14)>>>0)/4294967296}var hh=t=>t.hp/t.max;function dh(t,e,n,i,r){let s=Ie[t];if(!s)throw Error("STALE");let o={id:n,boss:t,seed:i|0,stage:"gather",round:0,team:{},picks:{},plan:[],ban:0,burn:0,slow:0,soft:0,mark:0,shield:0,doom:0,turn:"",beat:0,log:[]};if(t>=Jt){let h=me(e,1,6),u=rh(t,h);return{...o,size:h,max:u,hp:u,cap:Math.ceil(u/(13*h)),power:s.power}}if(r){let h=me(r.max,1,1e6);return{...o,size:1,solo:1,max:h,hp:h,cap:Math.ceil(h*.2),power:me(r.power,1,1e6)}}let a=Math.max(2,Math.min(6,e)),c=t>=Xn,l=s.tier*(c?6:8),d=Math.round(l*a*Yn[a]*(c?1:.9));return{...o,size:a,max:d,hp:d,cap:Math.floor(c?l*Yn[a]/6.5:l*Yn[a]*Qu[a]/8),power:e<2?Math.round(s.power*ch):s.power}}function fh(t){return{uid:String(t.uid).slice(0,128),icon:String(t.icon).slice(0,1),wear:String(t.wear).slice(0,3),.../^[0-9]{14}$/.test(t.outfit)?{outfit:String(t.outfit)}:{},...typeof t.glints=="string"&&/^[0-9]{1,16}(,[0-9]{1,16}){7}$/.test(t.glints)?{glints:t.glints}:{},level:me(t.level,1,999),honor:me(t.honor,0,99),...t.ascended===!0?{ascended:!0}:{},gear:me(t.gear,0,199),kind:Jn[t.kind]?t.kind:"blade",type:Kt[t.type]?t.type:"leaf",sub:Kt[t.sub]?t.sub:"rock",perk:ph[t.perk]?t.perk:"",atk:me(t.atk,1,99999),def:me(t.def,0,99999),max:me(t.max,1,99999),ward:me(t.ward,0,60)}}var ph={ready:"\uD798\uC744 \uBAA8\uC73C\uACE0 \uC2DC\uC791",wall:"\uBC84\uD2F0\uBA74 \uD53C\uD574 \uC5C6\uC74C",bless:"\uD070 \uAE30\uC220 \uC704\uB825 +30%",veil:"\uBC1B\uB294 \uD53C\uD574 20% \uAC10\uC18C"},mh=t=>Jn[t.kind][0]*(t.para?.5:1);function Sa(t){let e=Ie[t.boss],n=U(t),i=t.round;t.plan=[],t.ban=0,t.doom=0;let r=c=>c.to==="all"?"all":n[Math.floor(re(t)*n.length)],s=(c,l)=>t.plan.push({i:l,to:r(c)}),o=1+ +(t.size>=5);if(t.boss===3&&i%5===1&&i>1&&(t.ban=1),t.boss===4&&i%6===0){t.doom=Math.round(t.cap*n.length*.5),t.plan.push({i:"doom",to:"all"});return}if(t.boss===4&&i%6===3){t.plan.push({i:"meteor",to:"all"});return}if(e.sign&&i%3===2){t.plan.push({i:"sign",to:r(e.sign)});return}if(hh(t)<(t.boss>=Jt?.5:.34)&&i%3===0){t.plan.push({i:"rage",to:"all"});return}let a=e.acts.map((c,l)=>l);for(let c=0;c<o;c++){let l=t.plan.map(u=>u.i),d=a.filter(u=>!l.includes(u)&&!(e.acts[u].to==="all"&&l.some(f=>e.acts[f].to==="all"))),h=(d.length?d:a)[Math.floor(re(t)*(d.length||a.length))];s(e.acts[h],h)}}function _h(t,e){return e.i==="doom"?ah:e.i==="meteor"?oh:e.i==="rage"||e.i==="sign"?Ie[t.boss][e.i]:Ie[t.boss].acts[e.i]}function Pr(t,e){t.stage="fight",t.round=1,t.since=e,t.picks={},t.log=[],t.from=t.hp,Sa(t),Object.keys(t.team).length>1&&xr(t,U(t)[0],e+4e3)}function xr(t,e,n){t.turn=e,t.due=n+(t.team[e].idle?8e3:2e4)}function Ea(t,e){let n=t.team;t.log=[],t.from=t.hp;for(let a of U(t))(!t.picks[a]||!e.includes(a))&&(t.picks[a]??={m:"guard"});let{mine:i,theirs:r}=Qn(t),s=U(t).map(a=>{let{m:c}=t.picks[a],l=n[a],d=c==="guard"?4:Lr.includes(c)||c==="cheer"?3:Dr(l)[c]?.fx==="first"?1:0;return{k:a,pri:d,spd:mh(l),roll:re(t)}}),o=Ie[t.boss].speed*(t.slow?.5:1);t.plan.forEach((a,c)=>s.push({step:a,pri:a.i==="doom"||a.i==="meteor"?-2:0,spd:o-c*8,roll:re(t)})),s.sort((a,c)=>c.pri-a.pri||c.spd-a.spd||c.roll-a.roll);for(let a of Object.values(n))a.guard=0;for(let a of s){if(!t.hp||!U(t).length)break;a.step?r(a.step):n[a.k].hp>0&&i(a.k)}Or(t),t.beat=(t.beat||0)+t.log.length}function Ia(t,e,n){let{mine:i,theirs:r}=Qn(t),s=t.team,o=t.log.length;i(t.turn);let a;for(;t.hp&&U(t).length&&(a=U(t).find(l=>+l>+t.turn))&&!(e.includes(a)&&!s[a].sleep);)t.turn=a,t.picks[a]={m:"guard",away:e.includes(a)?void 0:1},i(a);if(t.hp&&!a){for(let l of t.plan)U(t).length&&r(l);if(Or(t),a=t.stage==="fight"&&U(t).find(l=>e.includes(l)&&!s[l].sleep),a)for(let l of U(t).filter(d=>+d<+a))t.picks[l]={m:"guard",away:e.includes(l)?void 0:1},Qn(t).mine(l);else t.stage==="fight"&&(a=U(t)[0])}else(!t.hp||!U(t).length)&&Or(t);let c=t.log.length-o;t.beat+=c,t.log=t.log.slice(-40),t.stage==="fight"&&xr(t,a,n+Math.min(14e3,c*1700))}function Qn(t){let e=Ie[t.boss],{team:n,log:i}=t,r=t.cap*U(t).length,s=(h,u=1)=>{let f=Math.round(t.cap*(u-1)),m=Math.max(0,Math.min(Math.round(h),t.cap+f,r+f,t.hp));return t.hp-=m,r-=Math.min(m,t.cap),m},o=(h,u)=>{let f=n[h];f.hp=Math.max(0,f.hp-Math.max(1,Math.round(u))),f.hp||delete f.form,f.hp||Object.assign(f,{rest:2,burn:0,para:0,sleep:0,conf:0,bomb:0,venom:0,up:0})},a=(h,u)=>{let f=n[h],m=f.hp;return f.hp=Math.min(f.max,f.hp+Math.max(1,Math.round(u))),f.hp-m};function c(h){let u=n[h],f=u.form;l(h),f&&u.form===f&&(f.turns=Math.max(0,f.turns-1))}function l(h){let u=n[h],f=t.picks[h],m={who:h};if(u.form){let{ultimate:b,stars:k,complete:$,turns:Re}=u.form;m.form=[b,k,Number($),Re]}if(u.sleep>0)return u.sleep--,i.push({...m,t:"sleep",wake:!u.sleep});if(f.m==="guard")return u.held=(u.held||0)+1,u.guard=u.held>1?.5:u.perk==="wall"?1:.75,i.push({...m,t:"guard",weak:u.held>1,away:f.away});if(u.held=0,Lr.includes(f.m)){if(t.ban)return i.push({...m,t:"banned"});u.used=(u.used||0)+1,f.m==="tonic"&&(u.up=3),f.m==="dew"&&Object.assign(u,{burn:0,para:0,conf:0,bomb:0,venom:0});let b=f.m==="potion"&&n[f.t]?.hp>0?f.t:h,k=a(b,n[b].max*{potion:.5,tonic:.1,dew:.3}[f.m]);return i.push({...m,t:"potion",brew:f.m==="potion"?void 0:f.m,heal:[[b,k,n[b].hp]]})}if(f.m==="cheer"){let b=n[f.t]?f.t:h,k=n[b],$=k.hp<=0;if($)return k.hp=Math.round(k.max*.4),k.rest=0,i.push({...m,t:"cheer",to:b,back:$,heal:[[b,k.hp,k.hp]]});let Re=a(b,k.max*.12),zt=b!==h&&k.bomb>0;return b!==h&&Object.assign(k,{burn:0,para:0,sleep:0,conf:0,bomb:0,venom:0}),k.up=Math.min(3,(k.up||0)+1),i.push({...m,t:"cheer",to:b,bomb:zt,heal:[[b,Re,k.hp]]})}if(u.para&&re(t)<.25)return i.push({...m,t:"para"});let p=Dr(u)[f.m];if(u.conf>0&&(u.conf--,re(t)<.34)){let b=u.max*.12;return o(h,b),i.push({...m,t:"conf",hurt:[[h,Math.round(b),u.hp]]})}let g={...m,t:"move",m:f.m,name:p.name,type:p.type};p.stars&&(Object.assign(g,{ultimate:p.group,stars:p.stars,complete:p.count===3}),u.form={ultimate:g.ultimate,stars:g.stars,complete:g.complete,turns:3}),i.push(g);let{fx:w}=p;if(!p.pow){if(g.fx=w,w==="up"&&(u.up=Math.min(3,(u.up||0)+2)),w==="mark"&&(t.mark=2),w==="shield"&&(t.shield=2,t.shieldStars=Math.max(t.shieldStars||0,u.form?.stars||0)),w==="cheer")for(let b of U(t))n[b].up=Math.min(3,(n[b].up||0)+1);w==="heal"&&(g.heal=U(t).map(b=>[b,a(b,n[b].max*(.22+(u.form?.stars||0)*.015)),n[b].hp]));return}if(re(t)*100>=p.acc)return void(g.miss=1);let I=wa(p.type,e.type),S=t.mark>0||re(t)<(w==="first"?.3:.08),y=u.atk*p.pow/50*I*(1+.25*(u.up||0))*(S?1.5:1)*(.92+re(t)*.16);u.burn&&p.kind==="phys"&&(y*=.7),t.soft&&(y*=1.25),u.perk==="bless"&&f.m===1&&(y*=1.3);let T=s(Math.max(1,y),p.ceiling);u.dealt=(u.dealt||0)+T,Object.assign(g,{dmg:T,left:t.hp}),I!==1&&(g.eff=I),I>1&&(u.weak=(u.weak||0)+1),S&&(g.crit=1),w==="soften"&&(t.soft=3),w==="slow"&&(t.slow=3),w==="burn"&&(t.burn=4),w==="drain"&&(g.heal=[[h,a(h,u.max*.18),u.hp]]),w&&w!=="first"&&(g.fx=w)}function d(h){let u=_h(t,h),f={who:"b",t:"move",name:u.name,type:u.type,all:+(u.to==="all")};if(i.push(f),t.slow&&re(t)<.25)return void(f.t="slow");let m=u.to==="all"?U(t):n[h.to]?.hp>0?[h.to]:U(t).slice(0,1);if(u.fx==="doom"){if(t.from-t.hp>=t.doom)return void(f.t="saved");f.hurt=m.map(g=>{let w=Math.ceil(n[g].max*(Yt(t)?.6:.9));return o(g,w),[g,w,n[g].hp]});return}let p=0;if(f.hurt=m.map(g=>{let w=n[g],I=t.power*u.pow/50*wa(u.type,w.type)**.5*(.92+re(t)*.16);u.to==="all"&&t.size>2&&(I*=.85);let S=w.form,y=S&&eh(S),T=w.def*(1+(y?.defense||0)/100);I=Math.max(I*.25,I-T*.9),y&&(I*=1-y.resist/100),t.burn&&u.kind==="phys"&&(I*=.8),I*=(1-(w.guard||0))*(t.shield?.65-.015*(t.shieldStars||0):1)*(w.perk==="veil"?.8:1)*(1-(w.ward||0)/100),I=w.guard===1?0:Math.max(1,Math.round(I)),I&&o(g,I),u.fx==="suck"&&(p+=t.cap*.24*(1-(w.guard||0))/m.length);let b=[g,I,w.hp];return S&&b.push([S.ultimate,S.stars,+S.complete,+!!w.guard]),b}),p){let g=Math.max(0,Math.min(Math.round(p),t.max-t.hp));g&&(t.hp+=g,Object.assign(f,{suck:g,left:t.hp}))}["burn","para","sleep","conf","bomb","venom"].includes(u.fx)&&(f.ail=m.filter(g=>{let w=n[g];return w.hp<=0||w.guard||w[u.fx]||u.fx!=="bomb"&&re(t)>(u.to==="all"?.35:Yt(t)?.45:.75)?!1:(w[u.fx]={burn:3,para:3,sleep:1+Math.floor(re(t)*2),conf:3,bomb:2,venom:3}[u.fx],!0)})),f.ail&&(f.fx=u.fx)}return{mine:c,theirs:d,wound:s,hurt:o}}function Or(t){let{team:e,log:n}=t,{wound:i,hurt:r}=Qn(t);if(t.hp&&U(t).length){if(t.burn>0){let o=i(t.cap*.25);o&&n.push({who:"b",t:"burn",dmg:o,left:t.hp})}for(let o of U(t)){let a=e[o];if(a.burn){let c=Math.round(a.max/14);r(o,c),n.push({who:o,t:"burn",hurt:[[o,c,a.hp]]})}if(a.hp>0&&a.venom){let c=Math.round(a.max/12);r(o,c),n.push({who:o,t:"venom",hurt:[[o,c,a.hp]]})}if(a.hp>0&&a.bomb&&!--a.bomb){let c=U(t).map(l=>{let d=Math.round(e[l].max*(Yt(t)?.35:l===o?.6:.4));return r(l,d),[l,d,e[l].hp]});n.push({who:o,t:"bomb",hurt:c})}for(let c of["burn","para","venom"])a[c]>0&&a[c]--}let s=t.round-sh(t.boss)+1;t.hp&&s>0&&(!Yt(t)||t.boss>=Jt)&&U(t).length&&n.push({who:"b",t:"fury",hurt:U(t).map(o=>{let a=Math.ceil(e[o].max*(t.boss>=Xn?.12:.3)*s);return r(o,a),[o,a,e[o].hp]})});for(let o of["burn","slow","soft","mark","shield"])t[o]>0&&t[o]--;t.shield||delete t.shieldStars}for(let s of Object.values(e))s.form?.turns===0&&delete s.form;if(t.hp?U(t).length||(t.end="down"):t.end="win",t.picks={},t.end){t.stage="over",t.plan=[];return}for(let s of Object.keys(e)){let o=e[s];o.hp>0||o.rest-- >0||(o.hp=Math.round(o.max*.5),o.rest=0,n.push({who:s,t:"rise",heal:[[s,o.hp,o.hp]]}))}t.round++,t.from=t.hp;for(let s of Object.values(e))s.guard=0;Sa(t)}var ba=(t,e)=>(t.turn?[t.turn]:U(t)).filter(n=>e.includes(n)&&!t.picks[n]);function ka(t,e,{seat:n,uid:i,size:r,live:s,now:o}){let a=()=>{throw Error("STALE")};if(e.do==="open"){t&&t.stage!=="over"&&!(t.stage==="gather"&&o-t.since>32e3)&&a();let l=i==="me"&&e.boss>=Xn&&e.boss<Jt?e.solo:null,d=dh(e.boss,r,String(e.id).slice(0,24),e.seed,l);return d.since=o,d.team[n]=Ta(e.card,i),l?.hp&&(d.team[n].hp=me(l.hp,1,d.team[n].max)),r<2&&Pr(d,o),d}t||a();let c=uh(t);if(e.do==="enter")return(c.stage!=="gather"||c.team[n]||e.id!==c.id)&&a(),c.team[n]=Ta(e.card,i),s.every(l=>c.team[l])&&Pr(c,o),c;if(e.do==="begin")return(c.stage!=="gather"||!c.team[n]||o-c.since<6e3||Object.keys(c.team).length<2)&&a(),Pr(c,o),c;if((c.stage!=="fight"||c.team[n]?.uid!==i||e.round!==c.round)&&a(),!c.turn&&Object.keys(c.team).length>1&&(c.picks={},c.from=c.hp,c.beat??=0,xr(c,U(c)[0],o)),e.do==="pick"){let{m:l,t:d}=e,h=c.team[n];if((h.hp<=0||c.picks[n]||c.turn&&c.turn!==n)&&a(),h.idle=0,l==="guard")c.picks[n]={m:l};else if(Lr.includes(l))if((c.ban||(h.used||0)>=lh(c))&&a(),l==="potion"&&d!=null){let u=String(d);(!U(c).includes(u)||c.team[u].hp>=c.team[u].max)&&a(),c.picks[n]={m:l,t:u}}else c.picks[n]={m:l};else if(l==="cheer")c.team[d]||a(),c.picks[n]={m:l,t:String(d)};else{let u=Dr(h)[l];(!Number.isInteger(l)||!u)&&a(),c.picks[n]={m:l}}}else{if(e.do==="hurry")return c.turn?((e.turn!==c.turn||o<c.due&&s.includes(c.turn))&&a(),c.team[c.turn].idle=1,c.picks[c.turn]={m:"guard",away:1},Ia(c,s,o),c.since=o,c):((o-c.since<32e3&&ba(c,s).length||c.picks[n]===void 0&&c.team[n].hp>0)&&a(),Ea(c,Object.keys(c.picks)),c.since=o,c);a()}return c.turn?(Ia(c,s,o),c.since=o):ba(c,s).length||(Ea(c,s),c.since=o),c}function Ta(t,e){let n=fh({...t,uid:e});return{...n,up:n.perk==="ready"?1:0,hp:n.max}}var Aa=t=>({boss:t.boss,stage:t.stage,round:t.round,hp:t.hp,max:t.max,data:JSON.stringify(t)});function Ra(t){if(!t?.data)return null;try{let e=JSON.parse(t.data);return Ie[e.boss]&&e.hp>=0?e:null}catch{return null}}/**
 * @license
 * Copyright 2025 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */var Na=()=>{};/**
 * @license
 * Copyright 2017 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */var Fr={NODE_CLIENT:!1,NODE_ADMIN:!1,SDK_VERSION:"${JSCORE_VERSION}"};/**
 * @license
 * Copyright 2017 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */var _=function(t,e){if(!t)throw nt(e)},nt=function(t){return new Error("Firebase Database ("+Fr.SDK_VERSION+") INTERNAL ASSERT FAILED: "+t)};/**
 * @license
 * Copyright 2017 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */var Da=function(t){let e=[],n=0;for(let i=0;i<t.length;i++){let r=t.charCodeAt(i);r<128?e[n++]=r:r<2048?(e[n++]=r>>6|192,e[n++]=r&63|128):(r&64512)===55296&&i+1<t.length&&(t.charCodeAt(i+1)&64512)===56320?(r=65536+((r&1023)<<10)+(t.charCodeAt(++i)&1023),e[n++]=r>>18|240,e[n++]=r>>12&63|128,e[n++]=r>>6&63|128,e[n++]=r&63|128):(e[n++]=r>>12|224,e[n++]=r>>6&63|128,e[n++]=r&63|128)}return e},gh=function(t){let e=[],n=0,i=0;for(;n<t.length;){let r=t[n++];if(r<128)e[i++]=String.fromCharCode(r);else if(r>191&&r<224){let s=t[n++];e[i++]=String.fromCharCode((r&31)<<6|s&63)}else if(r>239&&r<365){let s=t[n++],o=t[n++],a=t[n++],c=((r&7)<<18|(s&63)<<12|(o&63)<<6|a&63)-65536;e[i++]=String.fromCharCode(55296+(c>>10)),e[i++]=String.fromCharCode(56320+(c&1023))}else{let s=t[n++],o=t[n++];e[i++]=String.fromCharCode((r&15)<<12|(s&63)<<6|o&63)}}return e.join("")},ei={byteToCharMap_:null,charToByteMap_:null,byteToCharMapWebSafe_:null,charToByteMapWebSafe_:null,ENCODED_VALS_BASE:"ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789",get ENCODED_VALS(){return this.ENCODED_VALS_BASE+"+/="},get ENCODED_VALS_WEBSAFE(){return this.ENCODED_VALS_BASE+"-_."},HAS_NATIVE_SUPPORT:typeof atob=="function",encodeByteArray(t,e){if(!Array.isArray(t))throw Error("encodeByteArray takes an array as a parameter");this.init_();let n=e?this.byteToCharMapWebSafe_:this.byteToCharMap_,i=[];for(let r=0;r<t.length;r+=3){let s=t[r],o=r+1<t.length,a=o?t[r+1]:0,c=r+2<t.length,l=c?t[r+2]:0,d=s>>2,h=(s&3)<<4|a>>4,u=(a&15)<<2|l>>6,f=l&63;c||(f=64,o||(u=64)),i.push(n[d],n[h],n[u],n[f])}return i.join("")},encodeString(t,e){return this.HAS_NATIVE_SUPPORT&&!e?btoa(t):this.encodeByteArray(Da(t),e)},decodeString(t,e){return this.HAS_NATIVE_SUPPORT&&!e?atob(t):gh(this.decodeStringToByteArray(t,e))},decodeStringToByteArray(t,e){this.init_();let n=e?this.charToByteMapWebSafe_:this.charToByteMap_,i=[];for(let r=0;r<t.length;){let s=n[t.charAt(r++)],a=r<t.length?n[t.charAt(r)]:0;++r;let l=r<t.length?n[t.charAt(r)]:64;++r;let h=r<t.length?n[t.charAt(r)]:64;if(++r,s==null||a==null||l==null||h==null)throw new Ur;let u=s<<2|a>>4;if(i.push(u),l!==64){let f=a<<4&240|l>>2;if(i.push(f),h!==64){let m=l<<6&192|h;i.push(m)}}}return i},init_(){if(!this.byteToCharMap_){this.byteToCharMap_={},this.charToByteMap_={},this.byteToCharMapWebSafe_={},this.charToByteMapWebSafe_={};for(let t=0;t<this.ENCODED_VALS.length;t++)this.byteToCharMap_[t]=this.ENCODED_VALS.charAt(t),this.charToByteMap_[this.byteToCharMap_[t]]=t,this.byteToCharMapWebSafe_[t]=this.ENCODED_VALS_WEBSAFE.charAt(t),this.charToByteMapWebSafe_[this.byteToCharMapWebSafe_[t]]=t,t>=this.ENCODED_VALS_BASE.length&&(this.charToByteMap_[this.ENCODED_VALS_WEBSAFE.charAt(t)]=t,this.charToByteMapWebSafe_[this.ENCODED_VALS.charAt(t)]=t)}}},Ur=class extends Error{constructor(){super(...arguments),this.name="DecodeBase64StringError"}},Vr=function(t){let e=Da(t);return ei.encodeByteArray(e,!0)},Xt=function(t){return Vr(t).replace(/\./g,"")},Ct=function(t){try{return ei.decodeString(t,!0)}catch(e){console.error("base64Decode failed: ",e)}return null};/**
 * @license
 * Copyright 2017 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */function La(t){return xa(void 0,t)}function xa(t,e){if(!(e instanceof Object))return e;switch(e.constructor){case Date:let n=e;return new Date(n.getTime());case Object:t===void 0&&(t={});break;case Array:t=[];break;default:return e}for(let n in e)!e.hasOwnProperty(n)||!yh(n)||(t[n]=xa(t[n],e[n]));return t}function yh(t){return t!=="__proto__"}/**
 * @license
 * Copyright 2022 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */function vh(){if(typeof self<"u")return self;if(typeof window<"u")return window;if(typeof global<"u")return global;throw new Error("Unable to locate global object.")}/**
 * @license
 * Copyright 2022 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */var wh=()=>vh().__FIREBASE_DEFAULTS__,Eh=()=>{if(typeof process>"u"||typeof process.env>"u")return;let t=process.env.__FIREBASE_DEFAULTS__;if(t)return JSON.parse(t)},Ih=()=>{if(typeof document>"u")return;let t;try{t=document.cookie.match(/__FIREBASE_DEFAULTS__=([^;]+)/)}catch{return}let e=t&&Ct(t[1]);return e&&JSON.parse(e)},jr=()=>{try{return Na()||wh()||Eh()||Ih()}catch(t){console.info(`Unable to get __FIREBASE_DEFAULTS__ due to: ${t}`);return}},Hr=t=>{var e,n;return(n=(e=jr())===null||e===void 0?void 0:e.emulatorHosts)===null||n===void 0?void 0:n[t]},Ma=t=>{let e=Hr(t);if(!e)return;let n=e.lastIndexOf(":");if(n<=0||n+1===e.length)throw new Error(`Invalid host ${e} with no separate hostname and port!`);let i=parseInt(e.substring(n+1),10);return e[0]==="["?[e.substring(1,n-1),i]:[e.substring(0,n),i]},Br=()=>{var t;return(t=jr())===null||t===void 0?void 0:t.config},Gr=t=>{var e;return(e=jr())===null||e===void 0?void 0:e[`_${t}`]};/**
 * @license
 * Copyright 2017 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */var Z=class{constructor(){this.reject=()=>{},this.resolve=()=>{},this.promise=new Promise((e,n)=>{this.resolve=e,this.reject=n})}wrapCallback(e){return(n,i)=>{n?this.reject(n):this.resolve(i),typeof e=="function"&&(this.promise.catch(()=>{}),e.length===1?e(n):e(n,i))}}};/**
 * @license
 * Copyright 2025 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */function Ue(t){try{return(t.startsWith("http://")||t.startsWith("https://")?new URL(t).hostname:t).endsWith(".cloudworkstations.dev")}catch{return!1}}async function ti(t){return(await fetch(t,{credentials:"include"})).ok}/**
 * @license
 * Copyright 2021 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */function Fa(t,e){if(t.uid)throw new Error('The "uid" field is no longer supported by mockUserToken. Please use "sub" instead for Firebase Auth User ID.');let n={alg:"none",type:"JWT"},i=e||"demo-project",r=t.iat||0,s=t.sub||t.user_id;if(!s)throw new Error("mockUserToken must contain 'sub' or 'user_id' field!");let o=Object.assign({iss:`https://securetoken.google.com/${i}`,aud:i,iat:r,exp:r+3600,auth_time:r,sub:s,user_id:s,firebase:{sign_in_provider:"custom",identities:{}}},t);return[Xt(JSON.stringify(n)),Xt(JSON.stringify(o)),""].join(".")}var Qt={};function bh(){let t={prod:[],emulator:[]};for(let e of Object.keys(Qt))Qt[e]?t.emulator.push(e):t.prod.push(e);return t}function Th(t){let e=document.getElementById(t),n=!1;return e||(e=document.createElement("div"),e.setAttribute("id",t),n=!0),{created:n,element:e}}var Pa=!1;function ni(t,e){if(typeof window>"u"||typeof document>"u"||!Ue(window.location.host)||Qt[t]===e||Qt[t]||Pa)return;Qt[t]=e;function n(u){return`__firebase__banner__${u}`}let i="__firebase__banner",s=bh().prod.length>0;function o(){let u=document.getElementById(i);u&&u.remove()}function a(u){u.style.display="flex",u.style.background="#7faaf0",u.style.position="fixed",u.style.bottom="5px",u.style.left="5px",u.style.padding=".5em",u.style.borderRadius="5px",u.style.alignItems="center"}function c(u,f){u.setAttribute("width","24"),u.setAttribute("id",f),u.setAttribute("height","24"),u.setAttribute("viewBox","0 0 24 24"),u.setAttribute("fill","none"),u.style.marginLeft="-6px"}function l(){let u=document.createElement("span");return u.style.cursor="pointer",u.style.marginLeft="16px",u.style.fontSize="24px",u.innerHTML=" &times;",u.onclick=()=>{Pa=!0,o()},u}function d(u,f){u.setAttribute("id",f),u.innerText="Learn more",u.href="https://firebase.google.com/docs/studio/preview-apps#preview-backend",u.setAttribute("target","__blank"),u.style.paddingLeft="5px",u.style.textDecoration="underline"}function h(){let u=Th(i),f=n("text"),m=document.getElementById(f)||document.createElement("span"),p=n("learnmore"),g=document.getElementById(p)||document.createElement("a"),w=n("preprendIcon"),I=document.getElementById(w)||document.createElementNS("http://www.w3.org/2000/svg","svg");if(u.created){let S=u.element;a(S),d(g,p);let y=l();c(I,w),S.append(I,m,g,y),document.body.appendChild(S)}s?(m.innerText="Preview backend disconnected.",I.innerHTML=`<g clip-path="url(#clip0_6013_33858)">
<path d="M4.8 17.6L12 5.6L19.2 17.6H4.8ZM6.91667 16.4H17.0833L12 7.93333L6.91667 16.4ZM12 15.6C12.1667 15.6 12.3056 15.5444 12.4167 15.4333C12.5389 15.3111 12.6 15.1667 12.6 15C12.6 14.8333 12.5389 14.6944 12.4167 14.5833C12.3056 14.4611 12.1667 14.4 12 14.4C11.8333 14.4 11.6889 14.4611 11.5667 14.5833C11.4556 14.6944 11.4 14.8333 11.4 15C11.4 15.1667 11.4556 15.3111 11.5667 15.4333C11.6889 15.5444 11.8333 15.6 12 15.6ZM11.4 13.6H12.6V10.4H11.4V13.6Z" fill="#212121"/>
</g>
<defs>
<clipPath id="clip0_6013_33858">
<rect width="24" height="24" fill="white"/>
</clipPath>
</defs>`):(I.innerHTML=`<g clip-path="url(#clip0_6083_34804)">
<path d="M11.4 15.2H12.6V11.2H11.4V15.2ZM12 10C12.1667 10 12.3056 9.94444 12.4167 9.83333C12.5389 9.71111 12.6 9.56667 12.6 9.4C12.6 9.23333 12.5389 9.09444 12.4167 8.98333C12.3056 8.86111 12.1667 8.8 12 8.8C11.8333 8.8 11.6889 8.86111 11.5667 8.98333C11.4556 9.09444 11.4 9.23333 11.4 9.4C11.4 9.56667 11.4556 9.71111 11.5667 9.83333C11.6889 9.94444 11.8333 10 12 10ZM12 18.4C11.1222 18.4 10.2944 18.2333 9.51667 17.9C8.73889 17.5667 8.05556 17.1111 7.46667 16.5333C6.88889 15.9444 6.43333 15.2611 6.1 14.4833C5.76667 13.7056 5.6 12.8778 5.6 12C5.6 11.1111 5.76667 10.2833 6.1 9.51667C6.43333 8.73889 6.88889 8.06111 7.46667 7.48333C8.05556 6.89444 8.73889 6.43333 9.51667 6.1C10.2944 5.76667 11.1222 5.6 12 5.6C12.8889 5.6 13.7167 5.76667 14.4833 6.1C15.2611 6.43333 15.9389 6.89444 16.5167 7.48333C17.1056 8.06111 17.5667 8.73889 17.9 9.51667C18.2333 10.2833 18.4 11.1111 18.4 12C18.4 12.8778 18.2333 13.7056 17.9 14.4833C17.5667 15.2611 17.1056 15.9444 16.5167 16.5333C15.9389 17.1111 15.2611 17.5667 14.4833 17.9C13.7167 18.2333 12.8889 18.4 12 18.4ZM12 17.2C13.4444 17.2 14.6722 16.6944 15.6833 15.6833C16.6944 14.6722 17.2 13.4444 17.2 12C17.2 10.5556 16.6944 9.32778 15.6833 8.31667C14.6722 7.30555 13.4444 6.8 12 6.8C10.5556 6.8 9.32778 7.30555 8.31667 8.31667C7.30556 9.32778 6.8 10.5556 6.8 12C6.8 13.4444 7.30556 14.6722 8.31667 15.6833C9.32778 16.6944 10.5556 17.2 12 17.2Z" fill="#212121"/>
</g>
<defs>
<clipPath id="clip0_6083_34804">
<rect width="24" height="24" fill="white"/>
</clipPath>
</defs>`,m.innerText="Preview backend running in this workspace."),m.setAttribute("id",f)}document.readyState==="loading"?window.addEventListener("DOMContentLoaded",h):h()}/**
 * @license
 * Copyright 2017 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */function J(){return typeof navigator<"u"&&typeof navigator.userAgent=="string"?navigator.userAgent:""}function Zt(){return typeof window<"u"&&!!(window.cordova||window.phonegap||window.PhoneGap)&&/ios|iphone|ipod|ipad|android|blackberry|iemobile/i.test(J())}function Ua(){return typeof navigator<"u"&&navigator.userAgent==="Cloudflare-Workers"}function Wa(){let t=typeof chrome=="object"?chrome.runtime:typeof browser=="object"?browser.runtime:void 0;return typeof t=="object"&&t.id!==void 0}function ii(){return typeof navigator=="object"&&navigator.product==="ReactNative"}function Va(){let t=J();return t.indexOf("MSIE ")>=0||t.indexOf("Trident/")>=0}function be(){return Fr.NODE_CLIENT===!0||Fr.NODE_ADMIN===!0}function ja(){try{return typeof indexedDB=="object"}catch{return!1}}function Ha(){return new Promise((t,e)=>{try{let n=!0,i="validate-browser-context-for-indexeddb-analytics-module",r=self.indexedDB.open(i);r.onsuccess=()=>{r.result.close(),n||self.indexedDB.deleteDatabase(i),t(!0)},r.onupgradeneeded=()=>{n=!1},r.onerror=()=>{var s;e(((s=r.error)===null||s===void 0?void 0:s.message)||"")}}catch(n){e(n)}})}/**
 * @license
 * Copyright 2017 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */var Ch="FirebaseError",_e=class t extends Error{constructor(e,n,i){super(n),this.code=e,this.customData=i,this.name=Ch,Object.setPrototypeOf(this,t.prototype),Error.captureStackTrace&&Error.captureStackTrace(this,Ne.prototype.create)}},Ne=class{constructor(e,n,i){this.service=e,this.serviceName=n,this.errors=i}create(e,...n){let i=n[0]||{},r=`${this.service}/${e}`,s=this.errors[e],o=s?Sh(s,i):"Error",a=`${this.serviceName}: ${o} (${r}).`;return new _e(r,a,i)}};function Sh(t,e){return t.replace(kh,(n,i)=>{let r=e[i];return r!=null?String(r):`<${i}?>`})}var kh=/\{\$([^}]+)}/g;/**
 * @license
 * Copyright 2017 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */function St(t){return JSON.parse(t)}function q(t){return JSON.stringify(t)}/**
 * @license
 * Copyright 2017 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */var Ba=function(t){let e={},n={},i={},r="";try{let s=t.split(".");e=St(Ct(s[0])||""),n=St(Ct(s[1])||""),r=s[2],i=n.d||{},delete n.d}catch{}return{header:e,claims:n,data:i,signature:r}};var Ga=function(t){let e=Ba(t),n=e.claims;return!!n&&typeof n=="object"&&n.hasOwnProperty("iat")},qa=function(t){let e=Ba(t).claims;return typeof e=="object"&&e.admin===!0};/**
 * @license
 * Copyright 2017 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */function le(t,e){return Object.prototype.hasOwnProperty.call(t,e)}function We(t,e){if(Object.prototype.hasOwnProperty.call(t,e))return t[e]}function kt(t){for(let e in t)if(Object.prototype.hasOwnProperty.call(t,e))return!1;return!0}function en(t,e,n){let i={};for(let r in t)Object.prototype.hasOwnProperty.call(t,r)&&(i[r]=e.call(n,t[r],r,t));return i}function Te(t,e){if(t===e)return!0;let n=Object.keys(t),i=Object.keys(e);for(let r of n){if(!i.includes(r))return!1;let s=t[r],o=e[r];if(Oa(s)&&Oa(o)){if(!Te(s,o))return!1}else if(s!==o)return!1}for(let r of i)if(!n.includes(r))return!1;return!0}function Oa(t){return t!==null&&typeof t=="object"}/**
 * @license
 * Copyright 2022 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 *//**
 * @license
 * Copyright 2017 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */function Ve(t){let e=[];for(let[n,i]of Object.entries(t))Array.isArray(i)?i.forEach(r=>{e.push(encodeURIComponent(n)+"="+encodeURIComponent(r))}):e.push(encodeURIComponent(n)+"="+encodeURIComponent(i));return e.length?"&"+e.join("&"):""}function At(t){let e={};return t.replace(/^\?/,"").split("&").forEach(i=>{if(i){let[r,s]=i.split("=");e[decodeURIComponent(r)]=decodeURIComponent(s)}}),e}function Rt(t){let e=t.indexOf("?");if(!e)return"";let n=t.indexOf("#",e);return t.substring(e,n>0?n:void 0)}/**
 * @license
 * Copyright 2017 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */var Zn=class{constructor(){this.chain_=[],this.buf_=[],this.W_=[],this.pad_=[],this.inbuf_=0,this.total_=0,this.blockSize=512/8,this.pad_[0]=128;for(let e=1;e<this.blockSize;++e)this.pad_[e]=0;this.reset()}reset(){this.chain_[0]=1732584193,this.chain_[1]=4023233417,this.chain_[2]=2562383102,this.chain_[3]=271733878,this.chain_[4]=3285377520,this.inbuf_=0,this.total_=0}compress_(e,n){n||(n=0);let i=this.W_;if(typeof e=="string")for(let h=0;h<16;h++)i[h]=e.charCodeAt(n)<<24|e.charCodeAt(n+1)<<16|e.charCodeAt(n+2)<<8|e.charCodeAt(n+3),n+=4;else for(let h=0;h<16;h++)i[h]=e[n]<<24|e[n+1]<<16|e[n+2]<<8|e[n+3],n+=4;for(let h=16;h<80;h++){let u=i[h-3]^i[h-8]^i[h-14]^i[h-16];i[h]=(u<<1|u>>>31)&4294967295}let r=this.chain_[0],s=this.chain_[1],o=this.chain_[2],a=this.chain_[3],c=this.chain_[4],l,d;for(let h=0;h<80;h++){h<40?h<20?(l=a^s&(o^a),d=1518500249):(l=s^o^a,d=1859775393):h<60?(l=s&o|a&(s|o),d=2400959708):(l=s^o^a,d=3395469782);let u=(r<<5|r>>>27)+l+c+d+i[h]&4294967295;c=a,a=o,o=(s<<30|s>>>2)&4294967295,s=r,r=u}this.chain_[0]=this.chain_[0]+r&4294967295,this.chain_[1]=this.chain_[1]+s&4294967295,this.chain_[2]=this.chain_[2]+o&4294967295,this.chain_[3]=this.chain_[3]+a&4294967295,this.chain_[4]=this.chain_[4]+c&4294967295}update(e,n){if(e==null)return;n===void 0&&(n=e.length);let i=n-this.blockSize,r=0,s=this.buf_,o=this.inbuf_;for(;r<n;){if(o===0)for(;r<=i;)this.compress_(e,r),r+=this.blockSize;if(typeof e=="string"){for(;r<n;)if(s[o]=e.charCodeAt(r),++o,++r,o===this.blockSize){this.compress_(s),o=0;break}}else for(;r<n;)if(s[o]=e[r],++o,++r,o===this.blockSize){this.compress_(s),o=0;break}}this.inbuf_=o,this.total_+=n}digest(){let e=[],n=this.total_*8;this.inbuf_<56?this.update(this.pad_,56-this.inbuf_):this.update(this.pad_,this.blockSize-(this.inbuf_-56));for(let r=this.blockSize-1;r>=56;r--)this.buf_[r]=n&255,n/=256;this.compress_(this.buf_);let i=0;for(let r=0;r<5;r++)for(let s=24;s>=0;s-=8)e[i]=this.chain_[r]>>s&255,++i;return e}};function $a(t,e){let n=new Wr(t,e);return n.subscribe.bind(n)}var Wr=class{constructor(e,n){this.observers=[],this.unsubscribes=[],this.observerCount=0,this.task=Promise.resolve(),this.finalized=!1,this.onNoObservers=n,this.task.then(()=>{e(this)}).catch(i=>{this.error(i)})}next(e){this.forEachObserver(n=>{n.next(e)})}error(e){this.forEachObserver(n=>{n.error(e)}),this.close(e)}complete(){this.forEachObserver(e=>{e.complete()}),this.close()}subscribe(e,n,i){let r;if(e===void 0&&n===void 0&&i===void 0)throw new Error("Missing Observer.");Ah(e,["next","error","complete"])?r=e:r={next:e,error:n,complete:i},r.next===void 0&&(r.next=Mr),r.error===void 0&&(r.error=Mr),r.complete===void 0&&(r.complete=Mr);let s=this.unsubscribeOne.bind(this,this.observers.length);return this.finalized&&this.task.then(()=>{try{this.finalError?r.error(this.finalError):r.complete()}catch{}}),this.observers.push(r),s}unsubscribeOne(e){this.observers===void 0||this.observers[e]===void 0||(delete this.observers[e],this.observerCount-=1,this.observerCount===0&&this.onNoObservers!==void 0&&this.onNoObservers(this))}forEachObserver(e){if(!this.finalized)for(let n=0;n<this.observers.length;n++)this.sendOne(n,e)}sendOne(e,n){this.task.then(()=>{if(this.observers!==void 0&&this.observers[e]!==void 0)try{n(this.observers[e])}catch(i){typeof console<"u"&&console.error&&console.error(i)}})}close(e){this.finalized||(this.finalized=!0,e!==void 0&&(this.finalError=e),this.task.then(()=>{this.observers=void 0,this.onNoObservers=void 0}))}};function Ah(t,e){if(typeof t!="object"||t===null)return!1;for(let n of e)if(n in t&&typeof t[n]=="function")return!0;return!1}function Mr(){}/**
 * @license
 * Copyright 2017 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */function it(t,e){return`${t} failed: ${e} argument `}/**
 * @license
 * Copyright 2017 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */var za=function(t){let e=[],n=0;for(let i=0;i<t.length;i++){let r=t.charCodeAt(i);if(r>=55296&&r<=56319){let s=r-55296;i++,_(i<t.length,"Surrogate pair missing trail surrogate.");let o=t.charCodeAt(i)-56320;r=65536+(s<<10)+o}r<128?e[n++]=r:r<2048?(e[n++]=r>>6|192,e[n++]=r&63|128):r<65536?(e[n++]=r>>12|224,e[n++]=r>>6&63|128,e[n++]=r&63|128):(e[n++]=r>>18|240,e[n++]=r>>12&63|128,e[n++]=r>>6&63|128,e[n++]=r&63|128)}return e},tn=function(t){let e=0;for(let n=0;n<t.length;n++){let i=t.charCodeAt(n);i<128?e++:i<2048?e+=2:i>=55296&&i<=56319?(e+=4,n++):e+=3}return e};/**
 * @license
 * Copyright 2019 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */var Ig=14400*1e3;/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 *//**
 * @license
 * Copyright 2021 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */function H(t){return t&&t._delegate?t._delegate:t}var ue=class{constructor(e,n,i){this.name=e,this.instanceFactory=n,this.type=i,this.multipleInstances=!1,this.serviceProps={},this.instantiationMode="LAZY",this.onInstanceCreated=null}setInstantiationMode(e){return this.instantiationMode=e,this}setMultipleInstances(e){return this.multipleInstances=e,this}setServiceProps(e){return this.serviceProps=e,this}setInstanceCreatedCallback(e){return this.onInstanceCreated=e,this}};/**
 * @license
 * Copyright 2019 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */var rt="[DEFAULT]";/**
 * @license
 * Copyright 2019 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */var ri=class{constructor(e,n){this.name=e,this.container=n,this.component=null,this.instances=new Map,this.instancesDeferred=new Map,this.instancesOptions=new Map,this.onInitCallbacks=new Map}get(e){let n=this.normalizeInstanceIdentifier(e);if(!this.instancesDeferred.has(n)){let i=new Z;if(this.instancesDeferred.set(n,i),this.isInitialized(n)||this.shouldAutoInitialize())try{let r=this.getOrInitializeService({instanceIdentifier:n});r&&i.resolve(r)}catch{}}return this.instancesDeferred.get(n).promise}getImmediate(e){var n;let i=this.normalizeInstanceIdentifier(e?.identifier),r=(n=e?.optional)!==null&&n!==void 0?n:!1;if(this.isInitialized(i)||this.shouldAutoInitialize())try{return this.getOrInitializeService({instanceIdentifier:i})}catch(s){if(r)return null;throw s}else{if(r)return null;throw Error(`Service ${this.name} is not available`)}}getComponent(){return this.component}setComponent(e){if(e.name!==this.name)throw Error(`Mismatching Component ${e.name} for Provider ${this.name}.`);if(this.component)throw Error(`Component for ${this.name} has already been provided`);if(this.component=e,!!this.shouldAutoInitialize()){if(Nh(e))try{this.getOrInitializeService({instanceIdentifier:rt})}catch{}for(let[n,i]of this.instancesDeferred.entries()){let r=this.normalizeInstanceIdentifier(n);try{let s=this.getOrInitializeService({instanceIdentifier:r});i.resolve(s)}catch{}}}}clearInstance(e=rt){this.instancesDeferred.delete(e),this.instancesOptions.delete(e),this.instances.delete(e)}async delete(){let e=Array.from(this.instances.values());await Promise.all([...e.filter(n=>"INTERNAL"in n).map(n=>n.INTERNAL.delete()),...e.filter(n=>"_delete"in n).map(n=>n._delete())])}isComponentSet(){return this.component!=null}isInitialized(e=rt){return this.instances.has(e)}getOptions(e=rt){return this.instancesOptions.get(e)||{}}initialize(e={}){let{options:n={}}=e,i=this.normalizeInstanceIdentifier(e.instanceIdentifier);if(this.isInitialized(i))throw Error(`${this.name}(${i}) has already been initialized`);if(!this.isComponentSet())throw Error(`Component ${this.name} has not been registered yet`);let r=this.getOrInitializeService({instanceIdentifier:i,options:n});for(let[s,o]of this.instancesDeferred.entries()){let a=this.normalizeInstanceIdentifier(s);i===a&&o.resolve(r)}return r}onInit(e,n){var i;let r=this.normalizeInstanceIdentifier(n),s=(i=this.onInitCallbacks.get(r))!==null&&i!==void 0?i:new Set;s.add(e),this.onInitCallbacks.set(r,s);let o=this.instances.get(r);return o&&e(o,r),()=>{s.delete(e)}}invokeOnInitCallbacks(e,n){let i=this.onInitCallbacks.get(n);if(i)for(let r of i)try{r(e,n)}catch{}}getOrInitializeService({instanceIdentifier:e,options:n={}}){let i=this.instances.get(e);if(!i&&this.component&&(i=this.component.instanceFactory(this.container,{instanceIdentifier:Rh(e),options:n}),this.instances.set(e,i),this.instancesOptions.set(e,n),this.invokeOnInitCallbacks(i,e),this.component.onInstanceCreated))try{this.component.onInstanceCreated(this.container,e,i)}catch{}return i||null}normalizeInstanceIdentifier(e=rt){return this.component?this.component.multipleInstances?e:rt:e}shouldAutoInitialize(){return!!this.component&&this.component.instantiationMode!=="EXPLICIT"}};function Rh(t){return t===rt?void 0:t}function Nh(t){return t.instantiationMode==="EAGER"}/**
 * @license
 * Copyright 2019 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */var nn=class{constructor(e){this.name=e,this.providers=new Map}addComponent(e){let n=this.getProvider(e.name);if(n.isComponentSet())throw new Error(`Component ${e.name} has already been registered with ${this.name}`);n.setComponent(e)}addOrOverwriteComponent(e){this.getProvider(e.name).isComponentSet()&&this.providers.delete(e.name),this.addComponent(e)}getProvider(e){if(this.providers.has(e))return this.providers.get(e);let n=new ri(e,this);return this.providers.set(e,n),n}getProviders(){return Array.from(this.providers.values())}};/**
 * @license
 * Copyright 2017 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */var Ph=[],D;(function(t){t[t.DEBUG=0]="DEBUG",t[t.VERBOSE=1]="VERBOSE",t[t.INFO=2]="INFO",t[t.WARN=3]="WARN",t[t.ERROR=4]="ERROR",t[t.SILENT=5]="SILENT"})(D||(D={}));var Oh={debug:D.DEBUG,verbose:D.VERBOSE,info:D.INFO,warn:D.WARN,error:D.ERROR,silent:D.SILENT},Dh=D.INFO,Lh={[D.DEBUG]:"log",[D.VERBOSE]:"log",[D.INFO]:"info",[D.WARN]:"warn",[D.ERROR]:"error"},xh=(t,e,...n)=>{if(e<t.logLevel)return;let i=new Date().toISOString(),r=Lh[e];if(r)console[r](`[${i}]  ${t.name}:`,...n);else throw new Error(`Attempted to log a message with an invalid logType (value: ${e})`)},je=class{constructor(e){this.name=e,this._logLevel=Dh,this._logHandler=xh,this._userLogHandler=null,Ph.push(this)}get logLevel(){return this._logLevel}set logLevel(e){if(!(e in D))throw new TypeError(`Invalid value "${e}" assigned to \`logLevel\``);this._logLevel=e}setLogLevel(e){this._logLevel=typeof e=="string"?Oh[e]:e}get logHandler(){return this._logHandler}set logHandler(e){if(typeof e!="function")throw new TypeError("Value assigned to `logHandler` must be a function");this._logHandler=e}get userLogHandler(){return this._userLogHandler}set userLogHandler(e){this._userLogHandler=e}debug(...e){this._userLogHandler&&this._userLogHandler(this,D.DEBUG,...e),this._logHandler(this,D.DEBUG,...e)}log(...e){this._userLogHandler&&this._userLogHandler(this,D.VERBOSE,...e),this._logHandler(this,D.VERBOSE,...e)}info(...e){this._userLogHandler&&this._userLogHandler(this,D.INFO,...e),this._logHandler(this,D.INFO,...e)}warn(...e){this._userLogHandler&&this._userLogHandler(this,D.WARN,...e),this._logHandler(this,D.WARN,...e)}error(...e){this._userLogHandler&&this._userLogHandler(this,D.ERROR,...e),this._logHandler(this,D.ERROR,...e)}};var Mh=(t,e)=>e.some(n=>t instanceof n),Ka,Ya;function Fh(){return Ka||(Ka=[IDBDatabase,IDBObjectStore,IDBIndex,IDBCursor,IDBTransaction])}function Uh(){return Ya||(Ya=[IDBCursor.prototype.advance,IDBCursor.prototype.continue,IDBCursor.prototype.continuePrimaryKey])}var Ja=new WeakMap,$r=new WeakMap,Qa=new WeakMap,qr=new WeakMap,Kr=new WeakMap;function Wh(t){let e=new Promise((n,i)=>{let r=()=>{t.removeEventListener("success",s),t.removeEventListener("error",o)},s=()=>{n(Ce(t.result)),r()},o=()=>{i(t.error),r()};t.addEventListener("success",s),t.addEventListener("error",o)});return e.then(n=>{n instanceof IDBCursor&&Ja.set(n,t)}).catch(()=>{}),Kr.set(e,t),e}function Vh(t){if($r.has(t))return;let e=new Promise((n,i)=>{let r=()=>{t.removeEventListener("complete",s),t.removeEventListener("error",o),t.removeEventListener("abort",o)},s=()=>{n(),r()},o=()=>{i(t.error||new DOMException("AbortError","AbortError")),r()};t.addEventListener("complete",s),t.addEventListener("error",o),t.addEventListener("abort",o)});$r.set(t,e)}var zr={get(t,e,n){if(t instanceof IDBTransaction){if(e==="done")return $r.get(t);if(e==="objectStoreNames")return t.objectStoreNames||Qa.get(t);if(e==="store")return n.objectStoreNames[1]?void 0:n.objectStore(n.objectStoreNames[0])}return Ce(t[e])},set(t,e,n){return t[e]=n,!0},has(t,e){return t instanceof IDBTransaction&&(e==="done"||e==="store")?!0:e in t}};function Xa(t){zr=t(zr)}function jh(t){return t===IDBDatabase.prototype.transaction&&!("objectStoreNames"in IDBTransaction.prototype)?function(e,...n){let i=t.call(si(this),e,...n);return Qa.set(i,e.sort?e.sort():[e]),Ce(i)}:Uh().includes(t)?function(...e){return t.apply(si(this),e),Ce(Ja.get(this))}:function(...e){return Ce(t.apply(si(this),e))}}function Hh(t){return typeof t=="function"?jh(t):(t instanceof IDBTransaction&&Vh(t),Mh(t,Fh())?new Proxy(t,zr):t)}function Ce(t){if(t instanceof IDBRequest)return Wh(t);if(qr.has(t))return qr.get(t);let e=Hh(t);return e!==t&&(qr.set(t,e),Kr.set(e,t)),e}var si=t=>Kr.get(t);function ec(t,e,{blocked:n,upgrade:i,blocking:r,terminated:s}={}){let o=indexedDB.open(t,e),a=Ce(o);return i&&o.addEventListener("upgradeneeded",c=>{i(Ce(o.result),c.oldVersion,c.newVersion,Ce(o.transaction),c)}),n&&o.addEventListener("blocked",c=>n(c.oldVersion,c.newVersion,c)),a.then(c=>{s&&c.addEventListener("close",()=>s()),r&&c.addEventListener("versionchange",l=>r(l.oldVersion,l.newVersion,l))}).catch(()=>{}),a}var Bh=["get","getKey","getAll","getAllKeys","count"],Gh=["put","add","delete","clear"],Yr=new Map;function Za(t,e){if(!(t instanceof IDBDatabase&&!(e in t)&&typeof e=="string"))return;if(Yr.get(e))return Yr.get(e);let n=e.replace(/FromIndex$/,""),i=e!==n,r=Gh.includes(n);if(!(n in(i?IDBIndex:IDBObjectStore).prototype)||!(r||Bh.includes(n)))return;let s=async function(o,...a){let c=this.transaction(o,r?"readwrite":"readonly"),l=c.store;return i&&(l=l.index(a.shift())),(await Promise.all([l[n](...a),r&&c.done]))[0]};return Yr.set(e,s),s}Xa(t=>({...t,get:(e,n,i)=>Za(e,n)||t.get(e,n,i),has:(e,n)=>!!Za(e,n)||t.has(e,n)}));/**
 * @license
 * Copyright 2019 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */var Qr=class{constructor(e){this.container=e}getPlatformInfoString(){return this.container.getProviders().map(n=>{if(qh(n)){let i=n.getImmediate();return`${i.library}/${i.version}`}else return null}).filter(n=>n).join(" ")}};function qh(t){let e=t.getComponent();return e?.type==="VERSION"}var Xr="@firebase/app",tc="0.13.2";/**
 * @license
 * Copyright 2019 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */var Pe=new je("@firebase/app"),$h="@firebase/app-compat",zh="@firebase/analytics-compat",Kh="@firebase/analytics",Yh="@firebase/app-check-compat",Jh="@firebase/app-check",Qh="@firebase/auth",Xh="@firebase/auth-compat",Zh="@firebase/database",ed="@firebase/data-connect",td="@firebase/database-compat",nd="@firebase/functions",id="@firebase/functions-compat",rd="@firebase/installations",sd="@firebase/installations-compat",od="@firebase/messaging",ad="@firebase/messaging-compat",cd="@firebase/performance",ld="@firebase/performance-compat",ud="@firebase/remote-config",hd="@firebase/remote-config-compat",dd="@firebase/storage",fd="@firebase/storage-compat",pd="@firebase/firestore",md="@firebase/ai",_d="@firebase/firestore-compat",gd="firebase",yd="11.10.0";/**
 * @license
 * Copyright 2019 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */var Zr="[DEFAULT]",vd={[Xr]:"fire-core",[$h]:"fire-core-compat",[Kh]:"fire-analytics",[zh]:"fire-analytics-compat",[Jh]:"fire-app-check",[Yh]:"fire-app-check-compat",[Qh]:"fire-auth",[Xh]:"fire-auth-compat",[Zh]:"fire-rtdb",[ed]:"fire-data-connect",[td]:"fire-rtdb-compat",[nd]:"fire-fn",[id]:"fire-fn-compat",[rd]:"fire-iid",[sd]:"fire-iid-compat",[od]:"fire-fcm",[ad]:"fire-fcm-compat",[cd]:"fire-perf",[ld]:"fire-perf-compat",[ud]:"fire-rc",[hd]:"fire-rc-compat",[dd]:"fire-gcs",[fd]:"fire-gcs-compat",[pd]:"fire-fst",[_d]:"fire-fst-compat",[md]:"fire-vertex","fire-js":"fire-js",[gd]:"fire-js-all"};/**
 * @license
 * Copyright 2019 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */var oi=new Map,wd=new Map,es=new Map;function nc(t,e){try{t.container.addComponent(e)}catch(n){Pe.debug(`Component ${e.name} failed to register with FirebaseApp ${t.name}`,n)}}function Be(t){let e=t.name;if(es.has(e))return Pe.debug(`There were multiple attempts to register component ${e}.`),!1;es.set(e,t);for(let n of oi.values())nc(n,t);for(let n of wd.values())nc(n,t);return!0}function sn(t,e){let n=t.container.getProvider("heartbeat").getImmediate({optional:!0});return n&&n.triggerHeartbeat(),t.container.getProvider(e)}function se(t){return t==null?!1:t.settings!==void 0}/**
 * @license
 * Copyright 2019 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */var Ed={"no-app":"No Firebase App '{$appName}' has been created - call initializeApp() first","bad-app-name":"Illegal App name: '{$appName}'","duplicate-app":"Firebase App named '{$appName}' already exists with different options or config","app-deleted":"Firebase App named '{$appName}' already deleted","server-app-deleted":"Firebase Server App has been deleted","no-options":"Need to provide options, when not being deployed to hosting via source.","invalid-app-argument":"firebase.{$appName}() takes either no argument or a Firebase App instance.","invalid-log-argument":"First argument to `onLog` must be null or a function.","idb-open":"Error thrown when opening IndexedDB. Original error: {$originalErrorMessage}.","idb-get":"Error thrown when reading from IndexedDB. Original error: {$originalErrorMessage}.","idb-set":"Error thrown when writing to IndexedDB. Original error: {$originalErrorMessage}.","idb-delete":"Error thrown when deleting from IndexedDB. Original error: {$originalErrorMessage}.","finalization-registry-not-supported":"FirebaseServerApp deleteOnDeref field defined but the JS runtime does not support FinalizationRegistry.","invalid-server-app-environment":"FirebaseServerApp is not for use in browser environments."},He=new Ne("app","Firebase",Ed);/**
 * @license
 * Copyright 2019 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */var ts=class{constructor(e,n,i){this._isDeleted=!1,this._options=Object.assign({},e),this._config=Object.assign({},n),this._name=n.name,this._automaticDataCollectionEnabled=n.automaticDataCollectionEnabled,this._container=i,this.container.addComponent(new ue("app",()=>this,"PUBLIC"))}get automaticDataCollectionEnabled(){return this.checkDestroyed(),this._automaticDataCollectionEnabled}set automaticDataCollectionEnabled(e){this.checkDestroyed(),this._automaticDataCollectionEnabled=e}get name(){return this.checkDestroyed(),this._name}get options(){return this.checkDestroyed(),this._options}get config(){return this.checkDestroyed(),this._config}get container(){return this._container}get isDeleted(){return this._isDeleted}set isDeleted(e){this._isDeleted=e}checkDestroyed(){if(this.isDeleted)throw He.create("app-deleted",{appName:this._name})}};/**
 * @license
 * Copyright 2023 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 *//**
 * @license
 * Copyright 2019 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */var Ge=yd;function rs(t,e={}){let n=t;typeof e!="object"&&(e={name:e});let i=Object.assign({name:Zr,automaticDataCollectionEnabled:!0},e),r=i.name;if(typeof r!="string"||!r)throw He.create("bad-app-name",{appName:String(r)});if(n||(n=Br()),!n)throw He.create("no-options");let s=oi.get(r);if(s){if(Te(n,s.options)&&Te(i,s.config))return s;throw He.create("duplicate-app",{appName:r})}let o=new nn(r);for(let c of es.values())o.addComponent(c);let a=new ts(n,i,o);return oi.set(r,a),a}function ai(t=Zr){let e=oi.get(t);if(!e&&t===Zr&&Br())return rs();if(!e)throw He.create("no-app",{appName:t});return e}function ge(t,e,n){var i;let r=(i=vd[t])!==null&&i!==void 0?i:t;n&&(r+=`-${n}`);let s=r.match(/\s|\//),o=e.match(/\s|\//);if(s||o){let a=[`Unable to register library "${r}" with version "${e}":`];s&&a.push(`library name "${r}" contains illegal characters (whitespace or "/")`),s&&o&&a.push("and"),o&&a.push(`version name "${e}" contains illegal characters (whitespace or "/")`),Pe.warn(a.join(" "));return}Be(new ue(`${r}-version`,()=>({library:r,version:e}),"VERSION"))}/**
 * @license
 * Copyright 2021 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */var Id="firebase-heartbeat-database",bd=1,rn="firebase-heartbeat-store",Jr=null;function oc(){return Jr||(Jr=ec(Id,bd,{upgrade:(t,e)=>{switch(e){case 0:try{t.createObjectStore(rn)}catch(n){console.warn(n)}}}}).catch(t=>{throw He.create("idb-open",{originalErrorMessage:t.message})})),Jr}async function Td(t){try{let n=(await oc()).transaction(rn),i=await n.objectStore(rn).get(ac(t));return await n.done,i}catch(e){if(e instanceof _e)Pe.warn(e.message);else{let n=He.create("idb-get",{originalErrorMessage:e?.message});Pe.warn(n.message)}}}async function ic(t,e){try{let i=(await oc()).transaction(rn,"readwrite");await i.objectStore(rn).put(e,ac(t)),await i.done}catch(n){if(n instanceof _e)Pe.warn(n.message);else{let i=He.create("idb-set",{originalErrorMessage:n?.message});Pe.warn(i.message)}}}function ac(t){return`${t.name}!${t.options.appId}`}/**
 * @license
 * Copyright 2021 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */var Cd=1024,Sd=30,ns=class{constructor(e){this.container=e,this._heartbeatsCache=null;let n=this.container.getProvider("app").getImmediate();this._storage=new is(n),this._heartbeatsCachePromise=this._storage.read().then(i=>(this._heartbeatsCache=i,i))}async triggerHeartbeat(){var e,n;try{let r=this.container.getProvider("platform-logger").getImmediate().getPlatformInfoString(),s=rc();if(((e=this._heartbeatsCache)===null||e===void 0?void 0:e.heartbeats)==null&&(this._heartbeatsCache=await this._heartbeatsCachePromise,((n=this._heartbeatsCache)===null||n===void 0?void 0:n.heartbeats)==null)||this._heartbeatsCache.lastSentHeartbeatDate===s||this._heartbeatsCache.heartbeats.some(o=>o.date===s))return;if(this._heartbeatsCache.heartbeats.push({date:s,agent:r}),this._heartbeatsCache.heartbeats.length>Sd){let o=Ad(this._heartbeatsCache.heartbeats);this._heartbeatsCache.heartbeats.splice(o,1)}return this._storage.overwrite(this._heartbeatsCache)}catch(i){Pe.warn(i)}}async getHeartbeatsHeader(){var e;try{if(this._heartbeatsCache===null&&await this._heartbeatsCachePromise,((e=this._heartbeatsCache)===null||e===void 0?void 0:e.heartbeats)==null||this._heartbeatsCache.heartbeats.length===0)return"";let n=rc(),{heartbeatsToSend:i,unsentEntries:r}=kd(this._heartbeatsCache.heartbeats),s=Xt(JSON.stringify({version:2,heartbeats:i}));return this._heartbeatsCache.lastSentHeartbeatDate=n,r.length>0?(this._heartbeatsCache.heartbeats=r,await this._storage.overwrite(this._heartbeatsCache)):(this._heartbeatsCache.heartbeats=[],this._storage.overwrite(this._heartbeatsCache)),s}catch(n){return Pe.warn(n),""}}};function rc(){return new Date().toISOString().substring(0,10)}function kd(t,e=Cd){let n=[],i=t.slice();for(let r of t){let s=n.find(o=>o.agent===r.agent);if(s){if(s.dates.push(r.date),sc(n)>e){s.dates.pop();break}}else if(n.push({agent:r.agent,dates:[r.date]}),sc(n)>e){n.pop();break}i=i.slice(1)}return{heartbeatsToSend:n,unsentEntries:i}}var is=class{constructor(e){this.app=e,this._canUseIndexedDBPromise=this.runIndexedDBEnvironmentCheck()}async runIndexedDBEnvironmentCheck(){return ja()?Ha().then(()=>!0).catch(()=>!1):!1}async read(){if(await this._canUseIndexedDBPromise){let n=await Td(this.app);return n?.heartbeats?n:{heartbeats:[]}}else return{heartbeats:[]}}async overwrite(e){var n;if(await this._canUseIndexedDBPromise){let r=await this.read();return ic(this.app,{lastSentHeartbeatDate:(n=e.lastSentHeartbeatDate)!==null&&n!==void 0?n:r.lastSentHeartbeatDate,heartbeats:e.heartbeats})}else return}async add(e){var n;if(await this._canUseIndexedDBPromise){let r=await this.read();return ic(this.app,{lastSentHeartbeatDate:(n=e.lastSentHeartbeatDate)!==null&&n!==void 0?n:r.lastSentHeartbeatDate,heartbeats:[...r.heartbeats,...e.heartbeats]})}else return}};function sc(t){return Xt(JSON.stringify({version:2,heartbeats:t})).length}function Ad(t){if(t.length===0)return-1;let e=0,n=t[0].date;for(let i=1;i<t.length;i++)t[i].date<n&&(n=t[i].date,e=i);return e}/**
 * @license
 * Copyright 2019 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */function Rd(t){Be(new ue("platform-logger",e=>new Qr(e),"PRIVATE")),Be(new ue("heartbeat",e=>new ns(e),"PRIVATE")),ge(Xr,tc,t),ge(Xr,tc,"esm2017"),ge("fire-js","")}Rd("");var Nd="firebase",Pd="11.10.0";/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */ge(Nd,Pd,"app");function ci(t,e){var n={};for(var i in t)Object.prototype.hasOwnProperty.call(t,i)&&e.indexOf(i)<0&&(n[i]=t[i]);if(t!=null&&typeof Object.getOwnPropertySymbols=="function")for(var r=0,i=Object.getOwnPropertySymbols(t);r<i.length;r++)e.indexOf(i[r])<0&&Object.prototype.propertyIsEnumerable.call(t,i[r])&&(n[i[r]]=t[i[r]]);return n}/**
 * @license
 * Copyright 2021 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 *//**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */function Sc(){return{"dependent-sdk-initialized-before-auth":"Another Firebase SDK was initialized and is trying to use Auth before Auth is initialized. Please be sure to call `initializeAuth` or `getAuth` before starting any other Firebase SDK."}}var kc=Sc,Ac=new Ne("auth","Firebase",Sc());/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */var mi=new je("@firebase/auth");function Od(t,...e){mi.logLevel<=D.WARN&&mi.warn(`Auth (${Ge}): ${t}`,...e)}function ui(t,...e){mi.logLevel<=D.ERROR&&mi.error(`Auth (${Ge}): ${t}`,...e)}/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */function he(t,...e){throw Rs(t,...e)}function ye(t,...e){return Rs(t,...e)}function As(t,e,n){let i=Object.assign(Object.assign({},kc()),{[e]:n});return new Ne("auth","Firebase",i).create(e,{appName:t.name})}function st(t){return As(t,"operation-not-supported-in-this-environment","Operations that alter the current user are not supported in conjunction with FirebaseServerApp")}function Dd(t,e,n){let i=n;if(!(e instanceof i))throw i.name!==e.constructor.name&&he(t,"argument-error"),As(t,"argument-error",`Type of ${e.constructor.name} does not match expected instance.Did you pass a reference from a different Auth SDK?`)}function Rs(t,...e){if(typeof t!="string"){let n=e[0],i=[...e.slice(1)];return i[0]&&(i[0].appName=t.name),t._errorFactory.create(n,...i)}return Ac.create(t,...e)}function E(t,e,...n){if(!t)throw Rs(e,...n)}function Se(t){let e="INTERNAL ASSERTION FAILED: "+t;throw ui(e),new Error(e)}function De(t,e){t||Se(e)}/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */function us(){var t;return typeof self<"u"&&((t=self.location)===null||t===void 0?void 0:t.href)||""}function Ld(){return cc()==="http:"||cc()==="https:"}function cc(){var t;return typeof self<"u"&&((t=self.location)===null||t===void 0?void 0:t.protocol)||null}/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */function xd(){return typeof navigator<"u"&&navigator&&"onLine"in navigator&&typeof navigator.onLine=="boolean"&&(Ld()||Wa()||"connection"in navigator)?navigator.onLine:!0}function Md(){if(typeof navigator>"u")return null;let t=navigator;return t.languages&&t.languages[0]||t.language||null}/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */var ot=class{constructor(e,n){this.shortDelay=e,this.longDelay=n,De(n>e,"Short delay should be less than long delay!"),this.isMobile=Zt()||ii()}get(){return xd()?this.isMobile?this.longDelay:this.shortDelay:Math.min(5e3,this.shortDelay)}};/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */function Ns(t,e){De(t.emulator,"Emulator should always be set here");let{url:n}=t.emulator;return e?`${n}${e.startsWith("/")?e.slice(1):e}`:n}/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */var _i=class{static initialize(e,n,i){this.fetchImpl=e,n&&(this.headersImpl=n),i&&(this.responseImpl=i)}static fetch(){if(this.fetchImpl)return this.fetchImpl;if(typeof self<"u"&&"fetch"in self)return self.fetch;if(typeof globalThis<"u"&&globalThis.fetch)return globalThis.fetch;if(typeof fetch<"u")return fetch;Se("Could not find fetch implementation, make sure you call FetchProvider.initialize() with an appropriate polyfill")}static headers(){if(this.headersImpl)return this.headersImpl;if(typeof self<"u"&&"Headers"in self)return self.Headers;if(typeof globalThis<"u"&&globalThis.Headers)return globalThis.Headers;if(typeof Headers<"u")return Headers;Se("Could not find Headers implementation, make sure you call FetchProvider.initialize() with an appropriate polyfill")}static response(){if(this.responseImpl)return this.responseImpl;if(typeof self<"u"&&"Response"in self)return self.Response;if(typeof globalThis<"u"&&globalThis.Response)return globalThis.Response;if(typeof Response<"u")return Response;Se("Could not find Response implementation, make sure you call FetchProvider.initialize() with an appropriate polyfill")}};/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */var Fd={CREDENTIAL_MISMATCH:"custom-token-mismatch",MISSING_CUSTOM_TOKEN:"internal-error",INVALID_IDENTIFIER:"invalid-email",MISSING_CONTINUE_URI:"internal-error",INVALID_PASSWORD:"wrong-password",MISSING_PASSWORD:"missing-password",INVALID_LOGIN_CREDENTIALS:"invalid-credential",EMAIL_EXISTS:"email-already-in-use",PASSWORD_LOGIN_DISABLED:"operation-not-allowed",INVALID_IDP_RESPONSE:"invalid-credential",INVALID_PENDING_TOKEN:"invalid-credential",FEDERATED_USER_ID_ALREADY_LINKED:"credential-already-in-use",MISSING_REQ_TYPE:"internal-error",EMAIL_NOT_FOUND:"user-not-found",RESET_PASSWORD_EXCEED_LIMIT:"too-many-requests",EXPIRED_OOB_CODE:"expired-action-code",INVALID_OOB_CODE:"invalid-action-code",MISSING_OOB_CODE:"internal-error",CREDENTIAL_TOO_OLD_LOGIN_AGAIN:"requires-recent-login",INVALID_ID_TOKEN:"invalid-user-token",TOKEN_EXPIRED:"user-token-expired",USER_NOT_FOUND:"user-token-expired",TOO_MANY_ATTEMPTS_TRY_LATER:"too-many-requests",PASSWORD_DOES_NOT_MEET_REQUIREMENTS:"password-does-not-meet-requirements",INVALID_CODE:"invalid-verification-code",INVALID_SESSION_INFO:"invalid-verification-id",INVALID_TEMPORARY_PROOF:"invalid-credential",MISSING_SESSION_INFO:"missing-verification-id",SESSION_EXPIRED:"code-expired",MISSING_ANDROID_PACKAGE_NAME:"missing-android-pkg-name",UNAUTHORIZED_DOMAIN:"unauthorized-continue-uri",INVALID_OAUTH_CLIENT_ID:"invalid-oauth-client-id",ADMIN_ONLY_OPERATION:"admin-restricted-operation",INVALID_MFA_PENDING_CREDENTIAL:"invalid-multi-factor-session",MFA_ENROLLMENT_NOT_FOUND:"multi-factor-info-not-found",MISSING_MFA_ENROLLMENT_ID:"missing-multi-factor-info",MISSING_MFA_PENDING_CREDENTIAL:"missing-multi-factor-session",SECOND_FACTOR_EXISTS:"second-factor-already-in-use",SECOND_FACTOR_LIMIT_EXCEEDED:"maximum-second-factor-count-exceeded",BLOCKING_FUNCTION_ERROR_RESPONSE:"internal-error",RECAPTCHA_NOT_ENABLED:"recaptcha-not-enabled",MISSING_RECAPTCHA_TOKEN:"missing-recaptcha-token",INVALID_RECAPTCHA_TOKEN:"invalid-recaptcha-token",INVALID_RECAPTCHA_ACTION:"invalid-recaptcha-action",MISSING_CLIENT_TYPE:"missing-client-type",MISSING_RECAPTCHA_VERSION:"missing-recaptcha-version",INVALID_RECAPTCHA_VERSION:"invalid-recaptcha-version",INVALID_REQ_TYPE:"invalid-req-type"};/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */var Ud=["/v1/accounts:signInWithCustomToken","/v1/accounts:signInWithEmailLink","/v1/accounts:signInWithIdp","/v1/accounts:signInWithPassword","/v1/accounts:signInWithPhoneNumber","/v1/token"],Wd=new ot(3e4,6e4);function z(t,e){return t.tenantId&&!e.tenantId?Object.assign(Object.assign({},e),{tenantId:t.tenantId}):e}async function Q(t,e,n,i,r={}){return Rc(t,r,async()=>{let s={},o={};i&&(e==="GET"?o=i:s={body:JSON.stringify(i)});let a=Ve(Object.assign({key:t.config.apiKey},o)).slice(1),c=await t._getAdditionalHeaders();c["Content-Type"]="application/json",t.languageCode&&(c["X-Firebase-Locale"]=t.languageCode);let l=Object.assign({method:e,headers:c},s);return Ua()||(l.referrerPolicy="no-referrer"),t.emulatorConfig&&Ue(t.emulatorConfig.host)&&(l.credentials="include"),_i.fetch()(await Nc(t,t.config.apiHost,n,a),l)})}async function Rc(t,e,n){t._canInitEmulator=!1;let i=Object.assign(Object.assign({},Fd),e);try{let r=new hs(t),s=await Promise.race([n(),r.promise]);r.clearNetworkTimeout();let o=await s.json();if("needConfirmation"in o)throw an(t,"account-exists-with-different-credential",o);if(s.ok&&!("errorMessage"in o))return o;{let a=s.ok?o.errorMessage:o.error.message,[c,l]=a.split(" : ");if(c==="FEDERATED_USER_ID_ALREADY_LINKED")throw an(t,"credential-already-in-use",o);if(c==="EMAIL_EXISTS")throw an(t,"email-already-in-use",o);if(c==="USER_DISABLED")throw an(t,"user-disabled",o);let d=i[c]||c.toLowerCase().replace(/[_\s]+/g,"-");if(l)throw As(t,d,l);he(t,d)}}catch(r){if(r instanceof _e)throw r;he(t,"network-request-failed",{message:String(r)})}}async function dt(t,e,n,i,r={}){let s=await Q(t,e,n,i,r);return"mfaPendingCredential"in s&&he(t,"multi-factor-auth-required",{_serverResponse:s}),s}async function Nc(t,e,n,i){let r=`${e}${n}?${i}`,s=t,o=s.config.emulator?Ns(t.config,r):`${t.config.apiScheme}://${r}`;return Ud.includes(n)&&(await s._persistenceManagerAvailable,s._getPersistenceType()==="COOKIE")?s._getPersistence()._getFinalTarget(o).toString():o}function Vd(t){switch(t){case"ENFORCE":return"ENFORCE";case"AUDIT":return"AUDIT";case"OFF":return"OFF";default:return"ENFORCEMENT_STATE_UNSPECIFIED"}}var hs=class{clearNetworkTimeout(){clearTimeout(this.timer)}constructor(e){this.auth=e,this.timer=null,this.promise=new Promise((n,i)=>{this.timer=setTimeout(()=>i(ye(this.auth,"network-request-failed")),Wd.get())})}};function an(t,e,n){let i={appName:t.name};n.email&&(i.email=n.email),n.phoneNumber&&(i.phoneNumber=n.phoneNumber);let r=ye(t,e,i);return r.customData._tokenResponse=n,r}/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */function lc(t){return t!==void 0&&t.enterprise!==void 0}var gi=class{constructor(e){if(this.siteKey="",this.recaptchaEnforcementState=[],e.recaptchaKey===void 0)throw new Error("recaptchaKey undefined");this.siteKey=e.recaptchaKey.split("/")[3],this.recaptchaEnforcementState=e.recaptchaEnforcementState}getProviderEnforcementState(e){if(!this.recaptchaEnforcementState||this.recaptchaEnforcementState.length===0)return null;for(let n of this.recaptchaEnforcementState)if(n.provider&&n.provider===e)return Vd(n.enforcementState);return null}isProviderEnabled(e){return this.getProviderEnforcementState(e)==="ENFORCE"||this.getProviderEnforcementState(e)==="AUDIT"}isAnyProviderEnabled(){return this.isProviderEnabled("EMAIL_PASSWORD_PROVIDER")||this.isProviderEnabled("PHONE_PROVIDER")}};/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */async function Pc(t,e){return Q(t,"GET","/v2/recaptchaConfig",z(t,e))}/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */async function jd(t,e){return Q(t,"POST","/v1/accounts:delete",e)}async function yi(t,e){return Q(t,"POST","/v1/accounts:lookup",e)}/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */function cn(t){if(t)try{let e=new Date(Number(t));if(!isNaN(e.getTime()))return e.toUTCString()}catch{}}/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */async function Oc(t,e=!1){let n=H(t),i=await n.getIdToken(e),r=Ps(i);E(r&&r.exp&&r.auth_time&&r.iat,n.auth,"internal-error");let s=typeof r.firebase=="object"?r.firebase:void 0,o=s?.sign_in_provider;return{claims:r,token:i,authTime:cn(ss(r.auth_time)),issuedAtTime:cn(ss(r.iat)),expirationTime:cn(ss(r.exp)),signInProvider:o||null,signInSecondFactor:s?.sign_in_second_factor||null}}function ss(t){return Number(t)*1e3}function Ps(t){let[e,n,i]=t.split(".");if(e===void 0||n===void 0||i===void 0)return ui("JWT malformed, contained fewer than 3 sections"),null;try{let r=Ct(n);return r?JSON.parse(r):(ui("Failed to decode base64 JWT payload"),null)}catch(r){return ui("Caught error parsing JWT payload as JSON",r?.toString()),null}}function uc(t){let e=Ps(t);return E(e,"internal-error"),E(typeof e.exp<"u","internal-error"),E(typeof e.iat<"u","internal-error"),Number(e.exp)-Number(e.iat)}/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */async function dn(t,e,n=!1){if(n)return e;try{return await e}catch(i){throw i instanceof _e&&Hd(i)&&t.auth.currentUser===t&&await t.auth.signOut(),i}}function Hd({code:t}){return t==="auth/user-disabled"||t==="auth/user-token-expired"}/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */var ds=class{constructor(e){this.user=e,this.isRunning=!1,this.timerId=null,this.errorBackoff=3e4}_start(){this.isRunning||(this.isRunning=!0,this.schedule())}_stop(){this.isRunning&&(this.isRunning=!1,this.timerId!==null&&clearTimeout(this.timerId))}getInterval(e){var n;if(e){let i=this.errorBackoff;return this.errorBackoff=Math.min(this.errorBackoff*2,96e4),i}else{this.errorBackoff=3e4;let r=((n=this.user.stsTokenManager.expirationTime)!==null&&n!==void 0?n:0)-Date.now()-3e5;return Math.max(0,r)}}schedule(e=!1){if(!this.isRunning)return;let n=this.getInterval(e);this.timerId=setTimeout(async()=>{await this.iteration()},n)}async iteration(){try{await this.user.getIdToken(!0)}catch(e){e?.code==="auth/network-request-failed"&&this.schedule(!0);return}this.schedule()}};/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */var fn=class{constructor(e,n){this.createdAt=e,this.lastLoginAt=n,this._initializeTime()}_initializeTime(){this.lastSignInTime=cn(this.lastLoginAt),this.creationTime=cn(this.createdAt)}_copy(e){this.createdAt=e.createdAt,this.lastLoginAt=e.lastLoginAt,this._initializeTime()}toJSON(){return{createdAt:this.createdAt,lastLoginAt:this.lastLoginAt}}};/**
 * @license
 * Copyright 2019 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */async function vi(t){var e;let n=t.auth,i=await t.getIdToken(),r=await dn(t,yi(n,{idToken:i}));E(r?.users.length,n,"internal-error");let s=r.users[0];t._notifyReloadListener(s);let o=!((e=s.providerUserInfo)===null||e===void 0)&&e.length?Lc(s.providerUserInfo):[],a=Bd(t.providerData,o),c=t.isAnonymous,l=!(t.email&&s.passwordHash)&&!a?.length,d=c?l:!1,h={uid:s.localId,displayName:s.displayName||null,photoURL:s.photoUrl||null,email:s.email||null,emailVerified:s.emailVerified||!1,phoneNumber:s.phoneNumber||null,tenantId:s.tenantId||null,providerData:a,metadata:new fn(s.createdAt,s.lastLoginAt),isAnonymous:d};Object.assign(t,h)}async function Dc(t){let e=H(t);await vi(e),await e.auth._persistUserIfCurrent(e),e.auth._notifyListenersIfCurrent(e)}function Bd(t,e){return[...t.filter(i=>!e.some(r=>r.providerId===i.providerId)),...e]}function Lc(t){return t.map(e=>{var{providerId:n}=e,i=ci(e,["providerId"]);return{providerId:n,uid:i.rawId||"",displayName:i.displayName||null,email:i.email||null,phoneNumber:i.phoneNumber||null,photoURL:i.photoUrl||null}})}/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */async function Gd(t,e){let n=await Rc(t,{},async()=>{let i=Ve({grant_type:"refresh_token",refresh_token:e}).slice(1),{tokenApiHost:r,apiKey:s}=t.config,o=await Nc(t,r,"/v1/token",`key=${s}`),a=await t._getAdditionalHeaders();a["Content-Type"]="application/x-www-form-urlencoded";let c={method:"POST",headers:a,body:i};return t.emulatorConfig&&Ue(t.emulatorConfig.host)&&(c.credentials="include"),_i.fetch()(o,c)});return{accessToken:n.access_token,expiresIn:n.expires_in,refreshToken:n.refresh_token}}async function qd(t,e){return Q(t,"POST","/v2/accounts:revokeToken",z(t,e))}/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */var ln=class t{constructor(){this.refreshToken=null,this.accessToken=null,this.expirationTime=null}get isExpired(){return!this.expirationTime||Date.now()>this.expirationTime-3e4}updateFromServerResponse(e){E(e.idToken,"internal-error"),E(typeof e.idToken<"u","internal-error"),E(typeof e.refreshToken<"u","internal-error");let n="expiresIn"in e&&typeof e.expiresIn<"u"?Number(e.expiresIn):uc(e.idToken);this.updateTokensAndExpiration(e.idToken,e.refreshToken,n)}updateFromIdToken(e){E(e.length!==0,"internal-error");let n=uc(e);this.updateTokensAndExpiration(e,null,n)}async getToken(e,n=!1){return!n&&this.accessToken&&!this.isExpired?this.accessToken:(E(this.refreshToken,e,"user-token-expired"),this.refreshToken?(await this.refresh(e,this.refreshToken),this.accessToken):null)}clearRefreshToken(){this.refreshToken=null}async refresh(e,n){let{accessToken:i,refreshToken:r,expiresIn:s}=await Gd(e,n);this.updateTokensAndExpiration(i,r,Number(s))}updateTokensAndExpiration(e,n,i){this.refreshToken=n||null,this.accessToken=e||null,this.expirationTime=Date.now()+i*1e3}static fromJSON(e,n){let{refreshToken:i,accessToken:r,expirationTime:s}=n,o=new t;return i&&(E(typeof i=="string","internal-error",{appName:e}),o.refreshToken=i),r&&(E(typeof r=="string","internal-error",{appName:e}),o.accessToken=r),s&&(E(typeof s=="number","internal-error",{appName:e}),o.expirationTime=s),o}toJSON(){return{refreshToken:this.refreshToken,accessToken:this.accessToken,expirationTime:this.expirationTime}}_assign(e){this.accessToken=e.accessToken,this.refreshToken=e.refreshToken,this.expirationTime=e.expirationTime}_clone(){return Object.assign(new t,this.toJSON())}_performRefresh(){return Se("not implemented")}};/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */function qe(t,e){E(typeof t=="string"||typeof t>"u","internal-error",{appName:e})}var $e=class t{constructor(e){var{uid:n,auth:i,stsTokenManager:r}=e,s=ci(e,["uid","auth","stsTokenManager"]);this.providerId="firebase",this.proactiveRefresh=new ds(this),this.reloadUserInfo=null,this.reloadListener=null,this.uid=n,this.auth=i,this.stsTokenManager=r,this.accessToken=r.accessToken,this.displayName=s.displayName||null,this.email=s.email||null,this.emailVerified=s.emailVerified||!1,this.phoneNumber=s.phoneNumber||null,this.photoURL=s.photoURL||null,this.isAnonymous=s.isAnonymous||!1,this.tenantId=s.tenantId||null,this.providerData=s.providerData?[...s.providerData]:[],this.metadata=new fn(s.createdAt||void 0,s.lastLoginAt||void 0)}async getIdToken(e){let n=await dn(this,this.stsTokenManager.getToken(this.auth,e));return E(n,this.auth,"internal-error"),this.accessToken!==n&&(this.accessToken=n,await this.auth._persistUserIfCurrent(this),this.auth._notifyListenersIfCurrent(this)),n}getIdTokenResult(e){return Oc(this,e)}reload(){return Dc(this)}_assign(e){this!==e&&(E(this.uid===e.uid,this.auth,"internal-error"),this.displayName=e.displayName,this.photoURL=e.photoURL,this.email=e.email,this.emailVerified=e.emailVerified,this.phoneNumber=e.phoneNumber,this.isAnonymous=e.isAnonymous,this.tenantId=e.tenantId,this.providerData=e.providerData.map(n=>Object.assign({},n)),this.metadata._copy(e.metadata),this.stsTokenManager._assign(e.stsTokenManager))}_clone(e){let n=new t(Object.assign(Object.assign({},this),{auth:e,stsTokenManager:this.stsTokenManager._clone()}));return n.metadata._copy(this.metadata),n}_onReload(e){E(!this.reloadListener,this.auth,"internal-error"),this.reloadListener=e,this.reloadUserInfo&&(this._notifyReloadListener(this.reloadUserInfo),this.reloadUserInfo=null)}_notifyReloadListener(e){this.reloadListener?this.reloadListener(e):this.reloadUserInfo=e}_startProactiveRefresh(){this.proactiveRefresh._start()}_stopProactiveRefresh(){this.proactiveRefresh._stop()}async _updateTokensIfNecessary(e,n=!1){let i=!1;e.idToken&&e.idToken!==this.stsTokenManager.accessToken&&(this.stsTokenManager.updateFromServerResponse(e),i=!0),n&&await vi(this),await this.auth._persistUserIfCurrent(this),i&&this.auth._notifyListenersIfCurrent(this)}async delete(){if(se(this.auth.app))return Promise.reject(st(this.auth));let e=await this.getIdToken();return await dn(this,jd(this.auth,{idToken:e})),this.stsTokenManager.clearRefreshToken(),this.auth.signOut()}toJSON(){return Object.assign(Object.assign({uid:this.uid,email:this.email||void 0,emailVerified:this.emailVerified,displayName:this.displayName||void 0,isAnonymous:this.isAnonymous,photoURL:this.photoURL||void 0,phoneNumber:this.phoneNumber||void 0,tenantId:this.tenantId||void 0,providerData:this.providerData.map(e=>Object.assign({},e)),stsTokenManager:this.stsTokenManager.toJSON(),_redirectEventId:this._redirectEventId},this.metadata.toJSON()),{apiKey:this.auth.config.apiKey,appName:this.auth.name})}get refreshToken(){return this.stsTokenManager.refreshToken||""}static _fromJSON(e,n){var i,r,s,o,a,c,l,d;let h=(i=n.displayName)!==null&&i!==void 0?i:void 0,u=(r=n.email)!==null&&r!==void 0?r:void 0,f=(s=n.phoneNumber)!==null&&s!==void 0?s:void 0,m=(o=n.photoURL)!==null&&o!==void 0?o:void 0,p=(a=n.tenantId)!==null&&a!==void 0?a:void 0,g=(c=n._redirectEventId)!==null&&c!==void 0?c:void 0,w=(l=n.createdAt)!==null&&l!==void 0?l:void 0,I=(d=n.lastLoginAt)!==null&&d!==void 0?d:void 0,{uid:S,emailVerified:y,isAnonymous:T,providerData:b,stsTokenManager:k}=n;E(S&&k,e,"internal-error");let $=ln.fromJSON(this.name,k);E(typeof S=="string",e,"internal-error"),qe(h,e.name),qe(u,e.name),E(typeof y=="boolean",e,"internal-error"),E(typeof T=="boolean",e,"internal-error"),qe(f,e.name),qe(m,e.name),qe(p,e.name),qe(g,e.name),qe(w,e.name),qe(I,e.name);let Re=new t({uid:S,auth:e,email:u,emailVerified:y,displayName:h,isAnonymous:T,photoURL:m,phoneNumber:f,tenantId:p,stsTokenManager:$,createdAt:w,lastLoginAt:I});return b&&Array.isArray(b)&&(Re.providerData=b.map(zt=>Object.assign({},zt))),g&&(Re._redirectEventId=g),Re}static async _fromIdTokenResponse(e,n,i=!1){let r=new ln;r.updateFromServerResponse(n);let s=new t({uid:n.localId,auth:e,stsTokenManager:r,isAnonymous:i});return await vi(s),s}static async _fromGetAccountInfoResponse(e,n,i){let r=n.users[0];E(r.localId!==void 0,"internal-error");let s=r.providerUserInfo!==void 0?Lc(r.providerUserInfo):[],o=!(r.email&&r.passwordHash)&&!s?.length,a=new ln;a.updateFromIdToken(i);let c=new t({uid:r.localId,auth:e,stsTokenManager:a,isAnonymous:o}),l={uid:r.localId,displayName:r.displayName||null,photoURL:r.photoUrl||null,email:r.email||null,emailVerified:r.emailVerified||!1,phoneNumber:r.phoneNumber||null,tenantId:r.tenantId||null,providerData:s,metadata:new fn(r.createdAt,r.lastLoginAt),isAnonymous:!(r.email&&r.passwordHash)&&!s?.length};return Object.assign(c,l),c}};/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */var hc=new Map;function Oe(t){De(t instanceof Function,"Expected a class definition");let e=hc.get(t);return e?(De(e instanceof t,"Instance stored in cache mismatched with class"),e):(e=new t,hc.set(t,e),e)}/**
 * @license
 * Copyright 2019 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */var wi=class{constructor(){this.type="NONE",this.storage={}}async _isAvailable(){return!0}async _set(e,n){this.storage[e]=n}async _get(e){let n=this.storage[e];return n===void 0?null:n}async _remove(e){delete this.storage[e]}_addListener(e,n){}_removeListener(e,n){}};wi.type="NONE";var fs=wi;/**
 * @license
 * Copyright 2019 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */function hi(t,e,n){return`firebase:${t}:${e}:${n}`}var Ei=class t{constructor(e,n,i){this.persistence=e,this.auth=n,this.userKey=i;let{config:r,name:s}=this.auth;this.fullUserKey=hi(this.userKey,r.apiKey,s),this.fullPersistenceKey=hi("persistence",r.apiKey,s),this.boundEventHandler=n._onStorageEvent.bind(n),this.persistence._addListener(this.fullUserKey,this.boundEventHandler)}setCurrentUser(e){return this.persistence._set(this.fullUserKey,e.toJSON())}async getCurrentUser(){let e=await this.persistence._get(this.fullUserKey);if(!e)return null;if(typeof e=="string"){let n=await yi(this.auth,{idToken:e}).catch(()=>{});return n?$e._fromGetAccountInfoResponse(this.auth,n,e):null}return $e._fromJSON(this.auth,e)}removeCurrentUser(){return this.persistence._remove(this.fullUserKey)}savePersistenceForRedirect(){return this.persistence._set(this.fullPersistenceKey,this.persistence.type)}async setPersistence(e){if(this.persistence===e)return;let n=await this.getCurrentUser();if(await this.removeCurrentUser(),this.persistence=e,n)return this.setCurrentUser(n)}delete(){this.persistence._removeListener(this.fullUserKey,this.boundEventHandler)}static async create(e,n,i="authUser"){if(!n.length)return new t(Oe(fs),e,i);let r=(await Promise.all(n.map(async l=>{if(await l._isAvailable())return l}))).filter(l=>l),s=r[0]||Oe(fs),o=hi(i,e.config.apiKey,e.name),a=null;for(let l of n)try{let d=await l._get(o);if(d){let h;if(typeof d=="string"){let u=await yi(e,{idToken:d}).catch(()=>{});if(!u)break;h=await $e._fromGetAccountInfoResponse(e,u,d)}else h=$e._fromJSON(e,d);l!==s&&(a=h),s=l;break}}catch{}let c=r.filter(l=>l._shouldAllowMigration);return!s._shouldAllowMigration||!c.length?new t(s,e,i):(s=c[0],a&&await s._set(o,a.toJSON()),await Promise.all(n.map(async l=>{if(l!==s)try{await l._remove(o)}catch{}})),new t(s,e,i))}};/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */function dc(t){let e=t.toLowerCase();if(e.includes("opera/")||e.includes("opr/")||e.includes("opios/"))return"Opera";if(Uc(e))return"IEMobile";if(e.includes("msie")||e.includes("trident/"))return"IE";if(e.includes("edge/"))return"Edge";if(xc(e))return"Firefox";if(e.includes("silk/"))return"Silk";if(Vc(e))return"Blackberry";if(jc(e))return"Webos";if(Mc(e))return"Safari";if((e.includes("chrome/")||Fc(e))&&!e.includes("edge/"))return"Chrome";if(Wc(e))return"Android";{let n=/([a-zA-Z\d\.]+)\/[a-zA-Z\d\.]*$/,i=t.match(n);if(i?.length===2)return i[1]}return"Other"}function xc(t=J()){return/firefox\//i.test(t)}function Mc(t=J()){let e=t.toLowerCase();return e.includes("safari/")&&!e.includes("chrome/")&&!e.includes("crios/")&&!e.includes("android")}function Fc(t=J()){return/crios\//i.test(t)}function Uc(t=J()){return/iemobile/i.test(t)}function Wc(t=J()){return/android/i.test(t)}function Vc(t=J()){return/blackberry/i.test(t)}function jc(t=J()){return/webos/i.test(t)}function Os(t=J()){return/iphone|ipad|ipod/i.test(t)||/macintosh/i.test(t)&&/mobile/i.test(t)}function $d(t=J()){var e;return Os(t)&&!!(!((e=window.navigator)===null||e===void 0)&&e.standalone)}function zd(){return Va()&&document.documentMode===10}function Hc(t=J()){return Os(t)||Wc(t)||jc(t)||Vc(t)||/windows phone/i.test(t)||Uc(t)}/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */function Bc(t,e=[]){let n;switch(t){case"Browser":n=dc(J());break;case"Worker":n=`${dc(J())}-${t}`;break;default:n=t}let i=e.length?e.join(","):"FirebaseCore-web";return`${n}/JsCore/${Ge}/${i}`}/**
 * @license
 * Copyright 2022 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */var ps=class{constructor(e){this.auth=e,this.queue=[]}pushCallback(e,n){let i=s=>new Promise((o,a)=>{try{let c=e(s);o(c)}catch(c){a(c)}});i.onAbort=n,this.queue.push(i);let r=this.queue.length-1;return()=>{this.queue[r]=()=>Promise.resolve()}}async runMiddleware(e){if(this.auth.currentUser===e)return;let n=[];try{for(let i of this.queue)await i(e),i.onAbort&&n.push(i.onAbort)}catch(i){n.reverse();for(let r of n)try{r()}catch{}throw this.auth._errorFactory.create("login-blocked",{originalMessage:i?.message})}}};/**
 * @license
 * Copyright 2023 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */async function Kd(t,e={}){return Q(t,"GET","/v2/passwordPolicy",z(t,e))}/**
 * @license
 * Copyright 2023 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */var Yd=6,ms=class{constructor(e){var n,i,r,s;let o=e.customStrengthOptions;this.customStrengthOptions={},this.customStrengthOptions.minPasswordLength=(n=o.minPasswordLength)!==null&&n!==void 0?n:Yd,o.maxPasswordLength&&(this.customStrengthOptions.maxPasswordLength=o.maxPasswordLength),o.containsLowercaseCharacter!==void 0&&(this.customStrengthOptions.containsLowercaseLetter=o.containsLowercaseCharacter),o.containsUppercaseCharacter!==void 0&&(this.customStrengthOptions.containsUppercaseLetter=o.containsUppercaseCharacter),o.containsNumericCharacter!==void 0&&(this.customStrengthOptions.containsNumericCharacter=o.containsNumericCharacter),o.containsNonAlphanumericCharacter!==void 0&&(this.customStrengthOptions.containsNonAlphanumericCharacter=o.containsNonAlphanumericCharacter),this.enforcementState=e.enforcementState,this.enforcementState==="ENFORCEMENT_STATE_UNSPECIFIED"&&(this.enforcementState="OFF"),this.allowedNonAlphanumericCharacters=(r=(i=e.allowedNonAlphanumericCharacters)===null||i===void 0?void 0:i.join(""))!==null&&r!==void 0?r:"",this.forceUpgradeOnSignin=(s=e.forceUpgradeOnSignin)!==null&&s!==void 0?s:!1,this.schemaVersion=e.schemaVersion}validatePassword(e){var n,i,r,s,o,a;let c={isValid:!0,passwordPolicy:this};return this.validatePasswordLengthOptions(e,c),this.validatePasswordCharacterOptions(e,c),c.isValid&&(c.isValid=(n=c.meetsMinPasswordLength)!==null&&n!==void 0?n:!0),c.isValid&&(c.isValid=(i=c.meetsMaxPasswordLength)!==null&&i!==void 0?i:!0),c.isValid&&(c.isValid=(r=c.containsLowercaseLetter)!==null&&r!==void 0?r:!0),c.isValid&&(c.isValid=(s=c.containsUppercaseLetter)!==null&&s!==void 0?s:!0),c.isValid&&(c.isValid=(o=c.containsNumericCharacter)!==null&&o!==void 0?o:!0),c.isValid&&(c.isValid=(a=c.containsNonAlphanumericCharacter)!==null&&a!==void 0?a:!0),c}validatePasswordLengthOptions(e,n){let i=this.customStrengthOptions.minPasswordLength,r=this.customStrengthOptions.maxPasswordLength;i&&(n.meetsMinPasswordLength=e.length>=i),r&&(n.meetsMaxPasswordLength=e.length<=r)}validatePasswordCharacterOptions(e,n){this.updatePasswordCharacterOptionsStatuses(n,!1,!1,!1,!1);let i;for(let r=0;r<e.length;r++)i=e.charAt(r),this.updatePasswordCharacterOptionsStatuses(n,i>="a"&&i<="z",i>="A"&&i<="Z",i>="0"&&i<="9",this.allowedNonAlphanumericCharacters.includes(i))}updatePasswordCharacterOptionsStatuses(e,n,i,r,s){this.customStrengthOptions.containsLowercaseLetter&&(e.containsLowercaseLetter||(e.containsLowercaseLetter=n)),this.customStrengthOptions.containsUppercaseLetter&&(e.containsUppercaseLetter||(e.containsUppercaseLetter=i)),this.customStrengthOptions.containsNumericCharacter&&(e.containsNumericCharacter||(e.containsNumericCharacter=r)),this.customStrengthOptions.containsNonAlphanumericCharacter&&(e.containsNonAlphanumericCharacter||(e.containsNonAlphanumericCharacter=s))}};/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */var _s=class{constructor(e,n,i,r){this.app=e,this.heartbeatServiceProvider=n,this.appCheckServiceProvider=i,this.config=r,this.currentUser=null,this.emulatorConfig=null,this.operations=Promise.resolve(),this.authStateSubscription=new Ii(this),this.idTokenSubscription=new Ii(this),this.beforeStateQueue=new ps(this),this.redirectUser=null,this.isProactiveRefreshEnabled=!1,this.EXPECTED_PASSWORD_POLICY_SCHEMA_VERSION=1,this._canInitEmulator=!0,this._isInitialized=!1,this._deleted=!1,this._initializationPromise=null,this._popupRedirectResolver=null,this._errorFactory=Ac,this._agentRecaptchaConfig=null,this._tenantRecaptchaConfigs={},this._projectPasswordPolicy=null,this._tenantPasswordPolicies={},this._resolvePersistenceManagerAvailable=void 0,this.lastNotifiedUid=void 0,this.languageCode=null,this.tenantId=null,this.settings={appVerificationDisabledForTesting:!1},this.frameworks=[],this.name=e.name,this.clientVersion=r.sdkClientVersion,this._persistenceManagerAvailable=new Promise(s=>this._resolvePersistenceManagerAvailable=s)}_initializeWithPersistence(e,n){return n&&(this._popupRedirectResolver=Oe(n)),this._initializationPromise=this.queue(async()=>{var i,r,s;if(!this._deleted&&(this.persistenceManager=await Ei.create(this,e),(i=this._resolvePersistenceManagerAvailable)===null||i===void 0||i.call(this),!this._deleted)){if(!((r=this._popupRedirectResolver)===null||r===void 0)&&r._shouldInitProactively)try{await this._popupRedirectResolver._initialize(this)}catch{}await this.initializeCurrentUser(n),this.lastNotifiedUid=((s=this.currentUser)===null||s===void 0?void 0:s.uid)||null,!this._deleted&&(this._isInitialized=!0)}}),this._initializationPromise}async _onStorageEvent(){if(this._deleted)return;let e=await this.assertedPersistence.getCurrentUser();if(!(!this.currentUser&&!e)){if(this.currentUser&&e&&this.currentUser.uid===e.uid){this._currentUser._assign(e),await this.currentUser.getIdToken();return}await this._updateCurrentUser(e,!0)}}async initializeCurrentUserFromIdToken(e){try{let n=await yi(this,{idToken:e}),i=await $e._fromGetAccountInfoResponse(this,n,e);await this.directlySetCurrentUser(i)}catch(n){console.warn("FirebaseServerApp could not login user with provided authIdToken: ",n),await this.directlySetCurrentUser(null)}}async initializeCurrentUser(e){var n;if(se(this.app)){let o=this.app.settings.authIdToken;return o?new Promise(a=>{setTimeout(()=>this.initializeCurrentUserFromIdToken(o).then(a,a))}):this.directlySetCurrentUser(null)}let i=await this.assertedPersistence.getCurrentUser(),r=i,s=!1;if(e&&this.config.authDomain){await this.getOrInitRedirectPersistenceManager();let o=(n=this.redirectUser)===null||n===void 0?void 0:n._redirectEventId,a=r?._redirectEventId,c=await this.tryRedirectSignIn(e);(!o||o===a)&&c?.user&&(r=c.user,s=!0)}if(!r)return this.directlySetCurrentUser(null);if(!r._redirectEventId){if(s)try{await this.beforeStateQueue.runMiddleware(r)}catch(o){r=i,this._popupRedirectResolver._overrideRedirectResult(this,()=>Promise.reject(o))}return r?this.reloadAndSetCurrentUserOrClear(r):this.directlySetCurrentUser(null)}return E(this._popupRedirectResolver,this,"argument-error"),await this.getOrInitRedirectPersistenceManager(),this.redirectUser&&this.redirectUser._redirectEventId===r._redirectEventId?this.directlySetCurrentUser(r):this.reloadAndSetCurrentUserOrClear(r)}async tryRedirectSignIn(e){let n=null;try{n=await this._popupRedirectResolver._completeRedirectFn(this,e,!0)}catch{await this._setRedirectUser(null)}return n}async reloadAndSetCurrentUserOrClear(e){try{await vi(e)}catch(n){if(n?.code!=="auth/network-request-failed")return this.directlySetCurrentUser(null)}return this.directlySetCurrentUser(e)}useDeviceLanguage(){this.languageCode=Md()}async _delete(){this._deleted=!0}async updateCurrentUser(e){if(se(this.app))return Promise.reject(st(this));let n=e?H(e):null;return n&&E(n.auth.config.apiKey===this.config.apiKey,this,"invalid-user-token"),this._updateCurrentUser(n&&n._clone(this))}async _updateCurrentUser(e,n=!1){if(!this._deleted)return e&&E(this.tenantId===e.tenantId,this,"tenant-id-mismatch"),n||await this.beforeStateQueue.runMiddleware(e),this.queue(async()=>{await this.directlySetCurrentUser(e),this.notifyAuthListeners()})}async signOut(){return se(this.app)?Promise.reject(st(this)):(await this.beforeStateQueue.runMiddleware(null),(this.redirectPersistenceManager||this._popupRedirectResolver)&&await this._setRedirectUser(null),this._updateCurrentUser(null,!0))}setPersistence(e){return se(this.app)?Promise.reject(st(this)):this.queue(async()=>{await this.assertedPersistence.setPersistence(Oe(e))})}_getRecaptchaConfig(){return this.tenantId==null?this._agentRecaptchaConfig:this._tenantRecaptchaConfigs[this.tenantId]}async validatePassword(e){this._getPasswordPolicyInternal()||await this._updatePasswordPolicy();let n=this._getPasswordPolicyInternal();return n.schemaVersion!==this.EXPECTED_PASSWORD_POLICY_SCHEMA_VERSION?Promise.reject(this._errorFactory.create("unsupported-password-policy-schema-version",{})):n.validatePassword(e)}_getPasswordPolicyInternal(){return this.tenantId===null?this._projectPasswordPolicy:this._tenantPasswordPolicies[this.tenantId]}async _updatePasswordPolicy(){let e=await Kd(this),n=new ms(e);this.tenantId===null?this._projectPasswordPolicy=n:this._tenantPasswordPolicies[this.tenantId]=n}_getPersistenceType(){return this.assertedPersistence.persistence.type}_getPersistence(){return this.assertedPersistence.persistence}_updateErrorMap(e){this._errorFactory=new Ne("auth","Firebase",e())}onAuthStateChanged(e,n,i){return this.registerStateListener(this.authStateSubscription,e,n,i)}beforeAuthStateChanged(e,n){return this.beforeStateQueue.pushCallback(e,n)}onIdTokenChanged(e,n,i){return this.registerStateListener(this.idTokenSubscription,e,n,i)}authStateReady(){return new Promise((e,n)=>{if(this.currentUser)e();else{let i=this.onAuthStateChanged(()=>{i(),e()},n)}})}async revokeAccessToken(e){if(this.currentUser){let n=await this.currentUser.getIdToken(),i={providerId:"apple.com",tokenType:"ACCESS_TOKEN",token:e,idToken:n};this.tenantId!=null&&(i.tenantId=this.tenantId),await qd(this,i)}}toJSON(){var e;return{apiKey:this.config.apiKey,authDomain:this.config.authDomain,appName:this.name,currentUser:(e=this._currentUser)===null||e===void 0?void 0:e.toJSON()}}async _setRedirectUser(e,n){let i=await this.getOrInitRedirectPersistenceManager(n);return e===null?i.removeCurrentUser():i.setCurrentUser(e)}async getOrInitRedirectPersistenceManager(e){if(!this.redirectPersistenceManager){let n=e&&Oe(e)||this._popupRedirectResolver;E(n,this,"argument-error"),this.redirectPersistenceManager=await Ei.create(this,[Oe(n._redirectPersistence)],"redirectUser"),this.redirectUser=await this.redirectPersistenceManager.getCurrentUser()}return this.redirectPersistenceManager}async _redirectUserForId(e){var n,i;return this._isInitialized&&await this.queue(async()=>{}),((n=this._currentUser)===null||n===void 0?void 0:n._redirectEventId)===e?this._currentUser:((i=this.redirectUser)===null||i===void 0?void 0:i._redirectEventId)===e?this.redirectUser:null}async _persistUserIfCurrent(e){if(e===this.currentUser)return this.queue(async()=>this.directlySetCurrentUser(e))}_notifyListenersIfCurrent(e){e===this.currentUser&&this.notifyAuthListeners()}_key(){return`${this.config.authDomain}:${this.config.apiKey}:${this.name}`}_startProactiveRefresh(){this.isProactiveRefreshEnabled=!0,this.currentUser&&this._currentUser._startProactiveRefresh()}_stopProactiveRefresh(){this.isProactiveRefreshEnabled=!1,this.currentUser&&this._currentUser._stopProactiveRefresh()}get _currentUser(){return this.currentUser}notifyAuthListeners(){var e,n;if(!this._isInitialized)return;this.idTokenSubscription.next(this.currentUser);let i=(n=(e=this.currentUser)===null||e===void 0?void 0:e.uid)!==null&&n!==void 0?n:null;this.lastNotifiedUid!==i&&(this.lastNotifiedUid=i,this.authStateSubscription.next(this.currentUser))}registerStateListener(e,n,i,r){if(this._deleted)return()=>{};let s=typeof n=="function"?n:n.next.bind(n),o=!1,a=this._isInitialized?Promise.resolve():this._initializationPromise;if(E(a,this,"internal-error"),a.then(()=>{o||s(this.currentUser)}),typeof n=="function"){let c=e.addObserver(n,i,r);return()=>{o=!0,c()}}else{let c=e.addObserver(n);return()=>{o=!0,c()}}}async directlySetCurrentUser(e){this.currentUser&&this.currentUser!==e&&this._currentUser._stopProactiveRefresh(),e&&this.isProactiveRefreshEnabled&&e._startProactiveRefresh(),this.currentUser=e,e?await this.assertedPersistence.setCurrentUser(e):await this.assertedPersistence.removeCurrentUser()}queue(e){return this.operations=this.operations.then(e,e),this.operations}get assertedPersistence(){return E(this.persistenceManager,this,"internal-error"),this.persistenceManager}_logFramework(e){!e||this.frameworks.includes(e)||(this.frameworks.push(e),this.frameworks.sort(),this.clientVersion=Bc(this.config.clientPlatform,this._getFrameworks()))}_getFrameworks(){return this.frameworks}async _getAdditionalHeaders(){var e;let n={"X-Client-Version":this.clientVersion};this.app.options.appId&&(n["X-Firebase-gmpid"]=this.app.options.appId);let i=await((e=this.heartbeatServiceProvider.getImmediate({optional:!0}))===null||e===void 0?void 0:e.getHeartbeatsHeader());i&&(n["X-Firebase-Client"]=i);let r=await this._getAppCheckToken();return r&&(n["X-Firebase-AppCheck"]=r),n}async _getAppCheckToken(){var e;if(se(this.app)&&this.app.settings.appCheckToken)return this.app.settings.appCheckToken;let n=await((e=this.appCheckServiceProvider.getImmediate({optional:!0}))===null||e===void 0?void 0:e.getToken());return n?.error&&Od(`Error while retrieving App Check token: ${n.error}`),n?.token}};function ft(t){return H(t)}var Ii=class{constructor(e){this.auth=e,this.observer=null,this.addObserver=$a(n=>this.observer=n)}get next(){return E(this.observer,this.auth,"internal-error"),this.observer.next.bind(this.observer)}};/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */var Vi={async loadJS(){throw new Error("Unable to load external scripts")},recaptchaV2Script:"",recaptchaEnterpriseScript:"",gapiScript:""};function Jd(t){Vi=t}function Gc(t){return Vi.loadJS(t)}function Qd(){return Vi.recaptchaEnterpriseScript}function Xd(){return Vi.gapiScript}function qc(t){return`__${t}${Math.floor(Math.random()*1e6)}`}/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */var gs=class{constructor(){this.enterprise=new ys}ready(e){e()}execute(e,n){return Promise.resolve("token")}render(e,n){return""}},ys=class{ready(e){e()}execute(e,n){return Promise.resolve("token")}render(e,n){return""}};var Zd="recaptcha-enterprise",un="NO_RECAPTCHA",bi=class{constructor(e){this.type=Zd,this.auth=ft(e)}async verify(e="verify",n=!1){async function i(s){if(!n){if(s.tenantId==null&&s._agentRecaptchaConfig!=null)return s._agentRecaptchaConfig.siteKey;if(s.tenantId!=null&&s._tenantRecaptchaConfigs[s.tenantId]!==void 0)return s._tenantRecaptchaConfigs[s.tenantId].siteKey}return new Promise(async(o,a)=>{Pc(s,{clientType:"CLIENT_TYPE_WEB",version:"RECAPTCHA_ENTERPRISE"}).then(c=>{if(c.recaptchaKey===void 0)a(new Error("recaptcha Enterprise site key undefined"));else{let l=new gi(c);return s.tenantId==null?s._agentRecaptchaConfig=l:s._tenantRecaptchaConfigs[s.tenantId]=l,o(l.siteKey)}}).catch(c=>{a(c)})})}function r(s,o,a){let c=window.grecaptcha;lc(c)?c.enterprise.ready(()=>{c.enterprise.execute(s,{action:e}).then(l=>{o(l)}).catch(()=>{o(un)})}):a(Error("No reCAPTCHA enterprise script loaded."))}return this.auth.settings.appVerificationDisabledForTesting?new gs().execute("siteKey",{action:"verify"}):new Promise((s,o)=>{i(this.auth).then(a=>{if(!n&&lc(window.grecaptcha))r(a,s,o);else{if(typeof window>"u"){o(new Error("RecaptchaVerifier is only supported in browser"));return}let c=Qd();c.length!==0&&(c+=a),Gc(c).then(()=>{r(a,s,o)}).catch(l=>{o(l)})}}).catch(a=>{o(a)})})}};async function on(t,e,n,i=!1,r=!1){let s=new bi(t),o;if(r)o=un;else try{o=await s.verify(n)}catch{o=await s.verify(n,!0)}let a=Object.assign({},e);if(n==="mfaSmsEnrollment"||n==="mfaSmsSignIn"){if("phoneEnrollmentInfo"in a){let c=a.phoneEnrollmentInfo.phoneNumber,l=a.phoneEnrollmentInfo.recaptchaToken;Object.assign(a,{phoneEnrollmentInfo:{phoneNumber:c,recaptchaToken:l,captchaResponse:o,clientType:"CLIENT_TYPE_WEB",recaptchaVersion:"RECAPTCHA_ENTERPRISE"}})}else if("phoneSignInInfo"in a){let c=a.phoneSignInInfo.recaptchaToken;Object.assign(a,{phoneSignInInfo:{recaptchaToken:c,captchaResponse:o,clientType:"CLIENT_TYPE_WEB",recaptchaVersion:"RECAPTCHA_ENTERPRISE"}})}return a}return i?Object.assign(a,{captchaResp:o}):Object.assign(a,{captchaResponse:o}),Object.assign(a,{clientType:"CLIENT_TYPE_WEB"}),Object.assign(a,{recaptchaVersion:"RECAPTCHA_ENTERPRISE"}),a}async function hn(t,e,n,i,r){var s,o;if(r==="EMAIL_PASSWORD_PROVIDER")if(!((s=t._getRecaptchaConfig())===null||s===void 0)&&s.isProviderEnabled("EMAIL_PASSWORD_PROVIDER")){let a=await on(t,e,n,n==="getOobCode");return i(t,a)}else return i(t,e).catch(async a=>{if(a.code==="auth/missing-recaptcha-token"){console.log(`${n} is protected by reCAPTCHA Enterprise for this project. Automatically triggering the reCAPTCHA flow and restarting the flow.`);let c=await on(t,e,n,n==="getOobCode");return i(t,c)}else return Promise.reject(a)});else if(r==="PHONE_PROVIDER")if(!((o=t._getRecaptchaConfig())===null||o===void 0)&&o.isProviderEnabled("PHONE_PROVIDER")){let a=await on(t,e,n);return i(t,a).catch(async c=>{var l;if(((l=t._getRecaptchaConfig())===null||l===void 0?void 0:l.getProviderEnforcementState("PHONE_PROVIDER"))==="AUDIT"&&(c.code==="auth/missing-recaptcha-token"||c.code==="auth/invalid-app-credential")){console.log(`Failed to verify with reCAPTCHA Enterprise. Automatically triggering the reCAPTCHA v2 flow to complete the ${n} flow.`);let d=await on(t,e,n,!1,!0);return i(t,d)}return Promise.reject(c)})}else{let a=await on(t,e,n,!1,!0);return i(t,a)}else return Promise.reject(r+" provider is not supported.")}async function ef(t){let e=ft(t),n=await Pc(e,{clientType:"CLIENT_TYPE_WEB",version:"RECAPTCHA_ENTERPRISE"}),i=new gi(n);e.tenantId==null?e._agentRecaptchaConfig=i:e._tenantRecaptchaConfigs[e.tenantId]=i,i.isAnyProviderEnabled()&&new bi(e).verify()}/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */function $c(t,e){let n=sn(t,"auth");if(n.isInitialized()){let r=n.getImmediate(),s=n.getOptions();if(Te(s,e??{}))return r;he(r,"already-initialized")}return n.initialize({options:e})}function tf(t,e){let n=e?.persistence||[],i=(Array.isArray(n)?n:[n]).map(Oe);e?.errorMap&&t._updateErrorMap(e.errorMap),t._initializeWithPersistence(i,e?.popupRedirectResolver)}function ji(t,e,n){let i=ft(t);E(/^https?:\/\//.test(e),i,"invalid-emulator-scheme");let r=!!n?.disableWarnings,s=zc(e),{host:o,port:a}=nf(e),c=a===null?"":`:${a}`,l={url:`${s}//${o}${c}/`},d=Object.freeze({host:o,port:a,protocol:s.replace(":",""),options:Object.freeze({disableWarnings:r})});if(!i._canInitEmulator){E(i.config.emulator&&i.emulatorConfig,i,"emulator-config-failed"),E(Te(l,i.config.emulator)&&Te(d,i.emulatorConfig),i,"emulator-config-failed");return}i.config.emulator=l,i.emulatorConfig=d,i.settings.appVerificationDisabledForTesting=!0,Ue(o)?(ti(`${s}//${o}${c}`),ni("Auth",!0)):r||rf()}function zc(t){let e=t.indexOf(":");return e<0?"":t.substr(0,e+1)}function nf(t){let e=zc(t),n=/(\/\/)?([^?#/]+)/.exec(t.substr(e.length));if(!n)return{host:"",port:null};let i=n[2].split("@").pop()||"",r=/^(\[[^\]]+\])(:|$)/.exec(i);if(r){let s=r[1];return{host:s,port:fc(i.substr(s.length+1))}}else{let[s,o]=i.split(":");return{host:s,port:fc(o)}}}function fc(t){if(!t)return null;let e=Number(t);return isNaN(e)?null:e}function rf(){function t(){let e=document.createElement("p"),n=e.style;e.innerText="Running in emulator mode. Do not use with production credentials.",n.position="fixed",n.width="100%",n.backgroundColor="#ffffff",n.border=".1em solid #000000",n.color="#b50000",n.bottom="0px",n.left="0px",n.margin="0px",n.zIndex="10000",n.textAlign="center",e.classList.add("firebase-emulator-warning"),document.body.appendChild(e)}typeof console<"u"&&typeof console.info=="function"&&console.info("WARNING: You are using the Auth Emulator, which is intended for local testing only.  Do not use with production credentials."),typeof window<"u"&&typeof document<"u"&&(document.readyState==="loading"?window.addEventListener("DOMContentLoaded",t):t())}/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */var at=class{constructor(e,n){this.providerId=e,this.signInMethod=n}toJSON(){return Se("not implemented")}_getIdTokenResponse(e){return Se("not implemented")}_linkToIdToken(e,n){return Se("not implemented")}_getReauthenticationResolver(e){return Se("not implemented")}};/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */async function sf(t,e){return Q(t,"POST","/v1/accounts:signUp",e)}/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */async function of(t,e){return dt(t,"POST","/v1/accounts:signInWithPassword",z(t,e))}/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */async function af(t,e){return dt(t,"POST","/v1/accounts:signInWithEmailLink",z(t,e))}async function cf(t,e){return dt(t,"POST","/v1/accounts:signInWithEmailLink",z(t,e))}/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */var pn=class t extends at{constructor(e,n,i,r=null){super("password",i),this._email=e,this._password=n,this._tenantId=r}static _fromEmailAndPassword(e,n){return new t(e,n,"password")}static _fromEmailAndCode(e,n,i=null){return new t(e,n,"emailLink",i)}toJSON(){return{email:this._email,password:this._password,signInMethod:this.signInMethod,tenantId:this._tenantId}}static fromJSON(e){let n=typeof e=="string"?JSON.parse(e):e;if(n?.email&&n?.password){if(n.signInMethod==="password")return this._fromEmailAndPassword(n.email,n.password);if(n.signInMethod==="emailLink")return this._fromEmailAndCode(n.email,n.password,n.tenantId)}return null}async _getIdTokenResponse(e){switch(this.signInMethod){case"password":let n={returnSecureToken:!0,email:this._email,password:this._password,clientType:"CLIENT_TYPE_WEB"};return hn(e,n,"signInWithPassword",of,"EMAIL_PASSWORD_PROVIDER");case"emailLink":return af(e,{email:this._email,oobCode:this._password});default:he(e,"internal-error")}}async _linkToIdToken(e,n){switch(this.signInMethod){case"password":let i={idToken:n,returnSecureToken:!0,email:this._email,password:this._password,clientType:"CLIENT_TYPE_WEB"};return hn(e,i,"signUpPassword",sf,"EMAIL_PASSWORD_PROVIDER");case"emailLink":return cf(e,{idToken:n,email:this._email,oobCode:this._password});default:he(e,"internal-error")}}_getReauthenticationResolver(e){return this._getIdTokenResponse(e)}};/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */async function Nt(t,e){return dt(t,"POST","/v1/accounts:signInWithIdp",z(t,e))}/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */var lf="http://localhost",ct=class t extends at{constructor(){super(...arguments),this.pendingToken=null}static _fromParams(e){let n=new t(e.providerId,e.signInMethod);return e.idToken||e.accessToken?(e.idToken&&(n.idToken=e.idToken),e.accessToken&&(n.accessToken=e.accessToken),e.nonce&&!e.pendingToken&&(n.nonce=e.nonce),e.pendingToken&&(n.pendingToken=e.pendingToken)):e.oauthToken&&e.oauthTokenSecret?(n.accessToken=e.oauthToken,n.secret=e.oauthTokenSecret):he("argument-error"),n}toJSON(){return{idToken:this.idToken,accessToken:this.accessToken,secret:this.secret,nonce:this.nonce,pendingToken:this.pendingToken,providerId:this.providerId,signInMethod:this.signInMethod}}static fromJSON(e){let n=typeof e=="string"?JSON.parse(e):e,{providerId:i,signInMethod:r}=n,s=ci(n,["providerId","signInMethod"]);if(!i||!r)return null;let o=new t(i,r);return o.idToken=s.idToken||void 0,o.accessToken=s.accessToken||void 0,o.secret=s.secret,o.nonce=s.nonce,o.pendingToken=s.pendingToken||null,o}_getIdTokenResponse(e){let n=this.buildRequest();return Nt(e,n)}_linkToIdToken(e,n){let i=this.buildRequest();return i.idToken=n,Nt(e,i)}_getReauthenticationResolver(e){let n=this.buildRequest();return n.autoCreate=!1,Nt(e,n)}buildRequest(){let e={requestUri:lf,returnSecureToken:!0};if(this.pendingToken)e.pendingToken=this.pendingToken;else{let n={};this.idToken&&(n.id_token=this.idToken),this.accessToken&&(n.access_token=this.accessToken),this.secret&&(n.oauth_token_secret=this.secret),n.providerId=this.providerId,this.nonce&&!this.pendingToken&&(n.nonce=this.nonce),e.postBody=Ve(n)}return e}};/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */async function pc(t,e){return Q(t,"POST","/v1/accounts:sendVerificationCode",z(t,e))}async function uf(t,e){return dt(t,"POST","/v1/accounts:signInWithPhoneNumber",z(t,e))}async function hf(t,e){let n=await dt(t,"POST","/v1/accounts:signInWithPhoneNumber",z(t,e));if(n.temporaryProof)throw an(t,"account-exists-with-different-credential",n);return n}var df={USER_NOT_FOUND:"user-not-found"};async function ff(t,e){let n=Object.assign(Object.assign({},e),{operation:"REAUTH"});return dt(t,"POST","/v1/accounts:signInWithPhoneNumber",z(t,n),df)}/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */var mn=class t extends at{constructor(e){super("phone","phone"),this.params=e}static _fromVerification(e,n){return new t({verificationId:e,verificationCode:n})}static _fromTokenResponse(e,n){return new t({phoneNumber:e,temporaryProof:n})}_getIdTokenResponse(e){return uf(e,this._makeVerificationRequest())}_linkToIdToken(e,n){return hf(e,Object.assign({idToken:n},this._makeVerificationRequest()))}_getReauthenticationResolver(e){return ff(e,this._makeVerificationRequest())}_makeVerificationRequest(){let{temporaryProof:e,phoneNumber:n,verificationId:i,verificationCode:r}=this.params;return e&&n?{temporaryProof:e,phoneNumber:n}:{sessionInfo:i,code:r}}toJSON(){let e={providerId:this.providerId};return this.params.phoneNumber&&(e.phoneNumber=this.params.phoneNumber),this.params.temporaryProof&&(e.temporaryProof=this.params.temporaryProof),this.params.verificationCode&&(e.verificationCode=this.params.verificationCode),this.params.verificationId&&(e.verificationId=this.params.verificationId),e}static fromJSON(e){typeof e=="string"&&(e=JSON.parse(e));let{verificationId:n,verificationCode:i,phoneNumber:r,temporaryProof:s}=e;return!i&&!n&&!r&&!s?null:new t({verificationId:n,verificationCode:i,phoneNumber:r,temporaryProof:s})}};/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */function pf(t){switch(t){case"recoverEmail":return"RECOVER_EMAIL";case"resetPassword":return"PASSWORD_RESET";case"signIn":return"EMAIL_SIGNIN";case"verifyEmail":return"VERIFY_EMAIL";case"verifyAndChangeEmail":return"VERIFY_AND_CHANGE_EMAIL";case"revertSecondFactorAddition":return"REVERT_SECOND_FACTOR_ADDITION";default:return null}}function mf(t){let e=At(Rt(t)).link,n=e?At(Rt(e)).deep_link_id:null,i=At(Rt(t)).deep_link_id;return(i?At(Rt(i)).link:null)||i||n||e||t}var Ti=class t{constructor(e){var n,i,r,s,o,a;let c=At(Rt(e)),l=(n=c.apiKey)!==null&&n!==void 0?n:null,d=(i=c.oobCode)!==null&&i!==void 0?i:null,h=pf((r=c.mode)!==null&&r!==void 0?r:null);E(l&&d&&h,"argument-error"),this.apiKey=l,this.operation=h,this.code=d,this.continueUrl=(s=c.continueUrl)!==null&&s!==void 0?s:null,this.languageCode=(o=c.lang)!==null&&o!==void 0?o:null,this.tenantId=(a=c.tenantId)!==null&&a!==void 0?a:null}static parseLink(e){let n=mf(e);try{return new t(n)}catch{return null}}};/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */var Pt=class t{constructor(){this.providerId=t.PROVIDER_ID}static credential(e,n){return pn._fromEmailAndPassword(e,n)}static credentialWithLink(e,n){let i=Ti.parseLink(n);return E(i,"argument-error"),pn._fromEmailAndCode(e,i.code,i.tenantId)}};Pt.PROVIDER_ID="password";Pt.EMAIL_PASSWORD_SIGN_IN_METHOD="password";Pt.EMAIL_LINK_SIGN_IN_METHOD="emailLink";/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */var _n=class{constructor(e){this.providerId=e,this.defaultLanguageCode=null,this.customParameters={}}setDefaultLanguage(e){this.defaultLanguageCode=e}setCustomParameters(e){return this.customParameters=e,this}getCustomParameters(){return this.customParameters}};/**
 * @license
 * Copyright 2019 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */var lt=class extends _n{constructor(){super(...arguments),this.scopes=[]}addScope(e){return this.scopes.includes(e)||this.scopes.push(e),this}getScopes(){return[...this.scopes]}};/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */var gn=class t extends lt{constructor(){super("facebook.com")}static credential(e){return ct._fromParams({providerId:t.PROVIDER_ID,signInMethod:t.FACEBOOK_SIGN_IN_METHOD,accessToken:e})}static credentialFromResult(e){return t.credentialFromTaggedObject(e)}static credentialFromError(e){return t.credentialFromTaggedObject(e.customData||{})}static credentialFromTaggedObject({_tokenResponse:e}){if(!e||!("oauthAccessToken"in e)||!e.oauthAccessToken)return null;try{return t.credential(e.oauthAccessToken)}catch{return null}}};gn.FACEBOOK_SIGN_IN_METHOD="facebook.com";gn.PROVIDER_ID="facebook.com";/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */var ut=class t extends lt{constructor(){super("google.com"),this.addScope("profile")}static credential(e,n){return ct._fromParams({providerId:t.PROVIDER_ID,signInMethod:t.GOOGLE_SIGN_IN_METHOD,idToken:e,accessToken:n})}static credentialFromResult(e){return t.credentialFromTaggedObject(e)}static credentialFromError(e){return t.credentialFromTaggedObject(e.customData||{})}static credentialFromTaggedObject({_tokenResponse:e}){if(!e)return null;let{oauthIdToken:n,oauthAccessToken:i}=e;if(!n&&!i)return null;try{return t.credential(n,i)}catch{return null}}};ut.GOOGLE_SIGN_IN_METHOD="google.com";ut.PROVIDER_ID="google.com";/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */var yn=class t extends lt{constructor(){super("github.com")}static credential(e){return ct._fromParams({providerId:t.PROVIDER_ID,signInMethod:t.GITHUB_SIGN_IN_METHOD,accessToken:e})}static credentialFromResult(e){return t.credentialFromTaggedObject(e)}static credentialFromError(e){return t.credentialFromTaggedObject(e.customData||{})}static credentialFromTaggedObject({_tokenResponse:e}){if(!e||!("oauthAccessToken"in e)||!e.oauthAccessToken)return null;try{return t.credential(e.oauthAccessToken)}catch{return null}}};yn.GITHUB_SIGN_IN_METHOD="github.com";yn.PROVIDER_ID="github.com";/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 *//**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 *//**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */var vn=class t extends lt{constructor(){super("twitter.com")}static credential(e,n){return ct._fromParams({providerId:t.PROVIDER_ID,signInMethod:t.TWITTER_SIGN_IN_METHOD,oauthToken:e,oauthTokenSecret:n})}static credentialFromResult(e){return t.credentialFromTaggedObject(e)}static credentialFromError(e){return t.credentialFromTaggedObject(e.customData||{})}static credentialFromTaggedObject({_tokenResponse:e}){if(!e)return null;let{oauthAccessToken:n,oauthTokenSecret:i}=e;if(!n||!i)return null;try{return t.credential(n,i)}catch{return null}}};vn.TWITTER_SIGN_IN_METHOD="twitter.com";vn.PROVIDER_ID="twitter.com";/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 *//**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */var wn=class t{constructor(e){this.user=e.user,this.providerId=e.providerId,this._tokenResponse=e._tokenResponse,this.operationType=e.operationType}static async _fromIdTokenResponse(e,n,i,r=!1){let s=await $e._fromIdTokenResponse(e,i,r),o=mc(i);return new t({user:s,providerId:o,_tokenResponse:i,operationType:n})}static async _forOperation(e,n,i){await e._updateTokensIfNecessary(i,!0);let r=mc(i);return new t({user:e,providerId:r,_tokenResponse:i,operationType:n})}};function mc(t){return t.providerId?t.providerId:"phoneNumber"in t?"phone":null}/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 *//**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */var vs=class t extends _e{constructor(e,n,i,r){var s;super(n.code,n.message),this.operationType=i,this.user=r,Object.setPrototypeOf(this,t.prototype),this.customData={appName:e.name,tenantId:(s=e.tenantId)!==null&&s!==void 0?s:void 0,_serverResponse:n.customData._serverResponse,operationType:i}}static _fromErrorAndOperation(e,n,i,r){return new t(e,n,i,r)}};function Kc(t,e,n,i){return(e==="reauthenticate"?n._getReauthenticationResolver(t):n._getIdTokenResponse(t)).catch(s=>{throw s.code==="auth/multi-factor-auth-required"?vs._fromErrorAndOperation(t,s,e,i):s})}/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 *//**
 * @license
 * Copyright 2019 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */async function _f(t,e,n=!1){let i=await dn(t,e._linkToIdToken(t.auth,await t.getIdToken()),n);return wn._forOperation(t,"link",i)}/**
 * @license
 * Copyright 2019 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */async function gf(t,e,n=!1){let{auth:i}=t;if(se(i.app))return Promise.reject(st(i));let r="reauthenticate";try{let s=await dn(t,Kc(i,r,e,t),n);E(s.idToken,i,"internal-error");let o=Ps(s.idToken);E(o,i,"internal-error");let{sub:a}=o;return E(t.uid===a,i,"user-mismatch"),wn._forOperation(t,r,s)}catch(s){throw s?.code==="auth/user-not-found"&&he(i,"user-mismatch"),s}}/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */async function yf(t,e,n=!1){if(se(t.app))return Promise.reject(st(t));let i="signIn",r=await Kc(t,i,e),s=await wn._fromIdTokenResponse(t,i,r);return n||await t._updateCurrentUser(s.user),s}/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 *//**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 *//**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 *//**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 *//**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 *//**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 *//**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 *//**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 *//**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 *//**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 *//**
 * @license
 * Copyright 2019 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 *//**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */function Yc(t,e,n,i){return H(t).onIdTokenChanged(e,n,i)}function Jc(t,e,n){return H(t).beforeAuthStateChanged(e,n)}function Ds(t,e,n,i){return H(t).onAuthStateChanged(e,n,i)}function Ls(t){return H(t).signOut()}/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 *//**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 *//**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */function _c(t,e){return Q(t,"POST","/v2/accounts/mfaEnrollment:start",z(t,e))}function vf(t,e){return Q(t,"POST","/v2/accounts/mfaEnrollment:finalize",z(t,e))}function wf(t,e){return Q(t,"POST","/v2/accounts/mfaEnrollment:start",z(t,e))}function Ef(t,e){return Q(t,"POST","/v2/accounts/mfaEnrollment:finalize",z(t,e))}var Ci="__sak";/**
 * @license
 * Copyright 2019 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */var Si=class{constructor(e,n){this.storageRetriever=e,this.type=n}_isAvailable(){try{return this.storage?(this.storage.setItem(Ci,"1"),this.storage.removeItem(Ci),Promise.resolve(!0)):Promise.resolve(!1)}catch{return Promise.resolve(!1)}}_set(e,n){return this.storage.setItem(e,JSON.stringify(n)),Promise.resolve()}_get(e){let n=this.storage.getItem(e);return Promise.resolve(n?JSON.parse(n):null)}_remove(e){return this.storage.removeItem(e),Promise.resolve()}get storage(){return this.storageRetriever()}};/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */var If=1e3,bf=10,ki=class extends Si{constructor(){super(()=>window.localStorage,"LOCAL"),this.boundEventHandler=(e,n)=>this.onStorageEvent(e,n),this.listeners={},this.localCache={},this.pollTimer=null,this.fallbackToPolling=Hc(),this._shouldAllowMigration=!0}forAllChangedKeys(e){for(let n of Object.keys(this.listeners)){let i=this.storage.getItem(n),r=this.localCache[n];i!==r&&e(n,r,i)}}onStorageEvent(e,n=!1){if(!e.key){this.forAllChangedKeys((o,a,c)=>{this.notifyListeners(o,c)});return}let i=e.key;n?this.detachListener():this.stopPolling();let r=()=>{let o=this.storage.getItem(i);!n&&this.localCache[i]===o||this.notifyListeners(i,o)},s=this.storage.getItem(i);zd()&&s!==e.newValue&&e.newValue!==e.oldValue?setTimeout(r,bf):r()}notifyListeners(e,n){this.localCache[e]=n;let i=this.listeners[e];if(i)for(let r of Array.from(i))r(n&&JSON.parse(n))}startPolling(){this.stopPolling(),this.pollTimer=setInterval(()=>{this.forAllChangedKeys((e,n,i)=>{this.onStorageEvent(new StorageEvent("storage",{key:e,oldValue:n,newValue:i}),!0)})},If)}stopPolling(){this.pollTimer&&(clearInterval(this.pollTimer),this.pollTimer=null)}attachListener(){window.addEventListener("storage",this.boundEventHandler)}detachListener(){window.removeEventListener("storage",this.boundEventHandler)}_addListener(e,n){Object.keys(this.listeners).length===0&&(this.fallbackToPolling?this.startPolling():this.attachListener()),this.listeners[e]||(this.listeners[e]=new Set,this.localCache[e]=this.storage.getItem(e)),this.listeners[e].add(n)}_removeListener(e,n){this.listeners[e]&&(this.listeners[e].delete(n),this.listeners[e].size===0&&delete this.listeners[e]),Object.keys(this.listeners).length===0&&(this.detachListener(),this.stopPolling())}async _set(e,n){await super._set(e,n),this.localCache[e]=JSON.stringify(n)}async _get(e){let n=await super._get(e);return this.localCache[e]=JSON.stringify(n),n}async _remove(e){await super._remove(e),delete this.localCache[e]}};ki.type="LOCAL";var Qc=ki;/**
 * @license
 * Copyright 2025 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */var Tf=1e3;function os(t){var e,n;let i=t.replace(/[\\^$.*+?()[\]{}|]/g,"\\$&"),r=RegExp(`${i}=([^;]+)`);return(n=(e=document.cookie.match(r))===null||e===void 0?void 0:e[1])!==null&&n!==void 0?n:null}function as(t){return`${window.location.protocol==="http:"?"__dev_":"__HOST-"}FIREBASE_${t.split(":")[3]}`}var ws=class{constructor(){this.type="COOKIE",this.listenerUnsubscribes=new Map}_getFinalTarget(e){if(typeof window===void 0)return e;let n=new URL(`${window.location.origin}/__cookies__`);return n.searchParams.set("finalTarget",e),n}async _isAvailable(){var e;return typeof isSecureContext=="boolean"&&!isSecureContext||typeof navigator>"u"||typeof document>"u"?!1:(e=navigator.cookieEnabled)!==null&&e!==void 0?e:!0}async _set(e,n){}async _get(e){if(!this._isAvailable())return null;let n=as(e);if(window.cookieStore){let i=await window.cookieStore.get(n);return i?.value}return os(n)}async _remove(e){if(!this._isAvailable()||!await this._get(e))return;let i=as(e);document.cookie=`${i}=;Max-Age=34560000;Partitioned;Secure;SameSite=Strict;Path=/;Priority=High`,await fetch("/__cookies__",{method:"DELETE"}).catch(()=>{})}_addListener(e,n){if(!this._isAvailable())return;let i=as(e);if(window.cookieStore){let a=(l=>{let d=l.changed.find(u=>u.name===i);d&&n(d.value),l.deleted.find(u=>u.name===i)&&n(null)}),c=()=>window.cookieStore.removeEventListener("change",a);return this.listenerUnsubscribes.set(n,c),window.cookieStore.addEventListener("change",a)}let r=os(i),s=setInterval(()=>{let a=os(i);a!==r&&(n(a),r=a)},Tf),o=()=>clearInterval(s);this.listenerUnsubscribes.set(n,o)}_removeListener(e,n){let i=this.listenerUnsubscribes.get(n);i&&(i(),this.listenerUnsubscribes.delete(n))}};ws.type="COOKIE";/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */var Ai=class extends Si{constructor(){super(()=>window.sessionStorage,"SESSION")}_addListener(e,n){}_removeListener(e,n){}};Ai.type="SESSION";var xs=Ai;/**
 * @license
 * Copyright 2019 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */function Cf(t){return Promise.all(t.map(async e=>{try{return{fulfilled:!0,value:await e}}catch(n){return{fulfilled:!1,reason:n}}}))}/**
 * @license
 * Copyright 2019 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */var Ri=class t{constructor(e){this.eventTarget=e,this.handlersMap={},this.boundEventHandler=this.handleEvent.bind(this)}static _getInstance(e){let n=this.receivers.find(r=>r.isListeningto(e));if(n)return n;let i=new t(e);return this.receivers.push(i),i}isListeningto(e){return this.eventTarget===e}async handleEvent(e){let n=e,{eventId:i,eventType:r,data:s}=n.data,o=this.handlersMap[r];if(!o?.size)return;n.ports[0].postMessage({status:"ack",eventId:i,eventType:r});let a=Array.from(o).map(async l=>l(n.origin,s)),c=await Cf(a);n.ports[0].postMessage({status:"done",eventId:i,eventType:r,response:c})}_subscribe(e,n){Object.keys(this.handlersMap).length===0&&this.eventTarget.addEventListener("message",this.boundEventHandler),this.handlersMap[e]||(this.handlersMap[e]=new Set),this.handlersMap[e].add(n)}_unsubscribe(e,n){this.handlersMap[e]&&n&&this.handlersMap[e].delete(n),(!n||this.handlersMap[e].size===0)&&delete this.handlersMap[e],Object.keys(this.handlersMap).length===0&&this.eventTarget.removeEventListener("message",this.boundEventHandler)}};Ri.receivers=[];/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */function Ms(t="",e=10){let n="";for(let i=0;i<e;i++)n+=Math.floor(Math.random()*10);return t+n}/**
 * @license
 * Copyright 2019 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */var Es=class{constructor(e){this.target=e,this.handlers=new Set}removeMessageHandler(e){e.messageChannel&&(e.messageChannel.port1.removeEventListener("message",e.onMessage),e.messageChannel.port1.close()),this.handlers.delete(e)}async _send(e,n,i=50){let r=typeof MessageChannel<"u"?new MessageChannel:null;if(!r)throw new Error("connection_unavailable");let s,o;return new Promise((a,c)=>{let l=Ms("",20);r.port1.start();let d=setTimeout(()=>{c(new Error("unsupported_event"))},i);o={messageChannel:r,onMessage(h){let u=h;if(u.data.eventId===l)switch(u.data.status){case"ack":clearTimeout(d),s=setTimeout(()=>{c(new Error("timeout"))},3e3);break;case"done":clearTimeout(s),a(u.data.response);break;default:clearTimeout(d),clearTimeout(s),c(new Error("invalid_response"));break}}},this.handlers.add(o),r.port1.addEventListener("message",o.onMessage),this.target.postMessage({eventType:e,eventId:l,data:n},[r.port2])}).finally(()=>{o&&this.removeMessageHandler(o)})}};/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */function ke(){return window}function Sf(t){ke().location.href=t}/**
 * @license
 * Copyright 2020 Google LLC.
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */function Xc(){return typeof ke().WorkerGlobalScope<"u"&&typeof ke().importScripts=="function"}async function kf(){if(!navigator?.serviceWorker)return null;try{return(await navigator.serviceWorker.ready).active}catch{return null}}function Af(){var t;return((t=navigator?.serviceWorker)===null||t===void 0?void 0:t.controller)||null}function Rf(){return Xc()?self:null}/**
 * @license
 * Copyright 2019 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */var Zc="firebaseLocalStorageDb",Nf=1,Ni="firebaseLocalStorage",el="fbase_key",ht=class{constructor(e){this.request=e}toPromise(){return new Promise((e,n)=>{this.request.addEventListener("success",()=>{e(this.request.result)}),this.request.addEventListener("error",()=>{n(this.request.error)})})}};function Hi(t,e){return t.transaction([Ni],e?"readwrite":"readonly").objectStore(Ni)}function Pf(){let t=indexedDB.deleteDatabase(Zc);return new ht(t).toPromise()}function Is(){let t=indexedDB.open(Zc,Nf);return new Promise((e,n)=>{t.addEventListener("error",()=>{n(t.error)}),t.addEventListener("upgradeneeded",()=>{let i=t.result;try{i.createObjectStore(Ni,{keyPath:el})}catch(r){n(r)}}),t.addEventListener("success",async()=>{let i=t.result;i.objectStoreNames.contains(Ni)?e(i):(i.close(),await Pf(),e(await Is()))})})}async function gc(t,e,n){let i=Hi(t,!0).put({[el]:e,value:n});return new ht(i).toPromise()}async function Of(t,e){let n=Hi(t,!1).get(e),i=await new ht(n).toPromise();return i===void 0?null:i.value}function yc(t,e){let n=Hi(t,!0).delete(e);return new ht(n).toPromise()}var Df=800,Lf=3,Pi=class{constructor(){this.type="LOCAL",this._shouldAllowMigration=!0,this.listeners={},this.localCache={},this.pollTimer=null,this.pendingWrites=0,this.receiver=null,this.sender=null,this.serviceWorkerReceiverAvailable=!1,this.activeServiceWorker=null,this._workerInitializationPromise=this.initializeServiceWorkerMessaging().then(()=>{},()=>{})}async _openDb(){return this.db?this.db:(this.db=await Is(),this.db)}async _withRetries(e){let n=0;for(;;)try{let i=await this._openDb();return await e(i)}catch(i){if(n++>Lf)throw i;this.db&&(this.db.close(),this.db=void 0)}}async initializeServiceWorkerMessaging(){return Xc()?this.initializeReceiver():this.initializeSender()}async initializeReceiver(){this.receiver=Ri._getInstance(Rf()),this.receiver._subscribe("keyChanged",async(e,n)=>({keyProcessed:(await this._poll()).includes(n.key)})),this.receiver._subscribe("ping",async(e,n)=>["keyChanged"])}async initializeSender(){var e,n;if(this.activeServiceWorker=await kf(),!this.activeServiceWorker)return;this.sender=new Es(this.activeServiceWorker);let i=await this.sender._send("ping",{},800);i&&!((e=i[0])===null||e===void 0)&&e.fulfilled&&!((n=i[0])===null||n===void 0)&&n.value.includes("keyChanged")&&(this.serviceWorkerReceiverAvailable=!0)}async notifyServiceWorker(e){if(!(!this.sender||!this.activeServiceWorker||Af()!==this.activeServiceWorker))try{await this.sender._send("keyChanged",{key:e},this.serviceWorkerReceiverAvailable?800:50)}catch{}}async _isAvailable(){try{if(!indexedDB)return!1;let e=await Is();return await gc(e,Ci,"1"),await yc(e,Ci),!0}catch{}return!1}async _withPendingWrite(e){this.pendingWrites++;try{await e()}finally{this.pendingWrites--}}async _set(e,n){return this._withPendingWrite(async()=>(await this._withRetries(i=>gc(i,e,n)),this.localCache[e]=n,this.notifyServiceWorker(e)))}async _get(e){let n=await this._withRetries(i=>Of(i,e));return this.localCache[e]=n,n}async _remove(e){return this._withPendingWrite(async()=>(await this._withRetries(n=>yc(n,e)),delete this.localCache[e],this.notifyServiceWorker(e)))}async _poll(){let e=await this._withRetries(r=>{let s=Hi(r,!1).getAll();return new ht(s).toPromise()});if(!e)return[];if(this.pendingWrites!==0)return[];let n=[],i=new Set;if(e.length!==0)for(let{fbase_key:r,value:s}of e)i.add(r),JSON.stringify(this.localCache[r])!==JSON.stringify(s)&&(this.notifyListeners(r,s),n.push(r));for(let r of Object.keys(this.localCache))this.localCache[r]&&!i.has(r)&&(this.notifyListeners(r,null),n.push(r));return n}notifyListeners(e,n){this.localCache[e]=n;let i=this.listeners[e];if(i)for(let r of Array.from(i))r(n)}startPolling(){this.stopPolling(),this.pollTimer=setInterval(async()=>this._poll(),Df)}stopPolling(){this.pollTimer&&(clearInterval(this.pollTimer),this.pollTimer=null)}_addListener(e,n){Object.keys(this.listeners).length===0&&this.startPolling(),this.listeners[e]||(this.listeners[e]=new Set,this._get(e)),this.listeners[e].add(n)}_removeListener(e,n){this.listeners[e]&&(this.listeners[e].delete(n),this.listeners[e].size===0&&delete this.listeners[e]),Object.keys(this.listeners).length===0&&this.stopPolling()}};Pi.type="LOCAL";var tl=Pi;/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */function vc(t,e){return Q(t,"POST","/v2/accounts/mfaSignIn:start",z(t,e))}function xf(t,e){return Q(t,"POST","/v2/accounts/mfaSignIn:finalize",z(t,e))}function Mf(t,e){return Q(t,"POST","/v2/accounts/mfaSignIn:finalize",z(t,e))}/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */var Jg=qc("rcb"),Qg=new ot(3e4,6e4);/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */var di="recaptcha";/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */async function Ff(t,e,n){var i;if(!t._getRecaptchaConfig())try{await ef(t)}catch{console.log("Failed to initialize reCAPTCHA Enterprise config. Triggering the reCAPTCHA v2 verification.")}try{let r;if(typeof e=="string"?r={phoneNumber:e}:r=e,"session"in r){let s=r.session;if("phoneNumber"in r){E(s.type==="enroll",t,"internal-error");let o={idToken:s.credential,phoneEnrollmentInfo:{phoneNumber:r.phoneNumber,clientType:"CLIENT_TYPE_WEB"}};return(await hn(t,o,"mfaSmsEnrollment",async(d,h)=>{if(h.phoneEnrollmentInfo.captchaResponse===un){E(n?.type===di,d,"argument-error");let u=await cs(d,h,n);return _c(d,u)}return _c(d,h)},"PHONE_PROVIDER").catch(d=>Promise.reject(d))).phoneSessionInfo.sessionInfo}else{E(s.type==="signin",t,"internal-error");let o=((i=r.multiFactorHint)===null||i===void 0?void 0:i.uid)||r.multiFactorUid;E(o,t,"missing-multi-factor-info");let a={mfaPendingCredential:s.credential,mfaEnrollmentId:o,phoneSignInInfo:{clientType:"CLIENT_TYPE_WEB"}};return(await hn(t,a,"mfaSmsSignIn",async(h,u)=>{if(u.phoneSignInInfo.captchaResponse===un){E(n?.type===di,h,"argument-error");let f=await cs(h,u,n);return vc(h,f)}return vc(h,u)},"PHONE_PROVIDER").catch(h=>Promise.reject(h))).phoneResponseInfo.sessionInfo}}else{let s={phoneNumber:r.phoneNumber,clientType:"CLIENT_TYPE_WEB"};return(await hn(t,s,"sendVerificationCode",async(l,d)=>{if(d.captchaResponse===un){E(n?.type===di,l,"argument-error");let h=await cs(l,d,n);return pc(l,h)}return pc(l,d)},"PHONE_PROVIDER").catch(l=>Promise.reject(l))).sessionInfo}}finally{n?._reset()}}async function cs(t,e,n){E(n.type===di,t,"argument-error");let i=await n.verify();E(typeof i=="string",t,"argument-error");let r=Object.assign({},e);if("phoneEnrollmentInfo"in r){let s=r.phoneEnrollmentInfo.phoneNumber,o=r.phoneEnrollmentInfo.captchaResponse,a=r.phoneEnrollmentInfo.clientType,c=r.phoneEnrollmentInfo.recaptchaVersion;return Object.assign(r,{phoneEnrollmentInfo:{phoneNumber:s,recaptchaToken:i,captchaResponse:o,clientType:a,recaptchaVersion:c}}),r}else if("phoneSignInInfo"in r){let s=r.phoneSignInInfo.captchaResponse,o=r.phoneSignInInfo.clientType,a=r.phoneSignInInfo.recaptchaVersion;return Object.assign(r,{phoneSignInInfo:{recaptchaToken:i,captchaResponse:s,clientType:o,recaptchaVersion:a}}),r}else return Object.assign(r,{recaptchaToken:i}),r}/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */var En=class t{constructor(e){this.providerId=t.PROVIDER_ID,this.auth=ft(e)}verifyPhoneNumber(e,n){return Ff(this.auth,e,H(n))}static credential(e,n){return mn._fromVerification(e,n)}static credentialFromResult(e){let n=e;return t.credentialFromTaggedObject(n)}static credentialFromError(e){return t.credentialFromTaggedObject(e.customData||{})}static credentialFromTaggedObject({_tokenResponse:e}){if(!e)return null;let{phoneNumber:n,temporaryProof:i}=e;return n&&i?mn._fromTokenResponse(n,i):null}};En.PROVIDER_ID="phone";En.PHONE_SIGN_IN_METHOD="phone";/**
 * @license
 * Copyright 2021 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */function nl(t,e){return e?Oe(e):(E(t._popupRedirectResolver,t,"argument-error"),t._popupRedirectResolver)}/**
 * @license
 * Copyright 2019 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */var In=class extends at{constructor(e){super("custom","custom"),this.params=e}_getIdTokenResponse(e){return Nt(e,this._buildIdpRequest())}_linkToIdToken(e,n){return Nt(e,this._buildIdpRequest(n))}_getReauthenticationResolver(e){return Nt(e,this._buildIdpRequest())}_buildIdpRequest(e){let n={requestUri:this.params.requestUri,sessionId:this.params.sessionId,postBody:this.params.postBody,tenantId:this.params.tenantId,pendingToken:this.params.pendingToken,returnSecureToken:!0,returnIdpCredential:!0};return e&&(n.idToken=e),n}};function Uf(t){return yf(t.auth,new In(t),t.bypassAuthState)}function Wf(t){let{auth:e,user:n}=t;return E(n,e,"internal-error"),gf(n,new In(t),t.bypassAuthState)}async function Vf(t){let{auth:e,user:n}=t;return E(n,e,"internal-error"),_f(n,new In(t),t.bypassAuthState)}/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */var Oi=class{constructor(e,n,i,r,s=!1){this.auth=e,this.resolver=i,this.user=r,this.bypassAuthState=s,this.pendingPromise=null,this.eventManager=null,this.filter=Array.isArray(n)?n:[n]}execute(){return new Promise(async(e,n)=>{this.pendingPromise={resolve:e,reject:n};try{this.eventManager=await this.resolver._initialize(this.auth),await this.onExecution(),this.eventManager.registerConsumer(this)}catch(i){this.reject(i)}})}async onAuthEvent(e){let{urlResponse:n,sessionId:i,postBody:r,tenantId:s,error:o,type:a}=e;if(o){this.reject(o);return}let c={auth:this.auth,requestUri:n,sessionId:i,tenantId:s||void 0,postBody:r||void 0,user:this.user,bypassAuthState:this.bypassAuthState};try{this.resolve(await this.getIdpTask(a)(c))}catch(l){this.reject(l)}}onError(e){this.reject(e)}getIdpTask(e){switch(e){case"signInViaPopup":case"signInViaRedirect":return Uf;case"linkViaPopup":case"linkViaRedirect":return Vf;case"reauthViaPopup":case"reauthViaRedirect":return Wf;default:he(this.auth,"internal-error")}}resolve(e){De(this.pendingPromise,"Pending promise was never set"),this.pendingPromise.resolve(e),this.unregisterAndCleanUp()}reject(e){De(this.pendingPromise,"Pending promise was never set"),this.pendingPromise.reject(e),this.unregisterAndCleanUp()}unregisterAndCleanUp(){this.eventManager&&this.eventManager.unregisterConsumer(this),this.pendingPromise=null,this.cleanUp()}};/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */var jf=new ot(2e3,1e4);async function Fs(t,e,n){if(se(t.app))return Promise.reject(ye(t,"operation-not-supported-in-this-environment"));let i=ft(t);Dd(t,e,_n);let r=nl(i,n);return new Di(i,"signInViaPopup",e,r).executeNotNull()}var Di=class t extends Oi{constructor(e,n,i,r,s){super(e,n,r,s),this.provider=i,this.authWindow=null,this.pollId=null,t.currentPopupAction&&t.currentPopupAction.cancel(),t.currentPopupAction=this}async executeNotNull(){let e=await this.execute();return E(e,this.auth,"internal-error"),e}async onExecution(){De(this.filter.length===1,"Popup operations only handle one event");let e=Ms();this.authWindow=await this.resolver._openPopup(this.auth,this.provider,this.filter[0],e),this.authWindow.associatedEvent=e,this.resolver._originValidation(this.auth).catch(n=>{this.reject(n)}),this.resolver._isIframeWebStorageSupported(this.auth,n=>{n||this.reject(ye(this.auth,"web-storage-unsupported"))}),this.pollUserCancellation()}get eventId(){var e;return((e=this.authWindow)===null||e===void 0?void 0:e.associatedEvent)||null}cancel(){this.reject(ye(this.auth,"cancelled-popup-request"))}cleanUp(){this.authWindow&&this.authWindow.close(),this.pollId&&window.clearTimeout(this.pollId),this.authWindow=null,this.pollId=null,t.currentPopupAction=null}pollUserCancellation(){let e=()=>{var n,i;if(!((i=(n=this.authWindow)===null||n===void 0?void 0:n.window)===null||i===void 0)&&i.closed){this.pollId=window.setTimeout(()=>{this.pollId=null,this.reject(ye(this.auth,"popup-closed-by-user"))},8e3);return}this.pollId=window.setTimeout(e,jf.get())};e()}};Di.currentPopupAction=null;/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */var Hf="pendingRedirect",fi=new Map,bs=class extends Oi{constructor(e,n,i=!1){super(e,["signInViaRedirect","linkViaRedirect","reauthViaRedirect","unknown"],n,void 0,i),this.eventId=null}async execute(){let e=fi.get(this.auth._key());if(!e){try{let i=await Bf(this.resolver,this.auth)?await super.execute():null;e=()=>Promise.resolve(i)}catch(n){e=()=>Promise.reject(n)}fi.set(this.auth._key(),e)}return this.bypassAuthState||fi.set(this.auth._key(),()=>Promise.resolve(null)),e()}async onAuthEvent(e){if(e.type==="signInViaRedirect")return super.onAuthEvent(e);if(e.type==="unknown"){this.resolve(null);return}if(e.eventId){let n=await this.auth._redirectUserForId(e.eventId);if(n)return this.user=n,super.onAuthEvent(e);this.resolve(null)}}async onExecution(){}cleanUp(){}};async function Bf(t,e){let n=$f(e),i=qf(t);if(!await i._isAvailable())return!1;let r=await i._get(n)==="true";return await i._remove(n),r}function Gf(t,e){fi.set(t._key(),e)}function qf(t){return Oe(t._redirectPersistence)}function $f(t){return hi(Hf,t.config.apiKey,t.name)}/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */async function zf(t,e,n=!1){if(se(t.app))return Promise.reject(st(t));let i=ft(t),r=nl(i,e),o=await new bs(i,r,n).execute();return o&&!n&&(delete o.user._redirectEventId,await i._persistUserIfCurrent(o.user),await i._setRedirectUser(null,e)),o}/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */var Kf=600*1e3,Ts=class{constructor(e){this.auth=e,this.cachedEventUids=new Set,this.consumers=new Set,this.queuedRedirectEvent=null,this.hasHandledPotentialRedirect=!1,this.lastProcessedEventTime=Date.now()}registerConsumer(e){this.consumers.add(e),this.queuedRedirectEvent&&this.isEventForConsumer(this.queuedRedirectEvent,e)&&(this.sendToConsumer(this.queuedRedirectEvent,e),this.saveEventToCache(this.queuedRedirectEvent),this.queuedRedirectEvent=null)}unregisterConsumer(e){this.consumers.delete(e)}onEvent(e){if(this.hasEventBeenHandled(e))return!1;let n=!1;return this.consumers.forEach(i=>{this.isEventForConsumer(e,i)&&(n=!0,this.sendToConsumer(e,i),this.saveEventToCache(e))}),this.hasHandledPotentialRedirect||!Yf(e)||(this.hasHandledPotentialRedirect=!0,n||(this.queuedRedirectEvent=e,n=!0)),n}sendToConsumer(e,n){var i;if(e.error&&!il(e)){let r=((i=e.error.code)===null||i===void 0?void 0:i.split("auth/")[1])||"internal-error";n.onError(ye(this.auth,r))}else n.onAuthEvent(e)}isEventForConsumer(e,n){let i=n.eventId===null||!!e.eventId&&e.eventId===n.eventId;return n.filter.includes(e.type)&&i}hasEventBeenHandled(e){return Date.now()-this.lastProcessedEventTime>=Kf&&this.cachedEventUids.clear(),this.cachedEventUids.has(wc(e))}saveEventToCache(e){this.cachedEventUids.add(wc(e)),this.lastProcessedEventTime=Date.now()}};function wc(t){return[t.type,t.eventId,t.sessionId,t.tenantId].filter(e=>e).join("-")}function il({type:t,error:e}){return t==="unknown"&&e?.code==="auth/no-auth-event"}function Yf(t){switch(t.type){case"signInViaRedirect":case"linkViaRedirect":case"reauthViaRedirect":return!0;case"unknown":return il(t);default:return!1}}/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */async function Jf(t,e={}){return Q(t,"GET","/v1/projects",e)}/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */var Qf=/^\d{1,3}\.\d{1,3}\.\d{1,3}\.\d{1,3}$/,Xf=/^https?/;async function Zf(t){if(t.config.emulator)return;let{authorizedDomains:e}=await Jf(t);for(let n of e)try{if(ep(n))return}catch{}he(t,"unauthorized-domain")}function ep(t){let e=us(),{protocol:n,hostname:i}=new URL(e);if(t.startsWith("chrome-extension://")){let o=new URL(t);return o.hostname===""&&i===""?n==="chrome-extension:"&&t.replace("chrome-extension://","")===e.replace("chrome-extension://",""):n==="chrome-extension:"&&o.hostname===i}if(!Xf.test(n))return!1;if(Qf.test(t))return i===t;let r=t.replace(/\./g,"\\.");return new RegExp("^(.+\\."+r+"|"+r+")$","i").test(i)}/**
 * @license
 * Copyright 2020 Google LLC.
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */var tp=new ot(3e4,6e4);function Ec(){let t=ke().___jsl;if(t?.H){for(let e of Object.keys(t.H))if(t.H[e].r=t.H[e].r||[],t.H[e].L=t.H[e].L||[],t.H[e].r=[...t.H[e].L],t.CP)for(let n=0;n<t.CP.length;n++)t.CP[n]=null}}function np(t){return new Promise((e,n)=>{var i,r,s;function o(){Ec(),gapi.load("gapi.iframes",{callback:()=>{e(gapi.iframes.getContext())},ontimeout:()=>{Ec(),n(ye(t,"network-request-failed"))},timeout:tp.get()})}if(!((r=(i=ke().gapi)===null||i===void 0?void 0:i.iframes)===null||r===void 0)&&r.Iframe)e(gapi.iframes.getContext());else if(!((s=ke().gapi)===null||s===void 0)&&s.load)o();else{let a=qc("iframefcb");return ke()[a]=()=>{gapi.load?o():n(ye(t,"network-request-failed"))},Gc(`${Xd()}?onload=${a}`).catch(c=>n(c))}}).catch(e=>{throw pi=null,e})}var pi=null;function ip(t){return pi=pi||np(t),pi}/**
 * @license
 * Copyright 2020 Google LLC.
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */var rp=new ot(5e3,15e3),sp="__/auth/iframe",op="emulator/auth/iframe",ap={style:{position:"absolute",top:"-100px",width:"1px",height:"1px"},"aria-hidden":"true",tabindex:"-1"},cp=new Map([["identitytoolkit.googleapis.com","p"],["staging-identitytoolkit.sandbox.googleapis.com","s"],["test-identitytoolkit.sandbox.googleapis.com","t"]]);function lp(t){let e=t.config;E(e.authDomain,t,"auth-domain-config-required");let n=e.emulator?Ns(e,op):`https://${t.config.authDomain}/${sp}`,i={apiKey:e.apiKey,appName:t.name,v:Ge},r=cp.get(t.config.apiHost);r&&(i.eid=r);let s=t._getFrameworks();return s.length&&(i.fw=s.join(",")),`${n}?${Ve(i).slice(1)}`}async function up(t){let e=await ip(t),n=ke().gapi;return E(n,t,"internal-error"),e.open({where:document.body,url:lp(t),messageHandlersFilter:n.iframes.CROSS_ORIGIN_IFRAMES_FILTER,attributes:ap,dontclear:!0},i=>new Promise(async(r,s)=>{await i.restyle({setHideOnLeave:!1});let o=ye(t,"network-request-failed"),a=ke().setTimeout(()=>{s(o)},rp.get());function c(){ke().clearTimeout(a),r(i)}i.ping(c).then(c,()=>{s(o)})}))}/**
 * @license
 * Copyright 2020 Google LLC.
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */var hp={location:"yes",resizable:"yes",statusbar:"yes",toolbar:"no"},dp=500,fp=600,pp="_blank",mp="http://localhost",Li=class{constructor(e){this.window=e,this.associatedEvent=null}close(){if(this.window)try{this.window.close()}catch{}}};function _p(t,e,n,i=dp,r=fp){let s=Math.max((window.screen.availHeight-r)/2,0).toString(),o=Math.max((window.screen.availWidth-i)/2,0).toString(),a="",c=Object.assign(Object.assign({},hp),{width:i.toString(),height:r.toString(),top:s,left:o}),l=J().toLowerCase();n&&(a=Fc(l)?pp:n),xc(l)&&(e=e||mp,c.scrollbars="yes");let d=Object.entries(c).reduce((u,[f,m])=>`${u}${f}=${m},`,"");if($d(l)&&a!=="_self")return gp(e||"",a),new Li(null);let h=window.open(e||"",a,d);E(h,t,"popup-blocked");try{h.focus()}catch{}return new Li(h)}function gp(t,e){let n=document.createElement("a");n.href=t,n.target=e;let i=document.createEvent("MouseEvent");i.initMouseEvent("click",!0,!0,window,1,0,0,0,0,!1,!1,!1,!1,1,null),n.dispatchEvent(i)}/**
 * @license
 * Copyright 2021 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */var yp="__/auth/handler",vp="emulator/auth/handler",wp=encodeURIComponent("fac");async function Ic(t,e,n,i,r,s){E(t.config.authDomain,t,"auth-domain-config-required"),E(t.config.apiKey,t,"invalid-api-key");let o={apiKey:t.config.apiKey,appName:t.name,authType:n,redirectUrl:i,v:Ge,eventId:r};if(e instanceof _n){e.setDefaultLanguage(t.languageCode),o.providerId=e.providerId||"",kt(e.getCustomParameters())||(o.customParameters=JSON.stringify(e.getCustomParameters()));for(let[d,h]of Object.entries(s||{}))o[d]=h}if(e instanceof lt){let d=e.getScopes().filter(h=>h!=="");d.length>0&&(o.scopes=d.join(","))}t.tenantId&&(o.tid=t.tenantId);let a=o;for(let d of Object.keys(a))a[d]===void 0&&delete a[d];let c=await t._getAppCheckToken(),l=c?`#${wp}=${encodeURIComponent(c)}`:"";return`${Ep(t)}?${Ve(a).slice(1)}${l}`}function Ep({config:t}){return t.emulator?Ns(t,vp):`https://${t.authDomain}/${yp}`}/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */var ls="webStorageSupport",Cs=class{constructor(){this.eventManagers={},this.iframes={},this.originValidationPromises={},this._redirectPersistence=xs,this._completeRedirectFn=zf,this._overrideRedirectResult=Gf}async _openPopup(e,n,i,r){var s;De((s=this.eventManagers[e._key()])===null||s===void 0?void 0:s.manager,"_initialize() not called before _openPopup()");let o=await Ic(e,n,i,us(),r);return _p(e,o,Ms())}async _openRedirect(e,n,i,r){await this._originValidation(e);let s=await Ic(e,n,i,us(),r);return Sf(s),new Promise(()=>{})}_initialize(e){let n=e._key();if(this.eventManagers[n]){let{manager:r,promise:s}=this.eventManagers[n];return r?Promise.resolve(r):(De(s,"If manager is not set, promise should be"),s)}let i=this.initAndGetManager(e);return this.eventManagers[n]={promise:i},i.catch(()=>{delete this.eventManagers[n]}),i}async initAndGetManager(e){let n=await up(e),i=new Ts(e);return n.register("authEvent",r=>(E(r?.authEvent,e,"invalid-auth-event"),{status:i.onEvent(r.authEvent)?"ACK":"ERROR"}),gapi.iframes.CROSS_ORIGIN_IFRAMES_FILTER),this.eventManagers[e._key()]={manager:i},this.iframes[e._key()]=n,i}_isIframeWebStorageSupported(e,n){this.iframes[e._key()].send(ls,{type:ls},r=>{var s;let o=(s=r?.[0])===null||s===void 0?void 0:s[ls];o!==void 0&&n(!!o),he(e,"internal-error")},gapi.iframes.CROSS_ORIGIN_IFRAMES_FILTER)}_originValidation(e){let n=e._key();return this.originValidationPromises[n]||(this.originValidationPromises[n]=Zf(e)),this.originValidationPromises[n]}get _shouldInitProactively(){return Hc()||Mc()||Os()}},rl=Cs,xi=class{constructor(e){this.factorId=e}_process(e,n,i){switch(n.type){case"enroll":return this._finalizeEnroll(e,n.credential,i);case"signin":return this._finalizeSignIn(e,n.credential);default:return Se("unexpected MultiFactorSessionType")}}},Ss=class t extends xi{constructor(e){super("phone"),this.credential=e}static _fromCredential(e){return new t(e)}_finalizeEnroll(e,n,i){return vf(e,{idToken:n,displayName:i,phoneVerificationInfo:this.credential._makeVerificationRequest()})}_finalizeSignIn(e,n){return xf(e,{mfaPendingCredential:n,phoneVerificationInfo:this.credential._makeVerificationRequest()})}},Mi=class{constructor(){}static assertion(e){return Ss._fromCredential(e)}};Mi.FACTOR_ID="phone";var Fi=class{static assertionForEnrollment(e,n){return Ui._fromSecret(e,n)}static assertionForSignIn(e,n){return Ui._fromEnrollmentId(e,n)}static async generateSecret(e){var n;let i=e;E(typeof((n=i.user)===null||n===void 0?void 0:n.auth)<"u","internal-error");let r=await wf(i.user.auth,{idToken:i.credential,totpEnrollmentInfo:{}});return Wi._fromStartTotpMfaEnrollmentResponse(r,i.user.auth)}};Fi.FACTOR_ID="totp";var Ui=class t extends xi{constructor(e,n,i){super("totp"),this.otp=e,this.enrollmentId=n,this.secret=i}static _fromSecret(e,n){return new t(n,void 0,e)}static _fromEnrollmentId(e,n){return new t(n,e)}async _finalizeEnroll(e,n,i){return E(typeof this.secret<"u",e,"argument-error"),Ef(e,{idToken:n,displayName:i,totpVerificationInfo:this.secret._makeTotpVerificationInfo(this.otp)})}async _finalizeSignIn(e,n){E(this.enrollmentId!==void 0&&this.otp!==void 0,e,"argument-error");let i={verificationCode:this.otp};return Mf(e,{mfaPendingCredential:n,mfaEnrollmentId:this.enrollmentId,totpVerificationInfo:i})}},Wi=class t{constructor(e,n,i,r,s,o,a){this.sessionInfo=o,this.auth=a,this.secretKey=e,this.hashingAlgorithm=n,this.codeLength=i,this.codeIntervalSeconds=r,this.enrollmentCompletionDeadline=s}static _fromStartTotpMfaEnrollmentResponse(e,n){return new t(e.totpSessionInfo.sharedSecretKey,e.totpSessionInfo.hashingAlgorithm,e.totpSessionInfo.verificationCodeLength,e.totpSessionInfo.periodSec,new Date(e.totpSessionInfo.finalizeEnrollmentTime).toUTCString(),e.totpSessionInfo.sessionInfo,n)}_makeTotpVerificationInfo(e){return{sessionInfo:this.sessionInfo,verificationCode:e}}generateQrCodeUrl(e,n){var i;let r=!1;return(li(e)||li(n))&&(r=!0),r&&(li(e)&&(e=((i=this.auth.currentUser)===null||i===void 0?void 0:i.email)||"unknownuser"),li(n)&&(n=this.auth.name)),`otpauth://totp/${n}:${e}?secret=${this.secretKey}&issuer=${n}&algorithm=${this.hashingAlgorithm}&digits=${this.codeLength}`}};function li(t){return typeof t>"u"||t?.length===0}var bc="@firebase/auth",Tc="1.10.8";/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */var ks=class{constructor(e){this.auth=e,this.internalListeners=new Map}getUid(){var e;return this.assertAuthConfigured(),((e=this.auth.currentUser)===null||e===void 0?void 0:e.uid)||null}async getToken(e){return this.assertAuthConfigured(),await this.auth._initializationPromise,this.auth.currentUser?{accessToken:await this.auth.currentUser.getIdToken(e)}:null}addAuthTokenListener(e){if(this.assertAuthConfigured(),this.internalListeners.has(e))return;let n=this.auth.onIdTokenChanged(i=>{e(i?.stsTokenManager.accessToken||null)});this.internalListeners.set(e,n),this.updateProactiveRefresh()}removeAuthTokenListener(e){this.assertAuthConfigured();let n=this.internalListeners.get(e);n&&(this.internalListeners.delete(e),n(),this.updateProactiveRefresh())}assertAuthConfigured(){E(this.auth._initializationPromise,"dependent-sdk-initialized-before-auth")}updateProactiveRefresh(){this.internalListeners.size>0?this.auth._startProactiveRefresh():this.auth._stopProactiveRefresh()}};/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */function Ip(t){switch(t){case"Node":return"node";case"ReactNative":return"rn";case"Worker":return"webworker";case"Cordova":return"cordova";case"WebExtension":return"web-extension";default:return}}function bp(t){Be(new ue("auth",(e,{options:n})=>{let i=e.getProvider("app").getImmediate(),r=e.getProvider("heartbeat"),s=e.getProvider("app-check-internal"),{apiKey:o,authDomain:a}=i.options;E(o&&!o.includes(":"),"invalid-api-key",{appName:i.name});let c={apiKey:o,authDomain:a,clientPlatform:t,apiHost:"identitytoolkit.googleapis.com",tokenApiHost:"securetoken.googleapis.com",apiScheme:"https",sdkClientVersion:Bc(t)},l=new _s(i,r,s,c);return tf(l,n),l},"PUBLIC").setInstantiationMode("EXPLICIT").setInstanceCreatedCallback((e,n,i)=>{e.getProvider("auth-internal").initialize()})),Be(new ue("auth-internal",e=>{let n=ft(e.getProvider("auth").getImmediate());return(i=>new ks(i))(n)},"PRIVATE").setInstantiationMode("EXPLICIT")),ge(bc,Tc,Ip(t)),ge(bc,Tc,"esm2017")}/**
 * @license
 * Copyright 2021 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */var Tp=300,Cp=Gr("authIdTokenMaxAge")||Tp,Cc=null,Sp=t=>async e=>{let n=e&&await e.getIdTokenResult(),i=n&&(new Date().getTime()-Date.parse(n.issuedAtTime))/1e3;if(i&&i>Cp)return;let r=n?.token;Cc!==r&&(Cc=r,await fetch(t,{method:r?"POST":"DELETE",headers:r?{Authorization:`Bearer ${r}`}:{}}))};function Us(t=ai()){let e=sn(t,"auth");if(e.isInitialized())return e.getImmediate();let n=$c(t,{popupRedirectResolver:rl,persistence:[tl,Qc,xs]}),i=Gr("authTokenSyncURL");if(i&&typeof isSecureContext=="boolean"&&isSecureContext){let s=new URL(i,location.origin);if(location.origin===s.origin){let o=Sp(s.toString());Jc(n,o,()=>o(n.currentUser)),Yc(n,a=>o(a))}}let r=Hr("auth");return r&&ji(n,`http://${r}`),n}function kp(){var t,e;return(e=(t=document.getElementsByTagName("head"))===null||t===void 0?void 0:t[0])!==null&&e!==void 0?e:document}Jd({loadJS(t){return new Promise((e,n)=>{let i=document.createElement("script");i.setAttribute("src",t),i.onload=e,i.onerror=r=>{let s=ye("internal-error");s.customData=r,n(s)},i.type="text/javascript",i.charset="UTF-8",kp().appendChild(i)})},gapiScript:"https://apis.google.com/js/api.js",recaptchaV2Script:"https://www.google.com/recaptcha/api.js",recaptchaEnterpriseScript:"https://www.google.com/recaptcha/enterprise.js?render="});bp("Browser");var sl="@firebase/database",ol="1.0.20";/**
 * @license
 * Copyright 2019 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */var Go="";function Ap(t){Go=t}/**
 * @license
 * Copyright 2017 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */var $s=class{constructor(e){this.domStorage_=e,this.prefix_="firebase:"}set(e,n){n==null?this.domStorage_.removeItem(this.prefixedName_(e)):this.domStorage_.setItem(this.prefixedName_(e),q(n))}get(e){let n=this.domStorage_.getItem(this.prefixedName_(e));return n==null?null:St(n)}remove(e){this.domStorage_.removeItem(this.prefixedName_(e))}prefixedName_(e){return this.prefix_+e}toString(){return this.domStorage_.toString()}};/**
 * @license
 * Copyright 2017 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */var zs=class{constructor(){this.cache_={},this.isInMemoryStorage=!0}set(e,n){n==null?delete this.cache_[e]:this.cache_[e]=n}get(e){return le(this.cache_,e)?this.cache_[e]:null}remove(e){delete this.cache_[e]}};/**
 * @license
 * Copyright 2017 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */var Wl=function(t){try{if(typeof window<"u"&&typeof window[t]<"u"){let e=window[t];return e.setItem("firebase:sentinel","cache"),e.removeItem("firebase:sentinel"),new $s(e)}}catch{}return new zs},mt=Wl("localStorage"),Ks=Wl("sessionStorage");/**
 * @license
 * Copyright 2017 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */var Lt=new je("@firebase/database"),Vl=(function(){let t=1;return function(){return t++}})(),jl=function(t){let e=za(t),n=new Zn;n.update(e);let i=n.digest();return ei.encodeByteArray(i)},Hn=function(...t){let e="";for(let n=0;n<t.length;n++){let i=t[n];Array.isArray(i)||i&&typeof i=="object"&&typeof i.length=="number"?e+=Hn.apply(null,i):typeof i=="object"?e+=q(i):e+=i,e+=" "}return e},_t=null,al=!0,Rp=function(t,e){_(!e||t===!0||t===!1,"Can't turn on custom loggers persistently."),t===!0?(Lt.logLevel=D.VERBOSE,_t=Lt.log.bind(Lt),e&&Ks.set("logging_enabled",!0)):typeof t=="function"?_t=t:(_t=null,Ks.remove("logging_enabled"))},K=function(...t){if(al===!0&&(al=!1,_t===null&&Ks.get("logging_enabled")===!0&&Rp(!0)),_t){let e=Hn.apply(null,t);_t(e)}},Bn=function(t){return function(...e){K(t,...e)}},Ys=function(...t){let e="FIREBASE INTERNAL ERROR: "+Hn(...t);Lt.error(e)},xe=function(...t){let e=`FIREBASE FATAL ERROR: ${Hn(...t)}`;throw Lt.error(e),new Error(e)},ne=function(...t){let e="FIREBASE WARNING: "+Hn(...t);Lt.warn(e)},Np=function(){typeof window<"u"&&window.location&&window.location.protocol&&window.location.protocol.indexOf("https:")!==-1&&ne("Insecure Firebase access from a secure page. Please use https in calls to new Firebase().")},gr=function(t){return typeof t=="number"&&(t!==t||t===Number.POSITIVE_INFINITY||t===Number.NEGATIVE_INFINITY)},Pp=function(t){if(be()||document.readyState==="complete")t();else{let e=!1,n=function(){if(!document.body){setTimeout(n,Math.floor(10));return}e||(e=!0,t())};document.addEventListener?(document.addEventListener("DOMContentLoaded",n,!1),window.addEventListener("load",n,!1)):document.attachEvent&&(document.attachEvent("onreadystatechange",()=>{document.readyState==="complete"&&n()}),window.attachEvent("onload",n))}},yt="[MIN_NAME]",Xe="[MAX_NAME]",Et=function(t,e){if(t===e)return 0;if(t===yt||e===Xe)return-1;if(e===yt||t===Xe)return 1;{let n=cl(t),i=cl(e);return n!==null?i!==null?n-i===0?t.length-e.length:n-i:-1:i!==null?1:t<e?-1:1}},Op=function(t,e){return t===e?0:t<e?-1:1},bn=function(t,e){if(e&&t in e)return e[t];throw new Error("Missing required key ("+t+") in object: "+q(e))},qo=function(t){if(typeof t!="object"||t===null)return q(t);let e=[];for(let i in t)e.push(i);e.sort();let n="{";for(let i=0;i<e.length;i++)i!==0&&(n+=","),n+=q(e[i]),n+=":",n+=qo(t[e[i]]);return n+="}",n},Hl=function(t,e){let n=t.length;if(n<=e)return[t];let i=[];for(let r=0;r<n;r+=e)r+e>n?i.push(t.substring(r,n)):i.push(t.substring(r,r+e));return i};function Y(t,e){for(let n in t)t.hasOwnProperty(n)&&e(n,t[n])}var Bl=function(t){_(!gr(t),"Invalid JSON number");let e=11,n=52,i=(1<<e-1)-1,r,s,o,a,c;t===0?(s=0,o=0,r=1/t===-1/0?1:0):(r=t<0,t=Math.abs(t),t>=Math.pow(2,1-i)?(a=Math.min(Math.floor(Math.log(t)/Math.LN2),i),s=a+i,o=Math.round(t*Math.pow(2,n-a)-Math.pow(2,n))):(s=0,o=Math.round(t/Math.pow(2,1-i-n))));let l=[];for(c=n;c;c-=1)l.push(o%2?1:0),o=Math.floor(o/2);for(c=e;c;c-=1)l.push(s%2?1:0),s=Math.floor(s/2);l.push(r?1:0),l.reverse();let d=l.join(""),h="";for(c=0;c<64;c+=8){let u=parseInt(d.substr(c,8),2).toString(16);u.length===1&&(u="0"+u),h=h+u}return h.toLowerCase()},Dp=function(){return!!(typeof window=="object"&&window.chrome&&window.chrome.extension&&!/^chrome/.test(window.location.href))},Lp=function(){return typeof Windows=="object"&&typeof Windows.UI=="object"};function xp(t,e){let n="Unknown Error";t==="too_big"?n="The data requested exceeds the maximum size that can be accessed with a single request.":t==="permission_denied"?n="Client doesn't have permission to access the desired data.":t==="unavailable"&&(n="The service is unavailable");let i=new Error(t+" at "+e._path.toString()+": "+n);return i.code=t.toUpperCase(),i}var Mp=new RegExp("^-?(0*)\\d{1,10}$"),Fp=-2147483648,Up=2147483647,cl=function(t){if(Mp.test(t)){let e=Number(t);if(e>=Fp&&e<=Up)return e}return null},Bt=function(t){try{t()}catch(e){setTimeout(()=>{let n=e.stack||"";throw ne("Exception was thrown by user callback.",n),e},Math.floor(0))}},Wp=function(){return(typeof window=="object"&&window.navigator&&window.navigator.userAgent||"").search(/googlebot|google webmaster tools|bingbot|yahoo! slurp|baiduspider|yandexbot|duckduckbot/i)>=0},kn=function(t,e){let n=setTimeout(t,e);return typeof n=="number"&&typeof Deno<"u"&&Deno.unrefTimer?Deno.unrefTimer(n):typeof n=="object"&&n.unref&&n.unref(),n};/**
 * @license
 * Copyright 2021 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */var Js=class{constructor(e,n){this.appCheckProvider=n,this.appName=e.name,se(e)&&e.settings.appCheckToken&&(this.serverAppAppCheckToken=e.settings.appCheckToken),this.appCheck=n?.getImmediate({optional:!0}),this.appCheck||n?.get().then(i=>this.appCheck=i)}getToken(e){if(this.serverAppAppCheckToken){if(e)throw new Error("Attempted reuse of `FirebaseServerApp.appCheckToken` after previous usage failed.");return Promise.resolve({token:this.serverAppAppCheckToken})}return this.appCheck?this.appCheck.getToken(e):new Promise((n,i)=>{setTimeout(()=>{this.appCheck?this.getToken(e).then(n,i):n(null)},0)})}addTokenChangeListener(e){var n;(n=this.appCheckProvider)===null||n===void 0||n.get().then(i=>i.addTokenListener(e))}notifyForInvalidToken(){ne(`Provided AppCheck credentials for the app named "${this.appName}" are invalid. This usually indicates your app was not initialized correctly.`)}};/**
 * @license
 * Copyright 2017 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */var Qs=class{constructor(e,n,i){this.appName_=e,this.firebaseOptions_=n,this.authProvider_=i,this.auth_=null,this.auth_=i.getImmediate({optional:!0}),this.auth_||i.onInit(r=>this.auth_=r)}getToken(e){return this.auth_?this.auth_.getToken(e).catch(n=>n&&n.code==="auth/token-not-initialized"?(K("Got auth/token-not-initialized error.  Treating as null token."),null):Promise.reject(n)):new Promise((n,i)=>{setTimeout(()=>{this.auth_?this.getToken(e).then(n,i):n(null)},0)})}addTokenChangeListener(e){this.auth_?this.auth_.addAuthTokenListener(e):this.authProvider_.get().then(n=>n.addAuthTokenListener(e))}removeTokenChangeListener(e){this.authProvider_.get().then(n=>n.removeAuthTokenListener(e))}notifyForInvalidToken(){let e='Provided authentication credentials for the app named "'+this.appName_+'" are invalid. This usually indicates your app was not initialized correctly. ';"credential"in this.firebaseOptions_?e+='Make sure the "credential" property provided to initializeApp() is authorized to access the specified "databaseURL" and is from the correct project.':"serviceAccount"in this.firebaseOptions_?e+='Make sure the "serviceAccount" property provided to initializeApp() is authorized to access the specified "databaseURL" and is from the correct project.':e+='Make sure the "apiKey" and "databaseURL" properties provided to initializeApp() match the values provided for your app at https://console.firebase.google.com/.',ne(e)}},Ye=class{constructor(e){this.accessToken=e}getToken(e){return Promise.resolve({accessToken:this.accessToken})}addTokenChangeListener(e){e(this.accessToken)}removeTokenChangeListener(e){}notifyForInvalidToken(){}};Ye.OWNER="owner";/**
 * @license
 * Copyright 2017 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */var Gi="5",Gl="v",ql="s",$l="r",zl="f",Kl=/(console\.firebase|firebase-console-\w+\.corp|firebase\.corp)\.google\.com/,Yl="ls",Jl="p",Xs="ac",Ql="websocket",Xl="long_polling";/**
 * @license
 * Copyright 2017 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */var qi=class{constructor(e,n,i,r,s=!1,o="",a=!1,c=!1,l=null){this.secure=n,this.namespace=i,this.webSocketOnly=r,this.nodeAdmin=s,this.persistenceKey=o,this.includeNamespaceInQueryParams=a,this.isUsingEmulator=c,this.emulatorOptions=l,this._host=e.toLowerCase(),this._domain=this._host.substr(this._host.indexOf(".")+1),this.internalHost=mt.get("host:"+e)||this._host}isCacheableHost(){return this.internalHost.substr(0,2)==="s-"}isCustomHost(){return this._domain!=="firebaseio.com"&&this._domain!=="firebaseio-demo.com"}get host(){return this._host}set host(e){e!==this.internalHost&&(this.internalHost=e,this.isCacheableHost()&&mt.set("host:"+this._host,this.internalHost))}toString(){let e=this.toURLString();return this.persistenceKey&&(e+="<"+this.persistenceKey+">"),e}toURLString(){let e=this.secure?"https://":"http://",n=this.includeNamespaceInQueryParams?`?ns=${this.namespace}`:"";return`${e}${this.host}/${n}`}};function Vp(t){return t.host!==t.internalHost||t.isCustomHost()||t.includeNamespaceInQueryParams}function Zl(t,e,n){_(typeof e=="string","typeof type must == string"),_(typeof n=="object","typeof params must == object");let i;if(e===Ql)i=(t.secure?"wss://":"ws://")+t.internalHost+"/.ws?";else if(e===Xl)i=(t.secure?"https://":"http://")+t.internalHost+"/.lp?";else throw new Error("Unknown connection type: "+e);Vp(t)&&(n.ns=t.namespace);let r=[];return Y(n,(s,o)=>{r.push(s+"="+o)}),i+r.join("&")}/**
 * @license
 * Copyright 2017 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */var Zs=class{constructor(){this.counters_={}}incrementCounter(e,n=1){le(this.counters_,e)||(this.counters_[e]=0),this.counters_[e]+=n}get(){return La(this.counters_)}};/**
 * @license
 * Copyright 2017 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */var Ws={},Vs={};function $o(t){let e=t.toString();return Ws[e]||(Ws[e]=new Zs),Ws[e]}function jp(t,e){let n=t.toString();return Vs[n]||(Vs[n]=e()),Vs[n]}/**
 * @license
 * Copyright 2017 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */var eo=class{constructor(e){this.onMessage_=e,this.pendingResponses=[],this.currentResponseNum=0,this.closeAfterResponse=-1,this.onClose=null}closeAfter(e,n){this.closeAfterResponse=e,this.onClose=n,this.closeAfterResponse<this.currentResponseNum&&(this.onClose(),this.onClose=null)}handleResponse(e,n){for(this.pendingResponses[e]=n;this.pendingResponses[this.currentResponseNum];){let i=this.pendingResponses[this.currentResponseNum];delete this.pendingResponses[this.currentResponseNum];for(let r=0;r<i.length;++r)i[r]&&Bt(()=>{this.onMessage_(i[r])});if(this.currentResponseNum===this.closeAfterResponse){this.onClose&&(this.onClose(),this.onClose=null);break}this.currentResponseNum++}}};/**
 * @license
 * Copyright 2017 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */var ll="start",Hp="close",Bp="pLPCommand",Gp="pRTLPCB",eu="id",tu="pw",nu="ser",qp="cb",$p="seg",zp="ts",Kp="d",Yp="dframe",iu=1870,ru=30,Jp=iu-ru,Qp=25e3,Xp=3e4,to=class t{constructor(e,n,i,r,s,o,a){this.connId=e,this.repoInfo=n,this.applicationId=i,this.appCheckToken=r,this.authToken=s,this.transportSessionId=o,this.lastSessionId=a,this.bytesSent=0,this.bytesReceived=0,this.everConnected_=!1,this.log_=Bn(e),this.stats_=$o(n),this.urlFn=c=>(this.appCheckToken&&(c[Xs]=this.appCheckToken),Zl(n,Xl,c))}open(e,n){this.curSegmentNum=0,this.onDisconnect_=n,this.myPacketOrderer=new eo(e),this.isClosed_=!1,this.connectTimeoutTimer_=setTimeout(()=>{this.log_("Timed out trying to connect."),this.onClosed_(),this.connectTimeoutTimer_=null},Math.floor(Xp)),Pp(()=>{if(this.isClosed_)return;this.scriptTagHolder=new no((...s)=>{let[o,a,c,l,d]=s;if(this.incrementIncomingBytes_(s),!!this.scriptTagHolder)if(this.connectTimeoutTimer_&&(clearTimeout(this.connectTimeoutTimer_),this.connectTimeoutTimer_=null),this.everConnected_=!0,o===ll)this.id=a,this.password=c;else if(o===Hp)a?(this.scriptTagHolder.sendNewPolls=!1,this.myPacketOrderer.closeAfter(a,()=>{this.onClosed_()})):this.onClosed_();else throw new Error("Unrecognized command received: "+o)},(...s)=>{let[o,a]=s;this.incrementIncomingBytes_(s),this.myPacketOrderer.handleResponse(o,a)},()=>{this.onClosed_()},this.urlFn);let i={};i[ll]="t",i[nu]=Math.floor(Math.random()*1e8),this.scriptTagHolder.uniqueCallbackIdentifier&&(i[qp]=this.scriptTagHolder.uniqueCallbackIdentifier),i[Gl]=Gi,this.transportSessionId&&(i[ql]=this.transportSessionId),this.lastSessionId&&(i[Yl]=this.lastSessionId),this.applicationId&&(i[Jl]=this.applicationId),this.appCheckToken&&(i[Xs]=this.appCheckToken),typeof location<"u"&&location.hostname&&Kl.test(location.hostname)&&(i[$l]=zl);let r=this.urlFn(i);this.log_("Connecting via long-poll to "+r),this.scriptTagHolder.addTag(r,()=>{})})}start(){this.scriptTagHolder.startLongPoll(this.id,this.password),this.addDisconnectPingFrame(this.id,this.password)}static forceAllow(){t.forceAllow_=!0}static forceDisallow(){t.forceDisallow_=!0}static isAvailable(){return be()?!1:t.forceAllow_?!0:!t.forceDisallow_&&typeof document<"u"&&document.createElement!=null&&!Dp()&&!Lp()}markConnectionHealthy(){}shutdown_(){this.isClosed_=!0,this.scriptTagHolder&&(this.scriptTagHolder.close(),this.scriptTagHolder=null),this.myDisconnFrame&&(document.body.removeChild(this.myDisconnFrame),this.myDisconnFrame=null),this.connectTimeoutTimer_&&(clearTimeout(this.connectTimeoutTimer_),this.connectTimeoutTimer_=null)}onClosed_(){this.isClosed_||(this.log_("Longpoll is closing itself"),this.shutdown_(),this.onDisconnect_&&(this.onDisconnect_(this.everConnected_),this.onDisconnect_=null))}close(){this.isClosed_||(this.log_("Longpoll is being closed."),this.shutdown_())}send(e){let n=q(e);this.bytesSent+=n.length,this.stats_.incrementCounter("bytes_sent",n.length);let i=Vr(n),r=Hl(i,Jp);for(let s=0;s<r.length;s++)this.scriptTagHolder.enqueueSegment(this.curSegmentNum,r.length,r[s]),this.curSegmentNum++}addDisconnectPingFrame(e,n){if(be())return;this.myDisconnFrame=document.createElement("iframe");let i={};i[Yp]="t",i[eu]=e,i[tu]=n,this.myDisconnFrame.src=this.urlFn(i),this.myDisconnFrame.style.display="none",document.body.appendChild(this.myDisconnFrame)}incrementIncomingBytes_(e){let n=q(e).length;this.bytesReceived+=n,this.stats_.incrementCounter("bytes_received",n)}},no=class t{constructor(e,n,i,r){if(this.onDisconnect=i,this.urlFn=r,this.outstandingRequests=new Set,this.pendingSegs=[],this.currentSerial=Math.floor(Math.random()*1e8),this.sendNewPolls=!0,be())this.commandCB=e,this.onMessageCB=n;else{this.uniqueCallbackIdentifier=Vl(),window[Bp+this.uniqueCallbackIdentifier]=e,window[Gp+this.uniqueCallbackIdentifier]=n,this.myIFrame=t.createIFrame_();let s="";this.myIFrame.src&&this.myIFrame.src.substr(0,11)==="javascript:"&&(s='<script>document.domain="'+document.domain+'";<\/script>');let o="<html><body>"+s+"</body></html>";try{this.myIFrame.doc.open(),this.myIFrame.doc.write(o),this.myIFrame.doc.close()}catch(a){K("frame writing exception"),a.stack&&K(a.stack),K(a)}}}static createIFrame_(){let e=document.createElement("iframe");if(e.style.display="none",document.body){document.body.appendChild(e);try{e.contentWindow.document||K("No IE domain setting required")}catch{let i=document.domain;e.src="javascript:void((function(){document.open();document.domain='"+i+"';document.close();})())"}}else throw"Document body has not initialized. Wait to initialize Firebase until after the document is ready.";return e.contentDocument?e.doc=e.contentDocument:e.contentWindow?e.doc=e.contentWindow.document:e.document&&(e.doc=e.document),e}close(){this.alive=!1,this.myIFrame&&(this.myIFrame.doc.body.textContent="",setTimeout(()=>{this.myIFrame!==null&&(document.body.removeChild(this.myIFrame),this.myIFrame=null)},Math.floor(0)));let e=this.onDisconnect;e&&(this.onDisconnect=null,e())}startLongPoll(e,n){for(this.myID=e,this.myPW=n,this.alive=!0;this.newRequest_(););}newRequest_(){if(this.alive&&this.sendNewPolls&&this.outstandingRequests.size<(this.pendingSegs.length>0?2:1)){this.currentSerial++;let e={};e[eu]=this.myID,e[tu]=this.myPW,e[nu]=this.currentSerial;let n=this.urlFn(e),i="",r=0;for(;this.pendingSegs.length>0&&this.pendingSegs[0].d.length+ru+i.length<=iu;){let o=this.pendingSegs.shift();i=i+"&"+$p+r+"="+o.seg+"&"+zp+r+"="+o.ts+"&"+Kp+r+"="+o.d,r++}return n=n+i,this.addLongPollTag_(n,this.currentSerial),!0}else return!1}enqueueSegment(e,n,i){this.pendingSegs.push({seg:e,ts:n,d:i}),this.alive&&this.newRequest_()}addLongPollTag_(e,n){this.outstandingRequests.add(n);let i=()=>{this.outstandingRequests.delete(n),this.newRequest_()},r=setTimeout(i,Math.floor(Qp)),s=()=>{clearTimeout(r),i()};this.addTag(e,s)}addTag(e,n){be()?this.doNodeLongPoll(e,n):setTimeout(()=>{try{if(!this.sendNewPolls)return;let i=this.myIFrame.doc.createElement("script");i.type="text/javascript",i.async=!0,i.src=e,i.onload=i.onreadystatechange=function(){let r=i.readyState;(!r||r==="loaded"||r==="complete")&&(i.onload=i.onreadystatechange=null,i.parentNode&&i.parentNode.removeChild(i),n())},i.onerror=()=>{K("Long-poll script failed to load: "+e),this.sendNewPolls=!1,this.close()},this.myIFrame.doc.body.appendChild(i)}catch{}},Math.floor(1))}};/**
 * @license
 * Copyright 2017 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */var Zp=16384,em=45e3,$i=null;typeof MozWebSocket<"u"?$i=MozWebSocket:typeof WebSocket<"u"&&($i=WebSocket);var Le=class t{constructor(e,n,i,r,s,o,a){this.connId=e,this.applicationId=i,this.appCheckToken=r,this.authToken=s,this.keepaliveTimer=null,this.frames=null,this.totalFrames=0,this.bytesSent=0,this.bytesReceived=0,this.log_=Bn(this.connId),this.stats_=$o(n),this.connURL=t.connectionURL_(n,o,a,r,i),this.nodeAdmin=n.nodeAdmin}static connectionURL_(e,n,i,r,s){let o={};return o[Gl]=Gi,!be()&&typeof location<"u"&&location.hostname&&Kl.test(location.hostname)&&(o[$l]=zl),n&&(o[ql]=n),i&&(o[Yl]=i),r&&(o[Xs]=r),s&&(o[Jl]=s),Zl(e,Ql,o)}open(e,n){this.onDisconnect=n,this.onMessage=e,this.log_("Websocket connecting to "+this.connURL),this.everConnected_=!1,mt.set("previous_websocket_failure",!0);try{let i;if(be()){let r=this.nodeAdmin?"AdminNode":"Node";i={headers:{"User-Agent":`Firebase/${Gi}/${Go}/${process.platform}/${r}`,"X-Firebase-GMPID":this.applicationId||""}},this.authToken&&(i.headers.Authorization=`Bearer ${this.authToken}`),this.appCheckToken&&(i.headers["X-Firebase-AppCheck"]=this.appCheckToken);let s=process.env,o=this.connURL.indexOf("wss://")===0?s.HTTPS_PROXY||s.https_proxy:s.HTTP_PROXY||s.http_proxy;o&&(i.proxy={origin:o})}this.mySock=new $i(this.connURL,[],i)}catch(i){this.log_("Error instantiating WebSocket.");let r=i.message||i.data;r&&this.log_(r),this.onClosed_();return}this.mySock.onopen=()=>{this.log_("Websocket connected."),this.everConnected_=!0},this.mySock.onclose=()=>{this.log_("Websocket connection was disconnected."),this.mySock=null,this.onClosed_()},this.mySock.onmessage=i=>{this.handleIncomingFrame(i)},this.mySock.onerror=i=>{this.log_("WebSocket error.  Closing connection.");let r=i.message||i.data;r&&this.log_(r),this.onClosed_()}}start(){}static forceDisallow(){t.forceDisallow_=!0}static isAvailable(){let e=!1;if(typeof navigator<"u"&&navigator.userAgent){let n=/Android ([0-9]{0,}\.[0-9]{0,})/,i=navigator.userAgent.match(n);i&&i.length>1&&parseFloat(i[1])<4.4&&(e=!0)}return!e&&$i!==null&&!t.forceDisallow_}static previouslyFailed(){return mt.isInMemoryStorage||mt.get("previous_websocket_failure")===!0}markConnectionHealthy(){mt.remove("previous_websocket_failure")}appendFrame_(e){if(this.frames.push(e),this.frames.length===this.totalFrames){let n=this.frames.join("");this.frames=null;let i=St(n);this.onMessage(i)}}handleNewFrameCount_(e){this.totalFrames=e,this.frames=[]}extractFrameCount_(e){if(_(this.frames===null,"We already have a frame buffer"),e.length<=6){let n=Number(e);if(!isNaN(n))return this.handleNewFrameCount_(n),null}return this.handleNewFrameCount_(1),e}handleIncomingFrame(e){if(this.mySock===null)return;let n=e.data;if(this.bytesReceived+=n.length,this.stats_.incrementCounter("bytes_received",n.length),this.resetKeepAlive(),this.frames!==null)this.appendFrame_(n);else{let i=this.extractFrameCount_(n);i!==null&&this.appendFrame_(i)}}send(e){this.resetKeepAlive();let n=q(e);this.bytesSent+=n.length,this.stats_.incrementCounter("bytes_sent",n.length);let i=Hl(n,Zp);i.length>1&&this.sendString_(String(i.length));for(let r=0;r<i.length;r++)this.sendString_(i[r])}shutdown_(){this.isClosed_=!0,this.keepaliveTimer&&(clearInterval(this.keepaliveTimer),this.keepaliveTimer=null),this.mySock&&(this.mySock.close(),this.mySock=null)}onClosed_(){this.isClosed_||(this.log_("WebSocket is closing itself"),this.shutdown_(),this.onDisconnect&&(this.onDisconnect(this.everConnected_),this.onDisconnect=null))}close(){this.isClosed_||(this.log_("WebSocket is being closed"),this.shutdown_())}resetKeepAlive(){clearInterval(this.keepaliveTimer),this.keepaliveTimer=setInterval(()=>{this.mySock&&this.sendString_("0"),this.resetKeepAlive()},Math.floor(em))}sendString_(e){try{this.mySock.send(e)}catch(n){this.log_("Exception thrown from WebSocket.send():",n.message||n.data,"Closing connection."),setTimeout(this.onClosed_.bind(this),0)}}};Le.responsesRequiredToBeHealthy=2;Le.healthyTimeout=3e4;/**
 * @license
 * Copyright 2017 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */var zi=class t{static get ALL_TRANSPORTS(){return[to,Le]}static get IS_TRANSPORT_INITIALIZED(){return this.globalTransportInitialized_}constructor(e){this.initTransports_(e)}initTransports_(e){let n=Le&&Le.isAvailable(),i=n&&!Le.previouslyFailed();if(e.webSocketOnly&&(n||ne("wss:// URL used, but browser isn't known to support websockets.  Trying anyway."),i=!0),i)this.transports_=[Le];else{let r=this.transports_=[];for(let s of t.ALL_TRANSPORTS)s&&s.isAvailable()&&r.push(s);t.globalTransportInitialized_=!0}}initialTransport(){if(this.transports_.length>0)return this.transports_[0];throw new Error("No transports available")}upgradeTransport(){return this.transports_.length>1?this.transports_[1]:null}};zi.globalTransportInitialized_=!1;/**
 * @license
 * Copyright 2017 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */var tm=6e4,nm=5e3,im=10*1024,rm=100*1024,js="t",ul="d",sm="s",hl="r",om="e",dl="o",fl="a",pl="n",ml="p",am="h",io=class{constructor(e,n,i,r,s,o,a,c,l,d){this.id=e,this.repoInfo_=n,this.applicationId_=i,this.appCheckToken_=r,this.authToken_=s,this.onMessage_=o,this.onReady_=a,this.onDisconnect_=c,this.onKill_=l,this.lastSessionId=d,this.connectionCount=0,this.pendingDataMessages=[],this.state_=0,this.log_=Bn("c:"+this.id+":"),this.transportManager_=new zi(n),this.log_("Connection created"),this.start_()}start_(){let e=this.transportManager_.initialTransport();this.conn_=new e(this.nextTransportId_(),this.repoInfo_,this.applicationId_,this.appCheckToken_,this.authToken_,null,this.lastSessionId),this.primaryResponsesRequired_=e.responsesRequiredToBeHealthy||0;let n=this.connReceiver_(this.conn_),i=this.disconnReceiver_(this.conn_);this.tx_=this.conn_,this.rx_=this.conn_,this.secondaryConn_=null,this.isHealthy_=!1,setTimeout(()=>{this.conn_&&this.conn_.open(n,i)},Math.floor(0));let r=e.healthyTimeout||0;r>0&&(this.healthyTimeout_=kn(()=>{this.healthyTimeout_=null,this.isHealthy_||(this.conn_&&this.conn_.bytesReceived>rm?(this.log_("Connection exceeded healthy timeout but has received "+this.conn_.bytesReceived+" bytes.  Marking connection healthy."),this.isHealthy_=!0,this.conn_.markConnectionHealthy()):this.conn_&&this.conn_.bytesSent>im?this.log_("Connection exceeded healthy timeout but has sent "+this.conn_.bytesSent+" bytes.  Leaving connection alive."):(this.log_("Closing unhealthy connection after timeout."),this.close()))},Math.floor(r)))}nextTransportId_(){return"c:"+this.id+":"+this.connectionCount++}disconnReceiver_(e){return n=>{e===this.conn_?this.onConnectionLost_(n):e===this.secondaryConn_?(this.log_("Secondary connection lost."),this.onSecondaryConnectionLost_()):this.log_("closing an old connection")}}connReceiver_(e){return n=>{this.state_!==2&&(e===this.rx_?this.onPrimaryMessageReceived_(n):e===this.secondaryConn_?this.onSecondaryMessageReceived_(n):this.log_("message on old connection"))}}sendRequest(e){let n={t:"d",d:e};this.sendData_(n)}tryCleanupConnection(){this.tx_===this.secondaryConn_&&this.rx_===this.secondaryConn_&&(this.log_("cleaning up and promoting a connection: "+this.secondaryConn_.connId),this.conn_=this.secondaryConn_,this.secondaryConn_=null)}onSecondaryControl_(e){if(js in e){let n=e[js];n===fl?this.upgradeIfSecondaryHealthy_():n===hl?(this.log_("Got a reset on secondary, closing it"),this.secondaryConn_.close(),(this.tx_===this.secondaryConn_||this.rx_===this.secondaryConn_)&&this.close()):n===dl&&(this.log_("got pong on secondary."),this.secondaryResponsesRequired_--,this.upgradeIfSecondaryHealthy_())}}onSecondaryMessageReceived_(e){let n=bn("t",e),i=bn("d",e);if(n==="c")this.onSecondaryControl_(i);else if(n==="d")this.pendingDataMessages.push(i);else throw new Error("Unknown protocol layer: "+n)}upgradeIfSecondaryHealthy_(){this.secondaryResponsesRequired_<=0?(this.log_("Secondary connection is healthy."),this.isHealthy_=!0,this.secondaryConn_.markConnectionHealthy(),this.proceedWithUpgrade_()):(this.log_("sending ping on secondary."),this.secondaryConn_.send({t:"c",d:{t:ml,d:{}}}))}proceedWithUpgrade_(){this.secondaryConn_.start(),this.log_("sending client ack on secondary"),this.secondaryConn_.send({t:"c",d:{t:fl,d:{}}}),this.log_("Ending transmission on primary"),this.conn_.send({t:"c",d:{t:pl,d:{}}}),this.tx_=this.secondaryConn_,this.tryCleanupConnection()}onPrimaryMessageReceived_(e){let n=bn("t",e),i=bn("d",e);n==="c"?this.onControl_(i):n==="d"&&this.onDataMessage_(i)}onDataMessage_(e){this.onPrimaryResponse_(),this.onMessage_(e)}onPrimaryResponse_(){this.isHealthy_||(this.primaryResponsesRequired_--,this.primaryResponsesRequired_<=0&&(this.log_("Primary connection is healthy."),this.isHealthy_=!0,this.conn_.markConnectionHealthy()))}onControl_(e){let n=bn(js,e);if(ul in e){let i=e[ul];if(n===am){let r=Object.assign({},i);this.repoInfo_.isUsingEmulator&&(r.h=this.repoInfo_.host),this.onHandshake_(r)}else if(n===pl){this.log_("recvd end transmission on primary"),this.rx_=this.secondaryConn_;for(let r=0;r<this.pendingDataMessages.length;++r)this.onDataMessage_(this.pendingDataMessages[r]);this.pendingDataMessages=[],this.tryCleanupConnection()}else n===sm?this.onConnectionShutdown_(i):n===hl?this.onReset_(i):n===om?Ys("Server Error: "+i):n===dl?(this.log_("got pong on primary."),this.onPrimaryResponse_(),this.sendPingOnPrimaryIfNecessary_()):Ys("Unknown control packet command: "+n)}}onHandshake_(e){let n=e.ts,i=e.v,r=e.h;this.sessionId=e.s,this.repoInfo_.host=r,this.state_===0&&(this.conn_.start(),this.onConnectionEstablished_(this.conn_,n),Gi!==i&&ne("Protocol version mismatch detected"),this.tryStartUpgrade_())}tryStartUpgrade_(){let e=this.transportManager_.upgradeTransport();e&&this.startUpgrade_(e)}startUpgrade_(e){this.secondaryConn_=new e(this.nextTransportId_(),this.repoInfo_,this.applicationId_,this.appCheckToken_,this.authToken_,this.sessionId),this.secondaryResponsesRequired_=e.responsesRequiredToBeHealthy||0;let n=this.connReceiver_(this.secondaryConn_),i=this.disconnReceiver_(this.secondaryConn_);this.secondaryConn_.open(n,i),kn(()=>{this.secondaryConn_&&(this.log_("Timed out trying to upgrade."),this.secondaryConn_.close())},Math.floor(tm))}onReset_(e){this.log_("Reset packet received.  New host: "+e),this.repoInfo_.host=e,this.state_===1?this.close():(this.closeConnections_(),this.start_())}onConnectionEstablished_(e,n){this.log_("Realtime connection established."),this.conn_=e,this.state_=1,this.onReady_&&(this.onReady_(n,this.sessionId),this.onReady_=null),this.primaryResponsesRequired_===0?(this.log_("Primary connection is healthy."),this.isHealthy_=!0):kn(()=>{this.sendPingOnPrimaryIfNecessary_()},Math.floor(nm))}sendPingOnPrimaryIfNecessary_(){!this.isHealthy_&&this.state_===1&&(this.log_("sending ping on primary."),this.sendData_({t:"c",d:{t:ml,d:{}}}))}onSecondaryConnectionLost_(){let e=this.secondaryConn_;this.secondaryConn_=null,(this.tx_===e||this.rx_===e)&&this.close()}onConnectionLost_(e){this.conn_=null,!e&&this.state_===0?(this.log_("Realtime connection failed."),this.repoInfo_.isCacheableHost()&&(mt.remove("host:"+this.repoInfo_.host),this.repoInfo_.internalHost=this.repoInfo_.host)):this.state_===1&&this.log_("Realtime connection lost."),this.close()}onConnectionShutdown_(e){this.log_("Connection shutdown command received. Shutting down..."),this.onKill_&&(this.onKill_(e),this.onKill_=null),this.onDisconnect_=null,this.close()}sendData_(e){if(this.state_!==1)throw"Connection is not connected";this.tx_.send(e)}close(){this.state_!==2&&(this.log_("Closing realtime connection."),this.state_=2,this.closeConnections_(),this.onDisconnect_&&(this.onDisconnect_(),this.onDisconnect_=null))}closeConnections_(){this.log_("Shutting down all connections"),this.conn_&&(this.conn_.close(),this.conn_=null),this.secondaryConn_&&(this.secondaryConn_.close(),this.secondaryConn_=null),this.healthyTimeout_&&(clearTimeout(this.healthyTimeout_),this.healthyTimeout_=null)}};/**
 * @license
 * Copyright 2017 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */var Ki=class{put(e,n,i,r){}merge(e,n,i,r){}refreshAuthToken(e){}refreshAppCheckToken(e){}onDisconnectPut(e,n,i){}onDisconnectMerge(e,n,i){}onDisconnectCancel(e,n){}reportStats(e){}};/**
 * @license
 * Copyright 2017 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */var Yi=class{constructor(e){this.allowedEvents_=e,this.listeners_={},_(Array.isArray(e)&&e.length>0,"Requires a non-empty array")}trigger(e,...n){if(Array.isArray(this.listeners_[e])){let i=[...this.listeners_[e]];for(let r=0;r<i.length;r++)i[r].callback.apply(i[r].context,n)}}on(e,n,i){this.validateEventType_(e),this.listeners_[e]=this.listeners_[e]||[],this.listeners_[e].push({callback:n,context:i});let r=this.getInitialEvent(e);r&&n.apply(i,r)}off(e,n,i){this.validateEventType_(e);let r=this.listeners_[e]||[];for(let s=0;s<r.length;s++)if(r[s].callback===n&&(!i||i===r[s].context)){r.splice(s,1);return}}validateEventType_(e){_(this.allowedEvents_.find(n=>n===e),"Unknown event: "+e)}};/**
 * @license
 * Copyright 2017 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */var Ji=class t extends Yi{static getInstance(){return new t}constructor(){super(["online"]),this.online_=!0,typeof window<"u"&&typeof window.addEventListener<"u"&&!Zt()&&(window.addEventListener("online",()=>{this.online_||(this.online_=!0,this.trigger("online",!0))},!1),window.addEventListener("offline",()=>{this.online_&&(this.online_=!1,this.trigger("online",!1))},!1))}getInitialEvent(e){return _(e==="online","Unknown event type: "+e),[this.online_]}currentlyOnline(){return this.online_}};/**
 * @license
 * Copyright 2017 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */var _l=32,gl=768,O=class{constructor(e,n){if(n===void 0){this.pieces_=e.split("/");let i=0;for(let r=0;r<this.pieces_.length;r++)this.pieces_[r].length>0&&(this.pieces_[i]=this.pieces_[r],i++);this.pieces_.length=i,this.pieceNum_=0}else this.pieces_=e,this.pieceNum_=n}toString(){let e="";for(let n=this.pieceNum_;n<this.pieces_.length;n++)this.pieces_[n]!==""&&(e+="/"+this.pieces_[n]);return e||"/"}};function P(){return new O("")}function A(t){return t.pieceNum_>=t.pieces_.length?null:t.pieces_[t.pieceNum_]}function Ze(t){return t.pieces_.length-t.pieceNum_}function M(t){let e=t.pieceNum_;return e<t.pieces_.length&&e++,new O(t.pieces_,e)}function zo(t){return t.pieceNum_<t.pieces_.length?t.pieces_[t.pieces_.length-1]:null}function cm(t){let e="";for(let n=t.pieceNum_;n<t.pieces_.length;n++)t.pieces_[n]!==""&&(e+="/"+encodeURIComponent(String(t.pieces_[n])));return e||"/"}function Pn(t,e=0){return t.pieces_.slice(t.pieceNum_+e)}function su(t){if(t.pieceNum_>=t.pieces_.length)return null;let e=[];for(let n=t.pieceNum_;n<t.pieces_.length-1;n++)e.push(t.pieces_[n]);return new O(e,0)}function j(t,e){let n=[];for(let i=t.pieceNum_;i<t.pieces_.length;i++)n.push(t.pieces_[i]);if(e instanceof O)for(let i=e.pieceNum_;i<e.pieces_.length;i++)n.push(e.pieces_[i]);else{let i=e.split("/");for(let r=0;r<i.length;r++)i[r].length>0&&n.push(i[r])}return new O(n,0)}function R(t){return t.pieceNum_>=t.pieces_.length}function te(t,e){let n=A(t),i=A(e);if(n===null)return e;if(n===i)return te(M(t),M(e));throw new Error("INTERNAL ERROR: innerPath ("+e+") is not within outerPath ("+t+")")}function lm(t,e){let n=Pn(t,0),i=Pn(e,0);for(let r=0;r<n.length&&r<i.length;r++){let s=Et(n[r],i[r]);if(s!==0)return s}return n.length===i.length?0:n.length<i.length?-1:1}function Ko(t,e){if(Ze(t)!==Ze(e))return!1;for(let n=t.pieceNum_,i=e.pieceNum_;n<=t.pieces_.length;n++,i++)if(t.pieces_[n]!==e.pieces_[i])return!1;return!0}function de(t,e){let n=t.pieceNum_,i=e.pieceNum_;if(Ze(t)>Ze(e))return!1;for(;n<t.pieces_.length;){if(t.pieces_[n]!==e.pieces_[i])return!1;++n,++i}return!0}var ro=class{constructor(e,n){this.errorPrefix_=n,this.parts_=Pn(e,0),this.byteLength_=Math.max(1,this.parts_.length);for(let i=0;i<this.parts_.length;i++)this.byteLength_+=tn(this.parts_[i]);ou(this)}};function um(t,e){t.parts_.length>0&&(t.byteLength_+=1),t.parts_.push(e),t.byteLength_+=tn(e),ou(t)}function hm(t){let e=t.parts_.pop();t.byteLength_-=tn(e),t.parts_.length>0&&(t.byteLength_-=1)}function ou(t){if(t.byteLength_>gl)throw new Error(t.errorPrefix_+"has a key path longer than "+gl+" bytes ("+t.byteLength_+").");if(t.parts_.length>_l)throw new Error(t.errorPrefix_+"path specified exceeds the maximum depth that can be written ("+_l+") or object contains a cycle "+pt(t))}function pt(t){return t.parts_.length===0?"":"in property '"+t.parts_.join(".")+"'"}/**
 * @license
 * Copyright 2017 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */var so=class t extends Yi{static getInstance(){return new t}constructor(){super(["visible"]);let e,n;typeof document<"u"&&typeof document.addEventListener<"u"&&(typeof document.hidden<"u"?(n="visibilitychange",e="hidden"):typeof document.mozHidden<"u"?(n="mozvisibilitychange",e="mozHidden"):typeof document.msHidden<"u"?(n="msvisibilitychange",e="msHidden"):typeof document.webkitHidden<"u"&&(n="webkitvisibilitychange",e="webkitHidden")),this.visible_=!0,n&&document.addEventListener(n,()=>{let i=!document[e];i!==this.visible_&&(this.visible_=i,this.trigger("visible",i))},!1)}getInitialEvent(e){return _(e==="visible","Unknown event type: "+e),[this.visible_]}};/**
 * @license
 * Copyright 2017 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */var Tn=1e3,dm=300*1e3,yl=30*1e3,fm=1.3,pm=3e4,mm="server_kill",vl=3,vt=class t extends Ki{constructor(e,n,i,r,s,o,a,c){if(super(),this.repoInfo_=e,this.applicationId_=n,this.onDataUpdate_=i,this.onConnectStatus_=r,this.onServerInfoUpdate_=s,this.authTokenProvider_=o,this.appCheckTokenProvider_=a,this.authOverride_=c,this.id=t.nextPersistentConnectionId_++,this.log_=Bn("p:"+this.id+":"),this.interruptReasons_={},this.listens=new Map,this.outstandingPuts_=[],this.outstandingGets_=[],this.outstandingPutCount_=0,this.outstandingGetCount_=0,this.onDisconnectRequestQueue_=[],this.connected_=!1,this.reconnectDelay_=Tn,this.maxReconnectDelay_=dm,this.securityDebugCallback_=null,this.lastSessionId=null,this.establishConnectionTimer_=null,this.visible_=!1,this.requestCBHash_={},this.requestNumber_=0,this.realtime_=null,this.authToken_=null,this.appCheckToken_=null,this.forceTokenRefresh_=!1,this.invalidAuthTokenCount_=0,this.invalidAppCheckTokenCount_=0,this.firstConnection_=!0,this.lastConnectionAttemptTime_=null,this.lastConnectionEstablishedTime_=null,c&&!be())throw new Error("Auth override specified in options, but not supported on non Node.js platforms");so.getInstance().on("visible",this.onVisible_,this),e.host.indexOf("fblocal")===-1&&Ji.getInstance().on("online",this.onOnline_,this)}sendRequest(e,n,i){let r=++this.requestNumber_,s={r,a:e,b:n};this.log_(q(s)),_(this.connected_,"sendRequest call when we're not connected not allowed."),this.realtime_.sendRequest(s),i&&(this.requestCBHash_[r]=i)}get(e){this.initConnection_();let n=new Z,r={action:"g",request:{p:e._path.toString(),q:e._queryObject},onComplete:o=>{let a=o.d;o.s==="ok"?n.resolve(a):n.reject(a)}};this.outstandingGets_.push(r),this.outstandingGetCount_++;let s=this.outstandingGets_.length-1;return this.connected_&&this.sendGet_(s),n.promise}listen(e,n,i,r){this.initConnection_();let s=e._queryIdentifier,o=e._path.toString();this.log_("Listen called for "+o+" "+s),this.listens.has(o)||this.listens.set(o,new Map),_(e._queryParams.isDefault()||!e._queryParams.loadsAllData(),"listen() called for non-default but complete query"),_(!this.listens.get(o).has(s),"listen() called twice for same path/queryId.");let a={onComplete:r,hashFn:n,query:e,tag:i};this.listens.get(o).set(s,a),this.connected_&&this.sendListen_(a)}sendGet_(e){let n=this.outstandingGets_[e];this.sendRequest("g",n.request,i=>{delete this.outstandingGets_[e],this.outstandingGetCount_--,this.outstandingGetCount_===0&&(this.outstandingGets_=[]),n.onComplete&&n.onComplete(i)})}sendListen_(e){let n=e.query,i=n._path.toString(),r=n._queryIdentifier;this.log_("Listen on "+i+" for "+r);let s={p:i},o="q";e.tag&&(s.q=n._queryObject,s.t=e.tag),s.h=e.hashFn(),this.sendRequest(o,s,a=>{let c=a.d,l=a.s;t.warnOnListenWarnings_(c,n),(this.listens.get(i)&&this.listens.get(i).get(r))===e&&(this.log_("listen response",a),l!=="ok"&&this.removeListen_(i,r),e.onComplete&&e.onComplete(l,c))})}static warnOnListenWarnings_(e,n){if(e&&typeof e=="object"&&le(e,"w")){let i=We(e,"w");if(Array.isArray(i)&&~i.indexOf("no_index")){let r='".indexOn": "'+n._queryParams.getIndex().toString()+'"',s=n._path.toString();ne(`Using an unspecified index. Your data will be downloaded and filtered on the client. Consider adding ${r} at ${s} to your security rules for better performance.`)}}}refreshAuthToken(e){this.authToken_=e,this.log_("Auth token refreshed"),this.authToken_?this.tryAuth():this.connected_&&this.sendRequest("unauth",{},()=>{}),this.reduceReconnectDelayIfAdminCredential_(e)}reduceReconnectDelayIfAdminCredential_(e){(e&&e.length===40||qa(e))&&(this.log_("Admin auth credential detected.  Reducing max reconnect time."),this.maxReconnectDelay_=yl)}refreshAppCheckToken(e){this.appCheckToken_=e,this.log_("App check token refreshed"),this.appCheckToken_?this.tryAppCheck():this.connected_&&this.sendRequest("unappeck",{},()=>{})}tryAuth(){if(this.connected_&&this.authToken_){let e=this.authToken_,n=Ga(e)?"auth":"gauth",i={cred:e};this.authOverride_===null?i.noauth=!0:typeof this.authOverride_=="object"&&(i.authvar=this.authOverride_),this.sendRequest(n,i,r=>{let s=r.s,o=r.d||"error";this.authToken_===e&&(s==="ok"?this.invalidAuthTokenCount_=0:this.onAuthRevoked_(s,o))})}}tryAppCheck(){this.connected_&&this.appCheckToken_&&this.sendRequest("appcheck",{token:this.appCheckToken_},e=>{let n=e.s,i=e.d||"error";n==="ok"?this.invalidAppCheckTokenCount_=0:this.onAppCheckRevoked_(n,i)})}unlisten(e,n){let i=e._path.toString(),r=e._queryIdentifier;this.log_("Unlisten called for "+i+" "+r),_(e._queryParams.isDefault()||!e._queryParams.loadsAllData(),"unlisten() called for non-default but complete query"),this.removeListen_(i,r)&&this.connected_&&this.sendUnlisten_(i,r,e._queryObject,n)}sendUnlisten_(e,n,i,r){this.log_("Unlisten on "+e+" for "+n);let s={p:e},o="n";r&&(s.q=i,s.t=r),this.sendRequest(o,s)}onDisconnectPut(e,n,i){this.initConnection_(),this.connected_?this.sendOnDisconnect_("o",e,n,i):this.onDisconnectRequestQueue_.push({pathString:e,action:"o",data:n,onComplete:i})}onDisconnectMerge(e,n,i){this.initConnection_(),this.connected_?this.sendOnDisconnect_("om",e,n,i):this.onDisconnectRequestQueue_.push({pathString:e,action:"om",data:n,onComplete:i})}onDisconnectCancel(e,n){this.initConnection_(),this.connected_?this.sendOnDisconnect_("oc",e,null,n):this.onDisconnectRequestQueue_.push({pathString:e,action:"oc",data:null,onComplete:n})}sendOnDisconnect_(e,n,i,r){let s={p:n,d:i};this.log_("onDisconnect "+e,s),this.sendRequest(e,s,o=>{r&&setTimeout(()=>{r(o.s,o.d)},Math.floor(0))})}put(e,n,i,r){this.putInternal("p",e,n,i,r)}merge(e,n,i,r){this.putInternal("m",e,n,i,r)}putInternal(e,n,i,r,s){this.initConnection_();let o={p:n,d:i};s!==void 0&&(o.h=s),this.outstandingPuts_.push({action:e,request:o,onComplete:r}),this.outstandingPutCount_++;let a=this.outstandingPuts_.length-1;this.connected_?this.sendPut_(a):this.log_("Buffering put: "+n)}sendPut_(e){let n=this.outstandingPuts_[e].action,i=this.outstandingPuts_[e].request,r=this.outstandingPuts_[e].onComplete;this.outstandingPuts_[e].queued=this.connected_,this.sendRequest(n,i,s=>{this.log_(n+" response",s),delete this.outstandingPuts_[e],this.outstandingPutCount_--,this.outstandingPutCount_===0&&(this.outstandingPuts_=[]),r&&r(s.s,s.d)})}reportStats(e){if(this.connected_){let n={c:e};this.log_("reportStats",n),this.sendRequest("s",n,i=>{if(i.s!=="ok"){let s=i.d;this.log_("reportStats","Error sending stats: "+s)}})}}onDataMessage_(e){if("r"in e){this.log_("from server: "+q(e));let n=e.r,i=this.requestCBHash_[n];i&&(delete this.requestCBHash_[n],i(e.b))}else{if("error"in e)throw"A server-side error has occurred: "+e.error;"a"in e&&this.onDataPush_(e.a,e.b)}}onDataPush_(e,n){this.log_("handleServerMessage",e,n),e==="d"?this.onDataUpdate_(n.p,n.d,!1,n.t):e==="m"?this.onDataUpdate_(n.p,n.d,!0,n.t):e==="c"?this.onListenRevoked_(n.p,n.q):e==="ac"?this.onAuthRevoked_(n.s,n.d):e==="apc"?this.onAppCheckRevoked_(n.s,n.d):e==="sd"?this.onSecurityDebugPacket_(n):Ys("Unrecognized action received from server: "+q(e)+`
Are you using the latest client?`)}onReady_(e,n){this.log_("connection ready"),this.connected_=!0,this.lastConnectionEstablishedTime_=new Date().getTime(),this.handleTimestamp_(e),this.lastSessionId=n,this.firstConnection_&&this.sendConnectStats_(),this.restoreState_(),this.firstConnection_=!1,this.onConnectStatus_(!0)}scheduleConnect_(e){_(!this.realtime_,"Scheduling a connect when we're already connected/ing?"),this.establishConnectionTimer_&&clearTimeout(this.establishConnectionTimer_),this.establishConnectionTimer_=setTimeout(()=>{this.establishConnectionTimer_=null,this.establishConnection_()},Math.floor(e))}initConnection_(){!this.realtime_&&this.firstConnection_&&this.scheduleConnect_(0)}onVisible_(e){e&&!this.visible_&&this.reconnectDelay_===this.maxReconnectDelay_&&(this.log_("Window became visible.  Reducing delay."),this.reconnectDelay_=Tn,this.realtime_||this.scheduleConnect_(0)),this.visible_=e}onOnline_(e){e?(this.log_("Browser went online."),this.reconnectDelay_=Tn,this.realtime_||this.scheduleConnect_(0)):(this.log_("Browser went offline.  Killing connection."),this.realtime_&&this.realtime_.close())}onRealtimeDisconnect_(){if(this.log_("data client disconnected"),this.connected_=!1,this.realtime_=null,this.cancelSentTransactions_(),this.requestCBHash_={},this.shouldReconnect_()){this.visible_?this.lastConnectionEstablishedTime_&&(new Date().getTime()-this.lastConnectionEstablishedTime_>pm&&(this.reconnectDelay_=Tn),this.lastConnectionEstablishedTime_=null):(this.log_("Window isn't visible.  Delaying reconnect."),this.reconnectDelay_=this.maxReconnectDelay_,this.lastConnectionAttemptTime_=new Date().getTime());let e=Math.max(0,new Date().getTime()-this.lastConnectionAttemptTime_),n=Math.max(0,this.reconnectDelay_-e);n=Math.random()*n,this.log_("Trying to reconnect in "+n+"ms"),this.scheduleConnect_(n),this.reconnectDelay_=Math.min(this.maxReconnectDelay_,this.reconnectDelay_*fm)}this.onConnectStatus_(!1)}async establishConnection_(){if(this.shouldReconnect_()){this.log_("Making a connection attempt"),this.lastConnectionAttemptTime_=new Date().getTime(),this.lastConnectionEstablishedTime_=null;let e=this.onDataMessage_.bind(this),n=this.onReady_.bind(this),i=this.onRealtimeDisconnect_.bind(this),r=this.id+":"+t.nextConnectionId_++,s=this.lastSessionId,o=!1,a=null,c=function(){a?a.close():(o=!0,i())},l=function(h){_(a,"sendRequest call when we're not connected not allowed."),a.sendRequest(h)};this.realtime_={close:c,sendRequest:l};let d=this.forceTokenRefresh_;this.forceTokenRefresh_=!1;try{let[h,u]=await Promise.all([this.authTokenProvider_.getToken(d),this.appCheckTokenProvider_.getToken(d)]);o?K("getToken() completed but was canceled"):(K("getToken() completed. Creating connection."),this.authToken_=h&&h.accessToken,this.appCheckToken_=u&&u.token,a=new io(r,this.repoInfo_,this.applicationId_,this.appCheckToken_,this.authToken_,e,n,i,f=>{ne(f+" ("+this.repoInfo_.toString()+")"),this.interrupt(mm)},s))}catch(h){this.log_("Failed to get token: "+h),o||(this.repoInfo_.nodeAdmin&&ne(h),c())}}}interrupt(e){K("Interrupting connection for reason: "+e),this.interruptReasons_[e]=!0,this.realtime_?this.realtime_.close():(this.establishConnectionTimer_&&(clearTimeout(this.establishConnectionTimer_),this.establishConnectionTimer_=null),this.connected_&&this.onRealtimeDisconnect_())}resume(e){K("Resuming connection for reason: "+e),delete this.interruptReasons_[e],kt(this.interruptReasons_)&&(this.reconnectDelay_=Tn,this.realtime_||this.scheduleConnect_(0))}handleTimestamp_(e){let n=e-new Date().getTime();this.onServerInfoUpdate_({serverTimeOffset:n})}cancelSentTransactions_(){for(let e=0;e<this.outstandingPuts_.length;e++){let n=this.outstandingPuts_[e];n&&"h"in n.request&&n.queued&&(n.onComplete&&n.onComplete("disconnect"),delete this.outstandingPuts_[e],this.outstandingPutCount_--)}this.outstandingPutCount_===0&&(this.outstandingPuts_=[])}onListenRevoked_(e,n){let i;n?i=n.map(s=>qo(s)).join("$"):i="default";let r=this.removeListen_(e,i);r&&r.onComplete&&r.onComplete("permission_denied")}removeListen_(e,n){let i=new O(e).toString(),r;if(this.listens.has(i)){let s=this.listens.get(i);r=s.get(n),s.delete(n),s.size===0&&this.listens.delete(i)}else r=void 0;return r}onAuthRevoked_(e,n){K("Auth token revoked: "+e+"/"+n),this.authToken_=null,this.forceTokenRefresh_=!0,this.realtime_.close(),(e==="invalid_token"||e==="permission_denied")&&(this.invalidAuthTokenCount_++,this.invalidAuthTokenCount_>=vl&&(this.reconnectDelay_=yl,this.authTokenProvider_.notifyForInvalidToken()))}onAppCheckRevoked_(e,n){K("App check token revoked: "+e+"/"+n),this.appCheckToken_=null,this.forceTokenRefresh_=!0,(e==="invalid_token"||e==="permission_denied")&&(this.invalidAppCheckTokenCount_++,this.invalidAppCheckTokenCount_>=vl&&this.appCheckTokenProvider_.notifyForInvalidToken())}onSecurityDebugPacket_(e){this.securityDebugCallback_?this.securityDebugCallback_(e):"msg"in e&&console.log("FIREBASE: "+e.msg.replace(`
`,`
FIREBASE: `))}restoreState_(){this.tryAuth(),this.tryAppCheck();for(let e of this.listens.values())for(let n of e.values())this.sendListen_(n);for(let e=0;e<this.outstandingPuts_.length;e++)this.outstandingPuts_[e]&&this.sendPut_(e);for(;this.onDisconnectRequestQueue_.length;){let e=this.onDisconnectRequestQueue_.shift();this.sendOnDisconnect_(e.action,e.pathString,e.data,e.onComplete)}for(let e=0;e<this.outstandingGets_.length;e++)this.outstandingGets_[e]&&this.sendGet_(e)}sendConnectStats_(){let e={},n="js";be()&&(this.repoInfo_.nodeAdmin?n="admin_node":n="node"),e["sdk."+n+"."+Go.replace(/\./g,"-")]=1,Zt()?e["framework.cordova"]=1:ii()&&(e["framework.reactnative"]=1),this.reportStats(e)}shouldReconnect_(){let e=Ji.getInstance().currentlyOnline();return kt(this.interruptReasons_)&&e}};vt.nextPersistentConnectionId_=0;vt.nextConnectionId_=0;/**
 * @license
 * Copyright 2017 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */var N=class t{constructor(e,n){this.name=e,this.node=n}static Wrap(e,n){return new t(e,n)}};/**
 * @license
 * Copyright 2017 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */var xt=class{getCompare(){return this.compare.bind(this)}indexedValueChanged(e,n){let i=new N(yt,e),r=new N(yt,n);return this.compare(i,r)!==0}minPost(){return N.MIN}};/**
 * @license
 * Copyright 2017 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */var Bi,Qi=class extends xt{static get __EMPTY_NODE(){return Bi}static set __EMPTY_NODE(e){Bi=e}compare(e,n){return Et(e.name,n.name)}isDefinedOn(e){throw nt("KeyIndex.isDefinedOn not expected to be called.")}indexedValueChanged(e,n){return!1}minPost(){return N.MIN}maxPost(){return new N(Xe,Bi)}makePost(e,n){return _(typeof e=="string","KeyIndex indexValue must always be a string."),new N(e,Bi)}toString(){return".key"}},gt=new Qi;/**
 * @license
 * Copyright 2017 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */var Dt=class{constructor(e,n,i,r,s=null){this.isReverse_=r,this.resultGenerator_=s,this.nodeStack_=[];let o=1;for(;!e.isEmpty();)if(e=e,o=n?i(e.key,n):1,r&&(o*=-1),o<0)this.isReverse_?e=e.left:e=e.right;else if(o===0){this.nodeStack_.push(e);break}else this.nodeStack_.push(e),this.isReverse_?e=e.right:e=e.left}getNext(){if(this.nodeStack_.length===0)return null;let e=this.nodeStack_.pop(),n;if(this.resultGenerator_?n=this.resultGenerator_(e.key,e.value):n={key:e.key,value:e.value},this.isReverse_)for(e=e.left;!e.isEmpty();)this.nodeStack_.push(e),e=e.right;else for(e=e.right;!e.isEmpty();)this.nodeStack_.push(e),e=e.left;return n}hasNext(){return this.nodeStack_.length>0}peek(){if(this.nodeStack_.length===0)return null;let e=this.nodeStack_[this.nodeStack_.length-1];return this.resultGenerator_?this.resultGenerator_(e.key,e.value):{key:e.key,value:e.value}}},ee=class t{constructor(e,n,i,r,s){this.key=e,this.value=n,this.color=i??t.RED,this.left=r??fe.EMPTY_NODE,this.right=s??fe.EMPTY_NODE}copy(e,n,i,r,s){return new t(e??this.key,n??this.value,i??this.color,r??this.left,s??this.right)}count(){return this.left.count()+1+this.right.count()}isEmpty(){return!1}inorderTraversal(e){return this.left.inorderTraversal(e)||!!e(this.key,this.value)||this.right.inorderTraversal(e)}reverseTraversal(e){return this.right.reverseTraversal(e)||e(this.key,this.value)||this.left.reverseTraversal(e)}min_(){return this.left.isEmpty()?this:this.left.min_()}minKey(){return this.min_().key}maxKey(){return this.right.isEmpty()?this.key:this.right.maxKey()}insert(e,n,i){let r=this,s=i(e,r.key);return s<0?r=r.copy(null,null,null,r.left.insert(e,n,i),null):s===0?r=r.copy(null,n,null,null,null):r=r.copy(null,null,null,null,r.right.insert(e,n,i)),r.fixUp_()}removeMin_(){if(this.left.isEmpty())return fe.EMPTY_NODE;let e=this;return!e.left.isRed_()&&!e.left.left.isRed_()&&(e=e.moveRedLeft_()),e=e.copy(null,null,null,e.left.removeMin_(),null),e.fixUp_()}remove(e,n){let i,r;if(i=this,n(e,i.key)<0)!i.left.isEmpty()&&!i.left.isRed_()&&!i.left.left.isRed_()&&(i=i.moveRedLeft_()),i=i.copy(null,null,null,i.left.remove(e,n),null);else{if(i.left.isRed_()&&(i=i.rotateRight_()),!i.right.isEmpty()&&!i.right.isRed_()&&!i.right.left.isRed_()&&(i=i.moveRedRight_()),n(e,i.key)===0){if(i.right.isEmpty())return fe.EMPTY_NODE;r=i.right.min_(),i=i.copy(r.key,r.value,null,null,i.right.removeMin_())}i=i.copy(null,null,null,null,i.right.remove(e,n))}return i.fixUp_()}isRed_(){return this.color}fixUp_(){let e=this;return e.right.isRed_()&&!e.left.isRed_()&&(e=e.rotateLeft_()),e.left.isRed_()&&e.left.left.isRed_()&&(e=e.rotateRight_()),e.left.isRed_()&&e.right.isRed_()&&(e=e.colorFlip_()),e}moveRedLeft_(){let e=this.colorFlip_();return e.right.left.isRed_()&&(e=e.copy(null,null,null,null,e.right.rotateRight_()),e=e.rotateLeft_(),e=e.colorFlip_()),e}moveRedRight_(){let e=this.colorFlip_();return e.left.left.isRed_()&&(e=e.rotateRight_(),e=e.colorFlip_()),e}rotateLeft_(){let e=this.copy(null,null,t.RED,null,this.right.left);return this.right.copy(null,null,this.color,e,null)}rotateRight_(){let e=this.copy(null,null,t.RED,this.left.right,null);return this.left.copy(null,null,this.color,null,e)}colorFlip_(){let e=this.left.copy(null,null,!this.left.color,null,null),n=this.right.copy(null,null,!this.right.color,null,null);return this.copy(null,null,!this.color,e,n)}checkMaxDepth_(){let e=this.check_();return Math.pow(2,e)<=this.count()+1}check_(){if(this.isRed_()&&this.left.isRed_())throw new Error("Red node has red child("+this.key+","+this.value+")");if(this.right.isRed_())throw new Error("Right child of ("+this.key+","+this.value+") is red");let e=this.left.check_();if(e!==this.right.check_())throw new Error("Black depths differ");return e+(this.isRed_()?0:1)}};ee.RED=!0;ee.BLACK=!1;var oo=class{copy(e,n,i,r,s){return this}insert(e,n,i){return new ee(e,n,null)}remove(e,n){return this}count(){return 0}isEmpty(){return!0}inorderTraversal(e){return!1}reverseTraversal(e){return!1}minKey(){return null}maxKey(){return null}check_(){return 0}isRed_(){return!1}},fe=class t{constructor(e,n=t.EMPTY_NODE){this.comparator_=e,this.root_=n}insert(e,n){return new t(this.comparator_,this.root_.insert(e,n,this.comparator_).copy(null,null,ee.BLACK,null,null))}remove(e){return new t(this.comparator_,this.root_.remove(e,this.comparator_).copy(null,null,ee.BLACK,null,null))}get(e){let n,i=this.root_;for(;!i.isEmpty();){if(n=this.comparator_(e,i.key),n===0)return i.value;n<0?i=i.left:n>0&&(i=i.right)}return null}getPredecessorKey(e){let n,i=this.root_,r=null;for(;!i.isEmpty();)if(n=this.comparator_(e,i.key),n===0){if(i.left.isEmpty())return r?r.key:null;for(i=i.left;!i.right.isEmpty();)i=i.right;return i.key}else n<0?i=i.left:n>0&&(r=i,i=i.right);throw new Error("Attempted to find predecessor key for a nonexistent key.  What gives?")}isEmpty(){return this.root_.isEmpty()}count(){return this.root_.count()}minKey(){return this.root_.minKey()}maxKey(){return this.root_.maxKey()}inorderTraversal(e){return this.root_.inorderTraversal(e)}reverseTraversal(e){return this.root_.reverseTraversal(e)}getIterator(e){return new Dt(this.root_,null,this.comparator_,!1,e)}getIteratorFrom(e,n){return new Dt(this.root_,e,this.comparator_,!1,n)}getReverseIteratorFrom(e,n){return new Dt(this.root_,e,this.comparator_,!0,n)}getReverseIterator(e){return new Dt(this.root_,null,this.comparator_,!0,e)}};fe.EMPTY_NODE=new oo;/**
 * @license
 * Copyright 2017 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */function _m(t,e){return Et(t.name,e.name)}function Yo(t,e){return Et(t,e)}/**
 * @license
 * Copyright 2017 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */var ao;function gm(t){ao=t}var au=function(t){return typeof t=="number"?"number:"+Bl(t):"string:"+t},cu=function(t){if(t.isLeafNode()){let e=t.val();_(typeof e=="string"||typeof e=="number"||typeof e=="object"&&le(e,".sv"),"Priority must be a string or number.")}else _(t===ao||t.isEmpty(),"priority of unexpected type.");_(t===ao||t.getPriority().isEmpty(),"Priority nodes can't have a priority of their own.")};/**
 * @license
 * Copyright 2017 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */var wl,Me=class t{static set __childrenNodeConstructor(e){wl=e}static get __childrenNodeConstructor(){return wl}constructor(e,n=t.__childrenNodeConstructor.EMPTY_NODE){this.value_=e,this.priorityNode_=n,this.lazyHash_=null,_(this.value_!==void 0&&this.value_!==null,"LeafNode shouldn't be created with null/undefined value."),cu(this.priorityNode_)}isLeafNode(){return!0}getPriority(){return this.priorityNode_}updatePriority(e){return new t(this.value_,e)}getImmediateChild(e){return e===".priority"?this.priorityNode_:t.__childrenNodeConstructor.EMPTY_NODE}getChild(e){return R(e)?this:A(e)===".priority"?this.priorityNode_:t.__childrenNodeConstructor.EMPTY_NODE}hasChild(){return!1}getPredecessorChildName(e,n){return null}updateImmediateChild(e,n){return e===".priority"?this.updatePriority(n):n.isEmpty()&&e!==".priority"?this:t.__childrenNodeConstructor.EMPTY_NODE.updateImmediateChild(e,n).updatePriority(this.priorityNode_)}updateChild(e,n){let i=A(e);return i===null?n:n.isEmpty()&&i!==".priority"?this:(_(i!==".priority"||Ze(e)===1,".priority must be the last token in a path"),this.updateImmediateChild(i,t.__childrenNodeConstructor.EMPTY_NODE.updateChild(M(e),n)))}isEmpty(){return!1}numChildren(){return 0}forEachChild(e,n){return!1}val(e){return e&&!this.getPriority().isEmpty()?{".value":this.getValue(),".priority":this.getPriority().val()}:this.getValue()}hash(){if(this.lazyHash_===null){let e="";this.priorityNode_.isEmpty()||(e+="priority:"+au(this.priorityNode_.val())+":");let n=typeof this.value_;e+=n+":",n==="number"?e+=Bl(this.value_):e+=this.value_,this.lazyHash_=jl(e)}return this.lazyHash_}getValue(){return this.value_}compareTo(e){return e===t.__childrenNodeConstructor.EMPTY_NODE?1:e instanceof t.__childrenNodeConstructor?-1:(_(e.isLeafNode(),"Unknown node type"),this.compareToLeafNode_(e))}compareToLeafNode_(e){let n=typeof e.value_,i=typeof this.value_,r=t.VALUE_TYPE_ORDER.indexOf(n),s=t.VALUE_TYPE_ORDER.indexOf(i);return _(r>=0,"Unknown leaf type: "+n),_(s>=0,"Unknown leaf type: "+i),r===s?i==="object"?0:this.value_<e.value_?-1:this.value_===e.value_?0:1:s-r}withIndex(){return this}isIndexed(){return!0}equals(e){if(e===this)return!0;if(e.isLeafNode()){let n=e;return this.value_===n.value_&&this.priorityNode_.equals(n.priorityNode_)}else return!1}};Me.VALUE_TYPE_ORDER=["object","boolean","number","string"];/**
 * @license
 * Copyright 2017 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */var lu,uu;function ym(t){lu=t}function vm(t){uu=t}var co=class extends xt{compare(e,n){let i=e.node.getPriority(),r=n.node.getPriority(),s=i.compareTo(r);return s===0?Et(e.name,n.name):s}isDefinedOn(e){return!e.getPriority().isEmpty()}indexedValueChanged(e,n){return!e.getPriority().equals(n.getPriority())}minPost(){return N.MIN}maxPost(){return new N(Xe,new Me("[PRIORITY-POST]",uu))}makePost(e,n){let i=lu(e);return new N(n,new Me("[PRIORITY-POST]",i))}toString(){return".priority"}},W=new co;/**
 * @license
 * Copyright 2017 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */var wm=Math.log(2),lo=class{constructor(e){let n=s=>parseInt(Math.log(s)/wm,10),i=s=>parseInt(Array(s+1).join("1"),2);this.count=n(e+1),this.current_=this.count-1;let r=i(this.count);this.bits_=e+1&r}nextBitIsOne(){let e=!(this.bits_&1<<this.current_);return this.current_--,e}},Xi=function(t,e,n,i){t.sort(e);let r=function(c,l){let d=l-c,h,u;if(d===0)return null;if(d===1)return h=t[c],u=n?n(h):h,new ee(u,h.node,ee.BLACK,null,null);{let f=parseInt(d/2,10)+c,m=r(c,f),p=r(f+1,l);return h=t[f],u=n?n(h):h,new ee(u,h.node,ee.BLACK,m,p)}},s=function(c){let l=null,d=null,h=t.length,u=function(m,p){let g=h-m,w=h;h-=m;let I=r(g+1,w),S=t[g],y=n?n(S):S;f(new ee(y,S.node,p,null,I))},f=function(m){l?(l.left=m,l=m):(d=m,l=m)};for(let m=0;m<c.count;++m){let p=c.nextBitIsOne(),g=Math.pow(2,c.count-(m+1));p?u(g,ee.BLACK):(u(g,ee.BLACK),u(g,ee.RED))}return d},o=new lo(t.length),a=s(o);return new fe(i||e,a)};/**
 * @license
 * Copyright 2017 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */var Hs,Ot={},Mt=class t{static get Default(){return _(Ot&&W,"ChildrenNode.ts has not been loaded"),Hs=Hs||new t({".priority":Ot},{".priority":W}),Hs}constructor(e,n){this.indexes_=e,this.indexSet_=n}get(e){let n=We(this.indexes_,e);if(!n)throw new Error("No index defined for "+e);return n instanceof fe?n:null}hasIndex(e){return le(this.indexSet_,e.toString())}addIndex(e,n){_(e!==gt,"KeyIndex always exists and isn't meant to be added to the IndexMap.");let i=[],r=!1,s=n.getIterator(N.Wrap),o=s.getNext();for(;o;)r=r||e.isDefinedOn(o.node),i.push(o),o=s.getNext();let a;r?a=Xi(i,e.getCompare()):a=Ot;let c=e.toString(),l=Object.assign({},this.indexSet_);l[c]=e;let d=Object.assign({},this.indexes_);return d[c]=a,new t(d,l)}addToIndexes(e,n){let i=en(this.indexes_,(r,s)=>{let o=We(this.indexSet_,s);if(_(o,"Missing index implementation for "+s),r===Ot)if(o.isDefinedOn(e.node)){let a=[],c=n.getIterator(N.Wrap),l=c.getNext();for(;l;)l.name!==e.name&&a.push(l),l=c.getNext();return a.push(e),Xi(a,o.getCompare())}else return Ot;else{let a=n.get(e.name),c=r;return a&&(c=c.remove(new N(e.name,a))),c.insert(e,e.node)}});return new t(i,this.indexSet_)}removeFromIndexes(e,n){let i=en(this.indexes_,r=>{if(r===Ot)return r;{let s=n.get(e.name);return s?r.remove(new N(e.name,s)):r}});return new t(i,this.indexSet_)}};/**
 * @license
 * Copyright 2017 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */var Cn,C=class t{static get EMPTY_NODE(){return Cn||(Cn=new t(new fe(Yo),null,Mt.Default))}constructor(e,n,i){this.children_=e,this.priorityNode_=n,this.indexMap_=i,this.lazyHash_=null,this.priorityNode_&&cu(this.priorityNode_),this.children_.isEmpty()&&_(!this.priorityNode_||this.priorityNode_.isEmpty(),"An empty node cannot have a priority")}isLeafNode(){return!1}getPriority(){return this.priorityNode_||Cn}updatePriority(e){return this.children_.isEmpty()?this:new t(this.children_,e,this.indexMap_)}getImmediateChild(e){if(e===".priority")return this.getPriority();{let n=this.children_.get(e);return n===null?Cn:n}}getChild(e){let n=A(e);return n===null?this:this.getImmediateChild(n).getChild(M(e))}hasChild(e){return this.children_.get(e)!==null}updateImmediateChild(e,n){if(_(n,"We should always be passing snapshot nodes"),e===".priority")return this.updatePriority(n);{let i=new N(e,n),r,s;n.isEmpty()?(r=this.children_.remove(e),s=this.indexMap_.removeFromIndexes(i,this.children_)):(r=this.children_.insert(e,n),s=this.indexMap_.addToIndexes(i,this.children_));let o=r.isEmpty()?Cn:this.priorityNode_;return new t(r,o,s)}}updateChild(e,n){let i=A(e);if(i===null)return n;{_(A(e)!==".priority"||Ze(e)===1,".priority must be the last token in a path");let r=this.getImmediateChild(i).updateChild(M(e),n);return this.updateImmediateChild(i,r)}}isEmpty(){return this.children_.isEmpty()}numChildren(){return this.children_.count()}val(e){if(this.isEmpty())return null;let n={},i=0,r=0,s=!0;if(this.forEachChild(W,(o,a)=>{n[o]=a.val(e),i++,s&&t.INTEGER_REGEXP_.test(o)?r=Math.max(r,Number(o)):s=!1}),!e&&s&&r<2*i){let o=[];for(let a in n)o[a]=n[a];return o}else return e&&!this.getPriority().isEmpty()&&(n[".priority"]=this.getPriority().val()),n}hash(){if(this.lazyHash_===null){let e="";this.getPriority().isEmpty()||(e+="priority:"+au(this.getPriority().val())+":"),this.forEachChild(W,(n,i)=>{let r=i.hash();r!==""&&(e+=":"+n+":"+r)}),this.lazyHash_=e===""?"":jl(e)}return this.lazyHash_}getPredecessorChildName(e,n,i){let r=this.resolveIndex_(i);if(r){let s=r.getPredecessorKey(new N(e,n));return s?s.name:null}else return this.children_.getPredecessorKey(e)}getFirstChildName(e){let n=this.resolveIndex_(e);if(n){let i=n.minKey();return i&&i.name}else return this.children_.minKey()}getFirstChild(e){let n=this.getFirstChildName(e);return n?new N(n,this.children_.get(n)):null}getLastChildName(e){let n=this.resolveIndex_(e);if(n){let i=n.maxKey();return i&&i.name}else return this.children_.maxKey()}getLastChild(e){let n=this.getLastChildName(e);return n?new N(n,this.children_.get(n)):null}forEachChild(e,n){let i=this.resolveIndex_(e);return i?i.inorderTraversal(r=>n(r.name,r.node)):this.children_.inorderTraversal(n)}getIterator(e){return this.getIteratorFrom(e.minPost(),e)}getIteratorFrom(e,n){let i=this.resolveIndex_(n);if(i)return i.getIteratorFrom(e,r=>r);{let r=this.children_.getIteratorFrom(e.name,N.Wrap),s=r.peek();for(;s!=null&&n.compare(s,e)<0;)r.getNext(),s=r.peek();return r}}getReverseIterator(e){return this.getReverseIteratorFrom(e.maxPost(),e)}getReverseIteratorFrom(e,n){let i=this.resolveIndex_(n);if(i)return i.getReverseIteratorFrom(e,r=>r);{let r=this.children_.getReverseIteratorFrom(e.name,N.Wrap),s=r.peek();for(;s!=null&&n.compare(s,e)>0;)r.getNext(),s=r.peek();return r}}compareTo(e){return this.isEmpty()?e.isEmpty()?0:-1:e.isLeafNode()||e.isEmpty()?1:e===Gn?-1:0}withIndex(e){if(e===gt||this.indexMap_.hasIndex(e))return this;{let n=this.indexMap_.addIndex(e,this.children_);return new t(this.children_,this.priorityNode_,n)}}isIndexed(e){return e===gt||this.indexMap_.hasIndex(e)}equals(e){if(e===this)return!0;if(e.isLeafNode())return!1;{let n=e;if(this.getPriority().equals(n.getPriority()))if(this.children_.count()===n.children_.count()){let i=this.getIterator(W),r=n.getIterator(W),s=i.getNext(),o=r.getNext();for(;s&&o;){if(s.name!==o.name||!s.node.equals(o.node))return!1;s=i.getNext(),o=r.getNext()}return s===null&&o===null}else return!1;else return!1}}resolveIndex_(e){return e===gt?null:this.indexMap_.get(e.toString())}};C.INTEGER_REGEXP_=/^(0|[1-9]\d*)$/;var uo=class extends C{constructor(){super(new fe(Yo),C.EMPTY_NODE,Mt.Default)}compareTo(e){return e===this?0:1}equals(e){return e===this}getPriority(){return this}getImmediateChild(e){return C.EMPTY_NODE}isEmpty(){return!1}},Gn=new uo;Object.defineProperties(N,{MIN:{value:new N(yt,C.EMPTY_NODE)},MAX:{value:new N(Xe,Gn)}});Qi.__EMPTY_NODE=C.EMPTY_NODE;Me.__childrenNodeConstructor=C;gm(Gn);vm(Gn);/**
 * @license
 * Copyright 2017 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */var Em=!0;function V(t,e=null){if(t===null)return C.EMPTY_NODE;if(typeof t=="object"&&".priority"in t&&(e=t[".priority"]),_(e===null||typeof e=="string"||typeof e=="number"||typeof e=="object"&&".sv"in e,"Invalid priority type found: "+typeof e),typeof t=="object"&&".value"in t&&t[".value"]!==null&&(t=t[".value"]),typeof t!="object"||".sv"in t){let n=t;return new Me(n,V(e))}if(!(t instanceof Array)&&Em){let n=[],i=!1;if(Y(t,(o,a)=>{if(o.substring(0,1)!=="."){let c=V(a);c.isEmpty()||(i=i||!c.getPriority().isEmpty(),n.push(new N(o,c)))}}),n.length===0)return C.EMPTY_NODE;let s=Xi(n,_m,o=>o.name,Yo);if(i){let o=Xi(n,W.getCompare());return new C(s,V(e),new Mt({".priority":o},{".priority":W}))}else return new C(s,V(e),Mt.Default)}else{let n=C.EMPTY_NODE;return Y(t,(i,r)=>{if(le(t,i)&&i.substring(0,1)!=="."){let s=V(r);(s.isLeafNode()||!s.isEmpty())&&(n=n.updateImmediateChild(i,s))}}),n.updatePriority(V(e))}}ym(V);/**
 * @license
 * Copyright 2017 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */var On=class extends xt{constructor(e){super(),this.indexPath_=e,_(!R(e)&&A(e)!==".priority","Can't create PathIndex with empty path or .priority key")}extractChild(e){return e.getChild(this.indexPath_)}isDefinedOn(e){return!e.getChild(this.indexPath_).isEmpty()}compare(e,n){let i=this.extractChild(e.node),r=this.extractChild(n.node),s=i.compareTo(r);return s===0?Et(e.name,n.name):s}makePost(e,n){let i=V(e),r=C.EMPTY_NODE.updateChild(this.indexPath_,i);return new N(n,r)}maxPost(){let e=C.EMPTY_NODE.updateChild(this.indexPath_,Gn);return new N(Xe,e)}toString(){return Pn(this.indexPath_,0).join("/")}};/**
 * @license
 * Copyright 2017 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */var ho=class extends xt{compare(e,n){let i=e.node.compareTo(n.node);return i===0?Et(e.name,n.name):i}isDefinedOn(e){return!0}indexedValueChanged(e,n){return!e.equals(n)}minPost(){return N.MIN}maxPost(){return N.MAX}makePost(e,n){let i=V(e);return new N(n,i)}toString(){return".value"}},hu=new ho;/**
 * @license
 * Copyright 2017 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */function du(t){return{type:"value",snapshotNode:t}}function Ft(t,e){return{type:"child_added",snapshotNode:e,childName:t}}function Dn(t,e){return{type:"child_removed",snapshotNode:e,childName:t}}function Ln(t,e,n){return{type:"child_changed",snapshotNode:e,childName:t,oldSnap:n}}function Im(t,e){return{type:"child_moved",snapshotNode:e,childName:t}}/**
 * @license
 * Copyright 2017 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */var xn=class{constructor(e){this.index_=e}updateChild(e,n,i,r,s,o){_(e.isIndexed(this.index_),"A node must be indexed if only a child is updated");let a=e.getImmediateChild(n);return a.getChild(r).equals(i.getChild(r))&&a.isEmpty()===i.isEmpty()||(o!=null&&(i.isEmpty()?e.hasChild(n)?o.trackChildChange(Dn(n,a)):_(e.isLeafNode(),"A child remove without an old child only makes sense on a leaf node"):a.isEmpty()?o.trackChildChange(Ft(n,i)):o.trackChildChange(Ln(n,i,a))),e.isLeafNode()&&i.isEmpty())?e:e.updateImmediateChild(n,i).withIndex(this.index_)}updateFullNode(e,n,i){return i!=null&&(e.isLeafNode()||e.forEachChild(W,(r,s)=>{n.hasChild(r)||i.trackChildChange(Dn(r,s))}),n.isLeafNode()||n.forEachChild(W,(r,s)=>{if(e.hasChild(r)){let o=e.getImmediateChild(r);o.equals(s)||i.trackChildChange(Ln(r,s,o))}else i.trackChildChange(Ft(r,s))})),n.withIndex(this.index_)}updatePriority(e,n){return e.isEmpty()?C.EMPTY_NODE:e.updatePriority(n)}filtersNodes(){return!1}getIndexedFilter(){return this}getIndex(){return this.index_}};/**
 * @license
 * Copyright 2017 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */var Zi=class t{constructor(e){this.indexedFilter_=new xn(e.getIndex()),this.index_=e.getIndex(),this.startPost_=t.getStartPost_(e),this.endPost_=t.getEndPost_(e),this.startIsInclusive_=!e.startAfterSet_,this.endIsInclusive_=!e.endBeforeSet_}getStartPost(){return this.startPost_}getEndPost(){return this.endPost_}matches(e){let n=this.startIsInclusive_?this.index_.compare(this.getStartPost(),e)<=0:this.index_.compare(this.getStartPost(),e)<0,i=this.endIsInclusive_?this.index_.compare(e,this.getEndPost())<=0:this.index_.compare(e,this.getEndPost())<0;return n&&i}updateChild(e,n,i,r,s,o){return this.matches(new N(n,i))||(i=C.EMPTY_NODE),this.indexedFilter_.updateChild(e,n,i,r,s,o)}updateFullNode(e,n,i){n.isLeafNode()&&(n=C.EMPTY_NODE);let r=n.withIndex(this.index_);r=r.updatePriority(C.EMPTY_NODE);let s=this;return n.forEachChild(W,(o,a)=>{s.matches(new N(o,a))||(r=r.updateImmediateChild(o,C.EMPTY_NODE))}),this.indexedFilter_.updateFullNode(e,r,i)}updatePriority(e,n){return e}filtersNodes(){return!0}getIndexedFilter(){return this.indexedFilter_}getIndex(){return this.index_}static getStartPost_(e){if(e.hasStart()){let n=e.getIndexStartName();return e.getIndex().makePost(e.getIndexStartValue(),n)}else return e.getIndex().minPost()}static getEndPost_(e){if(e.hasEnd()){let n=e.getIndexEndName();return e.getIndex().makePost(e.getIndexEndValue(),n)}else return e.getIndex().maxPost()}};/**
 * @license
 * Copyright 2017 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */var fo=class{constructor(e){this.withinDirectionalStart=n=>this.reverse_?this.withinEndPost(n):this.withinStartPost(n),this.withinDirectionalEnd=n=>this.reverse_?this.withinStartPost(n):this.withinEndPost(n),this.withinStartPost=n=>{let i=this.index_.compare(this.rangedFilter_.getStartPost(),n);return this.startIsInclusive_?i<=0:i<0},this.withinEndPost=n=>{let i=this.index_.compare(n,this.rangedFilter_.getEndPost());return this.endIsInclusive_?i<=0:i<0},this.rangedFilter_=new Zi(e),this.index_=e.getIndex(),this.limit_=e.getLimit(),this.reverse_=!e.isViewFromLeft(),this.startIsInclusive_=!e.startAfterSet_,this.endIsInclusive_=!e.endBeforeSet_}updateChild(e,n,i,r,s,o){return this.rangedFilter_.matches(new N(n,i))||(i=C.EMPTY_NODE),e.getImmediateChild(n).equals(i)?e:e.numChildren()<this.limit_?this.rangedFilter_.getIndexedFilter().updateChild(e,n,i,r,s,o):this.fullLimitUpdateChild_(e,n,i,s,o)}updateFullNode(e,n,i){let r;if(n.isLeafNode()||n.isEmpty())r=C.EMPTY_NODE.withIndex(this.index_);else if(this.limit_*2<n.numChildren()&&n.isIndexed(this.index_)){r=C.EMPTY_NODE.withIndex(this.index_);let s;this.reverse_?s=n.getReverseIteratorFrom(this.rangedFilter_.getEndPost(),this.index_):s=n.getIteratorFrom(this.rangedFilter_.getStartPost(),this.index_);let o=0;for(;s.hasNext()&&o<this.limit_;){let a=s.getNext();if(this.withinDirectionalStart(a))if(this.withinDirectionalEnd(a))r=r.updateImmediateChild(a.name,a.node),o++;else break;else continue}}else{r=n.withIndex(this.index_),r=r.updatePriority(C.EMPTY_NODE);let s;this.reverse_?s=r.getReverseIterator(this.index_):s=r.getIterator(this.index_);let o=0;for(;s.hasNext();){let a=s.getNext();o<this.limit_&&this.withinDirectionalStart(a)&&this.withinDirectionalEnd(a)?o++:r=r.updateImmediateChild(a.name,C.EMPTY_NODE)}}return this.rangedFilter_.getIndexedFilter().updateFullNode(e,r,i)}updatePriority(e,n){return e}filtersNodes(){return!0}getIndexedFilter(){return this.rangedFilter_.getIndexedFilter()}getIndex(){return this.index_}fullLimitUpdateChild_(e,n,i,r,s){let o;if(this.reverse_){let h=this.index_.getCompare();o=(u,f)=>h(f,u)}else o=this.index_.getCompare();let a=e;_(a.numChildren()===this.limit_,"");let c=new N(n,i),l=this.reverse_?a.getFirstChild(this.index_):a.getLastChild(this.index_),d=this.rangedFilter_.matches(c);if(a.hasChild(n)){let h=a.getImmediateChild(n),u=r.getChildAfterChild(this.index_,l,this.reverse_);for(;u!=null&&(u.name===n||a.hasChild(u.name));)u=r.getChildAfterChild(this.index_,u,this.reverse_);let f=u==null?1:o(u,c);if(d&&!i.isEmpty()&&f>=0)return s?.trackChildChange(Ln(n,i,h)),a.updateImmediateChild(n,i);{s?.trackChildChange(Dn(n,h));let p=a.updateImmediateChild(n,C.EMPTY_NODE);return u!=null&&this.rangedFilter_.matches(u)?(s?.trackChildChange(Ft(u.name,u.node)),p.updateImmediateChild(u.name,u.node)):p}}else return i.isEmpty()?e:d&&o(l,c)>=0?(s!=null&&(s.trackChildChange(Dn(l.name,l.node)),s.trackChildChange(Ft(n,i))),a.updateImmediateChild(n,i).updateImmediateChild(l.name,C.EMPTY_NODE)):e}};/**
 * @license
 * Copyright 2017 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */var po=class t{constructor(){this.limitSet_=!1,this.startSet_=!1,this.startNameSet_=!1,this.startAfterSet_=!1,this.endSet_=!1,this.endNameSet_=!1,this.endBeforeSet_=!1,this.limit_=0,this.viewFrom_="",this.indexStartValue_=null,this.indexStartName_="",this.indexEndValue_=null,this.indexEndName_="",this.index_=W}hasStart(){return this.startSet_}isViewFromLeft(){return this.viewFrom_===""?this.startSet_:this.viewFrom_==="l"}getIndexStartValue(){return _(this.startSet_,"Only valid if start has been set"),this.indexStartValue_}getIndexStartName(){return _(this.startSet_,"Only valid if start has been set"),this.startNameSet_?this.indexStartName_:yt}hasEnd(){return this.endSet_}getIndexEndValue(){return _(this.endSet_,"Only valid if end has been set"),this.indexEndValue_}getIndexEndName(){return _(this.endSet_,"Only valid if end has been set"),this.endNameSet_?this.indexEndName_:Xe}hasLimit(){return this.limitSet_}hasAnchoredLimit(){return this.limitSet_&&this.viewFrom_!==""}getLimit(){return _(this.limitSet_,"Only valid if limit has been set"),this.limit_}getIndex(){return this.index_}loadsAllData(){return!(this.startSet_||this.endSet_||this.limitSet_)}isDefault(){return this.loadsAllData()&&this.index_===W}copy(){let e=new t;return e.limitSet_=this.limitSet_,e.limit_=this.limit_,e.startSet_=this.startSet_,e.startAfterSet_=this.startAfterSet_,e.indexStartValue_=this.indexStartValue_,e.startNameSet_=this.startNameSet_,e.indexStartName_=this.indexStartName_,e.endSet_=this.endSet_,e.endBeforeSet_=this.endBeforeSet_,e.indexEndValue_=this.indexEndValue_,e.endNameSet_=this.endNameSet_,e.indexEndName_=this.indexEndName_,e.index_=this.index_,e.viewFrom_=this.viewFrom_,e}};function bm(t){return t.loadsAllData()?new xn(t.getIndex()):t.hasLimit()?new fo(t):new Zi(t)}function Tm(t,e){let n=t.copy();return n.limitSet_=!0,n.limit_=e,n.viewFrom_="r",n}function Cm(t,e){let n=t.copy();return n.index_=e,n}function El(t){let e={};if(t.isDefault())return e;let n;if(t.index_===W?n="$priority":t.index_===hu?n="$value":t.index_===gt?n="$key":(_(t.index_ instanceof On,"Unrecognized index type!"),n=t.index_.toString()),e.orderBy=q(n),t.startSet_){let i=t.startAfterSet_?"startAfter":"startAt";e[i]=q(t.indexStartValue_),t.startNameSet_&&(e[i]+=","+q(t.indexStartName_))}if(t.endSet_){let i=t.endBeforeSet_?"endBefore":"endAt";e[i]=q(t.indexEndValue_),t.endNameSet_&&(e[i]+=","+q(t.indexEndName_))}return t.limitSet_&&(t.isViewFromLeft()?e.limitToFirst=t.limit_:e.limitToLast=t.limit_),e}function Il(t){let e={};if(t.startSet_&&(e.sp=t.indexStartValue_,t.startNameSet_&&(e.sn=t.indexStartName_),e.sin=!t.startAfterSet_),t.endSet_&&(e.ep=t.indexEndValue_,t.endNameSet_&&(e.en=t.indexEndName_),e.ein=!t.endBeforeSet_),t.limitSet_){e.l=t.limit_;let n=t.viewFrom_;n===""&&(t.isViewFromLeft()?n="l":n="r"),e.vf=n}return t.index_!==W&&(e.i=t.index_.toString()),e}/**
 * @license
 * Copyright 2017 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */var mo=class t extends Ki{reportStats(e){throw new Error("Method not implemented.")}static getListenId_(e,n){return n!==void 0?"tag$"+n:(_(e._queryParams.isDefault(),"should have a tag if it's not a default query."),e._path.toString())}constructor(e,n,i,r){super(),this.repoInfo_=e,this.onDataUpdate_=n,this.authTokenProvider_=i,this.appCheckTokenProvider_=r,this.log_=Bn("p:rest:"),this.listens_={}}listen(e,n,i,r){let s=e._path.toString();this.log_("Listen called for "+s+" "+e._queryIdentifier);let o=t.getListenId_(e,i),a={};this.listens_[o]=a;let c=El(e._queryParams);this.restRequest_(s+".json",c,(l,d)=>{let h=d;if(l===404&&(h=null,l=null),l===null&&this.onDataUpdate_(s,h,!1,i),We(this.listens_,o)===a){let u;l?l===401?u="permission_denied":u="rest_error:"+l:u="ok",r(u,null)}})}unlisten(e,n){let i=t.getListenId_(e,n);delete this.listens_[i]}get(e){let n=El(e._queryParams),i=e._path.toString(),r=new Z;return this.restRequest_(i+".json",n,(s,o)=>{let a=o;s===404&&(a=null,s=null),s===null?(this.onDataUpdate_(i,a,!1,null),r.resolve(a)):r.reject(new Error(a))}),r.promise}refreshAuthToken(e){}restRequest_(e,n={},i){return n.format="export",Promise.all([this.authTokenProvider_.getToken(!1),this.appCheckTokenProvider_.getToken(!1)]).then(([r,s])=>{r&&r.accessToken&&(n.auth=r.accessToken),s&&s.token&&(n.ac=s.token);let o=(this.repoInfo_.secure?"https://":"http://")+this.repoInfo_.host+e+"?ns="+this.repoInfo_.namespace+Ve(n);this.log_("Sending REST request for "+o);let a=new XMLHttpRequest;a.onreadystatechange=()=>{if(i&&a.readyState===4){this.log_("REST Response for "+o+" received. status:",a.status,"response:",a.responseText);let c=null;if(a.status>=200&&a.status<300){try{c=St(a.responseText)}catch{ne("Failed to parse JSON response for "+o+": "+a.responseText)}i(null,c)}else a.status!==401&&a.status!==404&&ne("Got unsuccessful REST response for "+o+" Status: "+a.status),i(a.status);i=null}},a.open("GET",o,!0),a.send()})}};/**
 * @license
 * Copyright 2017 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */var _o=class{constructor(){this.rootNode_=C.EMPTY_NODE}getNode(e){return this.rootNode_.getChild(e)}updateSnapshot(e,n){this.rootNode_=this.rootNode_.updateChild(e,n)}};/**
 * @license
 * Copyright 2017 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */function er(){return{value:null,children:new Map}}function Gt(t,e,n){if(R(e))t.value=n,t.children.clear();else if(t.value!==null)t.value=t.value.updateChild(e,n);else{let i=A(e);t.children.has(i)||t.children.set(i,er());let r=t.children.get(i);e=M(e),Gt(r,e,n)}}function go(t,e){if(R(e))return t.value=null,t.children.clear(),!0;if(t.value!==null){if(t.value.isLeafNode())return!1;{let n=t.value;return t.value=null,n.forEachChild(W,(i,r)=>{Gt(t,new O(i),r)}),go(t,e)}}else if(t.children.size>0){let n=A(e);return e=M(e),t.children.has(n)&&go(t.children.get(n),e)&&t.children.delete(n),t.children.size===0}else return!0}function yo(t,e,n){t.value!==null?n(e,t.value):Sm(t,(i,r)=>{let s=new O(e.toString()+"/"+i);yo(r,s,n)})}function Sm(t,e){t.children.forEach((n,i)=>{e(i,n)})}/**
 * @license
 * Copyright 2017 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */var vo=class{constructor(e){this.collection_=e,this.last_=null}get(){let e=this.collection_.get(),n=Object.assign({},e);return this.last_&&Y(this.last_,(i,r)=>{n[i]=n[i]-r}),this.last_=e,n}};/**
 * @license
 * Copyright 2017 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */var bl=10*1e3,km=30*1e3,Am=300*1e3,wo=class{constructor(e,n){this.server_=n,this.statsToReport_={},this.statsListener_=new vo(e);let i=bl+(km-bl)*Math.random();kn(this.reportStats_.bind(this),Math.floor(i))}reportStats_(){let e=this.statsListener_.get(),n={},i=!1;Y(e,(r,s)=>{s>0&&le(this.statsToReport_,r)&&(n[r]=s,i=!0)}),i&&this.server_.reportStats(n),kn(this.reportStats_.bind(this),Math.floor(Math.random()*2*Am))}};/**
 * @license
 * Copyright 2017 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */var ve;(function(t){t[t.OVERWRITE=0]="OVERWRITE",t[t.MERGE=1]="MERGE",t[t.ACK_USER_WRITE=2]="ACK_USER_WRITE",t[t.LISTEN_COMPLETE=3]="LISTEN_COMPLETE"})(ve||(ve={}));function Jo(){return{fromUser:!0,fromServer:!1,queryId:null,tagged:!1}}function Qo(){return{fromUser:!1,fromServer:!0,queryId:null,tagged:!1}}function Xo(t){return{fromUser:!1,fromServer:!0,queryId:t,tagged:!0}}/**
 * @license
 * Copyright 2017 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */var Eo=class t{constructor(e,n,i){this.path=e,this.affectedTree=n,this.revert=i,this.type=ve.ACK_USER_WRITE,this.source=Jo()}operationForChild(e){if(R(this.path)){if(this.affectedTree.value!=null)return _(this.affectedTree.children.isEmpty(),"affectedTree should not have overlapping affected paths."),this;{let n=this.affectedTree.subtree(new O(e));return new t(P(),n,this.revert)}}else return _(A(this.path)===e,"operationForChild called for unrelated child."),new t(M(this.path),this.affectedTree,this.revert)}};/**
 * @license
 * Copyright 2017 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */var tr=class t{constructor(e,n){this.source=e,this.path=n,this.type=ve.LISTEN_COMPLETE}operationForChild(e){return R(this.path)?new t(this.source,P()):new t(this.source,M(this.path))}};/**
 * @license
 * Copyright 2017 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */var Ut=class t{constructor(e,n,i){this.source=e,this.path=n,this.snap=i,this.type=ve.OVERWRITE}operationForChild(e){return R(this.path)?new t(this.source,P(),this.snap.getImmediateChild(e)):new t(this.source,M(this.path),this.snap)}};/**
 * @license
 * Copyright 2017 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */var Mn=class t{constructor(e,n,i){this.source=e,this.path=n,this.children=i,this.type=ve.MERGE}operationForChild(e){if(R(this.path)){let n=this.children.subtree(new O(e));return n.isEmpty()?null:n.value?new Ut(this.source,P(),n.value):new t(this.source,P(),n)}else return _(A(this.path)===e,"Can't get a merge for a child not on the path of the operation"),new t(this.source,M(this.path),this.children)}toString(){return"Operation("+this.path+": "+this.source.toString()+" merge: "+this.children.toString()+")"}};/**
 * @license
 * Copyright 2017 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */var Ae=class{constructor(e,n,i){this.node_=e,this.fullyInitialized_=n,this.filtered_=i}isFullyInitialized(){return this.fullyInitialized_}isFiltered(){return this.filtered_}isCompleteForPath(e){if(R(e))return this.isFullyInitialized()&&!this.filtered_;let n=A(e);return this.isCompleteForChild(n)}isCompleteForChild(e){return this.isFullyInitialized()&&!this.filtered_||this.node_.hasChild(e)}getNode(){return this.node_}};/**
 * @license
 * Copyright 2017 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */var Io=class{constructor(e){this.query_=e,this.index_=this.query_._queryParams.getIndex()}};function Rm(t,e,n,i){let r=[],s=[];return e.forEach(o=>{o.type==="child_changed"&&t.index_.indexedValueChanged(o.oldSnap,o.snapshotNode)&&s.push(Im(o.childName,o.snapshotNode))}),Sn(t,r,"child_removed",e,i,n),Sn(t,r,"child_added",e,i,n),Sn(t,r,"child_moved",s,i,n),Sn(t,r,"child_changed",e,i,n),Sn(t,r,"value",e,i,n),r}function Sn(t,e,n,i,r,s){let o=i.filter(a=>a.type===n);o.sort((a,c)=>Pm(t,a,c)),o.forEach(a=>{let c=Nm(t,a,s);r.forEach(l=>{l.respondsTo(a.type)&&e.push(l.createEvent(c,t.query_))})})}function Nm(t,e,n){return e.type==="value"||e.type==="child_removed"||(e.prevName=n.getPredecessorChildName(e.childName,e.snapshotNode,t.index_)),e}function Pm(t,e,n){if(e.childName==null||n.childName==null)throw nt("Should only compare child_ events.");let i=new N(e.childName,e.snapshotNode),r=new N(n.childName,n.snapshotNode);return t.index_.compare(i,r)}/**
 * @license
 * Copyright 2017 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */function yr(t,e){return{eventCache:t,serverCache:e}}function An(t,e,n,i){return yr(new Ae(e,n,i),t.serverCache)}function fu(t,e,n,i){return yr(t.eventCache,new Ae(e,n,i))}function nr(t){return t.eventCache.isFullyInitialized()?t.eventCache.getNode():null}function wt(t){return t.serverCache.isFullyInitialized()?t.serverCache.getNode():null}/**
 * @license
 * Copyright 2017 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */var Bs,Om=()=>(Bs||(Bs=new fe(Op)),Bs),ie=class t{static fromObject(e){let n=new t(null);return Y(e,(i,r)=>{n=n.set(new O(i),r)}),n}constructor(e,n=Om()){this.value=e,this.children=n}isEmpty(){return this.value===null&&this.children.isEmpty()}findRootMostMatchingPathAndValue(e,n){if(this.value!=null&&n(this.value))return{path:P(),value:this.value};if(R(e))return null;{let i=A(e),r=this.children.get(i);if(r!==null){let s=r.findRootMostMatchingPathAndValue(M(e),n);return s!=null?{path:j(new O(i),s.path),value:s.value}:null}else return null}}findRootMostValueAndPath(e){return this.findRootMostMatchingPathAndValue(e,()=>!0)}subtree(e){if(R(e))return this;{let n=A(e),i=this.children.get(n);return i!==null?i.subtree(M(e)):new t(null)}}set(e,n){if(R(e))return new t(n,this.children);{let i=A(e),s=(this.children.get(i)||new t(null)).set(M(e),n),o=this.children.insert(i,s);return new t(this.value,o)}}remove(e){if(R(e))return this.children.isEmpty()?new t(null):new t(null,this.children);{let n=A(e),i=this.children.get(n);if(i){let r=i.remove(M(e)),s;return r.isEmpty()?s=this.children.remove(n):s=this.children.insert(n,r),this.value===null&&s.isEmpty()?new t(null):new t(this.value,s)}else return this}}get(e){if(R(e))return this.value;{let n=A(e),i=this.children.get(n);return i?i.get(M(e)):null}}setTree(e,n){if(R(e))return n;{let i=A(e),s=(this.children.get(i)||new t(null)).setTree(M(e),n),o;return s.isEmpty()?o=this.children.remove(i):o=this.children.insert(i,s),new t(this.value,o)}}fold(e){return this.fold_(P(),e)}fold_(e,n){let i={};return this.children.inorderTraversal((r,s)=>{i[r]=s.fold_(j(e,r),n)}),n(e,this.value,i)}findOnPath(e,n){return this.findOnPath_(e,P(),n)}findOnPath_(e,n,i){let r=this.value?i(n,this.value):!1;if(r)return r;if(R(e))return null;{let s=A(e),o=this.children.get(s);return o?o.findOnPath_(M(e),j(n,s),i):null}}foreachOnPath(e,n){return this.foreachOnPath_(e,P(),n)}foreachOnPath_(e,n,i){if(R(e))return this;{this.value&&i(n,this.value);let r=A(e),s=this.children.get(r);return s?s.foreachOnPath_(M(e),j(n,r),i):new t(null)}}foreach(e){this.foreach_(P(),e)}foreach_(e,n){this.children.inorderTraversal((i,r)=>{r.foreach_(j(e,i),n)}),this.value&&n(e,this.value)}foreachChild(e){this.children.inorderTraversal((n,i)=>{i.value&&e(n,i.value)})}};/**
 * @license
 * Copyright 2017 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */var we=class t{constructor(e){this.writeTree_=e}static empty(){return new t(new ie(null))}};function Rn(t,e,n){if(R(e))return new we(new ie(n));{let i=t.writeTree_.findRootMostValueAndPath(e);if(i!=null){let r=i.path,s=i.value,o=te(r,e);return s=s.updateChild(o,n),new we(t.writeTree_.set(r,s))}else{let r=new ie(n),s=t.writeTree_.setTree(e,r);return new we(s)}}}function bo(t,e,n){let i=t;return Y(n,(r,s)=>{i=Rn(i,j(e,r),s)}),i}function Tl(t,e){if(R(e))return we.empty();{let n=t.writeTree_.setTree(e,new ie(null));return new we(n)}}function To(t,e){return It(t,e)!=null}function It(t,e){let n=t.writeTree_.findRootMostValueAndPath(e);return n!=null?t.writeTree_.get(n.path).getChild(te(n.path,e)):null}function Cl(t){let e=[],n=t.writeTree_.value;return n!=null?n.isLeafNode()||n.forEachChild(W,(i,r)=>{e.push(new N(i,r))}):t.writeTree_.children.inorderTraversal((i,r)=>{r.value!=null&&e.push(new N(i,r.value))}),e}function Je(t,e){if(R(e))return t;{let n=It(t,e);return n!=null?new we(new ie(n)):new we(t.writeTree_.subtree(e))}}function Co(t){return t.writeTree_.isEmpty()}function Wt(t,e){return pu(P(),t.writeTree_,e)}function pu(t,e,n){if(e.value!=null)return n.updateChild(t,e.value);{let i=null;return e.children.inorderTraversal((r,s)=>{r===".priority"?(_(s.value!==null,"Priority writes must always be leaf nodes"),i=s.value):n=pu(j(t,r),s,n)}),!n.getChild(t).isEmpty()&&i!==null&&(n=n.updateChild(j(t,".priority"),i)),n}}/**
 * @license
 * Copyright 2017 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */function vr(t,e){return yu(e,t)}function Dm(t,e,n,i,r){_(i>t.lastWriteId,"Stacking an older write on top of newer ones"),r===void 0&&(r=!0),t.allWrites.push({path:e,snap:n,writeId:i,visible:r}),r&&(t.visibleWrites=Rn(t.visibleWrites,e,n)),t.lastWriteId=i}function Lm(t,e,n,i){_(i>t.lastWriteId,"Stacking an older merge on top of newer ones"),t.allWrites.push({path:e,children:n,writeId:i,visible:!0}),t.visibleWrites=bo(t.visibleWrites,e,n),t.lastWriteId=i}function xm(t,e){for(let n=0;n<t.allWrites.length;n++){let i=t.allWrites[n];if(i.writeId===e)return i}return null}function Mm(t,e){let n=t.allWrites.findIndex(a=>a.writeId===e);_(n>=0,"removeWrite called with nonexistent writeId.");let i=t.allWrites[n];t.allWrites.splice(n,1);let r=i.visible,s=!1,o=t.allWrites.length-1;for(;r&&o>=0;){let a=t.allWrites[o];a.visible&&(o>=n&&Fm(a,i.path)?r=!1:de(i.path,a.path)&&(s=!0)),o--}if(r){if(s)return Um(t),!0;if(i.snap)t.visibleWrites=Tl(t.visibleWrites,i.path);else{let a=i.children;Y(a,c=>{t.visibleWrites=Tl(t.visibleWrites,j(i.path,c))})}return!0}else return!1}function Fm(t,e){if(t.snap)return de(t.path,e);for(let n in t.children)if(t.children.hasOwnProperty(n)&&de(j(t.path,n),e))return!0;return!1}function Um(t){t.visibleWrites=mu(t.allWrites,Wm,P()),t.allWrites.length>0?t.lastWriteId=t.allWrites[t.allWrites.length-1].writeId:t.lastWriteId=-1}function Wm(t){return t.visible}function mu(t,e,n){let i=we.empty();for(let r=0;r<t.length;++r){let s=t[r];if(e(s)){let o=s.path,a;if(s.snap)de(n,o)?(a=te(n,o),i=Rn(i,a,s.snap)):de(o,n)&&(a=te(o,n),i=Rn(i,P(),s.snap.getChild(a)));else if(s.children){if(de(n,o))a=te(n,o),i=bo(i,a,s.children);else if(de(o,n))if(a=te(o,n),R(a))i=bo(i,P(),s.children);else{let c=We(s.children,A(a));if(c){let l=c.getChild(M(a));i=Rn(i,P(),l)}}}else throw nt("WriteRecord should have .snap or .children")}}return i}function _u(t,e,n,i,r){if(!i&&!r){let s=It(t.visibleWrites,e);if(s!=null)return s;{let o=Je(t.visibleWrites,e);if(Co(o))return n;if(n==null&&!To(o,P()))return null;{let a=n||C.EMPTY_NODE;return Wt(o,a)}}}else{let s=Je(t.visibleWrites,e);if(!r&&Co(s))return n;if(!r&&n==null&&!To(s,P()))return null;{let o=function(l){return(l.visible||r)&&(!i||!~i.indexOf(l.writeId))&&(de(l.path,e)||de(e,l.path))},a=mu(t.allWrites,o,e),c=n||C.EMPTY_NODE;return Wt(a,c)}}}function Vm(t,e,n){let i=C.EMPTY_NODE,r=It(t.visibleWrites,e);if(r)return r.isLeafNode()||r.forEachChild(W,(s,o)=>{i=i.updateImmediateChild(s,o)}),i;if(n){let s=Je(t.visibleWrites,e);return n.forEachChild(W,(o,a)=>{let c=Wt(Je(s,new O(o)),a);i=i.updateImmediateChild(o,c)}),Cl(s).forEach(o=>{i=i.updateImmediateChild(o.name,o.node)}),i}else{let s=Je(t.visibleWrites,e);return Cl(s).forEach(o=>{i=i.updateImmediateChild(o.name,o.node)}),i}}function jm(t,e,n,i,r){_(i||r,"Either existingEventSnap or existingServerSnap must exist");let s=j(e,n);if(To(t.visibleWrites,s))return null;{let o=Je(t.visibleWrites,s);return Co(o)?r.getChild(n):Wt(o,r.getChild(n))}}function Hm(t,e,n,i){let r=j(e,n),s=It(t.visibleWrites,r);if(s!=null)return s;if(i.isCompleteForChild(n)){let o=Je(t.visibleWrites,r);return Wt(o,i.getNode().getImmediateChild(n))}else return null}function Bm(t,e){return It(t.visibleWrites,e)}function Gm(t,e,n,i,r,s,o){let a,c=Je(t.visibleWrites,e),l=It(c,P());if(l!=null)a=l;else if(n!=null)a=Wt(c,n);else return[];if(a=a.withIndex(o),!a.isEmpty()&&!a.isLeafNode()){let d=[],h=o.getCompare(),u=s?a.getReverseIteratorFrom(i,o):a.getIteratorFrom(i,o),f=u.getNext();for(;f&&d.length<r;)h(f,i)!==0&&d.push(f),f=u.getNext();return d}else return[]}function qm(){return{visibleWrites:we.empty(),allWrites:[],lastWriteId:-1}}function ir(t,e,n,i){return _u(t.writeTree,t.treePath,e,n,i)}function Zo(t,e){return Vm(t.writeTree,t.treePath,e)}function Sl(t,e,n,i){return jm(t.writeTree,t.treePath,e,n,i)}function rr(t,e){return Bm(t.writeTree,j(t.treePath,e))}function $m(t,e,n,i,r,s){return Gm(t.writeTree,t.treePath,e,n,i,r,s)}function ea(t,e,n){return Hm(t.writeTree,t.treePath,e,n)}function gu(t,e){return yu(j(t.treePath,e),t.writeTree)}function yu(t,e){return{treePath:t,writeTree:e}}/**
 * @license
 * Copyright 2017 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */var So=class{constructor(){this.changeMap=new Map}trackChildChange(e){let n=e.type,i=e.childName;_(n==="child_added"||n==="child_changed"||n==="child_removed","Only child changes supported for tracking"),_(i!==".priority","Only non-priority child changes can be tracked.");let r=this.changeMap.get(i);if(r){let s=r.type;if(n==="child_added"&&s==="child_removed")this.changeMap.set(i,Ln(i,e.snapshotNode,r.snapshotNode));else if(n==="child_removed"&&s==="child_added")this.changeMap.delete(i);else if(n==="child_removed"&&s==="child_changed")this.changeMap.set(i,Dn(i,r.oldSnap));else if(n==="child_changed"&&s==="child_added")this.changeMap.set(i,Ft(i,e.snapshotNode));else if(n==="child_changed"&&s==="child_changed")this.changeMap.set(i,Ln(i,e.snapshotNode,r.oldSnap));else throw nt("Illegal combination of changes: "+e+" occurred after "+r)}else this.changeMap.set(i,e)}getChanges(){return Array.from(this.changeMap.values())}};/**
 * @license
 * Copyright 2017 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */var ko=class{getCompleteChild(e){return null}getChildAfterChild(e,n,i){return null}},vu=new ko,Fn=class{constructor(e,n,i=null){this.writes_=e,this.viewCache_=n,this.optCompleteServerCache_=i}getCompleteChild(e){let n=this.viewCache_.eventCache;if(n.isCompleteForChild(e))return n.getNode().getImmediateChild(e);{let i=this.optCompleteServerCache_!=null?new Ae(this.optCompleteServerCache_,!0,!1):this.viewCache_.serverCache;return ea(this.writes_,e,i)}}getChildAfterChild(e,n,i){let r=this.optCompleteServerCache_!=null?this.optCompleteServerCache_:wt(this.viewCache_),s=$m(this.writes_,r,n,1,i,e);return s.length===0?null:s[0]}};/**
 * @license
 * Copyright 2017 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */function zm(t){return{filter:t}}function Km(t,e){_(e.eventCache.getNode().isIndexed(t.filter.getIndex()),"Event snap not indexed"),_(e.serverCache.getNode().isIndexed(t.filter.getIndex()),"Server snap not indexed")}function Ym(t,e,n,i,r){let s=new So,o,a;if(n.type===ve.OVERWRITE){let l=n;l.source.fromUser?o=Ao(t,e,l.path,l.snap,i,r,s):(_(l.source.fromServer,"Unknown source."),a=l.source.tagged||e.serverCache.isFiltered()&&!R(l.path),o=sr(t,e,l.path,l.snap,i,r,a,s))}else if(n.type===ve.MERGE){let l=n;l.source.fromUser?o=Qm(t,e,l.path,l.children,i,r,s):(_(l.source.fromServer,"Unknown source."),a=l.source.tagged||e.serverCache.isFiltered(),o=Ro(t,e,l.path,l.children,i,r,a,s))}else if(n.type===ve.ACK_USER_WRITE){let l=n;l.revert?o=e_(t,e,l.path,i,r,s):o=Xm(t,e,l.path,l.affectedTree,i,r,s)}else if(n.type===ve.LISTEN_COMPLETE)o=Zm(t,e,n.path,i,s);else throw nt("Unknown operation type: "+n.type);let c=s.getChanges();return Jm(e,o,c),{viewCache:o,changes:c}}function Jm(t,e,n){let i=e.eventCache;if(i.isFullyInitialized()){let r=i.getNode().isLeafNode()||i.getNode().isEmpty(),s=nr(t);(n.length>0||!t.eventCache.isFullyInitialized()||r&&!i.getNode().equals(s)||!i.getNode().getPriority().equals(s.getPriority()))&&n.push(du(nr(e)))}}function wu(t,e,n,i,r,s){let o=e.eventCache;if(rr(i,n)!=null)return e;{let a,c;if(R(n))if(_(e.serverCache.isFullyInitialized(),"If change path is empty, we must have complete server data"),e.serverCache.isFiltered()){let l=wt(e),d=l instanceof C?l:C.EMPTY_NODE,h=Zo(i,d);a=t.filter.updateFullNode(e.eventCache.getNode(),h,s)}else{let l=ir(i,wt(e));a=t.filter.updateFullNode(e.eventCache.getNode(),l,s)}else{let l=A(n);if(l===".priority"){_(Ze(n)===1,"Can't have a priority with additional path components");let d=o.getNode();c=e.serverCache.getNode();let h=Sl(i,n,d,c);h!=null?a=t.filter.updatePriority(d,h):a=o.getNode()}else{let d=M(n),h;if(o.isCompleteForChild(l)){c=e.serverCache.getNode();let u=Sl(i,n,o.getNode(),c);u!=null?h=o.getNode().getImmediateChild(l).updateChild(d,u):h=o.getNode().getImmediateChild(l)}else h=ea(i,l,e.serverCache);h!=null?a=t.filter.updateChild(o.getNode(),l,h,d,r,s):a=o.getNode()}}return An(e,a,o.isFullyInitialized()||R(n),t.filter.filtersNodes())}}function sr(t,e,n,i,r,s,o,a){let c=e.serverCache,l,d=o?t.filter:t.filter.getIndexedFilter();if(R(n))l=d.updateFullNode(c.getNode(),i,null);else if(d.filtersNodes()&&!c.isFiltered()){let f=c.getNode().updateChild(n,i);l=d.updateFullNode(c.getNode(),f,null)}else{let f=A(n);if(!c.isCompleteForPath(n)&&Ze(n)>1)return e;let m=M(n),g=c.getNode().getImmediateChild(f).updateChild(m,i);f===".priority"?l=d.updatePriority(c.getNode(),g):l=d.updateChild(c.getNode(),f,g,m,vu,null)}let h=fu(e,l,c.isFullyInitialized()||R(n),d.filtersNodes()),u=new Fn(r,h,s);return wu(t,h,n,r,u,a)}function Ao(t,e,n,i,r,s,o){let a=e.eventCache,c,l,d=new Fn(r,e,s);if(R(n))l=t.filter.updateFullNode(e.eventCache.getNode(),i,o),c=An(e,l,!0,t.filter.filtersNodes());else{let h=A(n);if(h===".priority")l=t.filter.updatePriority(e.eventCache.getNode(),i),c=An(e,l,a.isFullyInitialized(),a.isFiltered());else{let u=M(n),f=a.getNode().getImmediateChild(h),m;if(R(u))m=i;else{let p=d.getCompleteChild(h);p!=null?zo(u)===".priority"&&p.getChild(su(u)).isEmpty()?m=p:m=p.updateChild(u,i):m=C.EMPTY_NODE}if(f.equals(m))c=e;else{let p=t.filter.updateChild(a.getNode(),h,m,u,d,o);c=An(e,p,a.isFullyInitialized(),t.filter.filtersNodes())}}}return c}function kl(t,e){return t.eventCache.isCompleteForChild(e)}function Qm(t,e,n,i,r,s,o){let a=e;return i.foreach((c,l)=>{let d=j(n,c);kl(e,A(d))&&(a=Ao(t,a,d,l,r,s,o))}),i.foreach((c,l)=>{let d=j(n,c);kl(e,A(d))||(a=Ao(t,a,d,l,r,s,o))}),a}function Al(t,e,n){return n.foreach((i,r)=>{e=e.updateChild(i,r)}),e}function Ro(t,e,n,i,r,s,o,a){if(e.serverCache.getNode().isEmpty()&&!e.serverCache.isFullyInitialized())return e;let c=e,l;R(n)?l=i:l=new ie(null).setTree(n,i);let d=e.serverCache.getNode();return l.children.inorderTraversal((h,u)=>{if(d.hasChild(h)){let f=e.serverCache.getNode().getImmediateChild(h),m=Al(t,f,u);c=sr(t,c,new O(h),m,r,s,o,a)}}),l.children.inorderTraversal((h,u)=>{let f=!e.serverCache.isCompleteForChild(h)&&u.value===null;if(!d.hasChild(h)&&!f){let m=e.serverCache.getNode().getImmediateChild(h),p=Al(t,m,u);c=sr(t,c,new O(h),p,r,s,o,a)}}),c}function Xm(t,e,n,i,r,s,o){if(rr(r,n)!=null)return e;let a=e.serverCache.isFiltered(),c=e.serverCache;if(i.value!=null){if(R(n)&&c.isFullyInitialized()||c.isCompleteForPath(n))return sr(t,e,n,c.getNode().getChild(n),r,s,a,o);if(R(n)){let l=new ie(null);return c.getNode().forEachChild(gt,(d,h)=>{l=l.set(new O(d),h)}),Ro(t,e,n,l,r,s,a,o)}else return e}else{let l=new ie(null);return i.foreach((d,h)=>{let u=j(n,d);c.isCompleteForPath(u)&&(l=l.set(d,c.getNode().getChild(u)))}),Ro(t,e,n,l,r,s,a,o)}}function Zm(t,e,n,i,r){let s=e.serverCache,o=fu(e,s.getNode(),s.isFullyInitialized()||R(n),s.isFiltered());return wu(t,o,n,i,vu,r)}function e_(t,e,n,i,r,s){let o;if(rr(i,n)!=null)return e;{let a=new Fn(i,e,r),c=e.eventCache.getNode(),l;if(R(n)||A(n)===".priority"){let d;if(e.serverCache.isFullyInitialized())d=ir(i,wt(e));else{let h=e.serverCache.getNode();_(h instanceof C,"serverChildren would be complete if leaf node"),d=Zo(i,h)}d=d,l=t.filter.updateFullNode(c,d,s)}else{let d=A(n),h=ea(i,d,e.serverCache);h==null&&e.serverCache.isCompleteForChild(d)&&(h=c.getImmediateChild(d)),h!=null?l=t.filter.updateChild(c,d,h,M(n),a,s):e.eventCache.getNode().hasChild(d)?l=t.filter.updateChild(c,d,C.EMPTY_NODE,M(n),a,s):l=c,l.isEmpty()&&e.serverCache.isFullyInitialized()&&(o=ir(i,wt(e)),o.isLeafNode()&&(l=t.filter.updateFullNode(l,o,s)))}return o=e.serverCache.isFullyInitialized()||rr(i,P())!=null,An(e,l,o,t.filter.filtersNodes())}}/**
 * @license
 * Copyright 2017 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */var No=class{constructor(e,n){this.query_=e,this.eventRegistrations_=[];let i=this.query_._queryParams,r=new xn(i.getIndex()),s=bm(i);this.processor_=zm(s);let o=n.serverCache,a=n.eventCache,c=r.updateFullNode(C.EMPTY_NODE,o.getNode(),null),l=s.updateFullNode(C.EMPTY_NODE,a.getNode(),null),d=new Ae(c,o.isFullyInitialized(),r.filtersNodes()),h=new Ae(l,a.isFullyInitialized(),s.filtersNodes());this.viewCache_=yr(h,d),this.eventGenerator_=new Io(this.query_)}get query(){return this.query_}};function t_(t){return t.viewCache_.serverCache.getNode()}function n_(t){return nr(t.viewCache_)}function i_(t,e){let n=wt(t.viewCache_);return n&&(t.query._queryParams.loadsAllData()||!R(e)&&!n.getImmediateChild(A(e)).isEmpty())?n.getChild(e):null}function Rl(t){return t.eventRegistrations_.length===0}function r_(t,e){t.eventRegistrations_.push(e)}function Nl(t,e,n){let i=[];if(n){_(e==null,"A cancel should cancel all event registrations.");let r=t.query._path;t.eventRegistrations_.forEach(s=>{let o=s.createCancelEvent(n,r);o&&i.push(o)})}if(e){let r=[];for(let s=0;s<t.eventRegistrations_.length;++s){let o=t.eventRegistrations_[s];if(!o.matches(e))r.push(o);else if(e.hasAnyCallback()){r=r.concat(t.eventRegistrations_.slice(s+1));break}}t.eventRegistrations_=r}else t.eventRegistrations_=[];return i}function Pl(t,e,n,i){e.type===ve.MERGE&&e.source.queryId!==null&&(_(wt(t.viewCache_),"We should always have a full cache before handling merges"),_(nr(t.viewCache_),"Missing event cache, even though we have a server cache"));let r=t.viewCache_,s=Ym(t.processor_,r,e,n,i);return Km(t.processor_,s.viewCache),_(s.viewCache.serverCache.isFullyInitialized()||!r.serverCache.isFullyInitialized(),"Once a server snap is complete, it should never go back"),t.viewCache_=s.viewCache,Eu(t,s.changes,s.viewCache.eventCache.getNode(),null)}function s_(t,e){let n=t.viewCache_.eventCache,i=[];return n.getNode().isLeafNode()||n.getNode().forEachChild(W,(s,o)=>{i.push(Ft(s,o))}),n.isFullyInitialized()&&i.push(du(n.getNode())),Eu(t,i,n.getNode(),e)}function Eu(t,e,n,i){let r=i?[i]:t.eventRegistrations_;return Rm(t.eventGenerator_,e,n,r)}/**
 * @license
 * Copyright 2017 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */var or,ar=class{constructor(){this.views=new Map}};function o_(t){_(!or,"__referenceConstructor has already been defined"),or=t}function a_(){return _(or,"Reference.ts has not been loaded"),or}function c_(t){return t.views.size===0}function ta(t,e,n,i){let r=e.source.queryId;if(r!==null){let s=t.views.get(r);return _(s!=null,"SyncTree gave us an op for an invalid query."),Pl(s,e,n,i)}else{let s=[];for(let o of t.views.values())s=s.concat(Pl(o,e,n,i));return s}}function Iu(t,e,n,i,r){let s=e._queryIdentifier,o=t.views.get(s);if(!o){let a=ir(n,r?i:null),c=!1;a?c=!0:i instanceof C?(a=Zo(n,i),c=!1):(a=C.EMPTY_NODE,c=!1);let l=yr(new Ae(a,c,!1),new Ae(i,r,!1));return new No(e,l)}return o}function l_(t,e,n,i,r,s){let o=Iu(t,e,i,r,s);return t.views.has(e._queryIdentifier)||t.views.set(e._queryIdentifier,o),r_(o,n),s_(o,n)}function u_(t,e,n,i){let r=e._queryIdentifier,s=[],o=[],a=et(t);if(r==="default")for(let[c,l]of t.views.entries())o=o.concat(Nl(l,n,i)),Rl(l)&&(t.views.delete(c),l.query._queryParams.loadsAllData()||s.push(l.query));else{let c=t.views.get(r);c&&(o=o.concat(Nl(c,n,i)),Rl(c)&&(t.views.delete(r),c.query._queryParams.loadsAllData()||s.push(c.query)))}return a&&!et(t)&&s.push(new(a_())(e._repo,e._path)),{removed:s,events:o}}function bu(t){let e=[];for(let n of t.views.values())n.query._queryParams.loadsAllData()||e.push(n);return e}function Qe(t,e){let n=null;for(let i of t.views.values())n=n||i_(i,e);return n}function Tu(t,e){if(e._queryParams.loadsAllData())return wr(t);{let i=e._queryIdentifier;return t.views.get(i)}}function Cu(t,e){return Tu(t,e)!=null}function et(t){return wr(t)!=null}function wr(t){for(let e of t.views.values())if(e.query._queryParams.loadsAllData())return e;return null}/**
 * @license
 * Copyright 2017 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */var cr;function h_(t){_(!cr,"__referenceConstructor has already been defined"),cr=t}function d_(){return _(cr,"Reference.ts has not been loaded"),cr}var f_=1,lr=class{constructor(e){this.listenProvider_=e,this.syncPointTree_=new ie(null),this.pendingWriteTree_=qm(),this.tagToQueryMap=new Map,this.queryToTagMap=new Map}};function na(t,e,n,i,r){return Dm(t.pendingWriteTree_,e,n,i,r),r?qt(t,new Ut(Jo(),e,n)):[]}function p_(t,e,n,i){Lm(t.pendingWriteTree_,e,n,i);let r=ie.fromObject(n);return qt(t,new Mn(Jo(),e,r))}function ze(t,e,n=!1){let i=xm(t.pendingWriteTree_,e);if(Mm(t.pendingWriteTree_,e)){let s=new ie(null);return i.snap!=null?s=s.set(P(),!0):Y(i.children,o=>{s=s.set(new O(o),!0)}),qt(t,new Eo(i.path,s,n))}else return[]}function qn(t,e,n){return qt(t,new Ut(Qo(),e,n))}function m_(t,e,n){let i=ie.fromObject(n);return qt(t,new Mn(Qo(),e,i))}function __(t,e){return qt(t,new tr(Qo(),e))}function g_(t,e,n){let i=ia(t,n);if(i){let r=ra(i),s=r.path,o=r.queryId,a=te(s,e),c=new tr(Xo(o),a);return sa(t,s,c)}else return[]}function ur(t,e,n,i,r=!1){let s=e._path,o=t.syncPointTree_.get(s),a=[];if(o&&(e._queryIdentifier==="default"||Cu(o,e))){let c=u_(o,e,n,i);c_(o)&&(t.syncPointTree_=t.syncPointTree_.remove(s));let l=c.removed;if(a=c.events,!r){let d=l.findIndex(u=>u._queryParams.loadsAllData())!==-1,h=t.syncPointTree_.findOnPath(s,(u,f)=>et(f));if(d&&!h){let u=t.syncPointTree_.subtree(s);if(!u.isEmpty()){let f=w_(u);for(let m=0;m<f.length;++m){let p=f[m],g=p.query,w=Ru(t,p);t.listenProvider_.startListening(Nn(g),Un(t,g),w.hashFn,w.onComplete)}}}!h&&l.length>0&&!i&&(d?t.listenProvider_.stopListening(Nn(e),null):l.forEach(u=>{let f=t.queryToTagMap.get(Ir(u));t.listenProvider_.stopListening(Nn(u),f)}))}E_(t,l)}return a}function Su(t,e,n,i){let r=ia(t,i);if(r!=null){let s=ra(r),o=s.path,a=s.queryId,c=te(o,e),l=new Ut(Xo(a),c,n);return sa(t,o,l)}else return[]}function y_(t,e,n,i){let r=ia(t,i);if(r){let s=ra(r),o=s.path,a=s.queryId,c=te(o,e),l=ie.fromObject(n),d=new Mn(Xo(a),c,l);return sa(t,o,d)}else return[]}function Po(t,e,n,i=!1){let r=e._path,s=null,o=!1;t.syncPointTree_.foreachOnPath(r,(u,f)=>{let m=te(u,r);s=s||Qe(f,m),o=o||et(f)});let a=t.syncPointTree_.get(r);a?(o=o||et(a),s=s||Qe(a,P())):(a=new ar,t.syncPointTree_=t.syncPointTree_.set(r,a));let c;s!=null?c=!0:(c=!1,s=C.EMPTY_NODE,t.syncPointTree_.subtree(r).foreachChild((f,m)=>{let p=Qe(m,P());p&&(s=s.updateImmediateChild(f,p))}));let l=Cu(a,e);if(!l&&!e._queryParams.loadsAllData()){let u=Ir(e);_(!t.queryToTagMap.has(u),"View does not exist, but we have a tag");let f=I_();t.queryToTagMap.set(u,f),t.tagToQueryMap.set(f,u)}let d=vr(t.pendingWriteTree_,r),h=l_(a,e,n,d,s,c);if(!l&&!o&&!i){let u=Tu(a,e);h=h.concat(b_(t,e,u))}return h}function Er(t,e,n){let r=t.pendingWriteTree_,s=t.syncPointTree_.findOnPath(e,(o,a)=>{let c=te(o,e),l=Qe(a,c);if(l)return l});return _u(r,e,s,n,!0)}function v_(t,e){let n=e._path,i=null;t.syncPointTree_.foreachOnPath(n,(l,d)=>{let h=te(l,n);i=i||Qe(d,h)});let r=t.syncPointTree_.get(n);r?i=i||Qe(r,P()):(r=new ar,t.syncPointTree_=t.syncPointTree_.set(n,r));let s=i!=null,o=s?new Ae(i,!0,!1):null,a=vr(t.pendingWriteTree_,e._path),c=Iu(r,e,a,s?o.getNode():C.EMPTY_NODE,s);return n_(c)}function qt(t,e){return ku(e,t.syncPointTree_,null,vr(t.pendingWriteTree_,P()))}function ku(t,e,n,i){if(R(t.path))return Au(t,e,n,i);{let r=e.get(P());n==null&&r!=null&&(n=Qe(r,P()));let s=[],o=A(t.path),a=t.operationForChild(o),c=e.children.get(o);if(c&&a){let l=n?n.getImmediateChild(o):null,d=gu(i,o);s=s.concat(ku(a,c,l,d))}return r&&(s=s.concat(ta(r,t,i,n))),s}}function Au(t,e,n,i){let r=e.get(P());n==null&&r!=null&&(n=Qe(r,P()));let s=[];return e.children.inorderTraversal((o,a)=>{let c=n?n.getImmediateChild(o):null,l=gu(i,o),d=t.operationForChild(o);d&&(s=s.concat(Au(d,a,c,l)))}),r&&(s=s.concat(ta(r,t,i,n))),s}function Ru(t,e){let n=e.query,i=Un(t,n);return{hashFn:()=>(t_(e)||C.EMPTY_NODE).hash(),onComplete:r=>{if(r==="ok")return i?g_(t,n._path,i):__(t,n._path);{let s=xp(r,n);return ur(t,n,null,s)}}}}function Un(t,e){let n=Ir(e);return t.queryToTagMap.get(n)}function Ir(t){return t._path.toString()+"$"+t._queryIdentifier}function ia(t,e){return t.tagToQueryMap.get(e)}function ra(t){let e=t.indexOf("$");return _(e!==-1&&e<t.length-1,"Bad queryKey."),{queryId:t.substr(e+1),path:new O(t.substr(0,e))}}function sa(t,e,n){let i=t.syncPointTree_.get(e);_(i,"Missing sync point for query tag that we're tracking");let r=vr(t.pendingWriteTree_,e);return ta(i,n,r,null)}function w_(t){return t.fold((e,n,i)=>{if(n&&et(n))return[wr(n)];{let r=[];return n&&(r=bu(n)),Y(i,(s,o)=>{r=r.concat(o)}),r}})}function Nn(t){return t._queryParams.loadsAllData()&&!t._queryParams.isDefault()?new(d_())(t._repo,t._path):t}function E_(t,e){for(let n=0;n<e.length;++n){let i=e[n];if(!i._queryParams.loadsAllData()){let r=Ir(i),s=t.queryToTagMap.get(r);t.queryToTagMap.delete(r),t.tagToQueryMap.delete(s)}}}function I_(){return f_++}function b_(t,e,n){let i=e._path,r=Un(t,e),s=Ru(t,n),o=t.listenProvider_.startListening(Nn(e),r,s.hashFn,s.onComplete),a=t.syncPointTree_.subtree(i);if(r)_(!et(a.value),"If we're adding a query, it shouldn't be shadowed");else{let c=a.fold((l,d,h)=>{if(!R(l)&&d&&et(d))return[wr(d).query];{let u=[];return d&&(u=u.concat(bu(d).map(f=>f.query))),Y(h,(f,m)=>{u=u.concat(m)}),u}});for(let l=0;l<c.length;++l){let d=c[l];t.listenProvider_.stopListening(Nn(d),Un(t,d))}}return o}/**
 * @license
 * Copyright 2017 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */var Oo=class t{constructor(e){this.node_=e}getImmediateChild(e){let n=this.node_.getImmediateChild(e);return new t(n)}node(){return this.node_}},Do=class t{constructor(e,n){this.syncTree_=e,this.path_=n}getImmediateChild(e){let n=j(this.path_,e);return new t(this.syncTree_,n)}node(){return Er(this.syncTree_,this.path_)}},T_=function(t){return t=t||{},t.timestamp=t.timestamp||new Date().getTime(),t},Ol=function(t,e,n){if(!t||typeof t!="object")return t;if(_(".sv"in t,"Unexpected leaf node or priority contents"),typeof t[".sv"]=="string")return C_(t[".sv"],e,n);if(typeof t[".sv"]=="object")return S_(t[".sv"],e);_(!1,"Unexpected server value: "+JSON.stringify(t,null,2))},C_=function(t,e,n){if(t==="timestamp")return n.timestamp;_(!1,"Unexpected server value: "+t)},S_=function(t,e,n){t.hasOwnProperty("increment")||_(!1,"Unexpected server value: "+JSON.stringify(t,null,2));let i=t.increment;typeof i!="number"&&_(!1,"Unexpected increment value: "+i);let r=e.node();if(_(r!==null&&typeof r<"u","Expected ChildrenNode.EMPTY_NODE for nulls"),!r.isLeafNode())return i;let o=r.getValue();return typeof o!="number"?i:o+i},Nu=function(t,e,n,i){return aa(e,new Do(n,t),i)},oa=function(t,e,n){return aa(t,new Oo(e),n)};function aa(t,e,n){let i=t.getPriority().val(),r=Ol(i,e.getImmediateChild(".priority"),n),s;if(t.isLeafNode()){let o=t,a=Ol(o.getValue(),e,n);return a!==o.getValue()||r!==o.getPriority().val()?new Me(a,V(r)):t}else{let o=t;return s=o,r!==o.getPriority().val()&&(s=s.updatePriority(new Me(r))),o.forEachChild(W,(a,c)=>{let l=aa(c,e.getImmediateChild(a),n);l!==c&&(s=s.updateImmediateChild(a,l))}),s}}/**
 * @license
 * Copyright 2017 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */var Wn=class{constructor(e="",n=null,i={children:{},childCount:0}){this.name=e,this.parent=n,this.node=i}};function br(t,e){let n=e instanceof O?e:new O(e),i=t,r=A(n);for(;r!==null;){let s=We(i.node.children,r)||{children:{},childCount:0};i=new Wn(r,i,s),n=M(n),r=A(n)}return i}function bt(t){return t.node.value}function ca(t,e){t.node.value=e,Lo(t)}function Pu(t){return t.node.childCount>0}function k_(t){return bt(t)===void 0&&!Pu(t)}function Tr(t,e){Y(t.node.children,(n,i)=>{e(new Wn(n,t,i))})}function Ou(t,e,n,i){n&&!i&&e(t),Tr(t,r=>{Ou(r,e,!0,i)}),n&&i&&e(t)}function A_(t,e,n){let i=n?t:t.parent;for(;i!==null;){if(e(i))return!0;i=i.parent}return!1}function $n(t){return new O(t.parent===null?t.name:$n(t.parent)+"/"+t.name)}function Lo(t){t.parent!==null&&R_(t.parent,t.name,t)}function R_(t,e,n){let i=k_(n),r=le(t.node.children,e);i&&r?(delete t.node.children[e],t.node.childCount--,Lo(t)):!i&&!r&&(t.node.children[e]=n.node,t.node.childCount++,Lo(t))}/**
 * @license
 * Copyright 2017 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */var N_=/[\[\].#$\/\u0000-\u001F\u007F]/,P_=/[\[\].#$\u0000-\u001F\u007F]/,Gs=10*1024*1024,la=function(t){return typeof t=="string"&&t.length!==0&&!N_.test(t)},Du=function(t){return typeof t=="string"&&t.length!==0&&!P_.test(t)},O_=function(t){return t&&(t=t.replace(/^\/*\.info(\/|$)/,"/")),Du(t)},Vn=function(t){return t===null||typeof t=="string"||typeof t=="number"&&!gr(t)||t&&typeof t=="object"&&le(t,".sv")},hr=function(t,e,n,i){i&&e===void 0||zn(it(t,"value"),e,n)},zn=function(t,e,n){let i=n instanceof O?new ro(n,t):n;if(e===void 0)throw new Error(t+"contains undefined "+pt(i));if(typeof e=="function")throw new Error(t+"contains a function "+pt(i)+" with contents = "+e.toString());if(gr(e))throw new Error(t+"contains "+e.toString()+" "+pt(i));if(typeof e=="string"&&e.length>Gs/3&&tn(e)>Gs)throw new Error(t+"contains a string greater than "+Gs+" utf8 bytes "+pt(i)+" ('"+e.substring(0,50)+"...')");if(e&&typeof e=="object"){let r=!1,s=!1;if(Y(e,(o,a)=>{if(o===".value")r=!0;else if(o!==".priority"&&o!==".sv"&&(s=!0,!la(o)))throw new Error(t+" contains an invalid key ("+o+") "+pt(i)+`.  Keys must be non-empty strings and can't contain ".", "#", "$", "/", "[", or "]"`);um(i,o),zn(t,a,i),hm(i)}),r&&s)throw new Error(t+' contains ".value" child '+pt(i)+" in addition to actual children.")}},D_=function(t,e){let n,i;for(n=0;n<e.length;n++){i=e[n];let s=Pn(i);for(let o=0;o<s.length;o++)if(!(s[o]===".priority"&&o===s.length-1)){if(!la(s[o]))throw new Error(t+"contains an invalid key ("+s[o]+") in path "+i.toString()+`. Keys must be non-empty strings and can't contain ".", "#", "$", "/", "[", or "]"`)}}e.sort(lm);let r=null;for(n=0;n<e.length;n++){if(i=e[n],r!==null&&de(r,i))throw new Error(t+"contains a path "+r.toString()+" that is ancestor of another path "+i.toString());r=i}},Lu=function(t,e,n,i){if(i&&e===void 0)return;let r=it(t,"values");if(!(e&&typeof e=="object")||Array.isArray(e))throw new Error(r+" must be an object containing the children to replace.");let s=[];Y(e,(o,a)=>{let c=new O(o);if(zn(r,a,j(n,c)),zo(c)===".priority"&&!Vn(a))throw new Error(r+"contains an invalid value for '"+c.toString()+"', which must be a valid Firebase priority (a string, finite number, server value, or null).");s.push(c)}),D_(r,s)},L_=function(t,e,n){if(!(n&&e===void 0)){if(gr(e))throw new Error(it(t,"priority")+"is "+e.toString()+", but must be a valid Firebase priority (a string, finite number, server value, or null).");if(!Vn(e))throw new Error(it(t,"priority")+"must be a valid Firebase priority (a string, finite number, server value, or null).")}};var ua=function(t,e,n,i){if(!(i&&n===void 0)&&!Du(n))throw new Error(it(t,e)+'was an invalid path = "'+n+`". Paths must be non-empty strings and can't contain ".", "#", "$", "[", or "]"`)},x_=function(t,e,n,i){n&&(n=n.replace(/^\/*\.info(\/|$)/,"/")),ua(t,e,n,i)},Ke=function(t,e){if(A(e)===".info")throw new Error(t+" failed = Can't modify data under /.info/")},M_=function(t,e){let n=e.path.toString();if(typeof e.repoInfo.host!="string"||e.repoInfo.host.length===0||!la(e.repoInfo.namespace)&&e.repoInfo.host.split(":")[0]!=="localhost"||n.length!==0&&!O_(n))throw new Error(it(t,"url")+`must be a valid firebase URL and the path can't contain ".", "#", "$", "[", or "]".`)};/**
 * @license
 * Copyright 2017 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */var xo=class{constructor(){this.eventLists_=[],this.recursionDepth_=0}};function Cr(t,e){let n=null;for(let i=0;i<e.length;i++){let r=e[i],s=r.getPath();n!==null&&!Ko(s,n.path)&&(t.eventLists_.push(n),n=null),n===null&&(n={events:[],path:s}),n.events.push(r)}n&&t.eventLists_.push(n)}function xu(t,e,n){Cr(t,n),Mu(t,i=>Ko(i,e))}function oe(t,e,n){Cr(t,n),Mu(t,i=>de(i,e)||de(e,i))}function Mu(t,e){t.recursionDepth_++;let n=!0;for(let i=0;i<t.eventLists_.length;i++){let r=t.eventLists_[i];if(r){let s=r.path;e(s)?(F_(t.eventLists_[i]),t.eventLists_[i]=null):n=!1}}n&&(t.eventLists_=[]),t.recursionDepth_--}function F_(t){for(let e=0;e<t.events.length;e++){let n=t.events[e];if(n!==null){t.events[e]=null;let i=n.getEventRunner();_t&&K("event: "+n.toString()),Bt(i)}}}/**
 * @license
 * Copyright 2017 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */var U_="repo_interrupt",W_=25,Mo=class{constructor(e,n,i,r){this.repoInfo_=e,this.forceRestClient_=n,this.authTokenProvider_=i,this.appCheckProvider_=r,this.dataUpdateCount=0,this.statsListener_=null,this.eventQueue_=new xo,this.nextWriteId_=1,this.interceptServerDataCallback_=null,this.onDisconnect_=er(),this.transactionQueueTree_=new Wn,this.persistentConnection_=null,this.key=this.repoInfo_.toURLString()}toString(){return(this.repoInfo_.secure?"https://":"http://")+this.repoInfo_.host}};function V_(t,e,n){if(t.stats_=$o(t.repoInfo_),t.forceRestClient_||Wp())t.server_=new mo(t.repoInfo_,(i,r,s,o)=>{Dl(t,i,r,s,o)},t.authTokenProvider_,t.appCheckProvider_),setTimeout(()=>Ll(t,!0),0);else{if(typeof n<"u"&&n!==null){if(typeof n!="object")throw new Error("Only objects are supported for option databaseAuthVariableOverride");try{q(n)}catch(i){throw new Error("Invalid authOverride provided: "+i)}}t.persistentConnection_=new vt(t.repoInfo_,e,(i,r,s,o)=>{Dl(t,i,r,s,o)},i=>{Ll(t,i)},i=>{j_(t,i)},t.authTokenProvider_,t.appCheckProvider_,n),t.server_=t.persistentConnection_}t.authTokenProvider_.addTokenChangeListener(i=>{t.server_.refreshAuthToken(i)}),t.appCheckProvider_.addTokenChangeListener(i=>{t.server_.refreshAppCheckToken(i.token)}),t.statsReporter_=jp(t.repoInfo_,()=>new wo(t.stats_,t.server_)),t.infoData_=new _o,t.infoSyncTree_=new lr({startListening:(i,r,s,o)=>{let a=[],c=t.infoData_.getNode(i._path);return c.isEmpty()||(a=qn(t.infoSyncTree_,i._path,c),setTimeout(()=>{o("ok")},0)),a},stopListening:()=>{}}),ha(t,"connected",!1),t.serverSyncTree_=new lr({startListening:(i,r,s,o)=>(t.server_.listen(i,s,r,(a,c)=>{let l=o(a,c);oe(t.eventQueue_,i._path,l)}),[]),stopListening:(i,r)=>{t.server_.unlisten(i,r)}})}function Fu(t){let n=t.infoData_.getNode(new O(".info/serverTimeOffset")).val()||0;return new Date().getTime()+n}function Kn(t){return T_({timestamp:Fu(t)})}function Dl(t,e,n,i,r){t.dataUpdateCount++;let s=new O(e);n=t.interceptServerDataCallback_?t.interceptServerDataCallback_(e,n):n;let o=[];if(r)if(i){let c=en(n,l=>V(l));o=y_(t.serverSyncTree_,s,c,r)}else{let c=V(n);o=Su(t.serverSyncTree_,s,c,r)}else if(i){let c=en(n,l=>V(l));o=m_(t.serverSyncTree_,s,c)}else{let c=V(n);o=qn(t.serverSyncTree_,s,c)}let a=s;o.length>0&&(a=Vt(t,s)),oe(t.eventQueue_,a,o)}function Ll(t,e){ha(t,"connected",e),e===!1&&q_(t)}function j_(t,e){Y(e,(n,i)=>{ha(t,n,i)})}function ha(t,e,n){let i=new O("/.info/"+e),r=V(n);t.infoData_.updateSnapshot(i,r);let s=qn(t.infoSyncTree_,i,r);oe(t.eventQueue_,i,s)}function Sr(t){return t.nextWriteId_++}function H_(t,e,n){let i=v_(t.serverSyncTree_,e);return i!=null?Promise.resolve(i):t.server_.get(e).then(r=>{let s=V(r).withIndex(e._queryParams.getIndex());Po(t.serverSyncTree_,e,n,!0);let o;if(e._queryParams.loadsAllData())o=qn(t.serverSyncTree_,e._path,s);else{let a=Un(t.serverSyncTree_,e);o=Su(t.serverSyncTree_,e._path,s,a)}return oe(t.eventQueue_,e._path,o),ur(t.serverSyncTree_,e,n,null,!0),s},r=>($t(t,"get for query "+q(e)+" failed: "+r),Promise.reject(new Error(r))))}function B_(t,e,n,i,r){$t(t,"set",{path:e.toString(),value:n,priority:i});let s=Kn(t),o=V(n,i),a=Er(t.serverSyncTree_,e),c=oa(o,a,s),l=Sr(t),d=na(t.serverSyncTree_,e,c,l,!0);Cr(t.eventQueue_,d),t.server_.put(e.toString(),o.val(!0),(u,f)=>{let m=u==="ok";m||ne("set at "+e+" failed: "+u);let p=ze(t.serverSyncTree_,l,!m);oe(t.eventQueue_,e,p),tt(t,r,u,f)});let h=fa(t,e);Vt(t,h),oe(t.eventQueue_,h,[])}function G_(t,e,n,i){$t(t,"update",{path:e.toString(),value:n});let r=!0,s=Kn(t),o={};if(Y(n,(a,c)=>{r=!1,o[a]=Nu(j(e,a),V(c),t.serverSyncTree_,s)}),r)K("update() called with empty data.  Don't do anything."),tt(t,i,"ok",void 0);else{let a=Sr(t),c=p_(t.serverSyncTree_,e,o,a);Cr(t.eventQueue_,c),t.server_.merge(e.toString(),n,(l,d)=>{let h=l==="ok";h||ne("update at "+e+" failed: "+l);let u=ze(t.serverSyncTree_,a,!h),f=u.length>0?Vt(t,e):e;oe(t.eventQueue_,f,u),tt(t,i,l,d)}),Y(n,l=>{let d=fa(t,j(e,l));Vt(t,d)}),oe(t.eventQueue_,e,[])}}function q_(t){$t(t,"onDisconnectEvents");let e=Kn(t),n=er();yo(t.onDisconnect_,P(),(r,s)=>{let o=Nu(r,s,t.serverSyncTree_,e);Gt(n,r,o)});let i=[];yo(n,P(),(r,s)=>{i=i.concat(qn(t.serverSyncTree_,r,s));let o=fa(t,r);Vt(t,o)}),t.onDisconnect_=er(),oe(t.eventQueue_,P(),i)}function $_(t,e,n){t.server_.onDisconnectCancel(e.toString(),(i,r)=>{i==="ok"&&go(t.onDisconnect_,e),tt(t,n,i,r)})}function xl(t,e,n,i){let r=V(n);t.server_.onDisconnectPut(e.toString(),r.val(!0),(s,o)=>{s==="ok"&&Gt(t.onDisconnect_,e,r),tt(t,i,s,o)})}function z_(t,e,n,i,r){let s=V(n,i);t.server_.onDisconnectPut(e.toString(),s.val(!0),(o,a)=>{o==="ok"&&Gt(t.onDisconnect_,e,s),tt(t,r,o,a)})}function K_(t,e,n,i){if(kt(n)){K("onDisconnect().update() called with empty data.  Don't do anything."),tt(t,i,"ok",void 0);return}t.server_.onDisconnectMerge(e.toString(),n,(r,s)=>{r==="ok"&&Y(n,(o,a)=>{let c=V(a);Gt(t.onDisconnect_,j(e,o),c)}),tt(t,i,r,s)})}function Y_(t,e,n){let i;A(e._path)===".info"?i=Po(t.infoSyncTree_,e,n):i=Po(t.serverSyncTree_,e,n),xu(t.eventQueue_,e._path,i)}function Ml(t,e,n){let i;A(e._path)===".info"?i=ur(t.infoSyncTree_,e,n):i=ur(t.serverSyncTree_,e,n),xu(t.eventQueue_,e._path,i)}function J_(t){t.persistentConnection_&&t.persistentConnection_.interrupt(U_)}function $t(t,...e){let n="";t.persistentConnection_&&(n=t.persistentConnection_.id+":"),K(n,...e)}function tt(t,e,n,i){e&&Bt(()=>{if(n==="ok")e(null);else{let r=(n||"error").toUpperCase(),s=r;i&&(s+=": "+i);let o=new Error(s);o.code=r,e(o)}})}function Q_(t,e,n,i,r,s){$t(t,"transaction on "+e);let o={path:e,update:n,onComplete:i,status:null,order:Vl(),applyLocally:s,retryCount:0,unwatcher:r,abortReason:null,currentWriteId:null,currentInputSnapshot:null,currentOutputSnapshotRaw:null,currentOutputSnapshotResolved:null},a=da(t,e,void 0);o.currentInputSnapshot=a;let c=o.update(a.val());if(c===void 0)o.unwatcher(),o.currentOutputSnapshotRaw=null,o.currentOutputSnapshotResolved=null,o.onComplete&&o.onComplete(null,!1,o.currentInputSnapshot);else{zn("transaction failed: Data returned ",c,o.path),o.status=0;let l=br(t.transactionQueueTree_,e),d=bt(l)||[];d.push(o),ca(l,d);let h;typeof c=="object"&&c!==null&&le(c,".priority")?(h=We(c,".priority"),_(Vn(h),"Invalid priority returned by transaction. Priority must be a valid string, finite number, server value, or null.")):h=(Er(t.serverSyncTree_,e)||C.EMPTY_NODE).getPriority().val();let u=Kn(t),f=V(c,h),m=oa(f,a,u);o.currentOutputSnapshotRaw=f,o.currentOutputSnapshotResolved=m,o.currentWriteId=Sr(t);let p=na(t.serverSyncTree_,e,m,o.currentWriteId,o.applyLocally);oe(t.eventQueue_,e,p),kr(t,t.transactionQueueTree_)}}function da(t,e,n){return Er(t.serverSyncTree_,e,n)||C.EMPTY_NODE}function kr(t,e=t.transactionQueueTree_){if(e||Ar(t,e),bt(e)){let n=Wu(t,e);_(n.length>0,"Sending zero length transaction queue"),n.every(r=>r.status===0)&&X_(t,$n(e),n)}else Pu(e)&&Tr(e,n=>{kr(t,n)})}function X_(t,e,n){let i=n.map(l=>l.currentWriteId),r=da(t,e,i),s=r,o=r.hash();for(let l=0;l<n.length;l++){let d=n[l];_(d.status===0,"tryToSendTransactionQueue_: items in queue should all be run."),d.status=1,d.retryCount++;let h=te(e,d.path);s=s.updateChild(h,d.currentOutputSnapshotRaw)}let a=s.val(!0),c=e;t.server_.put(c.toString(),a,l=>{$t(t,"transaction put response",{path:c.toString(),status:l});let d=[];if(l==="ok"){let h=[];for(let u=0;u<n.length;u++)n[u].status=2,d=d.concat(ze(t.serverSyncTree_,n[u].currentWriteId)),n[u].onComplete&&h.push(()=>n[u].onComplete(null,!0,n[u].currentOutputSnapshotResolved)),n[u].unwatcher();Ar(t,br(t.transactionQueueTree_,e)),kr(t,t.transactionQueueTree_),oe(t.eventQueue_,e,d);for(let u=0;u<h.length;u++)Bt(h[u])}else{if(l==="datastale")for(let h=0;h<n.length;h++)n[h].status===3?n[h].status=4:n[h].status=0;else{ne("transaction at "+c.toString()+" failed: "+l);for(let h=0;h<n.length;h++)n[h].status=4,n[h].abortReason=l}Vt(t,e)}},o)}function Vt(t,e){let n=Uu(t,e),i=$n(n),r=Wu(t,n);return Z_(t,r,i),i}function Z_(t,e,n){if(e.length===0)return;let i=[],r=[],o=e.filter(a=>a.status===0).map(a=>a.currentWriteId);for(let a=0;a<e.length;a++){let c=e[a],l=te(n,c.path),d=!1,h;if(_(l!==null,"rerunTransactionsUnderNode_: relativePath should not be null."),c.status===4)d=!0,h=c.abortReason,r=r.concat(ze(t.serverSyncTree_,c.currentWriteId,!0));else if(c.status===0)if(c.retryCount>=W_)d=!0,h="maxretry",r=r.concat(ze(t.serverSyncTree_,c.currentWriteId,!0));else{let u=da(t,c.path,o);c.currentInputSnapshot=u;let f=e[a].update(u.val());if(f!==void 0){zn("transaction failed: Data returned ",f,c.path);let m=V(f);typeof f=="object"&&f!=null&&le(f,".priority")||(m=m.updatePriority(u.getPriority()));let g=c.currentWriteId,w=Kn(t),I=oa(m,u,w);c.currentOutputSnapshotRaw=m,c.currentOutputSnapshotResolved=I,c.currentWriteId=Sr(t),o.splice(o.indexOf(g),1),r=r.concat(na(t.serverSyncTree_,c.path,I,c.currentWriteId,c.applyLocally)),r=r.concat(ze(t.serverSyncTree_,g,!0))}else d=!0,h="nodata",r=r.concat(ze(t.serverSyncTree_,c.currentWriteId,!0))}oe(t.eventQueue_,n,r),r=[],d&&(e[a].status=2,(function(u){setTimeout(u,Math.floor(0))})(e[a].unwatcher),e[a].onComplete&&(h==="nodata"?i.push(()=>e[a].onComplete(null,!1,e[a].currentInputSnapshot)):i.push(()=>e[a].onComplete(new Error(h),!1,null))))}Ar(t,t.transactionQueueTree_);for(let a=0;a<i.length;a++)Bt(i[a]);kr(t,t.transactionQueueTree_)}function Uu(t,e){let n,i=t.transactionQueueTree_;for(n=A(e);n!==null&&bt(i)===void 0;)i=br(i,n),e=M(e),n=A(e);return i}function Wu(t,e){let n=[];return Vu(t,e,n),n.sort((i,r)=>i.order-r.order),n}function Vu(t,e,n){let i=bt(e);if(i)for(let r=0;r<i.length;r++)n.push(i[r]);Tr(e,r=>{Vu(t,r,n)})}function Ar(t,e){let n=bt(e);if(n){let i=0;for(let r=0;r<n.length;r++)n[r].status!==2&&(n[i]=n[r],i++);n.length=i,ca(e,n.length>0?n:void 0)}Tr(e,i=>{Ar(t,i)})}function fa(t,e){let n=$n(Uu(t,e)),i=br(t.transactionQueueTree_,e);return A_(i,r=>{qs(t,r)}),qs(t,i),Ou(i,r=>{qs(t,r)}),n}function qs(t,e){let n=bt(e);if(n){let i=[],r=[],s=-1;for(let o=0;o<n.length;o++)n[o].status===3||(n[o].status===1?(_(s===o-1,"All SENT items should be at beginning of queue."),s=o,n[o].status=3,n[o].abortReason="set"):(_(n[o].status===0,"Unexpected transaction status in abort"),n[o].unwatcher(),r=r.concat(ze(t.serverSyncTree_,n[o].currentWriteId,!0)),n[o].onComplete&&i.push(n[o].onComplete.bind(null,new Error("set"),!1,null))));s===-1?ca(e,void 0):n.length=s+1,oe(t.eventQueue_,$n(e),r);for(let o=0;o<i.length;o++)Bt(i[o])}}/**
 * @license
 * Copyright 2017 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */function eg(t){let e="",n=t.split("/");for(let i=0;i<n.length;i++)if(n[i].length>0){let r=n[i];try{r=decodeURIComponent(r.replace(/\+/g," "))}catch{}e+="/"+r}return e}function tg(t){let e={};t.charAt(0)==="?"&&(t=t.substring(1));for(let n of t.split("&")){if(n.length===0)continue;let i=n.split("=");i.length===2?e[decodeURIComponent(i[0])]=decodeURIComponent(i[1]):ne(`Invalid query segment '${n}' in query '${t}'`)}return e}var Fl=function(t,e){let n=ng(t),i=n.namespace;n.domain==="firebase.com"&&xe(n.host+" is no longer supported. Please use <YOUR FIREBASE>.firebaseio.com instead"),(!i||i==="undefined")&&n.domain!=="localhost"&&xe("Cannot parse Firebase url. Please use https://<YOUR FIREBASE>.firebaseio.com"),n.secure||Np();let r=n.scheme==="ws"||n.scheme==="wss";return{repoInfo:new qi(n.host,n.secure,i,r,e,"",i!==n.subdomain),path:new O(n.pathString)}},ng=function(t){let e="",n="",i="",r="",s="",o=!0,a="https",c=443;if(typeof t=="string"){let l=t.indexOf("//");l>=0&&(a=t.substring(0,l-1),t=t.substring(l+2));let d=t.indexOf("/");d===-1&&(d=t.length);let h=t.indexOf("?");h===-1&&(h=t.length),e=t.substring(0,Math.min(d,h)),d<h&&(r=eg(t.substring(d,h)));let u=tg(t.substring(Math.min(t.length,h)));l=e.indexOf(":"),l>=0?(o=a==="https"||a==="wss",c=parseInt(e.substring(l+1),10)):l=e.length;let f=e.slice(0,l);if(f.toLowerCase()==="localhost")n="localhost";else if(f.split(".").length<=2)n=f;else{let m=e.indexOf(".");i=e.substring(0,m).toLowerCase(),n=e.substring(m+1),s=i}"ns"in u&&(s=u.ns)}return{host:e,port:c,domain:n,subdomain:i,secure:o,scheme:a,pathString:r,namespace:s}};/**
 * @license
 * Copyright 2017 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */var Ul="-0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ_abcdefghijklmnopqrstuvwxyz",ig=(function(){let t=0,e=[];return function(n){let i=n===t;t=n;let r,s=new Array(8);for(r=7;r>=0;r--)s[r]=Ul.charAt(n%64),n=Math.floor(n/64);_(n===0,"Cannot push at time == 0");let o=s.join("");if(i){for(r=11;r>=0&&e[r]===63;r--)e[r]=0;e[r]++}else for(r=0;r<12;r++)e[r]=Math.floor(Math.random()*64);for(r=0;r<12;r++)o+=Ul.charAt(e[r]);return _(o.length===20,"nextPushId: Length should be 20."),o}})();/**
 * @license
 * Copyright 2017 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */var dr=class{constructor(e,n,i,r){this.eventType=e,this.eventRegistration=n,this.snapshot=i,this.prevName=r}getPath(){let e=this.snapshot.ref;return this.eventType==="value"?e._path:e.parent._path}getEventType(){return this.eventType}getEventRunner(){return this.eventRegistration.getEventRunner(this)}toString(){return this.getPath().toString()+":"+this.eventType+":"+q(this.snapshot.exportVal())}},fr=class{constructor(e,n,i){this.eventRegistration=e,this.error=n,this.path=i}getPath(){return this.path}getEventType(){return"cancel"}getEventRunner(){return this.eventRegistration.getEventRunner(this)}toString(){return this.path.toString()+":cancel"}};/**
 * @license
 * Copyright 2017 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */var pr=class{constructor(e,n){this.snapshotCallback=e,this.cancelCallback=n}onValue(e,n){this.snapshotCallback.call(null,e,n)}onCancel(e){return _(this.hasCancelCallback,"Raising a cancel event on a listener with no cancel callback"),this.cancelCallback.call(null,e)}get hasCancelCallback(){return!!this.cancelCallback}matches(e){return this.snapshotCallback===e.snapshotCallback||this.snapshotCallback.userCallback!==void 0&&this.snapshotCallback.userCallback===e.snapshotCallback.userCallback&&this.snapshotCallback.context===e.snapshotCallback.context}};/**
 * @license
 * Copyright 2021 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */var Fo=class{constructor(e,n){this._repo=e,this._path=n}cancel(){let e=new Z;return $_(this._repo,this._path,e.wrapCallback(()=>{})),e.promise}remove(){Ke("OnDisconnect.remove",this._path);let e=new Z;return xl(this._repo,this._path,null,e.wrapCallback(()=>{})),e.promise}set(e){Ke("OnDisconnect.set",this._path),hr("OnDisconnect.set",e,this._path,!1);let n=new Z;return xl(this._repo,this._path,e,n.wrapCallback(()=>{})),n.promise}setWithPriority(e,n){Ke("OnDisconnect.setWithPriority",this._path),hr("OnDisconnect.setWithPriority",e,this._path,!1),L_("OnDisconnect.setWithPriority",n,!1);let i=new Z;return z_(this._repo,this._path,e,n,i.wrapCallback(()=>{})),i.promise}update(e){Ke("OnDisconnect.update",this._path),Lu("OnDisconnect.update",e,this._path,!1);let n=new Z;return K_(this._repo,this._path,e,n.wrapCallback(()=>{})),n.promise}};/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */var jn=class t{constructor(e,n,i,r){this._repo=e,this._path=n,this._queryParams=i,this._orderByCalled=r}get key(){return R(this._path)?null:zo(this._path)}get ref(){return new Ee(this._repo,this._path)}get _queryIdentifier(){let e=Il(this._queryParams),n=qo(e);return n==="{}"?"default":n}get _queryObject(){return Il(this._queryParams)}isEqual(e){if(e=H(e),!(e instanceof t))return!1;let n=this._repo===e._repo,i=Ko(this._path,e._path),r=this._queryIdentifier===e._queryIdentifier;return n&&i&&r}toJSON(){return this.toString()}toString(){return this._repo.toString()+cm(this._path)}};function rg(t,e){if(t._orderByCalled===!0)throw new Error(e+": You can't combine multiple orderBy calls.")}function sg(t){let e=null,n=null;if(t.hasStart()&&(e=t.getIndexStartValue()),t.hasEnd()&&(n=t.getIndexEndValue()),t.getIndex()===gt){let i="Query: When ordering by key, you may only pass one argument to startAt(), endAt(), or equalTo().",r="Query: When ordering by key, the argument passed to startAt(), startAfter(), endAt(), endBefore(), or equalTo() must be a string.";if(t.hasStart()){if(t.getIndexStartName()!==yt)throw new Error(i);if(typeof e!="string")throw new Error(r)}if(t.hasEnd()){if(t.getIndexEndName()!==Xe)throw new Error(i);if(typeof n!="string")throw new Error(r)}}else if(t.getIndex()===W){if(e!=null&&!Vn(e)||n!=null&&!Vn(n))throw new Error("Query: When ordering by priority, the first argument passed to startAt(), startAfter() endAt(), endBefore(), or equalTo() must be a valid priority value (null, a number, or a string).")}else if(_(t.getIndex()instanceof On||t.getIndex()===hu,"unknown index type."),e!=null&&typeof e=="object"||n!=null&&typeof n=="object")throw new Error("Query: First argument passed to startAt(), startAfter(), endAt(), endBefore(), or equalTo() cannot be an object.")}var Ee=class t extends jn{constructor(e,n){super(e,n,new po,!1)}get parent(){let e=su(this._path);return e===null?null:new t(this._repo,e)}get root(){let e=this;for(;e.parent!==null;)e=e.parent;return e}},jt=class t{constructor(e,n,i){this._node=e,this.ref=n,this._index=i}get priority(){return this._node.getPriority().val()}get key(){return this.ref.key}get size(){return this._node.numChildren()}child(e){let n=new O(e),i=Ht(this.ref,e);return new t(this._node.getChild(n),i,W)}exists(){return!this._node.isEmpty()}exportVal(){return this._node.val(!0)}forEach(e){return this._node.isLeafNode()?!1:!!this._node.forEachChild(this._index,(i,r)=>e(new t(r,Ht(this.ref,i),W)))}hasChild(e){let n=new O(e);return!this._node.getChild(n).isEmpty()}hasChildren(){return this._node.isLeafNode()?!1:!this._node.isEmpty()}toJSON(){return this.exportVal()}val(){return this._node.val()}};function F(t,e){return t=H(t),t._checkNotDeleted("ref"),e!==void 0?Ht(t._root,e):t._root}function Ht(t,e){return t=H(t),A(t._path)===null?x_("child","path",e,!1):ua("child","path",e,!1),new Ee(t._repo,j(t._path,e))}function X(t){return t=H(t),new Fo(t._repo,t._path)}function ju(t,e){t=H(t),Ke("push",t._path),hr("push",e,t._path,!0);let n=Fu(t._repo),i=ig(n),r=Ht(t,i),s=Ht(t,i),o;return e!=null?o=B(s,e).then(()=>s):o=Promise.resolve(s),r.then=o.then.bind(o),r.catch=o.then.bind(o,void 0),r}function pe(t){return Ke("remove",t._path),B(t,null)}function B(t,e){t=H(t),Ke("set",t._path),hr("set",e,t._path,!1);let n=new Z;return B_(t._repo,t._path,e,null,n.wrapCallback(()=>{})),n.promise}function Fe(t,e){Lu("update",e,t._path,!1);let n=new Z;return G_(t._repo,t._path,e,n.wrapCallback(()=>{})),n.promise}function ae(t){t=H(t);let e=new pr(()=>{}),n=new mr(e);return H_(t._repo,t,n).then(i=>new jt(i,new Ee(t._repo,t._path),t._queryParams.getIndex()))}var mr=class t{constructor(e){this.callbackContext=e}respondsTo(e){return e==="value"}createEvent(e,n){let i=n._queryParams.getIndex();return new dr("value",this,new jt(e.snapshotNode,new Ee(n._repo,n._path),i))}getEventRunner(e){return e.getEventType()==="cancel"?()=>this.callbackContext.onCancel(e.error):()=>this.callbackContext.onValue(e.snapshot,null)}createCancelEvent(e,n){return this.callbackContext.hasCancelCallback?new fr(this,e,n):null}matches(e){return e instanceof t?!e.callbackContext||!this.callbackContext?!0:e.callbackContext.matches(this.callbackContext):!1}hasAnyCallback(){return this.callbackContext!==null}},Uo=class t{constructor(e,n){this.eventType=e,this.callbackContext=n}respondsTo(e){let n=e==="children_added"?"child_added":e;return n=n==="children_removed"?"child_removed":n,this.eventType===n}createCancelEvent(e,n){return this.callbackContext.hasCancelCallback?new fr(this,e,n):null}createEvent(e,n){_(e.childName!=null,"Child events should have a childName.");let i=Ht(new Ee(n._repo,n._path),e.childName),r=n._queryParams.getIndex();return new dr(e.type,this,new jt(e.snapshotNode,i,r),e.prevName)}getEventRunner(e){return e.getEventType()==="cancel"?()=>this.callbackContext.onCancel(e.error):()=>this.callbackContext.onValue(e.snapshot,e.prevName)}matches(e){return e instanceof t?this.eventType===e.eventType&&(!this.callbackContext||!e.callbackContext||this.callbackContext.matches(e.callbackContext)):!1}hasAnyCallback(){return!!this.callbackContext}};function og(t,e,n,i,r){let s;if(typeof i=="object"&&(s=void 0,r=i),typeof i=="function"&&(s=i),r&&r.onlyOnce){let c=n,l=(d,h)=>{Ml(t._repo,t,a),c(d,h)};l.userCallback=n.userCallback,l.context=n.context,n=l}let o=new pr(n,s||void 0),a=e==="value"?new mr(o):new Uo(e,o);return Y_(t._repo,t,a),()=>Ml(t._repo,t,a)}function G(t,e,n,i){return og(t,"value",e,n,i)}var _r=class{};var Wo=class extends _r{constructor(e){super(),this._limit=e,this.type="limitToLast"}_apply(e){if(e._queryParams.hasLimit())throw new Error("limitToLast: Limit was already set (by another call to limitToFirst or limitToLast).");return new jn(e._repo,e._path,Tm(e._queryParams,this._limit),e._orderByCalled)}};function Hu(t){if(typeof t!="number"||Math.floor(t)!==t||t<=0)throw new Error("limitToLast: First argument must be a positive integer.");return new Wo(t)}var Vo=class extends _r{constructor(e){super(),this._path=e,this.type="orderByChild"}_apply(e){rg(e,"orderByChild");let n=new O(this._path);if(R(n))throw new Error("orderByChild: cannot pass in empty path. Use orderByValue() instead.");let i=new On(n),r=Cm(e._queryParams,i);return sg(r),new jn(e._repo,e._path,r,!0)}};function Bu(t){if(t==="$key")throw new Error('orderByChild: "$key" is invalid.  Use orderByKey() instead.');if(t==="$priority")throw new Error('orderByChild: "$priority" is invalid.  Use orderByPriority() instead.');if(t==="$value")throw new Error('orderByChild: "$value" is invalid.  Use orderByValue() instead.');return ua("orderByChild","path",t,!1),new Vo(t)}function Gu(t,...e){let n=H(t);for(let i of e)n=i._apply(n);return n}o_(Ee);h_(Ee);/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */var ag="FIREBASE_DATABASE_EMULATOR_HOST",jo={},cg=!1;function lg(t,e,n,i){let r=e.lastIndexOf(":"),s=e.substring(0,r),o=Ue(s);t.repoInfo_=new qi(e,o,t.repoInfo_.namespace,t.repoInfo_.webSocketOnly,t.repoInfo_.nodeAdmin,t.repoInfo_.persistenceKey,t.repoInfo_.includeNamespaceInQueryParams,!0,n),i&&(t.authTokenProvider_=i)}function ug(t,e,n,i,r){let s=i||t.options.databaseURL;s===void 0&&(t.options.projectId||xe("Can't determine Firebase Database URL. Be sure to include  a Project ID when calling firebase.initializeApp()."),K("Using default host for project ",t.options.projectId),s=`${t.options.projectId}-default-rtdb.firebaseio.com`);let o=Fl(s,r),a=o.repoInfo,c,l;typeof process<"u"&&process.env&&(l=process.env[ag]),l?(c=!0,s=`http://${l}?ns=${a.namespace}`,o=Fl(s,r),a=o.repoInfo):c=!o.repoInfo.secure;let d=r&&c?new Ye(Ye.OWNER):new Qs(t.name,t.options,e);M_("Invalid Firebase Database URL",o),R(o.path)||xe("Database URL must point to the root of a Firebase Database (not including a child path).");let h=dg(a,t,d,new Js(t,n));return new Ho(h,t)}function hg(t,e){let n=jo[e];(!n||n[t.key]!==t)&&xe(`Database ${e}(${t.repoInfo_}) has already been deleted.`),J_(t),delete n[t.key]}function dg(t,e,n,i){let r=jo[e.name];r||(r={},jo[e.name]=r);let s=r[t.toURLString()];return s&&xe("Database initialized multiple times. Please make sure the format of the database URL matches with each database() call."),s=new Mo(t,cg,n,i),r[t.toURLString()]=s,s}var Ho=class{constructor(e,n){this._repoInternal=e,this.app=n,this.type="database",this._instanceStarted=!1}get _repo(){return this._instanceStarted||(V_(this._repoInternal,this.app.options.appId,this.app.options.databaseAuthVariableOverride),this._instanceStarted=!0),this._repoInternal}get _root(){return this._rootInternal||(this._rootInternal=new Ee(this._repo,P())),this._rootInternal}_delete(){return this._rootInternal!==null&&(hg(this._repo,this.app.name),this._repoInternal=null,this._rootInternal=null),Promise.resolve()}_checkNotDeleted(e){this._rootInternal===null&&xe("Cannot call "+e+" on a deleted database.")}};function qu(t=ai(),e){let n=sn(t,"database").getImmediate({identifier:e});if(!n._instanceStarted){let i=Ma("database");i&&pa(n,...i)}return n}function pa(t,e,n,i={}){t=H(t),t._checkNotDeleted("useEmulator");let r=`${e}:${n}`,s=t._repoInternal;if(t._instanceStarted){if(r===t._repoInternal.repoInfo_.host&&Te(i,s.repoInfo_.emulatorOptions))return;xe("connectDatabaseEmulator() cannot initialize or alter the emulator configuration after the database instance has started.")}let o;if(s.repoInfo_.nodeAdmin)i.mockUserToken&&xe('mockUserToken is not supported by the Admin SDK. For client access with mock users, please use the "firebase" package instead of "firebase-admin".'),o=new Ye(Ye.OWNER);else if(i.mockUserToken){let a=typeof i.mockUserToken=="string"?i.mockUserToken:Fa(i.mockUserToken,t.app.options.projectId);o=new Ye(a)}Ue(e)&&(ti(e),ni("Database",!0)),lg(s,r,i,o)}/**
 * @license
 * Copyright 2021 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */function fg(t){Ap(Ge),Be(new ue("database",(e,{instanceIdentifier:n})=>{let i=e.getProvider("app").getImmediate(),r=e.getProvider("auth-internal"),s=e.getProvider("app-check-internal");return ug(i,r,s,n)},"PUBLIC").setMultipleInstances(!0)),ge(sl,ol,t),ge(sl,ol,"esm2017")}/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */var pg={".sv":"timestamp"};function L(){return pg}/**
 * @license
 * Copyright 2020 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */var Bo=class{constructor(e,n){this.committed=e,this.snapshot=n}toJSON(){return{committed:this.committed,snapshot:this.snapshot.toJSON()}}};function Tt(t,e,n){var i;if(t=H(t),Ke("Reference.transaction",t._path),t.key===".length"||t.key===".keys")throw"Reference.transaction failed: "+t.key+" is a read-only object.";let r=(i=n?.applyLocally)!==null&&i!==void 0?i:!0,s=new Z,o=(c,l,d)=>{let h=null;c?s.reject(c):(h=new jt(d,new Ee(t._repo,t._path),W),s.resolve(new Bo(l,h)))},a=G(t,()=>{});return Q_(t._repo,t._path,e,o,a,r),s.promise}/**
 * @license
 * Copyright 2017 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */vt.prototype.simpleListen=function(t,e){this.sendRequest("q",{p:t},e)};vt.prototype.echo=function(t,e){this.sendRequest("echo",{d:t},e)};/**
 * @license
 * Copyright 2023 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */fg();var ce,x;async function Tv(){let t=["localhost","127.0.0.1"].includes(location.hostname)&&location.search.includes("emulator=1"),e=t?{apiKey:"demo-acorn",projectId:"demo-acorn",authDomain:"demo-acorn.firebaseapp.com",databaseURL:"https://demo-acorn-default-rtdb.firebaseio.com"}:await fetch("/__/firebase/init.json",{cache:"no-store"}).then(r=>r.json());if(!e.databaseURL)throw Error("NO_DATABASE");let n=rs(e,"village");ce=Us(n),x=qu(n),t&&(ji(ce,"http://127.0.0.1:9099",{disableWarnings:!0}),pa(x,"127.0.0.1",9e3)),await ce.authStateReady();let i=new ut;return i.setCustomParameters({prompt:"select_account"}),{current:ce.currentUser,login:()=>Fs(ce,i).then(r=>r.user),logout:()=>Ls(ce),watch:r=>Ds(ce,r),online:r=>G(F(x,".info/connected"),s=>r(s.val())),clock:()=>new Promise(r=>G(F(x,".info/serverTimeOffset"),s=>r(Date.now()+(s.val()||0)),{onlyOnce:!0})),async read(r){return(await ae(F(x,"villages/"+r))).val()},async write(r,s,o){if(ce.currentUser?.uid!==r)throw Error("ACCOUNT_CHANGED");await B(F(x,"villages/"+r),{version:s,payload:o,updated:L()})}}}function Cv(t){let e=ce?.currentUser?.uid;if(!e)throw Error("LOGIN_REQUIRED");let n=F(x,"players/"+e);return{stop:G(n,r=>t(r.val()||{}),()=>{}),sync:(r,s,o)=>Tt(n,a=>{let c={...a?.\uC218\uC815},l={...a?.\uD655\uC778},d={\uC218\uC815:{},\uD655\uC778:{},\uC815\uBCF4:s};for(let[h,u]of Object.entries(r))c[h]!==l[h]&&!(h in o&&o[h]===c[h])?(c[h]!==void 0&&(d.\uC218\uC815[h]=c[h]),l[h]!==void 0&&(d.\uD655\uC778[h]=l[h])):d.\uC218\uC815[h]=d.\uD655\uC778[h]=u;return d},{applyLocally:!1})}}async function Sv(){let t=ce?.currentUser?.uid;if(!t||(await ae(F(x,"admins/"+t))).val()!==!0)return null;let e,n=()=>{e?.(),e=null};return{stop:n,watch(i,r){n(),e=G(F(x,"players"),s=>i(s.val()||{}),r)},save:(i,r)=>Fe(F(x,"players/"+i+"/\uC218\uC815"),r)}}async function kv(t,e,n=i=>i){let i=ce?.currentUser?.uid;if(!i)throw Error("LOGIN_REQUIRED");let r=y=>F(x,y),s={uid:i,me:null,list:{},requests:{},sent:{},connected:!1,offset:0},o=new Map,a=!1,c,l=()=>!a&&t(s),d=y=>y&&{...y,name:n(y.name)},h="23456789ABCDEFGHJKLMNPQRSTUVWXYZ",u="friendCards/"+i;s.me=(await ae(r(u))).val();for(let y=0;!s.me&&y<5;y++){let T=[...crypto.getRandomValues(new Uint8Array(8))].map(k=>h[k%32]).join(""),b={...e,code:T,name:n("\uC232\uC9C0\uAE30 "+T.slice(0,4))};try{await Fe(r("/"),{[u]:b,["friendCodes/"+T]:i}),s.me=b}catch{s.me=(await ae(r(u))).val()}}if(!s.me)throw Error("NO_CODE");G(r(".info/serverTimeOffset"),y=>{s.offset=y.val()||0});let f=r("presence/"+i+"/sessions"),m=r("presence/"+i+"/last");G(r(".info/connected"),async y=>{if(s.connected=!!y.val(),l(),!s.connected||a)return;let T=c=ju(f);try{if(await X(T).remove(),await X(m).set(L()),a||c!==T)return;await B(T,L()),await B(m,L())}catch{}});function p(y){let T=s.list[y]={card:null,online:!1,last:0},b=()=>g(y);o.set(y,[G(r("friendCards/"+y),k=>{T.card=d(k.val()),l()},b),G(r("presence/"+y),k=>{T.online=k.child("sessions").exists(),T.last=k.child("last").val()||0,T.ready=!0,l()},b)])}function g(y){o.get(y)?.forEach(T=>T()),o.delete(y),delete s.list[y],l()}G(r("friends/"+i),y=>{let T=y.val()||{};for(let b of o.keys())T[b]||g(b);for(let b of Object.keys(T))o.has(b)||p(b);s.loaded=!0,l()});for(let[y,T]of[["requests","friendRequests/"],["sent","friendSent/"]])G(r(T+i),b=>{if(s[y]=b.val()||{},y==="requests")for(let k of Object.values(s[y]))k.name=n(k.name);l()});let w=()=>{if(!s.connected)throw Error("OFFLINE")},I=y=>({["friendRequests/"+i+"/"+y]:null,["friendRequests/"+y+"/"+i]:null,["friendSent/"+i+"/"+y]:null,["friendSent/"+y+"/"+i]:null});async function S(y){w(),await Fe(r("/"),{...I(y),["friends/"+i+"/"+y]:L(),["friends/"+y+"/"+i]:L()})}return{accept:S,async add(y){if(w(),y===s.me.code)throw Error("SELF");let T=(await ae(r("friendCodes/"+y))).val();if(!T)throw Error("NOBODY");if(s.list[T])throw Error("ALREADY");if(s.requests[T])return await S(T),"accepted";if(Object.keys(s.list).length+Object.keys(s.sent).length>=30)throw Error("FULL");let{name:b,icon:k,wear:$,honor:Re,level:zt}=s.me;return await Fe(r("/"),{["friendRequests/"+T+"/"+i]:{code:y,name:b,icon:k,wear:$,honor:Re,level:zt,at:L()},["friendSent/"+i+"/"+T]:{code:y,at:L()}}),"sent"},async dismiss(y){w(),await Fe(r("/"),I(y))},async remove(y){w(),await Fe(r("/"),{["friends/"+i+"/"+y]:null,["friends/"+y+"/"+i]:null})},async card(y){w();let T={...s.me,...y};await B(r(u),T),s.me=T,l()},async stop(){a=!0;for(let y of[...o.keys()])g(y);!s.connected||!c||(await X(c).cancel(),await X(m).cancel(),await Fe(r("presence/"+i),{["sessions/"+c.key]:null,last:L()}))}}}function $u(t,e,n,i){let r,s,o={},a=!1,c=()=>F(x,e());function l(){r=G(c(),d=>{o=d.val()||{},i(Object.values(o).flatMap(h=>Object.values(h||{}).filter(Boolean)))},()=>{a||(s=setTimeout(l,1200))})}return l(),{async send(d){let h=Object.values(o[n()]||{}).filter(Boolean),u=h.length?Math.max(...h.map(f=>f.n))+1:0;await B(F(x,e()+"/"+n()+"/"+u%10),{...d,uid:t,n:u,at:L()})},stop(){a=!0,clearTimeout(s),r?.()}}}async function Av(t){let e=ce?.currentUser?.uid;if(!e)throw Error("LOGIN_REQUIRED");let n=p=>F(x,p),i={uid:e,own:{},open:{},connected:!1,offset:0},r=()=>t(i),s=null,o=null,a=Promise.resolve();G(n(".info/serverTimeOffset"),p=>{i.offset=p.val()||0}),G(n(".info/connected"),async p=>{if(i.connected=!!p.val(),r(),o=null,i.connected&&s?.me){let g=s;await X(g.seat).remove().catch(()=>{}),await B(g.seat,{...g.me,at:L()}).catch(()=>g===s&&g.lost())}});for(let p of["guests","water","gifts","book"])G(n("farms/"+e+"/"+p),g=>{i.own[p]=g.val()||{},i.own.ready=!0,r()});let c,l=()=>{if(!i.connected)throw Error("OFFLINE")},d=()=>{if(l(),!s)throw Error("CLOSED");return"farms/"+s.host+"/"},h=()=>a=u();async function u(){let p=s;p&&(s=null,p.off?.(),i.connected&&(p.host!==e&&await pe(n("farmChat/"+p.host+"/"+e)).catch(()=>{}),await pe(p.seat).catch(()=>{}),await X(p.seat).cancel()))}let f=n("farms/"+e+"/guests/"+e);async function m(p){if(!i.connected||s)return;if(!p)return o?(o=null,await pe(f).catch(()=>{}),X(f).cancel()):void 0;let g=!o;o=p,await a.catch(()=>{}),g&&await X(f).remove(),o===p&&!s&&await B(f,{...p,at:L()})}return{host:m,async home(p){l();let{name:g,icon:w,wear:I,level:S,gate:y}=p;await Fe(n("/"),{["farms/"+e+"/home"]:{...p,at:L()},["openFarms/"+e]:y===2?{name:g,icon:w,wear:I,level:S,at:L()}:null})},browse(p){p?c??=G(Gu(n("openFarms"),Bu("at"),Hu(21)),g=>{i.open=g.val()||{},r()}):(c?.(),c=null)},peek:p=>ae(n("farms/"+p+"/home")).then(g=>g.val()).catch(()=>null),async enter(p,g,w,I){l(),await h(),await m(null);let S=(await ae(n("farms/"+p)).catch(()=>null))?.val();if(!S?.home||p!==e&&!S.home.gate)throw Error("CLOSED");let y=Object.entries(S.guests||{}).filter(([k,$])=>k!==e&&k!==p&&Date.now()+i.offset-$.at<9e4);if(p!==e&&y.length>=7)throw Error("FULL");let T=n("farms/"+p+"/guests/"+e),b=s={host:p,seat:T,me:g,lost:I};if(await X(T).remove(),await B(T,{...g,at:L()}),s!==b)throw Error("CLOSED");b.off=G(n("farms/"+p),k=>s===b&&w(k.val()||{}),()=>s===b&&I())},async move(p){!s||!i.connected||(s.me=p,await B(s.seat,{...p,at:L()}))},leave:h,talk(p,g){let w="farmChat/"+p;p!==e&&X(n(w+"/"+e)).remove().catch(()=>{});let I=$u(e,()=>w,()=>e,g);return{async send(S){l(),await I.send(S)},stop(){I.stop(),p===e?pe(n(w)).catch(()=>{}):X(n(w+"/"+e)).cancel().catch(()=>{})}}},water:async(p,g)=>B(n(d()+"water/"+p+"/"+e),g),gift:async p=>B(n(d()+"gifts/"+e),{...p,at:L()}),note:async p=>B(n(d()+"book/"+e),{...p,at:L()}),async claim(p){l();let g=null;return(await Tt(n("farms/"+e+"/gifts/"+p),I=>(g=I,null),{applyLocally:!1})).committed?g:null},async kick(p){l(),await pe(n("farms/"+e+"/guests/"+p))},async erase(p){l(),await pe(n("farms/"+e+"/book/"+p))}}}async function Rv(t,e){let n=ce?.currentUser?.uid;if(!n)throw Error("LOGIN_REQUIRED");let i={},r=!1,s=null,o=0;G(F(x,".info/serverTimeOffset"),d=>{o=d.val()||0});function a(){t(i,n,o)}let c=F(x,"acornRooms");G(c,d=>{i=d.val()||{},a()},()=>e(!1,"\uC811\uC18D \uAD8C\uD55C\uC744 \uD655\uC778\uD574 \uC8FC\uC138\uC694.")),G(F(x,".info/connected"),async d=>{if(r=!!d.val(),r&&s){let h=s;try{(await ae(h.path)).val()||Object.assign(h.profile,{joined:L(),ready:!1,gems:0}),await B(h.path,{...h.profile,at:L()}),h.profile.joined=(await ae(h.path)).child("joined").val(),s===h&&await X(h.path).remove()}catch{await l(h).catch(()=>{s===h&&(s=null)})}}e(r),r&&a()});async function l(d){let h=F(x,"acornRooms/"+d.room),u=(await ae(h)).val();if(s!==d||u?.started||u&&u.tag!==d.profile.tag)throw Error("STALE");Object.assign(d.profile,{joined:L(),ready:!1,gems:0}),await B(h,{topic:d.topic,tag:d.profile.tag,players:{0:{...d.profile,at:L()}}}),d.seat="0",d.path=F(x,"acornRooms/"+d.room+"/players/0"),d.profile.joined=(await ae(d.path)).child("joined").val(),s===d&&await X(d.path).remove()}return{uid:n,async join(d,h,u,f,m){if(!r)throw Error("OFFLINE");let p=i[d]?.players||{},g=i[d]?.started||{},w=Object.keys(p).find(I=>p[I]?.uid===n)??(f?void 0:[0,1,2,3,4,5].map(String).find(I=>g[I]===n));for(let I=0;I<(f?1:6);I++){if(!f&&w!=null&&String(I)!==w)continue;let S=p[I];if(!f&&S&&S.uid!==n&&Date.now()+o-S.at<9e4)continue;let y=String(I),T=F(x,"acornRooms/"+d+"/players/"+y),b=!f&&S?.uid===n?S:null,k={...u,joined:b?.joined??L(),ready:b?.ready??!1,icon:h,tag:m,place:f||i[d]?.topic,emote:"",uid:n};try{let $={...k,at:L()};f?await B(F(x,"acornRooms/"+d),{topic:f,tag:m,players:{0:$}}):await B(T,$)}catch($){if($.code==="PERMISSION_DENIED"){if(f||m!==i[d]?.tag)throw Error("STALE");continue}throw $}try{k.joined=(await ae(T)).child("joined").val(),await X(T).remove()}catch($){throw await pe(T).catch(()=>{}),$}return s={room:d,seat:y,path:T,profile:k,topic:f||i[d].topic},f&&await pe(F(x,"roomChat/"+d)).catch(()=>{}),y}throw Error("FULL")},async leave(){let d=s;s=null,d&&r&&(!Object.entries(i[d.room]?.players||{}).some(([u,f])=>f&&u!==d.seat)&&await pe(F(x,"roomChat/"+d.room)).catch(()=>{}),await pe(d.path),await X(d.path).cancel(),Object.values(i[d.room]?.players||{}).some(Boolean)||await pe(F(x,"acornRooms/"+d.room)).catch(()=>{}))},talk(d){let h=s,u=$u(n,()=>"roomChat/"+h.room+"/"+h.profile.tag,()=>h.seat,d);return{...u,async send(f){if(!r)throw Error("OFFLINE");await u.send(f)}}},async presence(d,h,u,f){!s||!r||(Object.assign(s.profile,{...u,place:d,emote:h,icon:f}),await B(s.path,{...s.profile,at:L()}))},async ready(d){if(!s||!r)throw Error("OFFLINE");let{path:h,profile:u}=s;await B(h,{...u,ready:d,at:L()}),u.ready=d},async start(){if(!s||!r)throw Error("OFFLINE");let{room:d,seat:h,profile:u}=s,f=ma(i[d],Date.now()+o);if(!f||f.host!==h||f.tag!==u.tag||!(await Tt(F(x,"acornRooms/"+d+"/started"),p=>p?void 0:f,{applyLocally:!1})).committed)throw Error("STALE")},async finish(){if(!s||!r)throw Error("OFFLINE");let d=i[s.room];if(!d||d.cleared||d.tag!==s.profile.tag)return;let h=_a(d,Date.now()+o);!h||h[s.seat]!==n||await Tt(F(x,"acornRooms/"+s.room+"/cleared"),u=>u?void 0:h,{applyLocally:!1})},async boss(d){if(!s||!r)throw Error("OFFLINE");let{room:h,seat:u}=s,{started:f}=i[h]||{};if(!(await Tt(F(x,"acornRooms/"+h+"/boss"),p=>{let g=Date.now()+o,w=Rr(i[h],g).map(([S])=>S).filter(S=>f?.[S]),I;try{I=ka(Ra(p),d,{seat:u,uid:n,size:va(f),live:w,now:g})}catch{return}return{...Aa(I),n:(p?.n||0)+1,uid:n,seat:u,at:L()}},{applyLocally:!1})).committed)throw Error("STALE")},async festival(d,h,u,f){if(!s||!r)throw Error("OFFLINE");let{room:m,seat:p}=s,g=F(x,"acornRooms/"+m+"/festival/"+d);if(!(await Tt(g,I=>{if((I?.n||0)===h)return ya(d,I,{uid:n,seat:p,peer:u},f,Date.now()+o,L())},{applyLocally:!1})).committed)throw Error("STALE")}}}export{Tv as accounts,Sv as admin,Rv as connect,Av as farms,kv as friends,Cv as records};
