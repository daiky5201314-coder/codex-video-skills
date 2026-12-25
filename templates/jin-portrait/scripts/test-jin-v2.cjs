// Local regression suite. No footage or browser required.
const assert=require('node:assert/strict')
const path=require('node:path')
const {validate,frameSet}=require('./jin-semantics.cjs')
const React=require('react')
const {renderToStaticMarkup}=require('react-dom/server')
const bundle=require('esbuild').buildSync({entryPoints:[path.join(__dirname,'../src/jin/Frame.tsx')],platform:'node',bundle:true,write:false,packages:'external',format:'cjs'})
const lib={}
new Function('module','require',bundle.outputFiles[0].text)(lib,require)
const chapters=[{at:0,label:'测试'}]
const make=(kind,g,items)=>({id:'generic',type:'lesson',start:0,end:12,title:'原理演示',tag:'测试',tip:'判断',note:'试验条件',relation:'图解关系',takeaway:'图示结论',graphic:{kind,...g},items:items.map((x,i)=>({title:'对象'+i,at:1+2*i,...x}))})
const validateScene=s=>{const e=[];validate(s,chapters,e,[]);return e}
const svg=(s,t=10)=>renderToStaticMarkup(React.createElement(lib.exports.Frame,{plan:{chapters,scenes:[s]},cues:[],t}))
const samples=[
 make('count',{columns:6,unit:'项'},[{value:18},{value:4}]),
 make('limit',{base:750,baseline:'测试基准',baseAt:4},[{value:30,resultAt:5},{value:50,resultAt:6}]),
 make('calendar',{spanAt:5},[{date:'2024-02-09'},{date:'2024-02-29'}]),
 make('path',{unit:'年',passAt:4},[{value:2},{title:'审核'},{value:3}]),
 make('ring',{label:'构成'},[{value:65},{value:35}]),
 make('parts',{label:'分解',total:'三大部分'},['book','bed','bowl'].map(icon=>({icon}))),
 make('matrix',{headings:['对象','特征']},[{cells:[{at:2,text:'前'}]},{cells:[{at:4,text:'后'}]}]),
 make('network',{label:'因素'},[{}, {}, {}, {}]),
 make('route',{label:'流程',loopAt:7,loopLabel:'反馈'},[{icon:'doc'},{icon:'math'},{icon:'check'}]),
 make('recap',{},['doc','cap','cross','run','science'].map(icon=>({icon})))
]
for(const sample of samples){
 assert.deepEqual(validateScene(sample),[])
 const a=svg(sample,0),b=svg(sample)
 assert.notEqual(a,b,sample.graphic.kind)
 assert.doesNotMatch(b,/NaN|Infinity|undefined|云南|9800|国家专项/)
 assert.match(b,/data-global-timeline="persistent"/)
}
assert.match(svg(samples[0]),/18项/)
assert.match(svg(samples[1]),/720/)
assert.match(svg(samples[1]),/700/)
assert.match(svg(samples[2]),/相差 20 天/)
assert.match(svg(samples[3],3.9),/审核/)
assert.doesNotMatch(svg(samples[3],3.9),/通过/)
assert.match(svg(samples[3],5.1),/通过/)
assert.match(svg(samples[4]),/65%/)
const bad=[
 make('calendar',{spanAt:5},[{date:'2025-02-01'},{date:'2025-02-29'}]),
 make('calendar',{spanAt:1},[{date:'2025-02-01'},{date:'2025-02-16'}]),
 make('ring',{label:'比例'},[{value:60},{value:50}]),
 make('count',{},[{value:-1},{value:5}]),
 make('limit',{baseline:'基准',base:5,baseAt:6},[{value:2,resultAt:3},{value:3}]),
 make('path',{passAt:8},[{value:2},{},{value:2}]),
 make('custom',{},[{}])
]
for(const sample of bad)assert.ok(validateScene(sample).length,sample.graphic.kind)
const frames=frameSet({chapters,meta:{fps:30,duration:12},scenes:[samples[2]]},[{start:7.7,end:8.2}])
for(let i=150;i<=177;i++)assert.ok(frames.includes(i))
assert.ok(frames.includes(231)&&frames.includes(246)&&frames.at(-1)===359)
console.log('PASS: '+samples.length+' semantic SVG layouts, '+bad.length+' invalid plans, motion intervals and subtitles')
