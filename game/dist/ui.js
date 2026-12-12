import {memoryCards,memoryAlbum} from './village/memory-cards.js';
import {readGuidancePreference,writeGuidancePreference} from './ui-preferences.js';
import {GUIDE_MOODS,GUIDE_STARTS,parkStart,guidePlaces,guideQueryMatches} from './play-guide.js';
import {cafeFoodBagHTML,visibleCafeMaterials} from './bakery/food-bag.js';
import {natureGuideHTML} from './fishing/nature-guide.js';
import {FISH} from './fishing/model.js';
import {materialBag,MATERIAL_NODES,MATERIAL_LABELS,GATHERING_RECIPES,gatheringReady,gatheringAvailable} from './state/gathering.js';
import {SCHOOL_FLOORS,schoolFloorFor,schoolHallId} from './world/school-floor-layout.js';
import {SKY_NOTE} from './world/time-of-day.js';
import {skyViewerHTML} from './world/sky-viewer-markup.js';
import {MAP_LANDMARKS,mapLandmarkFor,mapRoute} from './world/map-data.js';
import {BOOKS,initialLibrary} from './state/library.js';
import {FLOWER_RECIPES,gardenMessage,gardenNextVisit,initialGarden} from './state/garden.js';
import {DISCOVERIES,daybookDiscoveries} from './world/activities.js';
import {ROOMS,SLOTS,ITEM_LABELS} from './world/rooms.js';
import {reduceProgress} from './state/progress.js';
const $=s=>document.querySelector(s);
const saveMessages={'read-only':'둘러보기 모드 · 이 탭의 진행은 저장하지 않아요','migrated':'지난 놀이와 사진, 재료를 안전하게 이어왔어요','migration-failed':'저장 준비 실패 · 이전 놀이는 그대로 보관돼요',new:'이 브라우저에 자동 저장돼요',loaded:'메뉴 → 기록에서 지난 순간을 꺼내 봐요',saved:'이 브라우저에 저장했어요',recovered:'이전 저장을 불러왔어요',unavailable:'저장을 읽지 못해 임시로 놀고 있어요',failed:'저장 실패 · 닫으면 변경이 사라질 수 있어요',blocked:'저장을 보존하며 임시로 놀고 있어요',corrupted:'저장이 손상되어 임시로 놀고 있어요','future-version':'더 새 버전의 저장을 보존하고 있어요',conflict:'다른 탭에서 변경됨 · 새로고침해 주세요',invalid:'저장할 수 없어요 · 이번 놀이는 임시예요','reset-incomplete':'놀이 초기화됨 · 남은 백업·사진·그림 정리를 다시 시도해 주세요'};
const ROOM_HINTS={observatoryIsland:'열린 문 안 망원경에서 하늘 보기 · 바닷가 벤치에서 쉬기',principalOffice:'교장선생님께 인사 · 큰 소파와 창가 흔들의자에서 쉬기',postOffice:'게임 속 친구에게 마음을 전하고 답장을 받아요',photoStudio:'배경과 포즈를 골라 찍고, 액자로 집에 걸어요',workshop:'꽃 장식 · 조개·낙엽 액자 · 작업대에서 만들고 집에 놓아요',bakeryCafe:'뒤쪽 반죽 작업대에서 빵 굽기 · 오른쪽 계단 위 카페에서 쉬기',homeKitchen:'레시피 실험실 · 계량·비율·섞는 횟수·가열 시간 비교',homeStudy:'컴퓨터에서 로봇 공방 · 명령, 반복, 센서로 부품 모으기와 배달',homePlayroom:'블록을 끌어 탑과 다리 만들기 · 무게중심과 기울임 시험',classroom:'왼쪽 칠판에서 뒤집기 짝 찾기 · 의자에서 쉬고 분필로 별 그리기',courtyard:'남쪽 조개 해변 · 동남쪽 낚시 발판 · 서남쪽 텐트에서 해변 캠핑',home:'침실 · 주방 · 컴퓨터방 · 놀이방을 걸어서 둘러봐요',playground:'그네 · 모아와 시소 · 미끄럼틀 뒤쪽 계단',park:'연못 낚시 · 사과·가을 낙엽 · 꽃밭과 토리',schoolHall:'1층 교실·교장실·보건실·도서관·운동장 · 왼쪽은 엘리베이터',schoolHall2:'2층 국어·영어·사회·수학 · 왼쪽은 엘리베이터',schoolHall3:'3층 과학·컴퓨터·음악·미술 · 왼쪽은 엘리베이터',korean:'칠판 맞춤법 · 자모 놀이 · 순우리말 사전 · 훈민정음 액자',english:'듣고 그림 고르기 · 문장 카드 · 카페와 길찾기 · 그림 사전',socialStudies:'벽의 큰 세계지도 · 땅과 바다 살펴보기',computerLab:'컴퓨터에서 9단계 로봇 공방 · 집의 명령과 기록을 이어 써요',infirmary:'침대에서 쉬기 · 학교 상황 퀴즈 · 뒤쪽 정보 확인판',music:'그랜드 피아노 · 음표 퀴즈 · 헤드셋 음악 감상',science:'왼쪽 진자 실험대 · 조건 조절 → 주기 측정 → 기록 비교 · 빛과 균형도 탐구',art:'자유 그림 · 두 배경 판에서 대비 발견',math:'수식 입력·분필 칠판·갈톤 놀이 · 왼쪽 벽 곡선의 길 판에서 발견',schoolGym:'역도 마니아 거북이 · 바벨과 기구 운동',sportsField:'북쪽 길은 실내체육관 · 트랙 뒤쪽 흰 화살표를 따라 야구장 · 공 그림 발판에서 타격 연습',library:'왼쪽 데스크 친칠라 사서에게 의뢰받기 · 책 직접 찾아 전달하기 · 책장과 빈 의자에서 읽기'};
const escapeHTML=value=>String(value).replace(/[&<>"']/g,char=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
function mapPlace(id){const room=ROOMS[id],floor=schoolFloorFor(id);return {...room.map,label:(floor&&!schoolHallId(id)?floor.number+'층 · ':'')+(room.map.label??room.label)};}
function mission(progress,roomId){
 const garden=progress.garden??initialGarden();
 if(roomId==='courtyard'&&(garden.phase!=='seed'||progress.discoveryIds?.length)){
  if(garden.phase==='ready')return '꽃이 활짝 피었어요 · 메뉴 → 기록에서 꽃잎을 거둬요';
  if(garden.phase==='growing')return '꽃이 자라고 있어요 · 메뉴 → 기록에서 산책을 이어가요';
  const {drawn,next}=memoryCards(progress.discoveryIds);
  if(next?.missing.length===1)return '메뉴 → 기록에서 그림엽서의 다음 장소를 만나요';
  if(drawn.length)return '도름이가 남긴 그림엽서를 메뉴 → 기록에서 읽어 보세요';
 }
 if(garden.phase==='ready')return gardenMessage(garden);
 if(roomId==='home'&&garden.petals>0)return `모은 꽃잎 ${garden.petals}개 · 안쪽 탁자에서 꽃 장식을 만들어요`;
 if(garden.phase==='growing')return `꽃이 자라는 중 · 서로 다른 놀이 ${garden.moments.length} / 2. 그네·책·벤치에서 잠깐 머물러요`;
 if(roomId==='park')return '꽃밭에 물을 주거나 물고기 팻말 앞에서 낚시해요';
 if(roomId==='home')return progress.completedActivityIds.length?'내 별등이 반짝여요. 지도로 놀러 갈까요?':progress.ownedItemIds.includes('star-lamp')?'안쪽 탁자에서 새 별등을 놓아 보세요':ROOM_HINTS.home;
 if(!progress.ownedItemIds.includes('star-lamp')){
  if(roomId==='classroom')return '교실 한 개, 마을 두 개. 별을 찾아요';
  if(roomId==='courtyard')return '마을 산책길에서 별 두 개를 찾아요';
 }
 return ROOM_HINTS[roomId]??'지도를 열어 다음 장소를 골라요';
}
export function setupUI(callbacks){
 const dialog=$('#modal'),content=$('#modal-content');
 let preferenceStorage=callbacks.storage;if(preferenceStorage===undefined)try{preferenceStorage=globalThis.localStorage;}catch{}
 let showGuidance=readGuidancePreference(preferenceStorage);document.body?.setAttribute?.('data-guidance',showGuidance?'on':'off');
 let returnFocus=null,onClose=null,afterClose=null,timer,saveStatus='new',currentRoomId='classroom',activityKey=null;
 let skyObservation=null; // Validated city/time request only; this page owns it, never storage.
 let backdropPointer=null,backdropClick=false,modalGeneration=0,modalActive=false;const modalPointers=new Set();
 const clearBackdrop=()=>{backdropPointer=null;backdropClick=false;};
 const outsideDialog=e=>{const r=dialog.getBoundingClientRect();return e.target===dialog&&(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom);};
 dialog.addEventListener('pointerdown',e=>{modalPointers.add(e.pointerId);clearBackdrop();if(dialog.open&&modalPointers.size===1&&e.isPrimary!==false&&e.button===0&&outsideDialog(e))backdropPointer={id:e.pointerId,x:e.clientX,y:e.clientY};});
 dialog.addEventListener('pointermove',e=>{if(backdropPointer&&(e.pointerId!==backdropPointer.id||Math.hypot(e.clientX-backdropPointer.x,e.clientY-backdropPointer.y)>10))clearBackdrop();});
 dialog.addEventListener('pointercancel',e=>{modalPointers.delete(e.pointerId);clearBackdrop();});
 dialog.addEventListener('pointerup',e=>{modalPointers.delete(e.pointerId);const start=backdropPointer;backdropPointer=null;backdropClick=!!start&&modalPointers.size===0&&start.id===e.pointerId&&e.button===0&&outsideDialog(e)&&Math.hypot(e.clientX-start.x,e.clientY-start.y)<=10;});
 // Wait for click so dismissal cannot pass the same tap through to world controls.
 dialog.addEventListener('click',e=>{const dismiss=backdropClick&&dialog.open&&outsideDialog(e);clearBackdrop();if(dismiss){e.preventDefault();e.stopPropagation();dialog.close();}});
 // Pose activities use a non-modal reading panel, so native-dialog backdrop handlers
 // above do not apply. Dismiss only complete background taps, never camera/reading drags.
 const activityPanel=$('#activity-note'),activityClose=$('#activity-close'),activityGuide=$('#activity-guide'),pianoSeatPlay=$('#piano-seat-play'),robotSeatOpen=$('#robot-seat-open'),restSkyOpen=$('#rest-sky-open'),harborViewOpen=$('#harbor-view-open'),islandViewOpen=$('#island-view-open'),planeViewOpen=$('#plane-view-open'),stage=$('#stage');
 let activityId=null,activityPhase='idle',activityPointer=null,activityClick=false,activityHelpHidden=false,persistentPose=false;
 const compactActivity=window.matchMedia?.('(max-width: 640px), (max-height: 520px)');
 const activityPointers=new Set();
 const clearActivityTap=()=>{activityPointer=null;activityClick=false;};
 const canDismissActivity=()=>activityId!==null&&!activityPanel.hidden&&activityPhase!=='exiting'&&!dialog.open;
 const syncActivityGuide=()=>{if(robotSeatOpen){robotSeatOpen.hidden=activityId!=='homeStudy.chair';robotSeatOpen.disabled=activityPhase!=='active';}if(planeViewOpen){planeViewOpen.hidden=!callbacks.canPlaneView?.();planeViewOpen.disabled=activityPhase!=='active';}if(harborViewOpen){harborViewOpen.hidden=!callbacks.canHarborView?.();harborViewOpen.disabled=activityPhase!=='active';}if(islandViewOpen){islandViewOpen.hidden=!callbacks.canIslandView?.();islandViewOpen.disabled=activityPhase!=='active';}if(restSkyOpen){restSkyOpen.hidden=!callbacks.canRestSky?.();restSkyOpen.disabled=activityPhase!=='active';}if(pianoSeatPlay){pianoSeatPlay.hidden=activityId!=='music.piano-seat';pianoSeatPlay.disabled=activityPhase!=='active';}const waiting=activityPhase==='joining';activityPanel.hidden=!activityId||activityHelpHidden||waiting;activityClose.disabled=!activityId||activityPhase==='exiting';if(activityGuide){activityGuide.hidden=!activityId||!activityHelpHidden||waiting;activityGuide.disabled=activityPhase==='exiting';activityGuide.setAttribute('aria-expanded',String(!activityPanel.hidden));}stage.setAttribute('data-activity-active',String(!!activityId));};
 const activityBackground=e=>{const r=activityPanel.getBoundingClientRect();return ['scene','overview-sky','world-viewport','stage'].includes(e.target?.id)&&(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom);};
 // Instructions are a disclosure, never an activity-exit shortcut. This also keeps
 // short watering/harvest actions alive long enough to reach their real contact.
 const dismissActivity=(focus=false)=>{if(!canDismissActivity())return;clearActivityTap();activityHelpHidden=true;syncActivityGuide();if(focus)activityGuide?.focus?.({preventScroll:true});};
 activityClose.onclick=()=>dismissActivity(true);
 if(planeViewOpen)planeViewOpen.onclick=()=>{if(!dialog.open&&callbacks.canPlaneView?.())callbacks.openPlaneView?.();};
 if(harborViewOpen)harborViewOpen.onclick=()=>{if(!dialog.open&&callbacks.canHarborView?.())callbacks.openHarborView?.();};
 if(islandViewOpen)islandViewOpen.onclick=()=>{if(!dialog.open&&callbacks.canIslandView?.())callbacks.openIslandView?.();};
 if(restSkyOpen)restSkyOpen.onclick=()=>{if(!dialog.open&&callbacks.canRestSky?.())sky();};
 if(robotSeatOpen)robotSeatOpen.onclick=()=>{if(!dialog.open&&activityPhase==='active')callbacks.openRobotFromSeat?.();};
 if(pianoSeatPlay)pianoSeatPlay.onclick=()=>{if(activityId==='music.piano-seat'&&activityPhase==='active'&&!dialog.open)callbacks.playPianoFromSeat?.();};
 if(activityGuide)activityGuide.onclick=()=>{if(!activityId||activityPhase==='exiting'||activityPhase==='joining'||dialog.open)return;activityHelpHidden=false;syncActivityGuide();clearActivityTap();activityClose.focus?.({preventScroll:true});};
 compactActivity?.addEventListener?.('change',e=>{if(e.matches&&activityId){const restoreFocus=activityPanel.contains?.(document.activeElement);activityHelpHidden=true;clearActivityTap();syncActivityGuide();if(restoreFocus&&!activityGuide?.hidden)activityGuide?.focus?.({preventScroll:true});}});
 document.addEventListener('pointerdown',e=>{activityPointers.add(e.pointerId);clearActivityTap();if(canDismissActivity()&&activityPointers.size===1&&e.isPrimary!==false&&e.button===0&&activityBackground(e))activityPointer={id:e.pointerId,x:e.clientX,y:e.clientY};},true);
 document.addEventListener('pointermove',e=>{if(activityPointer&&(e.pointerId!==activityPointer.id||Math.hypot(e.clientX-activityPointer.x,e.clientY-activityPointer.y)>10))clearActivityTap();},true);
 document.addEventListener('pointercancel',e=>{activityPointers.delete(e.pointerId);clearActivityTap();},true);
 document.addEventListener('pointerup',e=>{activityPointers.delete(e.pointerId);const start=activityPointer;activityPointer=null;activityClick=!!start&&activityPointers.size===0&&canDismissActivity()&&start.id===e.pointerId&&e.button===0&&activityBackground(e)&&Math.hypot(e.clientX-start.x,e.clientY-start.y)<=10;},true);
 stage.addEventListener('click',e=>{const dismiss=activityClick&&canDismissActivity()&&activityBackground(e);clearActivityTap();if(dismiss){e.preventDefault();e.stopPropagation();dismissActivity();}},true);
 const clearActivityPointers=()=>{activityPointers.clear();clearActivityTap();};
 window.addEventListener('blur',clearActivityPointers);
 document.addEventListener('visibilitychange',()=>{if(document.hidden)clearActivityPointers();});
 const api={
  welcome,guide,
  visitPlace(roomId){if(typeof roomId!=='string'||!Object.hasOwn(ROOMS,roomId))return false;return api.switchTo(()=>callbacks.travelMap(roomId));},
  get modalOpen(){return dialog.open;},
  get skyActive(){return dialog.open&&dialog.className==='sky-viewer';},
  get mapActive(){return dialog.open&&dialog.className==='village-map';},
  toast(text,duration=3000){clearTimeout(timer);$('#message').textContent=text;$('#message').classList.add('show');timer=setTimeout(()=>$('#message').classList.remove('show'),duration);},
  close(){dialog.close();},switchTo(callback){if(!dialog.open||!modalActive)return false;afterClose=callback;dialog.close();return true;},
  render(progress,roomId){
   currentRoomId=roomId;$('#room-name').textContent=(schoolFloorFor(roomId)&&!schoolHallId(roomId)?schoolFloorFor(roomId).number+'층 · ':'')+ROOMS[roomId].label;$('#room-name').classList.toggle('visually-hidden',false);$('#village-lettering').hidden=true;$('#stage').setAttribute('aria-label',ROOMS[roomId].label+' 3D 공간');$('#score').textContent=`${progress.collectedIds.length} / 3`;
   document.querySelectorAll('.score-stars i').forEach((el,i)=>el.classList.toggle('collected',i<progress.collectedIds.length));
   $('#mission').textContent=mission(progress,roomId);
  },
  activity(a,phase,recorded=false,gardenPending=false){
   const nextId=a?.id??null;if(nextId!==activityId){activityId=nextId;activityHelpHidden=!showGuidance||!!compactActivity?.matches;activityPointers.clear();clearActivityTap();}activityPhase=phase??'idle';persistentPose=!!a&&['sleep','sit','read'].includes(a.kind)&&!a.duration;
   const key=`${a?.id}|${phase}|${recorded}|${gardenPending}`;if(key===activityKey)return;activityKey=key;syncActivityGuide();if(!a)return;
   activityClose.textContent='안내 접기 ×';activityClose.setAttribute('aria-label','안내만 접기. 활동은 계속돼요');activityGuide?.setAttribute('aria-label',`${a.label} 안내 펼치기`);
   $('#activity-title').textContent=a.label;$('#activity-text').textContent=a.text;$('#activity-status').textContent=a.kind==='kartRace'?(phase==='entering'?'카트에 앉아 출발을 준비해요':phase==='exiting'?'코스를 따라 주차한 뒤 앞으로 내려와요':'가속 · 좌우 조향 · 브레이크로 한 바퀴! 기록은 이번 탑승 동안만 보여요'):a.kind==='coaster'?(phase==='entering'?'발판으로 올라가 앉는 중…':phase==='exiting'?'역에 멈춘 뒤 천천히 내려와요':'출발은 선택이에요 · 한 바퀴 뒤에도 그대로 쉬어요'):a.kind==='bumper'?(phase==='entering'?'발판으로 올라가 앉는 중…':phase==='exiting'?'출발 자리로 천천히 돌아가 멈춘 뒤 내려와요':'천천히 운전해요 · 빈 차는 주차되어 있어요'):a.kind==='carousel'?(phase==='entering'?'마차에 조심히 앉는 중…':phase==='exiting'?'타던 곳으로 돌아와 멈추는 중…':'마차에서 쉬어요 · 아래 내리기로 타던 곳에 돌아와요'):phase==='exiting'?'안전하게 내려오는 중…':persistentPose?'안내를 닫아도 그대로 쉬어요 · 아래 일어나기 버튼으로 끝내요':gardenPending?'꽃을 키우는 중 · 잠깐 머물면 꽃밭에 전해져요':recorded?'작은 하루에 남겼어요 · 아래 행동 버튼으로 마쳐요':a.harvestNodeId?'손으로 모으는 중 · 완료하면 재료가방에 보관돼요':'안내를 접어도 계속해요 · 아래 행동 버튼으로 마쳐요';
  },
  interaction(target,locked){$('#action').hidden=!target;$('#nearby-hint').hidden=!target;$('#action').disabled=locked||!target;$('#action-label').textContent=target?.type==='leave'&&!restSkyOpen?.hidden?'일어나기':target?.label??'천천히 둘러보기';$('#action').setAttribute('aria-label',target?.label??'천천히 둘러보기');$('#nearby-hint').textContent=target?target.type==='portal'?'다른 장소로 이어지는 길이에요':target.type==='decorate'?'세 자리를 내 마음대로':target.type==='resident'?'가까이 오면 멈춰서 인사해요':target.type==='books'?'이야기를 골라 의자에서 읽어요':target.type==='loan'?'이 브라우저의 도서관 놀이 · 한 권씩':target.type==='pose'?'가까운 물건을 직접 사용해요':target.type==='leave'?(persistentPose?'계속 쉬는 중 · 아래 버튼 또는 E / Esc로 일어나기':'아래 행동 버튼 또는 E / Esc로 마치기'):'가까이 와서 살펴보기':'문 앞에서 행동 · 길 찾기는 지도';},
  setSaveStatus(status){saveStatus=status;const warning=['read-only','migration-failed','unavailable','failed','blocked','corrupted','future-version','conflict','invalid','reset-incomplete'].includes(status);$('#save-status').textContent=saveMessages[status]??saveMessages.failed;$('#save-status').toggleAttribute('data-warning',warning);$('#save-retry').hidden=!warning;document.body?.setAttribute('data-save-warning',String(warning));$('#save-retry').textContent=['conflict','unavailable','read-only','migration-failed'].includes(status)?'새로고침':status==='failed'?'저장 재시도':'저장 안내';},
  message(title,text){return open(`<h2 id="modal-title">${title}</h2><p>${text}</p><div class="modal-actions"><button class="primary" data-close>알겠어요</button></div>`);},
  workshop(title,body,mount,{kind='school-workshop',closeLabel='×',returnButton=kind==='school-workshop'}={}){let cleanup;const ok=open(`<button class="modal-x" data-close aria-label="활동 닫기">${escapeHTML(closeLabel)}</button><h2 id="modal-title">${escapeHTML(title)}</h2>${body}${returnButton?'<div class="workshop-return"><button class="secondary" data-close>둘러보기 계속하기</button></div>':''}`,kind,()=>cleanup?.());if(ok)cleanup=mount?.();return ok;},
  telescope:()=>sky({variant:'telescope'}),sky,map,weather,settings,confirmReset,decorate,daybook,materials,natureGuide,gatheredRecipes,books,loan,resident
 };
 function canOpenModal(){return !dialog.open&&!modalActive&&callbacks.canOpenModal?.()!==false;}
 // Start reused dialogs at the top unless explicit autofocus needs native scrolling.
 function open(html,kind='',closeAction=null){if(!canOpenModal())return false;modalActive=true;modalGeneration++;modalPointers.clear();clearBackdrop();returnFocus=callbacks.prepareModal?.()??document.activeElement;onClose=closeAction;dialog.className=kind;content.innerHTML=html;content.querySelectorAll('[data-close]').forEach(b=>b.onclick=()=>dialog.close());callbacks.lock(true);dialog.showModal();if(!content.querySelector('[autofocus]'))dialog.scrollTop=0;return true;}
 dialog.addEventListener('close',()=>{if(!modalActive||dialog.open)return;modalPointers.clear();clearBackdrop();const finish=onClose;onClose=null;finish?.();callbacks.lock(false);if(returnFocus?.isConnected&&!returnFocus.disabled)returnFocus.focus();else $('#scene').focus();const next=afterClose;afterClose=null;modalActive=false;next?.();});
 function books(initialId){
  if(!canOpenModal())return false;let selected=Object.hasOwn(BOOKS,initialId)?initialId:(callbacks.getProgress().library??initialLibrary()).selectedBookId;
  open(`<button class="modal-x" data-close aria-label="책장 닫기">×</button><span class="map-eyebrow">별숲 도서관 · 책장</span><h2 id="modal-title">오늘은 어떤 이야기?</h2><p>책 한 권을 고른 뒤 빈 독서석이나 푹신한 의자에 앉아 읽어요.</p><div class="book-choices">${Object.entries(BOOKS).map(([id,b])=>`<button data-book="${id}" style="--book-color:${b.color}" aria-pressed="false"><span>${b.tag}</span><strong>${b.title}</strong></button>`).join('')}</div><section class="book-page" aria-live="polite"><h3 id="selected-book-title"></h3><p id="selected-book-text"></p></section><div class="modal-actions"><button class="secondary" data-close>더 둘러보기</button><button class="primary" id="select-book">이 책 고르기</button></div>`,'library-books');
  function render(){content.querySelectorAll('[data-book]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.book===selected)));$('#selected-book-title').textContent=BOOKS[selected].title;$('#selected-book-text').textContent=BOOKS[selected].text;}
  content.querySelectorAll('[data-book]').forEach(b=>b.onclick=()=>{selected=b.dataset.book;render();});render();
  $('#select-book').onclick=()=>{callbacks.library({type:'SELECT_BOOK',bookId:selected});afterClose=()=>api.toast(`「${BOOKS[selected].title}」을 골랐어요. 빈 의자에 앉아 읽어 봐요`,4500);dialog.close();};
 }
 function loan(){
  if(!canOpenModal())return false;
  open(`<button class="modal-x" data-close aria-label="대출대 닫기">×</button><span class="map-eyebrow">별숲 도서관 · 대출대</span><h2 id="modal-title">책 대출 · 반납</h2><p>한 번에 한 권을 빌릴 수 있어요. 다른 책은 먼저 반납한 뒤 빌려요.</p><p class="library-local-note">게임 속 도서관 놀이예요 · 계정이나 비용 없이 이 브라우저에만 저장돼요</p><section class="book-page"><h3 id="loan-selected"></h3><p id="loan-status" role="status" aria-live="polite"></p></section><div class="modal-actions"><button class="secondary" id="return-book">빌린 책 반납하기</button><button class="primary" id="borrow-book">고른 책 빌리기</button></div><p class="caption">책을 바꾸고 싶으면 책장 앞에서 새 이야기를 골라 주세요. 빌린 책은 작은 하루 기록에서 다시 볼 수 있어요.</p>`,'library-loan');
  function render(){const library=callbacks.getProgress().library??initialLibrary();$('#loan-selected').textContent=`고른 책: ${BOOKS[library.selectedBookId].title}`;$('#loan-status').textContent=library.borrowedBookId?`빌린 책 1 / 1 · ${BOOKS[library.borrowedBookId].title}`:'빌린 책 0 / 1 · 한 권을 빌릴 수 있어요';$('#borrow-book').disabled=library.borrowedBookId!==null;$('#return-book').disabled=library.borrowedBookId===null;}
  $('#borrow-book').onclick=()=>{callbacks.library({type:'BORROW_BOOK',bookId:(callbacks.getProgress().library??initialLibrary()).selectedBookId});render();};$('#return-book').onclick=()=>{callbacks.library({type:'RETURN_BOOK'});render();};render();
 }
 function resident(target){open(`<button class="modal-x" data-close aria-label="대화 마치기">×</button><span class="map-eyebrow">${escapeHTML(target.role)}</span><h2 id="modal-title">${escapeHTML(target.name)}</h2><p class="resident-dialogue">${escapeHTML(target.text)}</p><div class="modal-actions"><button class="primary" data-close>이야기 마치기</button></div>`,'resident-conversation');}
 function sky(options={}){
  if(!canOpenModal())return false;const variant=options?.variant==='telescope'?'telescope':'sky';let view=null,closed=false,validateObservation=null;const initialState=skyObservation,releaseRest=variant==='telescope'?callbacks.prepareTelescope?.():callbacks.prepareSky?.();
  open(skyViewerHTML({variant}),'sky-viewer',()=>{closed=true;try{const accepted=validateObservation?.(view?.observationState?.());if(accepted)skyObservation=accepted;}catch{}view?.dispose();view=null;releaseRest?.();});
  const generation=modalGeneration,skyHost=$('#sky-content'),current=()=>!closed&&dialog.open&&modalGeneration===generation&&$('#sky-content')===skyHost;
  Promise.resolve().then(callbacks.loadSkyViewer??(()=>import('./world/sky-viewer.js'))).then(module=>{if(!current())return;const options=variant==='telescope'?{variant}:{};if(initialState)options.initialState=initialState;view=module.mountSkyViewer(skyHost,Object.keys(options).length?options:undefined);if(!current()){view.dispose();view=null;}else validateObservation=module.validObservationState;}).catch(()=>{if(current()){const status=skyHost.querySelector('[data-sky-clock]');if(status)status.textContent='하늘을 열지 못했어요. 닫고 다시 열어 주세요.';}});
 }
 function map(){
  if(!canOpenModal())return false;
  const origin=currentRoomId,originMarker=origin==='villageHarbor'?'courtyard':['bumperCourt','coasterGarden','amusementCircuit'].includes(origin)?'amusementIsland':origin,ids=MAP_LANDMARKS.map(x=>x.id),schoolIds=Object.keys(ROOMS).filter(id=>ROOMS[id].map.parent==='schoolHall'),homeIds=Object.keys(ROOMS).filter(id=>ROOMS[id].map.parent==='home');
  const name=id=>mapPlace(id).label,short={observatoryIsland:'천문대',amusementIsland:'구름성 섬',postOffice:'우체국',photoStudio:'사진관',workshop:'꽃잎 공방',bakeryCafe:'베이커리',schoolHall:'별빛 학교',home:'우리 집',library:'도서관',courtyard:'광장',playground:'놀이터',park:'공원'};
  let selectedId=origin,view=null,closed=false,mapFailed=false;
  const button=(id,mini=false)=>`<button class="${mini?'map-place':'school-place'}" data-map-place="${id}" aria-label="${escapeHTML(name(id))}${id===originMarker?', 현재 위치':''}" aria-pressed="false" ${id===originMarker?'aria-current="location"':''}><span class="map-place-name">${escapeHTML(mini?(short[id]??name(id)):name(id))}</span>${id===originMarker?'<small class="map-here">지금 여기</small>':''}</button>`;
  open(`<div class="map-heading"><div><span class="map-eyebrow">작은 세계를 한눈에</span><h2 id="modal-title">어디로 가 볼까요?</h2></div><button class="modal-x" data-close aria-label="지도 닫기">×</button></div><p class="map-location"><span class="location-dot" aria-hidden="true"></span>지금은 <strong>${escapeHTML(name(origin))}</strong></p><div class="map-layout"><div class="map-illustration"><div class="village-atlas" id="map-viewport" role="group" aria-label="마을과 연결된 학교와 집의 입체 미니어처 지도" aria-describedby="map-help"><canvas class="map-canvas" aria-hidden="true"></canvas><div class="map-labels">${ids.map(id=>button(id,true)).join('')}</div><span class="map-north" aria-hidden="true">N ↑</span></div><div class="map-view-tools"><div id="map-zoom-controls" class="zoom-controls map-zoom-controls" role="group" aria-label="지도 확대와 축소"><button id="map-zoom-out" disabled aria-label="지도 절반 크기로 축소">−</button><span id="map-zoom-readout">100%</span><button id="map-zoom-in" disabled aria-label="지도 두 배 확대">+</button><button id="map-fit" disabled aria-label="섬 전체에 지도 맞추기">맞춤</button></div><p class="map-help" id="map-help" role="status">작은 마을을 펼치는 중…</p><button class="map-list-toggle" id="map-list-toggle" aria-pressed="false">목록으로 보기</button></div><div class="map-mobile-places" aria-label="마을 장소 목록">${ids.map(id=>`<button data-map-link="${id}" aria-pressed="false">${escapeHTML(short[id]??name(id))}</button>`).join('')}</div></div><aside class="map-sidebar"><section class="school-directory" id="village-directory"><h3>별빛 마을</h3><button class="school-place" data-map-link="villageHarbor">마을 선착장</button></section><section class="school-directory" id="school-directory"><h3>별빛 학교</h3><p>복도와 엘리베이터로 이어지는 세 층</p>${SCHOOL_FLOORS.map(f=>`<h4>${f.label}</h4><div class="school-room-list">${f.rooms.filter(id=>id!=='schoolHall').map(id=>button(id)).join('')}</div>`).join('')}</section><section class="school-directory" id="home-directory"><h3>도름이의 집</h3><p>침실과 현관에서 이어지는 세 방</p><div class="school-room-list">${homeIds.map(id=>button(id)).join('')}</div></section><section class="map-destination" aria-live="polite" aria-atomic="true"><div class="map-destination-copy"><span class="map-selection-label" id="map-selection-label"></span><h3 id="map-destination-name"></h3><p id="map-destination-caption"></p></div><button class="primary" id="map-travel" disabled>지금 여기에 있어요</button></section><p class="map-route-description" id="map-route-description"></p></aside></div>`,'village-map',()=>{closed=true;view?.dispose();view=null;});
  function select(id){
   if(!Object.hasOwn(ROOMS,id))return;selectedId=id;const place=mapPlace(id),isCurrent=callbacks.isMapDestinationCurrent?.(id)??id===origin;
   content.querySelectorAll('[data-map-place]').forEach(button=>button.setAttribute('aria-pressed',String(button.dataset.mapPlace===(id==='villageHarbor'?'courtyard':['bumperCourt','coasterGarden','amusementCircuit'].includes(id)?'amusementIsland':id))));
   content.querySelectorAll('[data-map-link]').forEach(button=>button.setAttribute('aria-pressed',String(button.dataset.mapLink===(['bumperCourt','coasterGarden','amusementCircuit'].includes(id)?'amusementIsland':id))));
   $('#village-directory').hidden=mapLandmarkFor(id)!=='courtyard';$('#school-directory').hidden=mapLandmarkFor(id)!=='schoolHall';$('#home-directory').hidden=mapLandmarkFor(id)!=='home';
   $('#map-selection-label').textContent=isCurrent?'지금 여기':'다음 산책';$('#map-destination-name').textContent=place.label;$('#map-destination-caption').textContent=place.caption;
   $('#map-travel').disabled=isCurrent||typeof callbacks.travelMap!=='function';$('#map-travel').textContent=isCurrent?'지금 여기에 있어요':'여기로 가기';
   $('#map-route-description').textContent=isCurrent?'':mapRoute(origin,id).map(name).join(' › ');view?.select(id);
  }
  content.querySelectorAll('[data-map-place]').forEach(button=>button.onclick=()=>select(button.dataset.mapPlace));
  content.querySelectorAll('[data-map-link]').forEach(button=>button.onclick=()=>select(button.dataset.mapLink));
  $('#map-travel').onclick=()=>{if(callbacks.isMapDestinationCurrent?.(selectedId)??selectedId===origin)return;const destination=selectedId;afterClose=()=>callbacks.travelMap(destination);dialog.close();};
  $('#map-fit').onclick=()=>view?.fit?.();$('#map-zoom-out').onclick=()=>view?.zoomBy?.(.5);$('#map-zoom-in').onclick=()=>view?.zoomBy?.(2);
  const host=$('#map-viewport'),listButton=$('#map-list-toggle');
  const preferList=globalThis.matchMedia?.('(max-width: 480px) and (orientation: portrait)')?.matches??false;
  let listMode=preferList;
  function updateMapHelp(){
   if(mapFailed)return;
   $('#map-help').textContent=listMode?'장소를 고른 뒤 여기로 가기를 눌러요.':view?'건물이나 장소 이름을 고른 뒤 이동해요 · 끌어서 이동, 휠로 확대':'작은 마을을 펼치는 중…';
  }
  function showMapMode(){
   host.classList.toggle('map-list-mode',listMode);
   listButton.setAttribute('aria-pressed',String(listMode));
   listButton.textContent=listMode?'입체 지도로 보기':'목록으로 보기';
   $('#map-zoom-controls').hidden=listMode;
   updateMapHelp();
  }
  listButton.onclick=()=>{listMode=!listMode;showMapMode();};
  showMapMode();
  const fallback=()=>{if(closed)return;mapFailed=true;$('#map-zoom-out').disabled=true;$('#map-zoom-in').disabled=true;$('#map-fit').disabled=true;host.classList.remove('map-ready');$('#map-help').textContent='입체 지도를 열지 못했어요. 장소 이름을 골라 이동할 수 있어요.';listButton.hidden=true;};
  const loadView=callbacks.loadMapView??(()=>import('./map-view.js'));
  Promise.resolve().then(loadView).then(module=>{if(closed)return;view=module.mountMapView(host,{roomId:origin,position:callbacks.getPosition?.(),selectedId,onSelect:select,onZoomChange:zoom=>{if(!closed)$('#map-zoom-readout').textContent=`${Math.round(zoom*100)}%`;},onFailure:fallback});if(closed){view.dispose();view=null;return;}if(!mapFailed){updateMapHelp();$('#map-zoom-out').disabled=$('#map-zoom-in').disabled=typeof view.zoomBy!=='function';$('#map-fit').disabled=typeof view.fit!=='function';}}).catch(fallback);
  select(origin);
  const focusedPlace=listMode?mapLandmarkFor(origin):origin;
  content.querySelector(`[data-map-place="${focusedPlace}"]`)?.focus({preventScroll:true});
 }
 function daybook(){
  if(!canOpenModal())return false;
  const progress=callbacks.getProgress(),found=progress.discoveryIds??[],entries=daybookDiscoveries(found);
  const cards=memoryCards(found);
  const collected=entries.filter(([id])=>found.includes(id)).sort(([a],[b])=>found.indexOf(b)-found.indexOf(a)),unopened=entries.filter(([id])=>!found.includes(id));
  const library=progress.library??initialLibrary(),borrowed=library.borrowedBookId?BOOKS[library.borrowedBookId]:null;
  const gardenVisit=gardenNextVisit(progress);
  open(`<button class="modal-x" data-close aria-label="작은 하루 기록 닫기">×</button><span class="map-eyebrow">별빛 마을에서 보낸 시간</span><h2 id="modal-title">도름이의 작은 하루</h2>
   ${memoryAlbum(cards)}
   <section class="garden-summary"><h3>우리 꽃밭</h3><p>${gardenMessage(progress.garden)}</p><p>모은 꽃잎 ${progress.garden?.petals??0}개 · 집의 꾸미기에서 들꽃 꽃병과 꽃 리스를 만들어요</p><p class="caption">쉬어 가도 시들지 않아요. 이 브라우저에 함께 저장돼요.</p>${gardenVisit?`<button id="daybook-garden" class="secondary">${escapeHTML(gardenVisit.label)}</button>`:''}</section>
   <p class="daybook-count">간직한 순간 ${collected.length}개</p>
   ${collected.length?`<ol class="daybook-pages" aria-label="간직한 순간">${collected.map(([,d])=>`<li class="found"><span>${d.place}</span><h3>${d.title}</h3><p>${d.text}</p></li>`).join('')}</ol>`:`<section class="daybook-empty"><h3>아직 펼치지 않은 작은 하루</h3><p>벤치에서 쉬거나 책을 읽다 보면, 마음에 남은 순간이 이곳에 찾아와요. 오늘은 산책만 해도 좋아요.</p><button id="daybook-guide" class="secondary">쉬어 갈 곳 찾아보기</button></section>`}
   ${unopened.length?`<details class="daybook-possibilities"><summary>다른 곳에는 어떤 순간이 있을까요?</summary><p class="caption">궁금할 때만 펼쳐 보세요. 정해진 순서나 기한은 없어요.</p><ul class="daybook-pages">${unopened.map(([,d])=>`<li class="unfound"><span>${d.place}</span><h3>아직 펼치지 않은 순간</h3><p>이곳의 물건 곁에서 잠깐 시간을 보내 보세요.</p></li>`).join('')}</ul></details>`:''}
   <section class="library-daybook"><h3>도서관 책갈피</h3><p>${borrowed?`빌린 책: ${borrowed.title}`:'지금 빌린 책은 없어요'}</p>${borrowed?`<p>${borrowed.text}</p>`:''}<p class="caption">읽은 이야기 ${library.readBookIds.length}개 · 대출과 반납은 도서관 입구에서 해요</p></section>
   <p class="caption">기록은 이 브라우저에 저장돼요. 브라우저 데이터를 지우면 사라질 수 있어요.</p>`,'daybook');
  content.querySelectorAll('[data-memory-stop]').forEach(button=>button.onclick=()=>{
   const stop=cards.next?.missing.find(s=>s.activityId===button.dataset.memoryStop);
   if(stop)api.switchTo(()=>callbacks.travelMap(stop.roomId,stop));
  });
  content.querySelector('#daybook-garden')?.addEventListener('click',()=>api.switchTo(async()=>{
   const arrived=await callbacks.travelMap(gardenVisit.roomId,gardenVisit);
   if(arrived&&gardenVisit.decorationId)decorate();
  }));
  content.querySelector('#daybook-guide')?.addEventListener('click',()=>api.switchTo(()=>guide('rest')));
 }
 function gatheredRecipes(){if(!canOpenModal())return false;const p=callbacks.getProgress(),bag=materialBag(p);open(`<button class="modal-x" data-close aria-label="사과 요리 장식 닫기">×</button><h2 id="modal-title">수확한 사과로 만들어요</h2><p>사과 ${bag.apple}개를 보관 중이에요. 한 번 완성하면 집에 놓고 오래 간직하는 요리 장식이에요.</p><div class="craft-recipes">${Object.entries(GATHERING_RECIPES).filter(([,r])=>r.roomId==='homeKitchen').map(([id,r])=>`<button data-gathered-recipe="${id}"><strong>${r.label}</strong><span>${p.ownedItemIds.includes(id)?'완성 · 배치와 보관':'사과 '+r.cost+'개 · 재료 담기 → 섞기 → 완성'}</span></button>`).join('')}</div><p class="caption">기존 레시피 실험실의 재료는 그대로 자유롭게 실험할 수 있어요.</p>`,'gathered-recipes');content.querySelectorAll('[data-gathered-recipe]').forEach(b=>b.onclick=()=>api.switchTo(()=>callbacks.prepareRecipe?.(b.dataset.gatheredRecipe)));}
 function natureGuide(){if(!canOpenModal())return false;open(natureGuideHTML(callbacks.getProgress().fishing),'nature-guide');}
 function materials(){if(!canOpenModal())return false;if(callbacks.showCafePouch?.())return;const p=callbacks.getProgress(),bag=materialBag(p),season=callbacks.getWorldSeason?.();open(`<button class="modal-x" data-close aria-label="재료가방 닫기">×</button><h2 id="modal-title">산책 재료가방</h2>${cafeFoodBagHTML(p)}<h3>요리·꾸미기 재료</h3><div class="material-counts">${visibleCafeMaterials(bag,{produceReady:callbacks.isProduceReady?.()===true}).map(([id,n])=>`<p><span>${MATERIAL_LABELS[id]}</span><strong>${n}${id==='pondFish'||id==='seaFish'?'마리':'개'}</strong></p>`).join('')}</div><button class="nature-guide-link" id="bag-nature-guide">도름이 자연도감 · ${Object.values(p.fishing.counts).filter(n=>n>0).length}/4 발견</button><p>연못 양쪽과 마을 동남쪽·캠핑장 남쪽 물가의 그림 팻말을 찾아보세요. 자리마다 자주 만나는 물고기가 달라요.</p><h3>다시 준비되는 곳</h3><ul class="gathering-list">${Object.entries(MATERIAL_NODES).map(([id,r])=>`<li><span>${r.label}</span><strong>${!gatheringAvailable(id,season)?'가을에 주워요':gatheringReady(p.gathering.nodes[id])?'채집할 수 있어요':`새 놀이 ${p.gathering.nodes[id].moments.length}/3`}</strong></li>`).join('')}</ul><p>공원 나무에 가까이 가서 사과를 따고, 광장 남쪽 모래 해변에서 조개를 주워요. 채집 후 서로 다른 놀이 세 가지를 새로 완료하면 그곳이 다시 준비돼요.</p><p class="caption">낙엽은 한국 달력의 마을 가을에 서쪽 사과나무 아래에서 주워요. 텃밭 놀이 계절·실제 날씨와 별개예요. 모아 둔 낙엽과 액자는 계절이 바뀌어도 남아요.</p><h3>한 번 만들어 오래 간직해요</h3><ul class="gathering-list">${Object.entries(GATHERING_RECIPES).map(([id,r])=>`<li><span>${r.label}<small>${r.roomId==='homeKitchen'?'집 주방':'공방'} · ${MATERIAL_LABELS[r.material]} ${r.cost}개</small></span><strong>${p.ownedItemIds.includes(id)?'완성 · 보관 중':'아직 만들지 않았어요'}</strong></li>`).join('')}</ul><p class="caption">주스 트레이와 잼 병도 먹어 없어지는 음식이 아니라 집에 놓고 간직하는 장식이에요. 재료와 완성한 장식은 브라우저에 함께 보관돼요.</p><p class="caption">꽃밭은 물 주기 뒤 서로 다른 놀이 두 가지로 자라요. 꽃잎은 재료가방에도 같은 수량으로 보여요.</p>`,'materials-bag');content.querySelector('#bag-nature-guide').onclick=()=>api.switchTo(natureGuide);}
 function weather(){let cleanup;const ok=open('<button class="modal-x" data-close aria-label="지역 날씨 닫기">×</button><h2 id="modal-title">지역 날씨</h2><div data-weather-settings></div>','weather-settings',()=>cleanup?.());if(ok)cleanup=callbacks.mountWeatherSettings?.(content.querySelector('[data-weather-settings]'));}
 function welcome(){
  try{if(preferenceStorage.getItem('dormi.welcome.v1')==='seen')return;}catch{}
  if(!canOpenModal()||dialog.open)return;
  open(`<button class="modal-x" data-close aria-label="시작 안내 닫기">×</button><img class="welcome-doreumi" src="brand/icon-192.png" width="72" height="72" alt="도름이"><span class="map-eyebrow">DORM VILLAGE</span><h2 id="modal-title" tabindex="-1" autofocus>도름마을</h2><p class="welcome-lead">도름이와 함께 어디부터 가 볼까요?</p><p class="caption">정해진 순서가 없어요. 잠깐 쉬었다 가도 좋아요.</p><div class="modal-actions welcome-actions"><button class="primary" data-close>마을 둘러보기</button><button class="secondary" id="welcome-guide">놀이 안내</button></div><div class="welcome-routes"><button data-welcome-place="park"><strong>느긋하게 산책</strong><span>꽃밭에 물 주기 · 연못 낚시</span></button><button data-welcome-learn><strong>호기심을 따라</strong><span>로봇 공방 · 그림 · 악기</span></button><button data-welcome-place="amusementIsland"><strong>구름섬으로 여행</strong><span>회전목마 · 바이킹 · 카트</span></button></div><div class="welcome-controls"><p><strong>컴퓨터</strong> 방향키·WASD로 이동, E로 놀이</p><p><strong>휴대폰·태블릿</strong> 왼쪽 스틱으로 이동, 오른쪽 행동 버튼</p></div><p class="caption">가입 없이 놀아요. 기록은 이 주소의 현재 브라우저에만 저장돼요.</p>`,'village-welcome',()=>{try{preferenceStorage.setItem('dormi.welcome.v1','seen');}catch{}});
  content.querySelectorAll('[data-welcome-place]').forEach(button=>button.onclick=()=>api.switchTo(()=>callbacks.travelMap(button.dataset.welcomePlace,button.dataset.welcomePlace==='park'?parkStart(callbacks.getProgress?.()?.garden):{activityId:'amusementIsland.carousel',arrival:'회전목마에 앉아 구름섬을 둘러봐요'})));
  content.querySelector('[data-welcome-learn]').onclick=()=>api.switchTo(()=>guide('learn'));
  $('#welcome-guide').onclick=()=>api.switchTo(guide);
 }
 function guide(initialMood='all'){
  if(!canOpenModal())return;
  const starts=GUIDE_STARTS.map(s=>s.roomId==='park'?parkStart(callbacks.getProgress?.()?.garden):s);
  const places=Object.values(ROOMS).filter(r=>r.map);let mood=GUIDE_MOODS.some(m=>m.id===initialMood)?initialMood:'all';
  open(`<button class="modal-x" data-close aria-label="놀이 안내 닫기">×</button><span class="map-eyebrow">도름마을 산책 수첩</span><h2 id="modal-title">오늘 하고 싶은 놀이</h2><p class="guide-intro">하나만 해도 괜찮아요. 나만의 속도로 골라 보세요.</p><div class="guide-moods" role="group" aria-label="하고 싶은 활동">${GUIDE_MOODS.map(m=>`<button data-guide-mood="${m.id}" aria-pressed="${m.id==='all'}">${m.label}</button>`).join('')}</div><label class="guide-search">장소나 놀이 찾기<input id="guide-search" type="search" placeholder="예: 피아노, 낚시, 코딩" autocomplete="off"></label><section id="guide-starts" class="guide-starts" aria-label="처음이라면 하나만"><h3>처음이라면, 여기부터</h3>${starts.map(p=>`<button data-guide-start="${p.roomId}" data-guide-start-mood="${p.mood}"><span><strong>${p.title}</strong><small>${p.time}</small></span><span>${p.note}</span></button>`).join('')}<p class="caption">시간은 대략적인 방문 길이예요. 언제든 쉬거나 나가도 괜찮아요.</p></section><p class="caption">도착한 곳에서 물건 가까이 가서 행동 버튼을 눌러요. 놀이의 나가기 버튼이나 E·Esc로 마칠 수 있어요.</p><p id="guide-count" class="caption" role="status" aria-live="polite"></p><div id="guide-places" class="guide-places"></div><div id="guide-empty" hidden><p role="status">찾는 놀이가 없어요. 다른 낱말로 찾아보거나 모든 장소를 둘러보세요.</p><button id="guide-reset" class="secondary">모든 장소 보기</button></div><details class="guide-about"><summary>조작 · 저장 · 이용 안내</summary><p>컴퓨터는 방향키·WASD로 이동하고 E로 놀이해요. 휴대폰과 태블릿은 왼쪽 스틱으로 움직이고 오른쪽 행동 버튼을 눌러요. 화면이 버벅이면 메뉴 → 설정 → 화면 품질을 ‘가볍게’로 바꿔 보세요.</p><p>별, 발견한 순간, 재료와 꾸미기는 자동 저장돼요. 사진과 그림도 이 브라우저에 보관돼요. 다른 기기로 자동으로 이어지지 않으며, 브라우저 데이터를 지우거나 비공개 창을 닫으면 기록이 사라질 수 있어요. 여러 탭 중 한 탭에서만 진행을 저장해요.</p><p>교실의 짧은 활동은 관찰하고 생각해 보는 탐색 놀이예요. 실제 날씨는 설정에서 연결했을 때만 선택한 도시를 날씨 제공자에게 요청해요.</p><p>도름이 © 아인T · <a href="licenses/doreumi-assets.md" target="_blank" rel="noopener">CC BY-NC 4.0</a><br><a href="credits.html" target="_blank" rel="noopener">제작 출처와 오픈소스 안내</a></p></details>`,'village-guide');
  const travel=(id,options)=>api.switchTo(()=>callbacks.travelMap(id,options));
  const render=()=>{const query=$('#guide-search').value.trim(),filtered=guidePlaces(places,{query,mood,hints:ROOM_HINTS});$('#guide-empty').hidden=filtered.length>0;$('#guide-starts').hidden=!!query;content.querySelectorAll('[data-guide-start]').forEach(b=>{b.hidden=mood!=='all'&&b.dataset.guideStartMood!==mood;});$('#guide-count').textContent=`${filtered.length}곳 · ${GUIDE_MOODS.find(m=>m.id===mood).label}`;content.querySelectorAll('[data-guide-mood]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.guideMood===mood)));$('#guide-places').innerHTML=filtered.map(r=>{const matches=(r.interactables??[]).map(t=>t.label??'').filter(t=>guideQueryMatches(t,query));return `<button data-guide-place="${r.id}"><strong>${escapeHTML(r.label)}</strong><span>${escapeHTML(query&&matches.length?matches.slice(0,3).join(' · '):ROOM_HINTS[r.id]??r.map.caption??'둘러보기')}</span><small>${(callbacks.isMapDestinationCurrent?.(r.id)??r.id===currentRoomId)?'지금 여기':'이곳으로 가기 →'}</small></button>`;}).join('');content.querySelectorAll('[data-guide-place]').forEach(b=>b.onclick=()=>travel(b.dataset.guidePlace));};
  content.querySelectorAll('[data-guide-mood]').forEach(b=>b.onclick=()=>{mood=b.dataset.guideMood;render();});content.querySelectorAll('[data-guide-start]').forEach(b=>b.onclick=()=>travel(b.dataset.guideStart,starts.find(start=>start.roomId===b.dataset.guideStart)));
  $('#guide-reset').onclick=()=>{mood='all';$('#guide-search').value='';render();$('#guide-search').focus();};$('#guide-search').oninput=render;render();
 }
 function settings(){if(!canOpenModal())return false;const state=callbacks.getProgress();open(`<button class="modal-x" data-close aria-label="설정 닫기">×</button><h2 id="modal-title">잠깐 쉬어가기</h2><p>진행은 이 기기의 이 브라우저에만 남아요. 사이트 데이터 삭제나 비공개 탐색 종료 시 사라질 수 있어요.</p><p class="preview-caption">${saveMessages[saveStatus]}</p><div class="settings-list"><label>화면 품질<select id="quality"><option value="auto">자동</option><option value="low">가볍게</option><option value="medium">보통</option><option value="high">선명하게</option></select></label><label>안내창 자동 표시<input id="show-guidance" type="checkbox" aria-describedby="guidance-help"></label><p class="caption" id="guidance-help">접은 안내는 활동 안내에서 다시 볼 수 있어요. 행동 버튼과 저장 경고는 계속 보여요.</p><button class="secondary" id="settings-guide">놀이 안내와 제작 출처</button><button class="secondary" id="return-entry">입구로 돌아가기</button><button class="danger" id="request-reset">저장 지우고 처음부터</button></div><p class="caption">산책 화면: ${SKY_NOTE} 하늘 보기의 ‘계산한 하늘’은 선택한 장소·시각의 천체 위치와 달 위상을 계산해요.</p><p class="caption">방향키·WASD 이동 / Shift 달리기 / Space 점프 / E 행동·나가기 / Esc 나가기 / M 지도 / R 시점 복원<br>휴대폰: 스틱 끝까지 밀어 달리기 / 점프 버튼 / 빈 화면 드래그로 둘러보기</p>`);
  $('#show-guidance').checked=showGuidance;$('#show-guidance').onchange=e=>{showGuidance=!!e.target.checked;writeGuidancePreference(preferenceStorage,showGuidance);document.body?.setAttribute?.('data-guidance',showGuidance?'on':'off');if(!showGuidance)activityHelpHidden=true;syncActivityGuide();callbacks.guidanceChanged?.();};
  $('#settings-guide').onclick=()=>api.switchTo(guide);$('#quality').value=state.settings.quality;$('#quality').onchange=e=>callbacks.quality(e.target.value);$('#return-entry').onclick=()=>{afterClose=callbacks.returnEntry;dialog.close();};$('#request-reset').onclick=()=>{afterClose=confirmReset;dialog.close();};
 }
 function confirmReset(){if(!canOpenModal())return false;open(`<h2 id="modal-title">처음부터 다시 놀까요?</h2><p>모은 별, 별등, 꽃밭, 꽃잎, 사과·조개·물고기 재료와 채집·낚시 기록, 포장한 빵·음료와 먹은 기록, 텃밭·과일나무의 돌봄·수확 상태와 놀이 계절, 만든 장식, 집의 배치와 작은 하루 기록, 도서관 책갈피, 케이크, 편지와 사진 액자, 그림·수식 칠판 초안이 모두 지워져요. 기본 화분과 액자는 남고 마을 광장에서 다시 시작해요.</p><p id="reset-error" role="alert" hidden></p><div class="modal-actions"><button class="secondary" data-close autofocus>취소</button><button class="danger" id="confirm-reset">저장 지우기</button></div>`);$('#confirm-reset').onclick=async()=>{const generation=modalGeneration,button=$('#confirm-reset');button.disabled=true;const ok=await callbacks.reset();if(!dialog.open||modalGeneration!==generation)return;if(ok)dialog.close();else{$('#reset-error').hidden=false;$('#reset-error').textContent=saveStatus==='reset-incomplete'?'놀이는 초기화했지만 이전 백업이나 사진·그림 파일 정리가 끝나지 않았어요. 다시 눌러 마무리해 주세요.':'초기화하지 못했어요. 저장을 사용할 수 있는지 확인한 뒤 다시 시도해 주세요.';button.disabled=false;}};}
 function decorate(){if(!canOpenModal())return false;
  let original=callbacks.getProgress();let slotId='home.table',itemId=original.placements[slotId]??'plant',draft=original;
  open(`<button class="modal-x" data-close aria-label="꾸미기 취소">×</button><h2 id="modal-title">우리 집에 작은 변화</h2><section class="garden-summary"><h3>꽃잎으로 만들기</h3><p id="flower-materials" role="status" aria-live="polite"></p><p id="craft-result" role="status" aria-live="polite"></p><div class="craft-recipes" id="craft-recipes"></div><p class="caption">만든 장식은 보관돼요. 아래에서 자리를 골라 놓아 주세요.</p></section><h3>1. 놓을 자리</h3><div class="choice-row" id="slots"></div><h3>2. 놓을 물건</h3><div class="choice-row" id="items"></div><p class="preview-caption" id="placement-preview"></p><div class="modal-actions"><button class="secondary" data-close>취소</button><button class="primary" id="place-item">놓기</button></div>`,'decoration',()=>callbacks.preview(callbacks.getProgress().placements));
  function render(){
   const petals=original.garden?.petals??0;
   $('#flower-materials').textContent=`모은 꽃잎 ${petals}개 · 공원 꽃밭을 키워 수확해요`;
   $('#craft-recipes').innerHTML=Object.entries(FLOWER_RECIPES).map(([id,recipe])=>{const owned=original.ownedItemIds.includes(id);return `<button data-craft="${id}" ${owned||petals<recipe.cost||callbacks.canSave?.()===false?'disabled':''}><strong>${recipe.label}</strong><span>${owned?'만들었어요':`꽃잎 ${recipe.cost}개로 만들기`}</span></button>`;}).join('');
   content.querySelectorAll('[data-craft]').forEach(button=>button.onclick=()=>{const id=button.dataset.craft;const ok=callbacks.decorate({type:'CRAFT_ITEM',itemId:id});original=callbacks.getProgress();if(ok!==false&&original.ownedItemIds.includes(id)){itemId=id;}render();$('#craft-result').textContent=ok===false?'저장하지 못해 재료를 쓰지 않았어요':`${ITEM_LABELS[id]}을 만들었어요! 놓을 자리를 골라요`;content.querySelector(`[data-item="${id}"]`)?.focus({preventScroll:true});});
   $('#slots').innerHTML=Object.entries(SLOTS).map(([id,p])=>`<button data-slot="${id}" aria-pressed="${slotId===id}">${p.label}</button>`).join('');
   $('#items').innerHTML=Object.entries(ITEM_LABELS).map(([id,label])=>`<button data-item="${id}" aria-pressed="${itemId===id}" ${original.ownedItemIds.includes(id)?'':'disabled'}>${label}${original.ownedItemIds.includes(id)?'':' 🔒'}</button>`).join('')+`<button data-item="" aria-pressed="${!itemId}">비우기</button>`;
   content.querySelectorAll('[data-slot]').forEach(b=>b.onclick=()=>{slotId=b.dataset.slot;render();content.querySelector(`[data-slot="${slotId}"]`)?.focus({preventScroll:true});});content.querySelectorAll('[data-item]').forEach(b=>b.onclick=()=>{itemId=b.dataset.item;render();content.querySelector(`[data-item="${itemId}"]`)?.focus({preventScroll:true});});
   draft=reduceProgress(original,itemId?{type:'PLACE_ITEM',slotId,itemId}:{type:'REMOVE_ITEM',slotId});callbacks.preview(draft.placements);
   const old=original.placements[slotId],elsewhere=Object.entries(original.placements).some(([s,i])=>s!==slotId&&i===itemId);
   $('#placement-preview').textContent=!itemId?'이 자리를 비워요. 물건은 계속 가지고 있어요.':old&&old!==itemId?`${ITEM_LABELS[old]} 대신 ${ITEM_LABELS[itemId]}을 놓아요. 기존 물건은 보관돼요.`:elsewhere?`${ITEM_LABELS[itemId]}을 이 자리로 옮겨요.`:`${SLOTS[slotId].label}에 ${ITEM_LABELS[itemId]} 미리보기`;
   $('#place-item').textContent=itemId?(old&&old!==itemId?`${ITEM_LABELS[old]} 보관하고 바꾸기`:'여기에 놓기'):'보관함으로 돌려놓기';$('#place-item').disabled=draft===original||callbacks.canSave?.()===false;
  }
  render();$('#place-item').onclick=()=>{const ok=callbacks.decorate(itemId?{type:'PLACE_ITEM',slotId,itemId}:{type:'REMOVE_ITEM',slotId});if(ok===false){$('#craft-result').textContent='저장하지 못해 배치를 바꾸지 않았어요';return;}dialog.close();};
 }
 if($('#play-guide'))$('#play-guide').onclick=guide;if($('#nature-guide'))$('#nature-guide').onclick=natureGuide; if($('#materials-bag'))$('#materials-bag').onclick=materials;if($('#bgm-toggle'))$('#bgm-toggle').onclick=()=>callbacks.toggleBgm?.();if($('#sky-open'))$('#sky-open').onclick=sky;$('#daybook').onclick=daybook;$('#village-map').onclick=map;if($('#weather-open'))$('#weather-open').onclick=weather;$('#settings').onclick=settings;$('#action').onclick=()=>callbacks.interact();$('#camera-reset').onclick=callbacks.toggleCamera??callbacks.resetCamera;if($('#camera-home'))$('#camera-home').onclick=callbacks.resetCamera;for(const[id,angle]of [['camera-left',-Math.PI/6],['camera-right',Math.PI/6]])if($('#'+id))$('#'+id).onclick=()=>callbacks.rotateCamera?.(angle);if($('#camera-tilt'))$('#camera-tilt').oninput=e=>callbacks.setCameraTilt?.(Number(e.target.value));for(const[id,delta]of[['camera-tilt-down',-3],['camera-tilt-up',3]])if($('#'+id))$('#'+id).onclick=()=>callbacks.tiltCamera?.(delta);if($('#zoom-out'))$('#zoom-out').onclick=()=>callbacks.zoomCamera?.(.5);if($('#zoom-in'))$('#zoom-in').onclick=()=>callbacks.zoomCamera?.(2);$('#save-retry').onclick=()=>['conflict','unavailable','read-only','migration-failed'].includes(saveStatus)?location.reload():saveStatus==='failed'?callbacks.retrySave():settings();
 return api;
}
