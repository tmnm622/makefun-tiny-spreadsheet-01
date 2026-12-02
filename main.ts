import*as fs from'node:fs';
const{MAKEFUN_INPUT_DIR:I,MAKEFUN_OUTPUT_DIR:O}=process.env;
const E=c=>({e:c}),G=v=>{if(v?.e)throw v;return v},U=Math.trunc,K=(r,c)=>r<<5|c,R={n:0,s:1,b:2},u1='#VALUE!',u2='#NUM!',u3='#N/A',u4='#REF!',u5='#DIV/0!';
function N(v){if(typeof v!=='string')return v==null?0:v?.e?v:+v;const m=/^\s*([+-]?[\d.]+(?:e[+-]?\d+)?)\s*(%?)\s*$/i.exec(v);if(!m)return E(u1);const n=+m[1];return n!==n?E(u1):m[2]?n/100:n}
function W(v){if(typeof v!=='string')return v?.e?v:v==null?'':v===true?'TRUE':v===false?'FALSE':''+ +v.toPrecision(15);return v}
function B(v){if(typeof v!=='string')return v==null?false:v?.e?v:!!v;return/^(true|false)$/i.test(v)?/^t/i.test(v):E(u1)}
function S(a,b){const x=R[(typeof a)[0]],y=R[(typeof b)[0]];if(x!==y)return x-y;if(x===1){a=a.toLowerCase();b=b.toLowerCase();return(a>b)-(a<b)}return a-b}
const z=(v,o)=>v===null?{number:0,string:'',boolean:false}[typeof o]??false:v;
function C(a,b,o){a=z(a,b);b=z(b,a);const c=S(a,b);return{'=':c===0,'<>':c!==0,'<':c<0,'>':c>0,'<=':c<=0,'>=':c>=0}[o]}
let T=[],i=0;
const RK=t=>{const m=/\$?([A-Z])\$?(\d+)/.exec(t);return m?K(+m[2],m[1].charCodeAt(0)-64):-1};
const tk=s=>s.match(/[\d.]+|"(?:[^"]|"")*"|\$?[A-Z]\$?\d+|[A-Z]+|<=|>=|<>|[^\s]/g);
const ops={'<=':1,'>=':1,'<>':1,'=':1,'<':1,'>':1,'&':2,'+':3,'-':3,'*':4,'/':4,'^':5};
function D(){const t=T[i++]||'';if(t==='-')return['-',['n',0],q(6)];if(t==='+')return q(6);if(t==='('){const v=q(0);i++;return v}if(t[0]==='"')return['s',t.slice(1,-1).replace(/""/g,'"')];if(/^[\d.]/.test(t))return['n',+t];const k=RK(t);if(k>=0){if(T[i]===':'){i++;return['R',k,RK(T[i++])]}return['r',k]}if(t==='TRUE'||t==='FALSE')return['b',t==='TRUE'];if(T[i]==='('){i++;const a=[];for(;T[i]!==')';i+=T[i]===','?1:0)a.push(q(0));i++;return['f',t,...a]}return['f','']}
function q(m){let l=D();for(;;){const t2=T[i];if(t2==='%'){i++;l=['/',l,['n',100]];continue}const r=ops[t2];if(!(r>=m))break;i++;const n=q(r+1);l=[t2,l,n]}return l}
function L(v,a,t){let b=-1;for(let j=0;j<a.length;j++){const c=a[j];if(c==null||c?.e||typeof c!==typeof v)continue;const d=S(c,v);if(t===0?d===0:d*t<=0){if(t===0)return j;b=j}else if(t)break}return b}
function runBook(t){
 const M={},o=[];
 for(const l of t.split('\n')){if(!l)continue;const[f,c]=l.split('\t'),k=RK(f);let e;if(c[0]==='='){T=tk(c.slice(1));i=0;e={f:q(0)}}else e={v:c[0]==="'"?c.slice(1):{TRUE:true,FALSE:false}[c]??(c==+c&&c.trim()?+c:c)};M[k]=e;if(e.f)o.push([k,f])}
 const r=a=>{const x=a[1],y=a[0]==='r'?a[1]:a[2],b=x>>5,d=y>>5,e=x&31,f=y&31;return[b<d?b:d,e<f?e:f,b<d?d:b,e<f?f:e]};
 const e2=(a,cb)=>{const[b,c,d,e]=r(a);for(let n=b;n<=d;n++)for(let m=c;m<=e;m++)cb(K(n,m))};
 const s=(n,u)=>{const fc=k=>{if(M[k]?.f)u.add(k)};if(n[0]==='r')return fc(n[1]);if(n[0]==='R')return e2(n,fc);for(const a of n)if(a?.map)s(a,u)};
 const j={};for(const[k]of o)j[k]=new Set(),s(M[k].f,j[k]);
 const y=new Set();
 for(const[k]of o){const seen=new Set,st=[...j[k]];while(st.length){const w=st.pop();if(w===k){y.add(k);break}if(seen.has(w))continue;seen.add(w);for(const v of j[w])st.push(v)}}
 const h={};
 const V=k=>{if(k in h)return h[k];const c=M[k];let n;try{n=!c?null:c.f?y.has(k)?E('#CIRC!'):Y(c.f):c.v}catch(e){n=e}h[k]=n;return n};
 const u=a=>{if(!'rR'.includes(a[0]))return null;const x=[];e2(a,k=>x.push(V(k)));return x};
 function Y(n){const t=n[0];if('nsb'.includes(t))return n[1];if(t==='r')return V(n[1]);if(t==='R')throw E(u1);if(t==='&')return W(G(Y(n[1])))+W(G(Y(n[2])));if(t==='f')return J(n[1],n.slice(2));if(t[0]>='<'&&t[0]<='>')return C(G(Y(n[1])),G(Y(n[2])),t);const a=G(N(Y(n[1]))),b=G(N(Y(n[2])));let d;if(t==='^'){if(!a&&b<=0)throw E(b?u5:u2);d=a**b}else if(t==='/'){if(!b)throw E(u5);d=a/b}else d={'+':a+b,'-':a-b}[t]??a*b;if(!isFinite(d))throw E(u2);return d}
 function J(f,A){
  const Z=c=>{throw E(c)},yy=a=>G(Y(a)),nn=a=>G(N(Y(a))),nt=a=>U(nn(a)),rt=k=>{const t=A[k];if(!'rR'.includes(t[0]))Z(u1);return r(t)},P=(f,g)=>A.forEach(a=>{const x=u(a);x?x.forEach(f):g(a)});
  switch(f){
  case 'SUM':case 'AVERAGE':case 'MIN':case 'MAX':{let s=0,n=0,mn=1e999,mx=-1e999;const ad=x=>{s+=x;n++;mn=x<mn?x:mn;mx=x>mx?x:mx};P(v=>{G(v);if(typeof v=='number')ad(v)},a=>ad(nn(a)));return f==='SUM'?s:f==='AVERAGE'?n?s/n:Z(u5):n?f==='MIN'?mn:mx:0}
  case 'COUNT':{let c=0;P(v=>{if(typeof v=='number')c++},a=>{try{const v=Y(a);if(v===+v||typeof v=='boolean')c++;else if(typeof v=='string'&&!N(v)?.e)c++}catch{}});return c}
  case 'IF':{const b=G(B(yy(A[0])));return b?Y(A[1]):Y(A[2])}
  case 'CONCAT':{let s='';P(v=>{s+=W(G(v))},a=>{s+=W(yy(a))});return s}
  case 'LEFT':case 'RIGHT':{const s=W(yy(A[0])),n=A.length===2?nt(A[1]):1;return f==='LEFT'?s.slice(0,n):s.slice(-n)}
  case 'LEN':return W(yy(A[0])).length;
  case 'VLOOKUP':{const v=yy(A[0]);if(v===null)Z(u3);const x=rt(1),ci=nt(A[2]),ap=A.length===4?G(B(yy(A[3]))):true;if(ci>x[3]-x[1]+1)Z(u4);const l=u(['R',K(x[0],x[1]),K(x[2],x[1])]);const p=L(v,l,ap?1:0);if(p<0)Z(u3);return V(K(x[0]+p,x[1]+ci-1))}
  case 'INDEX':{const x=rt(0),hh=x[2]-x[0]+1,w=x[3]-x[1]+1,n=nt(A[1]),o=A.length===3?nt(A[2]):1;if(n<1||n>hh||o>w)Z(n<1?u1:u4);return V(K(x[0]+n-1,x[1]+o-1))}
  case 'MATCH':{const v=yy(A[0]);if(v===null)Z(u3);const ty=A.length===3?nt(A[2]):1,p=L(v,u(A[1]),ty);if(p<0)Z(u3);return p+1}
  case 'DATE':{const yi=nt(A[0]),mi=nt(A[1]),di=nt(A[2]);if(yi<1900||yi>9999)Z(u2);const s=Date.UTC(yi,mi-1,di)/864e5+25569;if(!(s>=61&&s<=2958465))Z(u2);return s}
  case 'YEAR':case 'MONTH':case 'DAY':{const s=Math.floor(nn(A[0]));if(s<61||s>2958465)Z(u2);const D=new Date((s-25569)*864e5);return[D.getUTCFullYear(),D.getUTCMonth()+1,D.getUTCDate()][f==='YEAR'?0:f==='MONTH'?1:2]}
  default:Z('#NAME?')}
 }
 const w=v=>v?.e||(v==null?'0':typeof v=='boolean'?(v?'TRUE':'FALSE'):typeof v=='string'?JSON.stringify(v):''+(v||0));
 return o.map(([k,f])=>f+'\t'+w(V(k))).join('\n')+'\n';
}
for(const id of fs.readdirSync(I)){fs.mkdirSync(O+'/'+id,{recursive:true});fs.writeFileSync(O+'/'+id+'/values.txt',runBook(fs.readFileSync(I+'/'+id+'/workbook.txt','utf8')))}
