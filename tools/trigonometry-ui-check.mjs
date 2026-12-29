import assert from "node:assert/strict";
import { uiHarness, navigate } from "./ui-harness.mjs";

const h = await uiHarness();
try {
  for (const width of [1280,390]) {
    const {page}=await h.device("",{context:{viewport:{width,height:850}}});
    await navigate(page,"fonksiyon-cizici");
    // Record the actual curve segments drawn on the canvas, excluding the axes.
    await page.evaluate(()=>{
      const proto=CanvasRenderingContext2D.prototype;
      const move=proto.moveTo, line=proto.lineTo, begin=proto.beginPath;
      window.curveSegments=[];
      proto.beginPath=function(){this.qaPrevious=null;return begin.call(this);};
      proto.moveTo=function(x,y){this.qaPrevious=[x,y];return move.call(this,x,y);};
      proto.lineTo=function(x,y){
        if(this.lineWidth===2&&this.qaPrevious)window.curveSegments.push([this.qaPrevious,[x,y]]);
        this.qaPrevious=[x,y];
        return line.call(this,x,y);
      };
    });
    async function plot(expression,angle,min,max,ymin=-1e8,ymax=1e8){
      await page.fill('[name=expression]',expression);
      await page.selectOption('[name=angle]',angle);
      for(const [name,value] of Object.entries({xmin:min,xmax:max,ymin,ymax}))await page.fill('[name='+name+']',String(value));
      await page.evaluate(()=>{window.curveSegments=[];});
      await page.locator('.learning-tool button[type=submit]').click();
      await page.locator("canvas.learning-tool-plot").waitFor();
      await page.locator('[data-tool-output] summary').click();
    }
    async function disconnected(pole,min,max){
      const drawn=await page.evaluate(({pole,min,max})=>{
        const width=Math.max(240,document.querySelector("canvas.learning-tool-plot").getBoundingClientRect().width);
        const x=30+(pole-min)/(max-min)*(width-60);
        return {segments:window.curveSegments.length,crossing:window.curveSegments.some(([a,b])=>a[0]<x&&b[0]>x)};
      },{pole,min,max});
      assert.ok(drawn.segments>0);
      assert.equal(drawn.crossing,false,"curve must break across "+pole);
    }
    for(const pole of [90,-90,270]){
      await plot("tan(x)","deg",pole-10,pole+10);
      assert.equal(await page.locator("tbody tr").nth(5).locator("td").nth(1).innerText(),"Tanımsız");
      await disconnected(pole,pole-10,pole+10);
    }
    const pole=Math.PI/2;
    await plot("tan(x)","rad",pole-.5,pole+.5);
    assert.equal(await page.locator("tbody tr").nth(5).locator("td").nth(1).innerText(),"Tanımsız");
    await disconnected(pole,pole-.5,pole+.5);
    await plot("tan(x)","deg",80.01,100.01);
    await disconnected(90,80.01,100.01);
    for(const [min,max] of [[89.98,90],[90,90.02]]){
      await plot("tan(x)","deg",min,max);
      assert.notEqual(await page.locator("tbody tr").nth(5).locator("td").nth(1).innerText(),"Tanımsız");
    }
    await plot("sin(x)","deg",80,100,-2,2);
    assert.equal(await page.locator("tbody tr").nth(5).locator("td").nth(1).innerText(),"1");
    await plot("x^2-4","rad",-5,5,-10,10);
    assert.match(await page.locator("[data-tool-output] > p").first().innerText(),/-2.*2/);
    assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2),true);
    await page.context().close();
    console.log(width+"px: undefined poles, actual canvas breaks, finite neighbors, sin(90) and polynomial roots passed.");
  }
  assert.deepEqual(h.errors,[]);
} finally {
  await h.close();
}
