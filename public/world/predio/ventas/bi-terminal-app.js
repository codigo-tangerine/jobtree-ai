'use strict';
window.mountWorldBI=function(root,controls){
const style=document.createElement('style'); style.textContent=":host{--ink:#23252d;--soft:#444955;--paper:#fafafa;--line:#cbd0d6;--gold:#f6c34d;--green:#e5efdf;--dark:#45437b;--vine:#6865bd;display:block;position:relative;width:1120px;height:632px;overflow:hidden;color:var(--ink);font:16px/1.35 'Segoe UI',ui-sans-serif,system-ui,sans-serif;background:#dfe4eb}\n*{box-sizing:border-box}[hidden]{display:none!important}button,input,select,textarea{font:inherit;color:inherit}button{cursor:pointer;border:1px solid var(--line);border-radius:4px;background:#fcfcff;padding:.42rem .62rem;font-weight:650}button:hover,button:focus-visible{border-color:#6d66a6;outline:2px solid #8b83c243;outline-offset:1px}button[aria-pressed=true]{background:#e5e1f3;border-color:#958cbd}.gold{background:#f2cd6f;border-color:#ae914e;color:#282210}.dark{background:#524f85;color:#fff;border-color:#524f85}.small{font-size:13px}.quiet{color:var(--soft)}.micro{font-size:10px;font-weight:850;letter-spacing:.09em;color:var(--soft)}\n.desktop{height:100%;display:flex;flex-direction:column}.winbar{display:flex;align-items:center;gap:.65rem;background:#323348;color:#edf0f5;padding:.41rem .72rem;height:43px;flex:none}.winbar .icon{font-weight:880;color:#ffc859}.winbar .wtitle{font-size:14px;font-weight:800}.winbar .mini{color:#d0cee3;font-size:11px}.winbar .leave{margin-left:auto;background:#4b4d68;color:#f7f6fa;border:1px solid #6c6d83;font-size:12px;padding:.27rem .50rem}.menubar{height:29px;display:flex;gap:1rem;font-size:12px;align-items:center;background:#f6f6fb;padding:0 .70rem;border-bottom:1px solid var(--line);color:#454252}.menubar b{color:#231e32;text-decoration:underline;text-decoration-color:#dcb14c;text-underline-offset:5px}\n.ribbon{padding:.38rem .62rem;background:#fbfbff;border-bottom:1px solid var(--line);display:flex;gap:.34rem;align-items:center;flex:none}.ribbon button{font-size:13px}.grow{flex:1}.teams-btn{color:#4e4481;background:#eae5fb;border-color:#ccc0ee}\nmain{display:grid;grid-template-columns:193px 1fr 214px;min-height:0;flex:1;overflow:hidden}.brief,.config,.report{min-width:0;overflow:auto}.brief,.config{padding:.64rem;background:#eef0f6}.brief{border-right:1px solid #c7cbd7}.config{border-left:1px solid #c7cbd7}.report{padding:.65rem;background:#fcfcf9}\n.avatar{background:#5b497e;color:#fff29b;border-radius:.47rem;display:inline-grid;place-items:center;width:30px;height:30px;font:800 17px 'Segoe UI';vertical-align:middle}.person{display:inline-block;vertical-align:middle;margin-left:.38rem;font-weight:810;font-size:13px}.person small{display:block;font-size:9px;color:var(--soft);letter-spacing:.07em}.brief blockquote{font-size:14px;margin:.58rem 0 .72rem;color:#292742;border-left:3px solid #8c7bab;padding-left:.42rem}.track{border-top:1px solid var(--line);padding-top:.39rem}.closeness{font-size:14px;font-weight:800;margin:.21rem 0}.meter{height:.28rem;border-radius:1rem;background:#d3d7e3}.meter i{display:block;height:100%;width:0;border-radius:1rem;background:#a87940}.track ul{list-style:none;padding:0;margin:.40rem 0}.track li{font-size:12px;padding:.18rem 0;color:#494d60}.track li[data-done=true]{color:#246c4d}.track li b{display:inline-block;width:1rem}\n.report-top{display:flex;align-items:end;justify-content:space-between;gap:.42rem}.report h2{margin:.15rem 0 .3rem;font-size:23px;line-height:1.12}.report-top label,.config label{font-size:12px;color:var(--soft);font-weight:750}.report-top label{white-space:nowrap}select,input,textarea{padding:.34rem .41rem;border:1px solid #b8c1cf;border-radius:4px;background:#fff;color:var(--ink);min-width:0}textarea{width:100%;resize:vertical}.kpis{display:grid;grid-template-columns:repeat(3,1fr);gap:.35rem;margin:.48rem 0}.kpi{padding:.30rem .50rem;border:1px solid #d9dfe6;border-radius:5px;background:#f0f4f7}.kpi b{display:block;font-size:17px}.kpi small{font-size:11px;color:var(--soft)}.visual{min-height:182px;border:1px solid #d2dae4;border-radius:5px;background:#fff;display:grid;align-items:center;padding:.57rem}.empty{text-align:center;padding:.60rem .40rem}.emptyico{background:#e5e2f1;color:#544878;font-size:1.5rem;border-radius:5px;width:2.30rem;margin:0 auto .24rem}.empty p,.chart-note{font-size:12px;color:var(--soft);margin:.24rem 0 .5rem}.feedback{font-size:12px;margin-top:.44rem;color:#4a4863}.config h3{font-size:15px;margin:.10rem 0 .42rem}.choices{display:grid;gap:.26rem}.choices button{text-align:left;display:grid;grid-template-columns:1.35rem auto;align-items:center;padding:.34rem;gap:.30rem;font-size:13px}.choices button span{font-size:17px;color:#665b8a}.choices button small{display:block;color:#4f5666;font-weight:500;font-size:10px}.config select,.config label{display:block;width:100%;margin:.28rem 0}.fieldList{display:flex;flex-wrap:wrap;font-size:12px;gap:.28rem;color:#515568;padding-top:.31rem}.fieldList button{font-size:11px;padding:.16rem .31rem;cursor:grab}.fieldList button:active{cursor:grabbing}.dropWell{border:1px dashed #a8a7c5;border-radius:4px;display:block;padding:.21rem .30rem;color:#666085;background:#f5f3fb;font-size:10px;font-weight:700}.dropWell.over,.visual.over{outline:2px solid #8b71c9;outline-offset:-2px;background:#f3edf9}hr{border:0;border-top:1px solid #cdd3de;margin:.49rem 0}.barrow{display:grid;grid-template-columns:3.8rem 1fr 3.43rem;align-items:center;gap:.36rem;margin:.65rem 0}.barrow span,.barrow strong{font-weight:700;font-size:13px}.barrow strong{text-align:right}.barrail{background:#e9eaf2;border-radius:3px;height:.90rem;overflow:hidden}.barrail i{display:block;height:100%;background:linear-gradient(90deg,#6553a3,#9084bf)}.barrow:first-of-type i{background:linear-gradient(90deg,#b48345,#e3bd69)}.chart-head{font-weight:760}.graph{width:100%;height:141px;display:block}table{width:100%;border-collapse:collapse;font-size:13px}th,td{text-align:left;padding:.31rem .43rem;border-bottom:1px solid #dadde8}th{background:#ecebf5;color:#4d426b;font-size:11px}\nfooter{display:flex;justify-content:space-between;gap:.7rem;padding:.30rem .65rem;color:#d5d6e0;background:#414058;font-size:11px;align-items:center;flex:none}footer button{font-size:11px;padding:.15rem .35rem;background:#575773;color:#f0f2fa;border-color:#73748e}\n.backdrop{position:absolute;inset:76px 0 0;z-index:3;background:#27263d4a;display:grid;place-items:center;pointer-events:auto}.localdlg{width:656px;max-height:96%;overflow:auto;background:#fbfbff;border:1px solid #9397aa;border-radius:6px;box-shadow:0 9px 28px #27304e51;pointer-events:auto}.dlg-head{padding:.55rem .73rem;background:#eaeaf4;display:flex;justify-content:space-between;align-items:center;border-bottom:1px solid var(--line)}.dlg-head h2{font-size:19px;margin:.09rem 0}.dlg-head button{padding:.08rem .48rem;font-size:19px}.dlg-foot{padding:.49rem .73rem;display:flex;justify-content:flex-end;flex-wrap:wrap;gap:.35rem;border-top:1px solid var(--line)}#dlgBody{padding:.62rem .75rem}.form label{display:grid;gap:.14rem;margin:.40rem 0;font-size:13px;font-weight:700}.form input{width:100%}.form .radios{display:flex;flex-wrap:wrap;gap:.7rem}.form .radios label{display:flex;align-items:center;gap:.24rem}.form .radios input{width:auto}.notice{padding:.36rem .52rem;border-radius:4px;background:#f6edcf;color:#614913;font-size:13px}.tabs,.chips{display:flex;flex-wrap:wrap;gap:.26rem;margin:.44rem 0}.tabs button,.chips button{font-size:12px;padding:.25rem .45rem}.listrow{display:flex;width:100%;justify-content:space-between;align-items:center;text-align:left;gap:1rem;margin:.32rem 0;background:#f0f2fb}.listrow small{color:var(--soft);font-weight:600}.querygrid{display:grid;grid-template-columns:minmax(0,1fr) 123px;gap:.49rem}.querygrid aside{padding:.35rem;border:1px solid var(--line);background:#ededf6;border-radius:4px}.querygrid aside button{display:block;text-align:left;margin:.21rem 0;width:100%;font-size:12px}.tableWrap{overflow:auto;max-height:192px;border:1px solid #d7dce8;border-radius:4px}.mono{font:13px/1.42 ui-monospace,monospace}.teams-head{padding:.42rem .56rem;background:#e4dff6;border:1px solid #cbc2e8;color:#524172;border-radius:4px;font-weight:780}.bubble{background:#eeedf7;padding:.44rem .52rem;margin:.42rem 0;border-radius:5px;overflow-wrap:anywhere}.bubble p{margin:.26rem 0}.bubble.mine{background:#e0efe4}.status-text{font-weight:760;color:#365b47;margin:.36rem 0}.err{color:#98422d}.form .authstate{padding:.38rem;border-radius:4px;background:#eef0f8;color:#565a78}.filesmeta{margin:.36rem 0;color:var(--soft);font-size:12px}\n/* First-use coaching is a desktop instruction strip, not a new page. */\n.tourBar{flex:none;display:grid;grid-template-columns:110px minmax(0,1fr) auto auto;gap:.56rem;align-items:center;padding:.42rem .66rem;background:#fff6d2;border-bottom:1px solid #dbbe67;color:#332744}\n.tourNum{font-weight:850;font-size:12px;color:#674611;letter-spacing:.05em}.tourBar b,.tourBar small{display:block}.tourBar b{font-size:16px;line-height:1.18}.tourBar small{font-size:13px;color:#504354}.tourBar button{font-size:13px;white-space:nowrap}#tourSkip{background:transparent;border-color:#bfab75}#tourReplay{margin-left:auto}\n.tourTarget{outline:3px solid #9c5d09!important;outline-offset:1px!important;box-shadow:0 0 0 4px #f5c76155}.config .dropWell{padding:.23rem .38rem;background:#f8f4fd;border-color:#8d80ac}.dropWell b,.dropWell small{display:block}.dropWell small{font-size:10px;font-weight:500}.wellsTitle{margin-top:.48rem}.fieldList button{font-size:12px}.fieldList button[data-field]{border-color:#9889b9;color:#403470;background:#fff}.dropWell.over{outline:3px solid #366850!important;background:#ddf3e3!important;border-color:#397e60}\n.querygrid{grid-template-columns:88px minmax(0,1fr) 112px;gap:.40rem}.querygrid aside{background:#f1f2f7}.querySelection{background:#dcebe1;border-left:2px solid #367554;padding:.25rem;font-size:11px;margin-top:.26rem}.queryFormula{display:block;white-space:nowrap;overflow:auto;background:#fff;border:1px solid #c5cdd4;border-radius:3px;padding:.24rem .35rem;font:10px/1.4 ui-monospace,monospace;margin:.20rem 0 .32rem}.querygrid th,.querygrid td{padding:.21rem;font-size:11px}\n.choices{grid-template-columns:1fr 1fr}.choices button{grid-template-columns:.9rem 1fr;gap:.24rem}.choices button span{font-size:14px}\n.pieTiles,.columnTiles{display:flex;justify-content:space-evenly;gap:.28rem;margin:.58rem .26rem}.dataTile{flex:1;display:grid;justify-items:center;align-content:end;gap:.21rem;color:#403558;font-size:13px}.rateDisk{width:84px;height:84px;border-radius:100%;display:grid;place-items:center;background:conic-gradient(#654da6 var(--share),#e5e0f1 0)}.rateDisk strong{display:grid;place-items:center;background:white;width:62px;height:62px;border-radius:100%;font-size:15px}.columnSlot{height:96px;width:38px;background:#eeebf5;display:flex;align-items:end}.columnSlot i{display:block;width:100%;background:linear-gradient(#8f78c4,#594391)}\n.teamShell{display:grid;grid-template-columns:131px minmax(0,1fr);min-height:246px;border:1px solid #d9d7e3;border-radius:4px;overflow:hidden}.teamRail{background:#eeedf4;padding:.58rem;font-size:13px;color:#423b5f}.teamRail small{display:block;margin:.88rem 0 .3rem;font-size:10px;color:#635a76}.teamRail strong{display:block;padding:.28rem;background:#dfd9f0;border-radius:3px;white-space:nowrap;font-size:12px}.teamThread{padding:.44rem;min-width:0}.teamForm select{padding:.27rem;width:100%}.teamForm textarea{resize:none}.teamAttachment{display:flex;align-items:center;gap:.46rem;border:1px solid #cdc8df;border-radius:4px;margin-top:.32rem;padding:.29rem .42rem;color:#43345f;font-size:13px;background:#f5f4fa}.teamAttachment small{display:block;color:#555163;font-size:11px}.teamDoc{font-size:19px;color:#665193}.teamThread .bubble p{font-size:14px}\n\n.userMessage{white-space:pre-wrap}\n.desktop{height:calc(100% - 37px)}.winbar .winspace{flex:1}.winbar .leave{margin-left:0}.winControl{color:#fff;background:transparent;border:1px solid #676882;padding:.05rem .62rem;font-size:17px}.winControl.closeApp:hover,.winFiles header button:last-child:hover{background:#a14b53;color:#fff}.winHome{position:absolute;inset:0 0 37px;background:#203c47;overflow:hidden;color:#f7edda}.wallpaper{width:100%;height:100%;position:absolute;inset:0}.homeIcons{position:absolute;left:20px;top:20px;display:grid;gap:13px}.shortcut{display:grid;justify-items:center;gap:5px;width:95px;padding:10px;color:#fff;background:#182f3d85;border-color:#70838d;font-size:13px;text-shadow:0 1px #101e26}.deskIco{display:flex;width:35px;height:35px;align-items:end;justify-content:center;gap:3px;padding:5px;border-radius:7px}.icoBI{background:#ddb652}.icoBI i{width:5px;height:8px;background:#3e332a;border-radius:2px}.icoBI i:nth-child(2){height:14px}.icoBI i:nth-child(3){height:22px}.icoFolder{background:#e4c36b;height:28px;margin-top:7px;border:3px solid #e2b753}.wallCaption{position:absolute;left:135px;bottom:68px;display:grid;gap:6px;color:#fbf4df;text-shadow:0 2px 4px #1b343a}.wallCaption small{font-size:12px;letter-spacing:.15em}.wallCaption strong{font-size:31px}.wallCaption span{font-size:15px}.taskbar{position:absolute;inset:auto 0 0;height:37px;z-index:8;display:grid;grid-template-columns:1fr auto 1fr auto;align-items:center;gap:12px;padding:3px 12px;background:#e9edf5;border-top:1px solid #afbacb;color:#273349}.taskbar button{font-size:12px;padding:3px 8px;min-height:28px}.taskcenter{display:flex;align-items:center;gap:5px}.taskcenter button{min-width:35px;line-height:1.1;font-size:16px;border-color:transparent;background:transparent}.taskcenter button:hover,.taskcenter .taskActive{background:#d4d9f0}.taskcenter .taskOpen{border-bottom:2px solid #7565b1}.taskHome{justify-self:start}.localOS{justify-self:end;font-size:12px}.taskFolder{font-size:17px}.winIcon{display:grid;grid-template-columns:repeat(2,6px);gap:2px;justify-content:center}.winIcon i{width:6px;height:6px;background:#3682ca}.startMenu{position:absolute;z-index:7;bottom:42px;left:calc(50% - 140px);width:225px;border:1px solid #b8c3d3;background:#f3f5fc;border-radius:8px;padding:12px;box-shadow:0 5px 26px #121c3f55;display:grid;gap:7px;font-size:14px}.startMenu button{text-align:left}.winFiles{position:absolute;z-index:5;inset:80px 160px 95px;overflow:hidden;background:#fbfbff;border:1px solid #bac2cb;border-radius:8px;box-shadow:0 10px 32px #18263277}.winFiles header{height:43px;display:flex;align-items:center;gap:7px;padding:6px 10px;background:#eceff6}.winFiles header span{flex:1}.winFiles header button{padding:2px 10px}.fileAddr{padding:9px 11px;display:flex;align-items:center;gap:8px;border-bottom:1px solid #cbd1e3;font-size:14px}.fileAddr button{padding:3px 8px}.fileLayout{display:grid;grid-template-columns:165px 1fr;height:100%;font-size:14px}.fileLayout aside{display:grid;align-content:start;gap:12px;padding:13px;border-right:1px solid #d5dae5;background:#f3f5fa}.fileLayout small{color:#566078}.fileLayout #fileRows{padding:11px}.fileRow{width:100%;text-align:left;padding:7px;border-bottom:1px solid #e0e3ef}.fileUse{margin-top:11px}.backdrop{inset:72px 0 37px}.localdlg{max-height:97%}\n/* Keep the two drop targets above the taskbar during a native drag. */\n.config{padding:.46rem}.config h3{margin:.04rem 0 .29rem}.config hr{margin:.31rem 0}.choices button{padding:.18rem .26rem}.choices button small{display:none}.config label,.config select{margin:.19rem 0}.config .dropWell{padding:.14rem .31rem}.fieldList{padding-top:.22rem}.wellsTitle{margin-top:.34rem}\n.desktop{position:absolute;z-index:4;inset:18px 23px 48px 65px;width:auto;height:auto;border:1px solid #526371;border-radius:7px;overflow:hidden;background:#f6f7f8;box-shadow:0 13px 32px #110f2690}.desktop.isMax{inset:0 0 37px;border-radius:0}.winbar{height:36px;background:#39393c}.winbar .wtitle{font-size:13px}.winbar .mini{font-size:10px}.menubar{height:25px;background:#f8f8f9}.menubar b{text-decoration-color:#168574}.ribbon{background:#f6f7f7;padding:.27rem .49rem}.ribbon button{padding:.25rem .54rem}.tourBar{padding:.29rem .52rem}.desktop main{grid-template-columns:163px 1fr 192px}.config,.brief{background:#f4f4f6}.config{padding:.3rem}.config hr{margin:.20rem 0}.config .choices{gap:2px}.choices button{padding:.14rem .23rem}.config label,.config select{margin:.14rem 0}.config .dropWell small{display:none}.kpis{margin:.27rem 0}.kpi{padding:.18rem .33rem}.report{background:#eeeff0;padding:.46rem}.reportBanner{background:#246ab0;color:#fff;font-size:18px;line-height:1.1;font-weight:700;padding:.38rem .62rem;margin:.15rem 0 .29rem}.segmentation{display:flex;align-items:center;gap:4px;font-size:12px}.segmentation b{margin-right:6px}.segmentation button{padding:.14rem .44rem;font-size:12px}.segmentation button[aria-pressed=true]{background:#e1efe9;border-color:#438475}.visual{min-height:142px}.reportTabs{height:22px;display:flex;align-items:center;gap:12px;padding:0 12px;background:#e8ebea;border-top:1px solid #ccc;font-size:11px}.reportTabs b{height:22px;padding:3px 14px;border-bottom:2px solid #117c6d;background:white}.reportTabs span{color:#606973}.desktop[data-view=empty] .kpis,.desktop[data-view=empty] .report-top,.desktop[data-view=empty] .feedback,.desktop[data-view=loaded] .report-top h2{display:none}.desktop[data-view=empty] .report,.desktop[data-view=loaded] .report:has(#empty:not([hidden])){min-height:0;display:flex;flex-direction:column}.desktop[data-view=empty] .visual,.desktop[data-view=loaded] .visual:has(#empty:not([hidden])){flex:1;min-height:105px;margin:13px 17px;border-radius:2px;border-style:dashed}.desktop .backdrop{inset:35px 0 0}.navigatorGrid{display:grid;grid-template-columns:173px minmax(0,1fr);gap:16px;min-height:175px;font-size:13px}.navSources{display:grid;align-content:start;gap:8px;padding:5px 12px 5px 3px;border-right:1px solid #d5d5d8}.navSources .navSelected{background:#e4ece9;text-align:left;color:#205a53}.navSources small{padding-left:10px}.navigatorGrid th,.navigatorGrid td{font-size:11px}#biSplash{position:absolute;z-index:7;inset:125px 280px 145px;display:grid;align-content:center;justify-items:center;gap:14px;background:#fdfdfd;border-radius:7px;border:1px solid #aeb5c0;box-shadow:0 12px 28px #11152976;color:#41434d}#biSplash .icoBI{width:73px;height:73px;background:#f9db6b;gap:6px;padding:10px}#biSplash .icoBI i{width:12px;background:#9b6508;height:16px}#biSplash .icoBI i:nth-child(2){height:27px}#biSplash .icoBI i:nth-child(3){height:47px}progress{width:100%;height:12px;accent-color:#148678}\n.teamsDialog{width:min(902px,97%);max-height:96%;overflow:hidden;display:grid;grid-template-rows:auto 1fr}.teamsDialog .dlg-head{height:44px;padding:.22rem .64rem;background:#eaebf5}.teamsDialog .dlg-head h2{font-size:17px}.teamsDialog #dlgTag{font-size:9px}.teamsDialog #dlgBody{padding:0;overflow:hidden}.teamsDialog .dlg-foot:empty{display:none}.teamsApp{display:grid;grid-template-columns:58px 178px minmax(0,1fr);height:360px;max-height:100%;background:#fff;color:#252432}.teamsAppRail{display:grid;align-content:start;gap:5px;padding:6px 3px;background:#292d4a}.teamsAppRail button{padding:8px 2px;background:#303452;color:#e8e8f7;border-color:transparent;font-size:10px}.teamsAppRail button[aria-pressed=true]{border-left:3px solid #b8b0ff;background:#4e4c7c}.teamsNav{background:#f5f5f9;overflow:auto;border-right:1px solid #dedee9;padding:.55rem}.teamsNav h3,.teamsConversation h3{font-size:16px;margin:0}.teamsNav input{width:100%;margin:.4rem 0 .1rem;font-size:11px}.teamsRoom{margin-top:.43rem}.teamsRoom small{font-weight:750;color:#5a5a73;font-size:10px;display:block;margin:.09rem 0}.teamsRoom button{width:100%;text-align:left;font-size:12px;padding:.20rem .42rem;background:transparent;border-color:transparent}.teamsRoom button[aria-current=true]{color:#37316e;background:#e6e2fa;font-weight:780;border-color:#d5cef3}\n.teamsMain{display:grid;grid-template-rows:auto minmax(0,1fr) auto;min-width:0;min-height:0}.teamsConversation{display:flex;align-items:center;gap:.43rem;padding:.37rem .58rem;border-bottom:1px solid #e3e2eb}.teamsConversation small{display:block;font-size:10px;color:#5a5a73}.teamsAvatar{width:33px;height:33px;display:grid;place-items:center;border-radius:50%;background:#d5d3f0;color:#443984;font-size:12px;font-weight:800}.teamsTabs{margin-left:auto;display:flex;gap:4px}.teamsTabs button{background:transparent;border-color:transparent;font-size:12px;padding:.19rem .34rem}.teamsTabs button[aria-pressed=true]{color:#473c89;border-bottom:2px solid #6653bc}.teamsFeed{padding:.33rem .56rem;overflow:auto;background:#f7f7fb}.teamsDate{margin:0 0 .28rem;text-align:center;color:#53536a;font-size:11px}.teamsPost{width:max-content;max-width:90%;margin:.23rem 0;padding:.32rem .46rem;background:#fff;border:1px solid #e2e1eb;border-radius:5px}.teamsPost.own{margin-left:auto;background:#e7e5fb;border-color:#d5d1f5}.teamsBy{display:flex;align-items:center;gap:5px;font-size:11px}.teamsBy time{color:#5d5d72;margin-left:4px}.teamsMiniAvatar{width:18px;height:18px;border-radius:50%;background:#dfdbf6;display:grid;place-items:center;font-size:8px;font-weight:800}.teamsPost p{margin:.24rem 0 0;font-size:13px;overflow-wrap:anywhere}.teamsFile{display:flex;align-items:center;gap:.44rem;text-align:left;margin:.27rem 0;background:#fefeff;border-color:#ccc7eb;color:#443888}.teamsFile small{display:block;font-size:10px;color:#56576c}.teamsFileIcon{font-size:21px}.teamsComposer{border-top:1px solid #dddce8;padding:.35rem .52rem;background:#fff}.teamsComposeRow{display:flex;align-items:stretch;gap:5px}.teamsComposeRow textarea{flex:1;resize:none;font-size:13px;min-height:37px;padding:5px}.teamsComposeRow .teamsSend{color:white;background:#5a50a9;font-size:17px}.teamsComposerFoot{display:flex;justify-content:space-between;align-items:center;gap:5px;margin-top:.13rem;font-size:10px;color:#52516a}.teamsComposerFoot label{display:flex;align-items:center;gap:3px}.teamsComposeStatus{color:#865041}\n.desktop:not(.isMax){transform:translate(var(--window-x,0px),var(--window-y,0px))}.desktop .winbar{user-select:none;touch-action:none}.desktop:not(.isMax) .winbar{cursor:grab}.desktop:not(.isMax).isDragging .winbar{cursor:grabbing}.desktop .winbar button{cursor:pointer}.desktop .winbar:focus-visible{outline:2px solid #e3bd64;outline-offset:-3px}\n.taskbar{grid-template-columns:1fr auto 1fr auto auto;gap:8px}.taskbar #deskSounds[aria-pressed=false]{background:#dfe1e9;color:#5f6271}.taskbar #deskSounds{white-space:nowrap}\n.winLogin{position:absolute;inset:0;display:grid;place-items:center;isolation:isolate;z-index:100;background:radial-gradient(ellipse at 60% 13%,#41687a 0%,#243b57 56%,#172638 100%);color:#f2f7fb}\n.winLogin[hidden]{display:none}.loginCard{display:grid;justify-items:center;gap:13px;text-align:center}.loginCard svg{width:115px;box-shadow:0 12px 30px #142339a0;border-radius:50%;border:2px solid #b7d4e180}.loginCard small{font-size:13px;letter-spacing:.19em;font-weight:700;color:#c3dbe7}.loginCard h2{margin:-3px 0 4px;font-size:36px;font-weight:650}.loginCard span{color:#c4d4dd}.winLogin button{background:#23394d;color:#f2f7fb;border:1px solid #99bccb;cursor:pointer;padding:10px 16px;border-radius:5px}.winLogin .loginPrimary{background:#e4edf4;color:#1b334b;min-width:183px;font-size:17px;font-weight:650}.winLogin button:hover,.winLogin button:focus-visible{box-shadow:0 0 0 3px #91c3ed}.loginLeave{position:absolute;top:15px;right:17px}\n.sectorDialog{width:min(1010px,98%);height:min(530px,100%);max-height:99%;display:grid;grid-template-rows:auto minmax(0,1fr) auto;border-radius:7px;background:#e5ebed;box-shadow:0 16px 35px #1d283370;overflow:hidden}\n.sectorDialog .dlg-head{padding:7px 13px;background:#212d38;color:#f5f8fa;min-height:47px}.sectorDialog .dlg-head h2{font-size:20px;margin:0}.sectorDialog .dlg-head small,.sectorDialog .dlg-head span{color:#bdd2dc}.sectorDialog .dlg-head button{background:#364552;color:white;border:1px solid #5f6e78}\n.sectorDialog #dlgBody{padding:0;overflow:auto;background:#e6ebed;color:#243640}.sectorApp{padding:7px 9px;display:grid;gap:7px}.sectorRibbon,.sectorEvidenceHead{display:flex;justify-content:space-between;align-items:center}.sectorRibbon{font-size:12px;padding:2px 3px;color:#405460}.sectorRibbon span{color:#136a63;font-weight:650}\n.sectorTiles,.sectorPlots{display:grid;gap:7px;grid-template-columns:repeat(4,minmax(0,1fr))}.sectorPlots{grid-template-columns:1.45fr 1fr}.sPanel{min-width:0;background:#fff;border:1px solid #dce5e9;border-radius:4px;padding:8px 10px;color:#223641}.sPanel h3{font-size:13px;font-weight:650;margin:0 0 3px}.sPanel small{font-size:11px;color:#516773}.sectorValue{display:block;font-size:27px;font-weight:680;line-height:1.12;font-variant-numeric:tabular-nums}\n.sectorPlots svg{display:block;width:100%;height:127px}.sectorPlots svg text{fill:#425863;font-size:10px}.sectorKey,.sectorLeg{display:flex;align-items:center;gap:5px}.sectorKey{justify-content:center;gap:12px;font-size:11px}.sectorLeg>i{width:9px;height:9px;border-radius:2px;flex:none}.sectorLeg>b{margin-left:auto;font-variant-numeric:tabular-nums}.sectorRing{display:flex;align-items:center;justify-content:center;gap:15px;min-height:133px}.sectorDonut{display:grid;place-items:center;width:112px;height:112px;border-radius:50%;flex:none}.sectorDonut>span{display:grid;align-content:center;text-align:center;border-radius:50%;background:#fff;width:77px;height:77px}.sectorDonut b{font-size:19px}.sectorBreakdown{min-width:102px;display:grid;gap:6px;font-size:11px}.sectorStatus{padding:3px 7px;background:#fbeac4;color:#694909;font-size:11px;border-radius:3px;font-weight:700}\n.sectorEvidence table{width:100%;font-size:12px;margin:3px 0}.sectorEvidence table td,.sectorEvidence table th{padding:3px 8px}.sectorDialog #dlgFoot{display:flex;align-items:center;justify-content:space-between;gap:10px;padding:6px 10px;background:#f2f5f6;color:#465c66}.sectorBack{background:#176a63;color:white;font-weight:650;padding:5px 12px}.sectorBack:hover{background:#12534e;color:white}\n.taskbar{grid-template-columns:1fr auto 1fr auto auto auto}.taskbar #soundTestOpen{white-space:nowrap;background:#e9edef;border-color:#a0b4c0;color:#294558}.soundTestPanel{position:absolute;z-index:39;right:80px;bottom:43px;width:325px;background:#f8fafc;border:1px solid #93a4b2;border-radius:7px;color:#193449;padding:9px 12px 10px;box-shadow:0 9px 23px #16243259}.soundTestPanel header{display:flex;align-items:center;justify-content:space-between;margin-bottom:8px}.soundTestPanel div{display:flex;gap:5px;flex-wrap:wrap}.soundTestPanel div button{padding:6px 8px;font-size:13px}.soundTestPanel p{margin:7px 0 0;color:#3c5264;font-size:12px;min-height:15px}\n"; root.append(style);
const dom=document.createElement('template');dom.innerHTML="<div class=\"desktop\" id=\"deskApp\" hidden>\n<header class=\"winbar\"><span class=\"icon\">▥</span><span class=\"wtitle\" id=\"appTitle\">Sin título - Power BI Desktop</span><span class=\"mini\">Puesto de análisis 02 · V15 local</span><span class=\"winspace\"></span><button class=\"winControl\" id=\"appMin\" aria-label=\"Minimizar Power BI\">−</button><button class=\"winControl\" id=\"appMax\" aria-label=\"Maximizar Power BI\">□</button><button class=\"winControl closeApp\" id=\"appClose\" aria-label=\"Cerrar Power BI\">×</button><button class=\"leave\" id=\"leave\">Salir del monitor · Esc</button></header><nav class=\"menubar\" aria-label=\"Barra de la aplicación\"><b>Inicio</b><span>Informe de operaciones</span></nav><nav class=\"ribbon\" aria-label=\"Herramientas del informe\"><button id=\"folder\">▤ Obtener archivos</button><button id=\"sql\">▧ SQL Server</button><button id=\"query\">⌕ Consultar</button><button id=\"newDax\">ƒx Nueva medida</button><div class=\"grow\"></div><button id=\"teams\" class=\"teams-btn\">▦ Teams <span id=\"teamDot\"></span></button><button id=\"publish\" class=\"gold\">Publicar informe</button></nav>\n<section class=\"tourBar\" id=\"tourBar\" aria-label=\"Guía de primer uso\" hidden><span id=\"tourNum\" class=\"tourNum\"></span><span id=\"tourText\" aria-live=\"polite\"><b></b><small></small></span><button id=\"tourAction\" class=\"dark\"></button><button id=\"tourSkip\">Saltar guía</button></section><main>\n<aside class=\"brief\"><div class=\"avatar\">B</div><div class=\"person\">Batán <small>JEFE DE VENTAS</small></div><blockquote>«Quiero un gráfico que me diga qué zona priorizar hoy. No mires solo cuántos pedidos se rechazaron: no todas las zonas mueven el mismo volumen.»</blockquote><div class=\"track\"><div class=\"micro\">REVISIÓN EN VIVO</div><div id=\"closeness\" class=\"closeness\" role=\"status\">Lejos · 0 de 4</div><div class=\"meter\"><i id=\"progress\"></i></div><ul id=\"checks\"></ul></div><p class=\"quiet small\">Los datos, el servidor y el canal son ficticios. No ingreses credenciales reales.</p></aside>\n<section class=\"report\"><div class=\"report-top\"><div><span class=\"micro\">LIENZO DEL INFORME</span><h2>Rechazos de entrega</h2></div><label>Período <select id=\"period\" aria-label=\"Período\"><option value=\"all\">Ambas semanas</option><option value=\"49\">Semana 49</option><option value=\"50\">Semana 50</option></select></label></div>\n<div id=\"reportTitle\" class=\"reportBanner\" hidden>Rechazos de entrega por zona</div><section class=\"segmentation\" id=\"slicer\" aria-label=\"Segmentación por zona\" hidden><b>Zona</b><button data-zone=\"all\">Todas</button><button data-zone=\"Centro\">Centro</button><button data-zone=\"Norte\">Norte</button><button data-zone=\"Sur\">Sur</button></section><div id=\"kpis\" class=\"kpis\"></div>\n<div id=\"visual\" class=\"visual\" data-drop=\"visual\"><div id=\"empty\" class=\"empty\"><div class=\"emptyico\">▥</div><b id=\"emptyLead\">Agregá datos al informe</b><p id=\"emptyHint\">Conectá una carpeta o un servidor de muestra.</p><button id=\"sample\" class=\"dark\">Cargar carpeta demo</button></div><div id=\"chart\" hidden></div></div>\n<div id=\"feedback\" class=\"feedback\" role=\"status\">Batán espera un informe por zona, no una tabla de totales.</div>\n</section>\n<aside class=\"config\"><div class=\"micro\">VISUALIZACIONES</div><h3>Gráficos recomendados</h3><div class=\"choices\" id=\"charts\">\n<button data-chart=\"bar\"><span>▥</span><div><b>Barras</b><small>Comparar</small></div></button><button data-chart=\"line\"><span>⌁</span><div><b>Línea</b><small>Series</small></div></button><button data-chart=\"table\"><span>▤</span><div><b>Tabla</b><small>Ver valores</small></div></button><button data-chart=\"column\"><span>▥</span><div><b>Columnas</b><small>Comparar</small></div></button><button data-chart=\"pie\"><span>◕</span><div><b>Torta</b><small>Ver proporción</small></div></button></div>\n<hr><div class=\"micro\">CAMPOS · ORIGEN</div><div class=\"fieldList\" id=\"fields\"></div><div class=\"micro wellsTitle\">SOLTÁ LOS CAMPOS ACÁ</div><label class=\"dropWell\" data-drop=\"axis\" for=\"axis\"><b>Eje · Categoría</b><small>Soltá Zona o Semana</small></label><select id=\"axis\"><option value=\"\">Elegí un campo</option><option value=\"Zona\">Zona</option><option value=\"Semana\">Semana</option></select><label class=\"dropWell\" data-drop=\"metric\" for=\"metric\"><b>Valores · Medida</b><small>Soltá una medida ƒx</small></label><select id=\"metric\"><option value=\"\">Elegí una medida</option></select>\n</aside></main><div class=\"reportTabs\"><b>Página 1</b><span>Informe de operaciones</span></div>\n<div class=\"backdrop\" id=\"backdrop\" hidden><section class=\"localdlg\" id=\"dialog\" role=\"dialog\" aria-modal=\"true\" aria-labelledby=\"dlgTitle\" tabindex=\"-1\"><div class=\"dlg-head\"><div><span class=\"micro\" id=\"dlgTag\"></span><h2 id=\"dlgTitle\"></h2></div><button id=\"close\" aria-label=\"Cerrar panel\">×</button></div><div id=\"dlgBody\"></div><div id=\"dlgFoot\" class=\"dlg-foot\"></div></section></div>\n<footer><span>JobTree Skill Lab · Caso ficticio</span><span id=\"source\">Sin origen conectado</span><button id=\"tourReplay\">↺ Repetir guía</button><button id=\"reset\">Reiniciar práctica</button></footer>\n</div><section id=\"winHome\" class=\"winHome\" aria-label=\"Escritorio del monitor\">\n <img class=\"wallpaper\" src=\"/world/predio/ventas/batan-bano.svg?v=6a97aed780e29fb0\" alt=\"Batán se cepilla los dientes\" style=\"object-fit:cover;pointer-events:none\">\n <div class=\"homeIcons\" aria-label=\"Accesos del escritorio\">\n  <button id=\"homeBI\" class=\"shortcut\"><span class=\"deskIco icoBI\" aria-hidden=\"true\"><i></i><i></i><i></i></span><b>Power BI</b></button>\n  <button id=\"homeFiles\" class=\"shortcut\"><span class=\"deskIco icoFolder\" aria-hidden=\"true\"></span><b>Explorador</b></button>\n </div>\n <div class=\"wallCaption\" aria-hidden=\"true\"><small>ARCHIVO DE PERSONAL · 02</small><strong>Batán, fuera de servicio.</strong><span>Volvemos en cinco. Si no, en diez.</span></div>\n</section>\n<section id=\"biSplash\" role=\"status\" aria-label=\"Iniciando Power BI Desktop\" hidden><span class=\"deskIco icoBI\" aria-hidden=\"true\"><i></i><i></i><i></i></span><strong>Power BI Desktop</strong><small>Iniciando ventana local…</small></section><section id=\"winFiles\" class=\"winFiles\" aria-label=\"Explorador de archivos\" hidden>\n <header><b>📁 Explorador de archivos</b><span></span><button id=\"filesMin\" aria-label=\"Minimizar explorador\">−</button><button id=\"filesClose\" aria-label=\"Cerrar explorador\">×</button></header>\n <div class=\"fileAddr\"><span>Este equipo</span><i>›</i><button id=\"filesUp\">Documentos de Aurora</button><i>›</i><span id=\"filesCurrent\">Despachos</span></div>\n <div class=\"fileLayout\"><aside>Acceso rápido<b>Documentos</b><small>Solo datos de práctica</small></aside><div id=\"fileRows\"></div></div>\n</section>\n<div id=\"startMenu\" class=\"startMenu\" hidden><strong>Puesto 02 · Aplicaciones</strong><button id=\"menuBI\">▥ Power BI</button><button id=\"menuFiles\">📁 Explorador</button></div>\n<nav class=\"taskbar\" aria-label=\"Barra de tareas\">\n <button id=\"toHome\" class=\"taskHome\" title=\"Mostrar escritorio\">Escritorio</button><div class=\"taskcenter\">\n <button id=\"toggleStart\" aria-label=\"Inicio del escritorio\" aria-expanded=\"false\"><span class=\"winIcon\" aria-hidden=\"true\"><i></i><i></i><i></i><i></i></span></button>\n <button id=\"taskFiles\" aria-label=\"Explorador en barra de tareas\"><span class=\"taskFolder\" aria-hidden=\"true\">📁</span></button>\n <button id=\"taskTeams\" aria-label=\"Teams en barra de tareas\"><span aria-hidden=\"true\">◧</span></button><button id=\"taskBI\" aria-label=\"Power BI en barra de tareas\"><span aria-hidden=\"true\">▥</span></button></div>\n <span class=\"localOS\">V15 local · 08:42</span><button id=\"deskSounds\" aria-label=\"Sonidos del monitor\">♪ Sonido</button><button id=\"soundTestOpen\" aria-label=\"Probar audio\" aria-expanded=\"false\">Probar audio</button><button id=\"worldLeave\">Salir del monitor</button>\n</nav>\n<section id=\"winLogin\" class=\"winLogin\" aria-label=\"Inicio de sesión local\">\n <button id=\"loginLeave\" class=\"loginLeave\">Salir del monitor</button>\n <div class=\"loginCard\">\n  <svg viewBox=\"0 0 96 96\" role=\"img\" aria-label=\"Rostro de Batán\"><circle cx=\"48\" cy=\"48\" r=\"48\" fill=\"#4d6b78\"/><path d=\"M12 96q2-30 36-30t36 30\" fill=\"#26334a\"/><path d=\"m24 56 1-37 19 13h9l18-13 1 37-10 12-14 7-16-8z\" fill=\"#202d41\"/><path d=\"M30 55 48 51l18 4-6 13-12 6-13-7z\" fill=\"#c99577\"/><path d=\"m31 45 13 4-11 2zm34 0-13 4 11 2z\" fill=\"#f3edca\"/><path d=\"M41 64q7 4 14 0\" stroke=\"#684339\" stroke-width=\"2\" fill=\"none\"/></svg>\n  <small>AURORA · PUESTO 02</small><h2>Batán</h2>\n  <button id=\"deskLogin\" class=\"loginPrimary\">Iniciar sesión</button>\n  <span>Sesión de práctica · sin contraseña</span>\n </div>\n</section><section id=\"soundTestPanel\" class=\"soundTestPanel\" aria-label=\"Prueba de sonido\" hidden>\n<header><strong>Prueba de sonido</strong><button id=\"soundTestClose\" aria-label=\"Cerrar prueba de audio\">×</button></header>\n<div><button data-sound=\"click\">Clic</button><button data-sound=\"double\">Doble clic</button><button data-sound=\"key\">Tecla</button><button data-sound=\"startup\">Encendido</button></div>\n<p id=\"soundTestStatus\" role=\"status\">Elegí un sonido para probar.</p>\n</section>";root.append(dom.content.cloneNode(true));

const $=id=>root.getElementById(id),Q=(s,p=root)=>p.querySelectorAll(s),node=(t,txt,cl)=>{const n=document.createElement(t);if(txt!==undefined)n.textContent=txt;if(cl)n.className=cl;return n;};
const raw=[
 ['R-491','Norte',49,450,19],['R-492','Centro',49,250,11],['R-493','Sur',49,120,15],
 ['R-501','Norte',50,450,17],['R-502','Centro',50,250,14],['R-503','Sur',50,120,9]
];
const labels=['Ruta','Zona','Semana','Entregas','Rechazos'];
const defs={
 count:{name:'Total rechazos',f:'Total rechazos = SUM(Entregas[Rechazos])'},
 total:{name:'Total entregas',f:'Total entregas = SUM(Entregas[Entregas])'},
 rate:{name:'% de rechazo',f:'% de rechazo = DIVIDE(SUM(Entregas[Rechazos]), SUM(Entregas[Entregas]))'}
};
let src='',chart='',axis='',metric='',draftFormula='',report=null,posted='',queryTab='pq',stepsView='origin',chosenPath=false,sqlMode='Importar',measureNames={},modePreview=false,series=raw;
const dl=$('dialog'),body=$('dlgBody'),foot=$('dlgFoot');
const back=$('backdrop');
let sectorBackToTeams=null;
Object.defineProperty(dl,'open',{get:()=>!back.hidden});
dl.showModal=()=>{back.hidden=false;dl.focus();};
dl.close=()=>{back.hidden=true;};
$('close').onclick=()=>dl.classList.contains('sectorDialog')&&sectorBackToTeams?sectorBackToTeams():dl.close();
$('leave').onclick=controls.leave;
let activeDrag='';
function dropField(value,where){
 const [k,v]=value.split(':');
 if(k==='axis'&&(where==='axis'||where==='visual')&&['Zona','Semana'].includes(v)){
  axis=v;if(!chart)chart=v==='Zona'?'bar':'line';
 }else if(k==='metric'&&(where==='metric'||where==='visual')&&measureNames[v])metric=v;
 else return false;
 advanceTour(value);render();return true;
}
function addField(label,key,type){
 const f=btn($('fields'),label,()=>dropField(key,type));f.draggable=true;f.dataset.field=key;f.title='Arrastrá al '+(type==='axis'?'Eje':'panel Valores')+' o hacé clic';
 f.addEventListener('dragstart',e=>{activeDrag=key;e.dataTransfer.setData('text/plain',key);e.dataTransfer.effectAllowed='copy';});
 f.addEventListener('dragend',()=>{activeDrag='';for(const z of Q('[data-drop]'))z.classList.remove('over');});
}
for(const z of Q('[data-drop]')){
 z.addEventListener('dragover',e=>{
  if(!activeDrag)return;if(z.dataset.drop!=='visual'&&!activeDrag.startsWith(z.dataset.drop+':'))return;
  e.preventDefault();e.dataTransfer.dropEffect='copy';z.classList.add('over');
 });
 z.addEventListener('dragleave',()=>z.classList.remove('over'));
 z.addEventListener('drop',e=>{if(!activeDrag)return;e.preventDefault();z.classList.remove('over');dropField(e.dataTransfer.getData('text/plain'),z.dataset.drop);activeDrag='';});
}

const fmt=(n)=>n.toLocaleString('es-AR'),pct=n=>(n*100).toLocaleString('es-AR',{minimumFractionDigits:1,maximumFractionDigits:1})+' %';
const sum=(r,i)=>r.reduce((a,v)=>a+Number(v[i]),0);
const rate=r=>sum(r,3)?sum(r,4)/sum(r,3):0;
const val=(r,k)=>k==='rate'?rate(r):sum(r,k==='total'?3:4);
const format=(n,k)=>k==='rate'?pct(n):fmt(n);
const rows=()=>series.filter(r=>($('period').value==='all'||r[2]===Number($('period').value))&&(zoneFilter==='all'||r[1]===zoneFilter));
const add=(par,t,txt,cl)=>{const el=node(t,txt,cl);par.append(el);return el;};
const btn=(par,t,fn,cls)=>{const b=add(par,'button',t,cls);b.type='button';b.onclick=fn;return b;};
const notice=(t)=>add(body,'p',t,'notice');
function live(text,error=false){let p=body.querySelector('[data-note]');if(!p){p=add(body,'p',undefined,'status-text');p.dataset.note='';p.setAttribute('role','status');}p.textContent=text;p.classList.toggle('err',error);}
function dialog(tag,title){dl.classList.remove("teamsDialog");
 $('dlgTag').textContent=tag;$('dlgTitle').textContent=title;body.replaceChildren();foot.replaceChildren();if(!dl.open)dl.showModal();
}
$('close').onclick=()=>dl.classList.contains('sectorDialog')&&sectorBackToTeams?sectorBackToTeams():dl.close();
function grid(parent,cols,rs){
 const w=add(parent,'div',undefined,'tableWrap'),t=add(w,'table'),h=add(add(t,'thead'),'tr');
 cols.forEach(x=>add(h,'th',x));const b=add(t,'tbody');rs.forEach(r=>{const tr=add(b,'tr');r.forEach(v=>add(tr,'td',String(v)));});
}
function input(parent,label,id,value,opts={}){
 const l=add(parent,'label',label);l.htmlFor=id;const f=add(l,'input');f.id=id;f.value=value;f.autocomplete='off';if(opts.readOnly)f.readOnly=true;if(opts.type)f.type=opts.type;f.spellcheck=false;return f;
}
function applyLoad(origin){src=origin;series=raw;dl.close();advanceTour('load');render('Conexión lista. Agregá una medida y elegí el gráfico.');}
function folder(){
 dialog('OBTENER DATOS · CARPETA','Seleccionar carpeta');
 const f=add(body,'div',undefined,'form'),fld=input(f,'Ruta de la carpeta demo','folderPath',chosenPath?'C:\\Aurora\\Despachos':'', {readOnly:true});
 notice('Explorador simulado. No lee carpetas reales ni pide permisos.');
 btn(body,'Examinar…',()=>explorer());
 if(chosenPath){add(body,'p','Contenido disponible','filesmeta');grid(body,['Nombre','Tipo','Estado'],[['Despachos_S49.csv','CSV','Listo'],['Despachos_S50.csv','CSV','Listo']]);}
 btn(foot,'Cancelar',()=>dl.close());btn(foot,'Aceptar',()=>{if(!fld.value){live('Primero elegí una carpeta con Examinar…',true);return;}folderPreview();},'dark');
}
function explorer(){
 dialog('EXPLORADOR DE ARCHIVOS · SIMULACIÓN','Seleccionar carpeta de origen');
 add(body,'p','Este equipo › Documentos › Aurora','filesmeta');
 btn(body,'📁 Despachos · 2 archivos CSV',()=>{chosenPath=true;folder();},'listrow');
 btn(foot,'Atrás',folder);
}
function connectSQL(){
 dialog('OBTENER DATOS · CONECTOR','Base de datos de SQL Server');
 const form=add(body,'div',undefined,'form'),server=input(form,'Servidor','server','sql.aurora.test,1433'),db=input(form,'Base de datos (opcional)','db','AuroraDemo');
 const radios=add(form,'div',undefined,'radios');for(const k of ['Importar','DirectQuery']){
  const l=add(radios,'label'),i=add(l,'input');i.type='radio';i.name='sqlMode';i.value=k;i.checked=k===sqlMode;i.onchange=()=>sqlMode=k;add(l,'span',k);
 }
 notice('En SQL Server el campo pide el servidor, no una URL web. Esta práctica solo admite el host ficticio de Aurora.');
 btn(foot,'Cancelar',()=>dl.close());btn(foot,'Aceptar',()=>{
  if(!/^sql\.aurora\.test(,1433)?$/i.test(server.value.trim())||db.value.trim()&&!/^AuroraDemo$/i.test(db.value.trim())){live('Usá sql.aurora.test,1433 y la base AuroraDemo. No se hace una conexión real.',true);return;}
  auth();
 },'dark');
}
function auth(){
 dialog('SQL SERVER · SELECCIÓN DE AUTENTICACIÓN','Credenciales');
 notice('MODO DEMO · No pegues un usuario ni contraseña reales. Los campos no admiten escritura.');
 const form=add(body,'div',undefined,'form'),tabs=add(form,'div',undefined,'tabs');
 const names=['Windows','Base de datos','Cuenta organizativa'];let selected='Base de datos';const slot=add(form,'div');
 const fields=()=>{
  slot.replaceChildren();for(const b of tabs.children)b.setAttribute('aria-pressed',String(b.textContent===selected));
  if(selected==='Base de datos'){input(slot,'Usuario de muestra','usr','analista.demo',{readOnly:true});input(slot,'Contraseña de muestra','pw','demo-ficticia',{readOnly:true,type:'password'});}
  else add(slot,'p','Modo ilustrativo. Elegí Base de datos para continuar la conexión de práctica.','authstate');
 };
 for(const name of names)btn(tabs,name,()=>{selected=name;fields();});
 fields();add(body,'p','Nivel: sql.aurora.test · Modo '+sqlMode,'filesmeta');
 btn(foot,'Atrás',connectSQL);btn(foot,'Conectar (simulado)',()=>{if(selected!=='Base de datos'){live('Elegí Base de datos para usar los datos de prueba.',true);return;}navigatorSQL();},'dark');
}
function query(){
 dialog('HERRAMIENTAS DE CONSULTA · MISMA FUENTE','Consultar datos');
 const tabs=add(body,'div',undefined,'tabs');
 for(const [k,title] of [['pq','Power Query'],['sql','SQL'],['xls','Excel']]){
  const b=btn(tabs,title,()=>{queryTab=k;query();});b.setAttribute('aria-pressed',String(k===queryTab));
 }
 add(body,'p',src?'Origen: '+src+' · Datos ficticios':'Vista previa de la muestra; todavía no está en tu informe.','filesmeta');
 if(queryTab==='pq'){
  const wrap=add(body,'div',undefined,'querygrid'),queries=add(wrap,'aside',undefined,'queryNav'),pane=add(wrap,'div'),aside=add(wrap,'aside');
add(queries,'span','CONSULTAS','micro');const selected=add(queries,'div','▤ Entregas','querySelection');selected.setAttribute('aria-current','true');
  add(aside,'span','PASOS APLICADOS','micro');
  for(const [k,n] of [['origin','Origen'],['typed','Tipo cambiado'],['filtered','Filtrar zona Sur']]){
   const b=btn(aside,n,()=>{stepsView=k;query();});b.setAttribute('aria-pressed',String(k===stepsView));
  }
  const p=stepsView==='origin'?raw.map(r=>r.map(String)):stepsView==='filtered'?raw.filter(r=>r[1]==='Sur'):raw;
  add(pane,'p',stepsView==='origin'?'Origen · ABC texto':stepsView==='typed'?'Tipo cambiado · 123 en cantidades':'Filtro de vista previa · Sur','micro');
  const mCode={origin:'= OrigenDemo',typed:'= Table.TransformColumnTypes(Origen, {{"Entregas", Int64.Type}, {"Rechazos", Int64.Type}})',filtered:'= Table.SelectRows(TipoCambiado, each [Zona] = "Sur")'};
add(pane,'code','ƒx  '+mCode[stepsView],'queryFormula');grid(pane,labels,p);add(pane,'p',p.length+' filas en la vista previa. El filtro del ejemplo no cambia el informe.','quiet small');
  btn(foot,'Cargar muestra completa',()=>load(src||'Consulta · Muestra Aurora'),'dark');
 }
 if(queryTab==='sql'){
  const area=add(body,'textarea',undefined,'mono');area.rows=3;area.setAttribute('aria-label','Consulta SQL');
  area.value='SELECT Zona, SUM(Entregas), SUM(Rechazos) FROM Entregas GROUP BY Zona';
  const c=add(body,'div',undefined,'chips');
  btn(c,'Pegar SELECT por zona',()=>area.value='SELECT Zona, SUM(Entregas), SUM(Rechazos) FROM Entregas GROUP BY Zona');
  btn(c,'Pegar detalle del Sur',()=>area.value="SELECT * FROM Entregas WHERE Zona = 'Sur'");
  const res=add(body,'div');
  btn(c,'Ejecutar SQL',()=>{
   res.replaceChildren();const q=area.value.trim().replace(/;$/,'').replace(/\s+/g,' ');
   if(/^SELECT\s+\*\s+FROM\s+(?:dbo\.)?Entregas(?:\s+WHERE\s+Zona\s*=\s*'(Norte|Sur|Centro)')?$/i.test(q)){
    const zone=q.match(/'([^']+)'/)?.[1];grid(res,labels,raw.filter(r=>!zone||r[1].toLowerCase()===zone.toLowerCase()));
   }else if(/^SELECT\s+Zona\s*,\s*SUM\(Entregas\)\s*,\s*SUM\(Rechazos\)\s+FROM\s+(?:dbo\.)?Entregas\s+GROUP\s+BY\s+Zona$/i.test(q)){
    grid(res,['Zona','Entregas','Rechazos'],groups(raw,'Zona','count').map(g=>[g.name,sum(g.rs,3),sum(g.rs,4)]));
   }else add(res,'p','Simulador de solo lectura. Probá uno de los dos SELECT de ejemplo.','notice');
  },'dark');
  add(body,'p','Motor didáctico local: SELECT de detalle o sumas agrupadas. No se conecta a una base real.','quiet small');
 }
 if(queryTab==='xls'){
  grid(body,['A · Ruta','B · Zona','C · Semana','D · Entregas','E · Rechazos'],raw);
  const f=add(body,'div',undefined,'form'),i=input(f,'Barra de fórmulas (F1)','excelFormula','=SUMA(E2:E7)/SUMA(D2:D7)');
  const res=add(body,'p',undefined,'status-text');res.setAttribute('role','status');
  btn(body,'Calcular',()=>{const q=i.value.toUpperCase().replace(/\s/g,'');res.textContent=/^=SUMA?\(E2:E7\)\/SUMA?\(D2:D7\)$/.test(q)?'Tasa global: '+pct(rate(raw)):/^=SUMA?\(E2:E7\)$/.test(q)?'Total rechazos: '+sum(raw,4):'Usá SUMA(E2:E7) o dividí esa suma por SUMA(D2:D7).';},'dark');
 }
 btn(foot,'Volver al informe',()=>dl.close());
}
function canon(f){return f.toUpperCase().replace(/\s+/g,'').replace(/;/g,',').replace(/'ENTREGAS'/g,'ENTREGAS');}
function dax(){
 dialog('MODELADO · DAX','Nueva medida');
 const a=add(body,'textarea',undefined,'mono');a.rows=3;a.setAttribute('aria-label','Fórmula DAX');a.value=draftFormula;
 const paste=add(body,'div',undefined,'chips');for(const d of Object.values(defs))btn(paste,'Pegar '+d.name,()=>{a.value=d.f;draftFormula=a.value;a.focus();});
 add(body,'p','1. Pegá la fórmula en el cuadro superior. 2. Confirmá con ✓ Aplicar medida. 3. Usá la medida nueva en Valores.','quiet small');
 btn(foot,'✓ Aplicar medida',()=>{
  draftFormula=a.value;if(!src){live('Primero conectá los datos de entregas.',true);return;}
  const [name,...rhs]=a.value.split('='),key=Object.keys(defs).find(k=>canon(defs[k].f.split('=')[1])===canon(rhs.join('=')));
  if(!key||!name.trim()||name.trim().length>48){live('Usá un nombre y una de las tres expresiones compatibles. Compará SUM con DIVIDE.',true);return;}
  measureNames[key]=name.trim();dl.close();advanceTour('formula:'+key);render(key==='rate'?'La medida divide rechazos por entregas en cada contexto.':'Esta medida cuenta volumen; todavía no compara proporciones.');
 },'dark');
}
function groups(r,by,k){
 const idx=by==='Semana'?2:1,m=new Map();for(const v of r){const id=v[idx];if(!m.has(id))m.set(id,[]);m.get(id).push(v);}
 const a=[...m].map(([n,rs])=>({name:by==='Semana'?'S'+n:n,rs,value:val(rs,k),raw:n}));
 return by==='Semana'?a.sort((x,y)=>x.raw-y.raw):a.sort((x,y)=>y.value-x.value);
}
function chartTiles(target,a,k,kind){
 const div=add(target,'div',undefined,kind==='pie'?'pieTiles':'columnTiles');
 div.setAttribute('role','group');div.setAttribute('aria-label',kind==='pie'?'Comparación en tortas':'Comparación en columnas');
 const max=Math.max(.001,...a.map(g=>g.value)),total=a.reduce((acc,g)=>acc+g.value,0);
 for(const g of a){
  const tile=add(div,'div',undefined,'dataTile');const label=format(g.value,k);tile.setAttribute('aria-label',g.name+' '+label);
  const n=k==='rate'?g.value:total?g.value/total:0;
  if(kind==='pie'){
   const disk=add(tile,'div',undefined,'rateDisk');disk.style.setProperty('--share',(Math.max(0,Math.min(1,n))*100)+'%');
   disk.setAttribute('aria-hidden','true');add(disk,'strong',label);
  }else{
   add(tile,'strong',label);const paint=add(tile,'div',undefined,'columnSlot');const bar=add(paint,'i');bar.style.height=(100*g.value/max)+'%';
  }
  add(tile,'b',g.name);
 }
 if(kind==='pie')add(target,'p',k==='rate'?'Cada torta usa el total de entregas de su propia zona: morado = rechazadas. Las tasas no se suman.':'Cada torta muestra el peso de esa categoría en el total. El centro muestra la cantidad.','chart-note');
}

function renderPlot(target,r,by,k,kind){
 target.replaceChildren();
 const a=groups(r,by,k);
 add(target,'span',(measureNames[k]||defs[k].name)+' por '+(by==='Semana'?'semana':'zona').toLowerCase(),'chart-head');
 if(kind==='column'||kind==='pie')chartTiles(target,a,k,kind);else if(kind==='table')grid(target,[by,'Entregas','Rechazos','Valor'],a.map(g=>[g.name,fmt(sum(g.rs,3)),fmt(sum(g.rs,4)),format(g.value,k)]));
 else if(kind==='line'){
  const mk=(tag,attrs)=>{const n=document.createElementNS('http://www.w3.org/2000/svg',tag);for(const [p,q] of Object.entries(attrs))n.setAttribute(p,q);return n;};
  const s=mk('svg',{viewBox:'0 0 500 153',class:'graph',role:'img','aria-label':a.map(g=>g.name+' '+format(g.value,k)).join(', ')});
  const top=Math.max(...a.map(g=>g.value),.01),pts=a.map((g,i)=>[a.length===1?250:54+i*390/(a.length-1),121-g.value/top*84,g]);
  for(const y of [40,80,120])s.append(mk('line',{x1:25,x2:475,y1:y,y2:y,stroke:'#dfeade'}));
  s.append(mk('polyline',{points:pts.map(p=>p[0]+','+p[1]).join(' '),fill:'none',stroke:'#48836e','stroke-width':4}));
  for(const [x,y,g] of pts){s.append(mk('circle',{cx:x,cy:y,r:5,fill:'#397766'}));const t=mk('text',{x,y:y-10,'text-anchor':'middle',fill:'#315d4c','font-size':12});t.textContent=format(g.value,k);s.append(t);const l=mk('text',{x,y:144,'text-anchor':'middle',fill:'#315d4c','font-size':12});l.textContent=g.name;s.append(l);}
  target.append(s);
 }else{
  const top=Math.max(...a.map(g=>g.value),.001);
  for(const g of a){const bar=add(target,'div',undefined,'barrow');add(bar,'span',g.name);const track=add(bar,'div',undefined,'barrail');const f=add(track,'i');f.style.width=(g.value/top*100)+'%';add(bar,'strong',format(g.value,k));}
 }
 add(target,'p',k==='rate'?'Tasa ponderada = rechazos ÷ entregas. No es un promedio de porcentajes.':'La escala representa cantidades, no riesgo relativo.','chart-note');
}
function render(msg){
 paintCanvas();const r=rows();$('source').textContent=src||'Sin origen conectado';
 $('kpis').replaceChildren();
 for(const [label,value] of [['Entregas',src?fmt(sum(r,3)):'—'],['Rechazos',src?fmt(sum(r,4)):'—'],['Tasa global',src&&measureNames.rate?pct(rate(r)):'—']]){
  const e=add($('kpis'),'div',undefined,'kpi');add(e,'small',label);add(e,'b',value);
 }
 $('fields').replaceChildren();if(src){addField('↕ Zona','axis:Zona','axis');addField('↕ Semana','axis:Semana','axis');for(const [k,name] of Object.entries(measureNames))addField('ƒx '+name,'metric:'+k,'metric');}else add($('fields'),'span','Sin conexión');
 const m=$('metric');m.replaceChildren(new Option('Elegí una medida',''));
 for(const [k,n] of Object.entries(measureNames))m.append(new Option(n,k));m.value=metric;
 $('axis').value=axis;for(const b of Q('[data-chart]'))b.setAttribute('aria-pressed',String(b.dataset.chart===chart));
 const vis=Boolean(src&&axis&&metric&&chart);
 $('empty').hidden=vis;$('chart').hidden=!vis;if(vis)renderPlot($('chart'),r,axis,metric,chart);
 paintTour();
 const checks=[['Fuente de datos',!!src],['Tasa de rechazo',metric==='rate'],['Comparación por zona',!!chart&&axis==='Zona'],['Informe publicado (simulado)',!!report],['Aviso en Teams (simulado)',!!posted]];
 $('checks').replaceChildren();checks.forEach(([n,ok])=>{const l=add($('checks'),'li');l.dataset.done=ok;add(l,'b',ok?'✓':'○');add(l,'span',n);});
 const total=checks.filter(x=>x[1]).length;$('closeness').textContent=(total<2?'Lejos':total===5?'Cumplido':'Cerca')+' · '+total+' de 5';$('progress').style.width=total*20+'%';$('progress').style.background=total===5?'#347a58':total>1?'#ac802e':'#a05c42';
 $('feedback').textContent=msg||(posted?'Batán recibió el informe.':!src?'Primero conectá una carpeta o un servidor de muestra.':!metric?'Creá una medida DAX. Batán quiere comparar porcentajes.':metric!=='rate'?'Ves cantidades. Compará cada zona contra sus propias entregas.':!axis||!chart||axis!=='Zona'?'Elegí Zona en el eje. El tipo de gráfico lo decidís vos.':!report?'El gráfico responde al pedido. Publicalo y compartí la conclusión.':'El informe local está listo para comunicarlo.');
}
const formats={bar:'Barras',column:'Columnas',line:'Línea',pie:'Torta',table:'Tabla'};
let commentDraft='';
function scopeFor(period){return raw.filter(r=>period==='all'||r[2]===Number(period));}
function linkReport(){return location.href.split('#')[0]+'#informe=aurora-rechazos-v1:'+report.period+':'+report.format;}
function publish(){
 if(!src||metric!=='rate'||axis!=='Zona'||!formats[chart]){
  const fix=!src?'Cargá una fuente de datos.':metric!=='rate'?'En Valores, elegí la medida % de rechazo.':axis!=='Zona'?'En el Eje, elegí Zona para comparar Norte, Centro y Sur.':'Elegí cómo querés mostrar la comparación.';
  render(fix);return;
 }
 report={period:$('period').value,format:chart};commentDraft=posted='';$('teamDot').textContent='•';
 render('Informe publicado. Ya podés mandarlo al canal de Batán.');
 dialog('PUBLICACIÓN · SIMULADA','Informe listo para compartir');
 add(body,'p','Publicaste '+formats[report.format].toLowerCase()+'. El enlace abre esa versión en modo lectura local.');
 if(zoneFilter!=='all')add(body,'p','La segmentación por zona es de exploración: el informe publicado conserva la comparación completa.','notice');
 const f=add(body,'div',undefined,'form');input(f,'Enlace local del informe','reportLink',linkReport(),{readOnly:true});
 btn(foot,'Abrir Teams',()=>roomSelect('matinal'),'dark');
}
function showReport(period,kind='bar'){
 dialog('INFORME PUBLICADO · LECTURA LOCAL','Rechazos de entrega');
 add(body,'p','Vista publicada: '+formats[kind],'filesmeta');
 renderPlot(add(body,'div'),scopeFor(period),'Zona','rate',kind);
 btn(foot,'Volver',()=>dl.close());
}

$('folder').onclick=folder;$('sql').onclick=connectSQL;$('query').onclick=query;$('newDax').onclick=dax;$('sample').onclick=folder;$('publish').onclick=publish;$('teams').onclick=teams;
for(const b of Q('[data-chart]'))b.onclick=()=>{chart=b.dataset.chart;if(!axis)axis='Zona';render();};
$('axis').onchange=e=>{axis=e.target.value;advanceTour('axis:'+axis);render();};$('metric').onchange=e=>{metric=e.target.value;advanceTour('metric:'+metric);render();};$('period').onchange=()=>render();
$('reset').onclick=()=>{src=chart=axis=metric=draftFormula=posted='';measureNames={};report=null;commentDraft='';chosenPath=false;stepsView='origin';$('teamDot').textContent='';$('period').value='all';zoneFilter='all';render();};
const tourBar=$('tourBar'), tourText=$('tourText'), tourNum=$('tourNum'), tourAction=$('tourAction');
const tourKey='jobtree-bi-guide-v6';
let tourStage=-1,tourStarted=false;
const steps=[
 ['Cargá la carpeta de práctica','Es el origen de los datos.','Cargar datos de muestra'],
 ['Arrastrá Zona → Eje','Tomá Zona desde Campos y soltala en Eje. También podés hacer clic en Zona.',''],
 ['Creá la medida DAX','Abrí Nueva medida, pegá “% de rechazo” y confirmá con ✓.','Abrir Nueva medida'],
 ['Arrastrá % de rechazo → Valores','Buscá la medida ƒx en Campos. Soltala en Valores o hacé clic en ella.',''],
 ['Ya armaste el gráfico','La zona ordena las barras. La medida compara rechazos sobre entregas.','Ir al encargo de Batán']
];
function paintTour(){
 const g=steps[tourStage];tourBar.hidden=!g;
 for(const e of root.querySelectorAll('.tourTarget'))e.classList.remove('tourTarget');
 if(!g)return;
 tourNum.textContent=tourStage===4?'✓ LISTO':'GUÍA · '+(tourStage+1)+'/4';
 if(tourText.firstElementChild.textContent!==g[0])tourText.firstElementChild.textContent=g[0];
 if(tourText.lastElementChild.textContent!==g[1])tourText.lastElementChild.textContent=g[1];
 tourAction.hidden=!g[2];tourAction.textContent=g[2];
 const marked=[['#folder','#sample'],['[data-field="axis:Zona"]','[data-drop="axis"]'],['#newDax'],['[data-field="metric:rate"]','[data-drop="metric"]'],[]][tourStage];
 for(const selector of marked)root.querySelector(selector)?.classList.add('tourTarget');
}
function startTour(){tourStarted=true;tourStage=0;paintTour();}
function endTour(){
 tourStage=-1;paintTour();
 try{localStorage.setItem(tourKey,'done');}catch{}
}
function advanceTour(event){
 const needed=['load','axis:Zona','formula:rate','metric:rate'];
 if(event===needed[tourStage]){tourStage++;paintTour();}
}
$('tourSkip').onclick=endTour;
$('tourReplay').onclick=startTour;
tourAction.onclick=()=>{
 if(tourStage===0)load('Carpeta demo · Despachos');
 else if(tourStage===2)dax();
 else if(tourStage===4){endTour();$('publish').focus({preventScroll:true});}
};
function focusGuide(){
 if(!tourStarted&&!linked){
  let completed=false;try{completed=localStorage.getItem(tourKey)==='done';}catch{}
  tourStarted=true;if(!completed)startTour();
 }
 if(!tourBar.hidden&&!tourAction.hidden)tourAction.focus({preventScroll:true});
 else $('leave').focus({preventScroll:true});
}
const desk=$('deskApp'),home=$('winHome'),files=$('winFiles'),start=$('startMenu');
let appMode='desktop',fileLevel='Despachos',biRun=false;
function menu(show){start.hidden=!show;$('toggleStart').setAttribute('aria-expanded',String(show));}
function deskMode(mode,{focus=true}={}){
 appMode=mode;desk.hidden=mode!=='bi';home.hidden=false;files.hidden=mode!=='files';menu(false);
 $('taskBI').classList.toggle('taskActive',mode==='bi');
 $('taskBI').classList.toggle('taskOpen',biRun);
 $('taskFiles').classList.toggle('taskActive',mode==='files');
 if(focus){
  if(mode==='bi')focusGuide();
  else if(mode==='files')$('filesUp').focus({preventScroll:true});
  else $('homeBI').focus({preventScroll:true});
 }
}
let startup=0,splashTimer=null;
function cancelStartup(){if(splashTimer){clearTimeout(splashTimer);splashTimer=null;}$('biSplash').hidden=true;}
function openBI(immediate=false){
 if(immediate===true||startup){cancelStartup();biRun=true;deskMode('bi');return;}
 if(splashTimer)return;
 deskMode('desktop',{focus:false});$('biSplash').hidden=false;
 splashTimer=setTimeout(()=>{startup=1;openBI(true);},500);
}
function openFiles(){cancelStartup();drawFiles();deskMode('files');}
function closeBI(){dl.close();biRun=false;deskMode('desktop');}
function minimizeBI(){dl.close();deskMode('desktop');}
function drawFiles(){
 const l=$('fileRows');l.replaceChildren();$('filesCurrent').textContent=fileLevel;
 if(fileLevel==='Documentos'){
  btn(l,'📁 Despachos',()=>{fileLevel='Despachos';drawFiles();},'fileRow');return;
 }
 for(const n of ['Despachos_S49.csv','Despachos_S50.csv'])add(l,'div',n,'fileRow');
 btn(l,'Usar carpeta en Power BI',()=>{openBI(true);chosenPath=true;folderPreview();},'dark fileUse');
}
$('filesUp').onclick=()=>{fileLevel='Documentos';drawFiles();};
$('homeBI').onclick=$('menuBI').onclick=openBI;
$('homeFiles').onclick=$('menuFiles').onclick=openFiles;
$('taskBI').onclick=()=>appMode==='bi'?minimizeBI():openBI();
$('taskFiles').onclick=()=>appMode==='files'?deskMode('desktop'):openFiles();
$('toHome').onclick=()=>{dl.close();deskMode('desktop');};
$('toggleStart').onclick=()=>menu(start.hidden);
$('filesMin').onclick=()=>deskMode('desktop');
$('filesClose').onclick=()=>{fileLevel='Despachos';deskMode('desktop');};
$('appMax').onclick=()=>{const maximized=desk.classList.toggle('isMax');$('appMax').textContent=maximized?'❐':'□';$('appMax').setAttribute('aria-label',maximized?'Restaurar ventana de Power BI':'Maximizar Power BI');};
$('appMin').onclick=minimizeBI;$('appClose').onclick=closeBI;
$('worldLeave').onclick=()=>{cancelStartup();soundTest(false);controls.leave();};
let loggedIn=false;
const loginScreen=$('winLogin');
$('deskLogin').onclick=()=>{
 if(loggedIn)return;
 flick('startup');
 loggedIn=true;loginScreen.hidden=true;
 focusWorld();
};
$('loginLeave').onclick=()=>controls.leave();
function focusWorld(){
 if(!loggedIn){$('deskLogin').focus({preventScroll:true});return;}

 if(linked&&!report){biRun=true;deskMode('bi',{focus:false});if(!dl.open)showReport(linked[1],linked[2]||'bar');return;}
 deskMode(appMode);
}
function escapeShell(){
 if(!loggedIn)return false;
 if(!$('soundTestPanel').hidden){soundTest(false,true);return true;}
 if(splashTimer){cancelStartup();return true;}
 if(dl.open){if(dl.classList.contains('sectorDialog')&&sectorBackToTeams)sectorBackToTeams();else dl.close();return true;}
 if(!start.hidden){menu(false);return true;}
 if(appMode!=='desktop'){deskMode('desktop');return true;}
 return false;
}

$('taskTeams').onclick=()=>{openBI(true);teams();};
let zoneFilter='all';
function setZone(z){zoneFilter=z;render();}
for(const button of root.querySelectorAll('[data-zone]'))button.onclick=()=>setZone(button.dataset.zone);
function paintCanvas(){
 $('appTitle').textContent=(src?'Despachos':'Sin título')+' - Power BI Desktop';
 $('deskApp').dataset.view=!src?'empty':axis&&metric&&chart?'report':'loaded';
 $('reportTitle').hidden=!src;$('slicer').hidden=!src;
 $('sample').hidden=!!src;$('emptyLead').textContent=src?'Creá un objeto visual con tus datos':'Agregá datos al informe';
 $('emptyHint').textContent=src?'Arrastrá Zona a Eje y una medida a Valores.':'Conectá una carpeta o un servidor de muestra.';
 for(const b of root.querySelectorAll('[data-zone]'))b.setAttribute('aria-pressed',String(b.dataset.zone===zoneFilter));
}
function load(origin){
 dialog('IMPORTACIÓN · MUESTRA LOCAL','Cargando datos');
 add(body,'p','Entregas · Leyendo 6 filas de muestra','filesmeta');
 const progress=add(body,'progress');progress.setAttribute('aria-label','Progreso de importación');
 btn(foot,'Cancelar carga',()=>dl.close());
 setTimeout(()=>{if(dl.open&&$('dlgTitle').textContent==='Cargando datos')applyLoad(origin);},540);
}
function navigatorPanel(caption,items,preview,transform,finish,backwards){
 dialog('OBTENER DATOS','Navegador');
 const shell=add(body,'div',undefined,'navigatorGrid'),files=add(shell,'aside',undefined,'navSources'),pane=add(shell,'div');
 add(files,'strong',caption);
 const q=btn(files,'▦ Entregas',()=>q.setAttribute('aria-pressed','true'),'navSelected');q.setAttribute('aria-pressed','true');
 for(const n of items)add(files,'small',n);
 add(pane,'strong','Vista previa · Entregas');grid(pane,labels,preview);
 if(backwards)btn(foot,'Atrás',backwards);
 btn(foot,'Transformar datos',transform);
 btn(foot,'Cargar',finish,'dark');btn(foot,'Cancelar',()=>dl.close());
}
function folderPreview(){
 navigatorPanel('📁 Despachos',['Despachos_S49.csv','Despachos_S50.csv'],raw,
  ()=>{src='Carpeta · 2 CSV';stepsView='typed';queryTab='pq';query();render();},
  ()=>load('Carpeta · 2 CSV'),folder);
}
function navigatorSQL(){
 navigatorPanel('▦ AuroraDemo',['dbo.Entregas · 6 filas'],raw,
  ()=>{src='SQL Server simulado · '+sqlMode;stepsView='typed';queryTab='pq';query();render();},
  ()=>load('SQL Server simulado · '+sqlMode),auth);
}
const teamRooms={
 batan:{team:'Chat privado',name:'Batán',avatar:'BA',initial:[
  {who:'Batán',time:'08:06',text:'Buen día. Este es mi chat, no el canal del equipo.'},
  {who:'Batán',time:'08:07',text:'Si no contesto al toque, estoy buscando la segunda taza de café. La primera ya se perdió.'}
 ]},
 matinal:{team:'Operaciones comerciales',name:'matinal-ventas',avatar:'OC',initial:[
  {who:'Lucía',time:'08:12',text:'Ya dejé la hoja de ruta de la mesa Sur. Hoy prueben el acceso nuevo, por favor.'},
  {who:'Batán',time:'08:16',text:'Dejen el informe de rechazos acá para que lo vea el equipo.'}
 ]},
 despacho:{team:'Logística',name:'despacho',avatar:'LG',initial:[
  {who:'Valeria',time:'07:52',text:'El lote 72 quedó en retención. El 27 sigue habilitado para el camión 04.',doc:'dock'},
  {who:'Tomás',time:'08:03',text:'Recibido. No voy a sumar la caja retenida al despacho.'}
 ]},
 posventa:{team:'Atención al cliente',name:'reclamos',avatar:'AC',initial:[
  {who:'Inés',time:'08:18',text:'Derivación recibida. No marquemos resuelto hasta que se emita la nota de crédito.',doc:'cxc'},
  {who:'Paula',time:'08:20',text:'Le confirmé al cliente que sigue en revisión, no que ya está resuelto.'}
 ]},
 finanzas:{team:'Finanzas',name:'conciliación',avatar:'FI',initial:[
  {who:'Nadia',time:'08:22',text:'Luna Norte quedó conciliada. Tenemos otro abono sin referencia para revisar.',doc:'cash'},
  {who:'Inés',time:'08:24',text:'No lo imputen a esa cuenta sin respaldo.'}
 ]}
};
const sectorDocs={
 dock:{title:'Despacho · Camión 04',owner:'Logística · Valeria',columns:['Lote','Decisión','Ubicación'],rows:[['27','Habilitado','Camión 04'],['72','Retenido','Zona de retención']],note:'El lote 72 no integra el despacho. Escenario de práctica.'},
 cxc:{title:'Posventa · Reclamo CXC-231',owner:'Atención al cliente · Inés',columns:['Evidencia','Cantidad','Estado'],rows:[['Remito','10 cajas','Firmado'],['Factura','12 cajas','En revisión'],['Nota de crédito','—','No emitida']],note:'El ticket sigue abierto; la derivación no equivale a resolución.'},
 cash:{title:'Finanzas · Conciliación LN-18',owner:'Finanzas · Nadia',columns:['Movimiento','Importe','Estado'],rows:[['TR-116','$84.000','Aplicada'],['TR-117','$12.000','Sin imputar'],['Saldo de Luna Norte','$0','Conciliado']],note:'El abono sin referencia no modifica la cuenta de Luna Norte.'}
};
const roomKeys=Object.keys(teamRooms),teamStore='jobtree-teams-v11';
let activeRoom='matinal',teamTab='history',teamMode='teams',teamDrafts={},teamHist={};
try{const saved=JSON.parse(sessionStorage.getItem(teamStore)||'{}');for(const k of roomKeys)if(Array.isArray(saved[k]))teamHist[k]=saved[k].slice(-60);}catch{}
function keepTeam(){try{sessionStorage.setItem(teamStore,JSON.stringify(teamHist));}catch{}}
function timeStamp(){return new Date().toLocaleTimeString('es-AR',{hour:'2-digit',minute:'2-digit'});}
function addTeamMessage(room,x){(teamHist[room]??=[]).push(x);teamHist[room]=teamHist[room].slice(-60);}
function batanLocalReply(text,count){
 const t=text.toLowerCase();
 if(/baño|cepillo|batman|batan|batán/.test(t))return 'Ese fondo de pantalla es información clasificada. Y no, no voy a cambiarlo.';
 if(/gr[aá]fico|informe|rechazo/.test(t))return 'Eso lo podemos revisar en la matinal. Si ya tenés el informe, mandalo al canal.';
 if(/caf[eé]|mate/.test(t))return 'Si encontrás mi taza, te debo un café. Si está en Despacho, no la cargues al camión.';
 if(/^\s*(hola|buen)/.test(t))return 'Buenas. ¿Cómo va el turno?';
 return ['Te leo. Mientras tanto, que nadie me toque la taza.','Dale. Lo hablamos después de la matinal.','Anotado. Por las dudas, no me lo mandes por fax.'][count%3];
}
function roomSelect(k){activeRoom=k;teamMode=k==='batan'?'chat':'teams';teamTab='history';teams();}
const sectorDash={
 dock:{period:'18 dic · turno mañana',status:'Lote 72 retenido',unit:'lotes',kpis:[['Lotes verificados','13','Total del turno'],['Autorizados','9','69,2 % de los verificados'],['En espera','2','Pendientes de control'],['Retenidos','2','No sumar al despacho']],trend:'Lotes por franja de control',bars:[['06 h',3,0,1],['07 h',2,1,0],['08 h',2,1,0],['09 h',2,0,1]],series:['Autorizados','Retenidos','En espera'],center:'13',detail:'Control de lotes 27 y 72'},
 cxc:{period:'Últimas 4 semanas · 18 dic',status:'CXC-231 abierto',unit:'casos',kpis:[['Casos ingresados','24','Últimas 4 semanas'],['Resueltos','12','50 % de los ingresados'],['En revisión','8','Incluye CXC-231'],['Sin soporte','4','Sin resolución registrada']],trend:'Casos por semana de ingreso',bars:[['Sem 1',2,2,1],['Sem 2',3,2,1],['Sem 3',3,1,1],['Sem 4',4,3,1]],series:['Resueltos','En revisión','Sin soporte'],center:'24',detail:'Evidencia del reclamo CXC-231'},
 cash:{period:'18 dic · corte 08:24',status:'TR-117 sin imputar',unit:'miles de $',kpis:[['Extracto revisado','$96.000','Dos abonos'],['Abono aplicado','$84.000','Identificado con Luna Norte'],['Sin imputar','$12.000','Sin referencia verificada'],['Saldo Luna Norte','$0','Cuenta conciliada']],trend:'Abonos del extracto · miles de $',bars:[['TR-116',84,0],['TR-117',0,12]],series:['Aplicado','Sin imputar'],center:'$96 mil',detail:'Evidencia de la conciliación LN-18'}
};
const sectorColors=['#079e8e','#e07552','#e5b733'];
function sectorSvg(tag,attrs,parent){const e=document.createElementNS('http://www.w3.org/2000/svg',tag);for(const [k,v] of Object.entries(attrs))e.setAttribute(k,v);parent.append(e);return e;}
function sectorLeg(parent,label,i,n){
 const el=add(parent,'span',undefined,'sectorLeg'),sw=add(el,'i');sw.style.backgroundColor=sectorColors[i];add(el,'span',label);if(n!=null)add(el,'b',n);return el;
}
function sectorCharts(parent,data){
 const {bars,series,center,unit}=data;
 const totals=series.map((_,i)=>bars.reduce((a,b)=>a+b[i+1],0)),total=totals.reduce((a,b)=>a+b,0);
 const plot=add(parent,'article',undefined,'sPanel'),mix=add(parent,'article',undefined,'sPanel');
 add(plot,'h3',data.trend);
 const svg=sectorSvg('svg',{viewBox:'0 0 440 130',role:'img','aria-label':bars.map(([n,...v])=>n+' '+v.map((a,i)=>series[i]+': '+a).join(', ')).join('. ')},plot);
 const textAt=(x,y,v,anchor='middle')=>sectorSvg('text',{x,y,'text-anchor':anchor},svg).textContent=v;
 const greatest=Math.max(...bars.map(row=>row.slice(1).reduce((a,b)=>a+b,0)));
 const top=Math.ceil(greatest/(greatest>20?20:2))*(greatest>20?20:2),spread=382/bars.length;
 for(let i=0;i<=4;i++){const y=100-20*i;sectorSvg('line',{x1:31,x2:425,y1:y,y2:y,stroke:'#dfe7e9'},svg);if(Number.isInteger(i*top/4))textAt(26,y+3,i*top/4,'end');}
 bars.forEach(([label,...values],i)=>{
  const x=34+spread*(i+.5),w=Math.min(51,spread*.55);let y=100;
  values.forEach((n,j)=>{if(!n)return;const h=80*n/top;y-=h;const rect=sectorSvg('rect',{x:x-w/2,y,width:w,height:h,fill:sectorColors[j]},svg);sectorSvg('title',{},rect).textContent=series[j]+' · '+n;});
  textAt(x,y-4,values.reduce((a,b)=>a+b,0));textAt(x,118,label);
 });
 const key=add(plot,'div',undefined,'sectorKey');series.forEach((x,i)=>sectorLeg(key,x,i));
 add(mix,'h3','Distribución por estado');
 const ring=add(mix,'div',undefined,'sectorRing');
 let p=0;
 const angles=totals.map((n,i)=>{const from=p;p+=100*n/total;return sectorColors[i]+' '+from+'% '+p+'%';});
 const donut=add(ring,'div',undefined,'sectorDonut');donut.style.background='conic-gradient('+angles.join(',')+')';donut.setAttribute('aria-hidden','true');
 const hole=add(donut,'span');add(hole,'b',center);add(hole,'small',unit);
 const legend=add(ring,'div',undefined,'sectorBreakdown');
 totals.forEach((n,i)=>sectorLeg(legend,series[i],i,(100*n/total).toLocaleString('es-AR',{maximumFractionDigits:1})+' %'));
}
function viewSector(id){
 const doc=sectorDocs[id],data=sectorDash[id];if(!doc||!data)return;
 const room=activeRoom,tab=teamTab,mode=teamMode;
 const backToTeams=()=>{activeRoom=room;teamTab=tab;teamMode=mode;teams();[...body.querySelectorAll('.teamsFile')].find(x=>x.getAttribute('aria-label')==='Abrir '+doc.title)?.focus({preventScroll:true});};
 dialog('POWER BI · INFORME LOCAL DE PRÁCTICA',doc.title);dl.classList.add('sectorDialog');sectorBackToTeams=backToTeams;
 const app=add(body,'section',undefined,'sectorApp');app.dataset.report=id;
 const ribbon=add(app,'div',undefined,'sectorRibbon');add(ribbon,'span','● Solo lectura');add(ribbon,'b',data.period);
 const cards=add(app,'div',undefined,'sectorTiles');
 for(const [label,n,detail] of data.kpis){const card=add(cards,'article',undefined,'sPanel');add(card,'h3',label);add(card,'b',n,'sectorValue');add(card,'small',detail);}
 const plots=add(app,'div',undefined,'sectorPlots');sectorCharts(plots,data);
 const evidence=add(app,'section',undefined,'sPanel sectorEvidence');const c=add(evidence,'div',undefined,'sectorEvidenceHead');add(c,'h3',data.detail);add(c,'span',data.status,'sectorStatus');grid(evidence,doc.columns,doc.rows);add(evidence,'small',doc.note);
 add(foot,'small',doc.owner+' · Datos ficticios');btn(foot,'Volver a Teams',backToTeams,'sectorBack');
}
function linkedAttachment(el,entry){
 const doc=sectorDocs[entry.doc];const info=doc?{name:doc.title,area:doc.owner}:entry.snap?{name:'Rechazos de entrega',area:'Power BI · informe local'}:null;
 if(!info)return;
 const card=btn(el,'',()=>{
  if(doc)viewSector(entry.doc);
  else {showReport(entry.snap.period,entry.snap.format);foot.replaceChildren();btn(foot,'Volver a Teams',()=>teams(),'dark');}
 },'teamsFile');
 card.setAttribute('aria-label','Abrir '+info.name);add(card,'span','▥','teamsFileIcon');const c=add(card,'span');add(c,'b',info.name);add(c,'small',info.area);
}
function teams(){
 dialog('AURORA · SESIÓN LOCAL','Teams');
 dl.classList.add('teamsDialog');
 const room=teamRooms[activeRoom],chat=activeRoom==='batan';
 const app=add(body,'div',undefined,'teamsApp');
 const rail=add(app,'nav',undefined,'teamsAppRail');rail.setAttribute('aria-label','Vistas de Teams');
 const chats=btn(rail,'◧ Chat',()=>roomSelect('batan'));chats.setAttribute('aria-pressed',String(teamMode==='chat'));
 const eq=btn(rail,'▥ Equipos',()=>roomSelect(chat?'matinal':activeRoom));eq.setAttribute('aria-pressed',String(teamMode==='teams'));
 const side=add(app,'aside',undefined,'teamsNav');
 add(side,'h3','Chat y equipos');
 const search=add(side,'input');search.type='search';search.placeholder='Buscar chats y canales';search.setAttribute('aria-label','Buscar chats y canales');
 const list=add(side,'div',undefined,'teamsRooms');
 function allRooms(){
  list.replaceChildren();let hits=0;const query=search.value.trim().toLowerCase();
  for(const k of roomKeys){
   const r=teamRooms[k];if(query&&!(r.team+' '+r.name).toLowerCase().includes(query))continue;
   hits++;const group=add(list,'div',undefined,'teamsRoom');
   add(group,'small',r.team);
   const q=btn(group,k==='batan'?'Batán':'# '+r.name,()=>roomSelect(k));
   q.dataset.room=k;q.setAttribute('aria-current',String(k===activeRoom));
  }
  if(!hits)add(list,'p','No hay conversaciones con ese nombre.','filesmeta');
 }
 search.oninput=allRooms;allRooms();
 const main=add(app,'section',undefined,'teamsMain'),header=add(main,'header',undefined,'teamsConversation');
 const avatar=add(header,'span',room.avatar,'teamsAvatar');avatar.setAttribute('aria-hidden','true');
 const caption=add(header,'div');add(caption,'h3',chat?'Batán':'# '+room.name);
 add(caption,'small',chat?'Chat privado · respuestas de práctica':room.team);
 const tabs=add(header,'div',undefined,'teamsTabs');
 for(const [id,label] of [['history',chat?'Chat':'Publicaciones'],['files',chat?'Compartidos':'Archivos']]){
  const tab=btn(tabs,label,()=>{teamTab=id;teams();});tab.setAttribute('aria-pressed',String(teamTab===id));
 }
 const feed=add(main,'div',undefined,'teamsFeed');feed.setAttribute('role','log');feed.setAttribute('aria-label','Historial '+room.name);
 const entries=room.initial.concat(teamHist[activeRoom]||[]);
 if(teamTab==='files'){
  const attached=entries.filter(e=>e.doc||e.snap);
  if(!attached.length)add(feed,'p','Todavía no hay informes compartidos en esta conversación.','filesmeta');
  for(const e of attached)linkedAttachment(feed,e);
  return;
 }
 add(feed,'p','Hoy','teamsDate');
 for(const e of entries){
  const message=add(feed,'article',undefined,e.mine?'teamsPost own':'teamsPost');
  const author=add(message,'div',undefined,'teamsBy');add(author,'span',e.who==='Vos'?'VO':e.who.slice(0,2).toUpperCase(),'teamsMiniAvatar');add(author,'b',e.who);add(author,'time',e.time);
  if(e.text?.length)add(message,'p',e.text,'userMessage');
  if(e.doc||e.snap)linkedAttachment(message,e);
 }
 feed.scrollTop=feed.scrollHeight;
 const composer=add(main,'div',undefined,'teamsComposer'),form=add(composer,'div',undefined,'teamsComposeRow');
 const area=add(form,'textarea');area.rows=2;area.maxLength=4000;area.placeholder=chat?'Escribile a Batán':'Escribí un mensaje al canal';area.setAttribute('aria-label','Tu mensaje (opcional)');
 area.value=teamDrafts[activeRoom]||'';area.oninput=()=>teamDrafts[activeRoom]=area.value;
 const send=btn(form,'➤',submit,'teamsSend');send.setAttribute('aria-label',chat?'Enviar a Batán':'Enviar al canal simulado');
 const lower=add(composer,'div',undefined,'teamsComposerFoot');
 let attach=null;
 if(report){const l=add(lower,'label');attach=add(l,'input');attach.type='checkbox';attach.checked=activeRoom==='matinal';add(l,'span','Adjuntar informe de Power BI');}
 else add(lower,'span','Sesión local · no envía mensajes reales');
 const status=add(lower,'span',undefined,'teamsComposeStatus');status.setAttribute('role','status');
 function submit(){
  const text=area.value,snap=attach?.checked&&report?{...report}:null;
  if(!text.trim()&&!snap){status.textContent='Escribí un mensaje o adjuntá un informe.';return;}
  const k=activeRoom;addTeamMessage(k,{who:'Vos',time:timeStamp(),text,mine:true,snap});
  if(snap){posted={text};render();}
  if(chat)addTeamMessage(k,{who:'Batán',time:timeStamp(),text:batanLocalReply(text,teamHist[k].length)});
  else if(snap&&k==='matinal')addTeamMessage(k,{who:'Batán',time:timeStamp(),text:'Recibido, gracias.'});
  delete teamDrafts[k];keepTeam();teams();root.querySelector('.teamsComposer textarea')?.focus({preventScroll:true});
 }
 area.onkeydown=e=>{if(e.key==='Enter'&&!e.shiftKey){e.preventDefault();submit();}};
}
const titlebar=root.querySelector('.winbar'),taskbar=root.querySelector('.taskbar');
let winOffset={x:0,y:0},windowDrag=null;
titlebar.tabIndex=0;
titlebar.setAttribute('aria-label','Barra de título de Power BI');
titlebar.title='Arrastrá para mover. Doble clic para maximizar o restaurar.';
const clampWindow=(v,min,max)=>Math.max(min,Math.min(max,v));
function moveBI(x,y){
 const insetX=desk.offsetLeft,insetY=desk.offsetTop,pad=4;
 winOffset={
  x:clampWindow(x,pad-insetX,root.host.clientWidth-desk.offsetWidth-insetX-pad),
  y:clampWindow(y,pad-insetY,taskbar.offsetTop-desk.offsetHeight-insetY-pad)
 };
 desk.style.setProperty('--window-x',winOffset.x+'px');desk.style.setProperty('--window-y',winOffset.y+'px');
}
function clearWindowDrag(){windowDrag=null;desk.classList.remove('isDragging');}
titlebar.addEventListener('pointerdown',e=>{
 if(e.button!==0||!e.isPrimary||desk.classList.contains('isMax')||dl.open||e.target.closest('button,input,a'))return;
 const area=root.host.getBoundingClientRect();
 if(!(area.width>0&&area.height>0))return;
 windowDrag={id:e.pointerId,cx:e.clientX,cy:e.clientY,dx:winOffset.x,dy:winOffset.y,sx:area.width/root.host.clientWidth,sy:area.height/root.host.clientHeight};
 titlebar.setPointerCapture(e.pointerId);desk.classList.add('isDragging');e.preventDefault();
});
titlebar.addEventListener('pointermove',e=>{
 const q=windowDrag;if(!q||q.id!==e.pointerId)return;
 moveBI(q.dx+(e.clientX-q.cx)/q.sx,q.dy+(e.clientY-q.cy)/q.sy);
});
for(const type of ['pointerup','pointercancel','lostpointercapture'])titlebar.addEventListener(type,e=>{if(windowDrag?.id===e.pointerId)clearWindowDrag();});
window.addEventListener('blur',clearWindowDrag);
titlebar.addEventListener('dblclick',e=>{
 if(dl.open||e.target.closest('button,input,a'))return;
 $('appMax').click();
});
titlebar.addEventListener('keydown',e=>{
 if(e.target!==titlebar||desk.classList.contains('isMax')||dl.open)return;
 const ar={ArrowUp:[0,-1],ArrowDown:[0,1],ArrowLeft:[-1,0],ArrowRight:[1,0]};
 if(e.key==='Home'){moveBI(0,0);e.preventDefault();return;}
 if(!ar[e.key])return;
 const [x,y]=ar[e.key];moveBI(winOffset.x+x*8,winOffset.y+y*8);e.preventDefault();
});
const soundBtn=$('deskSounds'),soundKey='jobtree-desktop-sfx';
let uiAudio=null,sfxOn=true,sfxCount=0;
try{sfxOn=localStorage.getItem(soundKey)!=='off';}catch{}
function showSound(){
 soundBtn.setAttribute('aria-pressed',String(sfxOn));
 soundBtn.textContent=sfxOn?'♪ Sonido':'♩ Silencio';
 soundBtn.title=sfxOn?'Silenciar sonidos del monitor':'Activar y probar sonidos del monitor';
}
showSound();
soundBtn.onclick=()=>{sfxOn=!sfxOn;showSound();try{localStorage.setItem(soundKey,sfxOn?'on':'off');}catch{}if(sfxOn)flick('click');};
function flick(kind,key='',preview=false,second=false){
 if(!sfxOn&&!preview)return Promise.resolve(false);
 try{
  const AC=window.AudioContext||window.webkitAudioContext;if(!AC)return Promise.resolve(false);
  const c=uiAudio??=new AC({latencyHint:'interactive'});
  // Call resume in the trusted click/keydown; don't queue before the audio device wakes.
  const play=()=>{
   if((!sfxOn&&!preview)||c.state!=='running')return false;
   const typing=kind==='key',double=kind==='double',startupTone=kind==='startup',long=[' ','Enter','Backspace'].includes(key);
   function sample(when,hz,seconds,amp,noise){
    const len=Math.ceil(c.sampleRate*seconds),buf=c.createBuffer(1,len,c.sampleRate),samples=buf.getChannelData(0);
    let seed=key.charCodeAt(0)||1733,soft=0;
    for(let i=0;i<len;i++){
     const t=i/c.sampleRate;seed=(Math.imul(seed,1664525)+1013904223)>>>0;soft=.42*soft+.58*(seed/2147483648-1);
     const env=Math.min(1,t/(noise?.001:.010))*Math.pow(1-i/len,noise?1.9:1.5);
     samples[i]=amp*env*(noise? .64*soft+.32*Math.sin(2*Math.PI*hz*t)*Math.exp(-t*31) : .79*Math.sin(2*Math.PI*hz*t)+.21*Math.sin(4*Math.PI*hz*t));
    }
    const src=c.createBufferSource();src.buffer=buf;src.connect(c.destination);src.start(when);
   }
   const t=c.currentTime+.009;
   if(startupTone){sample(t,440,.24,.30,false);sample(t+.105,554.37,.24,.27,false);sample(t+.22,659.25,.45,.25,false);}
   else if(double){
    if(!second)sample(t,1050,.034,.59,true);
    sample(t+(second?0:.082),1250,.030,.55,true);
   }
   else if(typing){
    sample(t,long?510:970+Math.random()*290,long?.052:.040,.56,true);
    sample(t+.003,long?148:177+Math.random()*32,.036,long?.31:.23,false);
   }
   else sample(t,1050,.034,.59,true);
   if(location.hash==='#qa'){root.host.dataset.lastSfx=kind;root.host.dataset.sfxCount=String(++sfxCount);}
   return true;
  };
  if(c.state!=='running')return c.resume().then(play).catch(()=>false);
  return Promise.resolve(play());
 }catch{return Promise.resolve(false);}
}
root.addEventListener('click',e=>{
 if(!e.isTrusted||e.target.closest('#deskSounds,#deskLogin,#soundTestPanel,#soundTestOpen,[aria-disabled="true"],[disabled]'))return;
 if(e.target.closest('button,input,select,textarea,a,.winbar'))flick(e.detail===2?'double':'click','',false,e.detail===2);
},true);
root.addEventListener('keydown',e=>{
 if(!e.isTrusted||e.repeat||e.ctrlKey||e.metaKey||e.altKey||e.isComposing||!e.target.closest('textarea,input:not([type=checkbox]):not([type=radio]),[contenteditable=true]'))return;
 if(e.key.length===1||['Backspace','Delete','Enter'].includes(e.key))flick('key',e.key);
},true);

const sfxPanel=$('soundTestPanel'),sfxOpen=$('soundTestOpen'),sfxStatus=$('soundTestStatus');
function soundTest(on,focus=false){
 sfxPanel.hidden=!on;sfxOpen.setAttribute('aria-expanded',String(on));
 if(on){sfxStatus.textContent='Elegí un sonido para probar.';sfxPanel.querySelector('[data-sound]').focus();}
 else if(focus)sfxOpen.focus();
}
sfxOpen.onclick=()=>soundTest(sfxPanel.hidden);
$('soundTestClose').onclick=()=>soundTest(false,true);
const sfxLabels={click:'Clic',double:'Doble clic',key:'Tecla',startup:'Encendido'};
for(const b of sfxPanel.querySelectorAll('[data-sound]'))b.onclick=async()=>{
 const k=b.dataset.sound;
 sfxStatus.textContent='Preparando '+sfxLabels[k].toLowerCase()+'…';
 const ok=await flick(k,'a',true);
 sfxStatus.textContent=ok?sfxLabels[k]+': enviado al audio del navegador.':'No pude activar el audio del navegador.';
};

render();
const linked=location.hash.match(/^#informe=aurora-rechazos-v1:(all|49|50)(?::(bar|column|line|pie|table))?$/);return {closeDialog:()=>dl.close(),dialogOpen:()=>dl.open,completed:()=>!!posted,focus:focusWorld,escape:escapeShell};

};