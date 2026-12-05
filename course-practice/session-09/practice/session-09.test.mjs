import test from 'node:test';import assert from 'node:assert/strict';
import {acceptSpeechResult} from './session-09.mjs';
test('current result with consent is accepted',()=>assert.equal(acceptSpeechResult(3,3,true),true));
test('no consent rejects current result',()=>assert.equal(acceptSpeechResult(3,3,false),false));
test('late result after stop is rejected',()=>assert.equal(acceptSpeechResult(4,3,true),false));
test('different future epoch is also rejected',()=>assert.equal(acceptSpeechResult(3,4,true),false));
