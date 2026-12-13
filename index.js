// =====================================================
// ATTENTIONAL BLINK TASK
// jsPsych 8
// =====================================================

const jsPsych = initJsPsych({
  on_finish: function () {
    jsPsych.data.displayData();
  }
});

// =====================================================
// HELPER FUNCTIONS
// =====================================================

function createCharacterRange(startCharacter, endCharacter) {

  return new Array(
    endCharacter.charCodeAt(0) -
    startCharacter.charCodeAt(0) +
    1
  )
  .fill()
  .map((d, i) =>
    String.fromCharCode(
      startCharacter.charCodeAt(0) + i
    )
  );

}

// =====================================================
// STIMULUS POOLS
// =====================================================

const distractorLetters =
  createCharacterRange("A", "Z");

const targetDigits = [
  "2","3","4","5","6","7","8","9"
];

const validResponseKeys = [
  "2","3","4","5","6","7","8","9"
];

// =====================================================
// DESIGN FACTORS
// =====================================================

const target1Positions = [7,8,9];

const target2Lags = [1,3,5,8];

const practiceRepetitions = 2;

const testRepetitions = 12;

// =====================================================
// TIMELINE
// =====================================================

let currentTask = null;

// =====================================================
// FULLSCREEN
// =====================================================

const enterFullscreen = {

  type: jsPsychFullscreen,

  message:
    "<div class='instructions'>" +
    "<p>Welcome to the experiment.</p>" +
    "<p>Press the button below to enter fullscreen mode.</p>" +
    "</div>",

  fullscreen_mode: true

};

// Builds a fresh copy of the attentional blink task (used for both
// "Attentional Blink" and "immit1")
function buildAttentionalBlinkTimeline(){

const attentionalBlinkTimeline = [];

// =====================================================
// INSTRUCTIONS
// =====================================================

const instructionsPart1 = {

  type: jsPsychHtmlKeyboardResponse,

  stimulus:
    "<div class='instructions'>" +
    "<p>You will see a rapid stream of letters.</p>" +
    "<p>Two digits will appear somewhere in the stream.</p>" +
    "<p>Your task is to remember both digits.</p>" +
    "<p>After the stream ends, report the two digits you saw.</p>" +
    "<p>Press any key to continue.</p>" +
    "</div>"

};

attentionalBlinkTimeline.push(
  instructionsPart1
);

// =====================================================
// FIXATION
// =====================================================

const fixationTrial = {

  type: jsPsychHtmlKeyboardResponse,

  stimulus:
    "<div class='rsvp'>+</div>",

  choices: "NO_KEYS",

  trial_duration: 2000,

  data: {
    trialType: "fixation"
  }

};

// =====================================================
// PRE-STREAM BLANK
// =====================================================

const preStreamBlankTrial = {

  type: jsPsychHtmlKeyboardResponse,

  stimulus:
    "<div class='rsvp'></div>",

  choices: "NO_KEYS",

  trial_duration: 250,

  data: {
    trialType: "blank"
  }

};

// =====================================================
// RSVP CHARACTER DISPLAY
// =====================================================

const rsvpCharacterTrial = {

  type: jsPsychHtmlKeyboardResponse,

  stimulus:
    jsPsych.timelineVariable("stimulus"),

  choices: "NO_KEYS",

  trial_duration: 70,

  data:
    jsPsych.timelineVariable("data")

};
// =====================================================
// RESPONSE TRIAL
// =====================================================

const targetRecallTrial = {

  type: jsPsychHtmlKeyboardResponse,

  stimulus:
    jsPsych.timelineVariable("stimulus"),

  prompt:
    jsPsych.timelineVariable("prompt"),

  choices: validResponseKeys,

  trial_duration: 5000,

  data:
    jsPsych.timelineVariable("data"),

  on_finish: function(data){


    data.responseCorrect =
    String(data.response) ===
    String(data.correctResponse);

    if(data.targetOrdinal === 1){

      data.target1Correct =
        data.responseCorrect;

    }

    if(data.targetOrdinal === 2){

      data.target2Correct =
        data.responseCorrect;

    }

  }

};

// =====================================================
// GENERATE RSVP STREAM
// =====================================================

function generateRSVPTrial(designCell){

  const rsvpCharacterStream =
    jsPsych.randomization.sampleWithoutReplacement(
      distractorLetters,
      20
    );

  const embeddedTargetDigits =
    jsPsych.randomization.sampleWithoutReplacement(
      targetDigits,
      2
    );

  const target1Digit =
    embeddedTargetDigits[0];

  const target2Digit =
    embeddedTargetDigits[1];

  rsvpCharacterStream[
    designCell.target1Position
  ] = target1Digit;

  rsvpCharacterStream[
    designCell.target1Position +
    designCell.target2Lag
  ] = target2Digit;

  return {

    rsvpCharacterStream,

    target1Digit,

    target2Digit

  };

}

// =====================================================
// BUILD RSVP BLOCK
// =====================================================

function buildRSVPBlock(
  designCells,
  phaseLabel
){

  const blockTimeline = [];

  let trialNumber = 0;

  designCells.forEach(function(designCell){

    trialNumber++;

    const generatedTrial =
      generateRSVPTrial(
        designCell
      );

    // ======================================
    // RSVP STREAM
    // ======================================

    const streamTimelineVariables = [];

    generatedTrial.rsvpCharacterStream.forEach(
      function(character, streamPosition){

        streamTimelineVariables.push({

          stimulus:
            "<span class='rsvp'>" +
            character +
            "</span>",

          data: {

            phase: phaseLabel,

            trialType:
              "rsvp_character",

            trialNumber:
              trialNumber,

            streamPosition:
              streamPosition,

            target1Position:
              designCell.target1Position,

            target2Lag:
              designCell.target2Lag,

            displayedCharacter:
              character,

            target1Digit:
              generatedTrial.target1Digit,

            target2Digit:
              generatedTrial.target2Digit

          }

        });

      }
    );

    const streamProcedure = {

      timeline: [
        rsvpCharacterTrial
      ],

      timeline_variables:
        streamTimelineVariables

    };

    // ======================================
    // RESPONSE 1 (T1)
    // ======================================

    const target1Response = {

      stimulus:
        "<div class='rsvp'>" +
        "Which two digits did you see?" +
        "</div>",

      prompt:
        "<p>Enter the FIRST target digit.</p>",

      data: {

        phase: phaseLabel,

        trialType:
          "target_response",

        trialNumber:
          trialNumber,

        targetOrdinal: 1,

        target1Position:
          designCell.target1Position,

        target2Lag:
          designCell.target2Lag,

        target1Digit:
          generatedTrial.target1Digit,

        target2Digit:
          generatedTrial.target2Digit,

        correctResponse:
          generatedTrial.target1Digit

      }

    };

    // ======================================
    // RESPONSE 2 (T2)
    // ======================================

    const target2Response = {

      stimulus:
        "<div class='rsvp'>" +
        "Which two digits did you see?" +
        "</div>",

      prompt:
        "<p>Enter the SECOND target digit.</p>",

      data: {

        phase: phaseLabel,

        trialType:
          "target_response",

        trialNumber:
          trialNumber,

        targetOrdinal: 2,

        target1Position:
          designCell.target1Position,

        target2Lag:
          designCell.target2Lag,

        target1Digit:
          generatedTrial.target1Digit,

        target2Digit:
          generatedTrial.target2Digit,

        correctResponse:
          generatedTrial.target2Digit

      }

    };

    const responseProcedure = {

      timeline: [
        targetRecallTrial
      ],

      timeline_variables: [
        target1Response,
        target2Response
      ]

    };

    // ======================================
    // COMPLETE TRIAL
    // ======================================

    blockTimeline.push(
      fixationTrial
    );

    blockTimeline.push(
      preStreamBlankTrial
    );

    blockTimeline.push(
      streamProcedure
    );

    blockTimeline.push(
      responseProcedure
    );

  });

  return {

    timeline: blockTimeline

  };

}

// =====================================================
// FACTORIAL DESIGN
// =====================================================

const factorialDesign = [];

target1Positions.forEach(function(target1Position){

  target2Lags.forEach(function(target2Lag){

    factorialDesign.push({

      target1Position: target1Position,

      target2Lag: target2Lag

    });

  });

});

// =====================================================
// PRACTICE DESIGN
// =====================================================

const practiceDesign = [];

for(let repetition = 0;
    repetition < practiceRepetitions;
    repetition++){

  factorialDesign.forEach(function(designCell){

    practiceDesign.push({
      ...designCell
    });

  });

}

const randomizedPracticeDesign =
  jsPsych.randomization.shuffle(
    practiceDesign
  );

// =====================================================
// TEST DESIGN
// =====================================================

const testDesign = [];

for(let repetition = 0;
    repetition < testRepetitions;
    repetition++){

  factorialDesign.forEach(function(designCell){

    testDesign.push({
      ...designCell
    });

  });

}

const randomizedTestDesign =
  jsPsych.randomization.shuffle(
    testDesign
  );

// =====================================================
// PRACTICE BLOCK
// =====================================================

const practiceBlock =
  buildRSVPBlock(
    randomizedPracticeDesign,
    "practice"
  );

// =====================================================
// PRACTICE ACCURACY
// =====================================================

function calculatePracticeAccuracy(){

  const responseTrials =
    jsPsych.data.get().filter({

      task: currentTask,

      phase: "practice",

      trialType:
        "target_response"

    });

  const trialNumbers =
    [...new Set(

      responseTrials
        .select("trialNumber")
        .values

    )];

  let fullyCorrectTrials = 0;

  trialNumbers.forEach(function(trialNumber){

    const currentTrial =
      responseTrials.filter({

        trialNumber:
          trialNumber

      });

    const target1Correct =

      currentTrial.filter({

        targetOrdinal: 1,

        responseCorrect: true

      }).count() === 1;

    const target2Correct =

      currentTrial.filter({

        targetOrdinal: 2,

        responseCorrect: true

      }).count() === 1;

    if(
      target1Correct &&
      target2Correct
    ){

      fullyCorrectTrials++;

    }

  });

  return Math.round(

    (
      fullyCorrectTrials /
      trialNumbers.length
    ) * 100

  );

}

// =====================================================
// PRACTICE FEEDBACK
// =====================================================

const practiceFeedback = {

  type:
    jsPsychHtmlKeyboardResponse,

  stimulus: function(){

    const practiceAccuracy =
      calculatePracticeAccuracy();

    return (

      "<div class='instructions'>" +

      "<p>Your practice accuracy was " +

      "<strong>" +
      practiceAccuracy +
      "%</strong>.</p>" +

      "<p>You must achieve at least " +
      "50% accuracy before continuing." +
      "</p>" +

      "<p>Press any key.</p>" +

      "</div>"

    );

  }

};

// =====================================================
// PRACTICE LOOP
// =====================================================

const practiceLoop = {

  timeline: [

    practiceBlock,

    practiceFeedback

  ],

  loop_function: function(){

    const practiceAccuracy =
      calculatePracticeAccuracy();

    return practiceAccuracy < 50;

  }

};

attentionalBlinkTimeline.push(
  practiceLoop
);

// =====================================================
// TEST INSTRUCTIONS
// =====================================================

const testInstructions = {

  type:
    jsPsychHtmlKeyboardResponse,

  stimulus:

    "<div class='instructions'>" +

    "<p>Practice complete.</p>" +

    "<p>The real task begins now.</p>" +

    "<p>Try to remember both digits " +
    "on every trial.</p>" +

    "<p>Press any key to start.</p>" +

    "</div>"

};

attentionalBlinkTimeline.push(
  testInstructions
);

// =====================================================
// TEST BLOCK
// =====================================================

const testBlock =
  buildRSVPBlock(
    randomizedTestDesign,
    "test"
  );

attentionalBlinkTimeline.push(
  testBlock
);
// =====================================================
// FINAL PERFORMANCE SUMMARY
// =====================================================

const attentionalBlinkSummary = {

  type: jsPsychHtmlKeyboardResponse,

  stimulus: function(){

    const testResponses =
      jsPsych.data.get().filter({

        task: currentTask,

        phase: "test",

        trialType: "target_response"

      });

    const trialNumbers =
      [...new Set(

        testResponses
          .select("trialNumber")
          .values

      )];

    let target1CorrectTrials = 0;
    let target2CorrectTrials = 0;
    let target2GivenTarget1CorrectTrials = 0;

    trialNumbers.forEach(function(trialNumber){

      const currentTrial =
        testResponses.filter({

          trialNumber:
            trialNumber

        });

      const target1Correct =

        currentTrial.filter({

          targetOrdinal: 1,

          responseCorrect: true

        }).count() === 1;

      const target2Correct =

        currentTrial.filter({

          targetOrdinal: 2,

          responseCorrect: true

        }).count() === 1;

      if(target1Correct){

        target1CorrectTrials++;

      }

      if(target2Correct){

        target2CorrectTrials++;

      }

      if(
        target1Correct &&
        target2Correct
      ){

        target2GivenTarget1CorrectTrials++;

      }

    });

    const totalTrials =
      trialNumbers.length;

    const target1Accuracy =
      Math.round(
        (
          target1CorrectTrials /
          totalTrials
        ) * 100
      );

    const target2Accuracy =
      Math.round(
        (
          target2CorrectTrials /
          totalTrials
        ) * 100
      );

    const target2ConditionalAccuracy =
      target1CorrectTrials > 0
      ?
      Math.round(
        (
          target2GivenTarget1CorrectTrials /
          target1CorrectTrials
        ) * 100
      )
      :
      0;

    return (

      "<div class='instructions'>" +

      "<h2>Task Complete</h2>" +

      "<p>T1 Accuracy: <strong>" +
      target1Accuracy +
      "%</strong></p>" +

      "<p>T2 Accuracy: <strong>" +
      target2Accuracy +
      "%</strong></p>" +

      "<p>T2 | T1 Accuracy: <strong>" +
      target2ConditionalAccuracy +
      "%</strong></p>" +

      "<p>Press any key to finish.</p>" +

      "</div>"

    );

  }

};

attentionalBlinkTimeline.push(
  attentionalBlinkSummary
);

// =====================================================
// EXIT FULLSCREEN
// =====================================================

return attentionalBlinkTimeline;

}

const exitFullscreen = {

  type: jsPsychFullscreen,

  fullscreen_mode: false

};

// =====================================================
// OPTIONAL DATA QUALITY VARIABLES
// =====================================================

jsPsych.data.addProperties({

  experimentName:
    "Attentional Blink Task",

  jsPsychVersion:
    "8.x"

});

// =====================================================
// START EXPERIMENT
// =====================================================

const taskNames = ["Attentional Blink", "immit1", "Ready"];

const completedTasks = [];

let selectedTask = null;

const menuTrial = {

  type: jsPsychHtmlButtonResponse,

  stimulus:
    "<div class='instructions'><p>Select a task</p></div>",

  choices: function(){
    return taskNames
      .filter(t => !completedTasks.includes(t))
      .concat(["Finish"]);
  },

  data: { trialType: "menu" },

  on_finish: function(data){
    const options = taskNames
      .filter(t => !completedTasks.includes(t))
      .concat(["Finish"]);
    selectedTask = options[data.response];
    data.selectedTask = selectedTask;
  }

};

function makeSubtask(name, content){

  return {

    timeline: content,

    data: { task: name },

    conditional_function: function(){
      return selectedTask === name;
    },

    on_timeline_start: function(){
      currentTask = name;
    },

    on_timeline_finish: function(){
      completedTasks.push(name);
    }

  };

}

const readyScreen = [{

  type: jsPsychHtmlKeyboardResponse,

  stimulus: "<div class='instructions'><h2>Ready!!!!</h2>" +
    "<p>Press any key to return to the menu.</p></div>"

}];

const menuLoop = {

  timeline: [
    menuTrial,
    makeSubtask("Attentional Blink", buildAttentionalBlinkTimeline()),
    makeSubtask("immit1", buildAttentionalBlinkTimeline()),
    makeSubtask("Ready", readyScreen)
  ],

  loop_function: function(){
    return selectedTask !== "Finish";
  }

};

jsPsych.run([
  enterFullscreen,
  menuLoop,
  exitFullscreen
]);