// ─────────────────────────────────────────────────────────────────
//  constants.js
//  Column key names (matching surveyData.js keys exactly) and
//  shared lookup maps used across the app.
// ─────────────────────────────────────────────────────────────────

export const C = {
  name:             "Name",
  strengths:        "How well do you understand your own strengths and weaknesses?",
  confident:        '"I feel confident in the decisions I make"',
  values:           "How clear are you about your personal values?",
  failure:          "When faced with failure, what do you usually do?",
  figuringOut:      "Do you believe you are still \u201cfiguring yourself out\u201d?",
  familyComfort:    "How comfortable are you sharing your problems with your family?",
  familyComm:       "How often do you communicate with your family?",
  familyUnderstand: "My family understands my goals and ambitions.",
  familyInfluence:  "How much influence does your family have on your life decisions?",
  familyRel:        "What best describes your relationship with your family?",
  envImportance:    "How important is environmental protection to you as a student?",
  ecoHabits:        "How often do you personally follow eco-friendly habits (e.g., reusing plastic bags, saving electricity, not littering)?",
  collegeEnv:       "Does the college and surrounding environment encourage eco-friendly behavior?",
  collegeSat:       "How satisfied are you with your current college life overall?",
  compare:          "How often do you compare yourself to others?",
  socialBehave:     "Do you feel like you behave differently in different social settings (friends vs family vs college)",
  freeTime:         "When you have free time, what do you usually prefer?",
  wellbeing:        "How would you rate your current mental well-being as a student?",
  stress:           "What stresses you the most right now?",
  productive:       "How productive do you feel during a typical day? (try to be honest)",
  timeManage:       "How well are you managing your time between studies, social life, and rest?",
  careerClarity:    "How clear are you about your career goals?",
  afterGrad:        "Where do you see yourself after graduation?",
  motivation:       "What motivates you the most right now?",
  obstacle:         "What is your biggest obstacle in achieving your goals?",
  confident2:       "How confident are you that you will achieve your desired future?",
  awareness:        "I am aware of my thoughts and behavioral patterns as they arise.",
  calm:             "I remain calm and respectful during difficult conversations.",
  empathy:          "I make an effort to understand others\u2019 perspectives without judging them.",
};

export const STRENGTH_MAP = {
  "Not at all": 1, "Slightly": 2, "Moderately": 3, "Well": 4, "Extremely well": 5,
};

export const LIKERT_MAP = {
  "Strongly disagree": 1, "Disagree": 2, "Neutral": 3, "Agree": 4, "Strongly agree": 5,
};

export const CAREER_MAP = {
  "Not clear at all": 1, "Slightly Unclear": 2, "Somewhat clear": 3, "Clear": 4, "Very clear": 5,
};

export const CHART_COLORS = [
  "#bf4020", "#2a6b45", "#1e3f7a", "#c8941a", "#7a2a6b", "#2a6b6b", "#6b4a2a",
];
