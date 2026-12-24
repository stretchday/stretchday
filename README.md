# Stretch Day

A free and open source day planner that makes it easy to reallocate time when a task runs over, needs longer or ends early.

No account, no ads, no tracking. Tasks stay on your own device.

## The basics

- Lays your day out on a timeline
- Tap + and type a task, such as "Gym tomorrow 6pm for 45 min", then press Enter. With no time, it goes in your next free time, or tap Move to Inbox to save it for later. Several lines add several tasks. If you share with family, "Take out trash for Sam" opens a screen to give Sam the task
- Under each task, an arrow moves it and an X deletes it. Both ask first
- **Need more time?** When a task's time runs out, say how much more. It picks where the time comes from, and you can change that. You see before and after, and can undo it
- **Finished early?** Use the spare time, or keep it free
- **Day off track?** Adjust suggests the simplest fix, such as closing gaps, starting now, or keeping what fits and moving the rest
- **Booked twice?** If two fixed events overlap, the app tells you so you can let the organizer know. Classes come first
- **Missed something?** Next time you open the app, it moves unfinished tasks to your next free time and tells you what moved. Tap Okay or Undo. Fixed events are never moved

## Advanced features

**Adjusting your day**
- Push later tasks, take time from the next one, spread it out, or finish later
- Deadlines: changes work around them, and warn you before one would be missed
- Fixed events never move. Longer tasks pause for them and pick up again afterwards
- Tasks you can keep from being shortened or split, and travel time with a time to leave
- "Out of steam" moves what can wait to a day with room

**Planning ahead**
- Inbox, repeating tasks, subtasks with times, locations, notes and energy levels
- Timer for one task, week view, and a month view that shows busy days and deadlines

**Calendars and other people**
- Import calendars from Google, Apple, Outlook and others, with step-by-step help, and choose what can move
- Paste a whole calendar from a text message: a Stretch Day calendar code carries an .ics file, and “Paste from message” imports it the same way
- Follow a calendar file kept in Google Drive: paste its link once, and Stretch Day reads it each time it opens. The link stays on that device only
- Export your calendar as an .ics file that other calendars can open, or save a backup
- Optional reminders on your phone for meetings, deadlines and a daily look at your day, even when the app is closed. They need family sync and [a small free service you run yourself](reminders/). It can see when a reminder is due, but not what it says. Without it, you can add reminders to your phone's calendar yourself. Either way, each task has a Remind me switch once reminders are set up
- Send a task to someone by text or any messaging app, with no accounts or contact list
- Optional sync between your devices, and sharing with family, through a private GitHub repository you own. Everything is encrypted with your own passphrase before it leaves the device
- Give a family member a task, and it shows up on their day
- See a shared family calendar as one line at the top of the day. Its events stay off your planner, and never count as clashes, unless you add one
- See everyone's day in one list, with shared days and the family calendar combined. The same event shows once, with everyone's names
- Check off family calendar events for each other, and see who did it
- Add, change and delete family events in Stretch Day itself. Every year is kept and searchable, deleted events can be brought back, and you can save it all as a calendar file
- Say who a family event is for, and it goes on their day too. Events that already have your name in the title are pointed out, so you can add them or not

It also works offline after the first visit, and updates itself when you're not in the middle of something.

New here? Tap **Get started** on the first page for a two-minute practice and a short guide. To find them again, tap the question mark.

## Use it on your phone or computer

Stretch Day runs in a web browser, so it works on iPhone, Android, tablets and computers. **Pick one main device:** tasks stay where you add them and don't sync between devices. To switch, use Settings, then "Hand off to another device", and paste the message on the other one. Open the app's address, then add it to your home screen to use it like any other app. In the app, go to Settings and tap "Put it on my phone or computer" for steps that match your device. In short:

- **iPhone or iPad:** in Safari, tap Share, then Add to Home Screen. Do this before adding tasks, because the Home Screen app may keep its own separate storage.
- **Android:** in Chrome, tap the three-dot menu, then Add to Home screen or Install app.
- **Computer:** just open the address and bookmark it. In Chrome or Edge, you can also install it from the address bar or menu.

Each device keeps its own tasks. To move them, save a backup in Settings and import it on the other device.

## Good to know

- Stretch Day doesn't send alerts itself. To get them, export your day to your phone's calendar, which can.
- Clearing cookies and site data erases your tasks. Clearing only cached files does not. Save a backup in Settings now and then.
- Safari may erase a website's data after about a week without a visit. Adding Stretch Day to your Home Screen or Dock prevents that.
- Text size follows your device, or choose your own in Settings. The app works with a keyboard and is labeled for screen readers.

## Host your own copy

Put these files on any web host. There is nothing to install or build: `index.html` holds the whole app, in readable code. On GitHub, go to Settings, then Pages, and publish the `main` branch from `/ (root)`.

Edit `config.js` to add a tip link or to point to your source code.

## License

Copyright (C) 2026 Stretch Day contributors.

Free software under the [GNU Affero General Public License v3.0](LICENSE). You can use, study, share and change it. If you share or host a changed version, you must offer its source code under the same license. It comes with no warranty.

Icons and typeface are by others. See [THIRD-PARTY-LICENSES.txt](THIRD-PARTY-LICENSES.txt).

## Security and privacy

- No account, no tracking, no ads, and no server. Tasks stay in the browser on the device, unless you turn on sync.
- The page may only run its own code. It may only contact its own address, GitHub (only if you turn on sync) and Google Drive (only if you add a calendar link). A Content Security Policy enforces this.
- Sync is optional. Your tasks are encrypted on your device with your passphrase before they go to your own private GitHub repository. Anything you share with family is encrypted with a family passphrase. The GitHub key and the passphrases stay on your device and are never sent anywhere, except the key, which goes only to GitHub.
- A calendar link reads a calendar file that anyone with the link can open. It isn't encrypted, so keep the link private.
- Text from imported calendars, backups and messages is cleaned and shown as plain text.
- Anyone who can unlock the device and open the browser can see the tasks. Backups, handoff messages and pasted calendar codes aren't encrypted. Backups never include the sync key or passphrases.
