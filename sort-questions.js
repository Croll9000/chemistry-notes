/* Questions for the Sort and Rank Builder (sort-builder.html).
   Atomic radii and first ionization energies are the values in site.js (CRC Handbook of Chemistry and Physics). Boiling points are from the same handbook. */
AS.SORT.Q=[
 {type:"sort",ask:"Sort each substance as an element, a compound or a mixture.",ask3:"Sort these substances by the kinds of atoms and how they are combined. Name each group.",
  groups:[["Element","An element has only one kind of atom."],["Compound","A compound has two or more elements that are chemically bonded in a fixed ratio."],["Mixture","A mixture has two or more substances that are not chemically bonded to each other."]],
  cards:[["{Cu}",0],["{H2O}",1],["Salt water",2],["{O2}",0,"The two atoms are the same element."],["{CO2}",1],["Air",2],["{NaCl}",1],["{He}",0],["Soil",2]]},
 {type:"sort",ask:"Sort each change as physical or chemical.",ask3:"Sort these changes by whether a new substance forms. Name each group.",
  groups:[[["Physical change","Physical"],"In a physical change, no new substance forms."],[["Chemical change","Chemical"],"In a chemical change, at least one new substance forms."]],
  cards:[["Ice melts",0],["Wood burns",1],["Iron rusts",1],["Sugar dissolves in water",0,"The sugar molecules are still there, spread out in the water."],["Glass breaks",0],["Milk turns sour",1],["Water boils",0,"The steam is still water, {H2O}."],["Hydrogen and oxygen form water",1]]},
 {type:"sort",ask:"Sort each element as a metal, a nonmetal or a metalloid.",ask3:"Sort these elements by their place on the Periodic Table. Name each group.",
  groups:[["Metal","Metals are to the left of the zigzag line."],["Metalloid","Metalloids are next to the zigzag line."],["Nonmetal","Nonmetals are to the right of the zigzag line. Hydrogen is a nonmetal, too."]],
  cards:[["{Mg}",0],["{Fe}",0],["{Ag}",0],["{Si}",1],["{As}",1],["{B}",1],["{N}",2],["{Br}",2],["{Ar}",2]]},
 {type:"rank",ask:"Put these atoms in order from smallest to largest radius.",ends:["Smallest radius","Largest radius"],unit:"pm",why:"Going down a group, each atom has one more energy level, so the radius is larger.",
  cards:[["{Na}",160],["{Li}",130],["{Rb}",215],["{K}",200]]},
 {type:"rank",ask:"Put these atoms in order from smallest to largest radius.",ends:["Smallest radius","Largest radius"],unit:"pm",why:"Going across a period, each atom has more protons and the same number of energy levels. The nucleus pulls the electrons closer.",
  cards:[["{Mg}",140],["{Cl}",100],["{Na}",160],["{P}",109],["{Al}",124]]},
 {type:"rank",ask:"Put these atoms in order from lowest to highest first ionization energy.",ends:["Lowest energy","Highest energy"],unit:"kJ/mol",why:"The farther the valence electrons are from the nucleus, the easier it is to remove one.",
  cards:[["{Ne}",2081],["{He}",2372],["{Kr}",1351],["{Ar}",1521]]},
 {type:"sort",ask:"Sort each compound as ionic or covalent.",ask3:"Sort these compounds by the type of bonding. Name each group.",
  groups:[["Ionic","An ionic compound has a metal and a nonmetal, or a polyatomic ion."],[["Covalent","Molecular"],"A covalent compound has only nonmetals."]],
  cards:[["{NaCl}",0],["{H2O}",1],["{MgO}",0],["{CO2}",1],["{KNO3}",0],["{NH3}",1],["{CaBr2}",0],["{CH4}",1]]},
 {type:"rank",ask:"Put these substances in order from lowest to highest boiling point.",ends:["Lowest boiling point","Highest boiling point"],unit:"°C",why:"Hydrogen bonds are stronger than dipole–dipole attractions, and nonpolar molecules this small have the weakest attractions.",
  cards:[["pic:CH3OH|{CH3OH}",65],["pic:CH4|{CH4}",-161],["pic:CH3Cl|{CH3Cl}",-24]]}
];
