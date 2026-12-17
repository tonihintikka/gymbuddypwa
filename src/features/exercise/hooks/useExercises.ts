/**
 * Custom hook for managing exercises
 */
import { useCallback, useMemo } from 'react';
import { v4 as uuidv4 } from 'uuid';
import { useIndexedDB } from '../../../hooks/useIndexedDB';
import { Exercise } from '../../../types/models';
import { STORES } from '../../../services/db';

// Built-in exercises
export const defaultExercises: Exercise[] = [
      // Chest
      {
        id: 'bench-press', name: 'Bench Press', isCustom: false, muscleGroup: 'Chest', category: 'Push', side: 'Front', baseExercise: 'Bench Press',
        description: {
          fi: "Tangolla tehtävä penkkipunnerrus vahvistaa rintalihaksia, ojentajia ja etuolkapäitä. Pidä lapaluut alhaalla ja takana ja jalat tukevasti lattiassa. Laske tanko hallitusti rinnan alaosaan äläkä lukitse kyynärpäitä yläasennossa.",
          en: "Barbell bench press strengthens the chest, triceps and front shoulders. Keep your shoulder blades down and back and your feet firmly on the floor. Lower the bar with control to the lower chest, and don't lock your elbows at the top.",
        },
      },

      {
        id: 'incline-bench-press', name: 'Incline Bench Press', isCustom: false, muscleGroup: 'Chest', category: 'Push', side: 'Front', baseExercise: 'Bench Press',
        description: {
          fi: "Vinopenkillä tehtävä tankopunnerrus kohdistaa kuormaa rintalihaksen yläosaan ja etuolkapäihin. Pidä selkä ja lapaluut penkissä. Laske tanko hallitusti ylärintaan ja pysy mukavalla liikeradalla.",
          en: "Incline barbell bench press puts more of the load on the upper chest and front shoulders. Keep your back and shoulder blades on the bench. Lower the bar with control toward the upper chest, and stay within a comfortable range of motion.",
        },
      },

      {
        id: 'decline-bench-press', name: 'Decline Bench Press', isCustom: false, muscleGroup: 'Chest', category: 'Push', side: 'Front', baseExercise: 'Bench Press',
        description: {
          fi: "Alaviistopenkillä tehtävä tankopunnerrus painottaa rintalihaksen alaosaa. Laske tanko hallitusti rinnan alaosaan äläkä pomputa sitä rinnasta. Varmista, että jalat ovat tukevasti tuissa.",
          en: "Decline barbell bench press emphasises the lower chest. Lower the bar with control to the lower chest, and don't bounce it off your chest. Make sure your legs are secure in the supports.",
        },
      },

      {
        id: 'dumbbell-bench-press', name: 'Dumbbell Bench Press', isCustom: false, muscleGroup: 'Chest', category: 'Push', side: 'Front', baseExercise: 'Bench Press',
        description: {
          fi: "Käsipainopenkkipunnerrus harjoittaa rintaa, ja kumpikin käsi liikkuu omalla radallaan. Pidä ranteet suorina ja kyynärpäät hieman vartalon suuntaan. Laske painot hallitusti äläkä lukitse kyynärpäitä ylhäällä.",
          en: "Dumbbell bench press trains the chest, with each arm moving on its own path. Keep your wrists straight and your elbows slightly tucked toward your body. Lower the weights with control, and don't lock your elbows at the top.",
        },
      },

      {
        id: 'incline-dumbbell-bench-press', name: 'Incline Dumbbell Bench Press', isCustom: false, muscleGroup: 'Chest', category: 'Push', side: 'Front', baseExercise: 'Bench Press',
        description: {
          fi: "Vinopenkin käsipainopunnerrus kohdistuu rinnan yläosaan ja etuolkapäihin. Pidä lapaluut penkissä. Laske painot hallitusti noin olkapäiden tasolle ja työnnä ylös lukitsematta kyynärpäitä.",
          en: "Incline dumbbell press targets the upper chest and front shoulders. Keep your shoulder blades on the bench. Lower the weights with control to about shoulder level, and press up without locking your elbows.",
        },
      },

      {
        id: 'dumbbell-fly', name: 'Dumbbell Fly', isCustom: false, muscleGroup: 'Chest', category: 'Push', side: 'Front', baseExercise: 'Fly',
        description: {
          fi: "Käsipainovipunostot venyttävät ja vahvistavat rintalihaksia. Pidä kyynärpäissä pieni, vakio kulma. Avaa kädet vain mukavaan venytykseen asti ja palauta ne hallitusti yhteen.",
          en: "Dumbbell fly stretches and strengthens the chest muscles. Keep a small, fixed bend in your elbows. Open your arms only to a comfortable stretch, and bring them back together with control.",
        },
      },

      {
        id: 'cable-fly', name: 'Cable Fly', isCustom: false, muscleGroup: 'Chest', category: 'Push', side: 'Front', baseExercise: 'Fly',
        description: {
          fi: "Taljavipunostot pitävät jännityksen rinnassa koko liikkeen ajan. Seiso tukevasti porrasasennossa ja pidä kyynärpäät hieman koukussa. Tuo kädet yhteen hallitusti ilman nykäisyä.",
          en: "Cable fly keeps tension on the chest throughout the movement. Stand steadily in a staggered stance and keep a slight bend in your elbows. Bring your hands together with control, without jerking.",
        },
      },

      {
        id: 'smith-bench-press', name: 'Smith Bench Press', isCustom: false, muscleGroup: 'Chest', category: 'Push', side: 'Front', baseExercise: 'Bench Press',
        description: {
          fi: "Smith-laitteen penkkipunnerrus ohjaa tangon kiinteää rataa pitkin ja harjoittaa rintaa. Aseta penkki niin, että tanko laskeutuu rinnan alaosaan. Laske tanko hallitusti äläkä lukitse kyynärpäitä.",
          en: "Smith machine bench press guides the bar along a fixed path and trains the chest. Set the bench so the bar lowers to the lower chest. Lower the bar with control, and don't lock your elbows.",
        },
      },

      {
        id: 'smith-incline-bench-press', name: 'Smith Incline Bench Press', isCustom: false, muscleGroup: 'Chest', category: 'Push', side: 'Front', baseExercise: 'Bench Press',
        description: {
          fi: "Smith-laitteen vinopenkkipunnerrus kohdistuu rinnan yläosaan ohjatulla tangolla. Pidä lapaluut penkissä. Laske tanko hallitusti ylärintaan ja pysy mukavalla liikeradalla.",
          en: "Smith machine incline bench press targets the upper chest with a guided bar. Keep your shoulder blades on the bench. Lower the bar with control toward the upper chest, and stay within a comfortable range of motion.",
        },
      },

      {
        id: 'push-up', name: 'Push-up', isCustom: false, muscleGroup: 'Chest', category: 'Push', side: 'Front', baseExercise: 'Push-up',
        description: {
          fi: "Punnerrus harjoittaa rintaa, ojentajia ja keskivartaloa omalla kehonpainolla. Pidä vartalo suorana linjana päästä kantapäihin. Laskeudu hallitusti ja työnnä ylös lukitsematta kyynärpäitä; koroketta vasten tehty versio keventää liikettä.",
          en: "Push-up trains the chest, triceps and core with your body weight. Keep your body in a straight line from head to heels. Lower with control and press up without locking your elbows; doing it against a raised surface makes it easier.",
        },
      },

      {
        id: 'push-ups', name: 'Push-ups', isCustom: false, muscleGroup: 'Chest', category: 'Push', side: 'Front', baseExercise: 'Push-up',
        description: {
          fi: "Punnerrus harjoittaa rintaa, ojentajia ja keskivartaloa omalla kehonpainolla. Pidä vartalo suorana linjana päästä kantapäihin. Laskeudu hallitusti ja työnnä ylös lukitsematta kyynärpäitä; koroketta vasten tehty versio keventää liikettä.",
          en: "Push-up trains the chest, triceps and core with your body weight. Keep your body in a straight line from head to heels. Lower with control and press up without locking your elbows; doing it against a raised surface makes it easier.",
        },
      },

      {
        id: 'dips', name: 'Dips', isCustom: false, muscleGroup: 'Chest', category: 'Push', side: 'Front', baseExercise: 'Dips',
        description: {
          fi: "Nojapuudit harjoittavat rintaa ja ojentajia. Laskeudu vain niin alas kuin olkapäät tuntuvat mukavilta, ja pidä hartiat alhaalla. Nouse hallitusti ilman heilahtelua.",
          en: "Dips train the chest and triceps. Lower only as far as your shoulders feel comfortable, and keep your shoulders down. Rise with control without swinging.",
        },
      },

      {
        id: 'ironfit-seated-chest-press-slight-decline', name: 'IronFit Seated Chest Press – Slight Decline', isCustom: false, muscleGroup: 'Chest', category: 'Push', side: 'Front', baseExercise: 'Chest Press',
        aliases: ["Machine Decline Chest Press", "Seated Decline Chest Press (Machine)"],
        description: {
          fi: "Koneellinen istuva rintaprässi (IronFit), jossa työntö kulkee hieman alaviistoon. Kuorma painottuu rintalihaksen alaosaan, ja olkapäät pysyvät kevyemmällä rasituksella kuin vaakaprässissä. Pidä lapaluut alhaalla ja takana, työnnä hallitusti alaviistoon äläkä lukitse kyynärpäitä.",
          en: "Seated machine chest press (IronFit) with a slight decline pressing path. Emphasises the lower chest and is easier on the shoulders than a horizontal press. Keep your shoulder blades down and back, press in a controlled path slightly downward, and don't lock out your elbows.",
        },
      },

      {
        id: 'iconiq-plate-loaded-incline-chest-press', name: 'ICONIQ Plate-Loaded Incline Chest Press', isCustom: false, muscleGroup: 'Chest', category: 'Push', side: 'Front', baseExercise: 'Incline Chest Press',
        description: {
          fi: "Levypainotteinen ICONIQ-vinorintaprässi kohdistaa kuormaa rinnan yläosaan ohjatulla radalla. Pidä selkä ja lapaluut selkänojaa vasten. Työnnä hallitusti ylösviistoon äläkä lukitse kyynärpäitä.",
          en: "Plate-loaded ICONIQ incline chest press puts more load on the upper chest along a guided path. Keep your back and shoulder blades against the back pad. Press up and forward with control, and don't lock your elbows.",
        },
      },

      {
        id: 'primal-seated-chest-press-slight-decline', name: 'PRIMAL Seated Chest Press – Slight Decline', isCustom: false, muscleGroup: 'Chest', category: 'Push', side: 'Front', baseExercise: 'Chest Press',
        description: {
          fi: "Koneellinen istuva rintaprässi (PRIMAL), jossa työntö kulkee hieman alaviistoon ja kuorma painottuu rintalihaksen alaosaan. Pidä lapaluut alhaalla ja takana. Työnnä hallitusti alaviistoon äläkä lukitse kyynärpäitä.",
          en: "Seated machine chest press (PRIMAL) with a slight decline pressing path that emphasises the lower chest. Keep your shoulder blades down and back. Press slightly downward with control, and don't lock out your elbows.",
        },
      },

      {
        id: 'precor-pec-fly', name: 'PRECOR Pec Fly', isCustom: false, muscleGroup: 'Chest', category: 'Push', side: 'Front', baseExercise: 'Fly',
        aliases: ["Pec Deck", "Machine Chest Fly"],
        description: {
          fi: "PRECOR-rintalaite (pec fly) vie kädet kaarevalla radalla yhteen ja harjoittaa rintalihaksia. Säädä istuin niin, että kyynärpäät tai kädensijat ovat rinnan korkeudella. Vie kädet yhteen hallitusti äläkä anna painon tempaista käsiä taakse.",
          en: "PRECOR pec fly brings the arms together on an arc and trains the chest. Set the seat so your elbows or the handles are at chest height. Bring your arms together with control, and don't let the weight pull your arms back.",
        },
      },


      // Back
      {
        id: 'pull-up', name: 'Pull-up', isCustom: false, muscleGroup: 'Back', category: 'Pull', side: 'Back', baseExercise: 'Pull-up',
        description: {
          fi: "Leuanveto myötäotteella vahvistaa selän leveää lihasta ja käsivarsia. Aloita hallitusta roikunnasta ja vedä rinta kohti tankoa heilumatta. Laskeudu hitaasti; avustettu laite tai kuminauha keventää liikettä tarvittaessa.",
          en: "Pull-up with an overhand grip strengthens the lats and arms. Start from a controlled hang and pull your chest toward the bar without swinging. Lower slowly; an assisted machine or a band can make it lighter if needed.",
        },
      },

      {
        id: 'pull-ups', name: 'Pull-ups', isCustom: false, muscleGroup: 'Back', category: 'Pull', side: 'Back', baseExercise: 'Pull-up',
        description: {
          fi: "Leuanveto myötäotteella vahvistaa selän leveää lihasta ja käsivarsia. Aloita hallitusta roikunnasta ja vedä rinta kohti tankoa heilumatta. Laskeudu hitaasti; avustettu laite tai kuminauha keventää liikettä tarvittaessa.",
          en: "Pull-up with an overhand grip strengthens the lats and arms. Start from a controlled hang and pull your chest toward the bar without swinging. Lower slowly; an assisted machine or a band can make it lighter if needed.",
        },
      },

      {
        id: 'chin-up', name: 'Chin-up', isCustom: false, muscleGroup: 'Back', category: 'Pull', side: 'Back', baseExercise: 'Pull-up',
        aliases: ["Underhand Pull-up"],
        description: {
          fi: "Leuanveto vastaotteella vahvistaa selkää ja kuormittaa hauista enemmän kuin myötäote. Vedä leuka tangon yli hallitusti ja pidä keskivartalo tiukkana. Laskeudu hitaasti ilman pudotusta.",
          en: "Chin-up with an underhand grip strengthens the back and works the biceps more than an overhand pull-up. Pull your chin over the bar with control and keep your midsection firm. Lower slowly without dropping.",
        },
      },

      {
        id: 'lat-pulldown', name: 'Lat Pulldown', isCustom: false, muscleGroup: 'Back', category: 'Pull', side: 'Back', baseExercise: 'Lat Pulldown',
        description: {
          fi: "Ylätalja harjoittaa selän leveää lihasta. Vedä tanko rinnan yläosaan vetämällä lapoja alas äläkä nojaa voimakkaasti taakse. Palauta tanko ylös hallitusti, äläkä vedä sitä niskan taakse.",
          en: "Lat pulldown trains the lats. Pull the bar to the upper chest by drawing your shoulder blades down, and don't lean far back. Return the bar up with control, and don't pull it behind your neck.",
        },
      },

      {
        id: 'lat-pulldown-wide-overhand-grip', name: 'Lat Pulldown – Wide Overhand Grip', isCustom: false, muscleGroup: 'Back', category: 'Pull', side: 'Back', baseExercise: 'Lat Pulldown',
        aliases: ["Wide Grip Lat Pulldown"],
        description: {
          fi: "Ylätalja leveällä myötäotteella on perinteinen versio, joka painottaa leveää selkälihasta ja yläselkää. Vedä tanko solisluun kohdalle vetämällä lapoja alas äläkä nojaa voimakkaasti taakse. Palauta tanko ylös hallitusti, äläkä vedä sitä koskaan niskan taakse.",
          en: "Wide overhand grip lat pulldown is the classic version and emphasises the lats and upper back. Pull the bar to your collarbone by drawing your shoulder blades down, and don't lean far back. Return the bar up with control, and never pull it behind your neck.",
        },
      },

      {
        id: 'lat-pulldown-close-neutral-grip', name: 'Lat Pulldown – Close Neutral Grip (V-handle)', isCustom: false, muscleGroup: 'Back', category: 'Pull', side: 'Back', baseExercise: 'Lat Pulldown',
        aliases: ["V-Bar Pulldown", "Close Grip Lat Pulldown"],
        description: {
          fi: "Ylätalja kapealla neutraaliotteella (V-kahva) antaa pidemmän liikeradan ja kuormittaa enemmän leveän selkälihaksen alaosaa ja hauista. Liike on usein olkapäille ystävällisin. Vedä kahva rinnan yläosaan hallitusti ja palauta se ylös hitaasti.",
          en: "Close neutral grip lat pulldown (V-handle) gives a longer range of motion and works the lower lats and biceps more. It is often the most shoulder-friendly grip. Pull the handle to the upper chest with control, and return it up slowly.",
        },
      },

      {
        id: 'lat-pulldown-underhand-grip', name: 'Lat Pulldown – Underhand Grip', isCustom: false, muscleGroup: 'Back', category: 'Pull', side: 'Back', baseExercise: 'Lat Pulldown',
        aliases: ["Reverse Grip Lat Pulldown"],
        description: {
          fi: "Ylätalja vastaotteella, kapealla tai hartianlevyisellä otteella, kuormittaa hauista enemmän ja on yleensä vahvin variaatio. Pidä ranteet suorina ja vedä tanko rinnan yläosaan. Palauta tanko ylös hallitusti.",
          en: "Underhand grip lat pulldown, with a close or shoulder-width grip, works the biceps more and is usually the strongest variation. Keep your wrists straight and pull the bar to the upper chest. Return the bar up with control.",
        },
      },

      {
        id: 'lat-pulldown-wide-neutral-grip', name: 'Lat Pulldown – Wide Neutral Grip', isCustom: false, muscleGroup: 'Back', category: 'Pull', side: 'Back', baseExercise: 'Lat Pulldown',
        aliases: ["Parallel Grip Lat Pulldown"],
        description: {
          fi: "Ylätalja leveällä neutraaliotteella (rinnakkaiskahvat) on välimuoto leveän ja kapean otteen välillä ja usein olkapäille mukava. Vedä kahvat rinnan yläosaan vetämällä lapoja alas. Palauta kahvat ylös hallitusti.",
          en: "Wide neutral grip lat pulldown (parallel handles) is a middle ground between wide and close grips and is often comfortable for the shoulders. Pull the handles to the upper chest by drawing your shoulder blades down. Return the handles up with control.",
        },
      },

      {
        id: 'barbell-row', name: 'Barbell Row', isCustom: false, muscleGroup: 'Back', category: 'Pull', side: 'Back', baseExercise: 'Row',
        description: {
          fi: "Kulmasoutu tangolla vahvistaa yläselkää. Pidä selkä neutraalina ja polvet hieman koukussa. Vedä tanko kohti alavatsaa ja laske se hallitusti ilman nykäisyä.",
          en: "Barbell bent-over row strengthens the upper back. Keep your back neutral and your knees slightly bent. Pull the bar toward your lower stomach, and lower it with control without jerking.",
        },
      },

      {
        id: 'dumbbell-row', name: 'Dumbbell Row', isCustom: false, muscleGroup: 'Back', category: 'Pull', side: 'Back', baseExercise: 'Row',
        description: {
          fi: "Käsipainosoutu harjoittaa selkää yksi puoli kerrallaan. Tue toinen käsi ja polvi penkkiin ja pidä selkä suorana. Vedä kyynärpää taakse vartalon viereen hallitusti.",
          en: "Dumbbell row trains the back one side at a time. Brace your other hand and knee on a bench and keep your back flat. Pull your elbow back beside your body with control.",
        },
      },

      {
        id: 'seated-cable-row', name: 'Seated Cable Row', isCustom: false, muscleGroup: 'Back', category: 'Pull', side: 'Back', baseExercise: 'Row',
        description: {
          fi: "Istuen tehtävä alataljasoutu vahvistaa keskiselkää. Pidä selkä neutraalina ja vedä kahva kohti vatsaa puristaen lapoja yhteen. Palauta kädet eteen hallitusti pyöristämättä selkää.",
          en: "Seated cable row strengthens the mid-back. Keep your back neutral and pull the handle toward your stomach while squeezing your shoulder blades together. Return your arms forward with control without rounding your back.",
        },
      },

      {
        id: 't-bar-row', name: 'T-Bar Row', isCustom: false, muscleGroup: 'Back', category: 'Pull', side: 'Back', baseExercise: 'Row',
        description: {
          fi: "T-tankosoutu harjoittaa selkää. Pidä rintakehä auki ja selkä neutraalina. Vedä kahva kohti vartaloa ja laske paino hallitusti.",
          en: "T-bar row trains the back. Keep your chest open and your back neutral. Pull the handle toward your body, and lower the weight with control.",
        },
      },

      {
        id: 't-bar-row-close-grip', name: 'T-Bar Row (Close Grip)', isCustom: false, muscleGroup: 'Back', category: 'Pull', side: 'Back', baseExercise: 'Row',
        description: {
          fi: "T-tankosoutu kapealla otteella kohdistuu enemmän selän keskiosaan ja leveään selkälihakseen. Pidä selkä neutraalina ja vartalo vakaana. Vedä kahva hallitusti kohti alavatsaa.",
          en: "Close-grip T-bar row puts more emphasis on the mid-back and lats. Keep your back neutral and your torso steady. Pull the handle with control toward your lower stomach.",
        },
      },

      {
        id: 't-bar-row-wide-grip', name: 'T-Bar Row (Wide Grip)', isCustom: false, muscleGroup: 'Back', category: 'Pull', side: 'Back', baseExercise: 'Row',
        description: {
          fi: "T-tankosoutu leveällä otteella kohdistuu enemmän yläselkään ja takaolkapäihin. Pidä kyynärpäät hieman ulompana ja selkä neutraalina. Vedä ja palauta paino hallitusti.",
          en: "Wide-grip T-bar row puts more emphasis on the upper back and rear shoulders. Keep your elbows a little wider and your back neutral. Pull and return the weight with control.",
        },
      },

      {
        id: 'angled-t-bar-row', name: 'Angled T-Bar Row Machine', isCustom: false, muscleGroup: 'Back', category: 'Pull', side: 'Back', baseExercise: 'Row',
        description: {
          fi: "Kulmassa oleva T-tankosoutulaite tukee rintaa ja harjoittaa selkää. Pidä rinta tukea vasten. Vedä kahvat hallitusti taakse ja palauta ne ilman, että hartiat nousevat korviin.",
          en: "Angled T-bar row machine supports the chest and trains the back. Keep your chest against the pad. Pull the handles back with control, and return them without shrugging your shoulders up.",
        },
      },

      {
        id: 'deadlift', name: 'Deadlift', isCustom: false, muscleGroup: 'Back', category: 'Pull', side: 'Back', baseExercise: 'Deadlift',
        description: {
          fi: "Maastaveto vahvistaa takaketjua: selkää, pakaroita ja takareisiä. Pidä tanko lähellä sääriä ja selkä neutraalina, ja nouse ojentamalla lonkat. Käytä maltillista kuormaa ja lopeta sarja, jos selän asento alkaa pyöristyä.",
          en: "Deadlift strengthens the back side of the body: back, glutes and hamstrings. Keep the bar close to your shins and your back neutral, and stand up by extending your hips. Use a moderate load, and end the set if your back starts to round.",
        },
      },

      {
        id: 'romanian-deadlift', name: 'Romanian Deadlift', isCustom: false, muscleGroup: 'Hamstrings', category: 'Pull', side: 'Back', baseExercise: 'Deadlift',
        aliases: ["RDL"],
        description: {
          fi: "Romanialainen maastaveto painottaa takareisiä ja pakaroita. Pidä polvet hieman koukussa ja selkä neutraalina, ja työnnä lantiota taakse. Laske tanko vain niin alas kuin takareidet sallivat ilman selän pyöristymistä.",
          en: "Romanian deadlift emphasises the hamstrings and glutes. Keep your knees slightly bent and your back neutral, and push your hips back. Lower the bar only as far as your hamstrings allow without rounding your back.",
        },
      },

      {
        id: 'sumo-deadlift', name: 'Sumo Deadlift', isCustom: false, muscleGroup: 'Glutes', category: 'Pull', side: 'Back', baseExercise: 'Deadlift',
        description: {
          fi: "Sumomaastaveto leveällä haara-asennolla painottaa pakaroita ja sisäreisiä ja pitää ylävartalon pystymmässä. Pidä selkä neutraalina ja polvet varpaiden suuntaan. Nosta ja laske tanko hallitusti.",
          en: "Sumo deadlift uses a wide stance, emphasises the glutes and inner thighs, and keeps the torso more upright. Keep your back neutral and your knees tracking over your toes. Lift and lower the bar with control.",
        },
      },

      {
        id: 'smith-row', name: 'Smith Bent-over Row', isCustom: false, muscleGroup: 'Back', category: 'Pull', side: 'Back', baseExercise: 'Row',
        description: {
          fi: "Smith-laitteen kulmasoutu harjoittaa yläselkää ohjatulla tangolla. Pidä selkä neutraalina ja vartalo etukenossa. Vedä tanko kohti alavatsaa ja laske se hallitusti.",
          en: "Smith machine bent-over row trains the upper back with a guided bar. Keep your back neutral and your torso hinged forward. Pull the bar toward your lower stomach, and lower it with control.",
        },
      },


      // Shoulders
      {
        id: 'overhead-press', name: 'Overhead Press', isCustom: false, muscleGroup: 'Shoulders', category: 'Push', side: 'Front', baseExercise: 'Overhead Press',
        aliases: ["Military Press", "Shoulder Press"],
        description: {
          fi: "Pystypunnerrus vahvistaa hartioita ja ojentajia. Pidä keskivartalo ja pakarat tiukkana äläkä kaarra alaselkää. Työnnä tanko ylös hallitusti ja laske se olkapäiden eteen.",
          en: "Overhead press strengthens the shoulders and triceps. Keep your midsection and glutes firm, and avoid arching your lower back. Press the bar up with control, and lower it in front of your shoulders.",
        },
      },

      {
        id: 'dumbbell-shoulder-press', name: 'Dumbbell Shoulder Press', isCustom: false, muscleGroup: 'Shoulders', category: 'Push', side: 'Front', baseExercise: 'Overhead Press',
        description: {
          fi: "Käsipainoilla tehtävä pystypunnerrus harjoittaa hartioita. Istu tai seiso tukevasti ja pidä ranteet suorina. Työnnä painot ylös hallitusti lukitsematta kyynärpäitä.",
          en: "Dumbbell shoulder press trains the shoulders. Sit or stand steadily and keep your wrists straight. Press the weights up with control without locking your elbows.",
        },
      },

      {
        id: 'lateral-raise', name: 'Lateral Raise', isCustom: false, muscleGroup: 'Shoulders', category: 'Push', side: 'Front', baseExercise: 'Lateral Raise',
        description: {
          fi: "Sivunostot kohdistuvat hartian keskiosaan. Nosta käsipainot sivulle noin olkapäiden korkeudelle kevyellä kyynärpään koukulla. Älä heilauta vartaloa, ja laske painot hallitusti; kevyt kuorma riittää.",
          en: "Lateral raise targets the side of the shoulders. Lift the dumbbells out to about shoulder height with a slight bend in your elbows. Don't swing your body, and lower the weights with control; a light load is enough.",
        },
      },

      {
        id: 'front-raise', name: 'Front Raise', isCustom: false, muscleGroup: 'Shoulders', category: 'Push', side: 'Front', baseExercise: 'Front Raise',
        description: {
          fi: "Etunostot kohdistuvat etuolkapäähän. Nosta paino eteen noin olkapään korkeudelle hallitusti. Pidä vartalo paikallaan ja laske paino hitaasti.",
          en: "Front raise targets the front of the shoulders. Raise the weight forward to about shoulder height with control. Keep your torso still, and lower the weight slowly.",
        },
      },

      {
        id: 'dumbbell-front-raise', name: 'Dumbbell Front Raise', isCustom: false, muscleGroup: 'Shoulders', category: 'Push', side: 'Front', baseExercise: 'Front Raise',
        description: {
          fi: "Etunostot kohdistuvat etuolkapäähän. Nosta paino eteen noin olkapään korkeudelle hallitusti. Pidä vartalo paikallaan ja laske paino hitaasti.",
          en: "Front raise targets the front of the shoulders. Raise the weight forward to about shoulder height with control. Keep your torso still, and lower the weight slowly.",
        },
      },

      {
        id: 'cable-lateral-raise', name: 'Cable Lateral Raise', isCustom: false, muscleGroup: 'Shoulders', category: 'Push', side: 'Front', baseExercise: 'Lateral Raise',
        description: {
          fi: "Taljan sivunosto pitää jännityksen hartian sivuosassa. Seiso sivuttain taljaan nähden ja nosta kahva sivulle noin olkapään korkeudelle ilman heilautusta. Palauta kahva hallitusti.",
          en: "Cable lateral raise keeps tension on the side of the shoulder. Stand side-on to the cable and raise the handle out to about shoulder height without swinging. Return the handle with control.",
        },
      },

      {
        id: 'machine-lateral-raise', name: 'Machine Lateral Raise', isCustom: false, muscleGroup: 'Shoulders', category: 'Push', side: 'Front', baseExercise: 'Lateral Raise',
        aliases: ['Lateral Raise Machine', 'Seated Lateral Raise'],
        description: {
          fi: "Rintatuettu sivunosto laitteessa kohdistuu hartian sivuun; ylätrapetsi ja etuolkapää avustavat. Säädä istuin niin, että olkanivel on vivun nivelen tasalla. Tue rinta pehmusteeseen, ota kahvoista neutraali ote ja pidä kyynärpäissä pieni koukku. Nosta kahvat sivuille noin olkapäiden korkeudelle kyynärpäät edellä ilman kohautusta, ja laske hallitusti. Kevyt kuorma riittää; 40+ -ohjelmassa tavoitteena on noin kaksi toistoa varastossa.",
          en: "The chest-supported lateral raise machine targets the side of the shoulders, with the upper traps and front delts assisting. Set the seat so your shoulder joint lines up with the lever pivot. Keep your chest on the pad, hold the handles with a neutral grip and a slight elbow bend. Lead with your elbows and raise the handles out to about shoulder height without shrugging, then lower under control. A light load is enough; in the 40+ program the target is about two reps in reserve.",
        },
      },

      {
        id: 'smith-shoulder-press', name: 'Smith Shoulder Press', isCustom: false, muscleGroup: 'Shoulders', category: 'Push', side: 'Front', baseExercise: 'Overhead Press',
        description: {
          fi: "Smith-laitteen pystypunnerrus harjoittaa hartioita ohjatulla tangolla. Pidä selkä tuettuna ja keskivartalo tiukkana. Työnnä tanko ylös ja laske se hallitusti olkapäiden eteen.",
          en: "Smith machine shoulder press trains the shoulders with a guided bar. Keep your back supported and your midsection firm. Press the bar up, and lower it with control in front of your shoulders.",
        },
      },

      {
        id: 'face-pull', name: 'Face Pull', isCustom: false, muscleGroup: 'Shoulders', category: 'Pull', side: 'Back', baseExercise: 'Face Pull',
        description: {
          fi: "Face pull vahvistaa takaolkapäitä ja yläselkää. Vedä köysi kohti kasvoja kyynärpäät sivulle ja purista lapoja yhteen. Palauta kädet eteen hallitusti kevyellä kuormalla.",
          en: "Face pull strengthens the rear shoulders and upper back. Pull the rope toward your face with your elbows out to the sides, and squeeze your shoulder blades together. Return your hands forward with control using a light load.",
        },
      },

      {
        id: 'cable-face-pull', name: 'Cable Face Pull', isCustom: false, muscleGroup: 'Shoulders', category: 'Pull', side: 'Back', baseExercise: 'Face Pull',
        description: {
          fi: "Face pull vahvistaa takaolkapäitä ja yläselkää. Vedä köysi kohti kasvoja kyynärpäät sivulle ja purista lapoja yhteen. Palauta kädet eteen hallitusti kevyellä kuormalla.",
          en: "Face pull strengthens the rear shoulders and upper back. Pull the rope toward your face with your elbows out to the sides, and squeeze your shoulder blades together. Return your hands forward with control using a light load.",
        },
      },

      {
        id: 'precor-rear-delt-fly', name: 'PRECOR Rear Delt Fly', isCustom: false, muscleGroup: 'Shoulders', category: 'Pull', side: 'Back', baseExercise: 'Rear Delt Fly',
        description: {
          fi: "PRECOR-takaolkapäälaite (rear delt fly) harjoittaa takaolkapäitä ja yläselkää. Istu rinta tukea vasten. Vie kädet taakse hallitusti lapoja yhteen puristaen ja palauta ne ilman nykäisyä.",
          en: "PRECOR rear delt fly trains the rear shoulders and upper back. Sit with your chest against the pad. Move your arms back with control while squeezing your shoulder blades together, and return without jerking.",
        },
      },

      {
        id: 'incline-dumbbell-press', name: 'Incline Dumbbell Press', isCustom: false, muscleGroup: 'Chest', category: 'Push', side: 'Front', baseExercise: 'Incline Dumbbell Press',
        description: {
          fi: "Vinopenkin käsipainopunnerrus kohdistuu rinnan yläosaan ja etuolkapäihin. Pidä lapaluut penkissä. Laske painot hallitusti ja työnnä ylös lukitsematta kyynärpäitä.",
          en: "Incline dumbbell press targets the upper chest and front shoulders. Keep your shoulder blades on the bench. Lower the weights with control, and press up without locking your elbows.",
        },
      },


      // Biceps
      {
        id: 'barbell-curl', name: 'Barbell Curl', isCustom: false, muscleGroup: 'Biceps', category: 'Pull', side: 'Front', baseExercise: 'Curl',
        description: {
          fi: "Hauiskääntö tangolla vahvistaa hauiksia. Pidä kyynärpäät vartalon vieressä. Nosta tanko hallitusti heilauttamatta vartaloa ja laske se hitaasti alas.",
          en: "Barbell curl strengthens the biceps. Keep your elbows by your sides. Lift the bar with control without swinging your body, and lower it slowly.",
        },
      },

      {
        id: 'dumbbell-curl', name: 'Dumbbell Curl', isCustom: false, muscleGroup: 'Biceps', category: 'Pull', side: 'Front', baseExercise: 'Curl',
        description: {
          fi: "Hauiskääntö käsipainoilla harjoittaa hauiksia. Pidä kyynärpäät paikoillaan vartalon vieressä. Käännä painot ylös hallitusti ja laske ne hitaasti alas.",
          en: "Dumbbell curl trains the biceps. Keep your elbows still by your sides. Curl the weights up with control, and lower them slowly.",
        },
      },

      {
        id: 'hammer-curl', name: 'Hammer Curl', isCustom: false, muscleGroup: 'Biceps', category: 'Pull', side: 'Front', baseExercise: 'Curl',
        description: {
          fi: "Vasarakääntö neutraalilla otteella harjoittaa hauista ja kyynärvarren lihaksia. Pidä kämmenet vastakkain ja kyynärpäät vartalon vieressä. Tee liike hallitusti ilman heilautusta.",
          en: "Hammer curl with a neutral grip trains the biceps and forearm muscles. Keep your palms facing each other and your elbows by your sides. Move with control without swinging.",
        },
      },

      {
        id: 'preacher-curl', name: 'Preacher Curl', isCustom: false, muscleGroup: 'Biceps', category: 'Pull', side: 'Front', baseExercise: 'Curl',
        description: {
          fi: "Scott-penkin hauiskääntö tukee olkavarsia ja kohdistaa työn hauiksille. Laske paino hitaasti. Älä ojenna kyynärpäitä aivan suoriksi, jos se tuntuu epämukavalta.",
          en: "Preacher curl supports the upper arms and focuses the work on the biceps. Lower the weight slowly. Don't straighten your elbows fully if that feels uncomfortable.",
        },
      },

      {
        id: 'cable-curl', name: 'Cable Curl', isCustom: false, muscleGroup: 'Biceps', category: 'Pull', side: 'Front', baseExercise: 'Curl',
        description: {
          fi: "Taljahauiskääntö pitää jännityksen hauiksessa koko liikkeen ajan. Seiso tukevasti ja pidä kyynärpäät vartalon vieressä. Käännä kahva ylös ja alas hallitusti.",
          en: "Cable curl keeps tension on the biceps throughout the movement. Stand steadily and keep your elbows by your sides. Curl the handle up and down with control.",
        },
      },


      // Triceps
      {
        id: 'tricep-pushdown', name: 'Tricep Pushdown', isCustom: false, muscleGroup: 'Triceps', category: 'Push', side: 'Back', baseExercise: 'Tricep Extension',
        description: {
          fi: "Ojentajapunnerrus ylätaljassa vahvistaa ojentajia. Pidä kyynärpäät kylkien vieressä. Ojenna kädet alas hallitusti ja palauta ylös niin, etteivät kyynärpäät lähde eteen.",
          en: "Triceps pushdown strengthens the triceps. Keep your elbows by your sides. Straighten your arms down with control, and return up without letting your elbows drift forward.",
        },
      },

      {
        id: 'skull-crusher', name: 'Skull Crusher', isCustom: false, muscleGroup: 'Triceps', category: 'Push', side: 'Back', baseExercise: 'Tricep Extension',
        aliases: ["Lying Triceps Extension"],
        description: {
          fi: "Ranskalainen punnerrus selinmakuulla harjoittaa ojentajia. Pidä olkavarret paikallaan. Laske tanko hallitusti otsan kohdalle tai hieman pään taakse ja ojenna kyynärpäät ylös lukitsematta niitä.",
          en: "Skull crusher, a lying triceps extension, trains the triceps. Keep your upper arms still. Lower the bar with control toward your forehead or slightly behind your head, and extend your elbows up without locking them.",
        },
      },

      {
        id: 'dumbbell-skull-crusher', name: 'Dumbbell Skull Crusher', isCustom: false, muscleGroup: 'Triceps', category: 'Push', side: 'Back', baseExercise: 'Tricep Extension',
        description: {
          fi: "Ranskalainen punnerrus käsipainoilla harjoittaa ojentajia. Pidä olkavarret paikallaan ja ranteet suorina. Laske painot hallitusti pään viereen ja ojenna kädet ylös lukitsematta kyynärpäitä.",
          en: "Dumbbell skull crusher trains the triceps. Keep your upper arms still and your wrists straight. Lower the weights with control beside your head, and extend your arms up without locking your elbows.",
        },
      },

      {
        id: 'close-grip-bench-press', name: 'Close-Grip Bench Press', isCustom: false, muscleGroup: 'Triceps', category: 'Push', side: 'Front', baseExercise: 'Bench Press',
        description: {
          fi: "Kapea penkkipunnerrus painottaa ojentajia. Ota noin hartioiden levyinen ote ja pidä kyynärpäät lähellä vartaloa. Laske tanko hallitusti rintaan ja työnnä ylös.",
          en: "Close-grip bench press emphasises the triceps. Use a grip about shoulder width and keep your elbows close to your body. Lower the bar with control to your chest, and press up.",
        },
      },

      {
        id: 'tricep-dips', name: 'Tricep Dips', isCustom: false, muscleGroup: 'Triceps', category: 'Push', side: 'Back', baseExercise: 'Dips',
        description: {
          fi: "Ojentajadippi nojapuilla painottaa ojentajia, kun vartalo pysyy pystymmässä. Laskeudu hallitusti mukavaan syvyyteen ja pidä kyynärpäät taaksepäin. Nouse ylös ilman heilahtelua.",
          en: "Triceps dips on parallel bars emphasise the triceps when the torso stays more upright. Lower with control to a comfortable depth, and keep your elbows pointing back. Rise without swinging.",
        },
      },

      {
        id: 'overhead-tricep-extension', name: 'Overhead Tricep Extension', isCustom: false, muscleGroup: 'Triceps', category: 'Push', side: 'Back', baseExercise: 'Tricep Extension',
        description: {
          fi: "Ojentajan ojennus pään yli venyttää ja vahvistaa ojentajia. Pidä kyynärpäät eteenpäin ja lähellä päätä. Laske paino hallitusti pään taakse ja ojenna kädet ylös.",
          en: "Overhead triceps extension stretches and strengthens the triceps. Keep your elbows pointing forward and close to your head. Lower the weight with control behind your head, and extend your arms up.",
        },
      },

      {
        id: 'rope-tricep-pushdown', name: 'Rope Tricep Pushdown', isCustom: false, muscleGroup: 'Triceps', category: 'Push', side: 'Back', baseExercise: 'Tricep Extension',
        description: {
          fi: "Köydellä tehtävä ojentajapunnerrus vahvistaa ojentajia. Pidä kyynärpäät paikallaan kyljissä. Työnnä köysi alas ja levitä sen päät hieman erilleen ala-asennossa hallitusti.",
          en: "Rope triceps pushdown strengthens the triceps. Keep your elbows still at your sides. Push the rope down, and spread its ends slightly apart at the bottom with control.",
        },
      },


      // Legs
      {
        id: 'squat', name: 'Squat', isCustom: false, muscleGroup: 'Quads', category: 'Legs', side: 'Front', baseExercise: 'Squat',
        description: {
          fi: "Takakyykky vahvistaa etureisiä, pakaroita ja keskivartaloa. Pidä selkä neutraalina ja polvet varpaiden suuntaan. Kyykisty hallitusti mukavaan syvyyteen ja nouse ylös ilman, että polvet kääntyvät sisäänpäin.",
          en: "Back squat strengthens the quads, glutes and core. Keep your back neutral and your knees tracking over your toes. Squat down with control to a comfortable depth, and stand up without letting your knees cave in.",
        },
      },

      {
        id: 'front-squat', name: 'Front Squat', isCustom: false, muscleGroup: 'Quads', category: 'Legs', side: 'Front', baseExercise: 'Squat',
        description: {
          fi: "Etukyykky pitää tangon etuolkapäillä ja ylävartalon pystymmässä. Pidä kyynärpäät ylhäällä ja selkä neutraalina. Kyykisty hallitusti mukavaan syvyyteen ja nouse ylös.",
          en: "Front squat holds the bar on the front of the shoulders and keeps the torso more upright. Keep your elbows up and your back neutral. Squat down with control to a comfortable depth, and stand up.",
        },
      },

      {
        id: 'goblet-squat', name: 'Goblet Squat', isCustom: false, muscleGroup: 'Quads', category: 'Legs', side: 'Front', baseExercise: 'Squat',
        description: {
          fi: "Goblet-kyykky, jossa paino pidetään rinnan edessä, harjoittaa jalkoja ja auttaa pitämään ylävartalon pystyssä. Pidä kantapäät maassa ja selkä neutraalina. Kyykisty hallitusti mukavaan syvyyteen.",
          en: "Goblet squat, with the weight held in front of the chest, trains the legs and helps keep the torso upright. Keep your heels down and your back neutral. Squat with control to a comfortable depth.",
        },
      },

      {
        id: 'hack-squat', name: 'Hack Squat', isCustom: false, muscleGroup: 'Quads', category: 'Legs', side: 'Front', baseExercise: 'Squat',
        description: {
          fi: "Hack-kyykkylaite ohjaa liikettä ja harjoittaa etureisiä ja pakaroita. Pidä selkä selkänojaa vasten. Laskeudu hallitusti mukavaan syvyyteen äläkä lukitse polvia ylhäällä.",
          en: "Hack squat machine guides the movement and trains the quads and glutes. Keep your back against the back pad. Lower with control to a comfortable depth, and don't lock your knees at the top.",
        },
      },

      {
        id: 'lever-squat-plate-loaded', name: 'Lever Squat (plate-loaded)', isCustom: false, muscleGroup: 'Quads', category: 'Legs', side: 'Front', baseExercise: 'Squat',
        aliases: ["Pendulum Squat", "Standing Lever Squat"],
        description: {
          fi: "Levyillä kuormattava vipukyykky (pendulum squat) tehdään seisten vinolla jalkalevyllä olkatyynyt hartioilla. Se harjoittaa etureisiä ja pakaroita, ja selkä pysyy pystymmässä kuin tankokyykyssä. Jalat korkeammalla ja leveämmällä levyllä painottavat pakaroita, alempana etureisiä. Pidä selkä neutraalina ja polvet varpaiden suuntaan, kyykisty hallitusti mukavaan syvyyteen äläkä lukitse polvia ylhäällä.",
          en: "The plate-loaded lever squat (pendulum squat) is done standing on an angled foot platform with the shoulder pads on your shoulders. It trains the quads and glutes and keeps the torso more upright than a barbell squat. Feet higher and wider on the platform emphasise the glutes, lower emphasises the quads. Keep your spine neutral and your knees tracking over your toes, squat with control to a comfortable depth, and don't lock your knees at the top.",
        },
      },

      {
        id: 'lunge', name: 'Lunge', isCustom: false, muscleGroup: 'Quads', category: 'Legs', side: 'Front', baseExercise: 'Lunge',
        description: {
          fi: "Askelkyykky harjoittaa etureisiä ja pakaroita sekä tasapainoa. Astu eteen hallitusti, laske takapolvi kohti lattiaa ja työnnä etujalan kautta takaisin. Lyhyempi askel on usein helpompi polville.",
          en: "Lunge trains the quads, glutes and balance. Step forward with control, lower your back knee toward the floor, and push back through the front foot. A shorter step is often easier on the knees.",
        },
      },

      {
        id: 'lunges', name: 'Lunges', isCustom: false, muscleGroup: 'Quads', category: 'Legs', side: 'Front', baseExercise: 'Lunge',
        description: {
          fi: "Askelkyykky harjoittaa etureisiä ja pakaroita sekä tasapainoa. Astu eteen hallitusti, laske takapolvi kohti lattiaa ja työnnä etujalan kautta takaisin. Lyhyempi askel on usein helpompi polville.",
          en: "Lunge trains the quads, glutes and balance. Step forward with control, lower your back knee toward the floor, and push back through the front foot. A shorter step is often easier on the knees.",
        },
      },

      {
        id: 'dumbbell-lunge', name: 'Dumbbell Lunge', isCustom: false, muscleGroup: 'Quads', category: 'Legs', side: 'Front', baseExercise: 'Lunge',
        description: {
          fi: "Käsipainoilla tehtävä askelkyykky harjoittaa etureisiä ja pakaroita. Pidä vartalo pystyssä. Askella hallitusti ja pidä etupolvi varpaiden suuntaisena.",
          en: "Dumbbell lunge trains the quads and glutes. Keep your torso upright. Step with control, and keep the front knee tracking in line with your toes.",
        },
      },

      {
        id: 'leg-press', name: 'Leg Press', isCustom: false, muscleGroup: 'Quads', category: 'Legs', side: 'Front', baseExercise: 'Leg Press',
        description: {
          fi: "Jalkaprässi harjoittaa etureisiä ja pakaroita tuetussa asennossa. Pidä alaselkä selkänojaa vasten. Laske kelkka hallitusti mukavaan syvyyteen äläkä lukitse polvia ylhäällä.",
          en: "Leg press trains the quads and glutes in a supported position. Keep your lower back against the back pad. Lower the sled with control to a comfortable depth, and don't lock your knees at the top.",
        },
      },

      {
        id: 'leg-curl', name: 'Leg Curl', isCustom: false, muscleGroup: 'Hamstrings', category: 'Legs', side: 'Back', baseExercise: 'Leg Curl',
        description: {
          fi: "Takareisilaite koukistaa polvea ja vahvistaa takareisiä. Tee liike hallitusti äläkä nykäise painoa. Palauta hitaasti lähtöasentoon.",
          en: "Leg curl bends the knee and strengthens the hamstrings. Move with control, and don't jerk the weight. Return slowly to the starting position.",
        },
      },

      {
        id: 'leg-extension', name: 'Leg Extension', isCustom: false, muscleGroup: 'Quads', category: 'Legs', side: 'Front', baseExercise: 'Leg Extension',
        description: {
          fi: "Etureisilaite ojentaa polvea ja vahvistaa etureisiä. Ojenna jalat hallitusti äläkä potkaise painoa ylös. Laske hitaasti; kevyempi kuorma on usein mukavampi polville.",
          en: "Leg extension straightens the knee and strengthens the quads. Extend your legs with control, and don't kick the weight up. Lower slowly; a lighter load is often more comfortable for the knees.",
        },
      },

      {
        id: 'calf-raise', name: 'Calf Raise', isCustom: false, muscleGroup: 'Calves', category: 'Legs', side: 'Back', baseExercise: 'Calf Raise',
        description: {
          fi: "Pohjenousu vahvistaa pohjelihaksia. Nouse päkiöille hallitusti ja pidä pieni tauko ylhäällä. Laske kantapäät hitaasti alas, ja tue tarvittaessa tasapainoa kädellä.",
          en: "Calf raise strengthens the calves. Rise onto the balls of your feet with control, and pause briefly at the top. Lower your heels slowly, and hold on for balance if needed.",
        },
      },

      {
        id: 'smith-squat', name: 'Smith Squat', isCustom: false, muscleGroup: 'Quads', category: 'Legs', side: 'Front', baseExercise: 'Squat',
        description: {
          fi: "Smith-kyykky ohjaa tangon kiinteää rataa ja harjoittaa jalkoja. Asetu niin, että polvet kulkevat varpaiden suuntaan. Kyykisty hallitusti mukavaan syvyyteen äläkä lukitse polvia ylhäällä.",
          en: "Smith squat guides the bar on a fixed path and trains the legs. Position yourself so your knees track over your toes. Squat with control to a comfortable depth, and don't lock your knees at the top.",
        },
      },

      {
        id: 'dumbbell-romanian-deadlift', name: 'Dumbbell Romanian Deadlift', isCustom: false, muscleGroup: 'Hamstrings', category: 'Pull', side: 'Back', baseExercise: 'Deadlift',
        description: {
          fi: "Romanialainen maastaveto käsipainoilla painottaa takareisiä ja pakaroita. Pidä selkä neutraalina ja polvet hieman koukussa, ja työnnä lantiota taakse. Laske painot sääriä pitkin hallitusti.",
          en: "Dumbbell Romanian deadlift emphasises the hamstrings and glutes. Keep your back neutral and your knees slightly bent, and push your hips back. Lower the weights along your shins with control.",
        },
      },


      {
        id: 'hip-thrust', name: 'Hip Thrust', isCustom: false, muscleGroup: 'Glutes', category: 'Legs', side: 'Back', baseExercise: 'Hip Thrust',
        description: {
          fi: "Lantionnosto penkkiä vasten painottaa pakaroita ja kuormittaa alaselkää vähemmän kuin kyykky. Tue yläselkä penkkiin lapaluiden alapuolelle ja pidä leuka hieman rinnassa. Pidä tanko lantion poimussa myötäotteella lantion ulkopuolelta. Nosta lantio ylös pakaroita puristamalla, kunnes vartalo on suorassa linjassa, äläkä yliojenna alaselkää.",
          en: "Hip thrust with the upper back against a bench emphasises the glutes and loads the lower back less than squats. Rest your upper back on the bench just below the shoulder blades and keep your chin slightly tucked. Hold the bar in the hip crease with an overhand grip just outside your hips. Drive your hips up by squeezing the glutes until your body forms a straight line, and don't overextend your lower back.",
        },
      },

      {
        id: 'glute-bridge', name: 'Glute Bridge', isCustom: false, muscleGroup: 'Glutes', category: 'Legs', side: 'Back', baseExercise: 'Hip Thrust',
        description: {
          fi: "Lantionnosto lattialla aktivoi ja vahvistaa pakaroita. Makaa selällä polvet koukussa ja nosta lantio ylös pakaroita puristamalla. Pidä kylkiluut alhaalla äläkä nosta lantiota alaselkää yliojentamalla; laske hallitusti.",
          en: "Floor glute bridge activates and strengthens the glutes. Lie on your back with your knees bent, and lift your hips by squeezing the glutes. Keep your ribs down and don't lift by overextending the lower back; lower with control.",
        },
      },

      {
        id: 'back-extension', name: 'Back Extension (45°)', isCustom: false, muscleGroup: 'Glutes', category: 'Legs', side: 'Back', baseExercise: 'Back Extension',
        aliases: ["Hyperextension", "45-degree hyperextension"],
        description: {
          fi: "Selän ojennus 45 asteen penkissä vahvistaa pakaroita ja takareisiä kevyellä selkäkuormalla. Kun haluat painottaa pakaroita, pyöristä yläselkää hieman ja nouse ylös pakaroita puristamalla. Pysähdy, kun vartalo on suorassa linjassa, äläkä yliojenna selkää; aloita ilman lisäpainoa.",
          en: "Back extension on a 45-degree bench strengthens the glutes and hamstrings with little load on the spine. To emphasise the glutes, round your upper back slightly and rise by squeezing the glutes. Stop when your body is in a straight line and don't hyperextend; start with no added weight.",
        },
      },


      // Core / Conditioning
      {
        id: 'plank', name: 'Plank', isCustom: false, muscleGroup: 'Abs', category: 'Core', side: 'Front', baseExercise: 'Plank',
        description: {
          fi: "Lankku vahvistaa keskivartaloa paikallaan pidettävällä asennolla. Pidä vartalo suorana linjana äläkä anna lantion roikkua tai nousta. Hengitä tasaisesti; lyhyempi pito hyvällä asennolla on parempi kuin pitkä huonolla.",
          en: "Plank strengthens the core with a held position. Keep your body in a straight line, and don't let your hips sag or pike up. Breathe steadily; a shorter hold with good position is better than a long one with poor position.",
        },
      },

      {
        id: 'crunches', name: 'Crunches', isCustom: false, muscleGroup: 'Abs', category: 'Core', side: 'Front', baseExercise: 'Crunch',
        description: {
          fi: "Vatsarutistus harjoittaa suoria vatsalihaksia. Nosta ylävartaloa pienellä liikkeellä hallitusti äläkä vedä niskasta. Laskeudu hitaasti.",
          en: "Crunch trains the abdominal muscles. Lift your upper body through a small range with control, and don't pull on your neck. Lower slowly.",
        },
      },

      {
        id: 'bicycle-crunches', name: 'Bicycle Crunches', isCustom: false, muscleGroup: 'Abs', category: 'Core', side: 'Front', baseExercise: 'Crunch',
        description: {
          fi: "Polkupyörärutistus harjoittaa vatsalihaksia ja kylkiä. Vie vastakkainen kyynärpää ja polvi toisiaan kohti hallitusti. Pidä alaselkä maassa äläkä kierrä niskaa käsillä.",
          en: "Bicycle crunch trains the abdominals and obliques. Bring the opposite elbow and knee toward each other with control. Keep your lower back on the floor, and don't twist your neck with your hands.",
        },
      },

      {
        id: 'mountain-climbers', name: 'Mountain Climbers', isCustom: false, muscleGroup: 'Abs', category: 'Core', side: 'Front', baseExercise: 'Mountain Climbers',
        description: {
          fi: "Vuorikiipeilijä harjoittaa keskivartaloa ja kohottaa sykettä. Pidä lankkuasento vakaana. Tuo polvia vuorotellen kohti rintaa hallitusti äläkä anna lantion pomppia.",
          en: "Mountain climbers train the core and raise the heart rate. Keep a stable plank position. Bring your knees toward your chest one at a time with control, and don't let your hips bounce.",
        },
      },

      {
        id: 'dead-bug', name: 'Dead Bug', isCustom: false, muscleGroup: 'Abs', category: 'Core', side: 'Front', baseExercise: 'Dead Bug',
        description: {
          fi: "Dead bug harjoittaa syvää keskivartaloa selinmakuulla. Pidä alaselkä kevyesti lattiassa ja ojenna vastakkaista kättä ja jalkaa hitaasti. Palauta hallitusti ja hengitä tasaisesti; tee liike vain niin laajana kuin alaselkä pysyy paikallaan.",
          en: "Dead bug trains the deep core while lying on your back. Keep your lower back gently on the floor, and slowly extend the opposite arm and leg. Return with control and breathe steadily; only move as far as you can without your lower back lifting.",
        },
      },

      {
        id: 'bird-dog', name: 'Bird Dog', isCustom: false, muscleGroup: 'Abs', category: 'Core', side: 'Back', baseExercise: 'Bird Dog',
        description: {
          fi: "Bird dog nelinkontin harjoittaa syvää keskivartaloa, pakaroita ja alaselän tukilihaksia. Ojenna vastakkainen käsi ja jalka suoraksi ja pidä lantio vaakatasossa. Liiku hitaasti äläkä anna alaselän notkistua.",
          en: "Bird dog, done on hands and knees, trains the deep core, glutes and the muscles that support the lower back. Extend the opposite arm and leg, and keep your hips level. Move slowly, and don't let your lower back sag.",
        },
      },

      {
        id: 'pallof-press', name: 'Pallof Press', isCustom: false, muscleGroup: 'Abs', category: 'Core', side: 'Front', baseExercise: 'Pallof Press',
        description: {
          fi: "Pallof press taljassa tai kuminauhalla harjoittaa keskivartalon kykyä vastustaa kiertoa. Seiso kylki vastukseen päin ja työnnä kahva suoraan eteen. Pidä lantio ja hartiat paikallaan äläkä anna vastuksen kiertää vartaloa; käytä kevyttä kuormaa.",
          en: "Pallof press, with a cable or resistance band, trains the core to resist rotation. Stand side-on to the resistance and press the handle straight out in front of you. Keep your hips and shoulders still and don't let the resistance twist you; use a light load.",
        },
      },

    ];

export function useExercises() {
  const { 
    items: customExercises, 
    loading, 
    error, 
    loadItems,
    saveItem, 
    deleteItem 
  } = useIndexedDB<Exercise>(STORES.EXERCISES);

  // Combine built-in and custom exercises
  const allExercises = useMemo(() => 
    [...defaultExercises, ...customExercises], 
    [customExercises]
  );

  // Add a new custom exercise
  const addExercise = useCallback(async (exercise: Omit<Exercise, 'id' | 'isCustom'>) => {
    if (!exercise.name.trim()) {
      return false;
    }

    const newExercise: Exercise = {
      ...exercise,
      id: uuidv4(),
      name: exercise.name.trim(),
      isCustom: true,
    };

    return await saveItem(newExercise);
  }, [saveItem]);

  const updateExercise = useCallback(async (id: string, changes: Omit<Exercise, 'id' | 'isCustom'>) => {
    const current = customExercises.find(item => item.id === id);
    if (!current?.isCustom || !changes.name.trim() || defaultExercises.some(item => item.id === id)) return false;
    return saveItem({ ...current, ...changes, name: changes.name.trim(), id, isCustom: true });
  }, [customExercises, saveItem]);

  // Delete a custom exercise
  const removeExercise = useCallback(async (id: string) => {
    const exercise = allExercises.find(ex => ex.id === id);
    
    if (!exercise || !exercise.isCustom) {
      return false;
    }

    return await deleteItem(id);
  }, [allExercises, deleteItem]);

  return {
    exercises: allExercises,
    customExercises,
    builtInExercises: defaultExercises,
    loading,
    error,
    addExercise,
    updateExercise,
    removeExercise,
    reload: loadItems,
  };
}
