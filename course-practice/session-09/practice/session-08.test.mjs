import test from 'node:test';import assert from 'node:assert/strict';
import {mayUseObservation} from './session-08.mjs';
test('a fully extracted supported observation is usable',()=>assert.equal(mayUseObservation({status:'extracted',color:'red',value:3}),true));
test('unsupported input cannot be used',()=>assert.equal(mayUseObservation({status:'unsupported',color:null,value:null}),false));
test('uncertain observation cannot be used',()=>assert.equal(mayUseObservation({status:'uncertain',color:'red',value:null}),false));
test('missing result cannot be used',()=>assert.equal(mayUseObservation(null),false));
test('an extracted label does not excuse missing colour',()=>assert.equal(mayUseObservation({status:'extracted',color:null,value:3}),false));
test('an extracted label does not excuse unsupported number',()=>assert.equal(mayUseObservation({status:'extracted',color:'red',value:99}),false));
