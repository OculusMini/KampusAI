/* Bounded deterministic checks. No eval, model judge, network or claim of complete verification. */
(function (root) {
  const logicAudit = typeof module === "object" && module.exports ? require("./logic-audit.js") : root.App.logicAudit;
  const close = (a,b,tol=1e-5) => Math.abs(a-b) <= tol*Math.max(1,Math.abs(a),Math.abs(b));
  const number = s => Number(String(s).replace(/,/g,".").replace(/−/g,"-"));
  function canonical(text) {
    let s = String(text).replace(/\\(?:left|right|,|!|;)/g,"").replace(/\\(?:times|cdot)/g,"*").replace(/[×·]/g,"*").replace(/[÷]/g,"/").replace(/−/g,"-").replace(/\^\{([^{}]+)\}/g,"^($1)").replace(/,/g,".");
    for(let i=0;i<5;i++) s=s.replace(/\\(?:d?frac)\{([^{}]+)\}\{([^{}]+)\}/g,"(($1)/($2))");
    return s.replace(/\{([^{}]+)\}/g,"($1)").replace(/\s+/g,"");
  }
  function calculate(raw) {
    const s=canonical(raw);
    if(!s || s.length>180 || !/^[\d.eE+*/^()\-]+$/.test(s)) throw new Error("unsupported expression");
    const tokens=s.match(/(?:\d+(?:\.\d*)?|\.\d+)(?:[eE][+-]?\d+)?|[+*/^()\-]/g)||[];
    if(tokens.join("")!==s||tokens.length>100)throw new Error("unsupported expression");
    let at=0,depth=0;
    function atom(){if(++depth>24)throw new Error("depth");let v;if(tokens[at]==="("){at++;v=sum();if(tokens[at++]!==")")throw new Error("parenthesis");}else{v=Number(tokens[at++]);if(!Number.isFinite(v))throw new Error("number");}depth--;return v;}
    function power(){let v=atom();if(tokens[at]==="^"){at++;const p=unary();if(Math.abs(p)>1000)throw new Error("power");v=v**p;}return v;}
    function unary(){if(tokens[at]==="+"){at++;return unary();}if(tokens[at]==="-"){at++;return -unary();}return power();}
    function product(){let v=unary();while(tokens[at]==="*"||tokens[at]==="/"){const op=tokens[at++],b=unary();v=op==="*"?v*b:v/b;}return v;}
    function sum(){let v=product();while(tokens[at]==="+"||tokens[at]==="-"){const op=tokens[at++],b=product();v=op==="+"?v+b:v-b;}return v;}
    const value=sum();if(at!==tokens.length||!Number.isFinite(value))throw new Error("nonfinite");return value;
  }
  const UNITS = {"km/h":["speed",1/3.6],"km/sa":["speed",1/3.6],"m/s":["speed",1],km:["length",1000],h:["time",3600],ms:["time",.001],kg:["mass",1],g:["mass",.001],mg:["mass",.000001],mol:["amount",1],mmol:["amount",.001],N:["force",1],kN:["force",1000],m:["length",1],cm:["length",.01],mm:["length",.001],s:["time",1],min:["time",60],L:["volume",1],mL:["volume",.001],K:["temperature",1],"°C":["temperature",1,273.15]};

  const NUMBER = String.raw`[+-]?(?:\d{1,15}(?:[.,]\d{0,15})?|[.,]\d{1,15})(?:[eE][+-]?\d{1,3})?`;
  const FRACTION = NUMBER + "(?:[ \\t]*/[ \\t]*" + NUMBER + ")?";
  const CHOICE_LINE = /^[ \t]*(?:[-•][ \t]+)?(?:\(([A-E])\)|([A-E])(?:[ \t]*[).:]|[ \t]+[-–—][ \t]+))[ \t]*(\S[^\r\n]{0,160})\r?$/gm;
  const ANSWER = /(?:^|[.!?][ \t]+)[ \t]*(?:[-•][ \t]+)?(?:doğru[ \t]+(?:yanıt|cevap|seçenek|şık)|cevap|correct[ \t]+answer|answer)(?:[ \t]*[:：][ \t]*|[ \t]+)\(?([A-E])(?:\)|\b)(?:[ \t]+(?:seçeneği|şıkkı))?[.!]?[ \t]*\r?$/gimu;
  const LAST_CHOICE = /^(?:\(?([A-E])\)?[.)]?|([A-E])[ \t]+(?:seçeneği|şıkkı)[.!]?)$/iu;
  const RESULT = /(?:^|\n|[.!?][ \t]+)[ \t]*(?:sonuç|hesaplanan[ \t]+sonuç|final[ \t]+result|result)[ \t]*[:：=][ \t]*([^\r\n]{1,160}?)(?=[.!?][ \t]+(?:doğru[ \t]+(?:cevap|yanıt|seçenek|şık)|correct[ \t]+answer)\b|\r?\n|$)/giu;
  const AMOUNT = new RegExp("^(%)?[ \\t]*("+FRACTION+")[ \\t]*(.*)$");
  const THRESHOLD = new RegExp("("+FRACTION+")\\s+sınırının\\s+(altında|üstünde)\\s+olan\\s+kayıt","iu");
  const RECORD_VALUE = new RegExp("(?:^|[\\s,;])([KL])[ \\t]*=[ \\t]*("+FRACTION+")(?=[ \\t,.;\\n]|$)","g");
  const ARITHMETIC_LEFT = /[\d.eE,+*/^(){} \t\\-]{1,180}$/;
  const ARITHMETIC_RIGHT = /^[\d.eE,+*/^(){} \t\\-]{1,180}/;
  const RESULT_UNITS = {
    ...UNITS,"":["number",1],"%":["ratio",.01],"m/s^2":["acceleration",1],
    J:["energy",1],kJ:["energy",1000],Pa:["pressure",1],kPa:["pressure",1000],
    W:["power",1],kW:["power",1000],Hz:["frequency",1],V:["voltage",1],
    A:["current",1],"Ω":["resistance",1]
  };

  function mathText(text) {
    let value = String(text).replace(/\^\{([^{}]{1,30})\}/g,"^($1)")
      .replace(/\\(?:mathrm|text)\{([^{}]{0,100})\}/g,"$1")
      .replace(/\\(?:left|right|,|!|;)/g,"").replace(/\\[\(\)\[\]]/g,"")
      .replace(/\\(?:times|cdot)|[×·]/g,"*").replace(/[÷]/g,"/")
      .replace(/−/g,"-").replace(/\$/g,"").replace(/\*\*|__/g,"")
      .replace(/²/g,"^2").replace(/³/g,"^3");
    for(let i=0;i<5;i++){
      value=value.replace(/\\(?:d?frac)\{([\d.,+*/() -]{1,80})\}\{([\d.,+*/() -]{1,80})\}/g,"(($1)/($2))");
    }
    return value;
  }

  // Report only: the known unit written right after a result, so the interface can quote the statement.
  function unitAfter(after) {
    const unit=/^(?:%|°C|Ω|\p{L}+(?:\/\p{L}+)?(?:\^2)?)/u.exec(after)?.[0];
    return unit&&Object.prototype.hasOwnProperty.call(RESULT_UNITS,unit) ? " "+unit : "";
  }

  function arithmeticChecks(plain, checks, add) {
    let budget=120;
    for(const equality of plain.matchAll(/=/g)){
      if(checks.length>=60||--budget<0)break;
      const leftText=plain.slice(Math.max(0,equality.index-181),equality.index);
      const rightText=plain.slice(equality.index+1,equality.index+183);
      const leftMatch=ARITHMETIC_LEFT.exec(leftText),rightMatch=ARITHMETIC_RIGHT.exec(rightText);
      if(!leftMatch||!rightMatch)continue;
      // A decimal separator touches both digits. A separator followed by
      // whitespace can join independent equations or sentences.
      const leftParts=leftMatch[0].split(/[.,][ \t]+/);
      const leftExpression=leftParts.at(-1);
      const leftStart=equality.index-leftExpression.length;
      const rightSeparator=rightMatch[0].search(/[.,][ \t]+/);
      const rightExpression=rightSeparator<0 ? rightMatch[0] : rightMatch[0].slice(0,rightSeparator);
      const lhs=leftExpression.trim(),rhs=rightExpression.trim();
      if(!lhs||!rhs||(!/[+*/^()-]/.test(lhs.slice(1))&&!/[+*/^()-]/.test(rhs.slice(1))))continue;
      const relativeStart=leftText.length-leftExpression.length;
      const prefix=leftText.slice(0,relativeStart).trimEnd();
      if(leftParts.length===1&&!leftMatch.index&&leftText.length>180)continue;
      if(/\p{L}$/u.test(prefix)&&/^[+*/-]/.test(lhs))continue;
      if(/[√π]/.test(prefix.slice(-1)))continue;
      const adjacentLeft=plain[leftStart-1];
      if(leftParts.length===1 && adjacentLeft && /[\p{L}\d_'′″’\]]/u.test(adjacentLeft) && !/^[ \t]/.test(leftExpression))continue;
      const remainder=rightText.slice(rightExpression.length);
      if(/\d$/.test(rhs) && !/[ \t]$/.test(rightExpression) && /^[\p{L}_]/u.test(remainder)){
        const unit=/^[\p{L}]+/u.exec(remainder)?.[0];
        if(!unit||!Object.prototype.hasOwnProperty.call(RESULT_UNITS,unit))continue;
      }
      const after=remainder.trimStart();
      if(/^[√π(]|^[xX]\s*\d/.test(after) ||
         /^(?:[A-Za-z]{1,8}[ \t]+)?(?:yanlış(?:tır)?|değil(?:dir)?|hatalı(?:dır)?|incorrect|wrong)(?:\s|[.!?]|$)/iu.test(after))continue;
      try {
        const expected=calculate(lhs);
        const given=calculate(rhs)*(after.startsWith("%")?.01:1);
        const ok=close(expected,given);
        checks.push({rule:"arithmetic",expression:lhs.slice(0,100),expected,given,ok,text:(lhs+" = "+rhs+unitAfter(after)).slice(0,200)});
        if(!ok)add("arithmetic",lhs+" = "+given+"; expected "+expected);
      } catch (error) {
        // The calculator only checks the notation it supports.
      }
    }
  }

  function choicesFrom(question) {
    if(typeof question!=="string"||question.length>12000)return [];
    const source = mathText(question);
    const choices=[...source.matchAll(CHOICE_LINE)].map(m=>({letter:m[1] || m[2],text:m[3].trim()}));
    const labels = source.match(/^[ \t]*(?:[-•][ \t]+)?(?:\([A-E]\)|[A-E](?:[ \t]*[).:]|[ \t]+[-–—][ \t]+))/gm) || [];
    if(labels.length!==choices.length)return [];
    return [4,5].includes(choices.length)&&choices.every((choice,i)=>choice.letter==="ABCDE"[i])?choices:[];
  }

  function quantity(value) {
    const text=String(value).trim().replace(/[.!?]$/,"");
    const wrapped = /^(\({1,8}[\d.,()+*/^ -]{1,140}\))[ \t]*([%\p{L}°/][\p{L}°/^\d() -]{0,19})?$/u.exec(text);
    const match=wrapped ? ["","",wrapped[1],wrapped[2] || ""] : AMOUNT.exec(text);
    if(!match)return null;
    const unit=match[1]?"%":match[3].replace(/\s/g,"").replace(/\^\((\d+)\)/g,"^$1");
    if(match[1]&&match[3]||!Object.prototype.hasOwnProperty.call(RESULT_UNITS,unit))return null;
    try {
      const raw=calculate(match[2]);
      const [dimension,factor,offset=0]=RESULT_UNITS[unit];
      return {dimension,value:raw*factor+offset};
    } catch(error) {
      return null;
    }
  }

  function choiceLabel(value) {
    return value.toLocaleLowerCase("tr").trim().replace(/[.!?]$/,"").replace(/\s+/g," ");
  }

  function limitChoice(question, choices) {
    const threshold=question.match(THRESHOLD);
    if(!threshold)return null;
    const defined=[...question.matchAll(RECORD_VALUE)];
    if(defined.length!==2||defined[0][1]===defined[1][1])return null;
    try {
      const bound=calculate(threshold[1]),below=threshold[2].toLocaleLowerCase("tr")==="altında";
      const passing=defined.filter(d=>{const v=calculate(d[2]);return below?v<bound:v>bound;});
      const labels=passing.length===1?["yalnız "+passing[0][1].toLocaleLowerCase("tr")]:
        passing.length===2?["her iki kayıt","k ve l"]:["hiçbir kayıt","hiçbiri"];
      const selected=choices.filter(c=>labels.includes(choiceLabel(c.text)));
      return selected.length===1?selected[0]:null;
    } catch(error) {
      return null;
    }
  }

  function answerLetters(plain) {
    const letters=new Set([...plain.matchAll(ANSWER)].map(m=>m[1].toUpperCase()));
    const lastLine=plain.trim().split("\n").at(-1);
    const last=LAST_CHOICE.exec(lastLine);
    if(last)letters.add((last[1]||last[2]).toUpperCase());
    return letters;
  }

  function checkChoice(question, plain, letters, checks, add) {
    const choices=choicesFrom(question);
    if(!choices.length)return;
    if(letters.size>1){
      add("answer-choice","Birden fazla farklı doğru şık bildirildi.");
      return;
    }
    const picked=[...letters][0];
    if(!picked)return;
    if(!choices.some(c=>c.letter===picked)){
      add("answer-choice","Bildirilen şık soru seçeneklerinde bulunmuyor.");
      return;
    }
    const reported=[...plain.matchAll(RESULT)].map(m=>m[1].trim());
    const displayed=reported.length===1?reported[0]:null;
    let expected=limitChoice(question,choices);
    if(!expected&&displayed!==null){
      const result=quantity(displayed);
      const parsed=choices.map(c=>({choice:c,value:quantity(c.text)}));
      let matches = [];
      if (result && parsed.every(x => x.value?.dimension === result.dimension)) {
        matches = parsed.filter(x => close(x.value.value,result.value,1e-6)).map(x => x.choice);
        if (!matches.length) {
          add("answer-choice","Bildirilen sayısal sonuç seçeneklerin hiçbirine uymuyor.");
          return;
        }
      } else if (!result && !/\d/.test(displayed)) {
        matches = choices.filter(c => choiceLabel(c.text) === choiceLabel(displayed));
      }
      if(matches.length===1)expected=matches[0];
    }
    if(!expected)return;
    checks.push({rule:"answer-choice",given:picked,expected:expected.letter,ok:picked===expected.letter});
    if(picked!==expected.letter)add("answer-choice","Bildirilen sonuç "+expected.letter+" şıkkıyla uyumlu, seçilen "+picked+".");
  }

  /** @param {string} text @param {{question?: string}} [options] */
  function inspect(text, {question}={}) {
    const raw=String(text||"");if(raw.length>100000)return {status:"uncertain",issues:[{rule:"size",detail:"Response exceeds audit limit"}],checks:[],sources:[],uncovered:true};
    const issues=[],checks=[],sources=new Set();
    const add=(rule,detail)=>{if(issues.length<20)issues.push({rule,detail:String(detail).slice(0,180)});};
    const numeric=NUMBER;
    const plain=mathText(raw);
    arithmeticChecks(plain,checks,add);
    const letters=answerLetters(plain);
    checkChoice(question,plain,letters,checks,add);
    const logic = letters.size===1 ? logicAudit?.inspectLogicQuestion(question,raw,[...letters][0]) : null;
    if (logic) {
      checks.push({...logic.check,ok:!logic.issue});
      if (logic.issue) add(logic.issue.rule,logic.issue.detail);
    }
    const simple=new RegExp(`(${numeric})\\s*(km/h|km/sa|m/s|kg|mg|mmol|mol|g|kN|N|km|cm|mm|mL|L|min|ms|m|s|h|K|°C)\\s*=\\s*(${numeric})\\s*(km/h|km/sa|m/s|kg|mg|mmol|mol|g|kN|N|km|cm|mm|mL|L|min|ms|m|s|h|K|°C)(?![a-zA-Z/²³^])`,"g");
    for(const m of plain.matchAll(simple)){const a=UNITS[m[2]],b=UNITS[m[4]],same=a[0]===b[0];const base=number(m[1])*a[1]+(a[2]||0),ok=same&&close(base,number(m[3])*b[1]+(b[2]||0));checks.push({rule:"unit-conversion",text:m[0],ok,given:number(m[3]),expected:same?(base-(b[2]||0))/b[1]:null,unit:m[4]});sources.add("si-units");if(!same)add("unit-dimension",m[0]);else if(!ok)add("unit-conversion",m[0]);}
    const bound=new RegExp(`(?:kütle(?:si)?|mass|madde miktarı|amount of substance|mutlak sıcaklık|absolute temperature|\\bm|\\bn|\\bT)\\s*(?:[:=]|(?:is|eşittir))\\s*(${numeric})\\s*(kg|g|mg|mol|mmol|K)\\b`,"gi");
    for(const m of plain.matchAll(bound)){checks.push({rule:"physical-bound",text:m[0],ok:!(number(m[1])<0)});sources.add(m[2].toLowerCase().includes("mol")?"mole-ratio":"si-units");if(number(m[1])<0)add("negative-quantity",m[0]);}
    // Defined assignments only; never infer an equation from ambiguous prose or variable m (metres).
    function assigned(symbol,unit){const r=new RegExp(`(?:^|[;\\s,])${symbol}\\s*=\\s*(${numeric})\\s*${unit}(?![a-zA-Z])`,"m");return plain.match(r);}
    const mass=assigned("m","g"),molar=assigned("M","g\\s*/\\s*mol"),moles=assigned("n","mol");
    if(mass&&molar&&moles){const expected=number(mass[1])/number(molar[1]),ok=!(number(molar[1])<=0||!close(expected,number(moles[1]),.002));checks.push({rule:"mole-ratio",text:"m = "+mass[1]+" g, M = "+molar[1]+" g/mol, n = "+moles[1]+" mol",ok,given:number(moles[1]),expected:Number.isFinite(expected)?expected:null,unit:"mol"});sources.add("mole-ratio");if(!ok)add("mole-ratio","n=m/M does not match the stated gram and g/mol values");}
    const constant=/\bc\s*=\s*([\d.eE+*/^() -]{1,100})\s*m\s*\/\s*s(?![a-zA-Z²³^])/g;
    for(const m of plain.matchAll(constant)){try{const value=calculate(m[1]),ok=close(value,299792458,.002);checks.push({rule:"speed-of-light",text:m[0],ok});sources.add("si-units");if(!ok)add("constant","c differs from 299792458 m/s by more than 0.2%");}catch(e){/* Unsupported constant notation remains unverified. */}}
    const avogadro=/\bN_(?:A|\{A\})\s*=\s*([\d.eE+*/^() -]{1,100})\s*mol(?:\^\(?-1\)?|⁻¹)/g;
    for(const m of plain.matchAll(avogadro)){try{const value=calculate(m[1]),ok=close(value,6.02214076e23,.002);checks.push({rule:"avogadro",text:m[0],ok});sources.add("si-units");if(!ok)add("constant","N_A differs from 6.02214076e23 mol^-1 by more than 0.2%");}catch(e){/* No unsupported-notation pass. */}}
    if(/F(?:_net|net)?\s*=\s*m\s*[a*·×]+/.test(plain))sources.add("newton-2");
    return {status:issues.length?"contradiction":checks.length?"checked":"uncertain",issues,checks,sources:[...sources],uncovered:true};
  }
  async function guard({text,question,correct,signal,deterministicLogic=false}) {
    const before=inspect(text,{question});let final=String(text),after=before,repaired=false;
    const logic = deterministicLogic && !signal?.aborted && logicAudit?.solveCounterexample(question);
    if (logic) {
      final = logic.explanation + "\n\nSonuç: " + logic.values + "\nDoğru cevap: " + logic.expected;
      after = inspect(final,{question});
      const blocked=after.issues.length>0;
      return {text:blocked?"":final,before,after,repaired:false,blocked,resolvedBy:"logic-counterexample"};
    }
    if(before.issues.length&&correct){try{if(signal?.aborted)throw new Error("aborted");final=String(await correct(before));if(signal?.aborted)throw new Error("aborted");after=inspect(final,{question});repaired=true;}catch(e){if(signal?.aborted)throw e;}}
    const requiredChecks=before.issues.filter(issue=>issue.rule==="answer-choice"||issue.rule==="logic-counterexample");
    const verified=requiredChecks.every(issue=>after.checks.some(check=>check.rule===issue.rule));
    const blocked=after.issues.length>0 || !final.trim() || !verified;
    return {text:blocked?"":final,before,after,repaired,blocked};
  }
  const api={calculate,inspect,guard};
  if(typeof module==="object"&&module.exports)module.exports=api;else root.App.scientificAudit=api;
})(typeof window==="object"?window:globalThis);
