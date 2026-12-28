/* curve-examples.js: the heating and cooling curves on the site, drawn with AS.CURVE. n = name, p = the page, why = what changed, o = options */
window.CURVE_EXAMPLES=[
{k:"heating",n:"Heating curve",p:"t-curves",why:"Each phase keeps its color. During a phase change, the line goes from one color to the other.",o:{}},
{k:"cooling",n:"Cooling curve",p:"t-curves",why:"The curve on the website now draws condensation shorter than freezing. Condensation releases more heat, so it should be longer.",o:{cool:true}},
{k:"formula",n:"Which equation to use",p:"t-calc and t-calcsolve",why:"The name of each part and its equation are together. On a phone, the equations are in a list under the curve.",o:{notes:"formula"}},
{k:"energy",n:"Kinetic and potential energy",p:"t-curves",why:"New. Each part shows which kind of energy changes.",o:{notes:"energy"}},
{k:"numbers",n:"Numbered parts",p:"t-practice",why:"The curve has one color in questions, so the colors don’t give away the answers.",o:{tags:"12345",temps:"none"}},
{k:"letters",n:"Lettered parts with temperatures",p:"t-practice",why:"The two temperatures have dashed lines to the curve.",o:{tags:"ABCDE",temps:"values",x:"time"}},
{k:"steps",n:"From ice to warmer water",p:"t-calcsolve",why:"Only the three steps in the problem are bright. The axis stops at 10,000 J, so the steps are easier to see. This is for 10.0 g of water.",o:{real:true,tags:["1","2","3","",""],plain:false,max:10000,show:[-20,40],ends:["−20 °C","40 °C"]}},
{k:"real",n:"Cooling 10.0 g of water",p:"t-curves",why:"The numbers for heat removed now start at 0. On the website now, they start at the right side.",o:{real:true,cool:true}}];
