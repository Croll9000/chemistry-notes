/* curve-questions.js: heating and cooling curves for AS.GRAPH.quiz, with their sources. Load after curve-builder.js. */
(function(){
const G=AS.GRAPH, NAMES=["Solid","Liquid","Gas","Melting","Freezing","Vaporization","Condensation"], NYS="New York State Reference Tables for Physical Setting/Chemistry";
G.CURVES={
 water:{curve:"heat",story:"A sample of ice at −40. °C is heated until it is steam at 140. °C. Draw its heating curve, and name each part.",
  x:{name:"Heat added or time",n:20},y:{name:"Temperature",unit:"°C",lo:-50,step:50,n:20,every:5},
  know:[["Melting point","0. °C"],["Boiling point","100. °C"],["Heat of fusion","334 J/g"],["Heat of vaporization","2260 J/g"]],cards:NAMES,
  path:[[0,-40],[2.8,0],[6.8,0],[10,100],[16.2,100],[19,140]],names:["Solid","Melting","Liquid","Vaporization","Gas"],
  done:"The temperature rises when only one phase is present. During melting and vaporization, the added heat pulls the molecules apart, so the temperature stays the same.",
  source:"Data: "+NYS+", Table B, and OpenStax, Chemistry 2e."},
 naphthalene:{curve:"cool",story:"Naphthalene is the solid in some mothballs. A sample of naphthalene gas at 240. °C is cooled to 60. °C. Draw its cooling curve, and name each part.",
  x:{name:"Heat removed or time",n:20},y:{name:"Temperature",unit:"°C",lo:50,step:50,n:20,every:5},
  know:[["Melting point","80. °C"],["Boiling point","217 °C"],["Heat of fusion","19.1 kJ/mol"],["Heat of vaporization","48.7 kJ/mol"]],cards:NAMES,
  path:[[0,240],[2.8,217],[9,217],[12.2,80],[16.2,80],[19,60]],names:["Gas","Condensation","Liquid","Freezing","Solid"],
  done:"Heat is released during the whole curve. During condensation and freezing, the molecules move closer together and the temperature stays the same.",
  source:"Data: NIST Chemistry WebBook, naphthalene."},
 energy:{curve:"heat",story:"A 10.0 g sample of ice at −50.0 °C is heated until it is liquid water at 100.0 °C. Calculate the heat for each part, and draw the curve. Then show where the kinetic energy (KE) or the potential energy (PE) increases.",
  x:{name:"Heat added",unit:"kJ",lo:0,step:2,n:20,every:4},y:{name:"Temperature",unit:"°C",lo:-50,step:50,n:16,every:5},
  know:[["Melting point","0.0 °C"],["Specific heat of ice","2.09 J/g·°C"],["Heat of fusion","334 J/g"],["Specific heat of water","4.18 J/g·°C"]],cards:["KE increases","PE increases"],many:true,
  path:[[0,-50],[1.045,0],[4.385,0],[8.565,100]],names:["KE increases","PE increases","KE increases"],
  done:"The ice takes 1.05 kJ, melting takes 3.34 kJ, and the liquid water takes 4.18 kJ. Kinetic energy increases when the temperature increases. Potential energy increases while the ice melts.",
  source:"Data: "+NYS+", Table B, and OpenStax, Chemistry 2e."}};
})();
