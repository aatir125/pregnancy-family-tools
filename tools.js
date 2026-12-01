/* Pregnancy & Family Tools — shared logic.
   Pure functions only; no DOM access here so Node can require this file.
   All dates use UTC noon to avoid daylight-saving/time-zone shifts.
   UMD export: works in the browser (window.PregTools) and in Node (module.exports). */
(function (root, factory) {
  var api = factory();
  if (typeof module !== 'undefined' && module.exports) { module.exports = api; }
  else { root.PregTools = api; }
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  var DAY_MS = 24 * 60 * 60 * 1000;

  // Parse "YYYY-MM-DD" as a UTC-noon date. Returns a Date or null.
  function parseDate(str) {
    if (!str || typeof str !== 'string') return null;
    var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(str.trim());
    if (!m) return null;
    var d = new Date(Date.UTC(+m[1], +m[2] - 1, +m[3], 12, 0, 0));
    if (d.getUTCFullYear() !== +m[1] || d.getUTCMonth() !== +m[2] - 1 || d.getUTCDate() !== +m[3]) return null;
    return d;
  }

  function addDays(date, n) {
    return new Date(date.getTime() + n * DAY_MS);
  }

  function diffDays(a, b) {
    // Whole days from a to b (b - a), rounding to nearest day.
    return Math.round((b.getTime() - a.getTime()) / DAY_MS);
  }

  function iso(date) {
    return date.toISOString().slice(0, 10);
  }

  function formatDate(date) {
    var months = ['January', 'February', 'March', 'April', 'May', 'June',
      'July', 'August', 'September', 'October', 'November', 'December'];
    var days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
    return days[date.getUTCDay()] + ', ' + months[date.getUTCMonth()] + ' ' +
      date.getUTCDate() + ', ' + date.getUTCFullYear();
  }

  // --- Due date -------------------------------------------------------------
  // Naegele's rule: 280 days (40 weeks) from the first day of the last
  // menstrual period. Conception is ~266 days (38 weeks) before the due
  // date; a day-5 embryo transfer is ~261 days before the due date.
  function dueDateFromLMP(lmp) { return addDays(lmp, 280); }
  function dueDateFromConception(conception) { return addDays(conception, 266); }
  function dueDateFromIVF(transfer) { return addDays(transfer, 261); }

  // Completed weeks pregnant on a given date, from LMP.
  function weeksPregnant(lmp, onDate) {
    var days = diffDays(lmp, onDate);
    if (days < 0) return null;
    return Math.floor(days / 7);
  }

  // Trimester from completed weeks: 1st = weeks 0-13, 2nd = 14-27, 3rd = 28+.
  function trimester(weeks) {
    if (weeks == null || weeks < 0) return null;
    if (weeks <= 13) return 1;
    if (weeks <= 27) return 2;
    return 3;
  }

  // --- Ovulation ------------------------------------------------------------
  // Ovulation day = LMP + cycle length - 14. Fertile window = 5 days before
  // ovulation through 1 day after (sperm can survive up to 5 days; the egg
  // lives about 24 hours).
  function ovulationDate(lmp, cycleLength) {
    return addDays(lmp, cycleLength - 14);
  }

  function fertileWindow(lmp, cycleLength) {
    var ov = ovulationDate(lmp, cycleLength);
    return { ovulation: ov, start: addDays(ov, -5), end: addDays(ov, 1) };
  }

  // Fertile windows for the next `count` cycles (default 3).
  function fertileCalendar(lmp, cycleLength, count) {
    count = count || 3;
    var out = [];
    for (var i = 0; i < count; i++) {
      var cycleLmp = addDays(lmp, i * cycleLength);
      var w = fertileWindow(cycleLmp, cycleLength);
      out.push({ cycle: i + 1, lmp: cycleLmp, ovulation: w.ovulation, start: w.start, end: w.end });
    }
    return out;
  }

  // --- Conception -----------------------------------------------------------
  // Conception usually happens about 266 days before the due date, within a
  // window of a few days either side (sperm survival + ovulation timing).
  // We show due date - 266 days, plus/minus 3 days.
  function conceptionWindow(dueDate) {
    var mid = addDays(dueDate, -266);
    return { earliest: addDays(mid, -3), likely: mid, latest: addDays(mid, 3) };
  }

  function conceptionFromBirth(birthDate) {
    // A baby born on its due date was conceived ~266 days earlier.
    return conceptionWindow(birthDate);
  }

  // --- Baby size by week ----------------------------------------------------
  // Standard fruit/vegetable size comparisons, widely used by BabyCenter,
  // What to Expect and similar guides. Approximate averages only — babies
  // vary, and different guides use slightly different comparisons.
  var BABY_SIZE = {
    4: 'poppy seed', 5: 'sesame seed', 6: 'lentil', 7: 'blueberry',
    8: 'raspberry', 9: 'cherry', 10: 'strawberry', 11: 'lime',
    12: 'plum', 13: 'lemon', 14: 'peach', 15: 'apple',
    16: 'avocado', 17: 'pear', 18: 'bell pepper', 19: 'mango',
    20: 'banana', 21: 'carrot', 22: 'papaya', 23: 'grapefruit',
    24: 'ear of corn', 25: 'cauliflower', 26: 'head of lettuce',
    27: 'head of cabbage', 28: 'eggplant', 29: 'butternut squash',
    30: 'coconut', 31: 'pineapple', 32: 'bunch of kale',
    33: 'bunch of celery', 34: 'cantaloupe', 35: 'spaghetti squash',
    36: 'romaine lettuce', 37: 'bunch of Swiss chard', 38: 'leek',
    39: 'mini watermelon', 40: 'small pumpkin'
  };

  // Approximate length (inches, crown to heel) at milestone weeks only.
  var BABY_LENGTH = { 8: 0.6, 12: 2.1, 16: 4.6, 20: 10, 24: 12, 28: 15, 32: 17, 36: 19, 40: 20 };

  function babySize(week) {
    if (week < 4 || week > 40) return null;
    return { week: week, size: BABY_SIZE[week], lengthIn: BABY_LENGTH[week] || null };
  }

  // --- Diapers --------------------------------------------------------------
  // Typical average diapers per day by age, as commonly cited by diaper
  // makers and parenting guides (Pampers, Huggies, BabyCenter). Averages
  // vary by baby; totals below follow directly from these averages.
  // Each stage: { label, days (length of stage), perDay (average) }.
  var DIAPER_STAGES = [
    { label: 'Newborn (0–1 month)', days: 30, perDay: 11 },
    { label: '1–3 months', days: 60, perDay: 9 },
    { label: '3–6 months', days: 90, perDay: 7 },
    { label: '6–12 months', days: 180, perDay: 6 },
    { label: '12–18 months', days: 180, perDay: 5 },
    { label: '18–24 months', days: 180, perDay: 5 },
    { label: '2–3 years', days: 365, perDay: 4 }
  ];

  // Total diapers + cost from birth up to `months` of age at a given price
  // per diaper. Stages are used in order and the last stage is cut short
  // if the requested age ends mid-stage.
  function diaperEstimate(months, pricePerDiaper) {
    var totalDays = Math.round(months * 30.4375); // average month length
    var remaining = totalDays;
    var total = 0;
    var breakdown = [];
    for (var i = 0; i < DIAPER_STAGES.length && remaining > 0; i++) {
      var st = DIAPER_STAGES[i];
      var used = Math.min(st.days, remaining);
      var count = Math.round(used * st.perDay);
      total += count;
      breakdown.push({ label: st.label, days: used, perDay: st.perDay, count: count });
      remaining -= used;
    }
    return {
      months: months, days: totalDays, totalDiapers: total,
      cost: Math.round(total * pricePerDiaper * 100) / 100,
      breakdown: breakdown
    };
  }

  return {
    parseDate: parseDate, addDays: addDays, diffDays: diffDays,
    iso: iso, formatDate: formatDate,
    dueDateFromLMP: dueDateFromLMP, dueDateFromConception: dueDateFromConception,
    dueDateFromIVF: dueDateFromIVF, weeksPregnant: weeksPregnant, trimester: trimester,
    ovulationDate: ovulationDate, fertileWindow: fertileWindow, fertileCalendar: fertileCalendar,
    conceptionWindow: conceptionWindow, conceptionFromBirth: conceptionFromBirth,
    babySize: babySize, BABY_SIZE: BABY_SIZE, BABY_LENGTH: BABY_LENGTH,
    DIAPER_STAGES: DIAPER_STAGES, diaperEstimate: diaperEstimate
  };
});
