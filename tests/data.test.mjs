import test from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';
import {validateImport,serialize,defaultState,SECTION_KEYS} from '../src/data.js';
const sample=fs.readFileSync(new URL('../sample-data/sample-resume.json',import.meta.url),'utf8');
test('sample file validates',()=>{const r=validateImport(sample);assert.ok(r.state,JSON.stringify(r.errors));assert.equal(r.state.data.experience.length,4)});
test('export then import round-trips data, template and order',()=>{
 const s=validateImport(sample).state;s.template='academic';s.order=[...s.order].reverse();s.data.basics.name='Ünï Çødé';
 const r=validateImport(serialize(s)).state;
 assert.equal(r.template,'academic');assert.deepEqual(r.order,s.order);assert.equal(r.data.basics.name,'Ünï Çødé');
 assert.deepEqual(r.data.experience.map(({id,...x})=>x),s.data.experience.map(({id,...x})=>x))});
test('empty default state round-trips',()=>{const r=validateImport(serialize(defaultState()));assert.ok(r.state);assert.deepEqual(r.state.order,SECTION_KEYS)});
test('rejects bad input with useful messages',()=>{
 assert.match(validateImport('{nope').errors[0],/not valid JSON/);
 assert.match(validateImport('[]').errors[0],/JSON object/);
 assert.ok(validateImport('{"app":"other"}').errors.some(e=>/not a Resume Builder/.test(e)));
 const o=JSON.parse(sample);o.template='fancy';o.order=['summary','summary'];o.data.experience[0].role=5;o.data.skills='x';
 const e=validateImport(JSON.stringify(o)).errors.join('\n');
 assert.match(e,/Unknown template/);assert.match(e,/"order"/);assert.match(e,/experience\[0\]\.role/);assert.match(e,/data\.skills must be a list/)});
test('missing sections in order are appended',()=>{const o=JSON.parse(sample);o.order=['skills'];const r=validateImport(JSON.stringify(o)).state;assert.equal(r.order[0],'skills');assert.equal(r.order.length,SECTION_KEYS.length)});
