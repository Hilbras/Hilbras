---
title: Google sign-in
heading: How Hilbras uses Google sign-in.
description: "How Hilbras uses Google sign-in: the name, email and profile picture requested, why they are needed, what is not accessed, and how to revoke access."
path: /google/
intro: "This is the public homepage for the Google OAuth consent screen used by Hilbras apps. It explains exactly what Google shares, why it is needed and what is not accessed."
updated: 7 December 2026
---

## Which app this covers

Hilbras uses Google Sign-In to let you create and access your [OmniCloud](/products/omnicloud/) account. When you choose “Continue with Google” in OmniCloud, Google asks for permission to share the basic account information described below. You can decline; OmniCloud also supports passkeys, Google OIDC through its own deployment settings, and an optional password.

## What Google shares with us

- Your name
- Your email address and whether it is verified
- Your profile picture
- A stable Google account identifier

These come from the `openid`, `email` and `profile` scopes. We do not receive your Google password.

## Why we ask for it

- To create an OmniCloud account for you on first sign-in.
- To authenticate you on later visits without a separate password.
- To display your name and avatar inside the drive.
- To link Google to an existing OmniCloud account when the verified email matches.

We do not use this information for advertising, profiling or automated decisions, and we do not sell it.

## What we do not access

The current integration does not request Gmail, Google Drive, Calendar, Contacts or any other Google service. It does not read your files, messages or contacts. If a future scope is added, this page and the consent screen will be updated before that scope is requested.

## Where the data is stored

OmniCloud is self-hosted. Account data created through Google sign-in is stored in the OmniCloud instance you sign in to, under that instance operator's control. Google tokens are kept server-side in that instance; they are never placed in the public website. The [OmniCloud product page](/products/omnicloud/) and its documentation describe the deployment model.

## Revoking access

You can remove Hilbras's access at any time from <a href="https://myaccount.google.com/permissions" target="_blank" rel="noreferrer noopener">Google Account permissions</a>. Removing access stops future sign-ins; it does not automatically delete an OmniCloud account. To delete the account or ask questions, contact the operator of the OmniCloud instance you use, or write to [support@hilbras.com](mailto:support@hilbras.com).

## Scopes at a glance

- `openid` — confirms your Google identity and returns a stable identifier.
- `email` — returns your email address and whether it is verified.
- `profile` — returns your name and profile picture.

## More information

Read the [privacy policy](/privacy/) for how information is handled across the Hilbras website, and the [terms of use](/terms/) for the website itself. Product software has its own licence and documentation.

## Contact

Questions about Google sign-in: [support@hilbras.com](mailto:support@hilbras.com).
