"""Offline contract smoke test. Requires jsonschema. Run from any directory."""
import csv,json
from pathlib import Path
from jsonschema import Draft202012Validator as V
root=Path(__file__).resolve().parents[1]
def read(p):return json.loads((root/p).read_text())
schema=read('spec/project.schema.json')
V.check_schema(schema)
project=read('examples/project.json')
V(schema).validate(project)
tools=read('spec/mcp-tools.json')['tools']
calls=read('examples/mcp.json')
assert len(tools)==len(calls)==4
for d,c in zip(tools,calls):
    assert d['name']==c['request']['params']['name']
    assert d['securitySchemes'][0]['type']=='oauth2'
    assert 'projects.read' in d['securitySchemes'][0]['scopes']
    V.check_schema(d['inputSchema'])
    V.check_schema(d['outputSchema'])
    V(d['inputSchema']).validate(c['request']['params']['arguments'])
    V(d['outputSchema']).validate(c['response']['result']['structuredContent'])
    assert not V(d['inputSchema']).is_valid(dict(c['request']['params']['arguments'],ownerId='forged'))
assert 'proposals.write' in tools[2]['securitySchemes'][0]['scopes']
assert not V(tools[2]['inputSchema']).is_valid(dict(calls[2]['request']['params']['arguments'],edits=[]))
assert not V(tools[2]['inputSchema']).is_valid(dict(calls[2]['request']['params']['arguments'],edits=[{'screenId':'sc_1','title':'a'*34}]))
assert calls[2]['request']['params']['arguments']['baseRevision']==project['revision']
api=read('spec/openapi.json')
ids=set()
def refs(x):
    if isinstance(x,dict):
        if '$ref' in x:
            node=api
            for part in x['$ref'].split('/')[1:]:node=node[part]
        for v in x.values():refs(v)
    elif isinstance(x,list):
        for v in x:refs(v)
refs(api)
for path,methods in api['paths'].items():
    for verb,item in methods.items():
        assert item['operationId'] not in ids and item['responses']
        ids.add(item['operationId'])
        assert (item.get('security')==[])==path.startswith('/health/')
        if verb!='get':assert any(x['name']=='Idempotency-Key' and x['required'] for x in item['parameters'])
tests=list(csv.DictReader((root/'qa/acceptance.csv').open(encoding='utf-8-sig')))
assert len(set(t['ID'] for t in tests))==len(tests)>=20
print('OK: fixture, four MCP calls, local refs,',len(ids),'REST operations and',len(tests),'test definitions.')
print('No live network, OAuth, permissions, renderer or installation tests performed.')
