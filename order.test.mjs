import test from 'node:test';
import assert from 'node:assert/strict';
import {priceOrder} from './public/menu.mjs';
const burger={id:'classic',qty:2,extra:true,omit:['Pickles']};
test('prices customized burgers using menu prices, ignoring submitted totals',()=>{
  assert.equal(priceOrder([{...burger,total:1}]),(950+200)*2);
});
test('rejects empty orders, invalid portions and unknown ingredients',()=>{
  for(const lines of [[],[{...burger,qty:-1}],[{...burger,omit:['unknown']}],[{...burger,id:'nope'}]])
    assert.throws(()=>priceOrder(lines));
});
