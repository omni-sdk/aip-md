const {parseJSON}=require('./json.js');
const {parseLEP}=require('./lep.js');
const j='{"a":1,"b":[true,null,"x"]}';
const a='light#t001:ON\nmake#c001:./tmp/\ntext@Zz9k2m:\nhello\nworld\nZz9k2m\nparam1:abc';
console.log('JSON =>', JSON.stringify(parseJSON(j)));
console.log('LEP  =>', JSON.stringify(parseLEP(a)));