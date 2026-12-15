import {sampleSizes,validate} from './pose.mjs';
import moves from './moves.json' with {type:'json'};

for(const move of moves)validate(move);
console.log('Liikeradat tarkistettu. Liikkeitä '+moves.length+', mittayhdistelmiä '+sampleSizes.length+'.');
