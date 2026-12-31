/* Questions for the Energy Level and Light Builder (light-builder.html). The wavelengths of hydrogen's lines are from the NIST Atomic Spectra Database. */
AS.LIGHTB.Q=[
 {type:"light",ask:"Show an electron that moves from the second energy level to the fourth. Add the light.",ok:[[2,4]],why:"The second level is n = 2, and the fourth level is n = 4."},
 {type:"light",ask:"Show an electron that falls from the third energy level to the ground state. Add the light.",ok:[[3,1]],why:"The ground state of hydrogen has its electron in n = 1."},
 {type:"light",ask:"A hydrogen atom in its ground state absorbs light. Its electron moves to the fifth energy level. Show this change.",ok:[[1,5]],why:"In the ground state, the electron of hydrogen is in n = 1."},
 {type:"light",ask:"An electron in n = 4 falls and gives off light with the most energy possible. Show the move.",ok:[[4,1]],why:"The bigger the drop, the more energy the light has."},
 {type:"light",ask:"An electron in n = 4 falls and gives off light with the longest wavelength possible. Show the move.",ok:[[4,3]],why:"Light with a longer wavelength has less energy, so the drop is smaller."},
 {type:"light",ask:"An electron in n = 3 returns to the ground state in two steps. Show both moves.",ok:[[3,2],[2,1]],why:"The electron stops at the level between n = 3 and n = 1."},
 {type:"light",ask:"Show the move that gives off this red light. Electrons in hydrogen give off visible light when they fall to n = 2.",ok:[[3,2]],show:[656.3],clue:1,why:"Red has the longest wavelength of visible light, so it comes from the smallest drop to n = 2."},
 {type:"light",ask:"Show the four moves that make the visible lines of hydrogen. Each one ends in n = 2.",ok:[[3,2],[4,2],[5,2],[6,2]],show:[656.3,486.1,434.0,410.2],clue:1,why:"Each line comes from a different level above n = 2."},
 {type:"light",ask:"Many hydrogen atoms have their electron in n = 3. Show every move that can give off light as the electrons return to the ground state.",ok:[[3,2],[2,1],[3,1]],tell:false,why:"Some electrons fall straight to n = 1. Others stop at n = 2 first."}
];
