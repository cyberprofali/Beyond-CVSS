let rows = [
 {finding:'External gateway',severity:6.5,known:true,critical:false,exposed:true},
 {finding:'Isolated lab',severity:9.8,known:false,critical:false,exposed:false}
]
function check(items) {
  items.forEach(r=>{prioritize(r); if (!r.finding.trim()) throw Error('Give this finding a name')})
  return items
}
const rank = r => (4-Number(prioritize(r).priority[1]))*101 + prioritize(r).score
const cells = r => {
  const p=prioritize(r)
  return [p.priority,r.finding,r.severity,p.score,p.reasons.join(' · ') || 'Base score only']
}
const countLabel = (n, label, plural=label+'s') => n+' '+(n===1?label:plural)
const summary = () => countLabel(rows.filter(r=>prioritize(r).priority==='P1').length,'P1 finding')
const form=document.querySelector('form')
const saveButton=document.querySelector('#save')
let editing=null
form.onreset=()=>{editing=null;saveButton.textContent='Add entry'}
form.onsubmit=e=>{
  e.preventDefault()
  const entry={}
  for (const field of form.elements) if(field.name)
    entry[field.name]=field.type==='checkbox'?field.checked:field.type==='number'?field.valueAsNumber:field.value.trim()
  try {
    const item=check([entry])[0]
    if(editing===null) rows.push(item)
    else rows[editing]=item
    form.reset()
    render()
  } catch(err){alert(err.message)}
}
function render(){
  const body=document.querySelector('tbody')
  body.replaceChildren()
  rows.sort((a,b)=>rank(b)-rank(a))
  document.querySelector('output').textContent=countLabel(rows.length,'entry','entries')+' · '+summary()
  rows.forEach((item,i)=>{
    const tr=body.insertRow()
    for(const value of cells(item)) tr.insertCell().textContent=value
    const actions=tr.insertCell()
    for(const label of ['Edit','Remove']){
      const button=document.createElement('button')
      button.textContent=label
      button.setAttribute('aria-label',label+' '+(item.finding || item.risk))
      button.onclick=()=>{
        if(label==='Remove'){
          if(confirm('Remove this entry?')){rows.splice(i,1);form.reset();render()}
          return
        }
        editing=i
        for(const [key,value] of Object.entries(item)){
          const field=form.elements.namedItem(key)
          if(field.type==='checkbox')field.checked=value
          else field.value=value
        }
        saveButton.textContent='Save changes'
        form.elements[0].focus()
      }
      actions.append(button)
    }
  })
}
document.querySelector('#clear').onclick=()=>{if(confirm('Clear all entries?')){rows=[];form.reset();render()}}
document.querySelector('#download').onclick=()=>{
  const link=document.createElement('a')
  link.href=URL.createObjectURL(new Blob([JSON.stringify(rows,null,2)],{type:'application/json'}))
  link.download=document.title+'.json'
  link.click()
  setTimeout(()=>URL.revokeObjectURL(link.href),1000)
}
render()
