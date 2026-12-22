// Renders the current Genesis React/Electron interface with clean demonstration data.
// No production settings, memories, credentials, microphone or model calls are used.
const { app, BrowserWindow, ipcMain, session } = require('electron');
// One picture pixel per page pixel on every computer, whatever its Windows display scaling.
app.commandLine.appendSwitch('force-device-scale-factor', '1');
const fs = require('node:fs'), path = require('node:path'), { createRequire } = require('node:module');
const { execFileSync } = require('node:child_process');
const crypto = require('node:crypto');
const genesis = path.resolve(__dirname, '../../../Genesis');
const frontend = path.join(genesis, 'frontend');
const req = createRequire(path.join(frontend, 'package.json'));
const { seedThread } = require(path.join(frontend, 'electron/sync-fixture.cjs'));
const textDump = process.env.TUTORIAL_TEXT_DUMP || '';
const out = path.resolve(__dirname, '../assets/screens');
const run = path.join(genesis, '.audit-runtime/tutorial-capture');
fs.mkdirSync(out, { recursive: true }); fs.mkdirSync(run, { recursive: true });
app.setPath('userData', path.join(run, 'profile'));
const defaults = JSON.parse(fs.readFileSync(path.join(genesis, 'backend/genesis/defaults/settings.json'), 'utf8'));
const presets = JSON.parse(fs.readFileSync(path.join(genesis, 'backend/genesis/defaults/model_presets.json'), 'utf8')).presets;
const snippet = 'from openai import OpenAI\nclient = OpenAI(base_url="https://api.example.com/v1", api_key="YOUR_API_KEY")\nresponse = client.chat.completions.create(\n    model="your-model-name",\n    temperature=0.7,\n    max_tokens=4096,\n    seed=42\n)';
const parser = path.join(genesis, 'backend/genesis/llm/snippet_import.py');
const parsed = JSON.parse(execFileSync(path.join(genesis, 'backend/.venv/Scripts/python.exe'), ['-B', '-c', 'import runpy,json,sys; m=runpy.run_path(sys.argv[1]); print(json.dumps(m["parse_snippet"](sys.argv[2])))', parser, snippet], { encoding: 'utf8', windowsHide: true }));
fs.writeFileSync(path.join(out, '../parsed-example.json'), JSON.stringify(parsed, null, 2));
const demo = { ...defaults, voice_enabled: true, tts_provider: 'piper', stt_provider: 'whisper', stt_model: 'auto', stt_device: 'auto', stt_languages: ['en'], piper_voice: 'en_US-amy-medium', vision_model: 'vision-demo', vision_provider: 'auto', mission_enabled: true, screen_control: 'ask', raw_config_enabled: false };
const shipped = id => presets.find(p => p.id === id) || (() => { throw Error('No shipped preset ' + id) })();
const LOCAL = { id: 'demo-local', label: 'Qwen 4 35B (this computer)', provider: 'llama', local: true, model: shipped('nvidia-qwen4-35b').model, llama_model_path: 'C:\\Models\\Qwen4-35B.gguf', url: 'http://127.0.0.1:8080/v1', context_window: 65536, context_window_enabled: true, temperature: 0.3, temperature_enabled: true, max_output: 8192, max_output_enabled: true, top_p: 0.9, top_p_enabled: true, top_k: 40, top_k_enabled: true };
const PICTURES = shipped('claude-haiku-5-5');
presets.unshift(LOCAL);
Object.assign(demo, { active_preset: LOCAL.id, provider: 'llama', llama_model: LOCAL.model, llama_model_path: LOCAL.llama_model_path, companion_backup_model: '', temperature: 0.3, temperature_enabled: true, max_output: 8192, max_output_enabled: true, context_window_enabled: true, top_p_enabled: true, top_k_enabled: true, vision_model: PICTURES.id, vision_provider: 'preset', context_window: 65536 });
const providerDefaults = { ollama: {local:true,has_url:true,needs_key:false,url:'http://127.0.0.1:11434',model:''}, llama:{local:true,has_url:true,needs_key:false,url:'http://127.0.0.1:8080/v1',model:'local-model'}, nvidia:{local:false,has_url:true,needs_key:true,url:'https://integrate.api.nvidia.com/v1'}, nebius:{local:false,has_url:true,needs_key:true,url:'https://api.tokenfactory.nebius.com/v1'}, anthropic:{local:false,has_url:false,needs_key:true,url:'https://api.anthropic.com/v1'}, custom:{local:false,has_url:true,needs_key:true,url:'https://api.example.com/v1'} };
const entry = `
import React from 'react'; import { createRoot } from 'react-dom/client';
import {ShellProvider, ShellRouter} from './shells/ShellRouter';
import {VoicePresentationProvider, useVoicePresentation} from './shells/voicePresentation';
import {SetupFlow} from './components/setup/SetupFlow';
import {sync} from './lib/sync/client';
import {useStore} from './store'; import {OwnerRequests} from './components/OwnerRequests'; import {api} from './lib/api'; import {TitleBar} from './components/Shell'; import './styles.css';
import {loadVoiceStatus} from './lib/voice';
const PICTURES_MODEL=${JSON.stringify(PICTURES.model)};
const demo=${JSON.stringify(demo)}, presets=${JSON.stringify(presets)}, pd=${JSON.stringify(providerDefaults)};
localStorage.setItem('genesis-shell','modern');localStorage.setItem('genesis-modern-activity','false');
Object.keys(api).forEach(k=>{if(typeof api[k]==='function') api[k]=async()=>({ok:true})});
window.addEventListener('unhandledrejection',e=>{e.preventDefault();console.warn('unhandled '+(e.reason&&e.reason.message))});
const clone=x=>JSON.parse(JSON.stringify(x));
const flowJob={running:false,stage:'',message:'',pct:null,done:false,error:'',warning:'',smaller:null,model:'',label:''};
const flow={steps:{brain:'open',voice:'open',browser:'open',phone:'open'},first_open:'brain',show:true,job:flowJob,
 online:{anthropic:'claude-sonnet-5-6',openai:'gpt-6.2-sol',google:'gemini-4-neon',nebius:'nvidia/Nemotron-3.5-Super-VL',nvidia:'nvidia/nemotron-3.5-super-vl-120b-a12b'},
 status:{configured:false,provider:'llama',model:'',detail:'no model yet'},
 extras:{show:true,local_ai_intent:'',provider:'llama',installer:{browsers:null,phone:false},
  voice:{effective:'base',auto_target:'large-v3-turbo',device:'cpu',device_choice:'auto',gpu:{gpu:null,libraries:false,local_ai:true,pack_mb:391,downloading:false,progress:null,error:''},offer:{model:'large-v3-turbo',size_mb:1547,ram_gb:32,cores:16,installed:false,downloading:false,answered:'',show:true},models:[{name:'large-v3-turbo',installed:false,downloading:false,progress:null,error:'',size_mb:1547}]},
  browsers:{default:'chrome',folder:'Genesis data folder',bridge_error:'',browsers:[{key:'chrome',name:'Google Chrome',supported:true,default:true,connected:false,paired_before:false,extensions_page:'chrome://extensions'}]},
  phone:{paired:false,apk_url:'https://example.invalid/Genesis-Android.apk'}},
 brain:{first:'local',local_ok:true,why_online:'',accelerated:true,machine:'Example graphics card with 8 GB, 32 GB memory',
  model:{id:'qwen4-35b',label:'Qwen 4 35B-A3B',file:'Qwen4-35B.gguf',size_gb:18.2,window:131072,where:'on the graphics card and partly in memory',present:false,measured:false,measured_on:'',available:true},
  engine:{installed:false,build:'cuda'},disk:{ok:true,need_gb:19.8,free_gb:240,message:''},notes:[],ollama:{found:false,models:[]},strata:{offer:true,found:false}}};
api.setupFlow=async()=>({...clone(flow),strata_job:{running:false}});
api.getAdvisors=async()=>{throw Error('not set up in this example')};api.getAdvisorModels=api.getAdvisors;
api.strata=async()=>({found:false,folder:'',models:[]});
api.getSettings=async()=>({settings:{...demo},presets,provider_defaults:pd,active_preset:demo.active_preset});
api.settingDefaults=async()=>({defaults:Object.fromEntries(Object.entries(demo).filter(([k,v])=>['boolean','number','string'].includes(typeof v)))});
api.engines=async()=>({machine:{gpu:'Example graphics card',vram_gb:8,vram_free_gb:6,ram_gb:32,ram_free_gb:20,cores:16},gate:{fallbacks:[]},sources:{},engines:[]});
api.getWake=async()=>({enabled:false,available:true,next_ts:null,next_what:'',next_text:'',armed_ts:null,reason:'off',on_battery:false,windows_allows:null,woke_at:null,woke_for:'',holding:false});
api.getWakeSetup=async()=>({sleep_kind:'S3',timers:{checks:[],ready:true,proven:false,text:'Ready to wake this computer'},phone:{checks:[],ready:true,proven:false,text:'Ready to wake from the phone'}});
api.getEmailSettings=async()=>({configured:false,address:'',from_name:'',username:'',imap_server:'',imap_port:993,smtp_server:'',smtp_port:587,has_password:false,presets:[]});
api.visionAddOptions=async()=>({providers:[],catalogue:[],engine_installed:false,machine:{gpu:'Example graphics card',vram_gb:8,vram_free_gb:6,ram_gb:32,ram_free_gb:20,cores:16}});
api.getMedia=async()=>({gpu:null,free_disk_gb:120,gpu_holder:'',backends:[],jobs:[]});
api.llamaRuntime=async()=>({loaded:false,server_running:false});
api.missionRoleProblems=async()=>({problems:[]});
api.googleSignIn=async()=>({open:false,checking:false,browser:'Google Chrome',own_window:false,result:{}});
api.memoryCore=async()=>({enabled:true,built_at:null,small:'',text:'What you always know\\n\\nYou like short shopping lists.\\nYour herb garden is on the kitchen window.\\nThis week: you planned a birthday invitation together.'});
api.putSettings=async(patch)=>{Object.assign(demo,patch);return {ok:true,settings:demo}};
api.getPresets=async()=>({presets,provider_defaults:pd});
api.createPreset=async(p)=>({presets:[...presets,p],preset:p});
api.reasoningCapability=async()=>({supported:false,levels:[]});
api.voiceStatus=async()=>({enabled:true,stt_provider:'whisper',tts_provider:'piper',effective_tts_provider:'piper',tts_voice:'en_US-amy-medium',stt_ready:true,tts_ready:true,voice:'en_US-amy-medium',autospeak:'on_request'});
loadVoiceStatus();
api.visionStatus=async()=>({supported:true,capability:'vision',source:'picture model',reason:'',provider:'anthropic',model:PICTURES_MODEL,route:'picture',strategy:'',fallback:{configured:true,selected:true,supported:true,provider:'anthropic',model:PICTURES_MODEL,reason:''},choice:'separate',main:{provider:'llama',model:'Qwen 4 35B',reads:'text',how:'',reason:'this model file has no picture part',checked:null},picture:{id:demo.vision_model,exists:true,label:'Claude Haiku 5.5 (Anthropic)',provider:'anthropic',model:PICTURES_MODEL,side:false,swaps_main:false,how:'',reads:'vision',checked:null},line:'Pictures are read by Claude Haiku 5.5 (Anthropic).',checked:null,side:{},label:''});
api.serverCache=async()=>({notices:[],env:{set_by_genesis:false}});
api.memoryStats=async()=>({counts:{episodic:25,semantic_total:12,procedural:5,working:2},backend:'LanceDB',embedding:'local',embedder:'local'});
api.speechModels=async()=>({current:'auto',auto_target:'small',effective:'base',recommended:'small',device:'cpu',device_choice:'auto',gpu:{gpu:null,libraries:false,local_ai:true},available_languages:[{code:'en',name:'English'},{code:'sl',name:'Slovenian'},{code:'de',name:'German'}],models:[{name:'base',label:'Base',size_mb:142,ram_mb:500,installed:true,fits:true},{name:'small',label:'Small',size_mb:462,ram_mb:1200,installed:false,fits:true},{name:'large-v3-turbo',label:'Large v3 turbo',size_mb:1600,ram_mb:3000,installed:false,fits:true}]});
api.voiceVoices=async(provider)=>provider==='piper'?{voices:[{value:'en_US-amy-medium',label:'Amy · English (US)'}],installed:[{value:'en_US-amy-medium'}],catalog:[{value:'en_US-ryan-high',label:'Ryan · English (US)'}]}:{voices:provider==='openai'?[{value:'alloy',label:'alloy'}]:[],installed:[],catalog:[]};
api.parseSnippet=async()=>(${JSON.stringify(parsed)});
api.listBackups=async()=>({backups:[{name:'genesis-backup-example-new.zip',path:'Your Genesis data folder',created_at:'2026-12-22 08:10',size_mb:214},{name:'genesis-backup-example-old.zip',path:'Your Genesis data folder',created_at:'2026-12-21 20:05',size_mb:209}],restore:null});
api.memoryHealth=async()=>({result:null});
api.integrationsStatus=async()=>({telegram:{enabled:false},phone:{paired:false}});
api.browserStatus=async()=>({open:false,tabs:[]}); api.desktopStatus=async()=>({active:false,busy:false,control:'user'});
api.setupExtras=async()=>({browsers:{browsers:[{key:'chrome',name:'Google Chrome',supported:true,installed:true,paired_before:true,connected:true,running:true,default:true},{key:'edge',name:'Microsoft Edge',supported:true,installed:true,paired_before:false,connected:false,running:false}]}});
api.getPlugins=async()=>({allow_ai_tool_creation:false,tool_groups:[{label:'Files',tools:[{name:'read_file',description:'Read a file from your workspace'},{name:'write_file',description:'Create or update a file'},{name:'list_directory',description:'See the files in a folder'}]},{label:'Execution',tools:[{name:'run_command',description:'Run a command for an approved task'}]},{label:'Memory',tools:[{name:'search_memory',description:'Look up something Genesis remembers'}]}]});
api.getExtensions=async()=>({plugins:[],mcp:{servers:[]}});api.getHooks=async()=>({hooks:[]});
api.codeReviews=async()=>({reviews:[]});api.githubAccount=async()=>({connected:false});
api.listMissions=async()=>({enabled:true,missions:[],overview:{}});api.missionSummary=async()=>({});
api.setupStatus=async()=>({configured:false,runtime:'cloud'});api.autoStatus=async()=>({});
api.getProjectTree=async()=>({tree:[{id:'demo-project',title:'A birthday invitation',description:'Write a friendly invitation with the date, place and reply details.',status:'review',priority:'medium',tasks:[{id:'draft',title:'Draft the invitation',status:'done'}],children:[],execution_model:''}],stats:{active_projects:1,projects_in_review:1}});
const nowS=Date.parse('2026-12-22T10:00:00')/1000;
const contract={objective:'Compare three weekend destinations in a table with source links.',
 acceptance_criteria:[{id:'ac1',text:'The table compares three destinations and includes travel, lodging and source links.',verify_method:'Open the document and check all three rows and their links.',kind:'user'},
  {id:'ac2',text:'The total for each destination stays below €300.',verify_method:'Check the totals in the table.',kind:'auto'}],
 constraints:{never_do:'Do not book or pay for anything.'},
 authority:{accounts:[],spend_cap_cents:0,spend_whitelist:[],outward_actions:'none',outward_whitelist:[],software_install:'user',payment_policy:{version:1,mode:'blocked'}},
 automation:{checkins:'ask',cleanup_on_success:true},directives:[],role_models:{},role_backup_models:{}};
const progressRows=[{ac_id:'ac1',text:contract.acceptance_criteria[0].text,kind:'user',milestone_done:false,nodes:3,nodes_done:1,fraction:.33},
 {ac_id:'ac2',text:contract.acceptance_criteria[1].text,kind:'auto',milestone_done:false,nodes:1,nodes_done:0,fraction:0}];
const node=(id,title,status,extra={})=>({id,parent_id:null,title,type:'work',status,attempts:status==='pending'?0:1,max_attempts:3,milestone:false,assigned_role:'worker',brief:title,acceptance:'The result is written down with its source links.',depends_on:[],ac_id:'ac1',...extra});
const graphNodes=[
 node('travel','Find travel options and record source links','done'),
 node('rooms','Check lodging prices for the chosen dates','awaiting_verify'),
 node('table','Build the budget table from checked sources','pending',{depends_on:['travel','rooms']}),
 node('check','Check totals, links and the budget limit','pending',{depends_on:['table'],ac_id:'ac2',type:'verify'}),
];
const ledgerRows=[
 {seq:1,ts:nowS-900,actor:'engine',kind:'status',body:'CONTRACT_REVIEW -> PLANNING',node_id:null,refs:{}},
 {seq:2,ts:nowS-800,actor:'planner',kind:'decision',body:'Planned 4 steps',node_id:null,refs:{}},
 {seq:3,ts:nowS-600,actor:'worker',kind:'attempt',body:'Started: Find travel options',node_id:'travel',refs:{}},
 {seq:4,ts:nowS-300,actor:'verifier',kind:'verify_pass',body:'Travel options have working source links',node_id:'travel',refs:{}}];
let missionStage='DRAFT';
const mission=()=>({id:'demo-mission',title:'A weekend away',objective:'Compare three destinations for a weekend away.',status:missionStage,created:nowS-9000,signed:['DRAFT','CONTRACT_REVIEW'].includes(missionStage)?0:nowS-1000,completed:0,
 contract:missionStage==='DRAFT'?null:contract,contract_history:[],contract_problems:[],
 intake:[{id:'t1',role:'user',text:'Compare three destinations. Keep the budget below €300.'},{id:'t2',role:'assistant',text:'Who is travelling, what dates suit you, and where will you start?'}],
 progress:['DRAFT','CONTRACT_REVIEW'].includes(missionStage)?[]:(missionStage==='USER_SIGNOFF'?progressRows.map(p=>({...p,milestone_done:true,nodes_done:p.nodes,fraction:1})):progressRows),
 handoffs:missionStage==='WAITING_USER'?[{id:'dates',title:'Confirm your travel dates',blocker:{type:'information',what:'Tell Genesis which weekend you can travel',what_user_must_do:'Tell Genesis which weekend you can travel',steps:['Choose a weekend','Write the dates in the answer box'],detail:'The price comparison needs dates you can really use.'}}]:[],
 counts:{total:4,done:missionStage==='USER_SIGNOFF'?4:1,running:0,blocked:0,failed:0,awaiting_verify:1,obsolete:0},
 budgets:{replans:0,cloud_calls:0,spend_cents:0,spend_cap_cents:0},payment:{status:'disabled'}});
const row=()=>({id:'demo-mission',title:'A weekend away',status:missionStage,created:nowS-9000,signed:nowS-1000,completed:0});
const overview=()=>({active:1,executing:missionStage==='EXECUTING'?1:0,waiting_user:missionStage==='WAITING_USER'?1:0,open_handoffs:missionStage==='WAITING_USER'?1:0,missions:[{id:'demo-mission',title:'A weekend away',status:missionStage,nodes_total:4,nodes_done:1,nodes_blocked:0,handoffs:0,spend_cents:0,spend_cap_cents:0,cloud_calls:0,replans:0}]});
api.listMissions=async()=>({enabled:true,missions:[row()],overview:overview()});api.missionSummary=async()=>overview();api.getMission=async()=>mission();
api.missionGraph=async()=>({nodes:['DRAFT','CONTRACT_REVIEW'].includes(missionStage)?[]:graphNodes});api.missionLedger=async()=>({events:['DRAFT','CONTRACT_REVIEW'].includes(missionStage)?[]:ledgerRows,last_seq:4});
api.missionActivity=async()=>({events:[]});api.ceoChat=async()=>({events:[]});api.currentMissionInterview=async()=>({run:null});
api.missionPaymentOptions=async()=>({enabled:false,connections:[],services:[]});api.missionPayments=async()=>({summary:{status:'disabled'},pending:[],payments:[]});
api.missionInterviewOptions=async()=>({ok:true,enabled:true,extensions:['.pdf','.docx','.txt','.png','.jpg'],max_attachments:10,max_attachment_bytes:10485760,voice:true});

const DAY=Date.parse('2026-12-22T00:00:00Z');
const activityDays=Array.from({length:365},(_,i)=>{const date=new Date(DAY-(364-i)*86400000).toISOString().slice(0,10);const busy=i>330&&(i*7)%5>1;const tokens=i===364?2400:busy?600+(i*373)%4200:0;return {date,tokens,measured_tokens:tokens,estimated_tokens:0,calls:tokens?3:0,tasks:tokens?1:0,active:tokens>0}});
api.getActivity=async()=>({today:'2026-12-22',recording_since:'2026-11-21',calendar_timezone:'local',totals:{tokens:48200,peak_tokens:4700,longest_task_seconds:95,longest_streak:5,current_streak:2,calls:66,tasks:22,measured_input:32000,measured_output:16200,estimated_input:0,estimated_output:0},days:activityDays,top_tools:[{name:'read_file',calls:12},{name:'search_web',calls:7}]});
api.getConnectors=async()=>({connectors:[{id:'weather',name:'Weather',category:'Information',blurb:'Forecast for any place',signup:'',keyless:true,tools:['get_weather'],connected:true,enabled:true},{id:'maps',name:'Maps',category:'Information',blurb:'Places, ways and distances',signup:'',keyless:true,tools:['search_places'],connected:true,enabled:true},{id:'youtube',name:'YouTube',category:'Media',blurb:'Search and read what is said in a video',signup:'',keyless:true,tools:['youtube_search'],connected:true,enabled:true}]});
const when=DAY/1000+9*3600;
const codeFolder={path:'C:\\\\Projects\\\\garden-notes',name:'garden-notes',history:true,unsaved:1,snapshots:2};
api.codeOverview=async()=>({git:{available:true,state:'ready',version:'Git 2.51'},folders:[codeFolder],copies:[],reviews:[]});
api.codeHistory=async()=>({status:{name:'garden-notes',unsaved:1,branch:'main',last_save:{message:'First version',ts:when-7200}},snapshots:[{id:'s2',label:'After changing the page title',ts:when,kind:'after',files:1},{id:'s1',label:'Before changing the page title',ts:when-60,kind:'before',files:1}]});
api.ownerRequests=async()=>({open:window.__needs||[],recent:[]});
api.getProjects=async()=>({projects:[]});api.getSchedule=async()=>({tasks:[]});api.getDiscoveries=async()=>({items:[]});
const snapshot={status:'Idle',state:'idle',mode:'Chat',autonomy_active:false,cognitive_load:12,energy:84,curiosity:45,frustration:0,satisfaction:62,happiness:60,boredom:8,inspiration:38,flow:{active:false,count:0,goal:null},rest_remaining_seconds:0,queue_size:0,queue_mode:0,api:{minute:0,hour:0,day:0,limits:{per_minute:40,per_hour:1200,per_day:7200}},model:{name:'Qwen 4 35B',provider:'llama',local:true,reachable:true},companion_failover_status:{using_backup:false,configured:true,primary_provider:'llama',primary_model:'qwen/qwen4-35b-a3b',backup_model:'qwen/qwen4-35b-a3b'},memory:{}};
useStore.setState({view:'chat',dark:true,connected:true,snapshot,chats:[{id:'demo',title:'Your first conversation',updated_at:0}],currentChatId:'demo',messages:[{id:1,role:'user',content:'Help me plan a small herb garden for my kitchen window.'},{id:2,role:'assistant',content:'Of course. Let’s start with basil, mint and parsley. Tell me how much sunlight your window gets, and I’ll help you choose pots and a simple watering routine.'}],plan:[{task:'Choose herbs for the window',status:'done'},{task:'Check sunlight and pot sizes',status:'in_progress'},{task:'Write a watering routine',status:'pending'}],feedPlan:[]});
function Theme(){const dark=useStore(s=>s.dark);React.useEffect(()=>{document.documentElement.classList.toggle('dark',dark)},[dark]);return null}
const ce=console.error;console.error=(...a)=>ce(a.map(x=>x&&x.stack?x.stack.slice(0,700):String(x)).join(" "));window.testStore=useStore;window.testSync=sync;window.demo={store:useStore,voice:useVoicePresentation,settings:demo,missionStage:s=>{missionStage=s;useStore.setState({missionsRev:useStore.getState().missionsRev+1})}};
function Demo(){const focused=useVoicePresentation(s=>s.focused);const [scene,setScene]=React.useState('');window.demo.scene=setScene;return <div className="app-frame flex flex-col h-screen"><div hidden={focused}><TitleBar/></div>{scene==='wizard'?<div className="flex-1 min-h-0"><SetupFlow onClose={()=>setScene('')}/></div>:<ShellRouter hidden={false}/>}<OwnerRequests/></div>}
createRoot(document.getElementById('root')).render(<ShellProvider><VoicePresentationProvider><Theme/><Demo/></VoicePresentationProvider></ShellProvider>);
`;
const onlyArg=process.argv.find(a=>a.startsWith('--only='));const only=onlyArg?new Set(onlyArg.slice(7).split(',')):null;
let win; const manifest = only?JSON.parse(fs.readFileSync(path.join(out,'../screens.json'),'utf8')):{ captured:'2026-12-22', origin:'Current Genesis source React/Electron, clean demonstration data. No live backend or model call.', source:{settings:crypto.createHash('sha256').update(fs.readFileSync(path.join(frontend,'src/components/views/SettingsView.tsx'))).digest('hex')},screens:{} };
const delay=ms=>new Promise(r=>setTimeout(r,ms)); const js=s=>win.webContents.executeJavaScript(s);
async function ready(s){for(let i=0;i<100;i++){if(await js(s))return;await delay(100)}throw Error('Not ready: '+s)}
async function click(label){await js(`(()=>{const e=[...document.querySelectorAll('button')].find(e=>e.getBoundingClientRect().height && (e.textContent.trim()===${JSON.stringify(label)} || e.getAttribute('aria-label')===${JSON.stringify(label)}));if(!e)throw Error('Missing button: '+${JSON.stringify(label)});e.click()})()`);await delay(220)}
async function capture(name){
 if(only&&!only.has(name))return;
 await delay(350);win.webContents.invalidate();await delay(80);
 const shot=await win.webContents.capturePage();fs.writeFileSync(path.join(out,name+'.png'),shot.toPNG());
 manifest.screens[name]={file:name+'.png',...shot.getSize(),sha256:crypto.createHash('sha256').update(shot.toPNG()).digest('hex'),controls:await js(`
 ([...document.querySelectorAll('button,label,summary,select,input,textarea,h1,h2,h3,h4,p,span,div,strong')]
 .filter(e=>!['P','SPAN','DIV'].includes(e.tagName)||(e.tagName==='P'?e.textContent.length<140:!e.children.length&&e.textContent.length>0&&e.textContent.length<100))
 .filter(e=>{
   const r=e.getBoundingClientRect(),x=r.x+r.width/2,y=r.y+r.height/2;
   for(let p=e.parentElement;p;p=p.parentElement){
     const c=getComputedStyle(p),a=p.getBoundingClientRect();
     if(/auto|scroll|hidden|clip/.test(c.overflowY)&&(y<a.top||y>a.bottom))return false;
     if(/auto|scroll|hidden|clip/.test(c.overflowX)&&(x<a.left||x>a.right))return false;
     if(c.position==='fixed')break;
   }
   const hit=document.elementFromPoint(x,y);return hit&&(hit===e||e.contains(hit)||hit.contains(e));
 })
 .map(e=>{const r=e.getBoundingClientRect();return {tag:e.tagName,text:(e.textContent||'').trim().slice(0,140),label:(e.getAttribute('aria-label')||e.getAttribute('title')||(e.tagName==='TEXTAREA'?e.getAttribute('placeholder'):'')||e.textContent||e.getAttribute('placeholder')||'').trim().slice(0,140),x:Math.round(r.x+r.width/2),y:Math.round(r.y+r.height/2),w:Math.round(r.width),h:Math.round(r.height)}})
 .filter(e=>e.w&&e.h&&e.x>0&&e.x<1600&&e.y>0&&e.y<1000))`)};
 if(textDump)fs.writeFileSync(path.join(textDump,name+'.txt'),await js('document.body.innerText'));
 console.log('Captured '+name);
}
let failed = 0;
async function section(name, fn) { try { await fn() } catch (e) { failed++; console.error('SECTION ' + name + ': ' + e.message) } }
const state = patch => js(`window.demo.store.setState(${JSON.stringify(patch)})`);
const snap = patch => js(`window.demo.store.setState({snapshot:{...window.demo.store.getState().snapshot,...${JSON.stringify(patch)}}})`);
const view = async (name) => { await state({ view: name, settingsTab: null, settingsUnsaved: false, settingsLeave: null }); await delay(350) };
// A settings place by the link the app itself uses: 'models:backup', 'memory:recall', 'missions'.
async function settings(link) {
  await js(`[...document.querySelectorAll('button')].filter(b=>b.textContent.trim()==='Discard').forEach(b=>b.click())`); await delay(150);
  await view('chat');
  await js(`window.demo.store.getState().openSettings(${JSON.stringify(link)})`);
  await ready('!!document.querySelector(".settings-nav")'); await delay(500);
  await js(`document.querySelectorAll('*').forEach(e=>{if(e.scrollTop)e.scrollTop=0})`);
}
async function reveal(text) {
  await js(`(()=>{const want=${JSON.stringify(text)};const e=[...document.querySelectorAll('h1,h2,h3,h4,p,span,button,summary,label,strong,div')].find(e=>(e.children.length===0||e.tagName==='BUTTON')&&e.textContent.trim()===want&&e.getBoundingClientRect().height);if(!e)throw Error('Missing text '+want);e.scrollIntoView({block:'start'});for(let p=e.parentElement;p;p=p.parentElement){if(p.scrollTop>0&&/auto|scroll/.test(getComputedStyle(p).overflowY)){p.scrollTop=Math.max(0,p.scrollTop-24);break}}})()`);
  await delay(250);
}
const fold = id => js(`(()=>{const b=document.querySelector('[data-fold="${id}"] > button');if(!b)throw Error('no fold ${id}');if(b.getAttribute('aria-expanded')!=='true')b.click()})()`);
const press = async selector => { await js(`(()=>{const b=document.querySelector(${JSON.stringify(selector)});if(!b)throw Error('no control '+${JSON.stringify(selector)});b.click()})()`); await delay(350) };
const field = (match, value) => js(`(()=>{const e=[...document.querySelectorAll('textarea,input')].find(e=>(e.placeholder||'').includes(${JSON.stringify(match)}));if(!e)throw Error('no field '+${JSON.stringify(match)});Object.getOwnPropertyDescriptor(e.constructor.prototype,'value').set.call(e,${JSON.stringify(value)});e.dispatchEvent(new Event('input',{bubbles:true}))})()`);
async function selectRow(label, value) { await js(`(()=>{const p=[...document.querySelectorAll('p')].find(e=>e.textContent.trim()===${JSON.stringify(label)});const e=p?.parentElement.parentElement.querySelector('select');if(!e)throw Error('Missing select '+${JSON.stringify(label)});Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype,'value').set.call(e,${JSON.stringify(value)});e.dispatchEvent(new Event('change',{bubbles:true}));})()`); await delay(250) }
const chatRows = [
  { id: 'u1', role: 'user', content: 'Help me plan a small herb garden for my kitchen window.' },
  { id: 't1', role: 'tool', tool: 'search_web', args: { query: 'herbs for a sunny kitchen window' }, result: '3 pages read', status: 'success' },
  { id: 'a1', role: 'assistant', content: 'Of course. Let’s start with basil, mint and parsley. Tell me how much sunlight your window gets, and I’ll help you choose pots and a simple watering routine.' },
];
app.whenReady().then(async () => {
  ipcMain.on('genesis:get-config', e => { e.returnValue = { apiBase: 'http://127.0.0.1:9', apiPort: 9, packaged: true } });
  for (const key of ['window:appearance', 'desktop:edge', 'browser:workspace', 'desktop:appshot-peek']) ipcMain.handle(key, () => null);
  ipcMain.handle('desktop:companion-get', () => ({ preferences: { appshotsEnabled: false, appshotsSound: true, petEnabled: false, pet: 'earth' }, appshotsStatus: 'disabled', error: '', pending: 0, miniShortcutAvailable: true }));
  await req('esbuild').build({ stdin: { contents: entry, resolveDir: path.join(frontend, 'src'), loader: 'tsx' }, plugins: [require(path.join(frontend, 'electron/sync-fixture.cjs')).rawImports], bundle: true, jsx: 'automatic', loader: { '.svg': 'text', '.css': 'empty', '.png': 'dataurl', '.jpg': 'dataurl', '.webp': 'dataurl', '.woff2': 'dataurl' }, define: { 'process.env.NODE_ENV': '"production"', 'import.meta.env': '{}' }, outfile: path.join(run, 'app.js'), logLevel: 'error' });
  const css = fs.readdirSync(path.join(frontend, 'dist/assets')).find(x => x.endsWith('.css')); fs.copyFileSync(path.join(frontend, 'dist/assets', css), path.join(run, 'app.css'));
  fs.copyFileSync(path.join(frontend, 'public/genesis-ai-icon.png'), path.join(run, 'genesis-ai-icon.png'));
  fs.writeFileSync(path.join(run, 'index.html'), '<html class="dark" data-shell="modern"><head><meta charset="utf-8"><title>Genesis AI — tutorial capture</title><link rel="stylesheet" href="app.css"></head><body><div id="root"></div><script src="app.js"></script></body></html>');
  session.defaultSession.webRequest.onBeforeRequest((details, cb) => cb({ cancel: /^(https?|wss?):/.test(details.url) }));
  win = new BrowserWindow({ width: 1600, height: 1000, useContentSize: true, show: process.argv.includes('--show'), webPreferences: { offscreen: !process.argv.includes('--show'), preload: path.join(frontend, 'electron/preload.cjs'), sandbox: true, contextIsolation: true, nodeIntegration: false, backgroundThrottling: false } });
  win.webContents.on('console-message', e => { if (e.level === 'error') console.error(e.message.slice(0, 900)) });
  await win.loadFile(path.join(run, 'index.html')); await ready('!!document.querySelector("#modern-navigation")');
  await js(seedThread({ chatId: 'demo', chat: chatRows })); await delay(600);
  await capture('chat-modern');

  await section('setup', async () => {
    await js(`window.demo.scene('wizard')`); await ready(`!!document.querySelector('[data-setup=pick-title]')`); await capture('setup-auto');
    await press('[data-setup=way-online]'); await press('[data-setup=connect-anthropic]'); await capture('setup-cloud');
    await js(`window.demo.scene('')`); await delay(300);
  });
  await section('menus', async () => {
    await click('File'); await capture('menu-file'); await click('File'); await click('View'); await capture('menu-view'); await click('View'); await click('Help'); await capture('menu-help'); await click('Help');
  });
  await section('plan', async () => { await click('Plan'); await capture('chat-plan'); await click('Plan') });
  await section('chooser', async () => {
    await js(`(()=>{const e=document.querySelector('button[title="Choose primary model from saved templates"]');if(!e)throw Error('no primary model chooser');e.click()})()`); await capture('model-chooser'); await press('[title="Choose primary model from saved templates"]');
  });
  await section('models', async () => {
    await settings('models:model'); await capture('models');
    await click('New'); await capture('model-new'); await press('[aria-label="New template"] button');
    await settings('models:model'); await reveal('Endpoint URL'); await capture('model-connection');
    await settings('models:model'); await fold('model-answers'); await delay(200); await reveal('Generation parameters'); await capture('model-generation'); await reveal('Reasoning & streaming'); await capture('model-reasoning');
  });
  await section('cloud', async () => { await settings('models:model'); await click('Anthropic'); await reveal('API key'); await capture('model-cloud'); await reveal('Model name'); await capture('model-cloud-name') });
  await section('paste', async () => {
    await settings('models:model'); await click('Custom (OpenAI compatible, OpenRouter, any address)'); await fold('model-advanced'); await delay(200);
    await reveal('Paste connection code (optional)'); await click('Show'); await reveal('Paste connection code (optional)'); await capture('model-code');
    await field('client.chat', snippet); await delay(150); await click('Parse code'); await reveal('Paste connection code (optional)'); await capture('model-parsed');
    await click('Apply'); await reveal('Paste connection code (optional)'); await capture('model-applied');
  });
  await section('backup-settings', async () => { await settings('models:backup'); await capture('models-backup') });
  await section('local-engines', async () => { await settings('models:engines'); await capture('models-engines') });
  await section('voice', async () => {
    await settings('voice:voice'); await capture('voice-local'); await reveal('Text-to-speech'); await capture('voice-speaker');
    await selectRow('Speech-to-text', 'openai'); await reveal('Languages you speak'); await capture('voice-cloud-listen');
    await selectRow('Text-to-speech', 'openai'); await selectRow('Voice', 'alloy'); await reveal('TTS API key'); await capture('voice-cloud-speak');
  });
  await section('vision', async () => { await settings('voice:vision'); await capture('vision') });
  await section('browser', async () => {
    await settings('computer:browser'); await capture('browser-signin'); await reveal('Browser (real Chrome / Edge)'); await capture('browser-settings'); await reveal('Account safety (anti-bot pacing)'); await capture('browser-pacing');
    await settings('computer:control'); await capture('computer');
    await settings('computer:appshots'); await capture('appshots');
    await settings('computer:pet'); await capture('pets');
  });
  for (const [link, name] of [['plugins:skills', 'skills'], ['plugins:plugins', 'plugins'], ['plugins:apps', 'apps'], ['plugins:mcp', 'mcp'], ['plugins:hooks', 'hooks'], ['code:start', 'code'], ['code:history', 'code-history'], ['code:copies', 'code-copies'], ['code:review', 'code-review'], ['code:github', 'github'], ['comms', 'communications'], ['missions:general', 'missions-settings'], ['missions:roles', 'mission-models'], ['missions:recovery', 'mission-recovery-settings'], ['memory:recall', 'memory-settings'], ['memory:storage', 'memory-storage'], ['memory:sleep', 'memory-consolidation'], ['memory:mood', 'memory-dynamics'], ['memory:backups', 'memory-backups'], ['system:display', 'system'], ['system:sleep', 'system-rest'], ['system:steps', 'system-budgets'], ['system:folders', 'system-tools'], ['system:safety', 'system-safety']]) {
    await section(name, async () => { await settings(link); await capture(name) });
  }
  await section('scrolled', async () => {
    await settings('missions:general'); await reveal('Max source chars (per file)'); await capture('mission-sources');
    await settings('memory:backups'); await reveal('Move Genesis to another computer'); await capture('memory-transfer'); await reveal('Health'); await capture('memory-health');
    await settings('memory:storage'); await reveal('Embeddings & vector backend'); await capture('memory-advanced');
  });
  await section('pages', async () => {
    for (const [v, name] of [['projects', 'projects'], ['schedule', 'schedule'], ['missions', 'missions'], ['activity', 'activity'], ['docs', 'help'], ['memory', 'memory-page'], ['plugins', 'plugins-page']]) { await view(v); await delay(300); await capture(name) }
  });
  await section('project-new', async () => { await view('projects'); await click('New Project'); await capture('project-new'); await click('Cancel') });
  await section('schedule-new', async () => {
    await view('schedule'); await click('Add Task'); await capture('schedule-new'); await click('work'); await capture('schedule-work');
    await js(`(()=>{const e=[...document.querySelectorAll('p')].find(e=>e.textContent.trim()==='Point event');if(!e)throw Error('no point event');e.closest('label').click()})()`); await delay(250); await capture('schedule-point'); await click('Cancel');
  });
  const missionTab = async name => { await js(`(()=>{const t=[...document.querySelectorAll('[role=tab]')].find(t=>t.textContent.trim()===${JSON.stringify(name)});if(!t)throw Error('no tab '+${JSON.stringify(name)});t.click()})()`); await delay(450) };
  const stage = async name => { await js(`window.demo.missionStage(${JSON.stringify(name)})`); await delay(600) };
  await section('mission-interview', async () => { await state({ view: 'missions', currentMissionId: 'demo-mission' }); await delay(600); await capture('mission-interview') });
  await section('mission-contract', async () => { await stage('CONTRACT_REVIEW'); await capture('mission-contract') });
  await section('mission-running', async () => { await stage('EXECUTING'); await missionTab('Overview'); await capture('mission-running') });
  await section('mission-graph', async () => { await missionTab('Plan'); await capture('mission-graph') });
  await section('mission-talk', async () => { await missionTab('Talk'); await capture('mission-talk') });
  await section('mission-recovery', async () => { await missionTab('Setup'); await capture('mission-recovery') });
  await section('mission-blocker', async () => { await missionTab('Overview'); await stage('WAITING_USER'); await capture('mission-blocker') });
  await section('mission-signoff', async () => { await stage('USER_SIGNOFF'); await capture('mission-signoff') });
  await section('mission-new', async () => { await click('New'); await capture('mission-new') });
  await section('needs-you', async () => {
    await view('chat');
    await js(`window.__needs=[{id:'demo-need',kind:'approval',title:'Send this message to Ana?',detail:'“Dear Ana, the party is on Saturday at 16:00.” Genesis wants to send it from your e-mail account.',meta:{},choices:[],status:'open',created:Date.now()/1000}];window.demo.store.setState({ownerRequests:window.__needs})`); await delay(500); await capture('needs-you');
    await js(`window.__needs=[];window.demo.store.setState({ownerRequests:[]})`); await delay(200);
  });
  await section('discoveries-demo', async () => {
    await state({ discoveries: [{ id: 'd1', category: 'question', message: 'Your herb notes do not say how much sun the window gets. Do you know?', timestamp: new Date().toISOString(), type: 'check_in', read: true, dismissed: false, replies: [], replyStatus: null }] });
    await view('discoveries'); await capture('discoveries');
  });
  await section('composer', async () => {
    await state({ view: 'chat', pendingAttachments: [{ id: 'example', name: 'garden-notes.txt', size: 380, type: 'text/plain', path: 'tutorial-example/garden-notes.txt', rel_path: 'garden-notes.txt', is_image: false, is_archive: false, extracted: [] }] }); await delay(300); await capture('chat-attachments'); await state({ pendingAttachments: [] });
  });
  await section('backup-chooser', async () => {
    await js(`(()=>{const e=document.querySelector('.modern-backup-picker>button');if(!e)throw Error('no backup picker');e.click()})()`); await delay(300); await capture('backup-chooser'); await js(`document.querySelector('[aria-label="Close model menu"]')?.click()`);
  });
  await section('composer-menu', async () => { await click('More composer actions'); await capture('composer-menu'); await click('More composer actions') });
  await section('queue', async () => {
    await view('chat'); await snap({ state: 'thinking', status: 'Working' });
    await js(seedThread({ chatId: 'demo', chat: chatRows, waiting: [{ id: 'queued-demo', text: 'Please keep the shopping list under €20.', added_at: 1 }] })); await delay(500); await capture('chat-queue');
    await state({ subTab: 'queue' }); await delay(300); await capture('queue-manager'); await state({ subTab: 'chat' });
    await js(seedThread({ chatId: 'demo', chat: chatRows })); await snap({ state: 'idle', status: 'Idle' });
  });
  await section('chat-backup', async () => {
    demo.companion_backup_model = 'demo-local';
    await js(`window.demo.settings.companion_backup_model='demo-local';window.dispatchEvent(new Event('genesis-settings-updated'))`);
    await view('chat'); await snap({ model: { name: 'Qwen 4 35B', provider: 'llama', local: true, using_backup: true, primary_name: 'Claude Sonnet 5.6', primary_provider: 'anthropic' }, companion_failover_status: { active: true, available: true, configured: true, primary_model: 'Claude Sonnet 5.6', backup_model: 'qwen/qwen4-35b-a3b', backup_label: 'Qwen 4 35B (this computer)', primary_probe_due: true } }); await delay(400); await capture('chat-backup');
  });
  const calm = { model: { name: 'Qwen 4 35B', provider: 'llama', local: true, reachable: true }, companion_failover_status: { active: false, available: true, configured: true, primary_model: 'qwen/qwen4-35b-a3b', backup_model: 'qwen/qwen4-35b-a3b' } };
  await section('work-modes', async () => {
    await view('chat');
    await js(`window.demo.settings.work_policy='Managed';window.dispatchEvent(new Event('genesis-settings-updated'))`); await snap({ ...calm, mode: 'Work', state: 'idle', status: 'Managed — Idle', loop_running: true }); await ready(`!!document.querySelector('[aria-label="Work policy: Managed"]')`); await capture('modern-work-managed');
    await js(`window.demo.settings.work_policy='Continuous';window.dispatchEvent(new Event('genesis-settings-updated'))`); await snap({ status: 'Working' }); await ready(`!!document.querySelector('[aria-label="Work policy: Continuous"]')`); await capture('modern-work-continuous');
    await js(`window.demo.settings.work_policy='Managed';window.dispatchEvent(new Event('genesis-settings-updated'))`); await snap({ mode: 'Autonomy', status: 'Autonomy', autonomy_active: true }); await delay(300); await capture('modern-autonomy');
    await snap({ mode: 'Chat', status: 'Idle', autonomy_active: false, loop_running: false });
  });
  await section('classic', async () => {
    await view('chat'); await click('Classic'); await capture('chat-classic');
    await snap({ ...calm, mode: 'Work', state: 'thinking', status: 'Working', loop_running: true, paused: false }); await delay(300); await capture('classic-working');
    await snap({ state: 'idle', status: 'Paused', paused: true }); await delay(300); await capture('classic-paused');
    await snap({ mode: 'Chat', state: 'idle', status: 'Idle', paused: false, loop_running: false }); await click('Modern');
  });
  await section('orb', async () => {
    await view('chat');
    await js(`window.demo.voice.setState({focused:true,controls:{state:'listening',canStart:true,micMuted:false,muted:false,levels:()=>({input:0.15,output:0}),stop:()=>{},mute:()=>{},muteMic:()=>{},toggle:()=>{},interrupt:()=>{}}})`); await delay(200); await capture('voice-orb');
  });
  fs.writeFileSync(path.join(out, '../screens.json'), JSON.stringify(manifest, null, 2));
  console.log('Capture complete: ' + Object.keys(manifest.screens).length + ' screens, ' + failed + ' failed section(s)');
  if (process.argv.includes('--show')) { console.log('Review window remains open.') } else { win.destroy(); app.exit(failed ? 1 : 0) }
}).catch(error => { console.error(error.stack); fs.writeFileSync(path.join(out, '../screens.json'), JSON.stringify(manifest, null, 2)); app.exit(1) });
