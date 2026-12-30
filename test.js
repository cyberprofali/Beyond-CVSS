const assert=require('node:assert/strict'), assess=require('./model')
const base={severity:9.8,known:false,critical:false,exposed:false}
assert.equal(assess(base).priority,'P3')
assert.equal(assess({...base,severity:6.5,known:true,exposed:true}).priority,'P1')
assert.equal(assess({...base,severity:0,known:true}).priority,'P2')
assert.equal(assess({...base,severity:10,known:true,critical:true,exposed:true}).score,100)
for(const severity of [NaN,11,-1,'9']) assert.throws(()=>assess({...base,severity}))
assert.equal(assess({...base,severity:6.5,exposed:true}).score,48)
for (const [severity,expected] of [[0,'P4'],[4.8,'P4'],[5,'P3'],[10,'P2']])
  assert.equal(assess({...base,severity}).priority,expected)
for (const flag of ['known','critical','exposed'])
  assert.throws(()=>assess({...base,[flag]:'false'}))
for (const known of [false,true]) for (const exposed of [false,true]) for (const critical of [false,true]) {
  let previous = 0
  for (let step=0;step<=100;step++) {
    const result=assess({severity:step/10,known,exposed,critical})
    // Reference calculation uses integer tenths and checks every priority band.
    const points=Math.floor((step+1)/2)+(known?25:0)+(exposed?15:0)+(critical?10:0)
    let band='P4'
    if(points>=25) band='P3'
    if(points>=50 || known) band='P2'
    if(points>=75 || (known && (critical || exposed))) band='P1'
    assert.equal(result.score,points)
    assert.equal(result.priority,band)
    assert(result.score>=previous && result.score<=100)
    previous=result.score
  }
}
