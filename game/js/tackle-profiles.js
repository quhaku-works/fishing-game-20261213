export const TACKLE_PROFILES_12 = [
  ['Ash Flick',0,52,10,62,1],['Brass Minnow',65,61,12,68,2],
  ['Flax Spool',80,66,16,72,1],['Orchard Bow',110,76,12,80,2],
  ['Honey Spinner',135,70,18,73,3],['Salt Braid',160,72,22,86,2],
  ['Gale Switch',210,92,19,90,3],['Pearl Diver',230,78,27,83,4],
  ['Reef Twine',260,85,25,104,3],['Tempest Cane',330,100,26,110,4],
  ['Star Spoon',375,94,32,100,5],['Tide Cable',440,98,30,125,4]
].map(([name,price,cast,depth,limit,rarity],i)=>({name,price,cast,depth,limit,rarity,type:i%3}))
