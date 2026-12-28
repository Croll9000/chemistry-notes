/* graph-examples.js: the graphs for AS.GRAPH.quiz, with their sources. Load after graph-builder.js. */
(function(){
const Q=AS.GRAPH.EXAMPLES={
 boil:{fit:"line",story:"Water boils at a lower temperature in the mountains, where the air pressure is lower. Graph the boiling point of water at these five elevations. Start the y-axis at 85 °C, because all of the boiling points are above it.",
  x:{name:"Elevation",unit:"ft"},y:{name:"Boiling point",unit:"°C"},data:[[0,100.0],[2000,97.8],[5000,95.0],[7500,92.2],[10000,89.4]],text:[["0","100.0"],["2,000","97.8"],["5,000","95.0"],["7,500","92.2"],["10,000","89.4"]],per:{n:1000,say:"1,000 ft"},
  done:"The boiling point decreases by about 1 °C for every 1,000 ft of elevation. Food takes longer to cook in boiling water in the mountains because the water is not as hot.",
  source:"Data: Colorado State University Extension, High Elevation Food Preparation, Table 1. Temperatures were converted from °F."},
 boyle:{fit:"inverse",story:"In 1662, Robert Boyle trapped air in a glass tube and squeezed it into smaller and smaller volumes. Graph the pressure of the air at each volume. Volume goes on the x-axis.",
  x:{name:"Volume",unit:"spaces"},y:{name:"Pressure",unit:"in. Hg"},data:[[48,29.1],[40,35.3],[32,44.2],[24,58.8],[16,87.9],[12,117.6]],text:[["48","29.1"],["40","35.3"],["32","44.2"],["24","58.8"],["16","87.9"],["12","117.6"]],
  done:"The curve falls steeply and then levels off. Multiply the pressure by the volume in any row, and the answer is always close to 1,400. Pressure and volume are inversely proportional.",
  source:"Data: Robert Boyle, A Defence of the Doctrine Touching the Spring and Weight of the Air, 1662. Volumes are in equal spaces marked along the tube. Six of his measurements are shown. Pressures are in inches of mercury (in. Hg), changed from sixteenths to decimals."},
 vapor:{fit:"vapor",given:["axes","scale","points"],scale:{x:[0,25],y:[0,200]},story:"Warm water evaporates more easily than cold water, so its vapor pressure is higher. The points show the vapor pressure at temperatures from 0 °C to 100 °C, in a unit called the torr. Draw the best fit.",
  x:{name:"Temperature",unit:"°C"},y:{name:"Vapor pressure",unit:"torr"},data:[[0,4.6],[10,9.2],[20,17.5],[30,31.8],[40,55.3],[50,92.5],[60,149.4],[70,233.7],[80,355.1],[90,525.8],[100,760.0]],
  done:"The curve gets steeper as the temperature increases. At 100 °C the vapor pressure reaches 760 torr, which is normal air pressure at sea level, so water boils.",
  source:"Data: OpenStax, Chemistry 2e, Appendix E, Table E2."}};
})();
