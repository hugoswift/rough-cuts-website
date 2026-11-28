/* Rough Cuts: the list of nights.
   This is the only file to change when dates or sign-up forms change. The dates list,
   the main "Sign up to play" button and the "Next jam" line all read from it, and work out
   for themselves whether a night is coming up, open, tonight or over.

   One line per night, oldest first. Each night needs a date (year-month-day). Then add,
   only if it applies:
     signup: "https://tally.so/r/..."   that night's sign-up form (shows the main button)
     full: true                         sign-ups closed early (shows "Sign-ups full")
     paused: "Paused for Christmas"     no jam that month (label to show)
     moved: "New date coming soon"      date is changing, new date not known yet (label to show)
     note: "..."                        a short line next to the date

   Numbers (No. 01, No. 02...) are counted automatically; paused nights don't get one.
   Once a night has happened it leaves the upcoming list by itself and appears under
   "Recent nights", saying the line-up and photos are coming, until its write-up is added
   to index.html. Keep about three months listed ahead. */
window.ROUGH_CUTS_NIGHTS = [
  { date: "2026-11-26" },
  { date: "2026-12-31", paused: "Paused for Christmas", note: "No jam in December. Back on 28 January." },
  { date: "2027-01-28", signup: "https://tally.so/r/Z9aJXz" },
  { date: "2027-02-25" },
  { date: "2027-03-25", moved: "New date coming soon", note: "This one's moving. We'll post the new date soon." },
  { date: "2027-04-29" }
];
