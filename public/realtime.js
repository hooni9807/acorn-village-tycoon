function Nr(t,e){return Object.entries(t?.players||{}).filter(([,n])=>n&&e-n.at<9e4).sort(([n,i],[r,s])=>i.joined-s.joined||Number(n)-Number(r))}function wa(t,e){let n=Nr(t,e);return t?.started||n.length<2||n.slice(1).some(([,i])=>!i.ready)?null:{tag:t.tag,host:n[0][0],...Object.fromEntries(n.map(([i,r])=>[i,r.uid]))}}function Ea(t,e){let n={tag:t.tag},i=0;for(let[r,s]of Object.entries(t.players||{}))!s||s.gems<=0||s.at<=e-9e4||(n[r]=s.uid,i+=s.gems);return i>=8?n:null}var Yu={kitchen:["\uC232\uC18D \uC8FC\uBC29","\uC8FC\uBB38 \uB450 \uAC1C \uC644\uC131","\uCFE0\uD0A4 3\uAC1C"],rail:["\uB3C4\uD1A0\uB9AC \uC5F4\uCC28","\uBCC4\uC744 \uC787\uB294 \uCCA0\uAE38","\uB3C4\uD1A0\uB9AC 8\uAC1C"],sail:["\uC0B0\uD638\uC12C \uD56D\uD574","\uB5CF\uBAA9 \uC0DD\uC874 \uC6D0\uC815","\uC0B0\uD638 2\uAC1C"],code:["\uB2EC\uBE5B \uC720\uC801","\uB458\uC774 \uD478\uB294 \uC554\uD638","\uBCF4\uD638\uC11D 1\uAC1C"],derby:["\uB178\uC744 \uB09A\uC2DC \uB300\uD68C","\uC2E4\uC2DC\uAC04 \uC810\uC218 \uACBD\uC7C1","\uD56D\uAD6C\uC758 \uBCC4 1\uAC1C"]},Ju=Object.keys(Yu),Qu=()=>({n:0,moves:"",trail:"",at:0,started:0});function Ia(t,e){return!t.n||e-t.at>=(t.moves.length===10?5500:12e4)}function Xu(t,e,n,i){return Ia(e,i)||e.moves.length<10&&i-e.at>=500&&(n!==e.uid||t==="derby"&&e.chain===1)}function ba(t,e,n,i,r,s=r){let o=e||Qu();if(!Ju.includes(t)||!["0","1","2"].includes(i)||!Xu(t,o,n.uid,r))throw Error("STALE");let a=Ia(o,r);return{...n,n:o.n+1,at:s,started:a?s:o.started,move:i,moves:(a?"":o.moves)+i,trail:(a?"":o.trail)+n.seat,chain:!a&&o.uid===n.uid?2:1}}var Ta=t=>[0,1,2,3,4,5].filter(e=>t?.[e]).length;var Zu=[1,1,1,1.08,1.15,1.22,1.3],Yn=[0,1,.9,.92,.88,.82,.72],Kt={leaf:["water","rock"],fire:["leaf","dark"],water:["fire","rock"],rock:["fire","light"],light:["dark","water"],dark:["light","leaf"]},Pr=(t,e)=>Kt[t]?.includes(e)?2:t===e||Kt[e]?.includes(t)?.5:1,eh={phys:"magic",magic:"phys"},Jn={blade:[72,"phys",["\uBCA0\uAE30","\uC5F0\uC18D \uBCA0\uAE30","\uAC80\uAE30","\uC120\uC81C \uCC0C\uB974\uAE30"],"first"],great:[44,"phys",["\uD06C\uAC8C \uBCA0\uAE30","\uB300\uC9C0 \uAC00\uB974\uAE30","\uAC80\uD48D","\uAE30\uD569 \uB123\uAE30"],"up"],axe:[42,"phys",["\uCC0D\uAE30","\uD68C\uC804 \uCC0D\uAE30","\uB3C4\uB07C\uBC14\uB78C","\uAC11\uC637 \uBD80\uC218\uAE30"],"soften"],hammer:[36,"phys",["\uB0B4\uB824\uCE58\uAE30","\uC9C0\uC9C4 \uB9DD\uCE58","\uB3CC\uAC00\uB8E8","\uBA38\uB9AC \uC6B8\uB9AC\uAE30"],"slow"],spear:[66,"phys",["\uCC0C\uB974\uAE30","\uAFF0\uB6AB\uAE30","\uBB3C\uACB0 \uCC3D","\uC57D\uC810 \uCC0C\uB974\uAE30"],"soften"],scythe:[60,"phys",["\uB0AB\uC9C8","\uAC70\uB450\uAE30","\uC774\uC0AD\uBC14\uB78C","\uC0DD\uAE30 \uAC70\uB450\uAE30"],"drain"],pan:[52,"phys",["\uD32C \uD718\uB450\uB974\uAE30","\uBB34\uC1E0 \uAC15\uD0C0","\uB728\uAC70\uC6B4 \uAE30\uB984","\uC9C0\uAE00\uC9C0\uAE00 \uBCF6\uAE30"],"burn"],bow:[76,"phys",["\uD654\uC0B4","\uAC15\uD55C \uD654\uC0B4","\uC815\uB839 \uD654\uC0B4","\uACFC\uB141 \uD45C\uC2DC"],"mark"],cannon:[38,"magic",["\uCD95\uD3EC","\uBD88\uAF43\uB180\uC774","\uD3EC\uC2E0 \uD6C4\uB824\uCE58\uAE30","\uC0C9\uC885\uC774 \uC751\uC6D0"],"cheer"],staff:[50,"magic",["\uB9C8\uBC95 \uAD6C\uC2AC","\uD070 \uB9C8\uBC95","\uC9C0\uD321\uC774 \uCE58\uAE30","\uCE58\uC720\uC758 \uBE5B"],"heal"],orb:[55,"magic",["\uBCC4\uBE5B \uAD6C\uC2AC","\uC720\uC131","\uC218\uC815 \uBC00\uCE58\uAE30","\uBCC4\uC758 \uC7A5\uB9C9"],"shield"],fan:[70,"magic",["\uBC14\uB78C","\uD68C\uC624\uB9AC","\uBD80\uCC44 \uCE58\uAE30","\uB728\uAC70\uC6B4 \uAE40"],"shield"]},Ra={first:"\uAE09\uC18C\uB97C \uC798 \uCC0C\uB974\uACE0, \uD63C\uC790\uBA74 \uBA3C\uC800 \uC6C0\uC9C1\uC5EC\uC694",up:"\uB0B4 \uACF5\uACA9\uB825\uC774 \uB450 \uB2E8\uACC4 \uC62C\uB77C\uC694",soften:"\uB450 \uD134 \uB3D9\uC548 \uBCF4\uC2A4\uAC00 25% \uB354 \uC544\uD30C\uD574\uC694",slow:"\uB450 \uD134 \uB3D9\uC548 \uBCF4\uC2A4\uAC00 \uB290\uB824\uC9C0\uACE0 \uAC00\uB054 \uC26C\uC5B4\uC694",drain:"\uC900 \uD53C\uD574\uB85C \uCCB4\uB825\uC744 \uCC44\uC6CC\uC694",burn:"\uC138 \uD134 \uB3D9\uC548 \uBCF4\uC2A4\uC5D0\uAC8C \uD654\uC0C1\uC744 \uC785\uD600\uC694",mark:"\uB2E4\uC74C \uD134\uAE4C\uC9C0 \uBAA8\uB450\uC758 \uACF5\uACA9\uC774 \uAE09\uC18C\uB97C \uCC14\uB7EC\uC694",cheer:"\uBAA8\uB450\uC758 \uACF5\uACA9\uB825\uC774 \uD55C \uB2E8\uACC4 \uC62C\uB77C\uC694",heal:"\uBAA8\uB450\uC758 \uCCB4\uB825\uC744 22% \uCC44\uC6CC\uC694",shield:"\uB450 \uD134 \uB3D9\uC548 \uBAA8\uB450\uAC00 \uBC1B\uB294 \uD53C\uD574\uB97C 35% \uC904\uC5EC\uC694"},Or=[["\uC138\uACC4\uC218\uC758 \uC2EC\uD310","leaf","magic",1,4,"drain"],["\uD574\uC77C \uC0BC\uC9C0\uCC3D","water","phys",1,3,"soften"],["\uC815\uB839\uC758 \uD654\uC0B4\uBE44","leaf","phys",2,4,"first"],["\uC9C0\uC2EC \uB300\uBD95\uAD34","rock","phys",2,6,"slow"],["\uD669\uAE08\uC758 \uC218\uD655","light","phys",2,7,"drain"],["\uD64D\uB828 \uB85C\uC2A4\uD305","fire","phys",1,7,"burn"],["\uC0B0\uD638 \uC6A9\uC624\uB984","water","phys",2,3,"slow"],["\uCC9C\uACF5 \uB300\uCD95\uC81C","fire","magic",1,5,"burn"],["\uACE0\uB300 \uB8EC\uC758 \uB2E8\uC8C4","dark","phys",1,5,"soften"],["\uC131\uC6B4 \uB300\uD3ED\uBC1C","light","magic",2,4,"first"],["\uC601\uAD6C\uB3D9\uD1A0\uC758 \uCC3D","water","phys",1,7,"slow"],["\uD654\uC0B0\uC758 \uC228\uACB0","fire","magic",2,6,"burn"]],th=[["\uAC00\uC2DC\uBFCC\uB9AC \uC5ED\uC2B5","leaf"],["\uC5ED\uB958\uC758 \uC791\uC0B4","water"],["\uC815\uB839\uC758 \uBC18\uC2DC","leaf"],["\uC9C0\uB9E5 \uD30C\uC1C4","rock"],["\uD669\uAE08 \uB418\uBCA0\uAE30","light"],["\uBD88\uAF43 \uB4A4\uC9D1\uAE30","fire"],["\uC0B0\uD638 \uC5ED\uD30C","water"],["\uCD95\uD3EC \uBC18\uC0AC\uD0C4","fire"],["\uB8EC \uBC18\uC804\uCC38","dark"],["\uADA4\uB3C4 \uBC18\uC804","light"],["\uBE59\uC815 \uAD00\uD1B5","water"],["\uC5F4\uCC9C \uBD84\uCD9C","fire"]];function nh(t){if(!/^\d{14}$/.test(t.outfit||""))return[];let e=String(t.glints||"").split(","),n=new Map;function i(s,o){let a=/^0(0[1-9]|10)\d+$/.exec(e[o]),c=n.get(s)||{group:s,stars:10,count:0};c.stars=Math.min(c.stars,a?Number(a[1]):1),c.count++,n.set(s,c)}let r=(t.gear-9)/3;t.ascended&&Number.isInteger(r)&&Or[r]&&i(r,0);for(let s=1;s<=7;s++){let o=Number(t.outfit.slice(s*2-2,s*2))-60,a=Math.floor(o/3);o>=0&&o%3&&Or[a]?.[2+o%3]===s&&i(a,s)}return[...n.values()].filter(s=>s.count>=2).sort((s,o)=>o.count-s.count||o.stars-s.stars||s.group-o.group).map(({group:s,stars:o,count:a})=>{let[c,l,u,,,h]=Or[s],d=a===3?1.15:1;return{name:c,type:l,kind:u,fx:h,tip:Ra[h],acc:100,group:s,stars:o,count:a,pow:Math.round((85+25*o)*d),ceiling:(1+o*.2)*d}})}var ih=t=>({defense:4+6*t.stars+(t.complete?10:0),resist:2+3*t.stars+(t.complete?5:0)}),rh=t=>(1.35+t.stars*.16)*(t.complete?1.15:1);function xr(t){let[,e,n,i]=Jn[t.kind]||Jn.blade,r=["up","mark","cheer","heal","shield"].includes(i),s=[{name:n[0],type:t.type,kind:e,pow:50,acc:100},{name:n[1],type:t.type,kind:e,pow:85,acc:85},{name:n[2],type:t.sub,kind:eh[e],pow:55,acc:100},{name:n[3],type:t.sub,kind:e,pow:r?0:i==="slow"||i==="soften"?40:45,acc:100,fx:i,tip:Ra[i]}];if(t.form?.turns>0){let{stars:o,complete:a}=t.form,c=rh(t.form);for(let l of s)l.pow=Math.round(l.pow*c),l.ceiling=(1.1+o*.13)*(a?1.15:1)}return[...s,...nh(t)]}var E=(t,e,n,i,r="one",s="",o=null)=>({name:t,type:e,kind:n,pow:i,to:r,fx:s,limb:o}),be=[{name:"\uC5EC\uB35F \uC190\uC758 \uBC14\uB974\uACE4",short:"\uBC14\uB974\uACE4",place:"\uBD88\uD0C0\uB294 \uB3CC\uC81C\uB2E8",tier:28,power:42,speed:40,type:"rock",tip:"\uC190 \uC5EC\uB35F \uAC1C\uB85C \uC26C\uC9C0 \uC54A\uACE0 \uB54C\uB824\uC694. \uC6C0\uCF1C\uC950\uAE30\uC5D0 \uC7A1\uD788\uBA74 \uBAB8\uC774 \uC800\uB824\uC694.",acts:[E("\uB0B4\uB824\uCE58\uAE30","fire","phys",62,"one","",0),E("\uC6C0\uCF1C\uC950\uAE30","rock","phys",56,"one","para",1),E("\uB3CC \uB358\uC9C0\uAE30","rock","phys",58,"one","",2),E("\uBD88\uAF43 \uC190\uBF09","fire","magic",44,"all","",3),E("\uC6A9\uC554 \uC228","fire","magic",50,"one","burn",4),E("\uC81C\uB2E8 \uC6B8\uB9AC\uAE30","rock","phys",40,"all","",4)],rage:E("\uC81C\uB2E8 \uBB34\uB108\uB728\uB9AC\uAE30","rock","phys",92,"all")},{name:"\uC138 \uBA38\uB9AC \uBB3C\uB8E1 \uB124\uB808\uC774\uB4DC",short:"\uBB3C\uB8E1",place:"\uD3ED\uD3EC \uB4A4 \uC6A9\uC758 \uB465\uC9C0",tier:37,power:50,speed:55,type:"water",tip:"\uAF2C\uB9AC \uD718\uB450\uB974\uAE30\uAC00 \uAC00\uC7A5 \uC544\uD30C\uC694. \uC55E\uBC1C\uC758 \uC190\uC9D3\uC744 \uBCF4\uBA74 \uD63C\uB780\uC5D0 \uBE60\uC9C8 \uC218 \uC788\uC5B4\uC694.",acts:[E("\uAF2C\uB9AC \uD718\uB450\uB974\uAE30","rock","phys",84,"one","",0),E("\uD640\uB9AC\uB294 \uC190\uC9D3","dark","magic",26,"one","conf",1),E("\uBB3C\uB300\uD3EC","water","magic",58,"one","",2),E("\uBC88\uAC1C \uC228","light","magic",46,"all","para",3),E("\uC18C\uC6A9\uB3CC\uC774","water","magic",50,"all","",4),E("\uAE68\uBB3C\uAE30","water","phys",70,"one","",4)],rage:E("\uC138 \uAC08\uB798 \uD574\uC77C","water","magic",94,"all")},{name:"\uBD89\uC740 \uB2EC\uC758 \uB9C8\uB140 \uBCA8\uB85C\uC0AC",short:"\uBCA8\uB85C\uC0AC",place:"\uBC15\uC950 \uC800\uD0DD",tier:50,power:60,speed:64,type:"dark",tip:"\uBB3C\uC5B4\uB72F\uACE0 \uD761\uD608\uD560 \uB54C\uB9C8\uB2E4 \uCCB4\uB825\uC744 \uB418\uCC3E\uC544\uC694. \uBC84\uD2F0\uBA74 \uBE7C\uC557\uAE30\uB294 \uCCB4\uB825\uC774 \uC904\uC5B4\uC694.",acts:[E("\uB0A0\uAC2F\uC9D3","dark","phys",44,"all","",0),E("\uBB3C\uC5B4\uB72F\uAE30","dark","phys",58,"one","suck",1),E("\uD761\uD608","dark","magic",60,"one","suck",2),E("\uBD89\uC740 \uBD88\uAF43","fire","magic",54,"one","burn",2),E("\uC790\uC7A5\uAC00","light","magic",16,"one","sleep",2)],rage:E("\uBCF4\uB984\uB2EC \uB9CC\uCC2C","dark","magic",82,"all","suck")},{name:"\uAC00\uC2DC \uC5EC\uC655 \uB85C\uC81C\uB9B0",short:"\uB85C\uC81C\uB9B0",place:"\uC2DC\uB4E0 \uC7A5\uBBF8 \uC815\uC6D0",tier:56,power:70,speed:58,type:"leaf",tip:"\uAF43\uAC00\uB8E8\uC5D0 \uB2FF\uC73C\uBA74 \uD654\uC0C1\uC744 \uC785\uC5B4\uC694. \uB369\uAD74\uC774 \uBB3C\uC57D\uC744 \uBB36\uB294 \uD134\uB3C4 \uC788\uC73C\uB2C8 \uBBF8\uB9AC \uB9C8\uC154 \uB450\uC138\uC694.",acts:[E("\uB369\uAD74 \uCC44\uCC0D","leaf","phys",62,"one","",0),E("\uBFCC\uB9AC \uBB36\uAE30","rock","phys",50,"one","para",1),E("\uC7A5\uBBF8 \uD3ED\uD48D","leaf","magic",48,"all","",2),E("\uB3C5 \uAF43\uAC00\uB8E8","dark","magic",44,"all","burn",2),E("\uAC00\uC2DC \uAFF0\uB6AB\uAE30","leaf","phys",72,"one","",2)],rage:E("\uAC00\uC2DC \uC655\uAD00","leaf","phys",92,"all")},{name:"\uBCC4\uB625 \uD3ED\uAD70 \uBA54\uD14C\uB974",short:"\uBA54\uD14C\uB974",place:"\uBB34\uB108\uC9C4 \uBCC4\uC790\uB9AC \uC131",tier:80,power:80,speed:46,type:"fire",tip:"\uC6B4\uC11D\uC774 \uB5A8\uC5B4\uC9C0\uB294 \uD134\uC5D0\uB294 \uBC84\uD2F0\uC138\uC694. \uC885\uB9D0\uC758 \uBCC4\uC740 \uD798\uC744 \uBAA8\uC544 \uBCC4\uC744 \uAE68\uC57C \uBA48\uCDB0\uC694.",acts:[E("\uBC14\uC704 \uC8FC\uBA39","rock","phys",66,"one","",0),E("\uBD88 \uC8FC\uBA39","fire","phys",60,"one","burn",1),E("\uC878\uC74C \uAC00\uC2A4","dark","magic",18,"one","sleep",2),E("\uB545 \uC6B8\uB9AC\uAE30","rock","phys",50,"all","",2),E("\uD654\uC5FC \uBCA0\uAE30","fire","phys",72,"one","",2)],rage:E("\uBCC4\uC790\uB9AC \uCD94\uB77D","fire","magic",96,"all")},{name:"\uAFC8\uB098\uBE44 \uC5EC\uC655 \uB8E8\uB098\uB9AC\uC5D0",short:"\uB8E8\uB098\uB9AC\uC5D0",place:"\uAE68\uC9C0 \uC54A\uB294 \uAFC8\uC758 \uC815\uC6D0",tier:100,power:92,speed:80,type:"light",tip:"\uAFC8 \uD3ED\uD0C4\uC740 \uCE5C\uAD6C\uAC00 \uC751\uC6D0\uD574 \uC918\uC57C \uC0AC\uB77C\uC838\uC694. \uB450 \uD134 \uC548\uC5D0 \uD480\uC9C0 \uBABB\uD558\uBA74 \uBAA8\uB450 \uB2E4\uCCD0\uC694.",acts:[E("\uBE5B \uAC00\uB8E8","light","magic",48,"all","",0),E("\uC545\uBABD \uAC00\uB8E8","dark","magic",44,"one","conf",1),E("\uAFC8 \uD3ED\uD0C4","light","magic",24,"one","bomb",2),E("\uB098\uBE44 \uB5BC","leaf","magic",54,"all","",2),E("\uB2EC\uBE5B \uD654\uC0B4","light","magic",74,"one","",2)],rage:E("\uB05D\uB098\uC9C0 \uC54A\uB294 \uAFC8","dark","magic",94,"all")},{name:"\uBFCC\uB9AC\uC655 \uADF8\uB8E8",short:"\uADF8\uB8E8",place:"\uC774\uB07C \uC0AC\uC6D0",tier:13,power:13,speed:34,type:"leaf",tip:"\uB290\uB9AC\uC9C0\uB9CC \uBB35\uC9C1\uD574\uC694. \uB369\uAD74 \uAC15\uD0C0\uC5D0 \uB9DE\uC73C\uBA74 \uBAB8\uC774 \uC800\uB9B4 \uC218 \uC788\uC73C\uB2C8 \uADF8 \uD134\uC5D0\uB294 \uBC84\uD2F0\uC138\uC694.",acts:[E("\uB098\uBB34 \uC8FC\uBA39","leaf","phys",50),E("\uBC84\uC12F \uD3EC\uC790","dark","magic",42),E("\uBFCC\uB9AC \uC19F\uAD6C\uCE58\uAE30","rock","phys",46,"all")],sign:E("\uB369\uAD74 \uAC15\uD0C0","leaf","phys",88,"one","para"),rage:E("\uC232\uC758 \uBD84\uB178","leaf","phys",84,"all")},{name:"\uBE59\uD558\uC758 \uC9D1\uAC8C\uBC1C",short:"\uC9D1\uAC8C\uBC1C",place:"\uD478\uB978 \uBE59\uAD74",tier:20,power:19,speed:40,type:"water",tip:"\uBAB8\uC774 \uB2E8\uB2E8\uD574\uC694. \uC11C\uB9AC \uC9D1\uAC8C\uC5D0 \uBB3C\uB9AC\uBA74 \uBAB8\uC774 \uC800\uB9AC\uB2C8 \uC608\uACE0\uAC00 \uBCF4\uC774\uBA74 \uBC84\uD2F0\uC138\uC694.",acts:[E("\uC9D1\uAC8C \uD6C4\uB9AC\uAE30","water","phys",52),E("\uACE0\uB4DC\uB984 \uBE44","water","magic",42,"all"),E("\uC5BC\uC74C \uAC70\uD488","water","magic",48)],sign:E("\uC11C\uB9AC \uC9D1\uAC8C","water","phys",80,"one","para"),rage:E("\uBE59\uD558 \uBB34\uB108\uB728\uB9AC\uAE30","water","phys",84,"all")},{name:"\uC5EC\uC655\uBC8C \uBC00\uB9AC\uC544",short:"\uBC00\uB9AC\uC544",place:"\uD669\uAE08 \uC218\uB9BC",tier:24,power:22,speed:70,type:"light",tip:"\uB3C5\uCE68\uC5D0 \uC3D8\uC774\uBA74 \uC138 \uD134 \uB3D9\uC548 \uCCB4\uB825\uC774 \uC904\uC5B4\uC694. \uBC84\uD2F0\uBA74 \uB3C5\uC5D0 \uAC78\uB9AC\uC9C0 \uC54A\uC544\uC694.",acts:[E("\uAFC0 \uC9C0\uD321\uC774","light","phys",50),E("\uC77C\uBC8C \uBD80\uB974\uAE30","leaf","magic",42,"all"),E("\uB2EC\uCF64\uD55C \uD5A5\uAE30","light","magic",34,"one","conf")],sign:E("\uB3C5\uCE68 \uC138\uB840","light","phys",76,"all","venom"),rage:E("\uC5EC\uC655\uC758 \uD589\uC9C4","light","phys",86,"all")},{name:"\uADF8\uB9BC\uC790 \uB291\uB300 \uB8E8\uC628",short:"\uB8E8\uC628",place:"\uBCF4\uB78F\uBE5B \uD611\uACE1",tier:40,power:36,speed:78,type:"dark",tip:"\uBAB9\uC2DC \uBE68\uB77C\uC694. \uB2EC\uBE5B \uC0AC\uB0E5\uC740 \uD53C\uD574\uAC00 \uB450 \uBC30\uB77C \uC608\uACE0\uAC00 \uBCF4\uC774\uBA74 \uAF2D \uBC84\uD2F0\uC138\uC694.",acts:[E("\uADF8\uB9BC\uC790 \uBC1C\uD1B1","dark","phys",52),E("\uBCF4\uB78F\uBE5B \uBD88\uAF43","dark","magic",48,"one","burn"),E("\uC6B8\uBD80\uC9D6\uAE30","dark","magic",26,"all","conf")],sign:E("\uB2EC\uBE5B \uC0AC\uB0E5","dark","phys",104),rage:E("\uADF8\uBBD0\uC758 \uC2B5\uACA9","dark","phys",88,"all")},{name:"\uBD88\uAF43 \uC6A9\uC655 \uB77C\uCE78",short:"\uB77C\uCE78",place:"\uC7BF\uBE5B \uC655\uC131",tier:47,power:41,speed:60,type:"fire",tip:"\uC6A9\uC758 \uC228\uACB0\uC740 \uBAA8\uB450\uB97C \uBD88\uD0DC\uC6CC\uC694. \uCCB4\uB825\uC774 \uC904\uBA74 \uC655\uC758 \uBD88\uAE38\uAE4C\uC9C0 \uBFDC\uC73C\uB2C8 \uBB3C\uC57D\uC744 \uC544\uAEF4 \uB450\uC138\uC694.",acts:[E("\uC6A9\uC758 \uBC1C\uD1B1","fire","phys",52),E("\uAF2C\uB9AC \uD729\uC4F8\uAE30","rock","phys",44,"all"),E("\uBD88\uC528 \uD3ED\uD48D","fire","magic",50)],sign:E("\uC6A9\uC758 \uC228\uACB0","fire","magic",88,"all","burn"),rage:E("\uC655\uC758 \uBD88\uAE38","fire","magic",92,"all")}],Jt=be.length,sh=[["\uC0AC\uB839\uC655 \uBAA8\uB974\uAC04","\uB124\uD06C\uB85C\uB9E8\uC11C","\uB9DD\uC790\uC758 \uC131\uC5ED","leaf",21e3,425,48,"\uB9DD\uB839\uC758 \uC190","\uD63C\uB839 \uC1C4\uB3C4","\uC601\uD63C \uACB0\uBC15","para","\uBC31\uADC0\uC57C\uD589","\uC601\uD63C \uACB0\uBC15\uC740 \uB9C8\uBE44\uB97C \uAC78\uC5B4\uC694. \uACB0\uBC15\uC744 \uBC84\uD2F4 \uB4A4 \uBD88\uACFC \uC5B4\uB460\uC73C\uB85C \uBC18\uACA9\uD558\uC138\uC694."],["\uD608\uB9C8 \uC9C4\uBB34\uADF9","\uD608\uB9C8","\uC801\uC6D4\uC758 \uB2E8\uC0C1","fire",3e4,560,74,"\uD608\uD48D\uCC38","\uBD89\uC740 \uAC80\uBB34","\uD761\uD608\uB9C8\uACF5","suck","\uD608\uD574\uBB34\uB7C9","\uD761\uD608\uB9C8\uACF5\uC73C\uB85C \uC0DD\uBA85\uB825\uC744 \uBE7C\uC557\uC544\uC694. \uBC84\uD2F0\uAE30\uB85C \uD53C\uD574\uC640 \uD761\uD608\uC744 \uD568\uAED8 \uC904\uC774\uC138\uC694."],["\uB1CC\uAC80\uC7A5\uAD70 \uCE74\uC774","\uB1CC\uAC80\uC7A5\uAD70","\uD3ED\uD48D\uC758 \uD574\uD611","water",42e3,740,78,"\uB1CC\uAD11 \uBC1C\uB3C4","\uCC3D\uB8B0 \uB09C\uBB34","\uBE59\uB8B0 \uBD09\uC778","sleep","\uCC9C\uB8B0\uC77C\uC12C","\uBE59\uB8B0 \uBD09\uC778\uC5D0 \uC7A0\uB4E4\uBA74 \uCC28\uB840\uB97C \uB193\uCCD0\uC694. \uBD09\uC778\uC744 \uB9C9\uACE0 \uC232 \uC18D\uC131\uC73C\uB85C \uBC18\uACA9\uD558\uC138\uC694."],["\uC18C\uB9BC \uAE08\uAC15\uB300\uC0AC","\uC18C\uB9BC \uBB34\uC2B9","\uAE08\uAC15 \uC808\uBCBD","rock",57e3,925,33,"\uB098\uD55C\uAD8C","\uC0AC\uC790\uD6C4","\uAE08\uAC15\uC9C4\uAC01","para","\uB300\uB825\uAE08\uAC15\uC7A5","\uAE08\uAC15\uC9C4\uAC01\uC740 \uC804\uC6D0\uC744 \uB9C8\uBE44\uC2DC\uD0AC \uC218 \uC788\uC5B4\uC694. \uB290\uB9B0 \uC7A5\uBC95\uBCF4\uB2E4 \uBA3C\uC800 \uBCF4\uD638 \uAE30\uC220\uC744 \uC4F0\uC138\uC694."],["\uD0DC\uC591\uC758 \uBC1C\uD0A4\uB9AC","\uBC1C\uD0A4\uB9AC","\uBC31\uC57C\uC758 \uC131\uC18C","light",76e3,1180,80,"\uC131\uCC3D \uB3CC\uC9C4","\uC5EC\uBA85\uC758 \uB0A0\uAC1C","\uD604\uD639\uC758 \uAD11\uB95C","conf","\uCC9C\uC0C1\uC758 \uC2EC\uD310","\uD63C\uB780\uC740 \uC790\uC2E0\uC758 \uCCB4\uB825\uC744 \uAE4E\uC544\uC694. \uAD11\uB95C\uC744 \uB9C9\uACE0 \uBC14\uC704\uC640 \uC5B4\uB460\uC73C\uB85C \uBC18\uACA9\uD558\uC138\uC694."],["\uACF5\uD5C8\uC81C \uB179\uD2F0\uC2A4","\uACF5\uD5C8\uC81C","\uAC80\uC740 \uC655\uC88C","dark",99e3,1520,88,"\uD30C\uBA78\uC758 \uCE59\uB839","\uACF5\uD5C8\uC758 \uBCC4\uBE44","\uC601\uAC81\uC758 \uC800\uC8FC","venom","\uAC1C\uAE30\uC77C\uC2DD","\uB3C5\uC774 \uC313\uC774\uBA74 \uC774\uC2AC\uB85C \uC53B\uC5B4 \uB0B4\uC138\uC694. \uC808\uBC18\uBD80\uD130 \uAC1C\uAE30\uC77C\uC2DD\uC774 \uC774\uC5B4\uC9C0\uB2C8 \uD68C\uBCF5\uC744 \uC544\uAEF4 \uB450\uC138\uC694."]],oh=["\uC601\uD63C \uC218\uD655","\uD608\uB3C4 \uCD94\uACA9","\uB1CC\uC625","\uAE08\uAC15\uC5FC\uC8FC","\uD0DC\uC591\uC758 \uCC3D\uBE44","\uCC28\uC6D0 \uC808\uB2E8"];for(let[t,[e,n,i,r,s,o,a,c,l,u,h,d,f]]of sh.entries())be.push({name:e,short:n,place:i,type:r,hp:s,power:o,speed:a,tip:f,tier:Math.ceil(s/20),acts:[E(c,r,"phys",57),E(l,r,"magic",45,"all"),E(oh[t],Kt[r][0],"magic",52)],sign:E(u,r,"magic",89,"all",h),rage:E(d,r,"phys",104,"all")});var ah=(t,e)=>Math.round(be[t].hp*e*Yn[e]),Xn=6,ch=t=>t>=Jt?24:t>=Xn?20:12,lh=E("\uC6B4\uC11D \uBE44","fire","magic",96,"all"),uh=E("\uC885\uB9D0\uC758 \uBCC4","dark","magic",0,"all","doom"),Yt=t=>Object.keys(t.team).length<2,hh=.75,Mr=["potion","tonic","dew"],dh=t=>Yt(t)?4:2,fh=t=>JSON.parse(JSON.stringify(t)),Z=(t,e,n)=>Math.max(e,Math.min(n,Math.round(Number(t)||0))),W=t=>Object.keys(t.team).filter(e=>t.team[e].hp>0);function ce(t){t.seed=t.seed+1831565813|0;let e=Math.imul(t.seed^t.seed>>>15,1|t.seed);return e=e+Math.imul(e^e>>>7,61|e)^e,((e^e>>>14)>>>0)/4294967296}var ph=t=>t.hp/t.max;function mh(t,e,n,i,r){let s=be[t];if(!s)throw Error("STALE");let o={id:n,boss:t,seed:i|0,stage:"gather",round:0,team:{},picks:{},plan:[],ban:0,burn:0,slow:0,soft:0,mark:0,shield:0,doom:0,turn:"",beat:0,log:[]};if(t>=Jt){let h=Z(e,1,6),d=ah(t,h);return{...o,size:h,max:d,hp:d,cap:Math.ceil(d/(13*h)),power:s.power}}if(r){let h=Z(r.max,1,1e6);return{...o,size:1,solo:1,max:h,hp:h,cap:Math.ceil(h*.2),power:Z(r.power,1,1e6)}}let a=Math.max(2,Math.min(6,e)),c=t>=Xn,l=s.tier*(c?6:8),u=Math.round(l*a*Yn[a]*(c?1:.9));return{...o,size:a,max:u,hp:u,cap:Math.floor(c?l*Yn[a]/6.5:l*Yn[a]*Zu[a]/8),power:e<2?Math.round(s.power*hh):s.power}}function _h(t){return{uid:String(t.uid).slice(0,128),icon:String(t.icon).slice(0,1),wear:String(t.wear).slice(0,3),.../^[0-9]{14}$/.test(t.outfit)?{outfit:String(t.outfit)}:{},...typeof t.glints=="string"&&/^[0-9]{1,16}(,[0-9]{1,16}){7}$/.test(t.glints)?{glints:t.glints}:{},level:Z(t.level,1,999),honor:Z(t.honor,0,99),...t.ascended===!0?{ascended:!0}:{},gear:Z(t.gear,0,199),kind:Jn[t.kind]?t.kind:"blade",type:Kt[t.type]?t.type:"leaf",sub:Kt[t.sub]?t.sub:"rock",perk:gh[t.perk]?t.perk:"",limit:Z(t.limit,0,10),critMeal:Z(t.critMeal*2,0,45)/2,critPower:Z(t.critPower,0,90),specialWard:Z(t.specialWard*2,0,70)/2,evade:Z(t.evade*4,0,50)/4,atk:Z(t.atk,1,99999),def:Z(t.def,0,99999),max:Z(t.max,1,99999),ward:Z(t.ward*4,0,240)/4}}var gh={ready:"\uD798\uC744 \uBAA8\uC73C\uACE0 \uC2DC\uC791",wall:"\uBC84\uD2F0\uBA74 \uD53C\uD574 \uC5C6\uC74C",bless:"\uD070 \uAE30\uC220 \uC704\uB825 +30%",veil:"\uBC1B\uB294 \uD53C\uD574 20% \uAC10\uC18C"},yh=t=>Jn[t.kind][0]*(t.para?.5:1);function Na(t){let e=be[t.boss],n=W(t),i=t.round;t.plan=[],t.ban=0,t.doom=0;let r=c=>c.to==="all"?"all":n[Math.floor(ce(t)*n.length)],s=(c,l)=>t.plan.push({i:l,to:r(c)}),o=1+ +(t.size>=5);if(t.boss===3&&i%5===1&&i>1&&(t.ban=1),t.boss===4&&i%6===0){t.doom=Math.round(t.cap*n.length*.5),t.plan.push({i:"doom",to:"all"});return}if(t.boss===4&&i%6===3){t.plan.push({i:"meteor",to:"all"});return}if(e.sign&&i%3===2){t.plan.push({i:"sign",to:r(e.sign)});return}if(ph(t)<(t.boss>=Jt?.5:.34)&&i%3===0){t.plan.push({i:"rage",to:"all"});return}let a=e.acts.map((c,l)=>l);for(let c=0;c<o;c++){let l=t.plan.map(d=>d.i),u=a.filter(d=>!l.includes(d)&&!(e.acts[d].to==="all"&&l.some(f=>e.acts[f].to==="all"))),h=(u.length?u:a)[Math.floor(ce(t)*(u.length||a.length))];s(e.acts[h],h)}}function vh(t,e){return e.i==="doom"?uh:e.i==="meteor"?lh:e.i==="rage"||e.i==="sign"?be[t.boss][e.i]:be[t.boss].acts[e.i]}function Dr(t,e){t.stage="fight",t.round=1,t.since=e,t.picks={},t.log=[],t.from=t.hp,Na(t),Object.keys(t.team).length>1&&Fr(t,W(t)[0],e+4e3)}function Fr(t,e,n){t.turn=e,t.due=n+(t.team[e].idle?8e3:2e4)}function Ca(t,e){let n=t.team;t.log=[],t.from=t.hp;for(let a of W(t))(!t.picks[a]||!e.includes(a))&&(t.picks[a]??={m:"guard"});let{mine:i,theirs:r}=Qn(t),s=W(t).map(a=>{let{m:c}=t.picks[a],l=n[a],u=c==="guard"?4:Mr.includes(c)||c==="cheer"?3:xr(l)[c]?.fx==="first"?1:0;return{k:a,pri:u,spd:yh(l),roll:ce(t)}}),o=be[t.boss].speed*(t.slow?.5:1);t.plan.forEach((a,c)=>s.push({step:a,pri:a.i==="doom"||a.i==="meteor"?-2:0,spd:o-c*8,roll:ce(t)})),s.sort((a,c)=>c.pri-a.pri||c.spd-a.spd||c.roll-a.roll);for(let a of Object.values(n))a.guard=0;for(let a of s){if(!t.hp||!W(t).length)break;a.step?r(a.step):n[a.k].hp>0&&i(a.k)}Lr(t),t.beat=(t.beat||0)+t.log.length}function Sa(t,e,n){let{mine:i,theirs:r}=Qn(t),s=t.team,o=t.log.length;i(t.turn);let a;for(;t.hp&&W(t).length&&(a=W(t).find(l=>+l>+t.turn))&&!(e.includes(a)&&!s[a].sleep);)t.turn=a,t.picks[a]={m:"guard",away:e.includes(a)?void 0:1},i(a);if(t.hp&&!a){for(let l of t.plan)t.hp&&W(t).length&&r(l);if(Lr(t),a=t.stage==="fight"&&W(t).find(l=>e.includes(l)&&!s[l].sleep),a)for(let l of W(t).filter(u=>+u<+a))t.picks[l]={m:"guard",away:e.includes(l)?void 0:1},Qn(t).mine(l);else t.stage==="fight"&&(a=W(t)[0])}else(!t.hp||!W(t).length)&&Lr(t);let c=t.log.length-o;t.beat+=c,t.log=t.log.slice(-40),t.stage==="fight"&&Fr(t,a,n+Math.min(14e3,c*1700))}function Qn(t){let e=be[t.boss],{team:n,log:i}=t,r=t.cap*W(t).length,s=(f,m=1)=>{let p=Math.round(t.cap*(m-1)),y=Math.max(0,Math.min(Math.round(f),t.cap+p,r+p,t.hp));return t.hp-=y,r-=Math.min(y,t.cap),y},o=(f,m)=>{let p=n[f];p.hp=Math.max(0,p.hp-Math.max(1,Math.round(m))),p.hp||delete p.form,p.hp||Object.assign(p,{rest:2,burn:0,para:0,sleep:0,conf:0,bomb:0,venom:0,up:0})},a=(f,m)=>{let p=n[f],y=p.hp;return p.hp=Math.min(p.max,p.hp+Math.max(1,Math.round(m))),p.hp-y};function c(f,m){m.dmg>0&&(f.dealt=(f.dealt||0)+m.dmg,m.crit&&(f.criticalHits=(f.criticalHits||0)+1),m.dmg>(f.peak||0)&&(m.oldPeak=f.peak||0,f.peak=m.dmg))}function l(f){let m=n[f],p=m.form;u(f),p&&m.form===p&&(p.turns=Math.max(0,p.turns-1))}function u(f){let m=n[f],p=t.picks[f],y={who:f};if(m.form){let{ultimate:S,stars:G,complete:Ue,turns:Rr}=m.form;y.form=[S,G,Number(Ue),Rr]}if(m.sleep>0)return m.sleep--,i.push({...y,t:"sleep",wake:!m.sleep});if(p.m==="guard")return m.held=(m.held||0)+1,m.guard=m.held>1?.5:m.perk==="wall"?1:.75,i.push({...y,t:"guard",weak:m.held>1,away:p.away});if(m.held=0,Mr.includes(p.m)){if(t.ban)return i.push({...y,t:"banned"});m.used=(m.used||0)+1,p.m==="tonic"&&(m.up=3),p.m==="dew"&&Object.assign(m,{burn:0,para:0,conf:0,bomb:0,venom:0});let S=p.m==="potion"&&n[p.t]?.hp>0?p.t:f,G=a(S,n[S].max*{potion:.5,tonic:.1,dew:.3}[p.m]);return i.push({...y,t:"potion",brew:p.m==="potion"?void 0:p.m,heal:[[S,G,n[S].hp]]})}if(p.m==="cheer"){let S=n[p.t]?p.t:f,G=n[S],Ue=G.hp<=0;if(Ue)return G.hp=Math.round(G.max*.4),G.rest=0,i.push({...y,t:"cheer",to:S,back:Ue,heal:[[S,G.hp,G.hp]]});let Rr=a(S,G.max*.12),Ku=S!==f&&G.bomb>0;return S!==f&&Object.assign(G,{burn:0,para:0,sleep:0,conf:0,bomb:0,venom:0}),G.up=Math.min(3,(G.up||0)+1),i.push({...y,t:"cheer",to:S,bomb:Ku,heal:[[S,Rr,G.hp]]})}if(m.para&&ce(t)<.25)return i.push({...y,t:"para"});let b=xr(m)[p.m];if(m.conf>0&&(m.conf--,ce(t)<.34)){let S=m.max*.12;return o(f,S),i.push({...y,t:"conf",hurt:[[f,Math.round(S),m.hp]]})}let v={...y,t:"move",m:p.m,name:b.name,type:b.type};b.stars&&(Object.assign(v,{ultimate:b.group,stars:b.stars,complete:b.count===3}),m.form={ultimate:v.ultimate,stars:v.stars,complete:v.complete,turns:3}),i.push(v);let{fx:w}=b;if(!b.pow){if(v.fx=w,w==="up"&&(m.up=Math.min(3,(m.up||0)+2)),w==="mark"&&(t.mark=2),w==="shield"&&(t.shield=2,t.shieldStars=Math.max(t.shieldStars||0,m.form?.stars||0)),w==="cheer")for(let S of W(t))n[S].up=Math.min(3,(n[S].up||0)+1);w==="heal"&&(v.heal=W(t).map(S=>[S,a(S,n[S].max*(.22+(m.form?.stars||0)*.015)),n[S].hp]));return}if(ce(t)*100>=b.acc)return void(v.miss=1);let g=Pr(b.type,e.type),T=t.mark>0||ce(t)<(w==="first"?.3:.08)+(m.critMeal||0)/100,k=m.atk*b.pow/50*g*(1+.25*(m.up||0))*(T?1.5+(m.critPower||0)/100:1)*(.92+ce(t)*.16);m.burn&&b.kind==="phys"&&(k*=.7),t.soft&&(k*=1.25),m.perk==="bless"&&p.m===1&&(k*=1.3);let x=s(Math.max(1,k),(b.ceiling||1)*(1+(m.limit||0)/100));Object.assign(v,{dmg:x,left:t.hp}),g!==1&&(v.eff=g),g>1&&(m.weak=(m.weak||0)+1),T&&(v.crit=1),c(m,v),w==="soften"&&(t.soft=3),w==="slow"&&(t.slow=3),w==="burn"&&(t.burn=4),w==="drain"&&(v.heal=[[f,a(f,m.max*.18),m.hp]]),w&&w!=="first"&&(v.fx=w)}function h(f){let m=n[f],p=m.form;if(!t.hp||!m.hp||!p||!m.guard)return;let[y,b]=th[p.ultimate],v=(1.2+.23*p.stars)*(p.complete?1.15:1),w=Pr(b,e.type),g=m.atk*v*w*(m.guard===1?1.15:m.guard<.75?.7:1),T=Math.round(t.cap*(.65+.15*p.stars)*(p.complete?1.15:1)*(1+(m.limit||0)/100)),k=Math.min(t.hp,T,Math.max(1,Math.round(g)));t.hp-=k,w>1&&(m.weak=(m.weak||0)+1);let x={who:f,t:"counter",name:y,type:b,dmg:k,eff:w,left:t.hp,form:[p.ultimate,p.stars,+p.complete,p.turns]};c(m,x),i.push(x)}function d(f){let m=vh(t,f),p={who:"b",t:"move",name:m.name,type:m.type,all:+(m.to==="all")};if(i.push(p),t.slow&&ce(t)<.25)return void(p.t="slow");let y=m.to==="all"?W(t):n[f.to]?.hp>0?[f.to]:W(t).slice(0,1);if(m.fx==="doom"){if(t.from-t.hp>=t.doom)return void(p.t="saved");p.hurt=y.map(v=>{let w=Math.ceil(n[v].max*(Yt(t)?.6:.9));return o(v,w),[v,w,n[v].hp]});return}let b=0;if(p.hurt=y.map(v=>{let w=n[v];if(!w.guard&&w.evade&&ce(t)<w.evade/100)return(p.evaded??=[]).push(v),[v,0,w.hp];let g=t.power*m.pow/50*Pr(m.type,w.type)**.5*(.92+ce(t)*.16);m.to==="all"&&t.size>2&&(g*=.85);let T=w.form,k=T&&ih(T),x=w.def*(1+(k?.defense||0)/100);g=Math.max(g*.25,g-x*.9),k&&(g*=1-k.resist/100),["rage","sign","meteor"].includes(f.i)&&(g*=1-(w.specialWard||0)/100),t.burn&&m.kind==="phys"&&(g*=.8),g*=(1-(w.guard||0))*(t.shield?.65-.015*(t.shieldStars||0):1)*(w.perk==="veil"?.8:1)*(1-(w.ward||0)/100),g=w.guard===1?0:Math.max(1,Math.round(g)),g&&o(v,g),m.fx==="suck"&&(b+=t.cap*.24*(1-(w.guard||0))/y.length);let S=[v,g,w.hp];return T&&S.push([T.ultimate,T.stars,+T.complete,+!!w.guard]),S}),b){let v=Math.max(0,Math.min(Math.round(b),t.max-t.hp));v&&(t.hp+=v,Object.assign(p,{suck:v,left:t.hp}))}["burn","para","sleep","conf","bomb","venom"].includes(m.fx)&&(p.ail=y.filter(v=>{let w=n[v];return w.hp<=0||w.guard||p.evaded?.includes(v)||w[m.fx]||m.fx!=="bomb"&&ce(t)>(m.to==="all"?.35:Yt(t)?.45:.75)?!1:(w[m.fx]={burn:3,para:3,sleep:1+Math.floor(ce(t)*2),conf:3,bomb:2,venom:3}[m.fx],!0)})),p.ail&&(p.fx=m.fx);for(let v of y)h(v)}return{mine:l,theirs:d,wound:s,hurt:o}}function Lr(t){let{team:e,log:n}=t,{wound:i,hurt:r}=Qn(t);if(t.hp&&W(t).length){if(t.burn>0){let o=i(t.cap*.25);o&&n.push({who:"b",t:"burn",dmg:o,left:t.hp})}for(let o of W(t)){let a=e[o];if(a.burn){let c=Math.round(a.max/14);r(o,c),n.push({who:o,t:"burn",hurt:[[o,c,a.hp]]})}if(a.hp>0&&a.venom){let c=Math.round(a.max/12);r(o,c),n.push({who:o,t:"venom",hurt:[[o,c,a.hp]]})}if(a.hp>0&&a.bomb&&!--a.bomb){let c=W(t).map(l=>{let u=Math.round(e[l].max*(Yt(t)?.35:l===o?.6:.4));return r(l,u),[l,u,e[l].hp]});n.push({who:o,t:"bomb",hurt:c})}for(let c of["burn","para","venom"])a[c]>0&&a[c]--}let s=t.round-ch(t.boss)+1;t.hp&&s>0&&(!Yt(t)||t.boss>=Jt)&&W(t).length&&n.push({who:"b",t:"fury",hurt:W(t).map(o=>{let a=Math.ceil(e[o].max*(t.boss>=Xn?.12:.3)*s);return r(o,a),[o,a,e[o].hp]})});for(let o of["burn","slow","soft","mark","shield"])t[o]>0&&t[o]--;t.shield||delete t.shieldStars}for(let s of Object.values(e))s.form?.turns===0&&delete s.form;if(t.hp?W(t).length||(t.end="down"):t.end="win",t.picks={},t.end){t.stage="over",t.plan=[];return}for(let s of Object.keys(e)){let o=e[s];o.hp>0||o.rest-- >0||(o.hp=Math.round(o.max*.5),o.rest=0,n.push({who:s,t:"rise",heal:[[s,o.hp,o.hp]]}))}t.round++,t.from=t.hp;for(let s of Object.values(e))s.guard=0;Na(t)}var ka=(t,e)=>(t.turn?[t.turn]:W(t)).filter(n=>e.includes(n)&&!t.picks[n]);function Pa(t,e,{seat:n,uid:i,size:r,live:s,now:o}){let a=()=>{throw Error("STALE")};if(e.do==="open"){t&&t.stage!=="over"&&!(t.stage==="gather"&&o-t.since>32e3)&&a();let l=i==="me"&&e.boss>=Xn&&e.boss<Jt?e.solo:null,u=mh(e.boss,r,String(e.id).slice(0,24),e.seed,l);return u.since=o,u.team[n]=Aa(e.card,i),l?.hp&&(u.team[n].hp=Z(l.hp,1,u.team[n].max)),r<2&&Dr(u,o),u}t||a();let c=fh(t);if(e.do==="enter")return(c.stage!=="gather"||c.team[n]||e.id!==c.id)&&a(),c.team[n]=Aa(e.card,i),s.every(l=>c.team[l])&&Dr(c,o),c;if(e.do==="begin")return(c.stage!=="gather"||!c.team[n]||o-c.since<6e3||Object.keys(c.team).length<2)&&a(),Dr(c,o),c;if((c.stage!=="fight"||c.team[n]?.uid!==i||e.round!==c.round)&&a(),!c.turn&&Object.keys(c.team).length>1&&(c.picks={},c.from=c.hp,c.beat??=0,Fr(c,W(c)[0],o)),e.do==="pick"){let{m:l,t:u}=e,h=c.team[n];if((h.hp<=0||c.picks[n]||c.turn&&c.turn!==n)&&a(),h.idle=0,l==="guard")c.picks[n]={m:l};else if(Mr.includes(l))if((c.ban||(h.used||0)>=dh(c))&&a(),l==="potion"&&u!=null){let d=String(u);(!W(c).includes(d)||c.team[d].hp>=c.team[d].max)&&a(),c.picks[n]={m:l,t:d}}else c.picks[n]={m:l};else if(l==="cheer")c.team[u]||a(),c.picks[n]={m:l,t:String(u)};else{let d=xr(h)[l];(!Number.isInteger(l)||!d)&&a(),c.picks[n]={m:l}}}else{if(e.do==="hurry")return c.turn?((e.turn!==c.turn||o<c.due&&s.includes(c.turn))&&a(),c.team[c.turn].idle=1,c.picks[c.turn]={m:"guard",away:1},Sa(c,s,o),c.since=o,c):((o-c.since<32e3&&ka(c,s).length||c.picks[n]===void 0&&c.team[n].hp>0)&&a(),Ca(c,Object.keys(c.picks)),c.since=o,c);a()}return c.turn?(Sa(c,s,o),c.since=o):ka(c,s).length||(Ca(c,s),c.since=o),c}function Aa(t,e){let n=_h({...t,uid:e});return{...n,peak:0,criticalHits:0,up:n.perk==="ready"?1:0,hp:n.max}}var Oa=t=>({boss:t.boss,stage:t.stage,round:t.round,hp:t.hp,max:t.max,data:JSON.stringify(t)});function Da(t){if(!t?.data)return null;try{let e=JSON.parse(t.data);return be[e.boss]&&e.hp>=0?e:null}catch{return null}}/**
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
 */var La=()=>{};/**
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
 */var Wr={NODE_CLIENT:!1,NODE_ADMIN:!1,SDK_VERSION:"${JSCORE_VERSION}"};/**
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
 */var _=function(t,e){if(!t)throw it(e)},it=function(t){return new Error("Firebase Database ("+Wr.SDK_VERSION+") INTERNAL ASSERT FAILED: "+t)};/**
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
 */var Fa=function(t){let e=[],n=0;for(let i=0;i<t.length;i++){let r=t.charCodeAt(i);r<128?e[n++]=r:r<2048?(e[n++]=r>>6|192,e[n++]=r&63|128):(r&64512)===55296&&i+1<t.length&&(t.charCodeAt(i+1)&64512)===56320?(r=65536+((r&1023)<<10)+(t.charCodeAt(++i)&1023),e[n++]=r>>18|240,e[n++]=r>>12&63|128,e[n++]=r>>6&63|128,e[n++]=r&63|128):(e[n++]=r>>12|224,e[n++]=r>>6&63|128,e[n++]=r&63|128)}return e},wh=function(t){let e=[],n=0,i=0;for(;n<t.length;){let r=t[n++];if(r<128)e[i++]=String.fromCharCode(r);else if(r>191&&r<224){let s=t[n++];e[i++]=String.fromCharCode((r&31)<<6|s&63)}else if(r>239&&r<365){let s=t[n++],o=t[n++],a=t[n++],c=((r&7)<<18|(s&63)<<12|(o&63)<<6|a&63)-65536;e[i++]=String.fromCharCode(55296+(c>>10)),e[i++]=String.fromCharCode(56320+(c&1023))}else{let s=t[n++],o=t[n++];e[i++]=String.fromCharCode((r&15)<<12|(s&63)<<6|o&63)}}return e.join("")},ei={byteToCharMap_:null,charToByteMap_:null,byteToCharMapWebSafe_:null,charToByteMapWebSafe_:null,ENCODED_VALS_BASE:"ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789",get ENCODED_VALS(){return this.ENCODED_VALS_BASE+"+/="},get ENCODED_VALS_WEBSAFE(){return this.ENCODED_VALS_BASE+"-_."},HAS_NATIVE_SUPPORT:typeof atob=="function",encodeByteArray(t,e){if(!Array.isArray(t))throw Error("encodeByteArray takes an array as a parameter");this.init_();let n=e?this.byteToCharMapWebSafe_:this.byteToCharMap_,i=[];for(let r=0;r<t.length;r+=3){let s=t[r],o=r+1<t.length,a=o?t[r+1]:0,c=r+2<t.length,l=c?t[r+2]:0,u=s>>2,h=(s&3)<<4|a>>4,d=(a&15)<<2|l>>6,f=l&63;c||(f=64,o||(d=64)),i.push(n[u],n[h],n[d],n[f])}return i.join("")},encodeString(t,e){return this.HAS_NATIVE_SUPPORT&&!e?btoa(t):this.encodeByteArray(Fa(t),e)},decodeString(t,e){return this.HAS_NATIVE_SUPPORT&&!e?atob(t):wh(this.decodeStringToByteArray(t,e))},decodeStringToByteArray(t,e){this.init_();let n=e?this.charToByteMapWebSafe_:this.charToByteMap_,i=[];for(let r=0;r<t.length;){let s=n[t.charAt(r++)],a=r<t.length?n[t.charAt(r)]:0;++r;let l=r<t.length?n[t.charAt(r)]:64;++r;let h=r<t.length?n[t.charAt(r)]:64;if(++r,s==null||a==null||l==null||h==null)throw new Vr;let d=s<<2|a>>4;if(i.push(d),l!==64){let f=a<<4&240|l>>2;if(i.push(f),h!==64){let m=l<<6&192|h;i.push(m)}}}return i},init_(){if(!this.byteToCharMap_){this.byteToCharMap_={},this.charToByteMap_={},this.byteToCharMapWebSafe_={},this.charToByteMapWebSafe_={};for(let t=0;t<this.ENCODED_VALS.length;t++)this.byteToCharMap_[t]=this.ENCODED_VALS.charAt(t),this.charToByteMap_[this.byteToCharMap_[t]]=t,this.byteToCharMapWebSafe_[t]=this.ENCODED_VALS_WEBSAFE.charAt(t),this.charToByteMapWebSafe_[this.byteToCharMapWebSafe_[t]]=t,t>=this.ENCODED_VALS_BASE.length&&(this.charToByteMap_[this.ENCODED_VALS_WEBSAFE.charAt(t)]=t,this.charToByteMapWebSafe_[this.ENCODED_VALS.charAt(t)]=t)}}},Vr=class extends Error{constructor(){super(...arguments),this.name="DecodeBase64StringError"}},jr=function(t){let e=Fa(t);return ei.encodeByteArray(e,!0)},Xt=function(t){return jr(t).replace(/\./g,"")},St=function(t){try{return ei.decodeString(t,!0)}catch(e){console.error("base64Decode failed: ",e)}return null};/**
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
 */function Ua(t){return Wa(void 0,t)}function Wa(t,e){if(!(e instanceof Object))return e;switch(e.constructor){case Date:let n=e;return new Date(n.getTime());case Object:t===void 0&&(t={});break;case Array:t=[];break;default:return e}for(let n in e)!e.hasOwnProperty(n)||!Eh(n)||(t[n]=Wa(t[n],e[n]));return t}function Eh(t){return t!=="__proto__"}/**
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
 */function Ih(){if(typeof self<"u")return self;if(typeof window<"u")return window;if(typeof global<"u")return global;throw new Error("Unable to locate global object.")}/**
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
 */var bh=()=>Ih().__FIREBASE_DEFAULTS__,Th=()=>{if(typeof process>"u"||typeof process.env>"u")return;let t=process.env.__FIREBASE_DEFAULTS__;if(t)return JSON.parse(t)},Ch=()=>{if(typeof document>"u")return;let t;try{t=document.cookie.match(/__FIREBASE_DEFAULTS__=([^;]+)/)}catch{return}let e=t&&St(t[1]);return e&&JSON.parse(e)},Br=()=>{try{return La()||bh()||Th()||Ch()}catch(t){console.info(`Unable to get __FIREBASE_DEFAULTS__ due to: ${t}`);return}},Gr=t=>{var e,n;return(n=(e=Br())===null||e===void 0?void 0:e.emulatorHosts)===null||n===void 0?void 0:n[t]},Va=t=>{let e=Gr(t);if(!e)return;let n=e.lastIndexOf(":");if(n<=0||n+1===e.length)throw new Error(`Invalid host ${e} with no separate hostname and port!`);let i=parseInt(e.substring(n+1),10);return e[0]==="["?[e.substring(1,n-1),i]:[e.substring(0,n),i]},qr=()=>{var t;return(t=Br())===null||t===void 0?void 0:t.config},$r=t=>{var e;return(e=Br())===null||e===void 0?void 0:e[`_${t}`]};/**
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
 */var ie=class{constructor(){this.reject=()=>{},this.resolve=()=>{},this.promise=new Promise((e,n)=>{this.resolve=e,this.reject=n})}wrapCallback(e){return(n,i)=>{n?this.reject(n):this.resolve(i),typeof e=="function"&&(this.promise.catch(()=>{}),e.length===1?e(n):e(n,i))}}};/**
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
 */function We(t){try{return(t.startsWith("http://")||t.startsWith("https://")?new URL(t).hostname:t).endsWith(".cloudworkstations.dev")}catch{return!1}}async function ti(t){return(await fetch(t,{credentials:"include"})).ok}/**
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
 */function Ha(t,e){if(t.uid)throw new Error('The "uid" field is no longer supported by mockUserToken. Please use "sub" instead for Firebase Auth User ID.');let n={alg:"none",type:"JWT"},i=e||"demo-project",r=t.iat||0,s=t.sub||t.user_id;if(!s)throw new Error("mockUserToken must contain 'sub' or 'user_id' field!");let o=Object.assign({iss:`https://securetoken.google.com/${i}`,aud:i,iat:r,exp:r+3600,auth_time:r,sub:s,user_id:s,firebase:{sign_in_provider:"custom",identities:{}}},t);return[Xt(JSON.stringify(n)),Xt(JSON.stringify(o)),""].join(".")}var Qt={};function Sh(){let t={prod:[],emulator:[]};for(let e of Object.keys(Qt))Qt[e]?t.emulator.push(e):t.prod.push(e);return t}function kh(t){let e=document.getElementById(t),n=!1;return e||(e=document.createElement("div"),e.setAttribute("id",t),n=!0),{created:n,element:e}}var xa=!1;function ni(t,e){if(typeof window>"u"||typeof document>"u"||!We(window.location.host)||Qt[t]===e||Qt[t]||xa)return;Qt[t]=e;function n(d){return`__firebase__banner__${d}`}let i="__firebase__banner",s=Sh().prod.length>0;function o(){let d=document.getElementById(i);d&&d.remove()}function a(d){d.style.display="flex",d.style.background="#7faaf0",d.style.position="fixed",d.style.bottom="5px",d.style.left="5px",d.style.padding=".5em",d.style.borderRadius="5px",d.style.alignItems="center"}function c(d,f){d.setAttribute("width","24"),d.setAttribute("id",f),d.setAttribute("height","24"),d.setAttribute("viewBox","0 0 24 24"),d.setAttribute("fill","none"),d.style.marginLeft="-6px"}function l(){let d=document.createElement("span");return d.style.cursor="pointer",d.style.marginLeft="16px",d.style.fontSize="24px",d.innerHTML=" &times;",d.onclick=()=>{xa=!0,o()},d}function u(d,f){d.setAttribute("id",f),d.innerText="Learn more",d.href="https://firebase.google.com/docs/studio/preview-apps#preview-backend",d.setAttribute("target","__blank"),d.style.paddingLeft="5px",d.style.textDecoration="underline"}function h(){let d=kh(i),f=n("text"),m=document.getElementById(f)||document.createElement("span"),p=n("learnmore"),y=document.getElementById(p)||document.createElement("a"),b=n("preprendIcon"),v=document.getElementById(b)||document.createElementNS("http://www.w3.org/2000/svg","svg");if(d.created){let w=d.element;a(w),u(y,p);let g=l();c(v,b),w.append(v,m,y,g),document.body.appendChild(w)}s?(m.innerText="Preview backend disconnected.",v.innerHTML=`<g clip-path="url(#clip0_6013_33858)">
<path d="M4.8 17.6L12 5.6L19.2 17.6H4.8ZM6.91667 16.4H17.0833L12 7.93333L6.91667 16.4ZM12 15.6C12.1667 15.6 12.3056 15.5444 12.4167 15.4333C12.5389 15.3111 12.6 15.1667 12.6 15C12.6 14.8333 12.5389 14.6944 12.4167 14.5833C12.3056 14.4611 12.1667 14.4 12 14.4C11.8333 14.4 11.6889 14.4611 11.5667 14.5833C11.4556 14.6944 11.4 14.8333 11.4 15C11.4 15.1667 11.4556 15.3111 11.5667 15.4333C11.6889 15.5444 11.8333 15.6 12 15.6ZM11.4 13.6H12.6V10.4H11.4V13.6Z" fill="#212121"/>
</g>
<defs>
<clipPath id="clip0_6013_33858">
<rect width="24" height="24" fill="white"/>
</clipPath>
</defs>`):(v.innerHTML=`<g clip-path="url(#clip0_6083_34804)">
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
 */function ee(){return typeof navigator<"u"&&typeof navigator.userAgent=="string"?navigator.userAgent:""}function Zt(){return typeof window<"u"&&!!(window.cordova||window.phonegap||window.PhoneGap)&&/ios|iphone|ipod|ipad|android|blackberry|iemobile/i.test(ee())}function ja(){return typeof navigator<"u"&&navigator.userAgent==="Cloudflare-Workers"}function Ba(){let t=typeof chrome=="object"?chrome.runtime:typeof browser=="object"?browser.runtime:void 0;return typeof t=="object"&&t.id!==void 0}function ii(){return typeof navigator=="object"&&navigator.product==="ReactNative"}function Ga(){let t=ee();return t.indexOf("MSIE ")>=0||t.indexOf("Trident/")>=0}function Te(){return Wr.NODE_CLIENT===!0||Wr.NODE_ADMIN===!0}function qa(){try{return typeof indexedDB=="object"}catch{return!1}}function $a(){return new Promise((t,e)=>{try{let n=!0,i="validate-browser-context-for-indexeddb-analytics-module",r=self.indexedDB.open(i);r.onsuccess=()=>{r.result.close(),n||self.indexedDB.deleteDatabase(i),t(!0)},r.onupgradeneeded=()=>{n=!1},r.onerror=()=>{var s;e(((s=r.error)===null||s===void 0?void 0:s.message)||"")}}catch(n){e(n)}})}/**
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
 */var Ah="FirebaseError",ge=class t extends Error{constructor(e,n,i){super(n),this.code=e,this.customData=i,this.name=Ah,Object.setPrototypeOf(this,t.prototype),Error.captureStackTrace&&Error.captureStackTrace(this,Pe.prototype.create)}},Pe=class{constructor(e,n,i){this.service=e,this.serviceName=n,this.errors=i}create(e,...n){let i=n[0]||{},r=`${this.service}/${e}`,s=this.errors[e],o=s?Rh(s,i):"Error",a=`${this.serviceName}: ${o} (${r}).`;return new ge(r,a,i)}};function Rh(t,e){return t.replace(Nh,(n,i)=>{let r=e[i];return r!=null?String(r):`<${i}?>`})}var Nh=/\{\$([^}]+)}/g;/**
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
 */function kt(t){return JSON.parse(t)}function z(t){return JSON.stringify(t)}/**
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
 */var za=function(t){let e={},n={},i={},r="";try{let s=t.split(".");e=kt(St(s[0])||""),n=kt(St(s[1])||""),r=s[2],i=n.d||{},delete n.d}catch{}return{header:e,claims:n,data:i,signature:r}};var Ka=function(t){let e=za(t),n=e.claims;return!!n&&typeof n=="object"&&n.hasOwnProperty("iat")},Ya=function(t){let e=za(t).claims;return typeof e=="object"&&e.admin===!0};/**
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
 */function he(t,e){return Object.prototype.hasOwnProperty.call(t,e)}function Ve(t,e){if(Object.prototype.hasOwnProperty.call(t,e))return t[e]}function At(t){for(let e in t)if(Object.prototype.hasOwnProperty.call(t,e))return!1;return!0}function en(t,e,n){let i={};for(let r in t)Object.prototype.hasOwnProperty.call(t,r)&&(i[r]=e.call(n,t[r],r,t));return i}function Ce(t,e){if(t===e)return!0;let n=Object.keys(t),i=Object.keys(e);for(let r of n){if(!i.includes(r))return!1;let s=t[r],o=e[r];if(Ma(s)&&Ma(o)){if(!Ce(s,o))return!1}else if(s!==o)return!1}for(let r of i)if(!n.includes(r))return!1;return!0}function Ma(t){return t!==null&&typeof t=="object"}/**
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
 */function He(t){let e=[];for(let[n,i]of Object.entries(t))Array.isArray(i)?i.forEach(r=>{e.push(encodeURIComponent(n)+"="+encodeURIComponent(r))}):e.push(encodeURIComponent(n)+"="+encodeURIComponent(i));return e.length?"&"+e.join("&"):""}function Rt(t){let e={};return t.replace(/^\?/,"").split("&").forEach(i=>{if(i){let[r,s]=i.split("=");e[decodeURIComponent(r)]=decodeURIComponent(s)}}),e}function Nt(t){let e=t.indexOf("?");if(!e)return"";let n=t.indexOf("#",e);return t.substring(e,n>0?n:void 0)}/**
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
 */var Zn=class{constructor(){this.chain_=[],this.buf_=[],this.W_=[],this.pad_=[],this.inbuf_=0,this.total_=0,this.blockSize=512/8,this.pad_[0]=128;for(let e=1;e<this.blockSize;++e)this.pad_[e]=0;this.reset()}reset(){this.chain_[0]=1732584193,this.chain_[1]=4023233417,this.chain_[2]=2562383102,this.chain_[3]=271733878,this.chain_[4]=3285377520,this.inbuf_=0,this.total_=0}compress_(e,n){n||(n=0);let i=this.W_;if(typeof e=="string")for(let h=0;h<16;h++)i[h]=e.charCodeAt(n)<<24|e.charCodeAt(n+1)<<16|e.charCodeAt(n+2)<<8|e.charCodeAt(n+3),n+=4;else for(let h=0;h<16;h++)i[h]=e[n]<<24|e[n+1]<<16|e[n+2]<<8|e[n+3],n+=4;for(let h=16;h<80;h++){let d=i[h-3]^i[h-8]^i[h-14]^i[h-16];i[h]=(d<<1|d>>>31)&4294967295}let r=this.chain_[0],s=this.chain_[1],o=this.chain_[2],a=this.chain_[3],c=this.chain_[4],l,u;for(let h=0;h<80;h++){h<40?h<20?(l=a^s&(o^a),u=1518500249):(l=s^o^a,u=1859775393):h<60?(l=s&o|a&(s|o),u=2400959708):(l=s^o^a,u=3395469782);let d=(r<<5|r>>>27)+l+c+u+i[h]&4294967295;c=a,a=o,o=(s<<30|s>>>2)&4294967295,s=r,r=d}this.chain_[0]=this.chain_[0]+r&4294967295,this.chain_[1]=this.chain_[1]+s&4294967295,this.chain_[2]=this.chain_[2]+o&4294967295,this.chain_[3]=this.chain_[3]+a&4294967295,this.chain_[4]=this.chain_[4]+c&4294967295}update(e,n){if(e==null)return;n===void 0&&(n=e.length);let i=n-this.blockSize,r=0,s=this.buf_,o=this.inbuf_;for(;r<n;){if(o===0)for(;r<=i;)this.compress_(e,r),r+=this.blockSize;if(typeof e=="string"){for(;r<n;)if(s[o]=e.charCodeAt(r),++o,++r,o===this.blockSize){this.compress_(s),o=0;break}}else for(;r<n;)if(s[o]=e[r],++o,++r,o===this.blockSize){this.compress_(s),o=0;break}}this.inbuf_=o,this.total_+=n}digest(){let e=[],n=this.total_*8;this.inbuf_<56?this.update(this.pad_,56-this.inbuf_):this.update(this.pad_,this.blockSize-(this.inbuf_-56));for(let r=this.blockSize-1;r>=56;r--)this.buf_[r]=n&255,n/=256;this.compress_(this.buf_);let i=0;for(let r=0;r<5;r++)for(let s=24;s>=0;s-=8)e[i]=this.chain_[r]>>s&255,++i;return e}};function Ja(t,e){let n=new Hr(t,e);return n.subscribe.bind(n)}var Hr=class{constructor(e,n){this.observers=[],this.unsubscribes=[],this.observerCount=0,this.task=Promise.resolve(),this.finalized=!1,this.onNoObservers=n,this.task.then(()=>{e(this)}).catch(i=>{this.error(i)})}next(e){this.forEachObserver(n=>{n.next(e)})}error(e){this.forEachObserver(n=>{n.error(e)}),this.close(e)}complete(){this.forEachObserver(e=>{e.complete()}),this.close()}subscribe(e,n,i){let r;if(e===void 0&&n===void 0&&i===void 0)throw new Error("Missing Observer.");Ph(e,["next","error","complete"])?r=e:r={next:e,error:n,complete:i},r.next===void 0&&(r.next=Ur),r.error===void 0&&(r.error=Ur),r.complete===void 0&&(r.complete=Ur);let s=this.unsubscribeOne.bind(this,this.observers.length);return this.finalized&&this.task.then(()=>{try{this.finalError?r.error(this.finalError):r.complete()}catch{}}),this.observers.push(r),s}unsubscribeOne(e){this.observers===void 0||this.observers[e]===void 0||(delete this.observers[e],this.observerCount-=1,this.observerCount===0&&this.onNoObservers!==void 0&&this.onNoObservers(this))}forEachObserver(e){if(!this.finalized)for(let n=0;n<this.observers.length;n++)this.sendOne(n,e)}sendOne(e,n){this.task.then(()=>{if(this.observers!==void 0&&this.observers[e]!==void 0)try{n(this.observers[e])}catch(i){typeof console<"u"&&console.error&&console.error(i)}})}close(e){this.finalized||(this.finalized=!0,e!==void 0&&(this.finalError=e),this.task.then(()=>{this.observers=void 0,this.onNoObservers=void 0}))}};function Ph(t,e){if(typeof t!="object"||t===null)return!1;for(let n of e)if(n in t&&typeof t[n]=="function")return!0;return!1}function Ur(){}/**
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
 */function rt(t,e){return`${t} failed: ${e} argument `}/**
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
 */var Qa=function(t){let e=[],n=0;for(let i=0;i<t.length;i++){let r=t.charCodeAt(i);if(r>=55296&&r<=56319){let s=r-55296;i++,_(i<t.length,"Surrogate pair missing trail surrogate.");let o=t.charCodeAt(i)-56320;r=65536+(s<<10)+o}r<128?e[n++]=r:r<2048?(e[n++]=r>>6|192,e[n++]=r&63|128):r<65536?(e[n++]=r>>12|224,e[n++]=r>>6&63|128,e[n++]=r&63|128):(e[n++]=r>>18|240,e[n++]=r>>12&63|128,e[n++]=r>>6&63|128,e[n++]=r&63|128)}return e},tn=function(t){let e=0;for(let n=0;n<t.length;n++){let i=t.charCodeAt(n);i<128?e++:i<2048?e+=2:i>=55296&&i<=56319?(e+=4,n++):e+=3}return e};/**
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
 */var Cg=14400*1e3;/**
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
 */function q(t){return t&&t._delegate?t._delegate:t}var de=class{constructor(e,n,i){this.name=e,this.instanceFactory=n,this.type=i,this.multipleInstances=!1,this.serviceProps={},this.instantiationMode="LAZY",this.onInstanceCreated=null}setInstantiationMode(e){return this.instantiationMode=e,this}setMultipleInstances(e){return this.multipleInstances=e,this}setServiceProps(e){return this.serviceProps=e,this}setInstanceCreatedCallback(e){return this.onInstanceCreated=e,this}};/**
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
 */var st="[DEFAULT]";/**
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
 */var ri=class{constructor(e,n){this.name=e,this.container=n,this.component=null,this.instances=new Map,this.instancesDeferred=new Map,this.instancesOptions=new Map,this.onInitCallbacks=new Map}get(e){let n=this.normalizeInstanceIdentifier(e);if(!this.instancesDeferred.has(n)){let i=new ie;if(this.instancesDeferred.set(n,i),this.isInitialized(n)||this.shouldAutoInitialize())try{let r=this.getOrInitializeService({instanceIdentifier:n});r&&i.resolve(r)}catch{}}return this.instancesDeferred.get(n).promise}getImmediate(e){var n;let i=this.normalizeInstanceIdentifier(e?.identifier),r=(n=e?.optional)!==null&&n!==void 0?n:!1;if(this.isInitialized(i)||this.shouldAutoInitialize())try{return this.getOrInitializeService({instanceIdentifier:i})}catch(s){if(r)return null;throw s}else{if(r)return null;throw Error(`Service ${this.name} is not available`)}}getComponent(){return this.component}setComponent(e){if(e.name!==this.name)throw Error(`Mismatching Component ${e.name} for Provider ${this.name}.`);if(this.component)throw Error(`Component for ${this.name} has already been provided`);if(this.component=e,!!this.shouldAutoInitialize()){if(Dh(e))try{this.getOrInitializeService({instanceIdentifier:st})}catch{}for(let[n,i]of this.instancesDeferred.entries()){let r=this.normalizeInstanceIdentifier(n);try{let s=this.getOrInitializeService({instanceIdentifier:r});i.resolve(s)}catch{}}}}clearInstance(e=st){this.instancesDeferred.delete(e),this.instancesOptions.delete(e),this.instances.delete(e)}async delete(){let e=Array.from(this.instances.values());await Promise.all([...e.filter(n=>"INTERNAL"in n).map(n=>n.INTERNAL.delete()),...e.filter(n=>"_delete"in n).map(n=>n._delete())])}isComponentSet(){return this.component!=null}isInitialized(e=st){return this.instances.has(e)}getOptions(e=st){return this.instancesOptions.get(e)||{}}initialize(e={}){let{options:n={}}=e,i=this.normalizeInstanceIdentifier(e.instanceIdentifier);if(this.isInitialized(i))throw Error(`${this.name}(${i}) has already been initialized`);if(!this.isComponentSet())throw Error(`Component ${this.name} has not been registered yet`);let r=this.getOrInitializeService({instanceIdentifier:i,options:n});for(let[s,o]of this.instancesDeferred.entries()){let a=this.normalizeInstanceIdentifier(s);i===a&&o.resolve(r)}return r}onInit(e,n){var i;let r=this.normalizeInstanceIdentifier(n),s=(i=this.onInitCallbacks.get(r))!==null&&i!==void 0?i:new Set;s.add(e),this.onInitCallbacks.set(r,s);let o=this.instances.get(r);return o&&e(o,r),()=>{s.delete(e)}}invokeOnInitCallbacks(e,n){let i=this.onInitCallbacks.get(n);if(i)for(let r of i)try{r(e,n)}catch{}}getOrInitializeService({instanceIdentifier:e,options:n={}}){let i=this.instances.get(e);if(!i&&this.component&&(i=this.component.instanceFactory(this.container,{instanceIdentifier:Oh(e),options:n}),this.instances.set(e,i),this.instancesOptions.set(e,n),this.invokeOnInitCallbacks(i,e),this.component.onInstanceCreated))try{this.component.onInstanceCreated(this.container,e,i)}catch{}return i||null}normalizeInstanceIdentifier(e=st){return this.component?this.component.multipleInstances?e:st:e}shouldAutoInitialize(){return!!this.component&&this.component.instantiationMode!=="EXPLICIT"}};function Oh(t){return t===st?void 0:t}function Dh(t){return t.instantiationMode==="EAGER"}/**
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
 */var Lh=[],M;(function(t){t[t.DEBUG=0]="DEBUG",t[t.VERBOSE=1]="VERBOSE",t[t.INFO=2]="INFO",t[t.WARN=3]="WARN",t[t.ERROR=4]="ERROR",t[t.SILENT=5]="SILENT"})(M||(M={}));var xh={debug:M.DEBUG,verbose:M.VERBOSE,info:M.INFO,warn:M.WARN,error:M.ERROR,silent:M.SILENT},Mh=M.INFO,Fh={[M.DEBUG]:"log",[M.VERBOSE]:"log",[M.INFO]:"info",[M.WARN]:"warn",[M.ERROR]:"error"},Uh=(t,e,...n)=>{if(e<t.logLevel)return;let i=new Date().toISOString(),r=Fh[e];if(r)console[r](`[${i}]  ${t.name}:`,...n);else throw new Error(`Attempted to log a message with an invalid logType (value: ${e})`)},je=class{constructor(e){this.name=e,this._logLevel=Mh,this._logHandler=Uh,this._userLogHandler=null,Lh.push(this)}get logLevel(){return this._logLevel}set logLevel(e){if(!(e in M))throw new TypeError(`Invalid value "${e}" assigned to \`logLevel\``);this._logLevel=e}setLogLevel(e){this._logLevel=typeof e=="string"?xh[e]:e}get logHandler(){return this._logHandler}set logHandler(e){if(typeof e!="function")throw new TypeError("Value assigned to `logHandler` must be a function");this._logHandler=e}get userLogHandler(){return this._userLogHandler}set userLogHandler(e){this._userLogHandler=e}debug(...e){this._userLogHandler&&this._userLogHandler(this,M.DEBUG,...e),this._logHandler(this,M.DEBUG,...e)}log(...e){this._userLogHandler&&this._userLogHandler(this,M.VERBOSE,...e),this._logHandler(this,M.VERBOSE,...e)}info(...e){this._userLogHandler&&this._userLogHandler(this,M.INFO,...e),this._logHandler(this,M.INFO,...e)}warn(...e){this._userLogHandler&&this._userLogHandler(this,M.WARN,...e),this._logHandler(this,M.WARN,...e)}error(...e){this._userLogHandler&&this._userLogHandler(this,M.ERROR,...e),this._logHandler(this,M.ERROR,...e)}};var Wh=(t,e)=>e.some(n=>t instanceof n),Xa,Za;function Vh(){return Xa||(Xa=[IDBDatabase,IDBObjectStore,IDBIndex,IDBCursor,IDBTransaction])}function Hh(){return Za||(Za=[IDBCursor.prototype.advance,IDBCursor.prototype.continue,IDBCursor.prototype.continuePrimaryKey])}var ec=new WeakMap,Kr=new WeakMap,tc=new WeakMap,zr=new WeakMap,Jr=new WeakMap;function jh(t){let e=new Promise((n,i)=>{let r=()=>{t.removeEventListener("success",s),t.removeEventListener("error",o)},s=()=>{n(Se(t.result)),r()},o=()=>{i(t.error),r()};t.addEventListener("success",s),t.addEventListener("error",o)});return e.then(n=>{n instanceof IDBCursor&&ec.set(n,t)}).catch(()=>{}),Jr.set(e,t),e}function Bh(t){if(Kr.has(t))return;let e=new Promise((n,i)=>{let r=()=>{t.removeEventListener("complete",s),t.removeEventListener("error",o),t.removeEventListener("abort",o)},s=()=>{n(),r()},o=()=>{i(t.error||new DOMException("AbortError","AbortError")),r()};t.addEventListener("complete",s),t.addEventListener("error",o),t.addEventListener("abort",o)});Kr.set(t,e)}var Yr={get(t,e,n){if(t instanceof IDBTransaction){if(e==="done")return Kr.get(t);if(e==="objectStoreNames")return t.objectStoreNames||tc.get(t);if(e==="store")return n.objectStoreNames[1]?void 0:n.objectStore(n.objectStoreNames[0])}return Se(t[e])},set(t,e,n){return t[e]=n,!0},has(t,e){return t instanceof IDBTransaction&&(e==="done"||e==="store")?!0:e in t}};function nc(t){Yr=t(Yr)}function Gh(t){return t===IDBDatabase.prototype.transaction&&!("objectStoreNames"in IDBTransaction.prototype)?function(e,...n){let i=t.call(si(this),e,...n);return tc.set(i,e.sort?e.sort():[e]),Se(i)}:Hh().includes(t)?function(...e){return t.apply(si(this),e),Se(ec.get(this))}:function(...e){return Se(t.apply(si(this),e))}}function qh(t){return typeof t=="function"?Gh(t):(t instanceof IDBTransaction&&Bh(t),Wh(t,Vh())?new Proxy(t,Yr):t)}function Se(t){if(t instanceof IDBRequest)return jh(t);if(zr.has(t))return zr.get(t);let e=qh(t);return e!==t&&(zr.set(t,e),Jr.set(e,t)),e}var si=t=>Jr.get(t);function rc(t,e,{blocked:n,upgrade:i,blocking:r,terminated:s}={}){let o=indexedDB.open(t,e),a=Se(o);return i&&o.addEventListener("upgradeneeded",c=>{i(Se(o.result),c.oldVersion,c.newVersion,Se(o.transaction),c)}),n&&o.addEventListener("blocked",c=>n(c.oldVersion,c.newVersion,c)),a.then(c=>{s&&c.addEventListener("close",()=>s()),r&&c.addEventListener("versionchange",l=>r(l.oldVersion,l.newVersion,l))}).catch(()=>{}),a}var $h=["get","getKey","getAll","getAllKeys","count"],zh=["put","add","delete","clear"],Qr=new Map;function ic(t,e){if(!(t instanceof IDBDatabase&&!(e in t)&&typeof e=="string"))return;if(Qr.get(e))return Qr.get(e);let n=e.replace(/FromIndex$/,""),i=e!==n,r=zh.includes(n);if(!(n in(i?IDBIndex:IDBObjectStore).prototype)||!(r||$h.includes(n)))return;let s=async function(o,...a){let c=this.transaction(o,r?"readwrite":"readonly"),l=c.store;return i&&(l=l.index(a.shift())),(await Promise.all([l[n](...a),r&&c.done]))[0]};return Qr.set(e,s),s}nc(t=>({...t,get:(e,n,i)=>ic(e,n)||t.get(e,n,i),has:(e,n)=>!!ic(e,n)||t.has(e,n)}));/**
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
 */var Zr=class{constructor(e){this.container=e}getPlatformInfoString(){return this.container.getProviders().map(n=>{if(Kh(n)){let i=n.getImmediate();return`${i.library}/${i.version}`}else return null}).filter(n=>n).join(" ")}};function Kh(t){let e=t.getComponent();return e?.type==="VERSION"}var es="@firebase/app",sc="0.13.2";/**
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
 */var Oe=new je("@firebase/app"),Yh="@firebase/app-compat",Jh="@firebase/analytics-compat",Qh="@firebase/analytics",Xh="@firebase/app-check-compat",Zh="@firebase/app-check",ed="@firebase/auth",td="@firebase/auth-compat",nd="@firebase/database",id="@firebase/data-connect",rd="@firebase/database-compat",sd="@firebase/functions",od="@firebase/functions-compat",ad="@firebase/installations",cd="@firebase/installations-compat",ld="@firebase/messaging",ud="@firebase/messaging-compat",hd="@firebase/performance",dd="@firebase/performance-compat",fd="@firebase/remote-config",pd="@firebase/remote-config-compat",md="@firebase/storage",_d="@firebase/storage-compat",gd="@firebase/firestore",yd="@firebase/ai",vd="@firebase/firestore-compat",wd="firebase",Ed="11.10.0";/**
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
 */var ts="[DEFAULT]",Id={[es]:"fire-core",[Yh]:"fire-core-compat",[Qh]:"fire-analytics",[Jh]:"fire-analytics-compat",[Zh]:"fire-app-check",[Xh]:"fire-app-check-compat",[ed]:"fire-auth",[td]:"fire-auth-compat",[nd]:"fire-rtdb",[id]:"fire-data-connect",[rd]:"fire-rtdb-compat",[sd]:"fire-fn",[od]:"fire-fn-compat",[ad]:"fire-iid",[cd]:"fire-iid-compat",[ld]:"fire-fcm",[ud]:"fire-fcm-compat",[hd]:"fire-perf",[dd]:"fire-perf-compat",[fd]:"fire-rc",[pd]:"fire-rc-compat",[md]:"fire-gcs",[_d]:"fire-gcs-compat",[gd]:"fire-fst",[vd]:"fire-fst-compat",[yd]:"fire-vertex","fire-js":"fire-js",[wd]:"fire-js-all"};/**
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
 */var oi=new Map,bd=new Map,ns=new Map;function oc(t,e){try{t.container.addComponent(e)}catch(n){Oe.debug(`Component ${e.name} failed to register with FirebaseApp ${t.name}`,n)}}function Ge(t){let e=t.name;if(ns.has(e))return Oe.debug(`There were multiple attempts to register component ${e}.`),!1;ns.set(e,t);for(let n of oi.values())oc(n,t);for(let n of bd.values())oc(n,t);return!0}function sn(t,e){let n=t.container.getProvider("heartbeat").getImmediate({optional:!0});return n&&n.triggerHeartbeat(),t.container.getProvider(e)}function le(t){return t==null?!1:t.settings!==void 0}/**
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
 */var Td={"no-app":"No Firebase App '{$appName}' has been created - call initializeApp() first","bad-app-name":"Illegal App name: '{$appName}'","duplicate-app":"Firebase App named '{$appName}' already exists with different options or config","app-deleted":"Firebase App named '{$appName}' already deleted","server-app-deleted":"Firebase Server App has been deleted","no-options":"Need to provide options, when not being deployed to hosting via source.","invalid-app-argument":"firebase.{$appName}() takes either no argument or a Firebase App instance.","invalid-log-argument":"First argument to `onLog` must be null or a function.","idb-open":"Error thrown when opening IndexedDB. Original error: {$originalErrorMessage}.","idb-get":"Error thrown when reading from IndexedDB. Original error: {$originalErrorMessage}.","idb-set":"Error thrown when writing to IndexedDB. Original error: {$originalErrorMessage}.","idb-delete":"Error thrown when deleting from IndexedDB. Original error: {$originalErrorMessage}.","finalization-registry-not-supported":"FirebaseServerApp deleteOnDeref field defined but the JS runtime does not support FinalizationRegistry.","invalid-server-app-environment":"FirebaseServerApp is not for use in browser environments."},Be=new Pe("app","Firebase",Td);/**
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
 */var is=class{constructor(e,n,i){this._isDeleted=!1,this._options=Object.assign({},e),this._config=Object.assign({},n),this._name=n.name,this._automaticDataCollectionEnabled=n.automaticDataCollectionEnabled,this._container=i,this.container.addComponent(new de("app",()=>this,"PUBLIC"))}get automaticDataCollectionEnabled(){return this.checkDestroyed(),this._automaticDataCollectionEnabled}set automaticDataCollectionEnabled(e){this.checkDestroyed(),this._automaticDataCollectionEnabled=e}get name(){return this.checkDestroyed(),this._name}get options(){return this.checkDestroyed(),this._options}get config(){return this.checkDestroyed(),this._config}get container(){return this._container}get isDeleted(){return this._isDeleted}set isDeleted(e){this._isDeleted=e}checkDestroyed(){if(this.isDeleted)throw Be.create("app-deleted",{appName:this._name})}};/**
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
 */var qe=Ed;function os(t,e={}){let n=t;typeof e!="object"&&(e={name:e});let i=Object.assign({name:ts,automaticDataCollectionEnabled:!0},e),r=i.name;if(typeof r!="string"||!r)throw Be.create("bad-app-name",{appName:String(r)});if(n||(n=qr()),!n)throw Be.create("no-options");let s=oi.get(r);if(s){if(Ce(n,s.options)&&Ce(i,s.config))return s;throw Be.create("duplicate-app",{appName:r})}let o=new nn(r);for(let c of ns.values())o.addComponent(c);let a=new is(n,i,o);return oi.set(r,a),a}function ai(t=ts){let e=oi.get(t);if(!e&&t===ts&&qr())return os();if(!e)throw Be.create("no-app",{appName:t});return e}function ye(t,e,n){var i;let r=(i=Id[t])!==null&&i!==void 0?i:t;n&&(r+=`-${n}`);let s=r.match(/\s|\//),o=e.match(/\s|\//);if(s||o){let a=[`Unable to register library "${r}" with version "${e}":`];s&&a.push(`library name "${r}" contains illegal characters (whitespace or "/")`),s&&o&&a.push("and"),o&&a.push(`version name "${e}" contains illegal characters (whitespace or "/")`),Oe.warn(a.join(" "));return}Ge(new de(`${r}-version`,()=>({library:r,version:e}),"VERSION"))}/**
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
 */var Cd="firebase-heartbeat-database",Sd=1,rn="firebase-heartbeat-store",Xr=null;function uc(){return Xr||(Xr=rc(Cd,Sd,{upgrade:(t,e)=>{switch(e){case 0:try{t.createObjectStore(rn)}catch(n){console.warn(n)}}}}).catch(t=>{throw Be.create("idb-open",{originalErrorMessage:t.message})})),Xr}async function kd(t){try{let n=(await uc()).transaction(rn),i=await n.objectStore(rn).get(hc(t));return await n.done,i}catch(e){if(e instanceof ge)Oe.warn(e.message);else{let n=Be.create("idb-get",{originalErrorMessage:e?.message});Oe.warn(n.message)}}}async function ac(t,e){try{let i=(await uc()).transaction(rn,"readwrite");await i.objectStore(rn).put(e,hc(t)),await i.done}catch(n){if(n instanceof ge)Oe.warn(n.message);else{let i=Be.create("idb-set",{originalErrorMessage:n?.message});Oe.warn(i.message)}}}function hc(t){return`${t.name}!${t.options.appId}`}/**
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
 */var Ad=1024,Rd=30,rs=class{constructor(e){this.container=e,this._heartbeatsCache=null;let n=this.container.getProvider("app").getImmediate();this._storage=new ss(n),this._heartbeatsCachePromise=this._storage.read().then(i=>(this._heartbeatsCache=i,i))}async triggerHeartbeat(){var e,n;try{let r=this.container.getProvider("platform-logger").getImmediate().getPlatformInfoString(),s=cc();if(((e=this._heartbeatsCache)===null||e===void 0?void 0:e.heartbeats)==null&&(this._heartbeatsCache=await this._heartbeatsCachePromise,((n=this._heartbeatsCache)===null||n===void 0?void 0:n.heartbeats)==null)||this._heartbeatsCache.lastSentHeartbeatDate===s||this._heartbeatsCache.heartbeats.some(o=>o.date===s))return;if(this._heartbeatsCache.heartbeats.push({date:s,agent:r}),this._heartbeatsCache.heartbeats.length>Rd){let o=Pd(this._heartbeatsCache.heartbeats);this._heartbeatsCache.heartbeats.splice(o,1)}return this._storage.overwrite(this._heartbeatsCache)}catch(i){Oe.warn(i)}}async getHeartbeatsHeader(){var e;try{if(this._heartbeatsCache===null&&await this._heartbeatsCachePromise,((e=this._heartbeatsCache)===null||e===void 0?void 0:e.heartbeats)==null||this._heartbeatsCache.heartbeats.length===0)return"";let n=cc(),{heartbeatsToSend:i,unsentEntries:r}=Nd(this._heartbeatsCache.heartbeats),s=Xt(JSON.stringify({version:2,heartbeats:i}));return this._heartbeatsCache.lastSentHeartbeatDate=n,r.length>0?(this._heartbeatsCache.heartbeats=r,await this._storage.overwrite(this._heartbeatsCache)):(this._heartbeatsCache.heartbeats=[],this._storage.overwrite(this._heartbeatsCache)),s}catch(n){return Oe.warn(n),""}}};function cc(){return new Date().toISOString().substring(0,10)}function Nd(t,e=Ad){let n=[],i=t.slice();for(let r of t){let s=n.find(o=>o.agent===r.agent);if(s){if(s.dates.push(r.date),lc(n)>e){s.dates.pop();break}}else if(n.push({agent:r.agent,dates:[r.date]}),lc(n)>e){n.pop();break}i=i.slice(1)}return{heartbeatsToSend:n,unsentEntries:i}}var ss=class{constructor(e){this.app=e,this._canUseIndexedDBPromise=this.runIndexedDBEnvironmentCheck()}async runIndexedDBEnvironmentCheck(){return qa()?$a().then(()=>!0).catch(()=>!1):!1}async read(){if(await this._canUseIndexedDBPromise){let n=await kd(this.app);return n?.heartbeats?n:{heartbeats:[]}}else return{heartbeats:[]}}async overwrite(e){var n;if(await this._canUseIndexedDBPromise){let r=await this.read();return ac(this.app,{lastSentHeartbeatDate:(n=e.lastSentHeartbeatDate)!==null&&n!==void 0?n:r.lastSentHeartbeatDate,heartbeats:e.heartbeats})}else return}async add(e){var n;if(await this._canUseIndexedDBPromise){let r=await this.read();return ac(this.app,{lastSentHeartbeatDate:(n=e.lastSentHeartbeatDate)!==null&&n!==void 0?n:r.lastSentHeartbeatDate,heartbeats:[...r.heartbeats,...e.heartbeats]})}else return}};function lc(t){return Xt(JSON.stringify({version:2,heartbeats:t})).length}function Pd(t){if(t.length===0)return-1;let e=0,n=t[0].date;for(let i=1;i<t.length;i++)t[i].date<n&&(n=t[i].date,e=i);return e}/**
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
 */function Od(t){Ge(new de("platform-logger",e=>new Zr(e),"PRIVATE")),Ge(new de("heartbeat",e=>new rs(e),"PRIVATE")),ye(es,sc,t),ye(es,sc,"esm2017"),ye("fire-js","")}Od("");var Dd="firebase",Ld="11.10.0";/**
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
 */ye(Dd,Ld,"app");function ci(t,e){var n={};for(var i in t)Object.prototype.hasOwnProperty.call(t,i)&&e.indexOf(i)<0&&(n[i]=t[i]);if(t!=null&&typeof Object.getOwnPropertySymbols=="function")for(var r=0,i=Object.getOwnPropertySymbols(t);r<i.length;r++)e.indexOf(i[r])<0&&Object.prototype.propertyIsEnumerable.call(t,i[r])&&(n[i[r]]=t[i[r]]);return n}/**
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
 */function Nc(){return{"dependent-sdk-initialized-before-auth":"Another Firebase SDK was initialized and is trying to use Auth before Auth is initialized. Please be sure to call `initializeAuth` or `getAuth` before starting any other Firebase SDK."}}var Pc=Nc,Oc=new Pe("auth","Firebase",Nc());/**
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
 */var mi=new je("@firebase/auth");function xd(t,...e){mi.logLevel<=M.WARN&&mi.warn(`Auth (${qe}): ${t}`,...e)}function ui(t,...e){mi.logLevel<=M.ERROR&&mi.error(`Auth (${qe}): ${t}`,...e)}/**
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
 */function fe(t,...e){throw Ps(t,...e)}function ve(t,...e){return Ps(t,...e)}function Ns(t,e,n){let i=Object.assign(Object.assign({},Pc()),{[e]:n});return new Pe("auth","Firebase",i).create(e,{appName:t.name})}function ot(t){return Ns(t,"operation-not-supported-in-this-environment","Operations that alter the current user are not supported in conjunction with FirebaseServerApp")}function Md(t,e,n){let i=n;if(!(e instanceof i))throw i.name!==e.constructor.name&&fe(t,"argument-error"),Ns(t,"argument-error",`Type of ${e.constructor.name} does not match expected instance.Did you pass a reference from a different Auth SDK?`)}function Ps(t,...e){if(typeof t!="string"){let n=e[0],i=[...e.slice(1)];return i[0]&&(i[0].appName=t.name),t._errorFactory.create(n,...i)}return Oc.create(t,...e)}function I(t,e,...n){if(!t)throw Ps(e,...n)}function ke(t){let e="INTERNAL ASSERTION FAILED: "+t;throw ui(e),new Error(e)}function Le(t,e){t||ke(e)}/**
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
 */function ds(){var t;return typeof self<"u"&&((t=self.location)===null||t===void 0?void 0:t.href)||""}function Fd(){return dc()==="http:"||dc()==="https:"}function dc(){var t;return typeof self<"u"&&((t=self.location)===null||t===void 0?void 0:t.protocol)||null}/**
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
 */function Ud(){return typeof navigator<"u"&&navigator&&"onLine"in navigator&&typeof navigator.onLine=="boolean"&&(Fd()||Ba()||"connection"in navigator)?navigator.onLine:!0}function Wd(){if(typeof navigator>"u")return null;let t=navigator;return t.languages&&t.languages[0]||t.language||null}/**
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
 */var at=class{constructor(e,n){this.shortDelay=e,this.longDelay=n,Le(n>e,"Short delay should be less than long delay!"),this.isMobile=Zt()||ii()}get(){return Ud()?this.isMobile?this.longDelay:this.shortDelay:Math.min(5e3,this.shortDelay)}};/**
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
 */function Os(t,e){Le(t.emulator,"Emulator should always be set here");let{url:n}=t.emulator;return e?`${n}${e.startsWith("/")?e.slice(1):e}`:n}/**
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
 */var _i=class{static initialize(e,n,i){this.fetchImpl=e,n&&(this.headersImpl=n),i&&(this.responseImpl=i)}static fetch(){if(this.fetchImpl)return this.fetchImpl;if(typeof self<"u"&&"fetch"in self)return self.fetch;if(typeof globalThis<"u"&&globalThis.fetch)return globalThis.fetch;if(typeof fetch<"u")return fetch;ke("Could not find fetch implementation, make sure you call FetchProvider.initialize() with an appropriate polyfill")}static headers(){if(this.headersImpl)return this.headersImpl;if(typeof self<"u"&&"Headers"in self)return self.Headers;if(typeof globalThis<"u"&&globalThis.Headers)return globalThis.Headers;if(typeof Headers<"u")return Headers;ke("Could not find Headers implementation, make sure you call FetchProvider.initialize() with an appropriate polyfill")}static response(){if(this.responseImpl)return this.responseImpl;if(typeof self<"u"&&"Response"in self)return self.Response;if(typeof globalThis<"u"&&globalThis.Response)return globalThis.Response;if(typeof Response<"u")return Response;ke("Could not find Response implementation, make sure you call FetchProvider.initialize() with an appropriate polyfill")}};/**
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
 */var Vd={CREDENTIAL_MISMATCH:"custom-token-mismatch",MISSING_CUSTOM_TOKEN:"internal-error",INVALID_IDENTIFIER:"invalid-email",MISSING_CONTINUE_URI:"internal-error",INVALID_PASSWORD:"wrong-password",MISSING_PASSWORD:"missing-password",INVALID_LOGIN_CREDENTIALS:"invalid-credential",EMAIL_EXISTS:"email-already-in-use",PASSWORD_LOGIN_DISABLED:"operation-not-allowed",INVALID_IDP_RESPONSE:"invalid-credential",INVALID_PENDING_TOKEN:"invalid-credential",FEDERATED_USER_ID_ALREADY_LINKED:"credential-already-in-use",MISSING_REQ_TYPE:"internal-error",EMAIL_NOT_FOUND:"user-not-found",RESET_PASSWORD_EXCEED_LIMIT:"too-many-requests",EXPIRED_OOB_CODE:"expired-action-code",INVALID_OOB_CODE:"invalid-action-code",MISSING_OOB_CODE:"internal-error",CREDENTIAL_TOO_OLD_LOGIN_AGAIN:"requires-recent-login",INVALID_ID_TOKEN:"invalid-user-token",TOKEN_EXPIRED:"user-token-expired",USER_NOT_FOUND:"user-token-expired",TOO_MANY_ATTEMPTS_TRY_LATER:"too-many-requests",PASSWORD_DOES_NOT_MEET_REQUIREMENTS:"password-does-not-meet-requirements",INVALID_CODE:"invalid-verification-code",INVALID_SESSION_INFO:"invalid-verification-id",INVALID_TEMPORARY_PROOF:"invalid-credential",MISSING_SESSION_INFO:"missing-verification-id",SESSION_EXPIRED:"code-expired",MISSING_ANDROID_PACKAGE_NAME:"missing-android-pkg-name",UNAUTHORIZED_DOMAIN:"unauthorized-continue-uri",INVALID_OAUTH_CLIENT_ID:"invalid-oauth-client-id",ADMIN_ONLY_OPERATION:"admin-restricted-operation",INVALID_MFA_PENDING_CREDENTIAL:"invalid-multi-factor-session",MFA_ENROLLMENT_NOT_FOUND:"multi-factor-info-not-found",MISSING_MFA_ENROLLMENT_ID:"missing-multi-factor-info",MISSING_MFA_PENDING_CREDENTIAL:"missing-multi-factor-session",SECOND_FACTOR_EXISTS:"second-factor-already-in-use",SECOND_FACTOR_LIMIT_EXCEEDED:"maximum-second-factor-count-exceeded",BLOCKING_FUNCTION_ERROR_RESPONSE:"internal-error",RECAPTCHA_NOT_ENABLED:"recaptcha-not-enabled",MISSING_RECAPTCHA_TOKEN:"missing-recaptcha-token",INVALID_RECAPTCHA_TOKEN:"invalid-recaptcha-token",INVALID_RECAPTCHA_ACTION:"invalid-recaptcha-action",MISSING_CLIENT_TYPE:"missing-client-type",MISSING_RECAPTCHA_VERSION:"missing-recaptcha-version",INVALID_RECAPTCHA_VERSION:"invalid-recaptcha-version",INVALID_REQ_TYPE:"invalid-req-type"};/**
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
 */var Hd=["/v1/accounts:signInWithCustomToken","/v1/accounts:signInWithEmailLink","/v1/accounts:signInWithIdp","/v1/accounts:signInWithPassword","/v1/accounts:signInWithPhoneNumber","/v1/token"],jd=new at(3e4,6e4);function K(t,e){return t.tenantId&&!e.tenantId?Object.assign(Object.assign({},e),{tenantId:t.tenantId}):e}async function te(t,e,n,i,r={}){return Dc(t,r,async()=>{let s={},o={};i&&(e==="GET"?o=i:s={body:JSON.stringify(i)});let a=He(Object.assign({key:t.config.apiKey},o)).slice(1),c=await t._getAdditionalHeaders();c["Content-Type"]="application/json",t.languageCode&&(c["X-Firebase-Locale"]=t.languageCode);let l=Object.assign({method:e,headers:c},s);return ja()||(l.referrerPolicy="no-referrer"),t.emulatorConfig&&We(t.emulatorConfig.host)&&(l.credentials="include"),_i.fetch()(await Lc(t,t.config.apiHost,n,a),l)})}async function Dc(t,e,n){t._canInitEmulator=!1;let i=Object.assign(Object.assign({},Vd),e);try{let r=new fs(t),s=await Promise.race([n(),r.promise]);r.clearNetworkTimeout();let o=await s.json();if("needConfirmation"in o)throw an(t,"account-exists-with-different-credential",o);if(s.ok&&!("errorMessage"in o))return o;{let a=s.ok?o.errorMessage:o.error.message,[c,l]=a.split(" : ");if(c==="FEDERATED_USER_ID_ALREADY_LINKED")throw an(t,"credential-already-in-use",o);if(c==="EMAIL_EXISTS")throw an(t,"email-already-in-use",o);if(c==="USER_DISABLED")throw an(t,"user-disabled",o);let u=i[c]||c.toLowerCase().replace(/[_\s]+/g,"-");if(l)throw Ns(t,u,l);fe(t,u)}}catch(r){if(r instanceof ge)throw r;fe(t,"network-request-failed",{message:String(r)})}}async function ft(t,e,n,i,r={}){let s=await te(t,e,n,i,r);return"mfaPendingCredential"in s&&fe(t,"multi-factor-auth-required",{_serverResponse:s}),s}async function Lc(t,e,n,i){let r=`${e}${n}?${i}`,s=t,o=s.config.emulator?Os(t.config,r):`${t.config.apiScheme}://${r}`;return Hd.includes(n)&&(await s._persistenceManagerAvailable,s._getPersistenceType()==="COOKIE")?s._getPersistence()._getFinalTarget(o).toString():o}function Bd(t){switch(t){case"ENFORCE":return"ENFORCE";case"AUDIT":return"AUDIT";case"OFF":return"OFF";default:return"ENFORCEMENT_STATE_UNSPECIFIED"}}var fs=class{clearNetworkTimeout(){clearTimeout(this.timer)}constructor(e){this.auth=e,this.timer=null,this.promise=new Promise((n,i)=>{this.timer=setTimeout(()=>i(ve(this.auth,"network-request-failed")),jd.get())})}};function an(t,e,n){let i={appName:t.name};n.email&&(i.email=n.email),n.phoneNumber&&(i.phoneNumber=n.phoneNumber);let r=ve(t,e,i);return r.customData._tokenResponse=n,r}/**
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
 */function fc(t){return t!==void 0&&t.enterprise!==void 0}var gi=class{constructor(e){if(this.siteKey="",this.recaptchaEnforcementState=[],e.recaptchaKey===void 0)throw new Error("recaptchaKey undefined");this.siteKey=e.recaptchaKey.split("/")[3],this.recaptchaEnforcementState=e.recaptchaEnforcementState}getProviderEnforcementState(e){if(!this.recaptchaEnforcementState||this.recaptchaEnforcementState.length===0)return null;for(let n of this.recaptchaEnforcementState)if(n.provider&&n.provider===e)return Bd(n.enforcementState);return null}isProviderEnabled(e){return this.getProviderEnforcementState(e)==="ENFORCE"||this.getProviderEnforcementState(e)==="AUDIT"}isAnyProviderEnabled(){return this.isProviderEnabled("EMAIL_PASSWORD_PROVIDER")||this.isProviderEnabled("PHONE_PROVIDER")}};/**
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
 */async function xc(t,e){return te(t,"GET","/v2/recaptchaConfig",K(t,e))}/**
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
 */async function Gd(t,e){return te(t,"POST","/v1/accounts:delete",e)}async function yi(t,e){return te(t,"POST","/v1/accounts:lookup",e)}/**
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
 */async function Mc(t,e=!1){let n=q(t),i=await n.getIdToken(e),r=Ds(i);I(r&&r.exp&&r.auth_time&&r.iat,n.auth,"internal-error");let s=typeof r.firebase=="object"?r.firebase:void 0,o=s?.sign_in_provider;return{claims:r,token:i,authTime:cn(as(r.auth_time)),issuedAtTime:cn(as(r.iat)),expirationTime:cn(as(r.exp)),signInProvider:o||null,signInSecondFactor:s?.sign_in_second_factor||null}}function as(t){return Number(t)*1e3}function Ds(t){let[e,n,i]=t.split(".");if(e===void 0||n===void 0||i===void 0)return ui("JWT malformed, contained fewer than 3 sections"),null;try{let r=St(n);return r?JSON.parse(r):(ui("Failed to decode base64 JWT payload"),null)}catch(r){return ui("Caught error parsing JWT payload as JSON",r?.toString()),null}}function pc(t){let e=Ds(t);return I(e,"internal-error"),I(typeof e.exp<"u","internal-error"),I(typeof e.iat<"u","internal-error"),Number(e.exp)-Number(e.iat)}/**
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
 */async function dn(t,e,n=!1){if(n)return e;try{return await e}catch(i){throw i instanceof ge&&qd(i)&&t.auth.currentUser===t&&await t.auth.signOut(),i}}function qd({code:t}){return t==="auth/user-disabled"||t==="auth/user-token-expired"}/**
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
 */var ps=class{constructor(e){this.user=e,this.isRunning=!1,this.timerId=null,this.errorBackoff=3e4}_start(){this.isRunning||(this.isRunning=!0,this.schedule())}_stop(){this.isRunning&&(this.isRunning=!1,this.timerId!==null&&clearTimeout(this.timerId))}getInterval(e){var n;if(e){let i=this.errorBackoff;return this.errorBackoff=Math.min(this.errorBackoff*2,96e4),i}else{this.errorBackoff=3e4;let r=((n=this.user.stsTokenManager.expirationTime)!==null&&n!==void 0?n:0)-Date.now()-3e5;return Math.max(0,r)}}schedule(e=!1){if(!this.isRunning)return;let n=this.getInterval(e);this.timerId=setTimeout(async()=>{await this.iteration()},n)}async iteration(){try{await this.user.getIdToken(!0)}catch(e){e?.code==="auth/network-request-failed"&&this.schedule(!0);return}this.schedule()}};/**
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
 */async function vi(t){var e;let n=t.auth,i=await t.getIdToken(),r=await dn(t,yi(n,{idToken:i}));I(r?.users.length,n,"internal-error");let s=r.users[0];t._notifyReloadListener(s);let o=!((e=s.providerUserInfo)===null||e===void 0)&&e.length?Uc(s.providerUserInfo):[],a=$d(t.providerData,o),c=t.isAnonymous,l=!(t.email&&s.passwordHash)&&!a?.length,u=c?l:!1,h={uid:s.localId,displayName:s.displayName||null,photoURL:s.photoUrl||null,email:s.email||null,emailVerified:s.emailVerified||!1,phoneNumber:s.phoneNumber||null,tenantId:s.tenantId||null,providerData:a,metadata:new fn(s.createdAt,s.lastLoginAt),isAnonymous:u};Object.assign(t,h)}async function Fc(t){let e=q(t);await vi(e),await e.auth._persistUserIfCurrent(e),e.auth._notifyListenersIfCurrent(e)}function $d(t,e){return[...t.filter(i=>!e.some(r=>r.providerId===i.providerId)),...e]}function Uc(t){return t.map(e=>{var{providerId:n}=e,i=ci(e,["providerId"]);return{providerId:n,uid:i.rawId||"",displayName:i.displayName||null,email:i.email||null,phoneNumber:i.phoneNumber||null,photoURL:i.photoUrl||null}})}/**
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
 */async function zd(t,e){let n=await Dc(t,{},async()=>{let i=He({grant_type:"refresh_token",refresh_token:e}).slice(1),{tokenApiHost:r,apiKey:s}=t.config,o=await Lc(t,r,"/v1/token",`key=${s}`),a=await t._getAdditionalHeaders();a["Content-Type"]="application/x-www-form-urlencoded";let c={method:"POST",headers:a,body:i};return t.emulatorConfig&&We(t.emulatorConfig.host)&&(c.credentials="include"),_i.fetch()(o,c)});return{accessToken:n.access_token,expiresIn:n.expires_in,refreshToken:n.refresh_token}}async function Kd(t,e){return te(t,"POST","/v2/accounts:revokeToken",K(t,e))}/**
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
 */var ln=class t{constructor(){this.refreshToken=null,this.accessToken=null,this.expirationTime=null}get isExpired(){return!this.expirationTime||Date.now()>this.expirationTime-3e4}updateFromServerResponse(e){I(e.idToken,"internal-error"),I(typeof e.idToken<"u","internal-error"),I(typeof e.refreshToken<"u","internal-error");let n="expiresIn"in e&&typeof e.expiresIn<"u"?Number(e.expiresIn):pc(e.idToken);this.updateTokensAndExpiration(e.idToken,e.refreshToken,n)}updateFromIdToken(e){I(e.length!==0,"internal-error");let n=pc(e);this.updateTokensAndExpiration(e,null,n)}async getToken(e,n=!1){return!n&&this.accessToken&&!this.isExpired?this.accessToken:(I(this.refreshToken,e,"user-token-expired"),this.refreshToken?(await this.refresh(e,this.refreshToken),this.accessToken):null)}clearRefreshToken(){this.refreshToken=null}async refresh(e,n){let{accessToken:i,refreshToken:r,expiresIn:s}=await zd(e,n);this.updateTokensAndExpiration(i,r,Number(s))}updateTokensAndExpiration(e,n,i){this.refreshToken=n||null,this.accessToken=e||null,this.expirationTime=Date.now()+i*1e3}static fromJSON(e,n){let{refreshToken:i,accessToken:r,expirationTime:s}=n,o=new t;return i&&(I(typeof i=="string","internal-error",{appName:e}),o.refreshToken=i),r&&(I(typeof r=="string","internal-error",{appName:e}),o.accessToken=r),s&&(I(typeof s=="number","internal-error",{appName:e}),o.expirationTime=s),o}toJSON(){return{refreshToken:this.refreshToken,accessToken:this.accessToken,expirationTime:this.expirationTime}}_assign(e){this.accessToken=e.accessToken,this.refreshToken=e.refreshToken,this.expirationTime=e.expirationTime}_clone(){return Object.assign(new t,this.toJSON())}_performRefresh(){return ke("not implemented")}};/**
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
 */function $e(t,e){I(typeof t=="string"||typeof t>"u","internal-error",{appName:e})}var ze=class t{constructor(e){var{uid:n,auth:i,stsTokenManager:r}=e,s=ci(e,["uid","auth","stsTokenManager"]);this.providerId="firebase",this.proactiveRefresh=new ps(this),this.reloadUserInfo=null,this.reloadListener=null,this.uid=n,this.auth=i,this.stsTokenManager=r,this.accessToken=r.accessToken,this.displayName=s.displayName||null,this.email=s.email||null,this.emailVerified=s.emailVerified||!1,this.phoneNumber=s.phoneNumber||null,this.photoURL=s.photoURL||null,this.isAnonymous=s.isAnonymous||!1,this.tenantId=s.tenantId||null,this.providerData=s.providerData?[...s.providerData]:[],this.metadata=new fn(s.createdAt||void 0,s.lastLoginAt||void 0)}async getIdToken(e){let n=await dn(this,this.stsTokenManager.getToken(this.auth,e));return I(n,this.auth,"internal-error"),this.accessToken!==n&&(this.accessToken=n,await this.auth._persistUserIfCurrent(this),this.auth._notifyListenersIfCurrent(this)),n}getIdTokenResult(e){return Mc(this,e)}reload(){return Fc(this)}_assign(e){this!==e&&(I(this.uid===e.uid,this.auth,"internal-error"),this.displayName=e.displayName,this.photoURL=e.photoURL,this.email=e.email,this.emailVerified=e.emailVerified,this.phoneNumber=e.phoneNumber,this.isAnonymous=e.isAnonymous,this.tenantId=e.tenantId,this.providerData=e.providerData.map(n=>Object.assign({},n)),this.metadata._copy(e.metadata),this.stsTokenManager._assign(e.stsTokenManager))}_clone(e){let n=new t(Object.assign(Object.assign({},this),{auth:e,stsTokenManager:this.stsTokenManager._clone()}));return n.metadata._copy(this.metadata),n}_onReload(e){I(!this.reloadListener,this.auth,"internal-error"),this.reloadListener=e,this.reloadUserInfo&&(this._notifyReloadListener(this.reloadUserInfo),this.reloadUserInfo=null)}_notifyReloadListener(e){this.reloadListener?this.reloadListener(e):this.reloadUserInfo=e}_startProactiveRefresh(){this.proactiveRefresh._start()}_stopProactiveRefresh(){this.proactiveRefresh._stop()}async _updateTokensIfNecessary(e,n=!1){let i=!1;e.idToken&&e.idToken!==this.stsTokenManager.accessToken&&(this.stsTokenManager.updateFromServerResponse(e),i=!0),n&&await vi(this),await this.auth._persistUserIfCurrent(this),i&&this.auth._notifyListenersIfCurrent(this)}async delete(){if(le(this.auth.app))return Promise.reject(ot(this.auth));let e=await this.getIdToken();return await dn(this,Gd(this.auth,{idToken:e})),this.stsTokenManager.clearRefreshToken(),this.auth.signOut()}toJSON(){return Object.assign(Object.assign({uid:this.uid,email:this.email||void 0,emailVerified:this.emailVerified,displayName:this.displayName||void 0,isAnonymous:this.isAnonymous,photoURL:this.photoURL||void 0,phoneNumber:this.phoneNumber||void 0,tenantId:this.tenantId||void 0,providerData:this.providerData.map(e=>Object.assign({},e)),stsTokenManager:this.stsTokenManager.toJSON(),_redirectEventId:this._redirectEventId},this.metadata.toJSON()),{apiKey:this.auth.config.apiKey,appName:this.auth.name})}get refreshToken(){return this.stsTokenManager.refreshToken||""}static _fromJSON(e,n){var i,r,s,o,a,c,l,u;let h=(i=n.displayName)!==null&&i!==void 0?i:void 0,d=(r=n.email)!==null&&r!==void 0?r:void 0,f=(s=n.phoneNumber)!==null&&s!==void 0?s:void 0,m=(o=n.photoURL)!==null&&o!==void 0?o:void 0,p=(a=n.tenantId)!==null&&a!==void 0?a:void 0,y=(c=n._redirectEventId)!==null&&c!==void 0?c:void 0,b=(l=n.createdAt)!==null&&l!==void 0?l:void 0,v=(u=n.lastLoginAt)!==null&&u!==void 0?u:void 0,{uid:w,emailVerified:g,isAnonymous:T,providerData:k,stsTokenManager:x}=n;I(w&&x,e,"internal-error");let S=ln.fromJSON(this.name,x);I(typeof w=="string",e,"internal-error"),$e(h,e.name),$e(d,e.name),I(typeof g=="boolean",e,"internal-error"),I(typeof T=="boolean",e,"internal-error"),$e(f,e.name),$e(m,e.name),$e(p,e.name),$e(y,e.name),$e(b,e.name),$e(v,e.name);let G=new t({uid:w,auth:e,email:d,emailVerified:g,displayName:h,isAnonymous:T,photoURL:m,phoneNumber:f,tenantId:p,stsTokenManager:S,createdAt:b,lastLoginAt:v});return k&&Array.isArray(k)&&(G.providerData=k.map(Ue=>Object.assign({},Ue))),y&&(G._redirectEventId=y),G}static async _fromIdTokenResponse(e,n,i=!1){let r=new ln;r.updateFromServerResponse(n);let s=new t({uid:n.localId,auth:e,stsTokenManager:r,isAnonymous:i});return await vi(s),s}static async _fromGetAccountInfoResponse(e,n,i){let r=n.users[0];I(r.localId!==void 0,"internal-error");let s=r.providerUserInfo!==void 0?Uc(r.providerUserInfo):[],o=!(r.email&&r.passwordHash)&&!s?.length,a=new ln;a.updateFromIdToken(i);let c=new t({uid:r.localId,auth:e,stsTokenManager:a,isAnonymous:o}),l={uid:r.localId,displayName:r.displayName||null,photoURL:r.photoUrl||null,email:r.email||null,emailVerified:r.emailVerified||!1,phoneNumber:r.phoneNumber||null,tenantId:r.tenantId||null,providerData:s,metadata:new fn(r.createdAt,r.lastLoginAt),isAnonymous:!(r.email&&r.passwordHash)&&!s?.length};return Object.assign(c,l),c}};/**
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
 */var mc=new Map;function De(t){Le(t instanceof Function,"Expected a class definition");let e=mc.get(t);return e?(Le(e instanceof t,"Instance stored in cache mismatched with class"),e):(e=new t,mc.set(t,e),e)}/**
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
 */var wi=class{constructor(){this.type="NONE",this.storage={}}async _isAvailable(){return!0}async _set(e,n){this.storage[e]=n}async _get(e){let n=this.storage[e];return n===void 0?null:n}async _remove(e){delete this.storage[e]}_addListener(e,n){}_removeListener(e,n){}};wi.type="NONE";var ms=wi;/**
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
 */function hi(t,e,n){return`firebase:${t}:${e}:${n}`}var Ei=class t{constructor(e,n,i){this.persistence=e,this.auth=n,this.userKey=i;let{config:r,name:s}=this.auth;this.fullUserKey=hi(this.userKey,r.apiKey,s),this.fullPersistenceKey=hi("persistence",r.apiKey,s),this.boundEventHandler=n._onStorageEvent.bind(n),this.persistence._addListener(this.fullUserKey,this.boundEventHandler)}setCurrentUser(e){return this.persistence._set(this.fullUserKey,e.toJSON())}async getCurrentUser(){let e=await this.persistence._get(this.fullUserKey);if(!e)return null;if(typeof e=="string"){let n=await yi(this.auth,{idToken:e}).catch(()=>{});return n?ze._fromGetAccountInfoResponse(this.auth,n,e):null}return ze._fromJSON(this.auth,e)}removeCurrentUser(){return this.persistence._remove(this.fullUserKey)}savePersistenceForRedirect(){return this.persistence._set(this.fullPersistenceKey,this.persistence.type)}async setPersistence(e){if(this.persistence===e)return;let n=await this.getCurrentUser();if(await this.removeCurrentUser(),this.persistence=e,n)return this.setCurrentUser(n)}delete(){this.persistence._removeListener(this.fullUserKey,this.boundEventHandler)}static async create(e,n,i="authUser"){if(!n.length)return new t(De(ms),e,i);let r=(await Promise.all(n.map(async l=>{if(await l._isAvailable())return l}))).filter(l=>l),s=r[0]||De(ms),o=hi(i,e.config.apiKey,e.name),a=null;for(let l of n)try{let u=await l._get(o);if(u){let h;if(typeof u=="string"){let d=await yi(e,{idToken:u}).catch(()=>{});if(!d)break;h=await ze._fromGetAccountInfoResponse(e,d,u)}else h=ze._fromJSON(e,u);l!==s&&(a=h),s=l;break}}catch{}let c=r.filter(l=>l._shouldAllowMigration);return!s._shouldAllowMigration||!c.length?new t(s,e,i):(s=c[0],a&&await s._set(o,a.toJSON()),await Promise.all(n.map(async l=>{if(l!==s)try{await l._remove(o)}catch{}})),new t(s,e,i))}};/**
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
 */function _c(t){let e=t.toLowerCase();if(e.includes("opera/")||e.includes("opr/")||e.includes("opios/"))return"Opera";if(jc(e))return"IEMobile";if(e.includes("msie")||e.includes("trident/"))return"IE";if(e.includes("edge/"))return"Edge";if(Wc(e))return"Firefox";if(e.includes("silk/"))return"Silk";if(Gc(e))return"Blackberry";if(qc(e))return"Webos";if(Vc(e))return"Safari";if((e.includes("chrome/")||Hc(e))&&!e.includes("edge/"))return"Chrome";if(Bc(e))return"Android";{let n=/([a-zA-Z\d\.]+)\/[a-zA-Z\d\.]*$/,i=t.match(n);if(i?.length===2)return i[1]}return"Other"}function Wc(t=ee()){return/firefox\//i.test(t)}function Vc(t=ee()){let e=t.toLowerCase();return e.includes("safari/")&&!e.includes("chrome/")&&!e.includes("crios/")&&!e.includes("android")}function Hc(t=ee()){return/crios\//i.test(t)}function jc(t=ee()){return/iemobile/i.test(t)}function Bc(t=ee()){return/android/i.test(t)}function Gc(t=ee()){return/blackberry/i.test(t)}function qc(t=ee()){return/webos/i.test(t)}function Ls(t=ee()){return/iphone|ipad|ipod/i.test(t)||/macintosh/i.test(t)&&/mobile/i.test(t)}function Yd(t=ee()){var e;return Ls(t)&&!!(!((e=window.navigator)===null||e===void 0)&&e.standalone)}function Jd(){return Ga()&&document.documentMode===10}function $c(t=ee()){return Ls(t)||Bc(t)||qc(t)||Gc(t)||/windows phone/i.test(t)||jc(t)}/**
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
 */function zc(t,e=[]){let n;switch(t){case"Browser":n=_c(ee());break;case"Worker":n=`${_c(ee())}-${t}`;break;default:n=t}let i=e.length?e.join(","):"FirebaseCore-web";return`${n}/JsCore/${qe}/${i}`}/**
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
 */var _s=class{constructor(e){this.auth=e,this.queue=[]}pushCallback(e,n){let i=s=>new Promise((o,a)=>{try{let c=e(s);o(c)}catch(c){a(c)}});i.onAbort=n,this.queue.push(i);let r=this.queue.length-1;return()=>{this.queue[r]=()=>Promise.resolve()}}async runMiddleware(e){if(this.auth.currentUser===e)return;let n=[];try{for(let i of this.queue)await i(e),i.onAbort&&n.push(i.onAbort)}catch(i){n.reverse();for(let r of n)try{r()}catch{}throw this.auth._errorFactory.create("login-blocked",{originalMessage:i?.message})}}};/**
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
 */async function Qd(t,e={}){return te(t,"GET","/v2/passwordPolicy",K(t,e))}/**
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
 */var Xd=6,gs=class{constructor(e){var n,i,r,s;let o=e.customStrengthOptions;this.customStrengthOptions={},this.customStrengthOptions.minPasswordLength=(n=o.minPasswordLength)!==null&&n!==void 0?n:Xd,o.maxPasswordLength&&(this.customStrengthOptions.maxPasswordLength=o.maxPasswordLength),o.containsLowercaseCharacter!==void 0&&(this.customStrengthOptions.containsLowercaseLetter=o.containsLowercaseCharacter),o.containsUppercaseCharacter!==void 0&&(this.customStrengthOptions.containsUppercaseLetter=o.containsUppercaseCharacter),o.containsNumericCharacter!==void 0&&(this.customStrengthOptions.containsNumericCharacter=o.containsNumericCharacter),o.containsNonAlphanumericCharacter!==void 0&&(this.customStrengthOptions.containsNonAlphanumericCharacter=o.containsNonAlphanumericCharacter),this.enforcementState=e.enforcementState,this.enforcementState==="ENFORCEMENT_STATE_UNSPECIFIED"&&(this.enforcementState="OFF"),this.allowedNonAlphanumericCharacters=(r=(i=e.allowedNonAlphanumericCharacters)===null||i===void 0?void 0:i.join(""))!==null&&r!==void 0?r:"",this.forceUpgradeOnSignin=(s=e.forceUpgradeOnSignin)!==null&&s!==void 0?s:!1,this.schemaVersion=e.schemaVersion}validatePassword(e){var n,i,r,s,o,a;let c={isValid:!0,passwordPolicy:this};return this.validatePasswordLengthOptions(e,c),this.validatePasswordCharacterOptions(e,c),c.isValid&&(c.isValid=(n=c.meetsMinPasswordLength)!==null&&n!==void 0?n:!0),c.isValid&&(c.isValid=(i=c.meetsMaxPasswordLength)!==null&&i!==void 0?i:!0),c.isValid&&(c.isValid=(r=c.containsLowercaseLetter)!==null&&r!==void 0?r:!0),c.isValid&&(c.isValid=(s=c.containsUppercaseLetter)!==null&&s!==void 0?s:!0),c.isValid&&(c.isValid=(o=c.containsNumericCharacter)!==null&&o!==void 0?o:!0),c.isValid&&(c.isValid=(a=c.containsNonAlphanumericCharacter)!==null&&a!==void 0?a:!0),c}validatePasswordLengthOptions(e,n){let i=this.customStrengthOptions.minPasswordLength,r=this.customStrengthOptions.maxPasswordLength;i&&(n.meetsMinPasswordLength=e.length>=i),r&&(n.meetsMaxPasswordLength=e.length<=r)}validatePasswordCharacterOptions(e,n){this.updatePasswordCharacterOptionsStatuses(n,!1,!1,!1,!1);let i;for(let r=0;r<e.length;r++)i=e.charAt(r),this.updatePasswordCharacterOptionsStatuses(n,i>="a"&&i<="z",i>="A"&&i<="Z",i>="0"&&i<="9",this.allowedNonAlphanumericCharacters.includes(i))}updatePasswordCharacterOptionsStatuses(e,n,i,r,s){this.customStrengthOptions.containsLowercaseLetter&&(e.containsLowercaseLetter||(e.containsLowercaseLetter=n)),this.customStrengthOptions.containsUppercaseLetter&&(e.containsUppercaseLetter||(e.containsUppercaseLetter=i)),this.customStrengthOptions.containsNumericCharacter&&(e.containsNumericCharacter||(e.containsNumericCharacter=r)),this.customStrengthOptions.containsNonAlphanumericCharacter&&(e.containsNonAlphanumericCharacter||(e.containsNonAlphanumericCharacter=s))}};/**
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
 */var ys=class{constructor(e,n,i,r){this.app=e,this.heartbeatServiceProvider=n,this.appCheckServiceProvider=i,this.config=r,this.currentUser=null,this.emulatorConfig=null,this.operations=Promise.resolve(),this.authStateSubscription=new Ii(this),this.idTokenSubscription=new Ii(this),this.beforeStateQueue=new _s(this),this.redirectUser=null,this.isProactiveRefreshEnabled=!1,this.EXPECTED_PASSWORD_POLICY_SCHEMA_VERSION=1,this._canInitEmulator=!0,this._isInitialized=!1,this._deleted=!1,this._initializationPromise=null,this._popupRedirectResolver=null,this._errorFactory=Oc,this._agentRecaptchaConfig=null,this._tenantRecaptchaConfigs={},this._projectPasswordPolicy=null,this._tenantPasswordPolicies={},this._resolvePersistenceManagerAvailable=void 0,this.lastNotifiedUid=void 0,this.languageCode=null,this.tenantId=null,this.settings={appVerificationDisabledForTesting:!1},this.frameworks=[],this.name=e.name,this.clientVersion=r.sdkClientVersion,this._persistenceManagerAvailable=new Promise(s=>this._resolvePersistenceManagerAvailable=s)}_initializeWithPersistence(e,n){return n&&(this._popupRedirectResolver=De(n)),this._initializationPromise=this.queue(async()=>{var i,r,s;if(!this._deleted&&(this.persistenceManager=await Ei.create(this,e),(i=this._resolvePersistenceManagerAvailable)===null||i===void 0||i.call(this),!this._deleted)){if(!((r=this._popupRedirectResolver)===null||r===void 0)&&r._shouldInitProactively)try{await this._popupRedirectResolver._initialize(this)}catch{}await this.initializeCurrentUser(n),this.lastNotifiedUid=((s=this.currentUser)===null||s===void 0?void 0:s.uid)||null,!this._deleted&&(this._isInitialized=!0)}}),this._initializationPromise}async _onStorageEvent(){if(this._deleted)return;let e=await this.assertedPersistence.getCurrentUser();if(!(!this.currentUser&&!e)){if(this.currentUser&&e&&this.currentUser.uid===e.uid){this._currentUser._assign(e),await this.currentUser.getIdToken();return}await this._updateCurrentUser(e,!0)}}async initializeCurrentUserFromIdToken(e){try{let n=await yi(this,{idToken:e}),i=await ze._fromGetAccountInfoResponse(this,n,e);await this.directlySetCurrentUser(i)}catch(n){console.warn("FirebaseServerApp could not login user with provided authIdToken: ",n),await this.directlySetCurrentUser(null)}}async initializeCurrentUser(e){var n;if(le(this.app)){let o=this.app.settings.authIdToken;return o?new Promise(a=>{setTimeout(()=>this.initializeCurrentUserFromIdToken(o).then(a,a))}):this.directlySetCurrentUser(null)}let i=await this.assertedPersistence.getCurrentUser(),r=i,s=!1;if(e&&this.config.authDomain){await this.getOrInitRedirectPersistenceManager();let o=(n=this.redirectUser)===null||n===void 0?void 0:n._redirectEventId,a=r?._redirectEventId,c=await this.tryRedirectSignIn(e);(!o||o===a)&&c?.user&&(r=c.user,s=!0)}if(!r)return this.directlySetCurrentUser(null);if(!r._redirectEventId){if(s)try{await this.beforeStateQueue.runMiddleware(r)}catch(o){r=i,this._popupRedirectResolver._overrideRedirectResult(this,()=>Promise.reject(o))}return r?this.reloadAndSetCurrentUserOrClear(r):this.directlySetCurrentUser(null)}return I(this._popupRedirectResolver,this,"argument-error"),await this.getOrInitRedirectPersistenceManager(),this.redirectUser&&this.redirectUser._redirectEventId===r._redirectEventId?this.directlySetCurrentUser(r):this.reloadAndSetCurrentUserOrClear(r)}async tryRedirectSignIn(e){let n=null;try{n=await this._popupRedirectResolver._completeRedirectFn(this,e,!0)}catch{await this._setRedirectUser(null)}return n}async reloadAndSetCurrentUserOrClear(e){try{await vi(e)}catch(n){if(n?.code!=="auth/network-request-failed")return this.directlySetCurrentUser(null)}return this.directlySetCurrentUser(e)}useDeviceLanguage(){this.languageCode=Wd()}async _delete(){this._deleted=!0}async updateCurrentUser(e){if(le(this.app))return Promise.reject(ot(this));let n=e?q(e):null;return n&&I(n.auth.config.apiKey===this.config.apiKey,this,"invalid-user-token"),this._updateCurrentUser(n&&n._clone(this))}async _updateCurrentUser(e,n=!1){if(!this._deleted)return e&&I(this.tenantId===e.tenantId,this,"tenant-id-mismatch"),n||await this.beforeStateQueue.runMiddleware(e),this.queue(async()=>{await this.directlySetCurrentUser(e),this.notifyAuthListeners()})}async signOut(){return le(this.app)?Promise.reject(ot(this)):(await this.beforeStateQueue.runMiddleware(null),(this.redirectPersistenceManager||this._popupRedirectResolver)&&await this._setRedirectUser(null),this._updateCurrentUser(null,!0))}setPersistence(e){return le(this.app)?Promise.reject(ot(this)):this.queue(async()=>{await this.assertedPersistence.setPersistence(De(e))})}_getRecaptchaConfig(){return this.tenantId==null?this._agentRecaptchaConfig:this._tenantRecaptchaConfigs[this.tenantId]}async validatePassword(e){this._getPasswordPolicyInternal()||await this._updatePasswordPolicy();let n=this._getPasswordPolicyInternal();return n.schemaVersion!==this.EXPECTED_PASSWORD_POLICY_SCHEMA_VERSION?Promise.reject(this._errorFactory.create("unsupported-password-policy-schema-version",{})):n.validatePassword(e)}_getPasswordPolicyInternal(){return this.tenantId===null?this._projectPasswordPolicy:this._tenantPasswordPolicies[this.tenantId]}async _updatePasswordPolicy(){let e=await Qd(this),n=new gs(e);this.tenantId===null?this._projectPasswordPolicy=n:this._tenantPasswordPolicies[this.tenantId]=n}_getPersistenceType(){return this.assertedPersistence.persistence.type}_getPersistence(){return this.assertedPersistence.persistence}_updateErrorMap(e){this._errorFactory=new Pe("auth","Firebase",e())}onAuthStateChanged(e,n,i){return this.registerStateListener(this.authStateSubscription,e,n,i)}beforeAuthStateChanged(e,n){return this.beforeStateQueue.pushCallback(e,n)}onIdTokenChanged(e,n,i){return this.registerStateListener(this.idTokenSubscription,e,n,i)}authStateReady(){return new Promise((e,n)=>{if(this.currentUser)e();else{let i=this.onAuthStateChanged(()=>{i(),e()},n)}})}async revokeAccessToken(e){if(this.currentUser){let n=await this.currentUser.getIdToken(),i={providerId:"apple.com",tokenType:"ACCESS_TOKEN",token:e,idToken:n};this.tenantId!=null&&(i.tenantId=this.tenantId),await Kd(this,i)}}toJSON(){var e;return{apiKey:this.config.apiKey,authDomain:this.config.authDomain,appName:this.name,currentUser:(e=this._currentUser)===null||e===void 0?void 0:e.toJSON()}}async _setRedirectUser(e,n){let i=await this.getOrInitRedirectPersistenceManager(n);return e===null?i.removeCurrentUser():i.setCurrentUser(e)}async getOrInitRedirectPersistenceManager(e){if(!this.redirectPersistenceManager){let n=e&&De(e)||this._popupRedirectResolver;I(n,this,"argument-error"),this.redirectPersistenceManager=await Ei.create(this,[De(n._redirectPersistence)],"redirectUser"),this.redirectUser=await this.redirectPersistenceManager.getCurrentUser()}return this.redirectPersistenceManager}async _redirectUserForId(e){var n,i;return this._isInitialized&&await this.queue(async()=>{}),((n=this._currentUser)===null||n===void 0?void 0:n._redirectEventId)===e?this._currentUser:((i=this.redirectUser)===null||i===void 0?void 0:i._redirectEventId)===e?this.redirectUser:null}async _persistUserIfCurrent(e){if(e===this.currentUser)return this.queue(async()=>this.directlySetCurrentUser(e))}_notifyListenersIfCurrent(e){e===this.currentUser&&this.notifyAuthListeners()}_key(){return`${this.config.authDomain}:${this.config.apiKey}:${this.name}`}_startProactiveRefresh(){this.isProactiveRefreshEnabled=!0,this.currentUser&&this._currentUser._startProactiveRefresh()}_stopProactiveRefresh(){this.isProactiveRefreshEnabled=!1,this.currentUser&&this._currentUser._stopProactiveRefresh()}get _currentUser(){return this.currentUser}notifyAuthListeners(){var e,n;if(!this._isInitialized)return;this.idTokenSubscription.next(this.currentUser);let i=(n=(e=this.currentUser)===null||e===void 0?void 0:e.uid)!==null&&n!==void 0?n:null;this.lastNotifiedUid!==i&&(this.lastNotifiedUid=i,this.authStateSubscription.next(this.currentUser))}registerStateListener(e,n,i,r){if(this._deleted)return()=>{};let s=typeof n=="function"?n:n.next.bind(n),o=!1,a=this._isInitialized?Promise.resolve():this._initializationPromise;if(I(a,this,"internal-error"),a.then(()=>{o||s(this.currentUser)}),typeof n=="function"){let c=e.addObserver(n,i,r);return()=>{o=!0,c()}}else{let c=e.addObserver(n);return()=>{o=!0,c()}}}async directlySetCurrentUser(e){this.currentUser&&this.currentUser!==e&&this._currentUser._stopProactiveRefresh(),e&&this.isProactiveRefreshEnabled&&e._startProactiveRefresh(),this.currentUser=e,e?await this.assertedPersistence.setCurrentUser(e):await this.assertedPersistence.removeCurrentUser()}queue(e){return this.operations=this.operations.then(e,e),this.operations}get assertedPersistence(){return I(this.persistenceManager,this,"internal-error"),this.persistenceManager}_logFramework(e){!e||this.frameworks.includes(e)||(this.frameworks.push(e),this.frameworks.sort(),this.clientVersion=zc(this.config.clientPlatform,this._getFrameworks()))}_getFrameworks(){return this.frameworks}async _getAdditionalHeaders(){var e;let n={"X-Client-Version":this.clientVersion};this.app.options.appId&&(n["X-Firebase-gmpid"]=this.app.options.appId);let i=await((e=this.heartbeatServiceProvider.getImmediate({optional:!0}))===null||e===void 0?void 0:e.getHeartbeatsHeader());i&&(n["X-Firebase-Client"]=i);let r=await this._getAppCheckToken();return r&&(n["X-Firebase-AppCheck"]=r),n}async _getAppCheckToken(){var e;if(le(this.app)&&this.app.settings.appCheckToken)return this.app.settings.appCheckToken;let n=await((e=this.appCheckServiceProvider.getImmediate({optional:!0}))===null||e===void 0?void 0:e.getToken());return n?.error&&xd(`Error while retrieving App Check token: ${n.error}`),n?.token}};function pt(t){return q(t)}var Ii=class{constructor(e){this.auth=e,this.observer=null,this.addObserver=Ja(n=>this.observer=n)}get next(){return I(this.observer,this.auth,"internal-error"),this.observer.next.bind(this.observer)}};/**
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
 */var Vi={async loadJS(){throw new Error("Unable to load external scripts")},recaptchaV2Script:"",recaptchaEnterpriseScript:"",gapiScript:""};function Zd(t){Vi=t}function Kc(t){return Vi.loadJS(t)}function ef(){return Vi.recaptchaEnterpriseScript}function tf(){return Vi.gapiScript}function Yc(t){return`__${t}${Math.floor(Math.random()*1e6)}`}/**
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
 */var vs=class{constructor(){this.enterprise=new ws}ready(e){e()}execute(e,n){return Promise.resolve("token")}render(e,n){return""}},ws=class{ready(e){e()}execute(e,n){return Promise.resolve("token")}render(e,n){return""}};var nf="recaptcha-enterprise",un="NO_RECAPTCHA",bi=class{constructor(e){this.type=nf,this.auth=pt(e)}async verify(e="verify",n=!1){async function i(s){if(!n){if(s.tenantId==null&&s._agentRecaptchaConfig!=null)return s._agentRecaptchaConfig.siteKey;if(s.tenantId!=null&&s._tenantRecaptchaConfigs[s.tenantId]!==void 0)return s._tenantRecaptchaConfigs[s.tenantId].siteKey}return new Promise(async(o,a)=>{xc(s,{clientType:"CLIENT_TYPE_WEB",version:"RECAPTCHA_ENTERPRISE"}).then(c=>{if(c.recaptchaKey===void 0)a(new Error("recaptcha Enterprise site key undefined"));else{let l=new gi(c);return s.tenantId==null?s._agentRecaptchaConfig=l:s._tenantRecaptchaConfigs[s.tenantId]=l,o(l.siteKey)}}).catch(c=>{a(c)})})}function r(s,o,a){let c=window.grecaptcha;fc(c)?c.enterprise.ready(()=>{c.enterprise.execute(s,{action:e}).then(l=>{o(l)}).catch(()=>{o(un)})}):a(Error("No reCAPTCHA enterprise script loaded."))}return this.auth.settings.appVerificationDisabledForTesting?new vs().execute("siteKey",{action:"verify"}):new Promise((s,o)=>{i(this.auth).then(a=>{if(!n&&fc(window.grecaptcha))r(a,s,o);else{if(typeof window>"u"){o(new Error("RecaptchaVerifier is only supported in browser"));return}let c=ef();c.length!==0&&(c+=a),Kc(c).then(()=>{r(a,s,o)}).catch(l=>{o(l)})}}).catch(a=>{o(a)})})}};async function on(t,e,n,i=!1,r=!1){let s=new bi(t),o;if(r)o=un;else try{o=await s.verify(n)}catch{o=await s.verify(n,!0)}let a=Object.assign({},e);if(n==="mfaSmsEnrollment"||n==="mfaSmsSignIn"){if("phoneEnrollmentInfo"in a){let c=a.phoneEnrollmentInfo.phoneNumber,l=a.phoneEnrollmentInfo.recaptchaToken;Object.assign(a,{phoneEnrollmentInfo:{phoneNumber:c,recaptchaToken:l,captchaResponse:o,clientType:"CLIENT_TYPE_WEB",recaptchaVersion:"RECAPTCHA_ENTERPRISE"}})}else if("phoneSignInInfo"in a){let c=a.phoneSignInInfo.recaptchaToken;Object.assign(a,{phoneSignInInfo:{recaptchaToken:c,captchaResponse:o,clientType:"CLIENT_TYPE_WEB",recaptchaVersion:"RECAPTCHA_ENTERPRISE"}})}return a}return i?Object.assign(a,{captchaResp:o}):Object.assign(a,{captchaResponse:o}),Object.assign(a,{clientType:"CLIENT_TYPE_WEB"}),Object.assign(a,{recaptchaVersion:"RECAPTCHA_ENTERPRISE"}),a}async function hn(t,e,n,i,r){var s,o;if(r==="EMAIL_PASSWORD_PROVIDER")if(!((s=t._getRecaptchaConfig())===null||s===void 0)&&s.isProviderEnabled("EMAIL_PASSWORD_PROVIDER")){let a=await on(t,e,n,n==="getOobCode");return i(t,a)}else return i(t,e).catch(async a=>{if(a.code==="auth/missing-recaptcha-token"){console.log(`${n} is protected by reCAPTCHA Enterprise for this project. Automatically triggering the reCAPTCHA flow and restarting the flow.`);let c=await on(t,e,n,n==="getOobCode");return i(t,c)}else return Promise.reject(a)});else if(r==="PHONE_PROVIDER")if(!((o=t._getRecaptchaConfig())===null||o===void 0)&&o.isProviderEnabled("PHONE_PROVIDER")){let a=await on(t,e,n);return i(t,a).catch(async c=>{var l;if(((l=t._getRecaptchaConfig())===null||l===void 0?void 0:l.getProviderEnforcementState("PHONE_PROVIDER"))==="AUDIT"&&(c.code==="auth/missing-recaptcha-token"||c.code==="auth/invalid-app-credential")){console.log(`Failed to verify with reCAPTCHA Enterprise. Automatically triggering the reCAPTCHA v2 flow to complete the ${n} flow.`);let u=await on(t,e,n,!1,!0);return i(t,u)}return Promise.reject(c)})}else{let a=await on(t,e,n,!1,!0);return i(t,a)}else return Promise.reject(r+" provider is not supported.")}async function rf(t){let e=pt(t),n=await xc(e,{clientType:"CLIENT_TYPE_WEB",version:"RECAPTCHA_ENTERPRISE"}),i=new gi(n);e.tenantId==null?e._agentRecaptchaConfig=i:e._tenantRecaptchaConfigs[e.tenantId]=i,i.isAnyProviderEnabled()&&new bi(e).verify()}/**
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
 */function Jc(t,e){let n=sn(t,"auth");if(n.isInitialized()){let r=n.getImmediate(),s=n.getOptions();if(Ce(s,e??{}))return r;fe(r,"already-initialized")}return n.initialize({options:e})}function sf(t,e){let n=e?.persistence||[],i=(Array.isArray(n)?n:[n]).map(De);e?.errorMap&&t._updateErrorMap(e.errorMap),t._initializeWithPersistence(i,e?.popupRedirectResolver)}function Hi(t,e,n){let i=pt(t);I(/^https?:\/\//.test(e),i,"invalid-emulator-scheme");let r=!!n?.disableWarnings,s=Qc(e),{host:o,port:a}=of(e),c=a===null?"":`:${a}`,l={url:`${s}//${o}${c}/`},u=Object.freeze({host:o,port:a,protocol:s.replace(":",""),options:Object.freeze({disableWarnings:r})});if(!i._canInitEmulator){I(i.config.emulator&&i.emulatorConfig,i,"emulator-config-failed"),I(Ce(l,i.config.emulator)&&Ce(u,i.emulatorConfig),i,"emulator-config-failed");return}i.config.emulator=l,i.emulatorConfig=u,i.settings.appVerificationDisabledForTesting=!0,We(o)?(ti(`${s}//${o}${c}`),ni("Auth",!0)):r||af()}function Qc(t){let e=t.indexOf(":");return e<0?"":t.substr(0,e+1)}function of(t){let e=Qc(t),n=/(\/\/)?([^?#/]+)/.exec(t.substr(e.length));if(!n)return{host:"",port:null};let i=n[2].split("@").pop()||"",r=/^(\[[^\]]+\])(:|$)/.exec(i);if(r){let s=r[1];return{host:s,port:gc(i.substr(s.length+1))}}else{let[s,o]=i.split(":");return{host:s,port:gc(o)}}}function gc(t){if(!t)return null;let e=Number(t);return isNaN(e)?null:e}function af(){function t(){let e=document.createElement("p"),n=e.style;e.innerText="Running in emulator mode. Do not use with production credentials.",n.position="fixed",n.width="100%",n.backgroundColor="#ffffff",n.border=".1em solid #000000",n.color="#b50000",n.bottom="0px",n.left="0px",n.margin="0px",n.zIndex="10000",n.textAlign="center",e.classList.add("firebase-emulator-warning"),document.body.appendChild(e)}typeof console<"u"&&typeof console.info=="function"&&console.info("WARNING: You are using the Auth Emulator, which is intended for local testing only.  Do not use with production credentials."),typeof window<"u"&&typeof document<"u"&&(document.readyState==="loading"?window.addEventListener("DOMContentLoaded",t):t())}/**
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
 */var ct=class{constructor(e,n){this.providerId=e,this.signInMethod=n}toJSON(){return ke("not implemented")}_getIdTokenResponse(e){return ke("not implemented")}_linkToIdToken(e,n){return ke("not implemented")}_getReauthenticationResolver(e){return ke("not implemented")}};/**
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
 */async function cf(t,e){return te(t,"POST","/v1/accounts:signUp",e)}/**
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
 */async function lf(t,e){return ft(t,"POST","/v1/accounts:signInWithPassword",K(t,e))}/**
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
 */async function uf(t,e){return ft(t,"POST","/v1/accounts:signInWithEmailLink",K(t,e))}async function hf(t,e){return ft(t,"POST","/v1/accounts:signInWithEmailLink",K(t,e))}/**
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
 */var pn=class t extends ct{constructor(e,n,i,r=null){super("password",i),this._email=e,this._password=n,this._tenantId=r}static _fromEmailAndPassword(e,n){return new t(e,n,"password")}static _fromEmailAndCode(e,n,i=null){return new t(e,n,"emailLink",i)}toJSON(){return{email:this._email,password:this._password,signInMethod:this.signInMethod,tenantId:this._tenantId}}static fromJSON(e){let n=typeof e=="string"?JSON.parse(e):e;if(n?.email&&n?.password){if(n.signInMethod==="password")return this._fromEmailAndPassword(n.email,n.password);if(n.signInMethod==="emailLink")return this._fromEmailAndCode(n.email,n.password,n.tenantId)}return null}async _getIdTokenResponse(e){switch(this.signInMethod){case"password":let n={returnSecureToken:!0,email:this._email,password:this._password,clientType:"CLIENT_TYPE_WEB"};return hn(e,n,"signInWithPassword",lf,"EMAIL_PASSWORD_PROVIDER");case"emailLink":return uf(e,{email:this._email,oobCode:this._password});default:fe(e,"internal-error")}}async _linkToIdToken(e,n){switch(this.signInMethod){case"password":let i={idToken:n,returnSecureToken:!0,email:this._email,password:this._password,clientType:"CLIENT_TYPE_WEB"};return hn(e,i,"signUpPassword",cf,"EMAIL_PASSWORD_PROVIDER");case"emailLink":return hf(e,{idToken:n,email:this._email,oobCode:this._password});default:fe(e,"internal-error")}}_getReauthenticationResolver(e){return this._getIdTokenResponse(e)}};/**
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
 */async function Pt(t,e){return ft(t,"POST","/v1/accounts:signInWithIdp",K(t,e))}/**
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
 */var df="http://localhost",lt=class t extends ct{constructor(){super(...arguments),this.pendingToken=null}static _fromParams(e){let n=new t(e.providerId,e.signInMethod);return e.idToken||e.accessToken?(e.idToken&&(n.idToken=e.idToken),e.accessToken&&(n.accessToken=e.accessToken),e.nonce&&!e.pendingToken&&(n.nonce=e.nonce),e.pendingToken&&(n.pendingToken=e.pendingToken)):e.oauthToken&&e.oauthTokenSecret?(n.accessToken=e.oauthToken,n.secret=e.oauthTokenSecret):fe("argument-error"),n}toJSON(){return{idToken:this.idToken,accessToken:this.accessToken,secret:this.secret,nonce:this.nonce,pendingToken:this.pendingToken,providerId:this.providerId,signInMethod:this.signInMethod}}static fromJSON(e){let n=typeof e=="string"?JSON.parse(e):e,{providerId:i,signInMethod:r}=n,s=ci(n,["providerId","signInMethod"]);if(!i||!r)return null;let o=new t(i,r);return o.idToken=s.idToken||void 0,o.accessToken=s.accessToken||void 0,o.secret=s.secret,o.nonce=s.nonce,o.pendingToken=s.pendingToken||null,o}_getIdTokenResponse(e){let n=this.buildRequest();return Pt(e,n)}_linkToIdToken(e,n){let i=this.buildRequest();return i.idToken=n,Pt(e,i)}_getReauthenticationResolver(e){let n=this.buildRequest();return n.autoCreate=!1,Pt(e,n)}buildRequest(){let e={requestUri:df,returnSecureToken:!0};if(this.pendingToken)e.pendingToken=this.pendingToken;else{let n={};this.idToken&&(n.id_token=this.idToken),this.accessToken&&(n.access_token=this.accessToken),this.secret&&(n.oauth_token_secret=this.secret),n.providerId=this.providerId,this.nonce&&!this.pendingToken&&(n.nonce=this.nonce),e.postBody=He(n)}return e}};/**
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
 */async function yc(t,e){return te(t,"POST","/v1/accounts:sendVerificationCode",K(t,e))}async function ff(t,e){return ft(t,"POST","/v1/accounts:signInWithPhoneNumber",K(t,e))}async function pf(t,e){let n=await ft(t,"POST","/v1/accounts:signInWithPhoneNumber",K(t,e));if(n.temporaryProof)throw an(t,"account-exists-with-different-credential",n);return n}var mf={USER_NOT_FOUND:"user-not-found"};async function _f(t,e){let n=Object.assign(Object.assign({},e),{operation:"REAUTH"});return ft(t,"POST","/v1/accounts:signInWithPhoneNumber",K(t,n),mf)}/**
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
 */var mn=class t extends ct{constructor(e){super("phone","phone"),this.params=e}static _fromVerification(e,n){return new t({verificationId:e,verificationCode:n})}static _fromTokenResponse(e,n){return new t({phoneNumber:e,temporaryProof:n})}_getIdTokenResponse(e){return ff(e,this._makeVerificationRequest())}_linkToIdToken(e,n){return pf(e,Object.assign({idToken:n},this._makeVerificationRequest()))}_getReauthenticationResolver(e){return _f(e,this._makeVerificationRequest())}_makeVerificationRequest(){let{temporaryProof:e,phoneNumber:n,verificationId:i,verificationCode:r}=this.params;return e&&n?{temporaryProof:e,phoneNumber:n}:{sessionInfo:i,code:r}}toJSON(){let e={providerId:this.providerId};return this.params.phoneNumber&&(e.phoneNumber=this.params.phoneNumber),this.params.temporaryProof&&(e.temporaryProof=this.params.temporaryProof),this.params.verificationCode&&(e.verificationCode=this.params.verificationCode),this.params.verificationId&&(e.verificationId=this.params.verificationId),e}static fromJSON(e){typeof e=="string"&&(e=JSON.parse(e));let{verificationId:n,verificationCode:i,phoneNumber:r,temporaryProof:s}=e;return!i&&!n&&!r&&!s?null:new t({verificationId:n,verificationCode:i,phoneNumber:r,temporaryProof:s})}};/**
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
 */function gf(t){switch(t){case"recoverEmail":return"RECOVER_EMAIL";case"resetPassword":return"PASSWORD_RESET";case"signIn":return"EMAIL_SIGNIN";case"verifyEmail":return"VERIFY_EMAIL";case"verifyAndChangeEmail":return"VERIFY_AND_CHANGE_EMAIL";case"revertSecondFactorAddition":return"REVERT_SECOND_FACTOR_ADDITION";default:return null}}function yf(t){let e=Rt(Nt(t)).link,n=e?Rt(Nt(e)).deep_link_id:null,i=Rt(Nt(t)).deep_link_id;return(i?Rt(Nt(i)).link:null)||i||n||e||t}var Ti=class t{constructor(e){var n,i,r,s,o,a;let c=Rt(Nt(e)),l=(n=c.apiKey)!==null&&n!==void 0?n:null,u=(i=c.oobCode)!==null&&i!==void 0?i:null,h=gf((r=c.mode)!==null&&r!==void 0?r:null);I(l&&u&&h,"argument-error"),this.apiKey=l,this.operation=h,this.code=u,this.continueUrl=(s=c.continueUrl)!==null&&s!==void 0?s:null,this.languageCode=(o=c.lang)!==null&&o!==void 0?o:null,this.tenantId=(a=c.tenantId)!==null&&a!==void 0?a:null}static parseLink(e){let n=yf(e);try{return new t(n)}catch{return null}}};/**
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
 */var Ot=class t{constructor(){this.providerId=t.PROVIDER_ID}static credential(e,n){return pn._fromEmailAndPassword(e,n)}static credentialWithLink(e,n){let i=Ti.parseLink(n);return I(i,"argument-error"),pn._fromEmailAndCode(e,i.code,i.tenantId)}};Ot.PROVIDER_ID="password";Ot.EMAIL_PASSWORD_SIGN_IN_METHOD="password";Ot.EMAIL_LINK_SIGN_IN_METHOD="emailLink";/**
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
 */var ut=class extends _n{constructor(){super(...arguments),this.scopes=[]}addScope(e){return this.scopes.includes(e)||this.scopes.push(e),this}getScopes(){return[...this.scopes]}};/**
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
 */var gn=class t extends ut{constructor(){super("facebook.com")}static credential(e){return lt._fromParams({providerId:t.PROVIDER_ID,signInMethod:t.FACEBOOK_SIGN_IN_METHOD,accessToken:e})}static credentialFromResult(e){return t.credentialFromTaggedObject(e)}static credentialFromError(e){return t.credentialFromTaggedObject(e.customData||{})}static credentialFromTaggedObject({_tokenResponse:e}){if(!e||!("oauthAccessToken"in e)||!e.oauthAccessToken)return null;try{return t.credential(e.oauthAccessToken)}catch{return null}}};gn.FACEBOOK_SIGN_IN_METHOD="facebook.com";gn.PROVIDER_ID="facebook.com";/**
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
 */var ht=class t extends ut{constructor(){super("google.com"),this.addScope("profile")}static credential(e,n){return lt._fromParams({providerId:t.PROVIDER_ID,signInMethod:t.GOOGLE_SIGN_IN_METHOD,idToken:e,accessToken:n})}static credentialFromResult(e){return t.credentialFromTaggedObject(e)}static credentialFromError(e){return t.credentialFromTaggedObject(e.customData||{})}static credentialFromTaggedObject({_tokenResponse:e}){if(!e)return null;let{oauthIdToken:n,oauthAccessToken:i}=e;if(!n&&!i)return null;try{return t.credential(n,i)}catch{return null}}};ht.GOOGLE_SIGN_IN_METHOD="google.com";ht.PROVIDER_ID="google.com";/**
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
 */var yn=class t extends ut{constructor(){super("github.com")}static credential(e){return lt._fromParams({providerId:t.PROVIDER_ID,signInMethod:t.GITHUB_SIGN_IN_METHOD,accessToken:e})}static credentialFromResult(e){return t.credentialFromTaggedObject(e)}static credentialFromError(e){return t.credentialFromTaggedObject(e.customData||{})}static credentialFromTaggedObject({_tokenResponse:e}){if(!e||!("oauthAccessToken"in e)||!e.oauthAccessToken)return null;try{return t.credential(e.oauthAccessToken)}catch{return null}}};yn.GITHUB_SIGN_IN_METHOD="github.com";yn.PROVIDER_ID="github.com";/**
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
 */var vn=class t extends ut{constructor(){super("twitter.com")}static credential(e,n){return lt._fromParams({providerId:t.PROVIDER_ID,signInMethod:t.TWITTER_SIGN_IN_METHOD,oauthToken:e,oauthTokenSecret:n})}static credentialFromResult(e){return t.credentialFromTaggedObject(e)}static credentialFromError(e){return t.credentialFromTaggedObject(e.customData||{})}static credentialFromTaggedObject({_tokenResponse:e}){if(!e)return null;let{oauthAccessToken:n,oauthTokenSecret:i}=e;if(!n||!i)return null;try{return t.credential(n,i)}catch{return null}}};vn.TWITTER_SIGN_IN_METHOD="twitter.com";vn.PROVIDER_ID="twitter.com";/**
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
 */var wn=class t{constructor(e){this.user=e.user,this.providerId=e.providerId,this._tokenResponse=e._tokenResponse,this.operationType=e.operationType}static async _fromIdTokenResponse(e,n,i,r=!1){let s=await ze._fromIdTokenResponse(e,i,r),o=vc(i);return new t({user:s,providerId:o,_tokenResponse:i,operationType:n})}static async _forOperation(e,n,i){await e._updateTokensIfNecessary(i,!0);let r=vc(i);return new t({user:e,providerId:r,_tokenResponse:i,operationType:n})}};function vc(t){return t.providerId?t.providerId:"phoneNumber"in t?"phone":null}/**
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
 */var Es=class t extends ge{constructor(e,n,i,r){var s;super(n.code,n.message),this.operationType=i,this.user=r,Object.setPrototypeOf(this,t.prototype),this.customData={appName:e.name,tenantId:(s=e.tenantId)!==null&&s!==void 0?s:void 0,_serverResponse:n.customData._serverResponse,operationType:i}}static _fromErrorAndOperation(e,n,i,r){return new t(e,n,i,r)}};function Xc(t,e,n,i){return(e==="reauthenticate"?n._getReauthenticationResolver(t):n._getIdTokenResponse(t)).catch(s=>{throw s.code==="auth/multi-factor-auth-required"?Es._fromErrorAndOperation(t,s,e,i):s})}/**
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
 */async function vf(t,e,n=!1){let i=await dn(t,e._linkToIdToken(t.auth,await t.getIdToken()),n);return wn._forOperation(t,"link",i)}/**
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
 */async function wf(t,e,n=!1){let{auth:i}=t;if(le(i.app))return Promise.reject(ot(i));let r="reauthenticate";try{let s=await dn(t,Xc(i,r,e,t),n);I(s.idToken,i,"internal-error");let o=Ds(s.idToken);I(o,i,"internal-error");let{sub:a}=o;return I(t.uid===a,i,"user-mismatch"),wn._forOperation(t,r,s)}catch(s){throw s?.code==="auth/user-not-found"&&fe(i,"user-mismatch"),s}}/**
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
 */async function Ef(t,e,n=!1){if(le(t.app))return Promise.reject(ot(t));let i="signIn",r=await Xc(t,i,e),s=await wn._fromIdTokenResponse(t,i,r);return n||await t._updateCurrentUser(s.user),s}/**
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
 */function Zc(t,e,n,i){return q(t).onIdTokenChanged(e,n,i)}function el(t,e,n){return q(t).beforeAuthStateChanged(e,n)}function xs(t,e,n,i){return q(t).onAuthStateChanged(e,n,i)}function Ms(t){return q(t).signOut()}/**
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
 */function wc(t,e){return te(t,"POST","/v2/accounts/mfaEnrollment:start",K(t,e))}function If(t,e){return te(t,"POST","/v2/accounts/mfaEnrollment:finalize",K(t,e))}function bf(t,e){return te(t,"POST","/v2/accounts/mfaEnrollment:start",K(t,e))}function Tf(t,e){return te(t,"POST","/v2/accounts/mfaEnrollment:finalize",K(t,e))}var Ci="__sak";/**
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
 */var Cf=1e3,Sf=10,ki=class extends Si{constructor(){super(()=>window.localStorage,"LOCAL"),this.boundEventHandler=(e,n)=>this.onStorageEvent(e,n),this.listeners={},this.localCache={},this.pollTimer=null,this.fallbackToPolling=$c(),this._shouldAllowMigration=!0}forAllChangedKeys(e){for(let n of Object.keys(this.listeners)){let i=this.storage.getItem(n),r=this.localCache[n];i!==r&&e(n,r,i)}}onStorageEvent(e,n=!1){if(!e.key){this.forAllChangedKeys((o,a,c)=>{this.notifyListeners(o,c)});return}let i=e.key;n?this.detachListener():this.stopPolling();let r=()=>{let o=this.storage.getItem(i);!n&&this.localCache[i]===o||this.notifyListeners(i,o)},s=this.storage.getItem(i);Jd()&&s!==e.newValue&&e.newValue!==e.oldValue?setTimeout(r,Sf):r()}notifyListeners(e,n){this.localCache[e]=n;let i=this.listeners[e];if(i)for(let r of Array.from(i))r(n&&JSON.parse(n))}startPolling(){this.stopPolling(),this.pollTimer=setInterval(()=>{this.forAllChangedKeys((e,n,i)=>{this.onStorageEvent(new StorageEvent("storage",{key:e,oldValue:n,newValue:i}),!0)})},Cf)}stopPolling(){this.pollTimer&&(clearInterval(this.pollTimer),this.pollTimer=null)}attachListener(){window.addEventListener("storage",this.boundEventHandler)}detachListener(){window.removeEventListener("storage",this.boundEventHandler)}_addListener(e,n){Object.keys(this.listeners).length===0&&(this.fallbackToPolling?this.startPolling():this.attachListener()),this.listeners[e]||(this.listeners[e]=new Set,this.localCache[e]=this.storage.getItem(e)),this.listeners[e].add(n)}_removeListener(e,n){this.listeners[e]&&(this.listeners[e].delete(n),this.listeners[e].size===0&&delete this.listeners[e]),Object.keys(this.listeners).length===0&&(this.detachListener(),this.stopPolling())}async _set(e,n){await super._set(e,n),this.localCache[e]=JSON.stringify(n)}async _get(e){let n=await super._get(e);return this.localCache[e]=JSON.stringify(n),n}async _remove(e){await super._remove(e),delete this.localCache[e]}};ki.type="LOCAL";var tl=ki;/**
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
 */var kf=1e3;function cs(t){var e,n;let i=t.replace(/[\\^$.*+?()[\]{}|]/g,"\\$&"),r=RegExp(`${i}=([^;]+)`);return(n=(e=document.cookie.match(r))===null||e===void 0?void 0:e[1])!==null&&n!==void 0?n:null}function ls(t){return`${window.location.protocol==="http:"?"__dev_":"__HOST-"}FIREBASE_${t.split(":")[3]}`}var Is=class{constructor(){this.type="COOKIE",this.listenerUnsubscribes=new Map}_getFinalTarget(e){if(typeof window===void 0)return e;let n=new URL(`${window.location.origin}/__cookies__`);return n.searchParams.set("finalTarget",e),n}async _isAvailable(){var e;return typeof isSecureContext=="boolean"&&!isSecureContext||typeof navigator>"u"||typeof document>"u"?!1:(e=navigator.cookieEnabled)!==null&&e!==void 0?e:!0}async _set(e,n){}async _get(e){if(!this._isAvailable())return null;let n=ls(e);if(window.cookieStore){let i=await window.cookieStore.get(n);return i?.value}return cs(n)}async _remove(e){if(!this._isAvailable()||!await this._get(e))return;let i=ls(e);document.cookie=`${i}=;Max-Age=34560000;Partitioned;Secure;SameSite=Strict;Path=/;Priority=High`,await fetch("/__cookies__",{method:"DELETE"}).catch(()=>{})}_addListener(e,n){if(!this._isAvailable())return;let i=ls(e);if(window.cookieStore){let a=(l=>{let u=l.changed.find(d=>d.name===i);u&&n(u.value),l.deleted.find(d=>d.name===i)&&n(null)}),c=()=>window.cookieStore.removeEventListener("change",a);return this.listenerUnsubscribes.set(n,c),window.cookieStore.addEventListener("change",a)}let r=cs(i),s=setInterval(()=>{let a=cs(i);a!==r&&(n(a),r=a)},kf),o=()=>clearInterval(s);this.listenerUnsubscribes.set(n,o)}_removeListener(e,n){let i=this.listenerUnsubscribes.get(n);i&&(i(),this.listenerUnsubscribes.delete(n))}};Is.type="COOKIE";/**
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
 */var Ai=class extends Si{constructor(){super(()=>window.sessionStorage,"SESSION")}_addListener(e,n){}_removeListener(e,n){}};Ai.type="SESSION";var Fs=Ai;/**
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
 */function Af(t){return Promise.all(t.map(async e=>{try{return{fulfilled:!0,value:await e}}catch(n){return{fulfilled:!1,reason:n}}}))}/**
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
 */var Ri=class t{constructor(e){this.eventTarget=e,this.handlersMap={},this.boundEventHandler=this.handleEvent.bind(this)}static _getInstance(e){let n=this.receivers.find(r=>r.isListeningto(e));if(n)return n;let i=new t(e);return this.receivers.push(i),i}isListeningto(e){return this.eventTarget===e}async handleEvent(e){let n=e,{eventId:i,eventType:r,data:s}=n.data,o=this.handlersMap[r];if(!o?.size)return;n.ports[0].postMessage({status:"ack",eventId:i,eventType:r});let a=Array.from(o).map(async l=>l(n.origin,s)),c=await Af(a);n.ports[0].postMessage({status:"done",eventId:i,eventType:r,response:c})}_subscribe(e,n){Object.keys(this.handlersMap).length===0&&this.eventTarget.addEventListener("message",this.boundEventHandler),this.handlersMap[e]||(this.handlersMap[e]=new Set),this.handlersMap[e].add(n)}_unsubscribe(e,n){this.handlersMap[e]&&n&&this.handlersMap[e].delete(n),(!n||this.handlersMap[e].size===0)&&delete this.handlersMap[e],Object.keys(this.handlersMap).length===0&&this.eventTarget.removeEventListener("message",this.boundEventHandler)}};Ri.receivers=[];/**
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
 */function Us(t="",e=10){let n="";for(let i=0;i<e;i++)n+=Math.floor(Math.random()*10);return t+n}/**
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
 */var bs=class{constructor(e){this.target=e,this.handlers=new Set}removeMessageHandler(e){e.messageChannel&&(e.messageChannel.port1.removeEventListener("message",e.onMessage),e.messageChannel.port1.close()),this.handlers.delete(e)}async _send(e,n,i=50){let r=typeof MessageChannel<"u"?new MessageChannel:null;if(!r)throw new Error("connection_unavailable");let s,o;return new Promise((a,c)=>{let l=Us("",20);r.port1.start();let u=setTimeout(()=>{c(new Error("unsupported_event"))},i);o={messageChannel:r,onMessage(h){let d=h;if(d.data.eventId===l)switch(d.data.status){case"ack":clearTimeout(u),s=setTimeout(()=>{c(new Error("timeout"))},3e3);break;case"done":clearTimeout(s),a(d.data.response);break;default:clearTimeout(u),clearTimeout(s),c(new Error("invalid_response"));break}}},this.handlers.add(o),r.port1.addEventListener("message",o.onMessage),this.target.postMessage({eventType:e,eventId:l,data:n},[r.port2])}).finally(()=>{o&&this.removeMessageHandler(o)})}};/**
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
 */function Ae(){return window}function Rf(t){Ae().location.href=t}/**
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
 */function nl(){return typeof Ae().WorkerGlobalScope<"u"&&typeof Ae().importScripts=="function"}async function Nf(){if(!navigator?.serviceWorker)return null;try{return(await navigator.serviceWorker.ready).active}catch{return null}}function Pf(){var t;return((t=navigator?.serviceWorker)===null||t===void 0?void 0:t.controller)||null}function Of(){return nl()?self:null}/**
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
 */var il="firebaseLocalStorageDb",Df=1,Ni="firebaseLocalStorage",rl="fbase_key",dt=class{constructor(e){this.request=e}toPromise(){return new Promise((e,n)=>{this.request.addEventListener("success",()=>{e(this.request.result)}),this.request.addEventListener("error",()=>{n(this.request.error)})})}};function ji(t,e){return t.transaction([Ni],e?"readwrite":"readonly").objectStore(Ni)}function Lf(){let t=indexedDB.deleteDatabase(il);return new dt(t).toPromise()}function Ts(){let t=indexedDB.open(il,Df);return new Promise((e,n)=>{t.addEventListener("error",()=>{n(t.error)}),t.addEventListener("upgradeneeded",()=>{let i=t.result;try{i.createObjectStore(Ni,{keyPath:rl})}catch(r){n(r)}}),t.addEventListener("success",async()=>{let i=t.result;i.objectStoreNames.contains(Ni)?e(i):(i.close(),await Lf(),e(await Ts()))})})}async function Ec(t,e,n){let i=ji(t,!0).put({[rl]:e,value:n});return new dt(i).toPromise()}async function xf(t,e){let n=ji(t,!1).get(e),i=await new dt(n).toPromise();return i===void 0?null:i.value}function Ic(t,e){let n=ji(t,!0).delete(e);return new dt(n).toPromise()}var Mf=800,Ff=3,Pi=class{constructor(){this.type="LOCAL",this._shouldAllowMigration=!0,this.listeners={},this.localCache={},this.pollTimer=null,this.pendingWrites=0,this.receiver=null,this.sender=null,this.serviceWorkerReceiverAvailable=!1,this.activeServiceWorker=null,this._workerInitializationPromise=this.initializeServiceWorkerMessaging().then(()=>{},()=>{})}async _openDb(){return this.db?this.db:(this.db=await Ts(),this.db)}async _withRetries(e){let n=0;for(;;)try{let i=await this._openDb();return await e(i)}catch(i){if(n++>Ff)throw i;this.db&&(this.db.close(),this.db=void 0)}}async initializeServiceWorkerMessaging(){return nl()?this.initializeReceiver():this.initializeSender()}async initializeReceiver(){this.receiver=Ri._getInstance(Of()),this.receiver._subscribe("keyChanged",async(e,n)=>({keyProcessed:(await this._poll()).includes(n.key)})),this.receiver._subscribe("ping",async(e,n)=>["keyChanged"])}async initializeSender(){var e,n;if(this.activeServiceWorker=await Nf(),!this.activeServiceWorker)return;this.sender=new bs(this.activeServiceWorker);let i=await this.sender._send("ping",{},800);i&&!((e=i[0])===null||e===void 0)&&e.fulfilled&&!((n=i[0])===null||n===void 0)&&n.value.includes("keyChanged")&&(this.serviceWorkerReceiverAvailable=!0)}async notifyServiceWorker(e){if(!(!this.sender||!this.activeServiceWorker||Pf()!==this.activeServiceWorker))try{await this.sender._send("keyChanged",{key:e},this.serviceWorkerReceiverAvailable?800:50)}catch{}}async _isAvailable(){try{if(!indexedDB)return!1;let e=await Ts();return await Ec(e,Ci,"1"),await Ic(e,Ci),!0}catch{}return!1}async _withPendingWrite(e){this.pendingWrites++;try{await e()}finally{this.pendingWrites--}}async _set(e,n){return this._withPendingWrite(async()=>(await this._withRetries(i=>Ec(i,e,n)),this.localCache[e]=n,this.notifyServiceWorker(e)))}async _get(e){let n=await this._withRetries(i=>xf(i,e));return this.localCache[e]=n,n}async _remove(e){return this._withPendingWrite(async()=>(await this._withRetries(n=>Ic(n,e)),delete this.localCache[e],this.notifyServiceWorker(e)))}async _poll(){let e=await this._withRetries(r=>{let s=ji(r,!1).getAll();return new dt(s).toPromise()});if(!e)return[];if(this.pendingWrites!==0)return[];let n=[],i=new Set;if(e.length!==0)for(let{fbase_key:r,value:s}of e)i.add(r),JSON.stringify(this.localCache[r])!==JSON.stringify(s)&&(this.notifyListeners(r,s),n.push(r));for(let r of Object.keys(this.localCache))this.localCache[r]&&!i.has(r)&&(this.notifyListeners(r,null),n.push(r));return n}notifyListeners(e,n){this.localCache[e]=n;let i=this.listeners[e];if(i)for(let r of Array.from(i))r(n)}startPolling(){this.stopPolling(),this.pollTimer=setInterval(async()=>this._poll(),Mf)}stopPolling(){this.pollTimer&&(clearInterval(this.pollTimer),this.pollTimer=null)}_addListener(e,n){Object.keys(this.listeners).length===0&&this.startPolling(),this.listeners[e]||(this.listeners[e]=new Set,this._get(e)),this.listeners[e].add(n)}_removeListener(e,n){this.listeners[e]&&(this.listeners[e].delete(n),this.listeners[e].size===0&&delete this.listeners[e]),Object.keys(this.listeners).length===0&&this.stopPolling()}};Pi.type="LOCAL";var sl=Pi;/**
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
 */function bc(t,e){return te(t,"POST","/v2/accounts/mfaSignIn:start",K(t,e))}function Uf(t,e){return te(t,"POST","/v2/accounts/mfaSignIn:finalize",K(t,e))}function Wf(t,e){return te(t,"POST","/v2/accounts/mfaSignIn:finalize",K(t,e))}/**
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
 */var Zg=Yc("rcb"),ey=new at(3e4,6e4);/**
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
 */async function Vf(t,e,n){var i;if(!t._getRecaptchaConfig())try{await rf(t)}catch{console.log("Failed to initialize reCAPTCHA Enterprise config. Triggering the reCAPTCHA v2 verification.")}try{let r;if(typeof e=="string"?r={phoneNumber:e}:r=e,"session"in r){let s=r.session;if("phoneNumber"in r){I(s.type==="enroll",t,"internal-error");let o={idToken:s.credential,phoneEnrollmentInfo:{phoneNumber:r.phoneNumber,clientType:"CLIENT_TYPE_WEB"}};return(await hn(t,o,"mfaSmsEnrollment",async(u,h)=>{if(h.phoneEnrollmentInfo.captchaResponse===un){I(n?.type===di,u,"argument-error");let d=await us(u,h,n);return wc(u,d)}return wc(u,h)},"PHONE_PROVIDER").catch(u=>Promise.reject(u))).phoneSessionInfo.sessionInfo}else{I(s.type==="signin",t,"internal-error");let o=((i=r.multiFactorHint)===null||i===void 0?void 0:i.uid)||r.multiFactorUid;I(o,t,"missing-multi-factor-info");let a={mfaPendingCredential:s.credential,mfaEnrollmentId:o,phoneSignInInfo:{clientType:"CLIENT_TYPE_WEB"}};return(await hn(t,a,"mfaSmsSignIn",async(h,d)=>{if(d.phoneSignInInfo.captchaResponse===un){I(n?.type===di,h,"argument-error");let f=await us(h,d,n);return bc(h,f)}return bc(h,d)},"PHONE_PROVIDER").catch(h=>Promise.reject(h))).phoneResponseInfo.sessionInfo}}else{let s={phoneNumber:r.phoneNumber,clientType:"CLIENT_TYPE_WEB"};return(await hn(t,s,"sendVerificationCode",async(l,u)=>{if(u.captchaResponse===un){I(n?.type===di,l,"argument-error");let h=await us(l,u,n);return yc(l,h)}return yc(l,u)},"PHONE_PROVIDER").catch(l=>Promise.reject(l))).sessionInfo}}finally{n?._reset()}}async function us(t,e,n){I(n.type===di,t,"argument-error");let i=await n.verify();I(typeof i=="string",t,"argument-error");let r=Object.assign({},e);if("phoneEnrollmentInfo"in r){let s=r.phoneEnrollmentInfo.phoneNumber,o=r.phoneEnrollmentInfo.captchaResponse,a=r.phoneEnrollmentInfo.clientType,c=r.phoneEnrollmentInfo.recaptchaVersion;return Object.assign(r,{phoneEnrollmentInfo:{phoneNumber:s,recaptchaToken:i,captchaResponse:o,clientType:a,recaptchaVersion:c}}),r}else if("phoneSignInInfo"in r){let s=r.phoneSignInInfo.captchaResponse,o=r.phoneSignInInfo.clientType,a=r.phoneSignInInfo.recaptchaVersion;return Object.assign(r,{phoneSignInInfo:{recaptchaToken:i,captchaResponse:s,clientType:o,recaptchaVersion:a}}),r}else return Object.assign(r,{recaptchaToken:i}),r}/**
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
 */var En=class t{constructor(e){this.providerId=t.PROVIDER_ID,this.auth=pt(e)}verifyPhoneNumber(e,n){return Vf(this.auth,e,q(n))}static credential(e,n){return mn._fromVerification(e,n)}static credentialFromResult(e){let n=e;return t.credentialFromTaggedObject(n)}static credentialFromError(e){return t.credentialFromTaggedObject(e.customData||{})}static credentialFromTaggedObject({_tokenResponse:e}){if(!e)return null;let{phoneNumber:n,temporaryProof:i}=e;return n&&i?mn._fromTokenResponse(n,i):null}};En.PROVIDER_ID="phone";En.PHONE_SIGN_IN_METHOD="phone";/**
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
 */function ol(t,e){return e?De(e):(I(t._popupRedirectResolver,t,"argument-error"),t._popupRedirectResolver)}/**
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
 */var In=class extends ct{constructor(e){super("custom","custom"),this.params=e}_getIdTokenResponse(e){return Pt(e,this._buildIdpRequest())}_linkToIdToken(e,n){return Pt(e,this._buildIdpRequest(n))}_getReauthenticationResolver(e){return Pt(e,this._buildIdpRequest())}_buildIdpRequest(e){let n={requestUri:this.params.requestUri,sessionId:this.params.sessionId,postBody:this.params.postBody,tenantId:this.params.tenantId,pendingToken:this.params.pendingToken,returnSecureToken:!0,returnIdpCredential:!0};return e&&(n.idToken=e),n}};function Hf(t){return Ef(t.auth,new In(t),t.bypassAuthState)}function jf(t){let{auth:e,user:n}=t;return I(n,e,"internal-error"),wf(n,new In(t),t.bypassAuthState)}async function Bf(t){let{auth:e,user:n}=t;return I(n,e,"internal-error"),vf(n,new In(t),t.bypassAuthState)}/**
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
 */var Oi=class{constructor(e,n,i,r,s=!1){this.auth=e,this.resolver=i,this.user=r,this.bypassAuthState=s,this.pendingPromise=null,this.eventManager=null,this.filter=Array.isArray(n)?n:[n]}execute(){return new Promise(async(e,n)=>{this.pendingPromise={resolve:e,reject:n};try{this.eventManager=await this.resolver._initialize(this.auth),await this.onExecution(),this.eventManager.registerConsumer(this)}catch(i){this.reject(i)}})}async onAuthEvent(e){let{urlResponse:n,sessionId:i,postBody:r,tenantId:s,error:o,type:a}=e;if(o){this.reject(o);return}let c={auth:this.auth,requestUri:n,sessionId:i,tenantId:s||void 0,postBody:r||void 0,user:this.user,bypassAuthState:this.bypassAuthState};try{this.resolve(await this.getIdpTask(a)(c))}catch(l){this.reject(l)}}onError(e){this.reject(e)}getIdpTask(e){switch(e){case"signInViaPopup":case"signInViaRedirect":return Hf;case"linkViaPopup":case"linkViaRedirect":return Bf;case"reauthViaPopup":case"reauthViaRedirect":return jf;default:fe(this.auth,"internal-error")}}resolve(e){Le(this.pendingPromise,"Pending promise was never set"),this.pendingPromise.resolve(e),this.unregisterAndCleanUp()}reject(e){Le(this.pendingPromise,"Pending promise was never set"),this.pendingPromise.reject(e),this.unregisterAndCleanUp()}unregisterAndCleanUp(){this.eventManager&&this.eventManager.unregisterConsumer(this),this.pendingPromise=null,this.cleanUp()}};/**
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
 */var Gf=new at(2e3,1e4);async function Ws(t,e,n){if(le(t.app))return Promise.reject(ve(t,"operation-not-supported-in-this-environment"));let i=pt(t);Md(t,e,_n);let r=ol(i,n);return new Di(i,"signInViaPopup",e,r).executeNotNull()}var Di=class t extends Oi{constructor(e,n,i,r,s){super(e,n,r,s),this.provider=i,this.authWindow=null,this.pollId=null,t.currentPopupAction&&t.currentPopupAction.cancel(),t.currentPopupAction=this}async executeNotNull(){let e=await this.execute();return I(e,this.auth,"internal-error"),e}async onExecution(){Le(this.filter.length===1,"Popup operations only handle one event");let e=Us();this.authWindow=await this.resolver._openPopup(this.auth,this.provider,this.filter[0],e),this.authWindow.associatedEvent=e,this.resolver._originValidation(this.auth).catch(n=>{this.reject(n)}),this.resolver._isIframeWebStorageSupported(this.auth,n=>{n||this.reject(ve(this.auth,"web-storage-unsupported"))}),this.pollUserCancellation()}get eventId(){var e;return((e=this.authWindow)===null||e===void 0?void 0:e.associatedEvent)||null}cancel(){this.reject(ve(this.auth,"cancelled-popup-request"))}cleanUp(){this.authWindow&&this.authWindow.close(),this.pollId&&window.clearTimeout(this.pollId),this.authWindow=null,this.pollId=null,t.currentPopupAction=null}pollUserCancellation(){let e=()=>{var n,i;if(!((i=(n=this.authWindow)===null||n===void 0?void 0:n.window)===null||i===void 0)&&i.closed){this.pollId=window.setTimeout(()=>{this.pollId=null,this.reject(ve(this.auth,"popup-closed-by-user"))},8e3);return}this.pollId=window.setTimeout(e,Gf.get())};e()}};Di.currentPopupAction=null;/**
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
 */var qf="pendingRedirect",fi=new Map,Cs=class extends Oi{constructor(e,n,i=!1){super(e,["signInViaRedirect","linkViaRedirect","reauthViaRedirect","unknown"],n,void 0,i),this.eventId=null}async execute(){let e=fi.get(this.auth._key());if(!e){try{let i=await $f(this.resolver,this.auth)?await super.execute():null;e=()=>Promise.resolve(i)}catch(n){e=()=>Promise.reject(n)}fi.set(this.auth._key(),e)}return this.bypassAuthState||fi.set(this.auth._key(),()=>Promise.resolve(null)),e()}async onAuthEvent(e){if(e.type==="signInViaRedirect")return super.onAuthEvent(e);if(e.type==="unknown"){this.resolve(null);return}if(e.eventId){let n=await this.auth._redirectUserForId(e.eventId);if(n)return this.user=n,super.onAuthEvent(e);this.resolve(null)}}async onExecution(){}cleanUp(){}};async function $f(t,e){let n=Yf(e),i=Kf(t);if(!await i._isAvailable())return!1;let r=await i._get(n)==="true";return await i._remove(n),r}function zf(t,e){fi.set(t._key(),e)}function Kf(t){return De(t._redirectPersistence)}function Yf(t){return hi(qf,t.config.apiKey,t.name)}/**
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
 */async function Jf(t,e,n=!1){if(le(t.app))return Promise.reject(ot(t));let i=pt(t),r=ol(i,e),o=await new Cs(i,r,n).execute();return o&&!n&&(delete o.user._redirectEventId,await i._persistUserIfCurrent(o.user),await i._setRedirectUser(null,e)),o}/**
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
 */var Qf=600*1e3,Ss=class{constructor(e){this.auth=e,this.cachedEventUids=new Set,this.consumers=new Set,this.queuedRedirectEvent=null,this.hasHandledPotentialRedirect=!1,this.lastProcessedEventTime=Date.now()}registerConsumer(e){this.consumers.add(e),this.queuedRedirectEvent&&this.isEventForConsumer(this.queuedRedirectEvent,e)&&(this.sendToConsumer(this.queuedRedirectEvent,e),this.saveEventToCache(this.queuedRedirectEvent),this.queuedRedirectEvent=null)}unregisterConsumer(e){this.consumers.delete(e)}onEvent(e){if(this.hasEventBeenHandled(e))return!1;let n=!1;return this.consumers.forEach(i=>{this.isEventForConsumer(e,i)&&(n=!0,this.sendToConsumer(e,i),this.saveEventToCache(e))}),this.hasHandledPotentialRedirect||!Xf(e)||(this.hasHandledPotentialRedirect=!0,n||(this.queuedRedirectEvent=e,n=!0)),n}sendToConsumer(e,n){var i;if(e.error&&!al(e)){let r=((i=e.error.code)===null||i===void 0?void 0:i.split("auth/")[1])||"internal-error";n.onError(ve(this.auth,r))}else n.onAuthEvent(e)}isEventForConsumer(e,n){let i=n.eventId===null||!!e.eventId&&e.eventId===n.eventId;return n.filter.includes(e.type)&&i}hasEventBeenHandled(e){return Date.now()-this.lastProcessedEventTime>=Qf&&this.cachedEventUids.clear(),this.cachedEventUids.has(Tc(e))}saveEventToCache(e){this.cachedEventUids.add(Tc(e)),this.lastProcessedEventTime=Date.now()}};function Tc(t){return[t.type,t.eventId,t.sessionId,t.tenantId].filter(e=>e).join("-")}function al({type:t,error:e}){return t==="unknown"&&e?.code==="auth/no-auth-event"}function Xf(t){switch(t.type){case"signInViaRedirect":case"linkViaRedirect":case"reauthViaRedirect":return!0;case"unknown":return al(t);default:return!1}}/**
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
 */async function Zf(t,e={}){return te(t,"GET","/v1/projects",e)}/**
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
 */var ep=/^\d{1,3}\.\d{1,3}\.\d{1,3}\.\d{1,3}$/,tp=/^https?/;async function np(t){if(t.config.emulator)return;let{authorizedDomains:e}=await Zf(t);for(let n of e)try{if(ip(n))return}catch{}fe(t,"unauthorized-domain")}function ip(t){let e=ds(),{protocol:n,hostname:i}=new URL(e);if(t.startsWith("chrome-extension://")){let o=new URL(t);return o.hostname===""&&i===""?n==="chrome-extension:"&&t.replace("chrome-extension://","")===e.replace("chrome-extension://",""):n==="chrome-extension:"&&o.hostname===i}if(!tp.test(n))return!1;if(ep.test(t))return i===t;let r=t.replace(/\./g,"\\.");return new RegExp("^(.+\\."+r+"|"+r+")$","i").test(i)}/**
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
 */var rp=new at(3e4,6e4);function Cc(){let t=Ae().___jsl;if(t?.H){for(let e of Object.keys(t.H))if(t.H[e].r=t.H[e].r||[],t.H[e].L=t.H[e].L||[],t.H[e].r=[...t.H[e].L],t.CP)for(let n=0;n<t.CP.length;n++)t.CP[n]=null}}function sp(t){return new Promise((e,n)=>{var i,r,s;function o(){Cc(),gapi.load("gapi.iframes",{callback:()=>{e(gapi.iframes.getContext())},ontimeout:()=>{Cc(),n(ve(t,"network-request-failed"))},timeout:rp.get()})}if(!((r=(i=Ae().gapi)===null||i===void 0?void 0:i.iframes)===null||r===void 0)&&r.Iframe)e(gapi.iframes.getContext());else if(!((s=Ae().gapi)===null||s===void 0)&&s.load)o();else{let a=Yc("iframefcb");return Ae()[a]=()=>{gapi.load?o():n(ve(t,"network-request-failed"))},Kc(`${tf()}?onload=${a}`).catch(c=>n(c))}}).catch(e=>{throw pi=null,e})}var pi=null;function op(t){return pi=pi||sp(t),pi}/**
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
 */var ap=new at(5e3,15e3),cp="__/auth/iframe",lp="emulator/auth/iframe",up={style:{position:"absolute",top:"-100px",width:"1px",height:"1px"},"aria-hidden":"true",tabindex:"-1"},hp=new Map([["identitytoolkit.googleapis.com","p"],["staging-identitytoolkit.sandbox.googleapis.com","s"],["test-identitytoolkit.sandbox.googleapis.com","t"]]);function dp(t){let e=t.config;I(e.authDomain,t,"auth-domain-config-required");let n=e.emulator?Os(e,lp):`https://${t.config.authDomain}/${cp}`,i={apiKey:e.apiKey,appName:t.name,v:qe},r=hp.get(t.config.apiHost);r&&(i.eid=r);let s=t._getFrameworks();return s.length&&(i.fw=s.join(",")),`${n}?${He(i).slice(1)}`}async function fp(t){let e=await op(t),n=Ae().gapi;return I(n,t,"internal-error"),e.open({where:document.body,url:dp(t),messageHandlersFilter:n.iframes.CROSS_ORIGIN_IFRAMES_FILTER,attributes:up,dontclear:!0},i=>new Promise(async(r,s)=>{await i.restyle({setHideOnLeave:!1});let o=ve(t,"network-request-failed"),a=Ae().setTimeout(()=>{s(o)},ap.get());function c(){Ae().clearTimeout(a),r(i)}i.ping(c).then(c,()=>{s(o)})}))}/**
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
 */var pp={location:"yes",resizable:"yes",statusbar:"yes",toolbar:"no"},mp=500,_p=600,gp="_blank",yp="http://localhost",Li=class{constructor(e){this.window=e,this.associatedEvent=null}close(){if(this.window)try{this.window.close()}catch{}}};function vp(t,e,n,i=mp,r=_p){let s=Math.max((window.screen.availHeight-r)/2,0).toString(),o=Math.max((window.screen.availWidth-i)/2,0).toString(),a="",c=Object.assign(Object.assign({},pp),{width:i.toString(),height:r.toString(),top:s,left:o}),l=ee().toLowerCase();n&&(a=Hc(l)?gp:n),Wc(l)&&(e=e||yp,c.scrollbars="yes");let u=Object.entries(c).reduce((d,[f,m])=>`${d}${f}=${m},`,"");if(Yd(l)&&a!=="_self")return wp(e||"",a),new Li(null);let h=window.open(e||"",a,u);I(h,t,"popup-blocked");try{h.focus()}catch{}return new Li(h)}function wp(t,e){let n=document.createElement("a");n.href=t,n.target=e;let i=document.createEvent("MouseEvent");i.initMouseEvent("click",!0,!0,window,1,0,0,0,0,!1,!1,!1,!1,1,null),n.dispatchEvent(i)}/**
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
 */var Ep="__/auth/handler",Ip="emulator/auth/handler",bp=encodeURIComponent("fac");async function Sc(t,e,n,i,r,s){I(t.config.authDomain,t,"auth-domain-config-required"),I(t.config.apiKey,t,"invalid-api-key");let o={apiKey:t.config.apiKey,appName:t.name,authType:n,redirectUrl:i,v:qe,eventId:r};if(e instanceof _n){e.setDefaultLanguage(t.languageCode),o.providerId=e.providerId||"",At(e.getCustomParameters())||(o.customParameters=JSON.stringify(e.getCustomParameters()));for(let[u,h]of Object.entries(s||{}))o[u]=h}if(e instanceof ut){let u=e.getScopes().filter(h=>h!=="");u.length>0&&(o.scopes=u.join(","))}t.tenantId&&(o.tid=t.tenantId);let a=o;for(let u of Object.keys(a))a[u]===void 0&&delete a[u];let c=await t._getAppCheckToken(),l=c?`#${bp}=${encodeURIComponent(c)}`:"";return`${Tp(t)}?${He(a).slice(1)}${l}`}function Tp({config:t}){return t.emulator?Os(t,Ip):`https://${t.authDomain}/${Ep}`}/**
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
 */var hs="webStorageSupport",ks=class{constructor(){this.eventManagers={},this.iframes={},this.originValidationPromises={},this._redirectPersistence=Fs,this._completeRedirectFn=Jf,this._overrideRedirectResult=zf}async _openPopup(e,n,i,r){var s;Le((s=this.eventManagers[e._key()])===null||s===void 0?void 0:s.manager,"_initialize() not called before _openPopup()");let o=await Sc(e,n,i,ds(),r);return vp(e,o,Us())}async _openRedirect(e,n,i,r){await this._originValidation(e);let s=await Sc(e,n,i,ds(),r);return Rf(s),new Promise(()=>{})}_initialize(e){let n=e._key();if(this.eventManagers[n]){let{manager:r,promise:s}=this.eventManagers[n];return r?Promise.resolve(r):(Le(s,"If manager is not set, promise should be"),s)}let i=this.initAndGetManager(e);return this.eventManagers[n]={promise:i},i.catch(()=>{delete this.eventManagers[n]}),i}async initAndGetManager(e){let n=await fp(e),i=new Ss(e);return n.register("authEvent",r=>(I(r?.authEvent,e,"invalid-auth-event"),{status:i.onEvent(r.authEvent)?"ACK":"ERROR"}),gapi.iframes.CROSS_ORIGIN_IFRAMES_FILTER),this.eventManagers[e._key()]={manager:i},this.iframes[e._key()]=n,i}_isIframeWebStorageSupported(e,n){this.iframes[e._key()].send(hs,{type:hs},r=>{var s;let o=(s=r?.[0])===null||s===void 0?void 0:s[hs];o!==void 0&&n(!!o),fe(e,"internal-error")},gapi.iframes.CROSS_ORIGIN_IFRAMES_FILTER)}_originValidation(e){let n=e._key();return this.originValidationPromises[n]||(this.originValidationPromises[n]=np(e)),this.originValidationPromises[n]}get _shouldInitProactively(){return $c()||Vc()||Ls()}},cl=ks,xi=class{constructor(e){this.factorId=e}_process(e,n,i){switch(n.type){case"enroll":return this._finalizeEnroll(e,n.credential,i);case"signin":return this._finalizeSignIn(e,n.credential);default:return ke("unexpected MultiFactorSessionType")}}},As=class t extends xi{constructor(e){super("phone"),this.credential=e}static _fromCredential(e){return new t(e)}_finalizeEnroll(e,n,i){return If(e,{idToken:n,displayName:i,phoneVerificationInfo:this.credential._makeVerificationRequest()})}_finalizeSignIn(e,n){return Uf(e,{mfaPendingCredential:n,phoneVerificationInfo:this.credential._makeVerificationRequest()})}},Mi=class{constructor(){}static assertion(e){return As._fromCredential(e)}};Mi.FACTOR_ID="phone";var Fi=class{static assertionForEnrollment(e,n){return Ui._fromSecret(e,n)}static assertionForSignIn(e,n){return Ui._fromEnrollmentId(e,n)}static async generateSecret(e){var n;let i=e;I(typeof((n=i.user)===null||n===void 0?void 0:n.auth)<"u","internal-error");let r=await bf(i.user.auth,{idToken:i.credential,totpEnrollmentInfo:{}});return Wi._fromStartTotpMfaEnrollmentResponse(r,i.user.auth)}};Fi.FACTOR_ID="totp";var Ui=class t extends xi{constructor(e,n,i){super("totp"),this.otp=e,this.enrollmentId=n,this.secret=i}static _fromSecret(e,n){return new t(n,void 0,e)}static _fromEnrollmentId(e,n){return new t(n,e)}async _finalizeEnroll(e,n,i){return I(typeof this.secret<"u",e,"argument-error"),Tf(e,{idToken:n,displayName:i,totpVerificationInfo:this.secret._makeTotpVerificationInfo(this.otp)})}async _finalizeSignIn(e,n){I(this.enrollmentId!==void 0&&this.otp!==void 0,e,"argument-error");let i={verificationCode:this.otp};return Wf(e,{mfaPendingCredential:n,mfaEnrollmentId:this.enrollmentId,totpVerificationInfo:i})}},Wi=class t{constructor(e,n,i,r,s,o,a){this.sessionInfo=o,this.auth=a,this.secretKey=e,this.hashingAlgorithm=n,this.codeLength=i,this.codeIntervalSeconds=r,this.enrollmentCompletionDeadline=s}static _fromStartTotpMfaEnrollmentResponse(e,n){return new t(e.totpSessionInfo.sharedSecretKey,e.totpSessionInfo.hashingAlgorithm,e.totpSessionInfo.verificationCodeLength,e.totpSessionInfo.periodSec,new Date(e.totpSessionInfo.finalizeEnrollmentTime).toUTCString(),e.totpSessionInfo.sessionInfo,n)}_makeTotpVerificationInfo(e){return{sessionInfo:this.sessionInfo,verificationCode:e}}generateQrCodeUrl(e,n){var i;let r=!1;return(li(e)||li(n))&&(r=!0),r&&(li(e)&&(e=((i=this.auth.currentUser)===null||i===void 0?void 0:i.email)||"unknownuser"),li(n)&&(n=this.auth.name)),`otpauth://totp/${n}:${e}?secret=${this.secretKey}&issuer=${n}&algorithm=${this.hashingAlgorithm}&digits=${this.codeLength}`}};function li(t){return typeof t>"u"||t?.length===0}var kc="@firebase/auth",Ac="1.10.8";/**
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
 */var Rs=class{constructor(e){this.auth=e,this.internalListeners=new Map}getUid(){var e;return this.assertAuthConfigured(),((e=this.auth.currentUser)===null||e===void 0?void 0:e.uid)||null}async getToken(e){return this.assertAuthConfigured(),await this.auth._initializationPromise,this.auth.currentUser?{accessToken:await this.auth.currentUser.getIdToken(e)}:null}addAuthTokenListener(e){if(this.assertAuthConfigured(),this.internalListeners.has(e))return;let n=this.auth.onIdTokenChanged(i=>{e(i?.stsTokenManager.accessToken||null)});this.internalListeners.set(e,n),this.updateProactiveRefresh()}removeAuthTokenListener(e){this.assertAuthConfigured();let n=this.internalListeners.get(e);n&&(this.internalListeners.delete(e),n(),this.updateProactiveRefresh())}assertAuthConfigured(){I(this.auth._initializationPromise,"dependent-sdk-initialized-before-auth")}updateProactiveRefresh(){this.internalListeners.size>0?this.auth._startProactiveRefresh():this.auth._stopProactiveRefresh()}};/**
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
 */function Cp(t){switch(t){case"Node":return"node";case"ReactNative":return"rn";case"Worker":return"webworker";case"Cordova":return"cordova";case"WebExtension":return"web-extension";default:return}}function Sp(t){Ge(new de("auth",(e,{options:n})=>{let i=e.getProvider("app").getImmediate(),r=e.getProvider("heartbeat"),s=e.getProvider("app-check-internal"),{apiKey:o,authDomain:a}=i.options;I(o&&!o.includes(":"),"invalid-api-key",{appName:i.name});let c={apiKey:o,authDomain:a,clientPlatform:t,apiHost:"identitytoolkit.googleapis.com",tokenApiHost:"securetoken.googleapis.com",apiScheme:"https",sdkClientVersion:zc(t)},l=new ys(i,r,s,c);return sf(l,n),l},"PUBLIC").setInstantiationMode("EXPLICIT").setInstanceCreatedCallback((e,n,i)=>{e.getProvider("auth-internal").initialize()})),Ge(new de("auth-internal",e=>{let n=pt(e.getProvider("auth").getImmediate());return(i=>new Rs(i))(n)},"PRIVATE").setInstantiationMode("EXPLICIT")),ye(kc,Ac,Cp(t)),ye(kc,Ac,"esm2017")}/**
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
 */var kp=300,Ap=$r("authIdTokenMaxAge")||kp,Rc=null,Rp=t=>async e=>{let n=e&&await e.getIdTokenResult(),i=n&&(new Date().getTime()-Date.parse(n.issuedAtTime))/1e3;if(i&&i>Ap)return;let r=n?.token;Rc!==r&&(Rc=r,await fetch(t,{method:r?"POST":"DELETE",headers:r?{Authorization:`Bearer ${r}`}:{}}))};function Vs(t=ai()){let e=sn(t,"auth");if(e.isInitialized())return e.getImmediate();let n=Jc(t,{popupRedirectResolver:cl,persistence:[sl,tl,Fs]}),i=$r("authTokenSyncURL");if(i&&typeof isSecureContext=="boolean"&&isSecureContext){let s=new URL(i,location.origin);if(location.origin===s.origin){let o=Rp(s.toString());el(n,o,()=>o(n.currentUser)),Zc(n,a=>o(a))}}let r=Gr("auth");return r&&Hi(n,`http://${r}`),n}function Np(){var t,e;return(e=(t=document.getElementsByTagName("head"))===null||t===void 0?void 0:t[0])!==null&&e!==void 0?e:document}Zd({loadJS(t){return new Promise((e,n)=>{let i=document.createElement("script");i.setAttribute("src",t),i.onload=e,i.onerror=r=>{let s=ve("internal-error");s.customData=r,n(s)},i.type="text/javascript",i.charset="UTF-8",Np().appendChild(i)})},gapiScript:"https://apis.google.com/js/api.js",recaptchaV2Script:"https://www.google.com/recaptcha/api.js",recaptchaEnterpriseScript:"https://www.google.com/recaptcha/enterprise.js?render="});Sp("Browser");var ll="@firebase/database",ul="1.0.20";/**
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
 */var $o="";function Pp(t){$o=t}/**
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
 */var Ks=class{constructor(e){this.domStorage_=e,this.prefix_="firebase:"}set(e,n){n==null?this.domStorage_.removeItem(this.prefixedName_(e)):this.domStorage_.setItem(this.prefixedName_(e),z(n))}get(e){let n=this.domStorage_.getItem(this.prefixedName_(e));return n==null?null:kt(n)}remove(e){this.domStorage_.removeItem(this.prefixedName_(e))}prefixedName_(e){return this.prefix_+e}toString(){return this.domStorage_.toString()}};/**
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
 */var Ys=class{constructor(){this.cache_={},this.isInMemoryStorage=!0}set(e,n){n==null?delete this.cache_[e]:this.cache_[e]=n}get(e){return he(this.cache_,e)?this.cache_[e]:null}remove(e){delete this.cache_[e]}};/**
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
 */var Bl=function(t){try{if(typeof window<"u"&&typeof window[t]<"u"){let e=window[t];return e.setItem("firebase:sentinel","cache"),e.removeItem("firebase:sentinel"),new Ks(e)}}catch{}return new Ys},_t=Bl("localStorage"),Js=Bl("sessionStorage");/**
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
 */var xt=new je("@firebase/database"),Gl=(function(){let t=1;return function(){return t++}})(),ql=function(t){let e=Qa(t),n=new Zn;n.update(e);let i=n.digest();return ei.encodeByteArray(i)},jn=function(...t){let e="";for(let n=0;n<t.length;n++){let i=t[n];Array.isArray(i)||i&&typeof i=="object"&&typeof i.length=="number"?e+=jn.apply(null,i):typeof i=="object"?e+=z(i):e+=i,e+=" "}return e},gt=null,hl=!0,Op=function(t,e){_(!e||t===!0||t===!1,"Can't turn on custom loggers persistently."),t===!0?(xt.logLevel=M.VERBOSE,gt=xt.log.bind(xt),e&&Js.set("logging_enabled",!0)):typeof t=="function"?gt=t:(gt=null,Js.remove("logging_enabled"))},Y=function(...t){if(hl===!0&&(hl=!1,gt===null&&Js.get("logging_enabled")===!0&&Op(!0)),gt){let e=jn.apply(null,t);gt(e)}},Bn=function(t){return function(...e){Y(t,...e)}},Qs=function(...t){let e="FIREBASE INTERNAL ERROR: "+jn(...t);xt.error(e)},Me=function(...t){let e=`FIREBASE FATAL ERROR: ${jn(...t)}`;throw xt.error(e),new Error(e)},oe=function(...t){let e="FIREBASE WARNING: "+jn(...t);xt.warn(e)},Dp=function(){typeof window<"u"&&window.location&&window.location.protocol&&window.location.protocol.indexOf("https:")!==-1&&oe("Insecure Firebase access from a secure page. Please use https in calls to new Firebase().")},gr=function(t){return typeof t=="number"&&(t!==t||t===Number.POSITIVE_INFINITY||t===Number.NEGATIVE_INFINITY)},Lp=function(t){if(Te()||document.readyState==="complete")t();else{let e=!1,n=function(){if(!document.body){setTimeout(n,Math.floor(10));return}e||(e=!0,t())};document.addEventListener?(document.addEventListener("DOMContentLoaded",n,!1),window.addEventListener("load",n,!1)):document.attachEvent&&(document.attachEvent("onreadystatechange",()=>{document.readyState==="complete"&&n()}),window.attachEvent("onload",n))}},vt="[MIN_NAME]",Ze="[MAX_NAME]",It=function(t,e){if(t===e)return 0;if(t===vt||e===Ze)return-1;if(e===vt||t===Ze)return 1;{let n=dl(t),i=dl(e);return n!==null?i!==null?n-i===0?t.length-e.length:n-i:-1:i!==null?1:t<e?-1:1}},xp=function(t,e){return t===e?0:t<e?-1:1},bn=function(t,e){if(e&&t in e)return e[t];throw new Error("Missing required key ("+t+") in object: "+z(e))},zo=function(t){if(typeof t!="object"||t===null)return z(t);let e=[];for(let i in t)e.push(i);e.sort();let n="{";for(let i=0;i<e.length;i++)i!==0&&(n+=","),n+=z(e[i]),n+=":",n+=zo(t[e[i]]);return n+="}",n},$l=function(t,e){let n=t.length;if(n<=e)return[t];let i=[];for(let r=0;r<n;r+=e)r+e>n?i.push(t.substring(r,n)):i.push(t.substring(r,r+e));return i};function J(t,e){for(let n in t)t.hasOwnProperty(n)&&e(n,t[n])}var zl=function(t){_(!gr(t),"Invalid JSON number");let e=11,n=52,i=(1<<e-1)-1,r,s,o,a,c;t===0?(s=0,o=0,r=1/t===-1/0?1:0):(r=t<0,t=Math.abs(t),t>=Math.pow(2,1-i)?(a=Math.min(Math.floor(Math.log(t)/Math.LN2),i),s=a+i,o=Math.round(t*Math.pow(2,n-a)-Math.pow(2,n))):(s=0,o=Math.round(t/Math.pow(2,1-i-n))));let l=[];for(c=n;c;c-=1)l.push(o%2?1:0),o=Math.floor(o/2);for(c=e;c;c-=1)l.push(s%2?1:0),s=Math.floor(s/2);l.push(r?1:0),l.reverse();let u=l.join(""),h="";for(c=0;c<64;c+=8){let d=parseInt(u.substr(c,8),2).toString(16);d.length===1&&(d="0"+d),h=h+d}return h.toLowerCase()},Mp=function(){return!!(typeof window=="object"&&window.chrome&&window.chrome.extension&&!/^chrome/.test(window.location.href))},Fp=function(){return typeof Windows=="object"&&typeof Windows.UI=="object"};function Up(t,e){let n="Unknown Error";t==="too_big"?n="The data requested exceeds the maximum size that can be accessed with a single request.":t==="permission_denied"?n="Client doesn't have permission to access the desired data.":t==="unavailable"&&(n="The service is unavailable");let i=new Error(t+" at "+e._path.toString()+": "+n);return i.code=t.toUpperCase(),i}var Wp=new RegExp("^-?(0*)\\d{1,10}$"),Vp=-2147483648,Hp=2147483647,dl=function(t){if(Wp.test(t)){let e=Number(t);if(e>=Vp&&e<=Hp)return e}return null},Gt=function(t){try{t()}catch(e){setTimeout(()=>{let n=e.stack||"";throw oe("Exception was thrown by user callback.",n),e},Math.floor(0))}},jp=function(){return(typeof window=="object"&&window.navigator&&window.navigator.userAgent||"").search(/googlebot|google webmaster tools|bingbot|yahoo! slurp|baiduspider|yandexbot|duckduckbot/i)>=0},kn=function(t,e){let n=setTimeout(t,e);return typeof n=="number"&&typeof Deno<"u"&&Deno.unrefTimer?Deno.unrefTimer(n):typeof n=="object"&&n.unref&&n.unref(),n};/**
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
 */var Xs=class{constructor(e,n){this.appCheckProvider=n,this.appName=e.name,le(e)&&e.settings.appCheckToken&&(this.serverAppAppCheckToken=e.settings.appCheckToken),this.appCheck=n?.getImmediate({optional:!0}),this.appCheck||n?.get().then(i=>this.appCheck=i)}getToken(e){if(this.serverAppAppCheckToken){if(e)throw new Error("Attempted reuse of `FirebaseServerApp.appCheckToken` after previous usage failed.");return Promise.resolve({token:this.serverAppAppCheckToken})}return this.appCheck?this.appCheck.getToken(e):new Promise((n,i)=>{setTimeout(()=>{this.appCheck?this.getToken(e).then(n,i):n(null)},0)})}addTokenChangeListener(e){var n;(n=this.appCheckProvider)===null||n===void 0||n.get().then(i=>i.addTokenListener(e))}notifyForInvalidToken(){oe(`Provided AppCheck credentials for the app named "${this.appName}" are invalid. This usually indicates your app was not initialized correctly.`)}};/**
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
 */var Zs=class{constructor(e,n,i){this.appName_=e,this.firebaseOptions_=n,this.authProvider_=i,this.auth_=null,this.auth_=i.getImmediate({optional:!0}),this.auth_||i.onInit(r=>this.auth_=r)}getToken(e){return this.auth_?this.auth_.getToken(e).catch(n=>n&&n.code==="auth/token-not-initialized"?(Y("Got auth/token-not-initialized error.  Treating as null token."),null):Promise.reject(n)):new Promise((n,i)=>{setTimeout(()=>{this.auth_?this.getToken(e).then(n,i):n(null)},0)})}addTokenChangeListener(e){this.auth_?this.auth_.addAuthTokenListener(e):this.authProvider_.get().then(n=>n.addAuthTokenListener(e))}removeTokenChangeListener(e){this.authProvider_.get().then(n=>n.removeAuthTokenListener(e))}notifyForInvalidToken(){let e='Provided authentication credentials for the app named "'+this.appName_+'" are invalid. This usually indicates your app was not initialized correctly. ';"credential"in this.firebaseOptions_?e+='Make sure the "credential" property provided to initializeApp() is authorized to access the specified "databaseURL" and is from the correct project.':"serviceAccount"in this.firebaseOptions_?e+='Make sure the "serviceAccount" property provided to initializeApp() is authorized to access the specified "databaseURL" and is from the correct project.':e+='Make sure the "apiKey" and "databaseURL" properties provided to initializeApp() match the values provided for your app at https://console.firebase.google.com/.',oe(e)}},Je=class{constructor(e){this.accessToken=e}getToken(e){return Promise.resolve({accessToken:this.accessToken})}addTokenChangeListener(e){e(this.accessToken)}removeTokenChangeListener(e){}notifyForInvalidToken(){}};Je.OWNER="owner";/**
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
 */var Gi="5",Kl="v",Yl="s",Jl="r",Ql="f",Xl=/(console\.firebase|firebase-console-\w+\.corp|firebase\.corp)\.google\.com/,Zl="ls",eu="p",eo="ac",tu="websocket",nu="long_polling";/**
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
 */var qi=class{constructor(e,n,i,r,s=!1,o="",a=!1,c=!1,l=null){this.secure=n,this.namespace=i,this.webSocketOnly=r,this.nodeAdmin=s,this.persistenceKey=o,this.includeNamespaceInQueryParams=a,this.isUsingEmulator=c,this.emulatorOptions=l,this._host=e.toLowerCase(),this._domain=this._host.substr(this._host.indexOf(".")+1),this.internalHost=_t.get("host:"+e)||this._host}isCacheableHost(){return this.internalHost.substr(0,2)==="s-"}isCustomHost(){return this._domain!=="firebaseio.com"&&this._domain!=="firebaseio-demo.com"}get host(){return this._host}set host(e){e!==this.internalHost&&(this.internalHost=e,this.isCacheableHost()&&_t.set("host:"+this._host,this.internalHost))}toString(){let e=this.toURLString();return this.persistenceKey&&(e+="<"+this.persistenceKey+">"),e}toURLString(){let e=this.secure?"https://":"http://",n=this.includeNamespaceInQueryParams?`?ns=${this.namespace}`:"";return`${e}${this.host}/${n}`}};function Bp(t){return t.host!==t.internalHost||t.isCustomHost()||t.includeNamespaceInQueryParams}function iu(t,e,n){_(typeof e=="string","typeof type must == string"),_(typeof n=="object","typeof params must == object");let i;if(e===tu)i=(t.secure?"wss://":"ws://")+t.internalHost+"/.ws?";else if(e===nu)i=(t.secure?"https://":"http://")+t.internalHost+"/.lp?";else throw new Error("Unknown connection type: "+e);Bp(t)&&(n.ns=t.namespace);let r=[];return J(n,(s,o)=>{r.push(s+"="+o)}),i+r.join("&")}/**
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
 */var to=class{constructor(){this.counters_={}}incrementCounter(e,n=1){he(this.counters_,e)||(this.counters_[e]=0),this.counters_[e]+=n}get(){return Ua(this.counters_)}};/**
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
 */var Hs={},js={};function Ko(t){let e=t.toString();return Hs[e]||(Hs[e]=new to),Hs[e]}function Gp(t,e){let n=t.toString();return js[n]||(js[n]=e()),js[n]}/**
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
 */var no=class{constructor(e){this.onMessage_=e,this.pendingResponses=[],this.currentResponseNum=0,this.closeAfterResponse=-1,this.onClose=null}closeAfter(e,n){this.closeAfterResponse=e,this.onClose=n,this.closeAfterResponse<this.currentResponseNum&&(this.onClose(),this.onClose=null)}handleResponse(e,n){for(this.pendingResponses[e]=n;this.pendingResponses[this.currentResponseNum];){let i=this.pendingResponses[this.currentResponseNum];delete this.pendingResponses[this.currentResponseNum];for(let r=0;r<i.length;++r)i[r]&&Gt(()=>{this.onMessage_(i[r])});if(this.currentResponseNum===this.closeAfterResponse){this.onClose&&(this.onClose(),this.onClose=null);break}this.currentResponseNum++}}};/**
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
 */var fl="start",qp="close",$p="pLPCommand",zp="pRTLPCB",ru="id",su="pw",ou="ser",Kp="cb",Yp="seg",Jp="ts",Qp="d",Xp="dframe",au=1870,cu=30,Zp=au-cu,em=25e3,tm=3e4,io=class t{constructor(e,n,i,r,s,o,a){this.connId=e,this.repoInfo=n,this.applicationId=i,this.appCheckToken=r,this.authToken=s,this.transportSessionId=o,this.lastSessionId=a,this.bytesSent=0,this.bytesReceived=0,this.everConnected_=!1,this.log_=Bn(e),this.stats_=Ko(n),this.urlFn=c=>(this.appCheckToken&&(c[eo]=this.appCheckToken),iu(n,nu,c))}open(e,n){this.curSegmentNum=0,this.onDisconnect_=n,this.myPacketOrderer=new no(e),this.isClosed_=!1,this.connectTimeoutTimer_=setTimeout(()=>{this.log_("Timed out trying to connect."),this.onClosed_(),this.connectTimeoutTimer_=null},Math.floor(tm)),Lp(()=>{if(this.isClosed_)return;this.scriptTagHolder=new ro((...s)=>{let[o,a,c,l,u]=s;if(this.incrementIncomingBytes_(s),!!this.scriptTagHolder)if(this.connectTimeoutTimer_&&(clearTimeout(this.connectTimeoutTimer_),this.connectTimeoutTimer_=null),this.everConnected_=!0,o===fl)this.id=a,this.password=c;else if(o===qp)a?(this.scriptTagHolder.sendNewPolls=!1,this.myPacketOrderer.closeAfter(a,()=>{this.onClosed_()})):this.onClosed_();else throw new Error("Unrecognized command received: "+o)},(...s)=>{let[o,a]=s;this.incrementIncomingBytes_(s),this.myPacketOrderer.handleResponse(o,a)},()=>{this.onClosed_()},this.urlFn);let i={};i[fl]="t",i[ou]=Math.floor(Math.random()*1e8),this.scriptTagHolder.uniqueCallbackIdentifier&&(i[Kp]=this.scriptTagHolder.uniqueCallbackIdentifier),i[Kl]=Gi,this.transportSessionId&&(i[Yl]=this.transportSessionId),this.lastSessionId&&(i[Zl]=this.lastSessionId),this.applicationId&&(i[eu]=this.applicationId),this.appCheckToken&&(i[eo]=this.appCheckToken),typeof location<"u"&&location.hostname&&Xl.test(location.hostname)&&(i[Jl]=Ql);let r=this.urlFn(i);this.log_("Connecting via long-poll to "+r),this.scriptTagHolder.addTag(r,()=>{})})}start(){this.scriptTagHolder.startLongPoll(this.id,this.password),this.addDisconnectPingFrame(this.id,this.password)}static forceAllow(){t.forceAllow_=!0}static forceDisallow(){t.forceDisallow_=!0}static isAvailable(){return Te()?!1:t.forceAllow_?!0:!t.forceDisallow_&&typeof document<"u"&&document.createElement!=null&&!Mp()&&!Fp()}markConnectionHealthy(){}shutdown_(){this.isClosed_=!0,this.scriptTagHolder&&(this.scriptTagHolder.close(),this.scriptTagHolder=null),this.myDisconnFrame&&(document.body.removeChild(this.myDisconnFrame),this.myDisconnFrame=null),this.connectTimeoutTimer_&&(clearTimeout(this.connectTimeoutTimer_),this.connectTimeoutTimer_=null)}onClosed_(){this.isClosed_||(this.log_("Longpoll is closing itself"),this.shutdown_(),this.onDisconnect_&&(this.onDisconnect_(this.everConnected_),this.onDisconnect_=null))}close(){this.isClosed_||(this.log_("Longpoll is being closed."),this.shutdown_())}send(e){let n=z(e);this.bytesSent+=n.length,this.stats_.incrementCounter("bytes_sent",n.length);let i=jr(n),r=$l(i,Zp);for(let s=0;s<r.length;s++)this.scriptTagHolder.enqueueSegment(this.curSegmentNum,r.length,r[s]),this.curSegmentNum++}addDisconnectPingFrame(e,n){if(Te())return;this.myDisconnFrame=document.createElement("iframe");let i={};i[Xp]="t",i[ru]=e,i[su]=n,this.myDisconnFrame.src=this.urlFn(i),this.myDisconnFrame.style.display="none",document.body.appendChild(this.myDisconnFrame)}incrementIncomingBytes_(e){let n=z(e).length;this.bytesReceived+=n,this.stats_.incrementCounter("bytes_received",n)}},ro=class t{constructor(e,n,i,r){if(this.onDisconnect=i,this.urlFn=r,this.outstandingRequests=new Set,this.pendingSegs=[],this.currentSerial=Math.floor(Math.random()*1e8),this.sendNewPolls=!0,Te())this.commandCB=e,this.onMessageCB=n;else{this.uniqueCallbackIdentifier=Gl(),window[$p+this.uniqueCallbackIdentifier]=e,window[zp+this.uniqueCallbackIdentifier]=n,this.myIFrame=t.createIFrame_();let s="";this.myIFrame.src&&this.myIFrame.src.substr(0,11)==="javascript:"&&(s='<script>document.domain="'+document.domain+'";<\/script>');let o="<html><body>"+s+"</body></html>";try{this.myIFrame.doc.open(),this.myIFrame.doc.write(o),this.myIFrame.doc.close()}catch(a){Y("frame writing exception"),a.stack&&Y(a.stack),Y(a)}}}static createIFrame_(){let e=document.createElement("iframe");if(e.style.display="none",document.body){document.body.appendChild(e);try{e.contentWindow.document||Y("No IE domain setting required")}catch{let i=document.domain;e.src="javascript:void((function(){document.open();document.domain='"+i+"';document.close();})())"}}else throw"Document body has not initialized. Wait to initialize Firebase until after the document is ready.";return e.contentDocument?e.doc=e.contentDocument:e.contentWindow?e.doc=e.contentWindow.document:e.document&&(e.doc=e.document),e}close(){this.alive=!1,this.myIFrame&&(this.myIFrame.doc.body.textContent="",setTimeout(()=>{this.myIFrame!==null&&(document.body.removeChild(this.myIFrame),this.myIFrame=null)},Math.floor(0)));let e=this.onDisconnect;e&&(this.onDisconnect=null,e())}startLongPoll(e,n){for(this.myID=e,this.myPW=n,this.alive=!0;this.newRequest_(););}newRequest_(){if(this.alive&&this.sendNewPolls&&this.outstandingRequests.size<(this.pendingSegs.length>0?2:1)){this.currentSerial++;let e={};e[ru]=this.myID,e[su]=this.myPW,e[ou]=this.currentSerial;let n=this.urlFn(e),i="",r=0;for(;this.pendingSegs.length>0&&this.pendingSegs[0].d.length+cu+i.length<=au;){let o=this.pendingSegs.shift();i=i+"&"+Yp+r+"="+o.seg+"&"+Jp+r+"="+o.ts+"&"+Qp+r+"="+o.d,r++}return n=n+i,this.addLongPollTag_(n,this.currentSerial),!0}else return!1}enqueueSegment(e,n,i){this.pendingSegs.push({seg:e,ts:n,d:i}),this.alive&&this.newRequest_()}addLongPollTag_(e,n){this.outstandingRequests.add(n);let i=()=>{this.outstandingRequests.delete(n),this.newRequest_()},r=setTimeout(i,Math.floor(em)),s=()=>{clearTimeout(r),i()};this.addTag(e,s)}addTag(e,n){Te()?this.doNodeLongPoll(e,n):setTimeout(()=>{try{if(!this.sendNewPolls)return;let i=this.myIFrame.doc.createElement("script");i.type="text/javascript",i.async=!0,i.src=e,i.onload=i.onreadystatechange=function(){let r=i.readyState;(!r||r==="loaded"||r==="complete")&&(i.onload=i.onreadystatechange=null,i.parentNode&&i.parentNode.removeChild(i),n())},i.onerror=()=>{Y("Long-poll script failed to load: "+e),this.sendNewPolls=!1,this.close()},this.myIFrame.doc.body.appendChild(i)}catch{}},Math.floor(1))}};/**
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
 */var nm=16384,im=45e3,$i=null;typeof MozWebSocket<"u"?$i=MozWebSocket:typeof WebSocket<"u"&&($i=WebSocket);var xe=class t{constructor(e,n,i,r,s,o,a){this.connId=e,this.applicationId=i,this.appCheckToken=r,this.authToken=s,this.keepaliveTimer=null,this.frames=null,this.totalFrames=0,this.bytesSent=0,this.bytesReceived=0,this.log_=Bn(this.connId),this.stats_=Ko(n),this.connURL=t.connectionURL_(n,o,a,r,i),this.nodeAdmin=n.nodeAdmin}static connectionURL_(e,n,i,r,s){let o={};return o[Kl]=Gi,!Te()&&typeof location<"u"&&location.hostname&&Xl.test(location.hostname)&&(o[Jl]=Ql),n&&(o[Yl]=n),i&&(o[Zl]=i),r&&(o[eo]=r),s&&(o[eu]=s),iu(e,tu,o)}open(e,n){this.onDisconnect=n,this.onMessage=e,this.log_("Websocket connecting to "+this.connURL),this.everConnected_=!1,_t.set("previous_websocket_failure",!0);try{let i;if(Te()){let r=this.nodeAdmin?"AdminNode":"Node";i={headers:{"User-Agent":`Firebase/${Gi}/${$o}/${process.platform}/${r}`,"X-Firebase-GMPID":this.applicationId||""}},this.authToken&&(i.headers.Authorization=`Bearer ${this.authToken}`),this.appCheckToken&&(i.headers["X-Firebase-AppCheck"]=this.appCheckToken);let s=process.env,o=this.connURL.indexOf("wss://")===0?s.HTTPS_PROXY||s.https_proxy:s.HTTP_PROXY||s.http_proxy;o&&(i.proxy={origin:o})}this.mySock=new $i(this.connURL,[],i)}catch(i){this.log_("Error instantiating WebSocket.");let r=i.message||i.data;r&&this.log_(r),this.onClosed_();return}this.mySock.onopen=()=>{this.log_("Websocket connected."),this.everConnected_=!0},this.mySock.onclose=()=>{this.log_("Websocket connection was disconnected."),this.mySock=null,this.onClosed_()},this.mySock.onmessage=i=>{this.handleIncomingFrame(i)},this.mySock.onerror=i=>{this.log_("WebSocket error.  Closing connection.");let r=i.message||i.data;r&&this.log_(r),this.onClosed_()}}start(){}static forceDisallow(){t.forceDisallow_=!0}static isAvailable(){let e=!1;if(typeof navigator<"u"&&navigator.userAgent){let n=/Android ([0-9]{0,}\.[0-9]{0,})/,i=navigator.userAgent.match(n);i&&i.length>1&&parseFloat(i[1])<4.4&&(e=!0)}return!e&&$i!==null&&!t.forceDisallow_}static previouslyFailed(){return _t.isInMemoryStorage||_t.get("previous_websocket_failure")===!0}markConnectionHealthy(){_t.remove("previous_websocket_failure")}appendFrame_(e){if(this.frames.push(e),this.frames.length===this.totalFrames){let n=this.frames.join("");this.frames=null;let i=kt(n);this.onMessage(i)}}handleNewFrameCount_(e){this.totalFrames=e,this.frames=[]}extractFrameCount_(e){if(_(this.frames===null,"We already have a frame buffer"),e.length<=6){let n=Number(e);if(!isNaN(n))return this.handleNewFrameCount_(n),null}return this.handleNewFrameCount_(1),e}handleIncomingFrame(e){if(this.mySock===null)return;let n=e.data;if(this.bytesReceived+=n.length,this.stats_.incrementCounter("bytes_received",n.length),this.resetKeepAlive(),this.frames!==null)this.appendFrame_(n);else{let i=this.extractFrameCount_(n);i!==null&&this.appendFrame_(i)}}send(e){this.resetKeepAlive();let n=z(e);this.bytesSent+=n.length,this.stats_.incrementCounter("bytes_sent",n.length);let i=$l(n,nm);i.length>1&&this.sendString_(String(i.length));for(let r=0;r<i.length;r++)this.sendString_(i[r])}shutdown_(){this.isClosed_=!0,this.keepaliveTimer&&(clearInterval(this.keepaliveTimer),this.keepaliveTimer=null),this.mySock&&(this.mySock.close(),this.mySock=null)}onClosed_(){this.isClosed_||(this.log_("WebSocket is closing itself"),this.shutdown_(),this.onDisconnect&&(this.onDisconnect(this.everConnected_),this.onDisconnect=null))}close(){this.isClosed_||(this.log_("WebSocket is being closed"),this.shutdown_())}resetKeepAlive(){clearInterval(this.keepaliveTimer),this.keepaliveTimer=setInterval(()=>{this.mySock&&this.sendString_("0"),this.resetKeepAlive()},Math.floor(im))}sendString_(e){try{this.mySock.send(e)}catch(n){this.log_("Exception thrown from WebSocket.send():",n.message||n.data,"Closing connection."),setTimeout(this.onClosed_.bind(this),0)}}};xe.responsesRequiredToBeHealthy=2;xe.healthyTimeout=3e4;/**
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
 */var zi=class t{static get ALL_TRANSPORTS(){return[io,xe]}static get IS_TRANSPORT_INITIALIZED(){return this.globalTransportInitialized_}constructor(e){this.initTransports_(e)}initTransports_(e){let n=xe&&xe.isAvailable(),i=n&&!xe.previouslyFailed();if(e.webSocketOnly&&(n||oe("wss:// URL used, but browser isn't known to support websockets.  Trying anyway."),i=!0),i)this.transports_=[xe];else{let r=this.transports_=[];for(let s of t.ALL_TRANSPORTS)s&&s.isAvailable()&&r.push(s);t.globalTransportInitialized_=!0}}initialTransport(){if(this.transports_.length>0)return this.transports_[0];throw new Error("No transports available")}upgradeTransport(){return this.transports_.length>1?this.transports_[1]:null}};zi.globalTransportInitialized_=!1;/**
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
 */var rm=6e4,sm=5e3,om=10*1024,am=100*1024,Bs="t",pl="d",cm="s",ml="r",lm="e",_l="o",gl="a",yl="n",vl="p",um="h",so=class{constructor(e,n,i,r,s,o,a,c,l,u){this.id=e,this.repoInfo_=n,this.applicationId_=i,this.appCheckToken_=r,this.authToken_=s,this.onMessage_=o,this.onReady_=a,this.onDisconnect_=c,this.onKill_=l,this.lastSessionId=u,this.connectionCount=0,this.pendingDataMessages=[],this.state_=0,this.log_=Bn("c:"+this.id+":"),this.transportManager_=new zi(n),this.log_("Connection created"),this.start_()}start_(){let e=this.transportManager_.initialTransport();this.conn_=new e(this.nextTransportId_(),this.repoInfo_,this.applicationId_,this.appCheckToken_,this.authToken_,null,this.lastSessionId),this.primaryResponsesRequired_=e.responsesRequiredToBeHealthy||0;let n=this.connReceiver_(this.conn_),i=this.disconnReceiver_(this.conn_);this.tx_=this.conn_,this.rx_=this.conn_,this.secondaryConn_=null,this.isHealthy_=!1,setTimeout(()=>{this.conn_&&this.conn_.open(n,i)},Math.floor(0));let r=e.healthyTimeout||0;r>0&&(this.healthyTimeout_=kn(()=>{this.healthyTimeout_=null,this.isHealthy_||(this.conn_&&this.conn_.bytesReceived>am?(this.log_("Connection exceeded healthy timeout but has received "+this.conn_.bytesReceived+" bytes.  Marking connection healthy."),this.isHealthy_=!0,this.conn_.markConnectionHealthy()):this.conn_&&this.conn_.bytesSent>om?this.log_("Connection exceeded healthy timeout but has sent "+this.conn_.bytesSent+" bytes.  Leaving connection alive."):(this.log_("Closing unhealthy connection after timeout."),this.close()))},Math.floor(r)))}nextTransportId_(){return"c:"+this.id+":"+this.connectionCount++}disconnReceiver_(e){return n=>{e===this.conn_?this.onConnectionLost_(n):e===this.secondaryConn_?(this.log_("Secondary connection lost."),this.onSecondaryConnectionLost_()):this.log_("closing an old connection")}}connReceiver_(e){return n=>{this.state_!==2&&(e===this.rx_?this.onPrimaryMessageReceived_(n):e===this.secondaryConn_?this.onSecondaryMessageReceived_(n):this.log_("message on old connection"))}}sendRequest(e){let n={t:"d",d:e};this.sendData_(n)}tryCleanupConnection(){this.tx_===this.secondaryConn_&&this.rx_===this.secondaryConn_&&(this.log_("cleaning up and promoting a connection: "+this.secondaryConn_.connId),this.conn_=this.secondaryConn_,this.secondaryConn_=null)}onSecondaryControl_(e){if(Bs in e){let n=e[Bs];n===gl?this.upgradeIfSecondaryHealthy_():n===ml?(this.log_("Got a reset on secondary, closing it"),this.secondaryConn_.close(),(this.tx_===this.secondaryConn_||this.rx_===this.secondaryConn_)&&this.close()):n===_l&&(this.log_("got pong on secondary."),this.secondaryResponsesRequired_--,this.upgradeIfSecondaryHealthy_())}}onSecondaryMessageReceived_(e){let n=bn("t",e),i=bn("d",e);if(n==="c")this.onSecondaryControl_(i);else if(n==="d")this.pendingDataMessages.push(i);else throw new Error("Unknown protocol layer: "+n)}upgradeIfSecondaryHealthy_(){this.secondaryResponsesRequired_<=0?(this.log_("Secondary connection is healthy."),this.isHealthy_=!0,this.secondaryConn_.markConnectionHealthy(),this.proceedWithUpgrade_()):(this.log_("sending ping on secondary."),this.secondaryConn_.send({t:"c",d:{t:vl,d:{}}}))}proceedWithUpgrade_(){this.secondaryConn_.start(),this.log_("sending client ack on secondary"),this.secondaryConn_.send({t:"c",d:{t:gl,d:{}}}),this.log_("Ending transmission on primary"),this.conn_.send({t:"c",d:{t:yl,d:{}}}),this.tx_=this.secondaryConn_,this.tryCleanupConnection()}onPrimaryMessageReceived_(e){let n=bn("t",e),i=bn("d",e);n==="c"?this.onControl_(i):n==="d"&&this.onDataMessage_(i)}onDataMessage_(e){this.onPrimaryResponse_(),this.onMessage_(e)}onPrimaryResponse_(){this.isHealthy_||(this.primaryResponsesRequired_--,this.primaryResponsesRequired_<=0&&(this.log_("Primary connection is healthy."),this.isHealthy_=!0,this.conn_.markConnectionHealthy()))}onControl_(e){let n=bn(Bs,e);if(pl in e){let i=e[pl];if(n===um){let r=Object.assign({},i);this.repoInfo_.isUsingEmulator&&(r.h=this.repoInfo_.host),this.onHandshake_(r)}else if(n===yl){this.log_("recvd end transmission on primary"),this.rx_=this.secondaryConn_;for(let r=0;r<this.pendingDataMessages.length;++r)this.onDataMessage_(this.pendingDataMessages[r]);this.pendingDataMessages=[],this.tryCleanupConnection()}else n===cm?this.onConnectionShutdown_(i):n===ml?this.onReset_(i):n===lm?Qs("Server Error: "+i):n===_l?(this.log_("got pong on primary."),this.onPrimaryResponse_(),this.sendPingOnPrimaryIfNecessary_()):Qs("Unknown control packet command: "+n)}}onHandshake_(e){let n=e.ts,i=e.v,r=e.h;this.sessionId=e.s,this.repoInfo_.host=r,this.state_===0&&(this.conn_.start(),this.onConnectionEstablished_(this.conn_,n),Gi!==i&&oe("Protocol version mismatch detected"),this.tryStartUpgrade_())}tryStartUpgrade_(){let e=this.transportManager_.upgradeTransport();e&&this.startUpgrade_(e)}startUpgrade_(e){this.secondaryConn_=new e(this.nextTransportId_(),this.repoInfo_,this.applicationId_,this.appCheckToken_,this.authToken_,this.sessionId),this.secondaryResponsesRequired_=e.responsesRequiredToBeHealthy||0;let n=this.connReceiver_(this.secondaryConn_),i=this.disconnReceiver_(this.secondaryConn_);this.secondaryConn_.open(n,i),kn(()=>{this.secondaryConn_&&(this.log_("Timed out trying to upgrade."),this.secondaryConn_.close())},Math.floor(rm))}onReset_(e){this.log_("Reset packet received.  New host: "+e),this.repoInfo_.host=e,this.state_===1?this.close():(this.closeConnections_(),this.start_())}onConnectionEstablished_(e,n){this.log_("Realtime connection established."),this.conn_=e,this.state_=1,this.onReady_&&(this.onReady_(n,this.sessionId),this.onReady_=null),this.primaryResponsesRequired_===0?(this.log_("Primary connection is healthy."),this.isHealthy_=!0):kn(()=>{this.sendPingOnPrimaryIfNecessary_()},Math.floor(sm))}sendPingOnPrimaryIfNecessary_(){!this.isHealthy_&&this.state_===1&&(this.log_("sending ping on primary."),this.sendData_({t:"c",d:{t:vl,d:{}}}))}onSecondaryConnectionLost_(){let e=this.secondaryConn_;this.secondaryConn_=null,(this.tx_===e||this.rx_===e)&&this.close()}onConnectionLost_(e){this.conn_=null,!e&&this.state_===0?(this.log_("Realtime connection failed."),this.repoInfo_.isCacheableHost()&&(_t.remove("host:"+this.repoInfo_.host),this.repoInfo_.internalHost=this.repoInfo_.host)):this.state_===1&&this.log_("Realtime connection lost."),this.close()}onConnectionShutdown_(e){this.log_("Connection shutdown command received. Shutting down..."),this.onKill_&&(this.onKill_(e),this.onKill_=null),this.onDisconnect_=null,this.close()}sendData_(e){if(this.state_!==1)throw"Connection is not connected";this.tx_.send(e)}close(){this.state_!==2&&(this.log_("Closing realtime connection."),this.state_=2,this.closeConnections_(),this.onDisconnect_&&(this.onDisconnect_(),this.onDisconnect_=null))}closeConnections_(){this.log_("Shutting down all connections"),this.conn_&&(this.conn_.close(),this.conn_=null),this.secondaryConn_&&(this.secondaryConn_.close(),this.secondaryConn_=null),this.healthyTimeout_&&(clearTimeout(this.healthyTimeout_),this.healthyTimeout_=null)}};/**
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
 */var wl=32,El=768,D=class{constructor(e,n){if(n===void 0){this.pieces_=e.split("/");let i=0;for(let r=0;r<this.pieces_.length;r++)this.pieces_[r].length>0&&(this.pieces_[i]=this.pieces_[r],i++);this.pieces_.length=i,this.pieceNum_=0}else this.pieces_=e,this.pieceNum_=n}toString(){let e="";for(let n=this.pieceNum_;n<this.pieces_.length;n++)this.pieces_[n]!==""&&(e+="/"+this.pieces_[n]);return e||"/"}};function O(){return new D("")}function A(t){return t.pieceNum_>=t.pieces_.length?null:t.pieces_[t.pieceNum_]}function et(t){return t.pieces_.length-t.pieceNum_}function U(t){let e=t.pieceNum_;return e<t.pieces_.length&&e++,new D(t.pieces_,e)}function Yo(t){return t.pieceNum_<t.pieces_.length?t.pieces_[t.pieces_.length-1]:null}function hm(t){let e="";for(let n=t.pieceNum_;n<t.pieces_.length;n++)t.pieces_[n]!==""&&(e+="/"+encodeURIComponent(String(t.pieces_[n])));return e||"/"}function Pn(t,e=0){return t.pieces_.slice(t.pieceNum_+e)}function lu(t){if(t.pieceNum_>=t.pieces_.length)return null;let e=[];for(let n=t.pieceNum_;n<t.pieces_.length-1;n++)e.push(t.pieces_[n]);return new D(e,0)}function j(t,e){let n=[];for(let i=t.pieceNum_;i<t.pieces_.length;i++)n.push(t.pieces_[i]);if(e instanceof D)for(let i=e.pieceNum_;i<e.pieces_.length;i++)n.push(e.pieces_[i]);else{let i=e.split("/");for(let r=0;r<i.length;r++)i[r].length>0&&n.push(i[r])}return new D(n,0)}function R(t){return t.pieceNum_>=t.pieces_.length}function se(t,e){let n=A(t),i=A(e);if(n===null)return e;if(n===i)return se(U(t),U(e));throw new Error("INTERNAL ERROR: innerPath ("+e+") is not within outerPath ("+t+")")}function dm(t,e){let n=Pn(t,0),i=Pn(e,0);for(let r=0;r<n.length&&r<i.length;r++){let s=It(n[r],i[r]);if(s!==0)return s}return n.length===i.length?0:n.length<i.length?-1:1}function Jo(t,e){if(et(t)!==et(e))return!1;for(let n=t.pieceNum_,i=e.pieceNum_;n<=t.pieces_.length;n++,i++)if(t.pieces_[n]!==e.pieces_[i])return!1;return!0}function pe(t,e){let n=t.pieceNum_,i=e.pieceNum_;if(et(t)>et(e))return!1;for(;n<t.pieces_.length;){if(t.pieces_[n]!==e.pieces_[i])return!1;++n,++i}return!0}var oo=class{constructor(e,n){this.errorPrefix_=n,this.parts_=Pn(e,0),this.byteLength_=Math.max(1,this.parts_.length);for(let i=0;i<this.parts_.length;i++)this.byteLength_+=tn(this.parts_[i]);uu(this)}};function fm(t,e){t.parts_.length>0&&(t.byteLength_+=1),t.parts_.push(e),t.byteLength_+=tn(e),uu(t)}function pm(t){let e=t.parts_.pop();t.byteLength_-=tn(e),t.parts_.length>0&&(t.byteLength_-=1)}function uu(t){if(t.byteLength_>El)throw new Error(t.errorPrefix_+"has a key path longer than "+El+" bytes ("+t.byteLength_+").");if(t.parts_.length>wl)throw new Error(t.errorPrefix_+"path specified exceeds the maximum depth that can be written ("+wl+") or object contains a cycle "+mt(t))}function mt(t){return t.parts_.length===0?"":"in property '"+t.parts_.join(".")+"'"}/**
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
 */var ao=class t extends Yi{static getInstance(){return new t}constructor(){super(["visible"]);let e,n;typeof document<"u"&&typeof document.addEventListener<"u"&&(typeof document.hidden<"u"?(n="visibilitychange",e="hidden"):typeof document.mozHidden<"u"?(n="mozvisibilitychange",e="mozHidden"):typeof document.msHidden<"u"?(n="msvisibilitychange",e="msHidden"):typeof document.webkitHidden<"u"&&(n="webkitvisibilitychange",e="webkitHidden")),this.visible_=!0,n&&document.addEventListener(n,()=>{let i=!document[e];i!==this.visible_&&(this.visible_=i,this.trigger("visible",i))},!1)}getInitialEvent(e){return _(e==="visible","Unknown event type: "+e),[this.visible_]}};/**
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
 */var Tn=1e3,mm=300*1e3,Il=30*1e3,_m=1.3,gm=3e4,ym="server_kill",bl=3,wt=class t extends Ki{constructor(e,n,i,r,s,o,a,c){if(super(),this.repoInfo_=e,this.applicationId_=n,this.onDataUpdate_=i,this.onConnectStatus_=r,this.onServerInfoUpdate_=s,this.authTokenProvider_=o,this.appCheckTokenProvider_=a,this.authOverride_=c,this.id=t.nextPersistentConnectionId_++,this.log_=Bn("p:"+this.id+":"),this.interruptReasons_={},this.listens=new Map,this.outstandingPuts_=[],this.outstandingGets_=[],this.outstandingPutCount_=0,this.outstandingGetCount_=0,this.onDisconnectRequestQueue_=[],this.connected_=!1,this.reconnectDelay_=Tn,this.maxReconnectDelay_=mm,this.securityDebugCallback_=null,this.lastSessionId=null,this.establishConnectionTimer_=null,this.visible_=!1,this.requestCBHash_={},this.requestNumber_=0,this.realtime_=null,this.authToken_=null,this.appCheckToken_=null,this.forceTokenRefresh_=!1,this.invalidAuthTokenCount_=0,this.invalidAppCheckTokenCount_=0,this.firstConnection_=!0,this.lastConnectionAttemptTime_=null,this.lastConnectionEstablishedTime_=null,c&&!Te())throw new Error("Auth override specified in options, but not supported on non Node.js platforms");ao.getInstance().on("visible",this.onVisible_,this),e.host.indexOf("fblocal")===-1&&Ji.getInstance().on("online",this.onOnline_,this)}sendRequest(e,n,i){let r=++this.requestNumber_,s={r,a:e,b:n};this.log_(z(s)),_(this.connected_,"sendRequest call when we're not connected not allowed."),this.realtime_.sendRequest(s),i&&(this.requestCBHash_[r]=i)}get(e){this.initConnection_();let n=new ie,r={action:"g",request:{p:e._path.toString(),q:e._queryObject},onComplete:o=>{let a=o.d;o.s==="ok"?n.resolve(a):n.reject(a)}};this.outstandingGets_.push(r),this.outstandingGetCount_++;let s=this.outstandingGets_.length-1;return this.connected_&&this.sendGet_(s),n.promise}listen(e,n,i,r){this.initConnection_();let s=e._queryIdentifier,o=e._path.toString();this.log_("Listen called for "+o+" "+s),this.listens.has(o)||this.listens.set(o,new Map),_(e._queryParams.isDefault()||!e._queryParams.loadsAllData(),"listen() called for non-default but complete query"),_(!this.listens.get(o).has(s),"listen() called twice for same path/queryId.");let a={onComplete:r,hashFn:n,query:e,tag:i};this.listens.get(o).set(s,a),this.connected_&&this.sendListen_(a)}sendGet_(e){let n=this.outstandingGets_[e];this.sendRequest("g",n.request,i=>{delete this.outstandingGets_[e],this.outstandingGetCount_--,this.outstandingGetCount_===0&&(this.outstandingGets_=[]),n.onComplete&&n.onComplete(i)})}sendListen_(e){let n=e.query,i=n._path.toString(),r=n._queryIdentifier;this.log_("Listen on "+i+" for "+r);let s={p:i},o="q";e.tag&&(s.q=n._queryObject,s.t=e.tag),s.h=e.hashFn(),this.sendRequest(o,s,a=>{let c=a.d,l=a.s;t.warnOnListenWarnings_(c,n),(this.listens.get(i)&&this.listens.get(i).get(r))===e&&(this.log_("listen response",a),l!=="ok"&&this.removeListen_(i,r),e.onComplete&&e.onComplete(l,c))})}static warnOnListenWarnings_(e,n){if(e&&typeof e=="object"&&he(e,"w")){let i=Ve(e,"w");if(Array.isArray(i)&&~i.indexOf("no_index")){let r='".indexOn": "'+n._queryParams.getIndex().toString()+'"',s=n._path.toString();oe(`Using an unspecified index. Your data will be downloaded and filtered on the client. Consider adding ${r} at ${s} to your security rules for better performance.`)}}}refreshAuthToken(e){this.authToken_=e,this.log_("Auth token refreshed"),this.authToken_?this.tryAuth():this.connected_&&this.sendRequest("unauth",{},()=>{}),this.reduceReconnectDelayIfAdminCredential_(e)}reduceReconnectDelayIfAdminCredential_(e){(e&&e.length===40||Ya(e))&&(this.log_("Admin auth credential detected.  Reducing max reconnect time."),this.maxReconnectDelay_=Il)}refreshAppCheckToken(e){this.appCheckToken_=e,this.log_("App check token refreshed"),this.appCheckToken_?this.tryAppCheck():this.connected_&&this.sendRequest("unappeck",{},()=>{})}tryAuth(){if(this.connected_&&this.authToken_){let e=this.authToken_,n=Ka(e)?"auth":"gauth",i={cred:e};this.authOverride_===null?i.noauth=!0:typeof this.authOverride_=="object"&&(i.authvar=this.authOverride_),this.sendRequest(n,i,r=>{let s=r.s,o=r.d||"error";this.authToken_===e&&(s==="ok"?this.invalidAuthTokenCount_=0:this.onAuthRevoked_(s,o))})}}tryAppCheck(){this.connected_&&this.appCheckToken_&&this.sendRequest("appcheck",{token:this.appCheckToken_},e=>{let n=e.s,i=e.d||"error";n==="ok"?this.invalidAppCheckTokenCount_=0:this.onAppCheckRevoked_(n,i)})}unlisten(e,n){let i=e._path.toString(),r=e._queryIdentifier;this.log_("Unlisten called for "+i+" "+r),_(e._queryParams.isDefault()||!e._queryParams.loadsAllData(),"unlisten() called for non-default but complete query"),this.removeListen_(i,r)&&this.connected_&&this.sendUnlisten_(i,r,e._queryObject,n)}sendUnlisten_(e,n,i,r){this.log_("Unlisten on "+e+" for "+n);let s={p:e},o="n";r&&(s.q=i,s.t=r),this.sendRequest(o,s)}onDisconnectPut(e,n,i){this.initConnection_(),this.connected_?this.sendOnDisconnect_("o",e,n,i):this.onDisconnectRequestQueue_.push({pathString:e,action:"o",data:n,onComplete:i})}onDisconnectMerge(e,n,i){this.initConnection_(),this.connected_?this.sendOnDisconnect_("om",e,n,i):this.onDisconnectRequestQueue_.push({pathString:e,action:"om",data:n,onComplete:i})}onDisconnectCancel(e,n){this.initConnection_(),this.connected_?this.sendOnDisconnect_("oc",e,null,n):this.onDisconnectRequestQueue_.push({pathString:e,action:"oc",data:null,onComplete:n})}sendOnDisconnect_(e,n,i,r){let s={p:n,d:i};this.log_("onDisconnect "+e,s),this.sendRequest(e,s,o=>{r&&setTimeout(()=>{r(o.s,o.d)},Math.floor(0))})}put(e,n,i,r){this.putInternal("p",e,n,i,r)}merge(e,n,i,r){this.putInternal("m",e,n,i,r)}putInternal(e,n,i,r,s){this.initConnection_();let o={p:n,d:i};s!==void 0&&(o.h=s),this.outstandingPuts_.push({action:e,request:o,onComplete:r}),this.outstandingPutCount_++;let a=this.outstandingPuts_.length-1;this.connected_?this.sendPut_(a):this.log_("Buffering put: "+n)}sendPut_(e){let n=this.outstandingPuts_[e].action,i=this.outstandingPuts_[e].request,r=this.outstandingPuts_[e].onComplete;this.outstandingPuts_[e].queued=this.connected_,this.sendRequest(n,i,s=>{this.log_(n+" response",s),delete this.outstandingPuts_[e],this.outstandingPutCount_--,this.outstandingPutCount_===0&&(this.outstandingPuts_=[]),r&&r(s.s,s.d)})}reportStats(e){if(this.connected_){let n={c:e};this.log_("reportStats",n),this.sendRequest("s",n,i=>{if(i.s!=="ok"){let s=i.d;this.log_("reportStats","Error sending stats: "+s)}})}}onDataMessage_(e){if("r"in e){this.log_("from server: "+z(e));let n=e.r,i=this.requestCBHash_[n];i&&(delete this.requestCBHash_[n],i(e.b))}else{if("error"in e)throw"A server-side error has occurred: "+e.error;"a"in e&&this.onDataPush_(e.a,e.b)}}onDataPush_(e,n){this.log_("handleServerMessage",e,n),e==="d"?this.onDataUpdate_(n.p,n.d,!1,n.t):e==="m"?this.onDataUpdate_(n.p,n.d,!0,n.t):e==="c"?this.onListenRevoked_(n.p,n.q):e==="ac"?this.onAuthRevoked_(n.s,n.d):e==="apc"?this.onAppCheckRevoked_(n.s,n.d):e==="sd"?this.onSecurityDebugPacket_(n):Qs("Unrecognized action received from server: "+z(e)+`
Are you using the latest client?`)}onReady_(e,n){this.log_("connection ready"),this.connected_=!0,this.lastConnectionEstablishedTime_=new Date().getTime(),this.handleTimestamp_(e),this.lastSessionId=n,this.firstConnection_&&this.sendConnectStats_(),this.restoreState_(),this.firstConnection_=!1,this.onConnectStatus_(!0)}scheduleConnect_(e){_(!this.realtime_,"Scheduling a connect when we're already connected/ing?"),this.establishConnectionTimer_&&clearTimeout(this.establishConnectionTimer_),this.establishConnectionTimer_=setTimeout(()=>{this.establishConnectionTimer_=null,this.establishConnection_()},Math.floor(e))}initConnection_(){!this.realtime_&&this.firstConnection_&&this.scheduleConnect_(0)}onVisible_(e){e&&!this.visible_&&this.reconnectDelay_===this.maxReconnectDelay_&&(this.log_("Window became visible.  Reducing delay."),this.reconnectDelay_=Tn,this.realtime_||this.scheduleConnect_(0)),this.visible_=e}onOnline_(e){e?(this.log_("Browser went online."),this.reconnectDelay_=Tn,this.realtime_||this.scheduleConnect_(0)):(this.log_("Browser went offline.  Killing connection."),this.realtime_&&this.realtime_.close())}onRealtimeDisconnect_(){if(this.log_("data client disconnected"),this.connected_=!1,this.realtime_=null,this.cancelSentTransactions_(),this.requestCBHash_={},this.shouldReconnect_()){this.visible_?this.lastConnectionEstablishedTime_&&(new Date().getTime()-this.lastConnectionEstablishedTime_>gm&&(this.reconnectDelay_=Tn),this.lastConnectionEstablishedTime_=null):(this.log_("Window isn't visible.  Delaying reconnect."),this.reconnectDelay_=this.maxReconnectDelay_,this.lastConnectionAttemptTime_=new Date().getTime());let e=Math.max(0,new Date().getTime()-this.lastConnectionAttemptTime_),n=Math.max(0,this.reconnectDelay_-e);n=Math.random()*n,this.log_("Trying to reconnect in "+n+"ms"),this.scheduleConnect_(n),this.reconnectDelay_=Math.min(this.maxReconnectDelay_,this.reconnectDelay_*_m)}this.onConnectStatus_(!1)}async establishConnection_(){if(this.shouldReconnect_()){this.log_("Making a connection attempt"),this.lastConnectionAttemptTime_=new Date().getTime(),this.lastConnectionEstablishedTime_=null;let e=this.onDataMessage_.bind(this),n=this.onReady_.bind(this),i=this.onRealtimeDisconnect_.bind(this),r=this.id+":"+t.nextConnectionId_++,s=this.lastSessionId,o=!1,a=null,c=function(){a?a.close():(o=!0,i())},l=function(h){_(a,"sendRequest call when we're not connected not allowed."),a.sendRequest(h)};this.realtime_={close:c,sendRequest:l};let u=this.forceTokenRefresh_;this.forceTokenRefresh_=!1;try{let[h,d]=await Promise.all([this.authTokenProvider_.getToken(u),this.appCheckTokenProvider_.getToken(u)]);o?Y("getToken() completed but was canceled"):(Y("getToken() completed. Creating connection."),this.authToken_=h&&h.accessToken,this.appCheckToken_=d&&d.token,a=new so(r,this.repoInfo_,this.applicationId_,this.appCheckToken_,this.authToken_,e,n,i,f=>{oe(f+" ("+this.repoInfo_.toString()+")"),this.interrupt(ym)},s))}catch(h){this.log_("Failed to get token: "+h),o||(this.repoInfo_.nodeAdmin&&oe(h),c())}}}interrupt(e){Y("Interrupting connection for reason: "+e),this.interruptReasons_[e]=!0,this.realtime_?this.realtime_.close():(this.establishConnectionTimer_&&(clearTimeout(this.establishConnectionTimer_),this.establishConnectionTimer_=null),this.connected_&&this.onRealtimeDisconnect_())}resume(e){Y("Resuming connection for reason: "+e),delete this.interruptReasons_[e],At(this.interruptReasons_)&&(this.reconnectDelay_=Tn,this.realtime_||this.scheduleConnect_(0))}handleTimestamp_(e){let n=e-new Date().getTime();this.onServerInfoUpdate_({serverTimeOffset:n})}cancelSentTransactions_(){for(let e=0;e<this.outstandingPuts_.length;e++){let n=this.outstandingPuts_[e];n&&"h"in n.request&&n.queued&&(n.onComplete&&n.onComplete("disconnect"),delete this.outstandingPuts_[e],this.outstandingPutCount_--)}this.outstandingPutCount_===0&&(this.outstandingPuts_=[])}onListenRevoked_(e,n){let i;n?i=n.map(s=>zo(s)).join("$"):i="default";let r=this.removeListen_(e,i);r&&r.onComplete&&r.onComplete("permission_denied")}removeListen_(e,n){let i=new D(e).toString(),r;if(this.listens.has(i)){let s=this.listens.get(i);r=s.get(n),s.delete(n),s.size===0&&this.listens.delete(i)}else r=void 0;return r}onAuthRevoked_(e,n){Y("Auth token revoked: "+e+"/"+n),this.authToken_=null,this.forceTokenRefresh_=!0,this.realtime_.close(),(e==="invalid_token"||e==="permission_denied")&&(this.invalidAuthTokenCount_++,this.invalidAuthTokenCount_>=bl&&(this.reconnectDelay_=Il,this.authTokenProvider_.notifyForInvalidToken()))}onAppCheckRevoked_(e,n){Y("App check token revoked: "+e+"/"+n),this.appCheckToken_=null,this.forceTokenRefresh_=!0,(e==="invalid_token"||e==="permission_denied")&&(this.invalidAppCheckTokenCount_++,this.invalidAppCheckTokenCount_>=bl&&this.appCheckTokenProvider_.notifyForInvalidToken())}onSecurityDebugPacket_(e){this.securityDebugCallback_?this.securityDebugCallback_(e):"msg"in e&&console.log("FIREBASE: "+e.msg.replace(`
`,`
FIREBASE: `))}restoreState_(){this.tryAuth(),this.tryAppCheck();for(let e of this.listens.values())for(let n of e.values())this.sendListen_(n);for(let e=0;e<this.outstandingPuts_.length;e++)this.outstandingPuts_[e]&&this.sendPut_(e);for(;this.onDisconnectRequestQueue_.length;){let e=this.onDisconnectRequestQueue_.shift();this.sendOnDisconnect_(e.action,e.pathString,e.data,e.onComplete)}for(let e=0;e<this.outstandingGets_.length;e++)this.outstandingGets_[e]&&this.sendGet_(e)}sendConnectStats_(){let e={},n="js";Te()&&(this.repoInfo_.nodeAdmin?n="admin_node":n="node"),e["sdk."+n+"."+$o.replace(/\./g,"-")]=1,Zt()?e["framework.cordova"]=1:ii()&&(e["framework.reactnative"]=1),this.reportStats(e)}shouldReconnect_(){let e=Ji.getInstance().currentlyOnline();return At(this.interruptReasons_)&&e}};wt.nextPersistentConnectionId_=0;wt.nextConnectionId_=0;/**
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
 */var Mt=class{getCompare(){return this.compare.bind(this)}indexedValueChanged(e,n){let i=new N(vt,e),r=new N(vt,n);return this.compare(i,r)!==0}minPost(){return N.MIN}};/**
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
 */var Bi,Qi=class extends Mt{static get __EMPTY_NODE(){return Bi}static set __EMPTY_NODE(e){Bi=e}compare(e,n){return It(e.name,n.name)}isDefinedOn(e){throw it("KeyIndex.isDefinedOn not expected to be called.")}indexedValueChanged(e,n){return!1}minPost(){return N.MIN}maxPost(){return new N(Ze,Bi)}makePost(e,n){return _(typeof e=="string","KeyIndex indexValue must always be a string."),new N(e,Bi)}toString(){return".key"}},yt=new Qi;/**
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
 */var Lt=class{constructor(e,n,i,r,s=null){this.isReverse_=r,this.resultGenerator_=s,this.nodeStack_=[];let o=1;for(;!e.isEmpty();)if(e=e,o=n?i(e.key,n):1,r&&(o*=-1),o<0)this.isReverse_?e=e.left:e=e.right;else if(o===0){this.nodeStack_.push(e);break}else this.nodeStack_.push(e),this.isReverse_?e=e.right:e=e.left}getNext(){if(this.nodeStack_.length===0)return null;let e=this.nodeStack_.pop(),n;if(this.resultGenerator_?n=this.resultGenerator_(e.key,e.value):n={key:e.key,value:e.value},this.isReverse_)for(e=e.left;!e.isEmpty();)this.nodeStack_.push(e),e=e.right;else for(e=e.right;!e.isEmpty();)this.nodeStack_.push(e),e=e.left;return n}hasNext(){return this.nodeStack_.length>0}peek(){if(this.nodeStack_.length===0)return null;let e=this.nodeStack_[this.nodeStack_.length-1];return this.resultGenerator_?this.resultGenerator_(e.key,e.value):{key:e.key,value:e.value}}},re=class t{constructor(e,n,i,r,s){this.key=e,this.value=n,this.color=i??t.RED,this.left=r??me.EMPTY_NODE,this.right=s??me.EMPTY_NODE}copy(e,n,i,r,s){return new t(e??this.key,n??this.value,i??this.color,r??this.left,s??this.right)}count(){return this.left.count()+1+this.right.count()}isEmpty(){return!1}inorderTraversal(e){return this.left.inorderTraversal(e)||!!e(this.key,this.value)||this.right.inorderTraversal(e)}reverseTraversal(e){return this.right.reverseTraversal(e)||e(this.key,this.value)||this.left.reverseTraversal(e)}min_(){return this.left.isEmpty()?this:this.left.min_()}minKey(){return this.min_().key}maxKey(){return this.right.isEmpty()?this.key:this.right.maxKey()}insert(e,n,i){let r=this,s=i(e,r.key);return s<0?r=r.copy(null,null,null,r.left.insert(e,n,i),null):s===0?r=r.copy(null,n,null,null,null):r=r.copy(null,null,null,null,r.right.insert(e,n,i)),r.fixUp_()}removeMin_(){if(this.left.isEmpty())return me.EMPTY_NODE;let e=this;return!e.left.isRed_()&&!e.left.left.isRed_()&&(e=e.moveRedLeft_()),e=e.copy(null,null,null,e.left.removeMin_(),null),e.fixUp_()}remove(e,n){let i,r;if(i=this,n(e,i.key)<0)!i.left.isEmpty()&&!i.left.isRed_()&&!i.left.left.isRed_()&&(i=i.moveRedLeft_()),i=i.copy(null,null,null,i.left.remove(e,n),null);else{if(i.left.isRed_()&&(i=i.rotateRight_()),!i.right.isEmpty()&&!i.right.isRed_()&&!i.right.left.isRed_()&&(i=i.moveRedRight_()),n(e,i.key)===0){if(i.right.isEmpty())return me.EMPTY_NODE;r=i.right.min_(),i=i.copy(r.key,r.value,null,null,i.right.removeMin_())}i=i.copy(null,null,null,null,i.right.remove(e,n))}return i.fixUp_()}isRed_(){return this.color}fixUp_(){let e=this;return e.right.isRed_()&&!e.left.isRed_()&&(e=e.rotateLeft_()),e.left.isRed_()&&e.left.left.isRed_()&&(e=e.rotateRight_()),e.left.isRed_()&&e.right.isRed_()&&(e=e.colorFlip_()),e}moveRedLeft_(){let e=this.colorFlip_();return e.right.left.isRed_()&&(e=e.copy(null,null,null,null,e.right.rotateRight_()),e=e.rotateLeft_(),e=e.colorFlip_()),e}moveRedRight_(){let e=this.colorFlip_();return e.left.left.isRed_()&&(e=e.rotateRight_(),e=e.colorFlip_()),e}rotateLeft_(){let e=this.copy(null,null,t.RED,null,this.right.left);return this.right.copy(null,null,this.color,e,null)}rotateRight_(){let e=this.copy(null,null,t.RED,this.left.right,null);return this.left.copy(null,null,this.color,null,e)}colorFlip_(){let e=this.left.copy(null,null,!this.left.color,null,null),n=this.right.copy(null,null,!this.right.color,null,null);return this.copy(null,null,!this.color,e,n)}checkMaxDepth_(){let e=this.check_();return Math.pow(2,e)<=this.count()+1}check_(){if(this.isRed_()&&this.left.isRed_())throw new Error("Red node has red child("+this.key+","+this.value+")");if(this.right.isRed_())throw new Error("Right child of ("+this.key+","+this.value+") is red");let e=this.left.check_();if(e!==this.right.check_())throw new Error("Black depths differ");return e+(this.isRed_()?0:1)}};re.RED=!0;re.BLACK=!1;var co=class{copy(e,n,i,r,s){return this}insert(e,n,i){return new re(e,n,null)}remove(e,n){return this}count(){return 0}isEmpty(){return!0}inorderTraversal(e){return!1}reverseTraversal(e){return!1}minKey(){return null}maxKey(){return null}check_(){return 0}isRed_(){return!1}},me=class t{constructor(e,n=t.EMPTY_NODE){this.comparator_=e,this.root_=n}insert(e,n){return new t(this.comparator_,this.root_.insert(e,n,this.comparator_).copy(null,null,re.BLACK,null,null))}remove(e){return new t(this.comparator_,this.root_.remove(e,this.comparator_).copy(null,null,re.BLACK,null,null))}get(e){let n,i=this.root_;for(;!i.isEmpty();){if(n=this.comparator_(e,i.key),n===0)return i.value;n<0?i=i.left:n>0&&(i=i.right)}return null}getPredecessorKey(e){let n,i=this.root_,r=null;for(;!i.isEmpty();)if(n=this.comparator_(e,i.key),n===0){if(i.left.isEmpty())return r?r.key:null;for(i=i.left;!i.right.isEmpty();)i=i.right;return i.key}else n<0?i=i.left:n>0&&(r=i,i=i.right);throw new Error("Attempted to find predecessor key for a nonexistent key.  What gives?")}isEmpty(){return this.root_.isEmpty()}count(){return this.root_.count()}minKey(){return this.root_.minKey()}maxKey(){return this.root_.maxKey()}inorderTraversal(e){return this.root_.inorderTraversal(e)}reverseTraversal(e){return this.root_.reverseTraversal(e)}getIterator(e){return new Lt(this.root_,null,this.comparator_,!1,e)}getIteratorFrom(e,n){return new Lt(this.root_,e,this.comparator_,!1,n)}getReverseIteratorFrom(e,n){return new Lt(this.root_,e,this.comparator_,!0,n)}getReverseIterator(e){return new Lt(this.root_,null,this.comparator_,!0,e)}};me.EMPTY_NODE=new co;/**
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
 */function vm(t,e){return It(t.name,e.name)}function Qo(t,e){return It(t,e)}/**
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
 */var lo;function wm(t){lo=t}var hu=function(t){return typeof t=="number"?"number:"+zl(t):"string:"+t},du=function(t){if(t.isLeafNode()){let e=t.val();_(typeof e=="string"||typeof e=="number"||typeof e=="object"&&he(e,".sv"),"Priority must be a string or number.")}else _(t===lo||t.isEmpty(),"priority of unexpected type.");_(t===lo||t.getPriority().isEmpty(),"Priority nodes can't have a priority of their own.")};/**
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
 */var Tl,Fe=class t{static set __childrenNodeConstructor(e){Tl=e}static get __childrenNodeConstructor(){return Tl}constructor(e,n=t.__childrenNodeConstructor.EMPTY_NODE){this.value_=e,this.priorityNode_=n,this.lazyHash_=null,_(this.value_!==void 0&&this.value_!==null,"LeafNode shouldn't be created with null/undefined value."),du(this.priorityNode_)}isLeafNode(){return!0}getPriority(){return this.priorityNode_}updatePriority(e){return new t(this.value_,e)}getImmediateChild(e){return e===".priority"?this.priorityNode_:t.__childrenNodeConstructor.EMPTY_NODE}getChild(e){return R(e)?this:A(e)===".priority"?this.priorityNode_:t.__childrenNodeConstructor.EMPTY_NODE}hasChild(){return!1}getPredecessorChildName(e,n){return null}updateImmediateChild(e,n){return e===".priority"?this.updatePriority(n):n.isEmpty()&&e!==".priority"?this:t.__childrenNodeConstructor.EMPTY_NODE.updateImmediateChild(e,n).updatePriority(this.priorityNode_)}updateChild(e,n){let i=A(e);return i===null?n:n.isEmpty()&&i!==".priority"?this:(_(i!==".priority"||et(e)===1,".priority must be the last token in a path"),this.updateImmediateChild(i,t.__childrenNodeConstructor.EMPTY_NODE.updateChild(U(e),n)))}isEmpty(){return!1}numChildren(){return 0}forEachChild(e,n){return!1}val(e){return e&&!this.getPriority().isEmpty()?{".value":this.getValue(),".priority":this.getPriority().val()}:this.getValue()}hash(){if(this.lazyHash_===null){let e="";this.priorityNode_.isEmpty()||(e+="priority:"+hu(this.priorityNode_.val())+":");let n=typeof this.value_;e+=n+":",n==="number"?e+=zl(this.value_):e+=this.value_,this.lazyHash_=ql(e)}return this.lazyHash_}getValue(){return this.value_}compareTo(e){return e===t.__childrenNodeConstructor.EMPTY_NODE?1:e instanceof t.__childrenNodeConstructor?-1:(_(e.isLeafNode(),"Unknown node type"),this.compareToLeafNode_(e))}compareToLeafNode_(e){let n=typeof e.value_,i=typeof this.value_,r=t.VALUE_TYPE_ORDER.indexOf(n),s=t.VALUE_TYPE_ORDER.indexOf(i);return _(r>=0,"Unknown leaf type: "+n),_(s>=0,"Unknown leaf type: "+i),r===s?i==="object"?0:this.value_<e.value_?-1:this.value_===e.value_?0:1:s-r}withIndex(){return this}isIndexed(){return!0}equals(e){if(e===this)return!0;if(e.isLeafNode()){let n=e;return this.value_===n.value_&&this.priorityNode_.equals(n.priorityNode_)}else return!1}};Fe.VALUE_TYPE_ORDER=["object","boolean","number","string"];/**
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
 */var fu,pu;function Em(t){fu=t}function Im(t){pu=t}var uo=class extends Mt{compare(e,n){let i=e.node.getPriority(),r=n.node.getPriority(),s=i.compareTo(r);return s===0?It(e.name,n.name):s}isDefinedOn(e){return!e.getPriority().isEmpty()}indexedValueChanged(e,n){return!e.getPriority().equals(n.getPriority())}minPost(){return N.MIN}maxPost(){return new N(Ze,new Fe("[PRIORITY-POST]",pu))}makePost(e,n){let i=fu(e);return new N(n,new Fe("[PRIORITY-POST]",i))}toString(){return".priority"}},V=new uo;/**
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
 */var bm=Math.log(2),ho=class{constructor(e){let n=s=>parseInt(Math.log(s)/bm,10),i=s=>parseInt(Array(s+1).join("1"),2);this.count=n(e+1),this.current_=this.count-1;let r=i(this.count);this.bits_=e+1&r}nextBitIsOne(){let e=!(this.bits_&1<<this.current_);return this.current_--,e}},Xi=function(t,e,n,i){t.sort(e);let r=function(c,l){let u=l-c,h,d;if(u===0)return null;if(u===1)return h=t[c],d=n?n(h):h,new re(d,h.node,re.BLACK,null,null);{let f=parseInt(u/2,10)+c,m=r(c,f),p=r(f+1,l);return h=t[f],d=n?n(h):h,new re(d,h.node,re.BLACK,m,p)}},s=function(c){let l=null,u=null,h=t.length,d=function(m,p){let y=h-m,b=h;h-=m;let v=r(y+1,b),w=t[y],g=n?n(w):w;f(new re(g,w.node,p,null,v))},f=function(m){l?(l.left=m,l=m):(u=m,l=m)};for(let m=0;m<c.count;++m){let p=c.nextBitIsOne(),y=Math.pow(2,c.count-(m+1));p?d(y,re.BLACK):(d(y,re.BLACK),d(y,re.RED))}return u},o=new ho(t.length),a=s(o);return new me(i||e,a)};/**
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
 */var Gs,Dt={},Ft=class t{static get Default(){return _(Dt&&V,"ChildrenNode.ts has not been loaded"),Gs=Gs||new t({".priority":Dt},{".priority":V}),Gs}constructor(e,n){this.indexes_=e,this.indexSet_=n}get(e){let n=Ve(this.indexes_,e);if(!n)throw new Error("No index defined for "+e);return n instanceof me?n:null}hasIndex(e){return he(this.indexSet_,e.toString())}addIndex(e,n){_(e!==yt,"KeyIndex always exists and isn't meant to be added to the IndexMap.");let i=[],r=!1,s=n.getIterator(N.Wrap),o=s.getNext();for(;o;)r=r||e.isDefinedOn(o.node),i.push(o),o=s.getNext();let a;r?a=Xi(i,e.getCompare()):a=Dt;let c=e.toString(),l=Object.assign({},this.indexSet_);l[c]=e;let u=Object.assign({},this.indexes_);return u[c]=a,new t(u,l)}addToIndexes(e,n){let i=en(this.indexes_,(r,s)=>{let o=Ve(this.indexSet_,s);if(_(o,"Missing index implementation for "+s),r===Dt)if(o.isDefinedOn(e.node)){let a=[],c=n.getIterator(N.Wrap),l=c.getNext();for(;l;)l.name!==e.name&&a.push(l),l=c.getNext();return a.push(e),Xi(a,o.getCompare())}else return Dt;else{let a=n.get(e.name),c=r;return a&&(c=c.remove(new N(e.name,a))),c.insert(e,e.node)}});return new t(i,this.indexSet_)}removeFromIndexes(e,n){let i=en(this.indexes_,r=>{if(r===Dt)return r;{let s=n.get(e.name);return s?r.remove(new N(e.name,s)):r}});return new t(i,this.indexSet_)}};/**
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
 */var Cn,C=class t{static get EMPTY_NODE(){return Cn||(Cn=new t(new me(Qo),null,Ft.Default))}constructor(e,n,i){this.children_=e,this.priorityNode_=n,this.indexMap_=i,this.lazyHash_=null,this.priorityNode_&&du(this.priorityNode_),this.children_.isEmpty()&&_(!this.priorityNode_||this.priorityNode_.isEmpty(),"An empty node cannot have a priority")}isLeafNode(){return!1}getPriority(){return this.priorityNode_||Cn}updatePriority(e){return this.children_.isEmpty()?this:new t(this.children_,e,this.indexMap_)}getImmediateChild(e){if(e===".priority")return this.getPriority();{let n=this.children_.get(e);return n===null?Cn:n}}getChild(e){let n=A(e);return n===null?this:this.getImmediateChild(n).getChild(U(e))}hasChild(e){return this.children_.get(e)!==null}updateImmediateChild(e,n){if(_(n,"We should always be passing snapshot nodes"),e===".priority")return this.updatePriority(n);{let i=new N(e,n),r,s;n.isEmpty()?(r=this.children_.remove(e),s=this.indexMap_.removeFromIndexes(i,this.children_)):(r=this.children_.insert(e,n),s=this.indexMap_.addToIndexes(i,this.children_));let o=r.isEmpty()?Cn:this.priorityNode_;return new t(r,o,s)}}updateChild(e,n){let i=A(e);if(i===null)return n;{_(A(e)!==".priority"||et(e)===1,".priority must be the last token in a path");let r=this.getImmediateChild(i).updateChild(U(e),n);return this.updateImmediateChild(i,r)}}isEmpty(){return this.children_.isEmpty()}numChildren(){return this.children_.count()}val(e){if(this.isEmpty())return null;let n={},i=0,r=0,s=!0;if(this.forEachChild(V,(o,a)=>{n[o]=a.val(e),i++,s&&t.INTEGER_REGEXP_.test(o)?r=Math.max(r,Number(o)):s=!1}),!e&&s&&r<2*i){let o=[];for(let a in n)o[a]=n[a];return o}else return e&&!this.getPriority().isEmpty()&&(n[".priority"]=this.getPriority().val()),n}hash(){if(this.lazyHash_===null){let e="";this.getPriority().isEmpty()||(e+="priority:"+hu(this.getPriority().val())+":"),this.forEachChild(V,(n,i)=>{let r=i.hash();r!==""&&(e+=":"+n+":"+r)}),this.lazyHash_=e===""?"":ql(e)}return this.lazyHash_}getPredecessorChildName(e,n,i){let r=this.resolveIndex_(i);if(r){let s=r.getPredecessorKey(new N(e,n));return s?s.name:null}else return this.children_.getPredecessorKey(e)}getFirstChildName(e){let n=this.resolveIndex_(e);if(n){let i=n.minKey();return i&&i.name}else return this.children_.minKey()}getFirstChild(e){let n=this.getFirstChildName(e);return n?new N(n,this.children_.get(n)):null}getLastChildName(e){let n=this.resolveIndex_(e);if(n){let i=n.maxKey();return i&&i.name}else return this.children_.maxKey()}getLastChild(e){let n=this.getLastChildName(e);return n?new N(n,this.children_.get(n)):null}forEachChild(e,n){let i=this.resolveIndex_(e);return i?i.inorderTraversal(r=>n(r.name,r.node)):this.children_.inorderTraversal(n)}getIterator(e){return this.getIteratorFrom(e.minPost(),e)}getIteratorFrom(e,n){let i=this.resolveIndex_(n);if(i)return i.getIteratorFrom(e,r=>r);{let r=this.children_.getIteratorFrom(e.name,N.Wrap),s=r.peek();for(;s!=null&&n.compare(s,e)<0;)r.getNext(),s=r.peek();return r}}getReverseIterator(e){return this.getReverseIteratorFrom(e.maxPost(),e)}getReverseIteratorFrom(e,n){let i=this.resolveIndex_(n);if(i)return i.getReverseIteratorFrom(e,r=>r);{let r=this.children_.getReverseIteratorFrom(e.name,N.Wrap),s=r.peek();for(;s!=null&&n.compare(s,e)>0;)r.getNext(),s=r.peek();return r}}compareTo(e){return this.isEmpty()?e.isEmpty()?0:-1:e.isLeafNode()||e.isEmpty()?1:e===Gn?-1:0}withIndex(e){if(e===yt||this.indexMap_.hasIndex(e))return this;{let n=this.indexMap_.addIndex(e,this.children_);return new t(this.children_,this.priorityNode_,n)}}isIndexed(e){return e===yt||this.indexMap_.hasIndex(e)}equals(e){if(e===this)return!0;if(e.isLeafNode())return!1;{let n=e;if(this.getPriority().equals(n.getPriority()))if(this.children_.count()===n.children_.count()){let i=this.getIterator(V),r=n.getIterator(V),s=i.getNext(),o=r.getNext();for(;s&&o;){if(s.name!==o.name||!s.node.equals(o.node))return!1;s=i.getNext(),o=r.getNext()}return s===null&&o===null}else return!1;else return!1}}resolveIndex_(e){return e===yt?null:this.indexMap_.get(e.toString())}};C.INTEGER_REGEXP_=/^(0|[1-9]\d*)$/;var fo=class extends C{constructor(){super(new me(Qo),C.EMPTY_NODE,Ft.Default)}compareTo(e){return e===this?0:1}equals(e){return e===this}getPriority(){return this}getImmediateChild(e){return C.EMPTY_NODE}isEmpty(){return!1}},Gn=new fo;Object.defineProperties(N,{MIN:{value:new N(vt,C.EMPTY_NODE)},MAX:{value:new N(Ze,Gn)}});Qi.__EMPTY_NODE=C.EMPTY_NODE;Fe.__childrenNodeConstructor=C;wm(Gn);Im(Gn);/**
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
 */var Tm=!0;function H(t,e=null){if(t===null)return C.EMPTY_NODE;if(typeof t=="object"&&".priority"in t&&(e=t[".priority"]),_(e===null||typeof e=="string"||typeof e=="number"||typeof e=="object"&&".sv"in e,"Invalid priority type found: "+typeof e),typeof t=="object"&&".value"in t&&t[".value"]!==null&&(t=t[".value"]),typeof t!="object"||".sv"in t){let n=t;return new Fe(n,H(e))}if(!(t instanceof Array)&&Tm){let n=[],i=!1;if(J(t,(o,a)=>{if(o.substring(0,1)!=="."){let c=H(a);c.isEmpty()||(i=i||!c.getPriority().isEmpty(),n.push(new N(o,c)))}}),n.length===0)return C.EMPTY_NODE;let s=Xi(n,vm,o=>o.name,Qo);if(i){let o=Xi(n,V.getCompare());return new C(s,H(e),new Ft({".priority":o},{".priority":V}))}else return new C(s,H(e),Ft.Default)}else{let n=C.EMPTY_NODE;return J(t,(i,r)=>{if(he(t,i)&&i.substring(0,1)!=="."){let s=H(r);(s.isLeafNode()||!s.isEmpty())&&(n=n.updateImmediateChild(i,s))}}),n.updatePriority(H(e))}}Em(H);/**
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
 */var On=class extends Mt{constructor(e){super(),this.indexPath_=e,_(!R(e)&&A(e)!==".priority","Can't create PathIndex with empty path or .priority key")}extractChild(e){return e.getChild(this.indexPath_)}isDefinedOn(e){return!e.getChild(this.indexPath_).isEmpty()}compare(e,n){let i=this.extractChild(e.node),r=this.extractChild(n.node),s=i.compareTo(r);return s===0?It(e.name,n.name):s}makePost(e,n){let i=H(e),r=C.EMPTY_NODE.updateChild(this.indexPath_,i);return new N(n,r)}maxPost(){let e=C.EMPTY_NODE.updateChild(this.indexPath_,Gn);return new N(Ze,e)}toString(){return Pn(this.indexPath_,0).join("/")}};/**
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
 */var po=class extends Mt{compare(e,n){let i=e.node.compareTo(n.node);return i===0?It(e.name,n.name):i}isDefinedOn(e){return!0}indexedValueChanged(e,n){return!e.equals(n)}minPost(){return N.MIN}maxPost(){return N.MAX}makePost(e,n){let i=H(e);return new N(n,i)}toString(){return".value"}},mu=new po;/**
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
 */function _u(t){return{type:"value",snapshotNode:t}}function Ut(t,e){return{type:"child_added",snapshotNode:e,childName:t}}function Dn(t,e){return{type:"child_removed",snapshotNode:e,childName:t}}function Ln(t,e,n){return{type:"child_changed",snapshotNode:e,childName:t,oldSnap:n}}function Cm(t,e){return{type:"child_moved",snapshotNode:e,childName:t}}/**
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
 */var xn=class{constructor(e){this.index_=e}updateChild(e,n,i,r,s,o){_(e.isIndexed(this.index_),"A node must be indexed if only a child is updated");let a=e.getImmediateChild(n);return a.getChild(r).equals(i.getChild(r))&&a.isEmpty()===i.isEmpty()||(o!=null&&(i.isEmpty()?e.hasChild(n)?o.trackChildChange(Dn(n,a)):_(e.isLeafNode(),"A child remove without an old child only makes sense on a leaf node"):a.isEmpty()?o.trackChildChange(Ut(n,i)):o.trackChildChange(Ln(n,i,a))),e.isLeafNode()&&i.isEmpty())?e:e.updateImmediateChild(n,i).withIndex(this.index_)}updateFullNode(e,n,i){return i!=null&&(e.isLeafNode()||e.forEachChild(V,(r,s)=>{n.hasChild(r)||i.trackChildChange(Dn(r,s))}),n.isLeafNode()||n.forEachChild(V,(r,s)=>{if(e.hasChild(r)){let o=e.getImmediateChild(r);o.equals(s)||i.trackChildChange(Ln(r,s,o))}else i.trackChildChange(Ut(r,s))})),n.withIndex(this.index_)}updatePriority(e,n){return e.isEmpty()?C.EMPTY_NODE:e.updatePriority(n)}filtersNodes(){return!1}getIndexedFilter(){return this}getIndex(){return this.index_}};/**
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
 */var Zi=class t{constructor(e){this.indexedFilter_=new xn(e.getIndex()),this.index_=e.getIndex(),this.startPost_=t.getStartPost_(e),this.endPost_=t.getEndPost_(e),this.startIsInclusive_=!e.startAfterSet_,this.endIsInclusive_=!e.endBeforeSet_}getStartPost(){return this.startPost_}getEndPost(){return this.endPost_}matches(e){let n=this.startIsInclusive_?this.index_.compare(this.getStartPost(),e)<=0:this.index_.compare(this.getStartPost(),e)<0,i=this.endIsInclusive_?this.index_.compare(e,this.getEndPost())<=0:this.index_.compare(e,this.getEndPost())<0;return n&&i}updateChild(e,n,i,r,s,o){return this.matches(new N(n,i))||(i=C.EMPTY_NODE),this.indexedFilter_.updateChild(e,n,i,r,s,o)}updateFullNode(e,n,i){n.isLeafNode()&&(n=C.EMPTY_NODE);let r=n.withIndex(this.index_);r=r.updatePriority(C.EMPTY_NODE);let s=this;return n.forEachChild(V,(o,a)=>{s.matches(new N(o,a))||(r=r.updateImmediateChild(o,C.EMPTY_NODE))}),this.indexedFilter_.updateFullNode(e,r,i)}updatePriority(e,n){return e}filtersNodes(){return!0}getIndexedFilter(){return this.indexedFilter_}getIndex(){return this.index_}static getStartPost_(e){if(e.hasStart()){let n=e.getIndexStartName();return e.getIndex().makePost(e.getIndexStartValue(),n)}else return e.getIndex().minPost()}static getEndPost_(e){if(e.hasEnd()){let n=e.getIndexEndName();return e.getIndex().makePost(e.getIndexEndValue(),n)}else return e.getIndex().maxPost()}};/**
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
 */var mo=class{constructor(e){this.withinDirectionalStart=n=>this.reverse_?this.withinEndPost(n):this.withinStartPost(n),this.withinDirectionalEnd=n=>this.reverse_?this.withinStartPost(n):this.withinEndPost(n),this.withinStartPost=n=>{let i=this.index_.compare(this.rangedFilter_.getStartPost(),n);return this.startIsInclusive_?i<=0:i<0},this.withinEndPost=n=>{let i=this.index_.compare(n,this.rangedFilter_.getEndPost());return this.endIsInclusive_?i<=0:i<0},this.rangedFilter_=new Zi(e),this.index_=e.getIndex(),this.limit_=e.getLimit(),this.reverse_=!e.isViewFromLeft(),this.startIsInclusive_=!e.startAfterSet_,this.endIsInclusive_=!e.endBeforeSet_}updateChild(e,n,i,r,s,o){return this.rangedFilter_.matches(new N(n,i))||(i=C.EMPTY_NODE),e.getImmediateChild(n).equals(i)?e:e.numChildren()<this.limit_?this.rangedFilter_.getIndexedFilter().updateChild(e,n,i,r,s,o):this.fullLimitUpdateChild_(e,n,i,s,o)}updateFullNode(e,n,i){let r;if(n.isLeafNode()||n.isEmpty())r=C.EMPTY_NODE.withIndex(this.index_);else if(this.limit_*2<n.numChildren()&&n.isIndexed(this.index_)){r=C.EMPTY_NODE.withIndex(this.index_);let s;this.reverse_?s=n.getReverseIteratorFrom(this.rangedFilter_.getEndPost(),this.index_):s=n.getIteratorFrom(this.rangedFilter_.getStartPost(),this.index_);let o=0;for(;s.hasNext()&&o<this.limit_;){let a=s.getNext();if(this.withinDirectionalStart(a))if(this.withinDirectionalEnd(a))r=r.updateImmediateChild(a.name,a.node),o++;else break;else continue}}else{r=n.withIndex(this.index_),r=r.updatePriority(C.EMPTY_NODE);let s;this.reverse_?s=r.getReverseIterator(this.index_):s=r.getIterator(this.index_);let o=0;for(;s.hasNext();){let a=s.getNext();o<this.limit_&&this.withinDirectionalStart(a)&&this.withinDirectionalEnd(a)?o++:r=r.updateImmediateChild(a.name,C.EMPTY_NODE)}}return this.rangedFilter_.getIndexedFilter().updateFullNode(e,r,i)}updatePriority(e,n){return e}filtersNodes(){return!0}getIndexedFilter(){return this.rangedFilter_.getIndexedFilter()}getIndex(){return this.index_}fullLimitUpdateChild_(e,n,i,r,s){let o;if(this.reverse_){let h=this.index_.getCompare();o=(d,f)=>h(f,d)}else o=this.index_.getCompare();let a=e;_(a.numChildren()===this.limit_,"");let c=new N(n,i),l=this.reverse_?a.getFirstChild(this.index_):a.getLastChild(this.index_),u=this.rangedFilter_.matches(c);if(a.hasChild(n)){let h=a.getImmediateChild(n),d=r.getChildAfterChild(this.index_,l,this.reverse_);for(;d!=null&&(d.name===n||a.hasChild(d.name));)d=r.getChildAfterChild(this.index_,d,this.reverse_);let f=d==null?1:o(d,c);if(u&&!i.isEmpty()&&f>=0)return s?.trackChildChange(Ln(n,i,h)),a.updateImmediateChild(n,i);{s?.trackChildChange(Dn(n,h));let p=a.updateImmediateChild(n,C.EMPTY_NODE);return d!=null&&this.rangedFilter_.matches(d)?(s?.trackChildChange(Ut(d.name,d.node)),p.updateImmediateChild(d.name,d.node)):p}}else return i.isEmpty()?e:u&&o(l,c)>=0?(s!=null&&(s.trackChildChange(Dn(l.name,l.node)),s.trackChildChange(Ut(n,i))),a.updateImmediateChild(n,i).updateImmediateChild(l.name,C.EMPTY_NODE)):e}};/**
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
 */var _o=class t{constructor(){this.limitSet_=!1,this.startSet_=!1,this.startNameSet_=!1,this.startAfterSet_=!1,this.endSet_=!1,this.endNameSet_=!1,this.endBeforeSet_=!1,this.limit_=0,this.viewFrom_="",this.indexStartValue_=null,this.indexStartName_="",this.indexEndValue_=null,this.indexEndName_="",this.index_=V}hasStart(){return this.startSet_}isViewFromLeft(){return this.viewFrom_===""?this.startSet_:this.viewFrom_==="l"}getIndexStartValue(){return _(this.startSet_,"Only valid if start has been set"),this.indexStartValue_}getIndexStartName(){return _(this.startSet_,"Only valid if start has been set"),this.startNameSet_?this.indexStartName_:vt}hasEnd(){return this.endSet_}getIndexEndValue(){return _(this.endSet_,"Only valid if end has been set"),this.indexEndValue_}getIndexEndName(){return _(this.endSet_,"Only valid if end has been set"),this.endNameSet_?this.indexEndName_:Ze}hasLimit(){return this.limitSet_}hasAnchoredLimit(){return this.limitSet_&&this.viewFrom_!==""}getLimit(){return _(this.limitSet_,"Only valid if limit has been set"),this.limit_}getIndex(){return this.index_}loadsAllData(){return!(this.startSet_||this.endSet_||this.limitSet_)}isDefault(){return this.loadsAllData()&&this.index_===V}copy(){let e=new t;return e.limitSet_=this.limitSet_,e.limit_=this.limit_,e.startSet_=this.startSet_,e.startAfterSet_=this.startAfterSet_,e.indexStartValue_=this.indexStartValue_,e.startNameSet_=this.startNameSet_,e.indexStartName_=this.indexStartName_,e.endSet_=this.endSet_,e.endBeforeSet_=this.endBeforeSet_,e.indexEndValue_=this.indexEndValue_,e.endNameSet_=this.endNameSet_,e.indexEndName_=this.indexEndName_,e.index_=this.index_,e.viewFrom_=this.viewFrom_,e}};function Sm(t){return t.loadsAllData()?new xn(t.getIndex()):t.hasLimit()?new mo(t):new Zi(t)}function km(t,e){let n=t.copy();return n.limitSet_=!0,n.limit_=e,n.viewFrom_="r",n}function Am(t,e){let n=t.copy();return n.index_=e,n}function Cl(t){let e={};if(t.isDefault())return e;let n;if(t.index_===V?n="$priority":t.index_===mu?n="$value":t.index_===yt?n="$key":(_(t.index_ instanceof On,"Unrecognized index type!"),n=t.index_.toString()),e.orderBy=z(n),t.startSet_){let i=t.startAfterSet_?"startAfter":"startAt";e[i]=z(t.indexStartValue_),t.startNameSet_&&(e[i]+=","+z(t.indexStartName_))}if(t.endSet_){let i=t.endBeforeSet_?"endBefore":"endAt";e[i]=z(t.indexEndValue_),t.endNameSet_&&(e[i]+=","+z(t.indexEndName_))}return t.limitSet_&&(t.isViewFromLeft()?e.limitToFirst=t.limit_:e.limitToLast=t.limit_),e}function Sl(t){let e={};if(t.startSet_&&(e.sp=t.indexStartValue_,t.startNameSet_&&(e.sn=t.indexStartName_),e.sin=!t.startAfterSet_),t.endSet_&&(e.ep=t.indexEndValue_,t.endNameSet_&&(e.en=t.indexEndName_),e.ein=!t.endBeforeSet_),t.limitSet_){e.l=t.limit_;let n=t.viewFrom_;n===""&&(t.isViewFromLeft()?n="l":n="r"),e.vf=n}return t.index_!==V&&(e.i=t.index_.toString()),e}/**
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
 */var go=class t extends Ki{reportStats(e){throw new Error("Method not implemented.")}static getListenId_(e,n){return n!==void 0?"tag$"+n:(_(e._queryParams.isDefault(),"should have a tag if it's not a default query."),e._path.toString())}constructor(e,n,i,r){super(),this.repoInfo_=e,this.onDataUpdate_=n,this.authTokenProvider_=i,this.appCheckTokenProvider_=r,this.log_=Bn("p:rest:"),this.listens_={}}listen(e,n,i,r){let s=e._path.toString();this.log_("Listen called for "+s+" "+e._queryIdentifier);let o=t.getListenId_(e,i),a={};this.listens_[o]=a;let c=Cl(e._queryParams);this.restRequest_(s+".json",c,(l,u)=>{let h=u;if(l===404&&(h=null,l=null),l===null&&this.onDataUpdate_(s,h,!1,i),Ve(this.listens_,o)===a){let d;l?l===401?d="permission_denied":d="rest_error:"+l:d="ok",r(d,null)}})}unlisten(e,n){let i=t.getListenId_(e,n);delete this.listens_[i]}get(e){let n=Cl(e._queryParams),i=e._path.toString(),r=new ie;return this.restRequest_(i+".json",n,(s,o)=>{let a=o;s===404&&(a=null,s=null),s===null?(this.onDataUpdate_(i,a,!1,null),r.resolve(a)):r.reject(new Error(a))}),r.promise}refreshAuthToken(e){}restRequest_(e,n={},i){return n.format="export",Promise.all([this.authTokenProvider_.getToken(!1),this.appCheckTokenProvider_.getToken(!1)]).then(([r,s])=>{r&&r.accessToken&&(n.auth=r.accessToken),s&&s.token&&(n.ac=s.token);let o=(this.repoInfo_.secure?"https://":"http://")+this.repoInfo_.host+e+"?ns="+this.repoInfo_.namespace+He(n);this.log_("Sending REST request for "+o);let a=new XMLHttpRequest;a.onreadystatechange=()=>{if(i&&a.readyState===4){this.log_("REST Response for "+o+" received. status:",a.status,"response:",a.responseText);let c=null;if(a.status>=200&&a.status<300){try{c=kt(a.responseText)}catch{oe("Failed to parse JSON response for "+o+": "+a.responseText)}i(null,c)}else a.status!==401&&a.status!==404&&oe("Got unsuccessful REST response for "+o+" Status: "+a.status),i(a.status);i=null}},a.open("GET",o,!0),a.send()})}};/**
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
 */var yo=class{constructor(){this.rootNode_=C.EMPTY_NODE}getNode(e){return this.rootNode_.getChild(e)}updateSnapshot(e,n){this.rootNode_=this.rootNode_.updateChild(e,n)}};/**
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
 */function er(){return{value:null,children:new Map}}function qt(t,e,n){if(R(e))t.value=n,t.children.clear();else if(t.value!==null)t.value=t.value.updateChild(e,n);else{let i=A(e);t.children.has(i)||t.children.set(i,er());let r=t.children.get(i);e=U(e),qt(r,e,n)}}function vo(t,e){if(R(e))return t.value=null,t.children.clear(),!0;if(t.value!==null){if(t.value.isLeafNode())return!1;{let n=t.value;return t.value=null,n.forEachChild(V,(i,r)=>{qt(t,new D(i),r)}),vo(t,e)}}else if(t.children.size>0){let n=A(e);return e=U(e),t.children.has(n)&&vo(t.children.get(n),e)&&t.children.delete(n),t.children.size===0}else return!0}function wo(t,e,n){t.value!==null?n(e,t.value):Rm(t,(i,r)=>{let s=new D(e.toString()+"/"+i);wo(r,s,n)})}function Rm(t,e){t.children.forEach((n,i)=>{e(i,n)})}/**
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
 */var Eo=class{constructor(e){this.collection_=e,this.last_=null}get(){let e=this.collection_.get(),n=Object.assign({},e);return this.last_&&J(this.last_,(i,r)=>{n[i]=n[i]-r}),this.last_=e,n}};/**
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
 */var kl=10*1e3,Nm=30*1e3,Pm=300*1e3,Io=class{constructor(e,n){this.server_=n,this.statsToReport_={},this.statsListener_=new Eo(e);let i=kl+(Nm-kl)*Math.random();kn(this.reportStats_.bind(this),Math.floor(i))}reportStats_(){let e=this.statsListener_.get(),n={},i=!1;J(e,(r,s)=>{s>0&&he(this.statsToReport_,r)&&(n[r]=s,i=!0)}),i&&this.server_.reportStats(n),kn(this.reportStats_.bind(this),Math.floor(Math.random()*2*Pm))}};/**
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
 */var we;(function(t){t[t.OVERWRITE=0]="OVERWRITE",t[t.MERGE=1]="MERGE",t[t.ACK_USER_WRITE=2]="ACK_USER_WRITE",t[t.LISTEN_COMPLETE=3]="LISTEN_COMPLETE"})(we||(we={}));function Xo(){return{fromUser:!0,fromServer:!1,queryId:null,tagged:!1}}function Zo(){return{fromUser:!1,fromServer:!0,queryId:null,tagged:!1}}function ea(t){return{fromUser:!1,fromServer:!0,queryId:t,tagged:!0}}/**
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
 */var bo=class t{constructor(e,n,i){this.path=e,this.affectedTree=n,this.revert=i,this.type=we.ACK_USER_WRITE,this.source=Xo()}operationForChild(e){if(R(this.path)){if(this.affectedTree.value!=null)return _(this.affectedTree.children.isEmpty(),"affectedTree should not have overlapping affected paths."),this;{let n=this.affectedTree.subtree(new D(e));return new t(O(),n,this.revert)}}else return _(A(this.path)===e,"operationForChild called for unrelated child."),new t(U(this.path),this.affectedTree,this.revert)}};/**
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
 */var tr=class t{constructor(e,n){this.source=e,this.path=n,this.type=we.LISTEN_COMPLETE}operationForChild(e){return R(this.path)?new t(this.source,O()):new t(this.source,U(this.path))}};/**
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
 */var Wt=class t{constructor(e,n,i){this.source=e,this.path=n,this.snap=i,this.type=we.OVERWRITE}operationForChild(e){return R(this.path)?new t(this.source,O(),this.snap.getImmediateChild(e)):new t(this.source,U(this.path),this.snap)}};/**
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
 */var Mn=class t{constructor(e,n,i){this.source=e,this.path=n,this.children=i,this.type=we.MERGE}operationForChild(e){if(R(this.path)){let n=this.children.subtree(new D(e));return n.isEmpty()?null:n.value?new Wt(this.source,O(),n.value):new t(this.source,O(),n)}else return _(A(this.path)===e,"Can't get a merge for a child not on the path of the operation"),new t(this.source,U(this.path),this.children)}toString(){return"Operation("+this.path+": "+this.source.toString()+" merge: "+this.children.toString()+")"}};/**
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
 */var Re=class{constructor(e,n,i){this.node_=e,this.fullyInitialized_=n,this.filtered_=i}isFullyInitialized(){return this.fullyInitialized_}isFiltered(){return this.filtered_}isCompleteForPath(e){if(R(e))return this.isFullyInitialized()&&!this.filtered_;let n=A(e);return this.isCompleteForChild(n)}isCompleteForChild(e){return this.isFullyInitialized()&&!this.filtered_||this.node_.hasChild(e)}getNode(){return this.node_}};/**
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
 */var To=class{constructor(e){this.query_=e,this.index_=this.query_._queryParams.getIndex()}};function Om(t,e,n,i){let r=[],s=[];return e.forEach(o=>{o.type==="child_changed"&&t.index_.indexedValueChanged(o.oldSnap,o.snapshotNode)&&s.push(Cm(o.childName,o.snapshotNode))}),Sn(t,r,"child_removed",e,i,n),Sn(t,r,"child_added",e,i,n),Sn(t,r,"child_moved",s,i,n),Sn(t,r,"child_changed",e,i,n),Sn(t,r,"value",e,i,n),r}function Sn(t,e,n,i,r,s){let o=i.filter(a=>a.type===n);o.sort((a,c)=>Lm(t,a,c)),o.forEach(a=>{let c=Dm(t,a,s);r.forEach(l=>{l.respondsTo(a.type)&&e.push(l.createEvent(c,t.query_))})})}function Dm(t,e,n){return e.type==="value"||e.type==="child_removed"||(e.prevName=n.getPredecessorChildName(e.childName,e.snapshotNode,t.index_)),e}function Lm(t,e,n){if(e.childName==null||n.childName==null)throw it("Should only compare child_ events.");let i=new N(e.childName,e.snapshotNode),r=new N(n.childName,n.snapshotNode);return t.index_.compare(i,r)}/**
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
 */function yr(t,e){return{eventCache:t,serverCache:e}}function An(t,e,n,i){return yr(new Re(e,n,i),t.serverCache)}function gu(t,e,n,i){return yr(t.eventCache,new Re(e,n,i))}function nr(t){return t.eventCache.isFullyInitialized()?t.eventCache.getNode():null}function Et(t){return t.serverCache.isFullyInitialized()?t.serverCache.getNode():null}/**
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
 */var qs,xm=()=>(qs||(qs=new me(xp)),qs),ae=class t{static fromObject(e){let n=new t(null);return J(e,(i,r)=>{n=n.set(new D(i),r)}),n}constructor(e,n=xm()){this.value=e,this.children=n}isEmpty(){return this.value===null&&this.children.isEmpty()}findRootMostMatchingPathAndValue(e,n){if(this.value!=null&&n(this.value))return{path:O(),value:this.value};if(R(e))return null;{let i=A(e),r=this.children.get(i);if(r!==null){let s=r.findRootMostMatchingPathAndValue(U(e),n);return s!=null?{path:j(new D(i),s.path),value:s.value}:null}else return null}}findRootMostValueAndPath(e){return this.findRootMostMatchingPathAndValue(e,()=>!0)}subtree(e){if(R(e))return this;{let n=A(e),i=this.children.get(n);return i!==null?i.subtree(U(e)):new t(null)}}set(e,n){if(R(e))return new t(n,this.children);{let i=A(e),s=(this.children.get(i)||new t(null)).set(U(e),n),o=this.children.insert(i,s);return new t(this.value,o)}}remove(e){if(R(e))return this.children.isEmpty()?new t(null):new t(null,this.children);{let n=A(e),i=this.children.get(n);if(i){let r=i.remove(U(e)),s;return r.isEmpty()?s=this.children.remove(n):s=this.children.insert(n,r),this.value===null&&s.isEmpty()?new t(null):new t(this.value,s)}else return this}}get(e){if(R(e))return this.value;{let n=A(e),i=this.children.get(n);return i?i.get(U(e)):null}}setTree(e,n){if(R(e))return n;{let i=A(e),s=(this.children.get(i)||new t(null)).setTree(U(e),n),o;return s.isEmpty()?o=this.children.remove(i):o=this.children.insert(i,s),new t(this.value,o)}}fold(e){return this.fold_(O(),e)}fold_(e,n){let i={};return this.children.inorderTraversal((r,s)=>{i[r]=s.fold_(j(e,r),n)}),n(e,this.value,i)}findOnPath(e,n){return this.findOnPath_(e,O(),n)}findOnPath_(e,n,i){let r=this.value?i(n,this.value):!1;if(r)return r;if(R(e))return null;{let s=A(e),o=this.children.get(s);return o?o.findOnPath_(U(e),j(n,s),i):null}}foreachOnPath(e,n){return this.foreachOnPath_(e,O(),n)}foreachOnPath_(e,n,i){if(R(e))return this;{this.value&&i(n,this.value);let r=A(e),s=this.children.get(r);return s?s.foreachOnPath_(U(e),j(n,r),i):new t(null)}}foreach(e){this.foreach_(O(),e)}foreach_(e,n){this.children.inorderTraversal((i,r)=>{r.foreach_(j(e,i),n)}),this.value&&n(e,this.value)}foreachChild(e){this.children.inorderTraversal((n,i)=>{i.value&&e(n,i.value)})}};/**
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
 */var Ee=class t{constructor(e){this.writeTree_=e}static empty(){return new t(new ae(null))}};function Rn(t,e,n){if(R(e))return new Ee(new ae(n));{let i=t.writeTree_.findRootMostValueAndPath(e);if(i!=null){let r=i.path,s=i.value,o=se(r,e);return s=s.updateChild(o,n),new Ee(t.writeTree_.set(r,s))}else{let r=new ae(n),s=t.writeTree_.setTree(e,r);return new Ee(s)}}}function Co(t,e,n){let i=t;return J(n,(r,s)=>{i=Rn(i,j(e,r),s)}),i}function Al(t,e){if(R(e))return Ee.empty();{let n=t.writeTree_.setTree(e,new ae(null));return new Ee(n)}}function So(t,e){return bt(t,e)!=null}function bt(t,e){let n=t.writeTree_.findRootMostValueAndPath(e);return n!=null?t.writeTree_.get(n.path).getChild(se(n.path,e)):null}function Rl(t){let e=[],n=t.writeTree_.value;return n!=null?n.isLeafNode()||n.forEachChild(V,(i,r)=>{e.push(new N(i,r))}):t.writeTree_.children.inorderTraversal((i,r)=>{r.value!=null&&e.push(new N(i,r.value))}),e}function Qe(t,e){if(R(e))return t;{let n=bt(t,e);return n!=null?new Ee(new ae(n)):new Ee(t.writeTree_.subtree(e))}}function ko(t){return t.writeTree_.isEmpty()}function Vt(t,e){return yu(O(),t.writeTree_,e)}function yu(t,e,n){if(e.value!=null)return n.updateChild(t,e.value);{let i=null;return e.children.inorderTraversal((r,s)=>{r===".priority"?(_(s.value!==null,"Priority writes must always be leaf nodes"),i=s.value):n=yu(j(t,r),s,n)}),!n.getChild(t).isEmpty()&&i!==null&&(n=n.updateChild(j(t,".priority"),i)),n}}/**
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
 */function vr(t,e){return Iu(e,t)}function Mm(t,e,n,i,r){_(i>t.lastWriteId,"Stacking an older write on top of newer ones"),r===void 0&&(r=!0),t.allWrites.push({path:e,snap:n,writeId:i,visible:r}),r&&(t.visibleWrites=Rn(t.visibleWrites,e,n)),t.lastWriteId=i}function Fm(t,e,n,i){_(i>t.lastWriteId,"Stacking an older merge on top of newer ones"),t.allWrites.push({path:e,children:n,writeId:i,visible:!0}),t.visibleWrites=Co(t.visibleWrites,e,n),t.lastWriteId=i}function Um(t,e){for(let n=0;n<t.allWrites.length;n++){let i=t.allWrites[n];if(i.writeId===e)return i}return null}function Wm(t,e){let n=t.allWrites.findIndex(a=>a.writeId===e);_(n>=0,"removeWrite called with nonexistent writeId.");let i=t.allWrites[n];t.allWrites.splice(n,1);let r=i.visible,s=!1,o=t.allWrites.length-1;for(;r&&o>=0;){let a=t.allWrites[o];a.visible&&(o>=n&&Vm(a,i.path)?r=!1:pe(i.path,a.path)&&(s=!0)),o--}if(r){if(s)return Hm(t),!0;if(i.snap)t.visibleWrites=Al(t.visibleWrites,i.path);else{let a=i.children;J(a,c=>{t.visibleWrites=Al(t.visibleWrites,j(i.path,c))})}return!0}else return!1}function Vm(t,e){if(t.snap)return pe(t.path,e);for(let n in t.children)if(t.children.hasOwnProperty(n)&&pe(j(t.path,n),e))return!0;return!1}function Hm(t){t.visibleWrites=vu(t.allWrites,jm,O()),t.allWrites.length>0?t.lastWriteId=t.allWrites[t.allWrites.length-1].writeId:t.lastWriteId=-1}function jm(t){return t.visible}function vu(t,e,n){let i=Ee.empty();for(let r=0;r<t.length;++r){let s=t[r];if(e(s)){let o=s.path,a;if(s.snap)pe(n,o)?(a=se(n,o),i=Rn(i,a,s.snap)):pe(o,n)&&(a=se(o,n),i=Rn(i,O(),s.snap.getChild(a)));else if(s.children){if(pe(n,o))a=se(n,o),i=Co(i,a,s.children);else if(pe(o,n))if(a=se(o,n),R(a))i=Co(i,O(),s.children);else{let c=Ve(s.children,A(a));if(c){let l=c.getChild(U(a));i=Rn(i,O(),l)}}}else throw it("WriteRecord should have .snap or .children")}}return i}function wu(t,e,n,i,r){if(!i&&!r){let s=bt(t.visibleWrites,e);if(s!=null)return s;{let o=Qe(t.visibleWrites,e);if(ko(o))return n;if(n==null&&!So(o,O()))return null;{let a=n||C.EMPTY_NODE;return Vt(o,a)}}}else{let s=Qe(t.visibleWrites,e);if(!r&&ko(s))return n;if(!r&&n==null&&!So(s,O()))return null;{let o=function(l){return(l.visible||r)&&(!i||!~i.indexOf(l.writeId))&&(pe(l.path,e)||pe(e,l.path))},a=vu(t.allWrites,o,e),c=n||C.EMPTY_NODE;return Vt(a,c)}}}function Bm(t,e,n){let i=C.EMPTY_NODE,r=bt(t.visibleWrites,e);if(r)return r.isLeafNode()||r.forEachChild(V,(s,o)=>{i=i.updateImmediateChild(s,o)}),i;if(n){let s=Qe(t.visibleWrites,e);return n.forEachChild(V,(o,a)=>{let c=Vt(Qe(s,new D(o)),a);i=i.updateImmediateChild(o,c)}),Rl(s).forEach(o=>{i=i.updateImmediateChild(o.name,o.node)}),i}else{let s=Qe(t.visibleWrites,e);return Rl(s).forEach(o=>{i=i.updateImmediateChild(o.name,o.node)}),i}}function Gm(t,e,n,i,r){_(i||r,"Either existingEventSnap or existingServerSnap must exist");let s=j(e,n);if(So(t.visibleWrites,s))return null;{let o=Qe(t.visibleWrites,s);return ko(o)?r.getChild(n):Vt(o,r.getChild(n))}}function qm(t,e,n,i){let r=j(e,n),s=bt(t.visibleWrites,r);if(s!=null)return s;if(i.isCompleteForChild(n)){let o=Qe(t.visibleWrites,r);return Vt(o,i.getNode().getImmediateChild(n))}else return null}function $m(t,e){return bt(t.visibleWrites,e)}function zm(t,e,n,i,r,s,o){let a,c=Qe(t.visibleWrites,e),l=bt(c,O());if(l!=null)a=l;else if(n!=null)a=Vt(c,n);else return[];if(a=a.withIndex(o),!a.isEmpty()&&!a.isLeafNode()){let u=[],h=o.getCompare(),d=s?a.getReverseIteratorFrom(i,o):a.getIteratorFrom(i,o),f=d.getNext();for(;f&&u.length<r;)h(f,i)!==0&&u.push(f),f=d.getNext();return u}else return[]}function Km(){return{visibleWrites:Ee.empty(),allWrites:[],lastWriteId:-1}}function ir(t,e,n,i){return wu(t.writeTree,t.treePath,e,n,i)}function ta(t,e){return Bm(t.writeTree,t.treePath,e)}function Nl(t,e,n,i){return Gm(t.writeTree,t.treePath,e,n,i)}function rr(t,e){return $m(t.writeTree,j(t.treePath,e))}function Ym(t,e,n,i,r,s){return zm(t.writeTree,t.treePath,e,n,i,r,s)}function na(t,e,n){return qm(t.writeTree,t.treePath,e,n)}function Eu(t,e){return Iu(j(t.treePath,e),t.writeTree)}function Iu(t,e){return{treePath:t,writeTree:e}}/**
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
 */var Ao=class{constructor(){this.changeMap=new Map}trackChildChange(e){let n=e.type,i=e.childName;_(n==="child_added"||n==="child_changed"||n==="child_removed","Only child changes supported for tracking"),_(i!==".priority","Only non-priority child changes can be tracked.");let r=this.changeMap.get(i);if(r){let s=r.type;if(n==="child_added"&&s==="child_removed")this.changeMap.set(i,Ln(i,e.snapshotNode,r.snapshotNode));else if(n==="child_removed"&&s==="child_added")this.changeMap.delete(i);else if(n==="child_removed"&&s==="child_changed")this.changeMap.set(i,Dn(i,r.oldSnap));else if(n==="child_changed"&&s==="child_added")this.changeMap.set(i,Ut(i,e.snapshotNode));else if(n==="child_changed"&&s==="child_changed")this.changeMap.set(i,Ln(i,e.snapshotNode,r.oldSnap));else throw it("Illegal combination of changes: "+e+" occurred after "+r)}else this.changeMap.set(i,e)}getChanges(){return Array.from(this.changeMap.values())}};/**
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
 */var Ro=class{getCompleteChild(e){return null}getChildAfterChild(e,n,i){return null}},bu=new Ro,Fn=class{constructor(e,n,i=null){this.writes_=e,this.viewCache_=n,this.optCompleteServerCache_=i}getCompleteChild(e){let n=this.viewCache_.eventCache;if(n.isCompleteForChild(e))return n.getNode().getImmediateChild(e);{let i=this.optCompleteServerCache_!=null?new Re(this.optCompleteServerCache_,!0,!1):this.viewCache_.serverCache;return na(this.writes_,e,i)}}getChildAfterChild(e,n,i){let r=this.optCompleteServerCache_!=null?this.optCompleteServerCache_:Et(this.viewCache_),s=Ym(this.writes_,r,n,1,i,e);return s.length===0?null:s[0]}};/**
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
 */function Jm(t){return{filter:t}}function Qm(t,e){_(e.eventCache.getNode().isIndexed(t.filter.getIndex()),"Event snap not indexed"),_(e.serverCache.getNode().isIndexed(t.filter.getIndex()),"Server snap not indexed")}function Xm(t,e,n,i,r){let s=new Ao,o,a;if(n.type===we.OVERWRITE){let l=n;l.source.fromUser?o=No(t,e,l.path,l.snap,i,r,s):(_(l.source.fromServer,"Unknown source."),a=l.source.tagged||e.serverCache.isFiltered()&&!R(l.path),o=sr(t,e,l.path,l.snap,i,r,a,s))}else if(n.type===we.MERGE){let l=n;l.source.fromUser?o=e_(t,e,l.path,l.children,i,r,s):(_(l.source.fromServer,"Unknown source."),a=l.source.tagged||e.serverCache.isFiltered(),o=Po(t,e,l.path,l.children,i,r,a,s))}else if(n.type===we.ACK_USER_WRITE){let l=n;l.revert?o=i_(t,e,l.path,i,r,s):o=t_(t,e,l.path,l.affectedTree,i,r,s)}else if(n.type===we.LISTEN_COMPLETE)o=n_(t,e,n.path,i,s);else throw it("Unknown operation type: "+n.type);let c=s.getChanges();return Zm(e,o,c),{viewCache:o,changes:c}}function Zm(t,e,n){let i=e.eventCache;if(i.isFullyInitialized()){let r=i.getNode().isLeafNode()||i.getNode().isEmpty(),s=nr(t);(n.length>0||!t.eventCache.isFullyInitialized()||r&&!i.getNode().equals(s)||!i.getNode().getPriority().equals(s.getPriority()))&&n.push(_u(nr(e)))}}function Tu(t,e,n,i,r,s){let o=e.eventCache;if(rr(i,n)!=null)return e;{let a,c;if(R(n))if(_(e.serverCache.isFullyInitialized(),"If change path is empty, we must have complete server data"),e.serverCache.isFiltered()){let l=Et(e),u=l instanceof C?l:C.EMPTY_NODE,h=ta(i,u);a=t.filter.updateFullNode(e.eventCache.getNode(),h,s)}else{let l=ir(i,Et(e));a=t.filter.updateFullNode(e.eventCache.getNode(),l,s)}else{let l=A(n);if(l===".priority"){_(et(n)===1,"Can't have a priority with additional path components");let u=o.getNode();c=e.serverCache.getNode();let h=Nl(i,n,u,c);h!=null?a=t.filter.updatePriority(u,h):a=o.getNode()}else{let u=U(n),h;if(o.isCompleteForChild(l)){c=e.serverCache.getNode();let d=Nl(i,n,o.getNode(),c);d!=null?h=o.getNode().getImmediateChild(l).updateChild(u,d):h=o.getNode().getImmediateChild(l)}else h=na(i,l,e.serverCache);h!=null?a=t.filter.updateChild(o.getNode(),l,h,u,r,s):a=o.getNode()}}return An(e,a,o.isFullyInitialized()||R(n),t.filter.filtersNodes())}}function sr(t,e,n,i,r,s,o,a){let c=e.serverCache,l,u=o?t.filter:t.filter.getIndexedFilter();if(R(n))l=u.updateFullNode(c.getNode(),i,null);else if(u.filtersNodes()&&!c.isFiltered()){let f=c.getNode().updateChild(n,i);l=u.updateFullNode(c.getNode(),f,null)}else{let f=A(n);if(!c.isCompleteForPath(n)&&et(n)>1)return e;let m=U(n),y=c.getNode().getImmediateChild(f).updateChild(m,i);f===".priority"?l=u.updatePriority(c.getNode(),y):l=u.updateChild(c.getNode(),f,y,m,bu,null)}let h=gu(e,l,c.isFullyInitialized()||R(n),u.filtersNodes()),d=new Fn(r,h,s);return Tu(t,h,n,r,d,a)}function No(t,e,n,i,r,s,o){let a=e.eventCache,c,l,u=new Fn(r,e,s);if(R(n))l=t.filter.updateFullNode(e.eventCache.getNode(),i,o),c=An(e,l,!0,t.filter.filtersNodes());else{let h=A(n);if(h===".priority")l=t.filter.updatePriority(e.eventCache.getNode(),i),c=An(e,l,a.isFullyInitialized(),a.isFiltered());else{let d=U(n),f=a.getNode().getImmediateChild(h),m;if(R(d))m=i;else{let p=u.getCompleteChild(h);p!=null?Yo(d)===".priority"&&p.getChild(lu(d)).isEmpty()?m=p:m=p.updateChild(d,i):m=C.EMPTY_NODE}if(f.equals(m))c=e;else{let p=t.filter.updateChild(a.getNode(),h,m,d,u,o);c=An(e,p,a.isFullyInitialized(),t.filter.filtersNodes())}}}return c}function Pl(t,e){return t.eventCache.isCompleteForChild(e)}function e_(t,e,n,i,r,s,o){let a=e;return i.foreach((c,l)=>{let u=j(n,c);Pl(e,A(u))&&(a=No(t,a,u,l,r,s,o))}),i.foreach((c,l)=>{let u=j(n,c);Pl(e,A(u))||(a=No(t,a,u,l,r,s,o))}),a}function Ol(t,e,n){return n.foreach((i,r)=>{e=e.updateChild(i,r)}),e}function Po(t,e,n,i,r,s,o,a){if(e.serverCache.getNode().isEmpty()&&!e.serverCache.isFullyInitialized())return e;let c=e,l;R(n)?l=i:l=new ae(null).setTree(n,i);let u=e.serverCache.getNode();return l.children.inorderTraversal((h,d)=>{if(u.hasChild(h)){let f=e.serverCache.getNode().getImmediateChild(h),m=Ol(t,f,d);c=sr(t,c,new D(h),m,r,s,o,a)}}),l.children.inorderTraversal((h,d)=>{let f=!e.serverCache.isCompleteForChild(h)&&d.value===null;if(!u.hasChild(h)&&!f){let m=e.serverCache.getNode().getImmediateChild(h),p=Ol(t,m,d);c=sr(t,c,new D(h),p,r,s,o,a)}}),c}function t_(t,e,n,i,r,s,o){if(rr(r,n)!=null)return e;let a=e.serverCache.isFiltered(),c=e.serverCache;if(i.value!=null){if(R(n)&&c.isFullyInitialized()||c.isCompleteForPath(n))return sr(t,e,n,c.getNode().getChild(n),r,s,a,o);if(R(n)){let l=new ae(null);return c.getNode().forEachChild(yt,(u,h)=>{l=l.set(new D(u),h)}),Po(t,e,n,l,r,s,a,o)}else return e}else{let l=new ae(null);return i.foreach((u,h)=>{let d=j(n,u);c.isCompleteForPath(d)&&(l=l.set(u,c.getNode().getChild(d)))}),Po(t,e,n,l,r,s,a,o)}}function n_(t,e,n,i,r){let s=e.serverCache,o=gu(e,s.getNode(),s.isFullyInitialized()||R(n),s.isFiltered());return Tu(t,o,n,i,bu,r)}function i_(t,e,n,i,r,s){let o;if(rr(i,n)!=null)return e;{let a=new Fn(i,e,r),c=e.eventCache.getNode(),l;if(R(n)||A(n)===".priority"){let u;if(e.serverCache.isFullyInitialized())u=ir(i,Et(e));else{let h=e.serverCache.getNode();_(h instanceof C,"serverChildren would be complete if leaf node"),u=ta(i,h)}u=u,l=t.filter.updateFullNode(c,u,s)}else{let u=A(n),h=na(i,u,e.serverCache);h==null&&e.serverCache.isCompleteForChild(u)&&(h=c.getImmediateChild(u)),h!=null?l=t.filter.updateChild(c,u,h,U(n),a,s):e.eventCache.getNode().hasChild(u)?l=t.filter.updateChild(c,u,C.EMPTY_NODE,U(n),a,s):l=c,l.isEmpty()&&e.serverCache.isFullyInitialized()&&(o=ir(i,Et(e)),o.isLeafNode()&&(l=t.filter.updateFullNode(l,o,s)))}return o=e.serverCache.isFullyInitialized()||rr(i,O())!=null,An(e,l,o,t.filter.filtersNodes())}}/**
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
 */var Oo=class{constructor(e,n){this.query_=e,this.eventRegistrations_=[];let i=this.query_._queryParams,r=new xn(i.getIndex()),s=Sm(i);this.processor_=Jm(s);let o=n.serverCache,a=n.eventCache,c=r.updateFullNode(C.EMPTY_NODE,o.getNode(),null),l=s.updateFullNode(C.EMPTY_NODE,a.getNode(),null),u=new Re(c,o.isFullyInitialized(),r.filtersNodes()),h=new Re(l,a.isFullyInitialized(),s.filtersNodes());this.viewCache_=yr(h,u),this.eventGenerator_=new To(this.query_)}get query(){return this.query_}};function r_(t){return t.viewCache_.serverCache.getNode()}function s_(t){return nr(t.viewCache_)}function o_(t,e){let n=Et(t.viewCache_);return n&&(t.query._queryParams.loadsAllData()||!R(e)&&!n.getImmediateChild(A(e)).isEmpty())?n.getChild(e):null}function Dl(t){return t.eventRegistrations_.length===0}function a_(t,e){t.eventRegistrations_.push(e)}function Ll(t,e,n){let i=[];if(n){_(e==null,"A cancel should cancel all event registrations.");let r=t.query._path;t.eventRegistrations_.forEach(s=>{let o=s.createCancelEvent(n,r);o&&i.push(o)})}if(e){let r=[];for(let s=0;s<t.eventRegistrations_.length;++s){let o=t.eventRegistrations_[s];if(!o.matches(e))r.push(o);else if(e.hasAnyCallback()){r=r.concat(t.eventRegistrations_.slice(s+1));break}}t.eventRegistrations_=r}else t.eventRegistrations_=[];return i}function xl(t,e,n,i){e.type===we.MERGE&&e.source.queryId!==null&&(_(Et(t.viewCache_),"We should always have a full cache before handling merges"),_(nr(t.viewCache_),"Missing event cache, even though we have a server cache"));let r=t.viewCache_,s=Xm(t.processor_,r,e,n,i);return Qm(t.processor_,s.viewCache),_(s.viewCache.serverCache.isFullyInitialized()||!r.serverCache.isFullyInitialized(),"Once a server snap is complete, it should never go back"),t.viewCache_=s.viewCache,Cu(t,s.changes,s.viewCache.eventCache.getNode(),null)}function c_(t,e){let n=t.viewCache_.eventCache,i=[];return n.getNode().isLeafNode()||n.getNode().forEachChild(V,(s,o)=>{i.push(Ut(s,o))}),n.isFullyInitialized()&&i.push(_u(n.getNode())),Cu(t,i,n.getNode(),e)}function Cu(t,e,n,i){let r=i?[i]:t.eventRegistrations_;return Om(t.eventGenerator_,e,n,r)}/**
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
 */var or,ar=class{constructor(){this.views=new Map}};function l_(t){_(!or,"__referenceConstructor has already been defined"),or=t}function u_(){return _(or,"Reference.ts has not been loaded"),or}function h_(t){return t.views.size===0}function ia(t,e,n,i){let r=e.source.queryId;if(r!==null){let s=t.views.get(r);return _(s!=null,"SyncTree gave us an op for an invalid query."),xl(s,e,n,i)}else{let s=[];for(let o of t.views.values())s=s.concat(xl(o,e,n,i));return s}}function Su(t,e,n,i,r){let s=e._queryIdentifier,o=t.views.get(s);if(!o){let a=ir(n,r?i:null),c=!1;a?c=!0:i instanceof C?(a=ta(n,i),c=!1):(a=C.EMPTY_NODE,c=!1);let l=yr(new Re(a,c,!1),new Re(i,r,!1));return new Oo(e,l)}return o}function d_(t,e,n,i,r,s){let o=Su(t,e,i,r,s);return t.views.has(e._queryIdentifier)||t.views.set(e._queryIdentifier,o),a_(o,n),c_(o,n)}function f_(t,e,n,i){let r=e._queryIdentifier,s=[],o=[],a=tt(t);if(r==="default")for(let[c,l]of t.views.entries())o=o.concat(Ll(l,n,i)),Dl(l)&&(t.views.delete(c),l.query._queryParams.loadsAllData()||s.push(l.query));else{let c=t.views.get(r);c&&(o=o.concat(Ll(c,n,i)),Dl(c)&&(t.views.delete(r),c.query._queryParams.loadsAllData()||s.push(c.query)))}return a&&!tt(t)&&s.push(new(u_())(e._repo,e._path)),{removed:s,events:o}}function ku(t){let e=[];for(let n of t.views.values())n.query._queryParams.loadsAllData()||e.push(n);return e}function Xe(t,e){let n=null;for(let i of t.views.values())n=n||o_(i,e);return n}function Au(t,e){if(e._queryParams.loadsAllData())return wr(t);{let i=e._queryIdentifier;return t.views.get(i)}}function Ru(t,e){return Au(t,e)!=null}function tt(t){return wr(t)!=null}function wr(t){for(let e of t.views.values())if(e.query._queryParams.loadsAllData())return e;return null}/**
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
 */var cr;function p_(t){_(!cr,"__referenceConstructor has already been defined"),cr=t}function m_(){return _(cr,"Reference.ts has not been loaded"),cr}var __=1,lr=class{constructor(e){this.listenProvider_=e,this.syncPointTree_=new ae(null),this.pendingWriteTree_=Km(),this.tagToQueryMap=new Map,this.queryToTagMap=new Map}};function ra(t,e,n,i,r){return Mm(t.pendingWriteTree_,e,n,i,r),r?$t(t,new Wt(Xo(),e,n)):[]}function g_(t,e,n,i){Fm(t.pendingWriteTree_,e,n,i);let r=ae.fromObject(n);return $t(t,new Mn(Xo(),e,r))}function Ke(t,e,n=!1){let i=Um(t.pendingWriteTree_,e);if(Wm(t.pendingWriteTree_,e)){let s=new ae(null);return i.snap!=null?s=s.set(O(),!0):J(i.children,o=>{s=s.set(new D(o),!0)}),$t(t,new bo(i.path,s,n))}else return[]}function qn(t,e,n){return $t(t,new Wt(Zo(),e,n))}function y_(t,e,n){let i=ae.fromObject(n);return $t(t,new Mn(Zo(),e,i))}function v_(t,e){return $t(t,new tr(Zo(),e))}function w_(t,e,n){let i=sa(t,n);if(i){let r=oa(i),s=r.path,o=r.queryId,a=se(s,e),c=new tr(ea(o),a);return aa(t,s,c)}else return[]}function ur(t,e,n,i,r=!1){let s=e._path,o=t.syncPointTree_.get(s),a=[];if(o&&(e._queryIdentifier==="default"||Ru(o,e))){let c=f_(o,e,n,i);h_(o)&&(t.syncPointTree_=t.syncPointTree_.remove(s));let l=c.removed;if(a=c.events,!r){let u=l.findIndex(d=>d._queryParams.loadsAllData())!==-1,h=t.syncPointTree_.findOnPath(s,(d,f)=>tt(f));if(u&&!h){let d=t.syncPointTree_.subtree(s);if(!d.isEmpty()){let f=b_(d);for(let m=0;m<f.length;++m){let p=f[m],y=p.query,b=Du(t,p);t.listenProvider_.startListening(Nn(y),Un(t,y),b.hashFn,b.onComplete)}}}!h&&l.length>0&&!i&&(u?t.listenProvider_.stopListening(Nn(e),null):l.forEach(d=>{let f=t.queryToTagMap.get(Ir(d));t.listenProvider_.stopListening(Nn(d),f)}))}T_(t,l)}return a}function Nu(t,e,n,i){let r=sa(t,i);if(r!=null){let s=oa(r),o=s.path,a=s.queryId,c=se(o,e),l=new Wt(ea(a),c,n);return aa(t,o,l)}else return[]}function E_(t,e,n,i){let r=sa(t,i);if(r){let s=oa(r),o=s.path,a=s.queryId,c=se(o,e),l=ae.fromObject(n),u=new Mn(ea(a),c,l);return aa(t,o,u)}else return[]}function Do(t,e,n,i=!1){let r=e._path,s=null,o=!1;t.syncPointTree_.foreachOnPath(r,(d,f)=>{let m=se(d,r);s=s||Xe(f,m),o=o||tt(f)});let a=t.syncPointTree_.get(r);a?(o=o||tt(a),s=s||Xe(a,O())):(a=new ar,t.syncPointTree_=t.syncPointTree_.set(r,a));let c;s!=null?c=!0:(c=!1,s=C.EMPTY_NODE,t.syncPointTree_.subtree(r).foreachChild((f,m)=>{let p=Xe(m,O());p&&(s=s.updateImmediateChild(f,p))}));let l=Ru(a,e);if(!l&&!e._queryParams.loadsAllData()){let d=Ir(e);_(!t.queryToTagMap.has(d),"View does not exist, but we have a tag");let f=C_();t.queryToTagMap.set(d,f),t.tagToQueryMap.set(f,d)}let u=vr(t.pendingWriteTree_,r),h=d_(a,e,n,u,s,c);if(!l&&!o&&!i){let d=Au(a,e);h=h.concat(S_(t,e,d))}return h}function Er(t,e,n){let r=t.pendingWriteTree_,s=t.syncPointTree_.findOnPath(e,(o,a)=>{let c=se(o,e),l=Xe(a,c);if(l)return l});return wu(r,e,s,n,!0)}function I_(t,e){let n=e._path,i=null;t.syncPointTree_.foreachOnPath(n,(l,u)=>{let h=se(l,n);i=i||Xe(u,h)});let r=t.syncPointTree_.get(n);r?i=i||Xe(r,O()):(r=new ar,t.syncPointTree_=t.syncPointTree_.set(n,r));let s=i!=null,o=s?new Re(i,!0,!1):null,a=vr(t.pendingWriteTree_,e._path),c=Su(r,e,a,s?o.getNode():C.EMPTY_NODE,s);return s_(c)}function $t(t,e){return Pu(e,t.syncPointTree_,null,vr(t.pendingWriteTree_,O()))}function Pu(t,e,n,i){if(R(t.path))return Ou(t,e,n,i);{let r=e.get(O());n==null&&r!=null&&(n=Xe(r,O()));let s=[],o=A(t.path),a=t.operationForChild(o),c=e.children.get(o);if(c&&a){let l=n?n.getImmediateChild(o):null,u=Eu(i,o);s=s.concat(Pu(a,c,l,u))}return r&&(s=s.concat(ia(r,t,i,n))),s}}function Ou(t,e,n,i){let r=e.get(O());n==null&&r!=null&&(n=Xe(r,O()));let s=[];return e.children.inorderTraversal((o,a)=>{let c=n?n.getImmediateChild(o):null,l=Eu(i,o),u=t.operationForChild(o);u&&(s=s.concat(Ou(u,a,c,l)))}),r&&(s=s.concat(ia(r,t,i,n))),s}function Du(t,e){let n=e.query,i=Un(t,n);return{hashFn:()=>(r_(e)||C.EMPTY_NODE).hash(),onComplete:r=>{if(r==="ok")return i?w_(t,n._path,i):v_(t,n._path);{let s=Up(r,n);return ur(t,n,null,s)}}}}function Un(t,e){let n=Ir(e);return t.queryToTagMap.get(n)}function Ir(t){return t._path.toString()+"$"+t._queryIdentifier}function sa(t,e){return t.tagToQueryMap.get(e)}function oa(t){let e=t.indexOf("$");return _(e!==-1&&e<t.length-1,"Bad queryKey."),{queryId:t.substr(e+1),path:new D(t.substr(0,e))}}function aa(t,e,n){let i=t.syncPointTree_.get(e);_(i,"Missing sync point for query tag that we're tracking");let r=vr(t.pendingWriteTree_,e);return ia(i,n,r,null)}function b_(t){return t.fold((e,n,i)=>{if(n&&tt(n))return[wr(n)];{let r=[];return n&&(r=ku(n)),J(i,(s,o)=>{r=r.concat(o)}),r}})}function Nn(t){return t._queryParams.loadsAllData()&&!t._queryParams.isDefault()?new(m_())(t._repo,t._path):t}function T_(t,e){for(let n=0;n<e.length;++n){let i=e[n];if(!i._queryParams.loadsAllData()){let r=Ir(i),s=t.queryToTagMap.get(r);t.queryToTagMap.delete(r),t.tagToQueryMap.delete(s)}}}function C_(){return __++}function S_(t,e,n){let i=e._path,r=Un(t,e),s=Du(t,n),o=t.listenProvider_.startListening(Nn(e),r,s.hashFn,s.onComplete),a=t.syncPointTree_.subtree(i);if(r)_(!tt(a.value),"If we're adding a query, it shouldn't be shadowed");else{let c=a.fold((l,u,h)=>{if(!R(l)&&u&&tt(u))return[wr(u).query];{let d=[];return u&&(d=d.concat(ku(u).map(f=>f.query))),J(h,(f,m)=>{d=d.concat(m)}),d}});for(let l=0;l<c.length;++l){let u=c[l];t.listenProvider_.stopListening(Nn(u),Un(t,u))}}return o}/**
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
 */var Lo=class t{constructor(e){this.node_=e}getImmediateChild(e){let n=this.node_.getImmediateChild(e);return new t(n)}node(){return this.node_}},xo=class t{constructor(e,n){this.syncTree_=e,this.path_=n}getImmediateChild(e){let n=j(this.path_,e);return new t(this.syncTree_,n)}node(){return Er(this.syncTree_,this.path_)}},k_=function(t){return t=t||{},t.timestamp=t.timestamp||new Date().getTime(),t},Ml=function(t,e,n){if(!t||typeof t!="object")return t;if(_(".sv"in t,"Unexpected leaf node or priority contents"),typeof t[".sv"]=="string")return A_(t[".sv"],e,n);if(typeof t[".sv"]=="object")return R_(t[".sv"],e);_(!1,"Unexpected server value: "+JSON.stringify(t,null,2))},A_=function(t,e,n){if(t==="timestamp")return n.timestamp;_(!1,"Unexpected server value: "+t)},R_=function(t,e,n){t.hasOwnProperty("increment")||_(!1,"Unexpected server value: "+JSON.stringify(t,null,2));let i=t.increment;typeof i!="number"&&_(!1,"Unexpected increment value: "+i);let r=e.node();if(_(r!==null&&typeof r<"u","Expected ChildrenNode.EMPTY_NODE for nulls"),!r.isLeafNode())return i;let o=r.getValue();return typeof o!="number"?i:o+i},Lu=function(t,e,n,i){return la(e,new xo(n,t),i)},ca=function(t,e,n){return la(t,new Lo(e),n)};function la(t,e,n){let i=t.getPriority().val(),r=Ml(i,e.getImmediateChild(".priority"),n),s;if(t.isLeafNode()){let o=t,a=Ml(o.getValue(),e,n);return a!==o.getValue()||r!==o.getPriority().val()?new Fe(a,H(r)):t}else{let o=t;return s=o,r!==o.getPriority().val()&&(s=s.updatePriority(new Fe(r))),o.forEachChild(V,(a,c)=>{let l=la(c,e.getImmediateChild(a),n);l!==c&&(s=s.updateImmediateChild(a,l))}),s}}/**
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
 */var Wn=class{constructor(e="",n=null,i={children:{},childCount:0}){this.name=e,this.parent=n,this.node=i}};function br(t,e){let n=e instanceof D?e:new D(e),i=t,r=A(n);for(;r!==null;){let s=Ve(i.node.children,r)||{children:{},childCount:0};i=new Wn(r,i,s),n=U(n),r=A(n)}return i}function Tt(t){return t.node.value}function ua(t,e){t.node.value=e,Mo(t)}function xu(t){return t.node.childCount>0}function N_(t){return Tt(t)===void 0&&!xu(t)}function Tr(t,e){J(t.node.children,(n,i)=>{e(new Wn(n,t,i))})}function Mu(t,e,n,i){n&&!i&&e(t),Tr(t,r=>{Mu(r,e,!0,i)}),n&&i&&e(t)}function P_(t,e,n){let i=n?t:t.parent;for(;i!==null;){if(e(i))return!0;i=i.parent}return!1}function $n(t){return new D(t.parent===null?t.name:$n(t.parent)+"/"+t.name)}function Mo(t){t.parent!==null&&O_(t.parent,t.name,t)}function O_(t,e,n){let i=N_(n),r=he(t.node.children,e);i&&r?(delete t.node.children[e],t.node.childCount--,Mo(t)):!i&&!r&&(t.node.children[e]=n.node,t.node.childCount++,Mo(t))}/**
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
 */var D_=/[\[\].#$\/\u0000-\u001F\u007F]/,L_=/[\[\].#$\u0000-\u001F\u007F]/,$s=10*1024*1024,ha=function(t){return typeof t=="string"&&t.length!==0&&!D_.test(t)},Fu=function(t){return typeof t=="string"&&t.length!==0&&!L_.test(t)},x_=function(t){return t&&(t=t.replace(/^\/*\.info(\/|$)/,"/")),Fu(t)},Vn=function(t){return t===null||typeof t=="string"||typeof t=="number"&&!gr(t)||t&&typeof t=="object"&&he(t,".sv")},hr=function(t,e,n,i){i&&e===void 0||zn(rt(t,"value"),e,n)},zn=function(t,e,n){let i=n instanceof D?new oo(n,t):n;if(e===void 0)throw new Error(t+"contains undefined "+mt(i));if(typeof e=="function")throw new Error(t+"contains a function "+mt(i)+" with contents = "+e.toString());if(gr(e))throw new Error(t+"contains "+e.toString()+" "+mt(i));if(typeof e=="string"&&e.length>$s/3&&tn(e)>$s)throw new Error(t+"contains a string greater than "+$s+" utf8 bytes "+mt(i)+" ('"+e.substring(0,50)+"...')");if(e&&typeof e=="object"){let r=!1,s=!1;if(J(e,(o,a)=>{if(o===".value")r=!0;else if(o!==".priority"&&o!==".sv"&&(s=!0,!ha(o)))throw new Error(t+" contains an invalid key ("+o+") "+mt(i)+`.  Keys must be non-empty strings and can't contain ".", "#", "$", "/", "[", or "]"`);fm(i,o),zn(t,a,i),pm(i)}),r&&s)throw new Error(t+' contains ".value" child '+mt(i)+" in addition to actual children.")}},M_=function(t,e){let n,i;for(n=0;n<e.length;n++){i=e[n];let s=Pn(i);for(let o=0;o<s.length;o++)if(!(s[o]===".priority"&&o===s.length-1)){if(!ha(s[o]))throw new Error(t+"contains an invalid key ("+s[o]+") in path "+i.toString()+`. Keys must be non-empty strings and can't contain ".", "#", "$", "/", "[", or "]"`)}}e.sort(dm);let r=null;for(n=0;n<e.length;n++){if(i=e[n],r!==null&&pe(r,i))throw new Error(t+"contains a path "+r.toString()+" that is ancestor of another path "+i.toString());r=i}},Uu=function(t,e,n,i){if(i&&e===void 0)return;let r=rt(t,"values");if(!(e&&typeof e=="object")||Array.isArray(e))throw new Error(r+" must be an object containing the children to replace.");let s=[];J(e,(o,a)=>{let c=new D(o);if(zn(r,a,j(n,c)),Yo(c)===".priority"&&!Vn(a))throw new Error(r+"contains an invalid value for '"+c.toString()+"', which must be a valid Firebase priority (a string, finite number, server value, or null).");s.push(c)}),M_(r,s)},F_=function(t,e,n){if(!(n&&e===void 0)){if(gr(e))throw new Error(rt(t,"priority")+"is "+e.toString()+", but must be a valid Firebase priority (a string, finite number, server value, or null).");if(!Vn(e))throw new Error(rt(t,"priority")+"must be a valid Firebase priority (a string, finite number, server value, or null).")}};var da=function(t,e,n,i){if(!(i&&n===void 0)&&!Fu(n))throw new Error(rt(t,e)+'was an invalid path = "'+n+`". Paths must be non-empty strings and can't contain ".", "#", "$", "[", or "]"`)},U_=function(t,e,n,i){n&&(n=n.replace(/^\/*\.info(\/|$)/,"/")),da(t,e,n,i)},Ye=function(t,e){if(A(e)===".info")throw new Error(t+" failed = Can't modify data under /.info/")},W_=function(t,e){let n=e.path.toString();if(typeof e.repoInfo.host!="string"||e.repoInfo.host.length===0||!ha(e.repoInfo.namespace)&&e.repoInfo.host.split(":")[0]!=="localhost"||n.length!==0&&!x_(n))throw new Error(rt(t,"url")+`must be a valid firebase URL and the path can't contain ".", "#", "$", "[", or "]".`)};/**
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
 */var Fo=class{constructor(){this.eventLists_=[],this.recursionDepth_=0}};function Cr(t,e){let n=null;for(let i=0;i<e.length;i++){let r=e[i],s=r.getPath();n!==null&&!Jo(s,n.path)&&(t.eventLists_.push(n),n=null),n===null&&(n={events:[],path:s}),n.events.push(r)}n&&t.eventLists_.push(n)}function Wu(t,e,n){Cr(t,n),Vu(t,i=>Jo(i,e))}function ue(t,e,n){Cr(t,n),Vu(t,i=>pe(i,e)||pe(e,i))}function Vu(t,e){t.recursionDepth_++;let n=!0;for(let i=0;i<t.eventLists_.length;i++){let r=t.eventLists_[i];if(r){let s=r.path;e(s)?(V_(t.eventLists_[i]),t.eventLists_[i]=null):n=!1}}n&&(t.eventLists_=[]),t.recursionDepth_--}function V_(t){for(let e=0;e<t.events.length;e++){let n=t.events[e];if(n!==null){t.events[e]=null;let i=n.getEventRunner();gt&&Y("event: "+n.toString()),Gt(i)}}}/**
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
 */var H_="repo_interrupt",j_=25,Uo=class{constructor(e,n,i,r){this.repoInfo_=e,this.forceRestClient_=n,this.authTokenProvider_=i,this.appCheckProvider_=r,this.dataUpdateCount=0,this.statsListener_=null,this.eventQueue_=new Fo,this.nextWriteId_=1,this.interceptServerDataCallback_=null,this.onDisconnect_=er(),this.transactionQueueTree_=new Wn,this.persistentConnection_=null,this.key=this.repoInfo_.toURLString()}toString(){return(this.repoInfo_.secure?"https://":"http://")+this.repoInfo_.host}};function B_(t,e,n){if(t.stats_=Ko(t.repoInfo_),t.forceRestClient_||jp())t.server_=new go(t.repoInfo_,(i,r,s,o)=>{Fl(t,i,r,s,o)},t.authTokenProvider_,t.appCheckProvider_),setTimeout(()=>Ul(t,!0),0);else{if(typeof n<"u"&&n!==null){if(typeof n!="object")throw new Error("Only objects are supported for option databaseAuthVariableOverride");try{z(n)}catch(i){throw new Error("Invalid authOverride provided: "+i)}}t.persistentConnection_=new wt(t.repoInfo_,e,(i,r,s,o)=>{Fl(t,i,r,s,o)},i=>{Ul(t,i)},i=>{G_(t,i)},t.authTokenProvider_,t.appCheckProvider_,n),t.server_=t.persistentConnection_}t.authTokenProvider_.addTokenChangeListener(i=>{t.server_.refreshAuthToken(i)}),t.appCheckProvider_.addTokenChangeListener(i=>{t.server_.refreshAppCheckToken(i.token)}),t.statsReporter_=Gp(t.repoInfo_,()=>new Io(t.stats_,t.server_)),t.infoData_=new yo,t.infoSyncTree_=new lr({startListening:(i,r,s,o)=>{let a=[],c=t.infoData_.getNode(i._path);return c.isEmpty()||(a=qn(t.infoSyncTree_,i._path,c),setTimeout(()=>{o("ok")},0)),a},stopListening:()=>{}}),fa(t,"connected",!1),t.serverSyncTree_=new lr({startListening:(i,r,s,o)=>(t.server_.listen(i,s,r,(a,c)=>{let l=o(a,c);ue(t.eventQueue_,i._path,l)}),[]),stopListening:(i,r)=>{t.server_.unlisten(i,r)}})}function Hu(t){let n=t.infoData_.getNode(new D(".info/serverTimeOffset")).val()||0;return new Date().getTime()+n}function Kn(t){return k_({timestamp:Hu(t)})}function Fl(t,e,n,i,r){t.dataUpdateCount++;let s=new D(e);n=t.interceptServerDataCallback_?t.interceptServerDataCallback_(e,n):n;let o=[];if(r)if(i){let c=en(n,l=>H(l));o=E_(t.serverSyncTree_,s,c,r)}else{let c=H(n);o=Nu(t.serverSyncTree_,s,c,r)}else if(i){let c=en(n,l=>H(l));o=y_(t.serverSyncTree_,s,c)}else{let c=H(n);o=qn(t.serverSyncTree_,s,c)}let a=s;o.length>0&&(a=Ht(t,s)),ue(t.eventQueue_,a,o)}function Ul(t,e){fa(t,"connected",e),e===!1&&K_(t)}function G_(t,e){J(e,(n,i)=>{fa(t,n,i)})}function fa(t,e,n){let i=new D("/.info/"+e),r=H(n);t.infoData_.updateSnapshot(i,r);let s=qn(t.infoSyncTree_,i,r);ue(t.eventQueue_,i,s)}function Sr(t){return t.nextWriteId_++}function q_(t,e,n){let i=I_(t.serverSyncTree_,e);return i!=null?Promise.resolve(i):t.server_.get(e).then(r=>{let s=H(r).withIndex(e._queryParams.getIndex());Do(t.serverSyncTree_,e,n,!0);let o;if(e._queryParams.loadsAllData())o=qn(t.serverSyncTree_,e._path,s);else{let a=Un(t.serverSyncTree_,e);o=Nu(t.serverSyncTree_,e._path,s,a)}return ue(t.eventQueue_,e._path,o),ur(t.serverSyncTree_,e,n,null,!0),s},r=>(zt(t,"get for query "+z(e)+" failed: "+r),Promise.reject(new Error(r))))}function $_(t,e,n,i,r){zt(t,"set",{path:e.toString(),value:n,priority:i});let s=Kn(t),o=H(n,i),a=Er(t.serverSyncTree_,e),c=ca(o,a,s),l=Sr(t),u=ra(t.serverSyncTree_,e,c,l,!0);Cr(t.eventQueue_,u),t.server_.put(e.toString(),o.val(!0),(d,f)=>{let m=d==="ok";m||oe("set at "+e+" failed: "+d);let p=Ke(t.serverSyncTree_,l,!m);ue(t.eventQueue_,e,p),nt(t,r,d,f)});let h=ma(t,e);Ht(t,h),ue(t.eventQueue_,h,[])}function z_(t,e,n,i){zt(t,"update",{path:e.toString(),value:n});let r=!0,s=Kn(t),o={};if(J(n,(a,c)=>{r=!1,o[a]=Lu(j(e,a),H(c),t.serverSyncTree_,s)}),r)Y("update() called with empty data.  Don't do anything."),nt(t,i,"ok",void 0);else{let a=Sr(t),c=g_(t.serverSyncTree_,e,o,a);Cr(t.eventQueue_,c),t.server_.merge(e.toString(),n,(l,u)=>{let h=l==="ok";h||oe("update at "+e+" failed: "+l);let d=Ke(t.serverSyncTree_,a,!h),f=d.length>0?Ht(t,e):e;ue(t.eventQueue_,f,d),nt(t,i,l,u)}),J(n,l=>{let u=ma(t,j(e,l));Ht(t,u)}),ue(t.eventQueue_,e,[])}}function K_(t){zt(t,"onDisconnectEvents");let e=Kn(t),n=er();wo(t.onDisconnect_,O(),(r,s)=>{let o=Lu(r,s,t.serverSyncTree_,e);qt(n,r,o)});let i=[];wo(n,O(),(r,s)=>{i=i.concat(qn(t.serverSyncTree_,r,s));let o=ma(t,r);Ht(t,o)}),t.onDisconnect_=er(),ue(t.eventQueue_,O(),i)}function Y_(t,e,n){t.server_.onDisconnectCancel(e.toString(),(i,r)=>{i==="ok"&&vo(t.onDisconnect_,e),nt(t,n,i,r)})}function Wl(t,e,n,i){let r=H(n);t.server_.onDisconnectPut(e.toString(),r.val(!0),(s,o)=>{s==="ok"&&qt(t.onDisconnect_,e,r),nt(t,i,s,o)})}function J_(t,e,n,i,r){let s=H(n,i);t.server_.onDisconnectPut(e.toString(),s.val(!0),(o,a)=>{o==="ok"&&qt(t.onDisconnect_,e,s),nt(t,r,o,a)})}function Q_(t,e,n,i){if(At(n)){Y("onDisconnect().update() called with empty data.  Don't do anything."),nt(t,i,"ok",void 0);return}t.server_.onDisconnectMerge(e.toString(),n,(r,s)=>{r==="ok"&&J(n,(o,a)=>{let c=H(a);qt(t.onDisconnect_,j(e,o),c)}),nt(t,i,r,s)})}function X_(t,e,n){let i;A(e._path)===".info"?i=Do(t.infoSyncTree_,e,n):i=Do(t.serverSyncTree_,e,n),Wu(t.eventQueue_,e._path,i)}function Vl(t,e,n){let i;A(e._path)===".info"?i=ur(t.infoSyncTree_,e,n):i=ur(t.serverSyncTree_,e,n),Wu(t.eventQueue_,e._path,i)}function Z_(t){t.persistentConnection_&&t.persistentConnection_.interrupt(H_)}function zt(t,...e){let n="";t.persistentConnection_&&(n=t.persistentConnection_.id+":"),Y(n,...e)}function nt(t,e,n,i){e&&Gt(()=>{if(n==="ok")e(null);else{let r=(n||"error").toUpperCase(),s=r;i&&(s+=": "+i);let o=new Error(s);o.code=r,e(o)}})}function eg(t,e,n,i,r,s){zt(t,"transaction on "+e);let o={path:e,update:n,onComplete:i,status:null,order:Gl(),applyLocally:s,retryCount:0,unwatcher:r,abortReason:null,currentWriteId:null,currentInputSnapshot:null,currentOutputSnapshotRaw:null,currentOutputSnapshotResolved:null},a=pa(t,e,void 0);o.currentInputSnapshot=a;let c=o.update(a.val());if(c===void 0)o.unwatcher(),o.currentOutputSnapshotRaw=null,o.currentOutputSnapshotResolved=null,o.onComplete&&o.onComplete(null,!1,o.currentInputSnapshot);else{zn("transaction failed: Data returned ",c,o.path),o.status=0;let l=br(t.transactionQueueTree_,e),u=Tt(l)||[];u.push(o),ua(l,u);let h;typeof c=="object"&&c!==null&&he(c,".priority")?(h=Ve(c,".priority"),_(Vn(h),"Invalid priority returned by transaction. Priority must be a valid string, finite number, server value, or null.")):h=(Er(t.serverSyncTree_,e)||C.EMPTY_NODE).getPriority().val();let d=Kn(t),f=H(c,h),m=ca(f,a,d);o.currentOutputSnapshotRaw=f,o.currentOutputSnapshotResolved=m,o.currentWriteId=Sr(t);let p=ra(t.serverSyncTree_,e,m,o.currentWriteId,o.applyLocally);ue(t.eventQueue_,e,p),kr(t,t.transactionQueueTree_)}}function pa(t,e,n){return Er(t.serverSyncTree_,e,n)||C.EMPTY_NODE}function kr(t,e=t.transactionQueueTree_){if(e||Ar(t,e),Tt(e)){let n=Bu(t,e);_(n.length>0,"Sending zero length transaction queue"),n.every(r=>r.status===0)&&tg(t,$n(e),n)}else xu(e)&&Tr(e,n=>{kr(t,n)})}function tg(t,e,n){let i=n.map(l=>l.currentWriteId),r=pa(t,e,i),s=r,o=r.hash();for(let l=0;l<n.length;l++){let u=n[l];_(u.status===0,"tryToSendTransactionQueue_: items in queue should all be run."),u.status=1,u.retryCount++;let h=se(e,u.path);s=s.updateChild(h,u.currentOutputSnapshotRaw)}let a=s.val(!0),c=e;t.server_.put(c.toString(),a,l=>{zt(t,"transaction put response",{path:c.toString(),status:l});let u=[];if(l==="ok"){let h=[];for(let d=0;d<n.length;d++)n[d].status=2,u=u.concat(Ke(t.serverSyncTree_,n[d].currentWriteId)),n[d].onComplete&&h.push(()=>n[d].onComplete(null,!0,n[d].currentOutputSnapshotResolved)),n[d].unwatcher();Ar(t,br(t.transactionQueueTree_,e)),kr(t,t.transactionQueueTree_),ue(t.eventQueue_,e,u);for(let d=0;d<h.length;d++)Gt(h[d])}else{if(l==="datastale")for(let h=0;h<n.length;h++)n[h].status===3?n[h].status=4:n[h].status=0;else{oe("transaction at "+c.toString()+" failed: "+l);for(let h=0;h<n.length;h++)n[h].status=4,n[h].abortReason=l}Ht(t,e)}},o)}function Ht(t,e){let n=ju(t,e),i=$n(n),r=Bu(t,n);return ng(t,r,i),i}function ng(t,e,n){if(e.length===0)return;let i=[],r=[],o=e.filter(a=>a.status===0).map(a=>a.currentWriteId);for(let a=0;a<e.length;a++){let c=e[a],l=se(n,c.path),u=!1,h;if(_(l!==null,"rerunTransactionsUnderNode_: relativePath should not be null."),c.status===4)u=!0,h=c.abortReason,r=r.concat(Ke(t.serverSyncTree_,c.currentWriteId,!0));else if(c.status===0)if(c.retryCount>=j_)u=!0,h="maxretry",r=r.concat(Ke(t.serverSyncTree_,c.currentWriteId,!0));else{let d=pa(t,c.path,o);c.currentInputSnapshot=d;let f=e[a].update(d.val());if(f!==void 0){zn("transaction failed: Data returned ",f,c.path);let m=H(f);typeof f=="object"&&f!=null&&he(f,".priority")||(m=m.updatePriority(d.getPriority()));let y=c.currentWriteId,b=Kn(t),v=ca(m,d,b);c.currentOutputSnapshotRaw=m,c.currentOutputSnapshotResolved=v,c.currentWriteId=Sr(t),o.splice(o.indexOf(y),1),r=r.concat(ra(t.serverSyncTree_,c.path,v,c.currentWriteId,c.applyLocally)),r=r.concat(Ke(t.serverSyncTree_,y,!0))}else u=!0,h="nodata",r=r.concat(Ke(t.serverSyncTree_,c.currentWriteId,!0))}ue(t.eventQueue_,n,r),r=[],u&&(e[a].status=2,(function(d){setTimeout(d,Math.floor(0))})(e[a].unwatcher),e[a].onComplete&&(h==="nodata"?i.push(()=>e[a].onComplete(null,!1,e[a].currentInputSnapshot)):i.push(()=>e[a].onComplete(new Error(h),!1,null))))}Ar(t,t.transactionQueueTree_);for(let a=0;a<i.length;a++)Gt(i[a]);kr(t,t.transactionQueueTree_)}function ju(t,e){let n,i=t.transactionQueueTree_;for(n=A(e);n!==null&&Tt(i)===void 0;)i=br(i,n),e=U(e),n=A(e);return i}function Bu(t,e){let n=[];return Gu(t,e,n),n.sort((i,r)=>i.order-r.order),n}function Gu(t,e,n){let i=Tt(e);if(i)for(let r=0;r<i.length;r++)n.push(i[r]);Tr(e,r=>{Gu(t,r,n)})}function Ar(t,e){let n=Tt(e);if(n){let i=0;for(let r=0;r<n.length;r++)n[r].status!==2&&(n[i]=n[r],i++);n.length=i,ua(e,n.length>0?n:void 0)}Tr(e,i=>{Ar(t,i)})}function ma(t,e){let n=$n(ju(t,e)),i=br(t.transactionQueueTree_,e);return P_(i,r=>{zs(t,r)}),zs(t,i),Mu(i,r=>{zs(t,r)}),n}function zs(t,e){let n=Tt(e);if(n){let i=[],r=[],s=-1;for(let o=0;o<n.length;o++)n[o].status===3||(n[o].status===1?(_(s===o-1,"All SENT items should be at beginning of queue."),s=o,n[o].status=3,n[o].abortReason="set"):(_(n[o].status===0,"Unexpected transaction status in abort"),n[o].unwatcher(),r=r.concat(Ke(t.serverSyncTree_,n[o].currentWriteId,!0)),n[o].onComplete&&i.push(n[o].onComplete.bind(null,new Error("set"),!1,null))));s===-1?ua(e,void 0):n.length=s+1,ue(t.eventQueue_,$n(e),r);for(let o=0;o<i.length;o++)Gt(i[o])}}/**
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
 */function ig(t){let e="",n=t.split("/");for(let i=0;i<n.length;i++)if(n[i].length>0){let r=n[i];try{r=decodeURIComponent(r.replace(/\+/g," "))}catch{}e+="/"+r}return e}function rg(t){let e={};t.charAt(0)==="?"&&(t=t.substring(1));for(let n of t.split("&")){if(n.length===0)continue;let i=n.split("=");i.length===2?e[decodeURIComponent(i[0])]=decodeURIComponent(i[1]):oe(`Invalid query segment '${n}' in query '${t}'`)}return e}var Hl=function(t,e){let n=sg(t),i=n.namespace;n.domain==="firebase.com"&&Me(n.host+" is no longer supported. Please use <YOUR FIREBASE>.firebaseio.com instead"),(!i||i==="undefined")&&n.domain!=="localhost"&&Me("Cannot parse Firebase url. Please use https://<YOUR FIREBASE>.firebaseio.com"),n.secure||Dp();let r=n.scheme==="ws"||n.scheme==="wss";return{repoInfo:new qi(n.host,n.secure,i,r,e,"",i!==n.subdomain),path:new D(n.pathString)}},sg=function(t){let e="",n="",i="",r="",s="",o=!0,a="https",c=443;if(typeof t=="string"){let l=t.indexOf("//");l>=0&&(a=t.substring(0,l-1),t=t.substring(l+2));let u=t.indexOf("/");u===-1&&(u=t.length);let h=t.indexOf("?");h===-1&&(h=t.length),e=t.substring(0,Math.min(u,h)),u<h&&(r=ig(t.substring(u,h)));let d=rg(t.substring(Math.min(t.length,h)));l=e.indexOf(":"),l>=0?(o=a==="https"||a==="wss",c=parseInt(e.substring(l+1),10)):l=e.length;let f=e.slice(0,l);if(f.toLowerCase()==="localhost")n="localhost";else if(f.split(".").length<=2)n=f;else{let m=e.indexOf(".");i=e.substring(0,m).toLowerCase(),n=e.substring(m+1),s=i}"ns"in d&&(s=d.ns)}return{host:e,port:c,domain:n,subdomain:i,secure:o,scheme:a,pathString:r,namespace:s}};/**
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
 */var jl="-0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ_abcdefghijklmnopqrstuvwxyz",og=(function(){let t=0,e=[];return function(n){let i=n===t;t=n;let r,s=new Array(8);for(r=7;r>=0;r--)s[r]=jl.charAt(n%64),n=Math.floor(n/64);_(n===0,"Cannot push at time == 0");let o=s.join("");if(i){for(r=11;r>=0&&e[r]===63;r--)e[r]=0;e[r]++}else for(r=0;r<12;r++)e[r]=Math.floor(Math.random()*64);for(r=0;r<12;r++)o+=jl.charAt(e[r]);return _(o.length===20,"nextPushId: Length should be 20."),o}})();/**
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
 */var dr=class{constructor(e,n,i,r){this.eventType=e,this.eventRegistration=n,this.snapshot=i,this.prevName=r}getPath(){let e=this.snapshot.ref;return this.eventType==="value"?e._path:e.parent._path}getEventType(){return this.eventType}getEventRunner(){return this.eventRegistration.getEventRunner(this)}toString(){return this.getPath().toString()+":"+this.eventType+":"+z(this.snapshot.exportVal())}},fr=class{constructor(e,n,i){this.eventRegistration=e,this.error=n,this.path=i}getPath(){return this.path}getEventType(){return"cancel"}getEventRunner(){return this.eventRegistration.getEventRunner(this)}toString(){return this.path.toString()+":cancel"}};/**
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
 */var Wo=class{constructor(e,n){this._repo=e,this._path=n}cancel(){let e=new ie;return Y_(this._repo,this._path,e.wrapCallback(()=>{})),e.promise}remove(){Ye("OnDisconnect.remove",this._path);let e=new ie;return Wl(this._repo,this._path,null,e.wrapCallback(()=>{})),e.promise}set(e){Ye("OnDisconnect.set",this._path),hr("OnDisconnect.set",e,this._path,!1);let n=new ie;return Wl(this._repo,this._path,e,n.wrapCallback(()=>{})),n.promise}setWithPriority(e,n){Ye("OnDisconnect.setWithPriority",this._path),hr("OnDisconnect.setWithPriority",e,this._path,!1),F_("OnDisconnect.setWithPriority",n,!1);let i=new ie;return J_(this._repo,this._path,e,n,i.wrapCallback(()=>{})),i.promise}update(e){Ye("OnDisconnect.update",this._path),Uu("OnDisconnect.update",e,this._path,!1);let n=new ie;return Q_(this._repo,this._path,e,n.wrapCallback(()=>{})),n.promise}};/**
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
 */var Hn=class t{constructor(e,n,i,r){this._repo=e,this._path=n,this._queryParams=i,this._orderByCalled=r}get key(){return R(this._path)?null:Yo(this._path)}get ref(){return new Ie(this._repo,this._path)}get _queryIdentifier(){let e=Sl(this._queryParams),n=zo(e);return n==="{}"?"default":n}get _queryObject(){return Sl(this._queryParams)}isEqual(e){if(e=q(e),!(e instanceof t))return!1;let n=this._repo===e._repo,i=Jo(this._path,e._path),r=this._queryIdentifier===e._queryIdentifier;return n&&i&&r}toJSON(){return this.toString()}toString(){return this._repo.toString()+hm(this._path)}};function ag(t,e){if(t._orderByCalled===!0)throw new Error(e+": You can't combine multiple orderBy calls.")}function cg(t){let e=null,n=null;if(t.hasStart()&&(e=t.getIndexStartValue()),t.hasEnd()&&(n=t.getIndexEndValue()),t.getIndex()===yt){let i="Query: When ordering by key, you may only pass one argument to startAt(), endAt(), or equalTo().",r="Query: When ordering by key, the argument passed to startAt(), startAfter(), endAt(), endBefore(), or equalTo() must be a string.";if(t.hasStart()){if(t.getIndexStartName()!==vt)throw new Error(i);if(typeof e!="string")throw new Error(r)}if(t.hasEnd()){if(t.getIndexEndName()!==Ze)throw new Error(i);if(typeof n!="string")throw new Error(r)}}else if(t.getIndex()===V){if(e!=null&&!Vn(e)||n!=null&&!Vn(n))throw new Error("Query: When ordering by priority, the first argument passed to startAt(), startAfter() endAt(), endBefore(), or equalTo() must be a valid priority value (null, a number, or a string).")}else if(_(t.getIndex()instanceof On||t.getIndex()===mu,"unknown index type."),e!=null&&typeof e=="object"||n!=null&&typeof n=="object")throw new Error("Query: First argument passed to startAt(), startAfter(), endAt(), endBefore(), or equalTo() cannot be an object.")}var Ie=class t extends Hn{constructor(e,n){super(e,n,new _o,!1)}get parent(){let e=lu(this._path);return e===null?null:new t(this._repo,e)}get root(){let e=this;for(;e.parent!==null;)e=e.parent;return e}},jt=class t{constructor(e,n,i){this._node=e,this.ref=n,this._index=i}get priority(){return this._node.getPriority().val()}get key(){return this.ref.key}get size(){return this._node.numChildren()}child(e){let n=new D(e),i=Bt(this.ref,e);return new t(this._node.getChild(n),i,V)}exists(){return!this._node.isEmpty()}exportVal(){return this._node.val(!0)}forEach(e){return this._node.isLeafNode()?!1:!!this._node.forEachChild(this._index,(i,r)=>e(new t(r,Bt(this.ref,i),V)))}hasChild(e){let n=new D(e);return!this._node.getChild(n).isEmpty()}hasChildren(){return this._node.isLeafNode()?!1:!this._node.isEmpty()}toJSON(){return this.exportVal()}val(){return this._node.val()}};function L(t,e){return t=q(t),t._checkNotDeleted("ref"),e!==void 0?Bt(t._root,e):t._root}function Bt(t,e){return t=q(t),A(t._path)===null?U_("child","path",e,!1):da("child","path",e,!1),new Ie(t._repo,j(t._path,e))}function ne(t){return t=q(t),new Wo(t._repo,t._path)}function qu(t,e){t=q(t),Ye("push",t._path),hr("push",e,t._path,!0);let n=Hu(t._repo),i=og(n),r=Bt(t,i),s=Bt(t,i),o;return e!=null?o=$(s,e).then(()=>s):o=Promise.resolve(s),r.then=o.then.bind(o),r.catch=o.then.bind(o,void 0),r}function _e(t){return Ye("remove",t._path),$(t,null)}function $(t,e){t=q(t),Ye("set",t._path),hr("set",e,t._path,!1);let n=new ie;return $_(t._repo,t._path,e,null,n.wrapCallback(()=>{})),n.promise}function Ne(t,e){Uu("update",e,t._path,!1);let n=new ie;return z_(t._repo,t._path,e,n.wrapCallback(()=>{})),n.promise}function Q(t){t=q(t);let e=new pr(()=>{}),n=new mr(e);return q_(t._repo,t,n).then(i=>new jt(i,new Ie(t._repo,t._path),t._queryParams.getIndex()))}var mr=class t{constructor(e){this.callbackContext=e}respondsTo(e){return e==="value"}createEvent(e,n){let i=n._queryParams.getIndex();return new dr("value",this,new jt(e.snapshotNode,new Ie(n._repo,n._path),i))}getEventRunner(e){return e.getEventType()==="cancel"?()=>this.callbackContext.onCancel(e.error):()=>this.callbackContext.onValue(e.snapshot,null)}createCancelEvent(e,n){return this.callbackContext.hasCancelCallback?new fr(this,e,n):null}matches(e){return e instanceof t?!e.callbackContext||!this.callbackContext?!0:e.callbackContext.matches(this.callbackContext):!1}hasAnyCallback(){return this.callbackContext!==null}},Vo=class t{constructor(e,n){this.eventType=e,this.callbackContext=n}respondsTo(e){let n=e==="children_added"?"child_added":e;return n=n==="children_removed"?"child_removed":n,this.eventType===n}createCancelEvent(e,n){return this.callbackContext.hasCancelCallback?new fr(this,e,n):null}createEvent(e,n){_(e.childName!=null,"Child events should have a childName.");let i=Bt(new Ie(n._repo,n._path),e.childName),r=n._queryParams.getIndex();return new dr(e.type,this,new jt(e.snapshotNode,i,r),e.prevName)}getEventRunner(e){return e.getEventType()==="cancel"?()=>this.callbackContext.onCancel(e.error):()=>this.callbackContext.onValue(e.snapshot,e.prevName)}matches(e){return e instanceof t?this.eventType===e.eventType&&(!this.callbackContext||!e.callbackContext||this.callbackContext.matches(e.callbackContext)):!1}hasAnyCallback(){return!!this.callbackContext}};function lg(t,e,n,i,r){let s;if(typeof i=="object"&&(s=void 0,r=i),typeof i=="function"&&(s=i),r&&r.onlyOnce){let c=n,l=(u,h)=>{Vl(t._repo,t,a),c(u,h)};l.userCallback=n.userCallback,l.context=n.context,n=l}let o=new pr(n,s||void 0),a=e==="value"?new mr(o):new Vo(e,o);return X_(t._repo,t,a),()=>Vl(t._repo,t,a)}function B(t,e,n,i){return lg(t,"value",e,n,i)}var _r=class{};var Ho=class extends _r{constructor(e){super(),this._limit=e,this.type="limitToLast"}_apply(e){if(e._queryParams.hasLimit())throw new Error("limitToLast: Limit was already set (by another call to limitToFirst or limitToLast).");return new Hn(e._repo,e._path,km(e._queryParams,this._limit),e._orderByCalled)}};function _a(t){if(typeof t!="number"||Math.floor(t)!==t||t<=0)throw new Error("limitToLast: First argument must be a positive integer.");return new Ho(t)}var jo=class extends _r{constructor(e){super(),this._path=e,this.type="orderByChild"}_apply(e){ag(e,"orderByChild");let n=new D(this._path);if(R(n))throw new Error("orderByChild: cannot pass in empty path. Use orderByValue() instead.");let i=new On(n),r=Am(e._queryParams,i);return cg(r),new Hn(e._repo,e._path,r,!0)}};function ga(t){if(t==="$key")throw new Error('orderByChild: "$key" is invalid.  Use orderByKey() instead.');if(t==="$priority")throw new Error('orderByChild: "$priority" is invalid.  Use orderByPriority() instead.');if(t==="$value")throw new Error('orderByChild: "$value" is invalid.  Use orderByValue() instead.');return da("orderByChild","path",t,!1),new jo(t)}function ya(t,...e){let n=q(t);for(let i of e)n=i._apply(n);return n}l_(Ie);p_(Ie);/**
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
 */var ug="FIREBASE_DATABASE_EMULATOR_HOST",Bo={},hg=!1;function dg(t,e,n,i){let r=e.lastIndexOf(":"),s=e.substring(0,r),o=We(s);t.repoInfo_=new qi(e,o,t.repoInfo_.namespace,t.repoInfo_.webSocketOnly,t.repoInfo_.nodeAdmin,t.repoInfo_.persistenceKey,t.repoInfo_.includeNamespaceInQueryParams,!0,n),i&&(t.authTokenProvider_=i)}function fg(t,e,n,i,r){let s=i||t.options.databaseURL;s===void 0&&(t.options.projectId||Me("Can't determine Firebase Database URL. Be sure to include  a Project ID when calling firebase.initializeApp()."),Y("Using default host for project ",t.options.projectId),s=`${t.options.projectId}-default-rtdb.firebaseio.com`);let o=Hl(s,r),a=o.repoInfo,c,l;typeof process<"u"&&process.env&&(l=process.env[ug]),l?(c=!0,s=`http://${l}?ns=${a.namespace}`,o=Hl(s,r),a=o.repoInfo):c=!o.repoInfo.secure;let u=r&&c?new Je(Je.OWNER):new Zs(t.name,t.options,e);W_("Invalid Firebase Database URL",o),R(o.path)||Me("Database URL must point to the root of a Firebase Database (not including a child path).");let h=mg(a,t,u,new Xs(t,n));return new Go(h,t)}function pg(t,e){let n=Bo[e];(!n||n[t.key]!==t)&&Me(`Database ${e}(${t.repoInfo_}) has already been deleted.`),Z_(t),delete n[t.key]}function mg(t,e,n,i){let r=Bo[e.name];r||(r={},Bo[e.name]=r);let s=r[t.toURLString()];return s&&Me("Database initialized multiple times. Please make sure the format of the database URL matches with each database() call."),s=new Uo(t,hg,n,i),r[t.toURLString()]=s,s}var Go=class{constructor(e,n){this._repoInternal=e,this.app=n,this.type="database",this._instanceStarted=!1}get _repo(){return this._instanceStarted||(B_(this._repoInternal,this.app.options.appId,this.app.options.databaseAuthVariableOverride),this._instanceStarted=!0),this._repoInternal}get _root(){return this._rootInternal||(this._rootInternal=new Ie(this._repo,O())),this._rootInternal}_delete(){return this._rootInternal!==null&&(pg(this._repo,this.app.name),this._repoInternal=null,this._rootInternal=null),Promise.resolve()}_checkNotDeleted(e){this._rootInternal===null&&Me("Cannot call "+e+" on a deleted database.")}};function $u(t=ai(),e){let n=sn(t,"database").getImmediate({identifier:e});if(!n._instanceStarted){let i=Va("database");i&&va(n,...i)}return n}function va(t,e,n,i={}){t=q(t),t._checkNotDeleted("useEmulator");let r=`${e}:${n}`,s=t._repoInternal;if(t._instanceStarted){if(r===t._repoInternal.repoInfo_.host&&Ce(i,s.repoInfo_.emulatorOptions))return;Me("connectDatabaseEmulator() cannot initialize or alter the emulator configuration after the database instance has started.")}let o;if(s.repoInfo_.nodeAdmin)i.mockUserToken&&Me('mockUserToken is not supported by the Admin SDK. For client access with mock users, please use the "firebase" package instead of "firebase-admin".'),o=new Je(Je.OWNER);else if(i.mockUserToken){let a=typeof i.mockUserToken=="string"?i.mockUserToken:Ha(i.mockUserToken,t.app.options.projectId);o=new Je(a)}We(e)&&(ti(e),ni("Database",!0)),dg(s,r,i,o)}/**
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
 */function _g(t){Pp(qe),Ge(new de("database",(e,{instanceIdentifier:n})=>{let i=e.getProvider("app").getImmediate(),r=e.getProvider("auth-internal"),s=e.getProvider("app-check-internal");return fg(i,r,s,n)},"PUBLIC").setMultipleInstances(!0)),ye(ll,ul,t),ye(ll,ul,"esm2017")}/**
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
 */var gg={".sv":"timestamp"};function F(){return gg}/**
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
 */var qo=class{constructor(e,n){this.committed=e,this.snapshot=n}toJSON(){return{committed:this.committed,snapshot:this.snapshot.toJSON()}}};function Ct(t,e,n){var i;if(t=q(t),Ye("Reference.transaction",t._path),t.key===".length"||t.key===".keys")throw"Reference.transaction failed: "+t.key+" is a read-only object.";let r=(i=n?.applyLocally)!==null&&i!==void 0?i:!0,s=new ie,o=(c,l,u)=>{let h=null;c?s.reject(c):(h=new jt(u,new Ie(t._repo,t._path),V),s.resolve(new qo(l,h)))},a=B(t,()=>{});return eg(t._repo,t._path,e,o,a,r),s.promise}/**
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
 */wt.prototype.simpleListen=function(t,e){this.sendRequest("q",{p:t},e)};wt.prototype.echo=function(t,e){this.sendRequest("echo",{d:t},e)};/**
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
 */_g();var X,P;async function kv(){let t=["localhost","127.0.0.1"].includes(location.hostname)&&location.search.includes("emulator=1"),e=t?{apiKey:"demo-acorn",projectId:"demo-acorn",authDomain:"demo-acorn.firebaseapp.com",databaseURL:"https://demo-acorn-default-rtdb.firebaseio.com"}:await fetch("/__/firebase/init.json",{cache:"no-store"}).then(r=>r.json());if(!e.databaseURL)throw Error("NO_DATABASE");let n=os(e,"village");X=Vs(n),P=$u(n),t&&(Hi(X,"http://127.0.0.1:9099",{disableWarnings:!0}),va(P,"127.0.0.1",9e3)),await X.authStateReady();let i=new ht;return i.setCustomParameters({prompt:"select_account"}),{current:X.currentUser,login:()=>Ws(X,i).then(r=>r.user),logout:()=>Ms(X),watch:r=>xs(X,r),online:r=>B(L(P,".info/connected"),s=>r(s.val())),clock:()=>new Promise(r=>B(L(P,".info/serverTimeOffset"),s=>r(Date.now()+(s.val()||0)),{onlyOnce:!0})),async read(r){return(await Q(L(P,"villages/"+r))).val()},async write(r,s,o){if(X.currentUser?.uid!==r)throw Error("ACCOUNT_CHANGED");await $(L(P,"villages/"+r),{version:s,payload:o,updated:F()})}}}function Av(t){let e=X?.currentUser?.uid;if(!e)throw Error("LOGIN_REQUIRED");let n=L(P,"players/"+e);return{stop:B(n,r=>t(r.val()||{}),()=>{}),sync:(r,s,o)=>Ct(n,a=>{let c={...a?.\uC218\uC815},l={...a?.\uD655\uC778},u={\uC218\uC815:{},\uD655\uC778:{},\uC815\uBCF4:s};for(let[h,d]of Object.entries(r))c[h]!==l[h]&&!(h in o&&o[h]===c[h])?(c[h]!==void 0&&(u.\uC218\uC815[h]=c[h]),l[h]!==void 0&&(u.\uD655\uC778[h]=l[h])):u.\uC218\uC815[h]=u.\uD655\uC778[h]=d;return u},{applyLocally:!1})}}async function Rv(){let t=X?.currentUser?.uid;if(!t||(await Q(L(P,"admins/"+t))).val()!==!0)return null;let e,n=()=>{e?.(),e=null};return{stop:n,watch(i,r){n(),e=B(L(P,"players"),s=>i(s.val()||{}),r)},save:(i,r)=>Ne(L(P,"players/"+i+"/\uC218\uC815"),r)}}async function Nv(t,e,n=i=>i){let i=X?.currentUser?.uid;if(!i)throw Error("LOGIN_REQUIRED");let r=g=>L(P,g),s={uid:i,me:null,list:{},requests:{},sent:{},connected:!1,offset:0},o=new Map,a=!1,c,l=()=>!a&&t(s),u=g=>g&&{...g,name:n(g.name)},h="23456789ABCDEFGHJKLMNPQRSTUVWXYZ",d="friendCards/"+i;s.me=(await Q(r(d))).val();for(let g=0;!s.me&&g<5;g++){let T=[...crypto.getRandomValues(new Uint8Array(8))].map(x=>h[x%32]).join(""),k={...e,code:T,name:n("\uC232\uC9C0\uAE30 "+T.slice(0,4))};try{await Ne(r("/"),{[d]:k,["friendCodes/"+T]:i}),s.me=k}catch{s.me=(await Q(r(d))).val()}}if(!s.me)throw Error("NO_CODE");B(r(".info/serverTimeOffset"),g=>{s.offset=g.val()||0});let f=r("presence/"+i+"/sessions"),m=r("presence/"+i+"/last");B(r(".info/connected"),async g=>{if(s.connected=!!g.val(),l(),!s.connected||a)return;let T=c=qu(f);try{if(await ne(T).remove(),await ne(m).set(F()),a||c!==T)return;await $(T,F()),await $(m,F())}catch{}});function p(g){let T=s.list[g]={card:null,online:!1,last:0},k=()=>y(g);o.set(g,[B(r("friendCards/"+g),x=>{T.card=u(x.val()),l()},k),B(r("presence/"+g),x=>{T.online=x.child("sessions").exists(),T.last=x.child("last").val()||0,T.ready=!0,l()},k)])}function y(g){o.get(g)?.forEach(T=>T()),o.delete(g),delete s.list[g],l()}B(r("friends/"+i),g=>{let T=g.val()||{};for(let k of o.keys())T[k]||y(k);for(let k of Object.keys(T))o.has(k)||p(k);s.loaded=!0,l()});for(let[g,T]of[["requests","friendRequests/"],["sent","friendSent/"]])B(r(T+i),k=>{if(s[g]=k.val()||{},g==="requests")for(let x of Object.values(s[g]))x.name=n(x.name);l()});let b=()=>{if(!s.connected)throw Error("OFFLINE")},v=g=>({["friendRequests/"+i+"/"+g]:null,["friendRequests/"+g+"/"+i]:null,["friendSent/"+i+"/"+g]:null,["friendSent/"+g+"/"+i]:null});async function w(g){b(),await Ne(r("/"),{...v(g),["friends/"+i+"/"+g]:F(),["friends/"+g+"/"+i]:F()})}return{accept:w,async add(g){if(b(),g===s.me.code)throw Error("SELF");let T=(await Q(r("friendCodes/"+g))).val();if(!T)throw Error("NOBODY");if(s.list[T])throw Error("ALREADY");if(s.requests[T])return await w(T),"accepted";if(Object.keys(s.list).length+Object.keys(s.sent).length>=30)throw Error("FULL");let{name:k,icon:x,wear:S,honor:G,level:Ue}=s.me;return await Ne(r("/"),{["friendRequests/"+T+"/"+i]:{code:g,name:k,icon:x,wear:S,honor:G,level:Ue,at:F()},["friendSent/"+i+"/"+T]:{code:g,at:F()}}),"sent"},async dismiss(g){b(),await Ne(r("/"),v(g))},async remove(g){b(),await Ne(r("/"),{["friends/"+i+"/"+g]:null,["friends/"+g+"/"+i]:null})},async card(g){b();let T={...s.me,...g};await $(r(d),T),s.me=T,l()},async stop(){a=!0;for(let g of[...o.keys()])y(g);!s.connected||!c||(await ne(c).cancel(),await ne(m).cancel(),await Ne(r("presence/"+i),{["sessions/"+c.key]:null,last:F()}))}}}function zu(t,e,n,i){let r,s,o={},a=!1,c=()=>L(P,e());function l(){r=B(c(),u=>{o=u.val()||{},i(Object.values(o).flatMap(h=>Object.values(h||{}).filter(Boolean)))},()=>{a||(s=setTimeout(l,1200))})}return l(),{async send(u){let h=Object.values(o[n()]||{}).filter(Boolean),d=h.length?Math.max(...h.map(f=>f.n))+1:0;await $(L(P,e()+"/"+n()+"/"+d%10),{...u,uid:t,n:d,at:F()})},stop(){a=!0,clearTimeout(s),r?.()}}}async function Pv(t){let e=X?.currentUser?.uid;if(!e)throw Error("LOGIN_REQUIRED");let n=p=>L(P,p),i={uid:e,own:{},open:{},connected:!1,offset:0},r=()=>t(i),s=null,o=null,a=Promise.resolve();B(n(".info/serverTimeOffset"),p=>{i.offset=p.val()||0}),B(n(".info/connected"),async p=>{if(i.connected=!!p.val(),r(),o=null,i.connected&&s?.me){let y=s;await ne(y.seat).remove().catch(()=>{}),await $(y.seat,{...y.me,at:F()}).catch(()=>y===s&&y.lost())}});for(let p of["guests","water","gifts","book"])B(n("farms/"+e+"/"+p),y=>{i.own[p]=y.val()||{},i.own.ready=!0,r()});let c,l=()=>{if(!i.connected)throw Error("OFFLINE")},u=()=>{if(l(),!s)throw Error("CLOSED");return"farms/"+s.host+"/"},h=()=>a=d();async function d(){let p=s;p&&(s=null,p.off?.(),i.connected&&(p.host!==e&&await _e(n("farmChat/"+p.host+"/"+e)).catch(()=>{}),await _e(p.seat).catch(()=>{}),await ne(p.seat).cancel()))}let f=n("farms/"+e+"/guests/"+e);async function m(p){if(!i.connected||s)return;if(!p)return o?(o=null,await _e(f).catch(()=>{}),ne(f).cancel()):void 0;let y=!o;o=p,await a.catch(()=>{}),y&&await ne(f).remove(),o===p&&!s&&await $(f,{...p,at:F()})}return{host:m,async home(p){l();let{name:y,icon:b,wear:v,level:w,gate:g}=p;await Ne(n("/"),{["farms/"+e+"/home"]:{...p,at:F()},["openFarms/"+e]:g===2?{name:y,icon:b,wear:v,level:w,at:F()}:null})},browse(p){p?c??=B(ya(n("openFarms"),ga("at"),_a(21)),y=>{i.open=y.val()||{},r()}):(c?.(),c=null)},peek:p=>Q(n("farms/"+p+"/home")).then(y=>y.val()).catch(()=>null),async enter(p,y,b,v){l(),await h(),await m(null);let w=(await Q(n("farms/"+p)).catch(()=>null))?.val();if(!w?.home||p!==e&&!w.home.gate)throw Error("CLOSED");let g=Object.entries(w.guests||{}).filter(([x,S])=>x!==e&&x!==p&&Date.now()+i.offset-S.at<9e4);if(p!==e&&g.length>=7)throw Error("FULL");let T=n("farms/"+p+"/guests/"+e),k=s={host:p,seat:T,me:y,lost:v};if(await ne(T).remove(),await $(T,{...y,at:F()}),s!==k)throw Error("CLOSED");k.off=B(n("farms/"+p),x=>s===k&&b(x.val()||{}),()=>s===k&&v())},async move(p){!s||!i.connected||(s.me=p,await $(s.seat,{...p,at:F()}))},leave:h,talk(p,y){let b="farmChat/"+p;p!==e&&ne(n(b+"/"+e)).remove().catch(()=>{});let v=zu(e,()=>b,()=>e,y);return{async send(w){l(),await v.send(w)},stop(){v.stop(),p===e?_e(n(b)).catch(()=>{}):ne(n(b+"/"+e)).cancel().catch(()=>{})}}},water:async(p,y)=>$(n(u()+"water/"+p+"/"+e),y),gift:async p=>$(n(u()+"gifts/"+e),{...p,at:F()}),note:async p=>$(n(u()+"book/"+e),{...p,at:F()}),async claim(p){l();let y=null;return(await Ct(n("farms/"+e+"/gifts/"+p),v=>(y=v,null),{applyLocally:!1})).committed?y:null},async kick(p){l(),await _e(n("farms/"+e+"/guests/"+p))},async erase(p){l(),await _e(n("farms/"+e+"/book/"+p))}}}async function Ov(t,e){let n=X?.currentUser?.uid;if(!n)throw Error("LOGIN_REQUIRED");let i={},r=!1,s=null,o=0;B(L(P,".info/serverTimeOffset"),u=>{o=u.val()||0});function a(){t(i,n,o)}let c=L(P,"acornRooms");B(c,u=>{i=u.val()||{},a()},()=>e(!1,"\uC811\uC18D \uAD8C\uD55C\uC744 \uD655\uC778\uD574 \uC8FC\uC138\uC694.")),B(L(P,".info/connected"),async u=>{if(r=!!u.val(),r&&s){let h=s;try{(await Q(h.path)).val()||Object.assign(h.profile,{joined:F(),ready:!1,gems:0}),await $(h.path,{...h.profile,at:F()}),h.profile.joined=(await Q(h.path)).child("joined").val(),s===h&&await ne(h.path).remove()}catch{await l(h).catch(()=>{s===h&&(s=null)})}}e(r),r&&a()});async function l(u){let h=L(P,"acornRooms/"+u.room),d=(await Q(h)).val();if(s!==u||d?.started||d&&d.tag!==u.profile.tag)throw Error("STALE");Object.assign(u.profile,{joined:F(),ready:!1,gems:0}),await $(h,{topic:u.topic,tag:u.profile.tag,players:{0:{...u.profile,at:F()}}}),u.seat="0",u.path=L(P,"acornRooms/"+u.room+"/players/0"),u.profile.joined=(await Q(u.path)).child("joined").val(),s===u&&await ne(u.path).remove()}return{uid:n,async join(u,h,d,f,m){if(!r)throw Error("OFFLINE");let p=i[u]?.players||{},y=i[u]?.started||{},b=Object.keys(p).find(v=>p[v]?.uid===n)??(f?void 0:[0,1,2,3,4,5].map(String).find(v=>y[v]===n));for(let v=0;v<(f?1:6);v++){if(!f&&b!=null&&String(v)!==b)continue;let w=p[v];if(!f&&w&&w.uid!==n&&Date.now()+o-w.at<9e4)continue;let g=String(v),T=L(P,"acornRooms/"+u+"/players/"+g),k=!f&&w?.uid===n?w:null,x={...d,joined:k?.joined??F(),ready:k?.ready??!1,icon:h,tag:m,place:f||i[u]?.topic,emote:"",uid:n};try{let S={...x,at:F()};f?await $(L(P,"acornRooms/"+u),{topic:f,tag:m,players:{0:S}}):await $(T,S)}catch(S){if(S.code==="PERMISSION_DENIED"){if(f||m!==i[u]?.tag)throw Error("STALE");continue}throw S}try{x.joined=(await Q(T)).child("joined").val(),await ne(T).remove()}catch(S){throw await _e(T).catch(()=>{}),S}return s={room:u,seat:g,path:T,profile:x,topic:f||i[u].topic},f&&await _e(L(P,"roomChat/"+u)).catch(()=>{}),g}throw Error("FULL")},async leave(){let u=s;s=null,u&&r&&(!Object.entries(i[u.room]?.players||{}).some(([d,f])=>f&&d!==u.seat)&&await _e(L(P,"roomChat/"+u.room)).catch(()=>{}),await _e(u.path),await ne(u.path).cancel(),Object.values(i[u.room]?.players||{}).some(Boolean)||await _e(L(P,"acornRooms/"+u.room)).catch(()=>{}))},talk(u){let h=s,d=zu(n,()=>"roomChat/"+h.room+"/"+h.profile.tag,()=>h.seat,u);return{...d,async send(f){if(!r)throw Error("OFFLINE");await d.send(f)}}},async presence(u,h,d,f){!s||!r||(Object.assign(s.profile,{...d,place:u,emote:h,icon:f}),await $(s.path,{...s.profile,at:F()}))},async ready(u){if(!s||!r)throw Error("OFFLINE");let{path:h,profile:d}=s;await $(h,{...d,ready:u,at:F()}),d.ready=u},async start(){if(!s||!r)throw Error("OFFLINE");let{room:u,seat:h,profile:d}=s,f=wa(i[u],Date.now()+o);if(!f||f.host!==h||f.tag!==d.tag||!(await Ct(L(P,"acornRooms/"+u+"/started"),p=>p?void 0:f,{applyLocally:!1})).committed)throw Error("STALE")},async finish(){if(!s||!r)throw Error("OFFLINE");let u=i[s.room];if(!u||u.cleared||u.tag!==s.profile.tag)return;let h=Ea(u,Date.now()+o);!h||h[s.seat]!==n||await Ct(L(P,"acornRooms/"+s.room+"/cleared"),d=>d?void 0:h,{applyLocally:!1})},async boss(u){if(!s||!r)throw Error("OFFLINE");let{room:h,seat:d}=s,{started:f}=i[h]||{};if(!(await Ct(L(P,"acornRooms/"+h+"/boss"),p=>{let y=Date.now()+o,b=Nr(i[h],y).map(([w])=>w).filter(w=>f?.[w]),v;try{v=Pa(Da(p),u,{seat:d,uid:n,size:Ta(f),live:b,now:y})}catch{return}return{...Oa(v),n:(p?.n||0)+1,uid:n,seat:d,at:F()}},{applyLocally:!1})).committed)throw Error("STALE")},async festival(u,h,d,f){if(!s||!r)throw Error("OFFLINE");let{room:m,seat:p}=s,y=L(P,"acornRooms/"+m+"/festival/"+u);if(!(await Ct(y,v=>{if((v?.n||0)===h)return ba(u,v,{uid:n,seat:p,peer:d},f,Date.now()+o,F())},{applyLocally:!1})).committed)throw Error("STALE")}}}function Dv(){let t=X.currentUser?.uid;if(!t)throw Error("LOGIN_REQUIRED");let e=i=>i?"bossPeriods/"+i:"bossRanks",n=(i,r,s)=>ya(L(P,e(i)),ga(r+"/"+s),_a(100));return{uid:t,publish:async(i,r)=>{if(X.currentUser?.uid!==t)throw Error("ACCOUNT_CHANGED");let s={["bossRanks/"+t]:i};for(let[o,a]of Object.entries(r))s[e(o)+"/"+t]=a;await Ne(L(P),s)},async score(i,r,s){if(X.currentUser?.uid!==t)throw Error("ACCOUNT_CHANGED");let o=L(P,".info/connected"),a=()=>new Promise(u=>B(o,h=>u(h.val()),{onlyOnce:!0}));if(!await a())throw Error("OFFLINE");let c=(await Q(L(P,e(i)+"/"+t))).val()?.[r];if(!c)return null;let l=await Promise.all(s.filter(u=>c[u]>0).map(async u=>{let h=(await Q(n(i,r,u))).val()||{};return{rank:1+Object.values(h).filter(f=>f[r][u]>c[u]).length,metric:u,points:c[u]}}));if(!await a()||X.currentUser?.uid!==t)throw Error("OFFLINE");return l.sort((u,h)=>u.rank-h.rank)[0]||null},watch(i,r,s,o,a,c){let l=n(a,i,r);if(c){let u=!0;return Promise.all([Q(l),Q(L(P,e(a)+"/"+t))]).then(([h,d])=>{if(!u)return;let f=h.val()||{};d.exists()&&(f[t]=d.val()),s(f)}).catch(()=>{u&&o()}),()=>{u=!1}}return B(l,u=>s(u.val()||{}),o)}}}export{kv as accounts,Rv as admin,Dv as bossLeague,Ov as connect,Pv as farms,Nv as friends,Av as records};
