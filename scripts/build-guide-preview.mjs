// Bundle local file:// previews from the same program, descriptions and player as the PWA.
import { build, createServer } from 'vite';
import { writeFile } from 'node:fs/promises';
const server=await createServer({configFile:false,optimizeDeps:{noDiscovery:true,include:[]},server:{middlewareMode:true,hmr:false}});
try {
  const {builtInPrograms}=await server.ssrLoadModule('/src/features/program/hooks/usePrograms.ts');
  const {defaultExercises}=await server.ssrLoadModule('/src/features/exercise/hooks/useExercises.ts');
  const {setup}=await server.ssrLoadModule('/src/features/exercise/guides/content.ts');
  const {hasGuide}=await server.ssrLoadModule('/src/features/exercise/guides/guide.ts');
  const program=builtInPrograms.find(p=>p.id==='five-day-40plus');
  const ids=new Set(program.days.flatMap(d=>d.exercises.flatMap(e=>[e.exerciseId,...e.alternativeExerciseIds??[]])));
  const moves=Array.from(ids,id=>{
    const ex=defaultExercises.find(x=>x.id===id);
    if(!hasGuide(id)||!ex?.description?.fi) throw Error('Missing guide: '+id);
    return {id,name:setup[id][0],description:{fi:ex.description.fi}};
  });
  const result=await build({configFile:false,logLevel:'silent',publicDir:false,build:{write:false,
    lib:{entry:'src/features/exercise/guides/guide.ts',name:'GymGuide',formats:['iife']}}});
  await writeFile('docs/guide-preview.js',result[0].output[0].code+'\nconst programGuideMoves='+JSON.stringify(moves)+';\n');
  console.log('Bundled '+ids.size+' guides.');
}finally{await server.close()}
