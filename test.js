const assert=require('node:assert/strict'), assess=require('./model')
const base={severity:9.8,known:false,critical:false,exposed:false}
assert.equal(assess(base).priority,'P3')
assert.equal(assess({...base,severity:6.5,known:true,exposed:true}).priority,'P1')
assert.equal(assess({...base,severity:0,known:true}).priority,'P2')
assert.equal(assess({...base,severity:10,known:true,critical:true,exposed:true}).score,100)
for(const severity of [NaN,11,-1,'9']) assert.throws(()=>assess({...base,severity}))
