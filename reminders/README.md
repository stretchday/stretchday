# Stretch Day reminders

An optional helper that lets [Stretch Day](https://stretchday.github.io/stretchday/) send reminders to your phone, even when the app is closed. You run your own copy, free, on Cloudflare.

[![Deploy to Cloudflare](https://deploy.workers.cloudflare.com/button)](https://deploy.workers.cloudflare.com/?url=https://github.com/stretchday/stretchday/tree/main/reminders)

## Set it up

You need family sync turned on in Stretch Day first.

1. Tap the button above. Sign in to Cloudflare, or make a free account.
2. Connect your GitHub account when it asks. It makes a copy of this folder there. You can make that copy private.
3. Leave everything as it is, and tap **Create and deploy**.
4. When it's done, copy the address that ends in `workers.dev`.
5. In Stretch Day, open **Settings**, then **Timer and reminders**, then **Reminders**, and paste the address. Do this right away, because the first Stretch Day that connects becomes the owner.

The rest of your family doesn't need to do any of this. The address reaches them through family sync, and each person turns reminders on for their own phone.

## What it can see

- **It sees** when each reminder is due, and an address for each device.
- **It can't see** what a reminder says, or whose it is. Messages are locked on your device, and only your phone can open them.

It's a helper, not an alarm. Phones can be silent, offline or in Focus mode, so set an alarm for anything you can't miss.

Free software under the GNU AGPL 3.0, with no warranty.
