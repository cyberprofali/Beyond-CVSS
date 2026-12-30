// Exercise the form handlers with a minimal DOM adapter. Run with node interaction.test.js.
const fs=require('node:fs'), vm=require('node:vm'), assert=require('node:assert/strict')
const read=file=>fs.readFileSync(__dirname+'/'+file,'utf8')
const table={rows:[],replaceChildren(){this.rows=[]},insertRow(){
  const cells=[]
  this.rows.push(cells)
  return {insertCell(){const cell={buttons:[],append(b){this.buttons.push(b)}}; cells.push(cell);return cell}}
}}
const elements=Array.from(read('index.html').matchAll(/<(?:input|select) name="(\w+)"([^>]*)>/g),m=>({
  name:m[1],type:m[2].match(/type="(\w+)"/)?.[1]||'text',focus(){}}))
elements.namedItem=k=>elements.find(e=>e.name===k)
const form={elements,reset(){
  this.onreset()
  for(const field of elements){ field.value=''; field.checked=false }
}}
const nodes={form,tbody:table}
let download,blob,revoked,accept=true
const alerts=[]
const document={
  title:read('index.html').match(/<title>(.+?)<\/title>/)[1],
  querySelector:k=>nodes[k]??={},
  createElement:()=>({setAttribute(){},click(){download=this.download}})
}
const context=vm.createContext({
  document,Blob,confirm:()=>accept,alert:msg=>alerts.push(msg),
  URL:{
    createObjectURL:data=>{blob=data;return 'blob:example'},
    revokeObjectURL:url=>{revoked=url}
  },
  setTimeout:fn=>fn()
})
vm.runInContext(read('model.js')+'\n'+read('app.js'),context)
const field=key=>elements.namedItem(key)
const submit=()=>{
  for (const input of elements) if(input.type==='number') input.valueAsNumber=Number(input.value)
  form.onsubmit({preventDefault(){}})
}
const edit=i=>table.rows[i].at(-1).buttons[0].onclick()
const remove=i=>table.rows[i].at(-1).buttons[1].onclick()
const column=i=>table.rows.map(r=>r[i].textContent)
async function exportRows(){
  nodes['#download'].onclick()
  assert.equal(download,document.title+'.json')
  assert.equal(blob.type,'application/json')
  assert.equal(revoked,'blob:example')
  return JSON.parse(await blob.text())
}
async function run(){
  assert.equal(nodes.output.textContent,'2 entries · 1 P1 finding')
  assert.deepEqual(column(0),['P1','P3'])
  assert.deepEqual(column(3),[73,49])
  edit(0)
  field('known').checked=false
  submit()
  assert.deepEqual(column(0),['P3','P3'])
  assert.deepEqual(column(1),['Isolated lab','External gateway'])
  assert.deepEqual(column(3),[49,48])
  edit(1)
  field('known').checked=true
  submit()
  assert.deepEqual(column(0),['P1','P3'])
  assert.deepEqual(await exportRows(),[
    {finding:'External gateway',severity:6.5,known:true,critical:false,exposed:true},
    {finding:'Isolated lab',severity:9.8,known:false,critical:false,exposed:false}
  ])
  edit(1)
  form.reset()
  field('finding').value='  '
  field('severity').value='2.1'
  submit()
  assert.equal(alerts.shift(),'Give this finding a name')
  assert.equal(table.rows.length,2)
  field('finding').value='Demo'
  submit()
  assert.deepEqual(column(1),['External gateway','Isolated lab','Demo'])
  accept=false
  remove(2)
  nodes['#clear'].onclick()
  assert.equal(table.rows.length,3)
  accept=true
  remove(2)
  assert.equal(table.rows.length,2)
  nodes['#clear'].onclick()
  assert.deepEqual(await exportRows(),[])
  assert.equal(table.rows.length,0)
  assert.deepEqual(alerts,[])
  console.log('Beyond-CVSS ranking, edit, add, export, cancel, remove and clear passed')
}
run().catch(err=>{console.error(err);process.exitCode=1})
